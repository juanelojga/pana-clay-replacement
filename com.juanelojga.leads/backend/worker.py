"""Drain paid steps. Commit the intent before I/O and each result before the next call."""

import fcntl
import hashlib
import json
import sqlite3
import sys
from collections import Counter
from contextlib import suppress
from datetime import timedelta
from http.client import HTTPException
from itertools import islice
from time import sleep
from typing import Any
from urllib.parse import urlsplit

import app
import background
import spending
import treg
from app import trick
from contacts import ContactList
from pana_trick import Fail
from research import MAX_VALUE, grouped_people, string_field

type DB = sqlite3.Connection
type Record = dict[str, Any]


def pause(conn: DB, run_id: int, reason: str) -> None:
    conn.execute(
        """UPDATE runs SET state='paused',paused_reason=?,activity=?
        WHERE id=? AND state='running'""",
        (reason, app.now(), run_id),
    )


def next_step(conn: DB) -> sqlite3.Row | None:
    item: sqlite3.Row | None = conn.execute("""SELECT w.* FROM work w JOIN runs r ON r.id=w.run_id
        WHERE w.step<>'pana' AND w.state='pending' AND r.state='running' AND r.dispatched=1
        ORDER BY EXISTS(SELECT 1 FROM treg_calls c WHERE c.run_id=w.run_id AND c.work_id=w.id
            AND c.state IN ('sent','unknown')) DESC,w.id LIMIT 1""").fetchone()
    return item


def call_input(run: sqlite3.Row, item: sqlite3.Row) -> tuple[str, Record, int]:
    data = json.loads(item["data"])
    index = data.get("index", 0)
    if item["step"] == "check":
        kind = "check"
        candidate = data.get("found") or data["candidates"][index]
        payload = {"email": candidate["email"]}
        if "positions" in data and "found" not in data:
            index = data["positions"][index]
    elif run["kind"] == "company_search":
        kind = "company_lookup"
        payload = data["lookup"]
    else:
        kind = "people_lookup" if run["kind"] == "find_people" else "email_lookup"
        payload = data["lookup"]
    return kind, payload, index


def prepare(conn: DB, item: sqlite3.Row) -> treg.Call | None:
    run = app.get_run(conn, item["run_id"])
    if run["kind"] in {"find_people", "work_email"}:
        app.skip_blocked(conn, ContactList(conn, trick.data_dir), run["id"])
        current = conn.execute(
            "SELECT * FROM work WHERE id=? AND state='pending'", (item["id"],)
        ).fetchone()
        if current is None:
            return None
        item = current
    request = json.loads(run["request"])
    kind, payload, index = call_input(run, item)
    # Only the digest, scoped to this install and run, enters the billing ledger.
    material = [request["nonce"], run["id"], item["row_id"], item["step"], index, payload]
    key = hashlib.sha256(json.dumps(material, sort_keys=True).encode()).hexdigest()
    unit = "check" if kind == "check" else "lookup"
    maximum = request["price"][unit]
    prior = conn.execute("SELECT * FROM treg_calls WHERE idempotency_key=?", (key,)).fetchone()
    if prior and prior["state"] == "answered":
        # Never dispatch a completed intent, even if a provider repeats a page or address.
        pause(conn, run["id"], "treg")
        return None
    if (
        prior
        and (prior["state"] == "unknown" or prior["outcome"] is None)
        and (prior["sent_at"] <= app.ago(timedelta(days=1)) or prior["outcome"] == "unavailable")
    ):
        pause(conn, run["id"], "treg")
        return None
    if not app.connected(conn):
        pause(conn, run["id"], "token")
        return None
    config = spending.settings(conn)
    if config["cost_warning"]:
        pause(conn, run["id"], "treg")
        return None
    if config["problem"] == "token":
        pause(conn, run["id"], "token")
        return None
    if config["balance"] == 0:
        pause(conn, run["id"], "balance")
        return None
    if not prior or (prior["state"] == "sent" and prior["outcome"] is not None):
        reserved = conn.execute(
            "SELECT reserved FROM run_balances WHERE id=?", (run["id"],)
        ).fetchone()[0]
        _, _, left = spending.amounts(conn, app.now()[:7])
        if (
            left is None
            or left < 0
            or reserved < maximum
            or maximum > config["max_per_" + unit]
            or run["max_cost"] > config["max_per_run"]
        ):
            pause(conn, run["id"], "budget")
            return None
        conn.execute(
            """INSERT INTO treg_calls(run_id,work_id,row_id,column_id,kind,
                      idempotency_key,max_cost,state,sent_at)
                      VALUES(?,?,?,?,?,?,?,'sent',?) ON CONFLICT(idempotency_key)
            DO UPDATE SET sent_at=excluded.sent_at, outcome=NULL""",
            (
                run["id"],
                item["id"],
                item["row_id"],
                item["column_id"],
                kind,
                key,
                maximum,
                app.now(),
            ),
        )
    return treg.Call(kind, payload, key, maximum, request.get("column", {}).get("max_people", 1))


def finish_email(
    conn: DB, item: sqlite3.Row, data: Record, status: str, chosen: Record | None, *, provider: str
) -> None:
    app.store_email(conn, item, data["candidates"], status, chosen, provider=provider)
    conn.execute("UPDATE work SET state='done',result=?,data='{}' WHERE id=?", (status, item["id"]))


def checked(conn: DB, item: sqlite3.Row, receipt: treg.Receipt) -> None:
    data = json.loads(item["data"])
    index = data.get("index", 0)
    if "found" in data:
        status = {"valid": "verified", "invalid": "not_found"}.get(receipt.outcome, "risky")
        chosen = data["found"] if status != "not_found" else None
        finish_email(conn, item, data, status, chosen, provider=receipt.provider)
        return
    current = data["candidates"][index]
    if receipt.outcome in {"valid", "accept_all"}:
        status = "verified" if receipt.outcome == "valid" else "risky"
        finish_email(conn, item, data, status, current, provider=receipt.provider)
        return
    if receipt.outcome == "unclear" and "unclear" not in data:
        data["unclear"] = index
        data["unclear_provider"] = receipt.provider
    if index + 1 < len(data["candidates"]):
        data["index"] = index + 1
        conn.execute("UPDATE work SET data=? WHERE id=?", (json.dumps(data), item["id"]))
    elif "unclear" in data:
        finish_email(
            conn,
            item,
            data,
            "risky",
            data["candidates"][data["unclear"]],
            provider=data["unclear_provider"],
        )
    elif "lookup" in data:
        conn.execute("UPDATE work SET step='lookup' WHERE id=?", (item["id"],))
    else:
        finish_email(conn, item, data, "not_found", None, provider=receipt.provider)


def email_found(conn: DB, item: sqlite3.Row, receipt: treg.Receipt) -> None:
    data = json.loads(item["data"])
    email = string_field(receipt.output, "email")
    try:
        app.validate_email(email)
        # Only invalid candidates reach lookup. Do not buy another check for the same one.
        if len(email) > MAX_VALUE or any(
            c["email"].casefold() == email.casefold() for c in data["candidates"]
        ):
            raise Fail("Invalid address.")
    except Fail:
        finish_email(conn, item, data, "not_found", None, provider=receipt.provider)
        return
    source = string_field(receipt.output, "source")
    data["found"] = {
        "email": email,
        "source": source if app.is_url(source) else "",
        "published": False,
        "provider": receipt.provider,
    }
    if app.screen_candidates(conn, item, [data["found"]], ContactList(conn, trick.data_dir)):
        conn.execute(
            "UPDATE work SET step='check',data=? WHERE id=?", (json.dumps(data), item["id"])
        )


def people_found(conn: DB, item: sqlite3.Row, receipt: treg.Receipt) -> None:
    run = app.get_run(conn, item["run_id"])
    domain = json.loads(item["data"])["lookup"]["domain"]
    records = receipt.output.get("people")
    people = []
    for record in records if isinstance(records, list) else []:
        if (
            not isinstance(record, dict)
            or record.get("title_until")
            or record.get("title_match") == "past"
        ):
            continue
        try:
            if record.get("company_domain") and (
                app.normalize_domain(string_field(record, "company_domain")) != domain
            ):
                continue
            profile = string_field(record, "profile_url")
            source = string_field(record, "page_url") or string_field(record, "source")
            people.extend(
                app.validated_people(
                    [
                        {
                            "name": record.get("name"),
                            "role": record.get("title"),
                            "profile_link": profile,
                            "source": source,
                        }
                    ],
                    1,
                )
            )
        except Fail:
            continue
    if people:
        # Only Pana can open a provider's page. Give that research a different
        # work id so replaying the original Not found cannot finish the review.
        maximum = json.loads(run["request"])["column"]["max_people"]
        suggestions = [group[0] for group in islice(grouped_people(people), maximum)]
        data = {
            "review_people": suggestions,
            "review_provider": receipt.provider or "treg",
            "lookup": {"domain": domain},
        }
        conn.execute(
            """INSERT INTO work(run_id,row_id,column_id,work_key,data)
            SELECT run_id,row_id,column_id,work_key||':sources',? FROM work WHERE id=?""",
            (json.dumps(data), item["id"]),
        )
        conn.execute(
            "UPDATE work SET state='skipped',row_id=NULL,data='{}' WHERE id=?", (item["id"],)
        )
        return
    count = app.save_people(conn, run, item, people, provider=receipt.provider)
    conn.execute(
        "UPDATE work SET state='done',result=?,data='{}' WHERE id=?", (str(count), item["id"])
    )


# A profile on these sites identifies the site, never the company's own domain.
PROFILE_SITES = ("linkedin.com", "crunchbase.com", "facebook.com", "instagram.com", "x.com")


def company_fields(row: object) -> tuple[Record, str]:
    """treg passes company rows through in each provider's own shape.

    Returns the company and, when it cannot be saved, a key of app.REFUSALS."""
    if not isinstance(row, dict):
        return {}, "no_name"
    # leadocean nests the company. exa puts its name in an entity, with the page title beside it.
    nested = row.get("company_data")
    if isinstance(nested, dict):
        row = nested
    entities = row.get("entities")
    entity = entities[0] if isinstance(entities, list) and entities else None
    properties = entity.get("properties") if isinstance(entity, dict) else None
    name = (
        string_field(row, "name")
        or string_field(row, "company_name")
        or (string_field(properties, "name") if isinstance(properties, dict) else "")
        or string_field(row, "title")
    )
    if not name or len(name) > app.MAX_NAME_LENGTH:
        return {}, "no_name"
    source = string_field(row, "website") or string_field(row, "url")
    domain = string_field(row, "domain") or string_field(row, "company_domain")
    if not domain and app.is_url(source):
        url = urlsplit(source)
        domain = (url.hostname or "").removesuffix(".")
        profile = any(domain == site or domain.endswith("." + site) for site in PROFILE_SITES)
        if profile and url.path not in {"", "/"}:
            return {}, "profile_link"
    try:
        app.normalize_domain(domain)
    except Fail:
        return {}, "no_website"
    if not app.is_url(source) or len(source) > MAX_VALUE:
        source = "https://" + domain
    return {"name": name, "source": source, "domain": domain}, ""


def company_found(conn: DB, item: sqlite3.Row, receipt: treg.Receipt) -> sqlite3.Row:
    run = app.get_run(conn, item["run_id"])
    data = json.loads(item["data"])
    rows = receipt.output.get("companies")
    found = [company_fields(row) for row in rows] if isinstance(rows, list) else []
    refused = Counter(reason for _, reason in found if reason)
    cursor = string_field(receipt.output, "next_cursor")
    data["remaining"] -= 1
    cursors = data.setdefault("cursors", [])
    done = not cursor or cursor in cursors or not data["remaining"]
    cursors.append(cursor)
    reply = app.save_companies(
        conn,
        run,
        [company for company, reason in found if not reason],
        done,
        provider=receipt.provider or "treg",
        cost=receipt.cost,
    )
    refused["duplicate"] += reply["duplicates"]
    # The answer is paid for, so an unusable company must not look like a miss. Keep only counts.
    for reason, count in refused.items():
        conn.execute(
            """UPDATE runs SET request=json_set(request,'$.refused.'||?,
            coalesce(json_extract(request,'$.refused.'||?),0)+?) WHERE id=? AND ?>0""",
            (reason, reason, count, run["id"], count),
        )
    data["lookup"]["cursor"] = cursor
    conn.execute(
        "UPDATE work SET data=? WHERE id=?",
        ("{}" if reply["finished"] else json.dumps(data), item["id"]),
    )
    return app.get_run(conn, item["run_id"])


def summary(conn: DB, run: sqlite3.Row) -> str:
    if run["kind"] == "company_search":
        note = app.unsaved_note(run)
        note += " " if note else ""
        candidates = json.loads(run["request"]).get("candidates", 0)
        label = "candidate" if candidates == 1 else "candidates"
        return (
            "Pana Leads finished a company search. "
            f"{run['done'] - candidates} of {run['total']} confirmed. "
            f"{candidates} {label} to review. {note}It cost {spending.money(run['real_cost'])}."
        )
    counts = Counter(
        r[0]
        for r in conn.execute(
            "SELECT result FROM work WHERE run_id=? AND state='done'", (run["id"],)
        )
    )
    col = json.loads(run["request"])["column"]["name"]
    names = conn.execute(
        """SELECT v.value FROM lead_tables t JOIN columns c ON t.id=c.table_id
        JOIN cells v ON v.column_id=c.id WHERE t.kind='people' AND c.builtin='name'
        AND (t.id=? OR t.company_table_id=?) AND v.value<>''""",
        (run["table_id"], run["table_id"]),
    )
    if (
        "@" in col
        or not col.isprintable()
        or any(name.casefold() in col.casefold() for (name,) in names)
    ):
        col = "Find people" if run["kind"] == "find_people" else "Work email"
    if run["kind"] == "find_people":
        people = sum(int(n) * rows for n, rows in counts.items() if n)
        return (
            f'Pana Leads finished "{col}" on {run["done"]} companies. Found {people} people. '
            f"It cost {spending.money(run['real_cost'])}."
        )
    return (
        f'Pana Leads finished "{col}" on {run["done"]} people: '
        f"{counts['verified']} Verified, {counts['risky']} Risky, "
        f"{counts['not_found']} Not found. It cost {spending.money(run['real_cost'])}."
    )


def freeze_charges(conn: DB, run_id: int, actual: int, maximum: int) -> str:
    """An anomalous receipt is a real debit. Prevent any more calls until owner review."""
    warning = (
        f"treg charged {spending.money(actual)} for a call capped at {spending.money(maximum)}. "
        "Check the charge in treg. Reconnect to allow new paid runs."
    )
    conn.execute("UPDATE treg_settings SET cost_warning=?", (warning,))
    conn.execute(
        "UPDATE runs SET request=json_set(request,'$.cost_warning',?) WHERE id=?",
        (warning, run_id),
    )
    conn.execute(
        """UPDATE runs SET state='paused',paused_reason='treg',activity=?
        WHERE state='running' AND max_cost>0 AND json_extract(request,'$.unpaid') IS NULL""",
        (app.now(),),
    )
    return warning


def record(conn: DB, item: sqlite3.Row, job: treg.Call, receipt: treg.Receipt) -> str:
    run_id = item["run_id"]
    changed = conn.execute(
        """UPDATE treg_calls SET state='answered',outcome=?,real_cost=?,
             provider=?,answered_at=? WHERE idempotency_key=? AND state<>'answered'""",
        (receipt.outcome, receipt.cost, receipt.provider, app.now(), job.key),
    ).rowcount
    if not changed:
        return ""
    conn.execute(
        """UPDATE runs SET real_cost=real_cost+?,checks=checks+?,lookups=lookups+?,
        activity=? WHERE id=?""",
        (receipt.cost, job.kind == "check", job.kind != "check", app.now(), run_id),
    )
    conn.execute("UPDATE treg_settings SET balance=max(0,balance-?)", (receipt.cost,))
    warning = (
        freeze_charges(conn, run_id, receipt.cost, job.maximum)
        if receipt.cost > job.maximum
        else ""
    )
    if job.kind != "company_lookup":
        app.skip_blocked(conn, ContactList(conn, trick.data_dir), run_id)
    # Keep the charge even if the owner removed the table, row or pending cell during the call.
    current = conn.execute(
        """SELECT w.* FROM work w JOIN runs r ON r.id=w.run_id
        WHERE w.id=? AND w.state='pending' AND r.state<>'finished'""",
        (item["id"],),
    ).fetchone()
    if current is None:
        return warning
    running = app.get_run(conn, run_id)["state"] == "running"
    conn.execute("UPDATE work SET attempts=0 WHERE id=?", (item["id"],))
    if job.kind == "company_lookup":
        run = company_found(conn, current, receipt)
        return summary(conn, run) if running and run["state"] == "finished" else warning
    if job.kind == "check":
        data = json.loads(current["data"])
        candidate = data.get("found") or data["candidates"][data.get("index", 0)]
        if candidate["email"] != job.payload["email"]:
            # The old address was withdrawn during I/O. Its result cannot verify the next one.
            return warning
        checked(conn, current, receipt)
    elif job.kind == "people_lookup":
        people_found(conn, current, receipt)
    else:
        email_found(conn, current, receipt)
    run = app.recount(conn, run_id)
    if running and run["state"] == "finished":
        return summary(conn, run)
    return warning


ATTEMPTS = 3


def failed(conn: DB, item: sqlite3.Row, job: treg.Call, error: OSError) -> bool:
    reason = "treg"
    if isinstance(error, PermissionError):
        reason = "token"
        conn.execute("UPDATE treg_settings SET problem='token' WHERE connected_at IS NOT NULL")
    elif isinstance(error, treg.BalanceError):
        reason = "balance"
        conn.execute("UPDATE treg_settings SET balance=0 WHERE connected_at IS NOT NULL")
    uncertain = not isinstance(error, (PermissionError, treg.BalanceError, treg.RefusedError))
    lost = isinstance(error, treg.UnavailableError)
    conn.execute(
        """UPDATE treg_calls SET state=CASE WHEN ? THEN 'unknown' ELSE state END,
        outcome=? WHERE idempotency_key=?""",
        (uncertain, "unavailable" if lost else reason, job.key),
    )
    attempt = conn.execute(
        """UPDATE work SET attempts=attempts+1 WHERE id=? AND state='pending'
        RETURNING attempts""",
        (item["id"],),
    ).fetchone()
    if not attempt:
        return False
    if reason != "treg" or lost or attempt[0] >= ATTEMPTS:
        pause(conn, item["run_id"], reason)
        return False
    return True


def drain(lock_fd: int) -> None:
    while True:
        with trick.db() as conn:
            item = next_step(conn)
            if not item:
                # Release under the write lock, so no enqueue can race the last empty read.
                fcntl.flock(lock_fd, fcntl.LOCK_UN)
                return
            job = prepare(conn, item)
            if job is None:
                continue
            token = treg.secret(trick).read_text()
        try:
            receipt = treg.call(token, job, mock=treg.mocked(trick.env))
        except OSError as error:
            with trick.db() as conn:
                retry = failed(conn, item, job, error)
            if retry and not treg.mocked(trick.env):
                sleep(2 ** item["attempts"])
            continue
        with trick.db() as conn:
            message = record(conn, item, job, receipt)
            # Wake once for all suggestions in the completed batch. Do this
            # after commit, when the review can be claimed immediately.
            run_id = item["run_id"]
            review = (
                job.kind == "people_lookup"
                and not background.waiting(conn, run_id)
                and conn.execute(
                    """SELECT 1 FROM work w JOIN runs r ON r.id=w.run_id
                   WHERE w.run_id=? AND r.state='running' AND w.state='pending'
                   AND json_type(w.data,'$.review_people') IS NOT NULL LIMIT 1""",
                    (run_id,),
                ).fetchone()
            )
        if review:
            app.wake(run_id)
        if message:
            # Never repeat completed work because a notification failed.
            with suppress(OSError, HTTPException, ValueError):
                app.notify_owner(message)


if __name__ == "__main__":
    drain(int(sys.argv[1]))
