"""A column run's bounded queue, called inside the handler's single transaction."""

import hashlib
import json
import sqlite3
from typing import Any

from pana_trick import Fail

MAX_ATTEMPTS = 3


def review_revision(
    conn: sqlite3.Connection, table_id: int, rows: list[int], request: object, *, company: bool
) -> str:
    """Identify the actual work, including saved inputs, without sending them to the UI."""
    revision = hashlib.sha256(json.dumps([rows, request], sort_keys=True).encode())
    # Calculated inputs have no stored cell. A new expression can change the work
    # even when exactly the same rows still qualify.
    for formula in conn.execute(
        "SELECT name,settings FROM columns WHERE table_id=? AND type='formula' ORDER BY id",
        (table_id,),
    ):
        revision.update(json.dumps(tuple(formula)).encode())
    values = conn.execute(
        """SELECT v.row_id, c.name, v.value,v.candidates,company.domain
        FROM cells v JOIN columns c ON c.id=v.column_id JOIN lead_rows r ON r.id=v.row_id
        LEFT JOIN lead_rows company ON company.id=r.company_row_id AND ?
        WHERE v.row_id IN (SELECT value FROM json_each(?)) AND v.value<>''
        ORDER BY v.row_id,v.column_id""",
        (company, json.dumps(rows)),
    )
    for value in values:
        revision.update(json.dumps(tuple(value), ensure_ascii=False).encode())
    return revision.hexdigest()


def expire_claims(
    conn: sqlite3.Connection, run_id: int, claimed: str, stamp: str
) -> list[tuple[int, bool]]:
    """Return failed rows and whether their failure replaced a value."""
    expired = conn.execute(
        """UPDATE work SET attempts=attempts+1, claimed_at=NULL,
            data=CASE WHEN attempts+1>=? THEN '{}' ELSE data END,
            state=CASE WHEN attempts+1>=? THEN 'failed' ELSE 'pending' END
            WHERE run_id=? AND state='claimed' AND row_id IS NOT NULL AND claimed_at=?
            RETURNING row_id,column_id,state,EXISTS(
                SELECT 1 FROM cells WHERE cells.row_id=work.row_id
                AND cells.column_id=work.column_id AND value<>'') AS had_value""",
        (MAX_ATTEMPTS, MAX_ATTEMPTS, run_id, claimed),
    ).fetchall()
    conn.executemany(
        """INSERT OR REPLACE INTO cells(row_id,column_id,value,state,date)
        VALUES(?,?,'','failed',?)""",
        ((row["row_id"], row["column_id"], stamp) for row in expired if row["state"] == "failed"),
    )
    return [(row["row_id"], bool(row["had_value"])) for row in expired if row["state"] == "failed"]


def claim_rows(
    conn: sqlite3.Connection, run_id: int, limit: int, stamp: str
) -> list[dict[str, Any]]:
    rows = conn.execute(
        """SELECT id AS work_id,row_id,json_extract(data,'$.review_people') AS suggestions
            FROM work WHERE run_id=? AND state='pending'
            AND row_id IS NOT NULL AND step='pana' ORDER BY id LIMIT ?""",
        (run_id, limit),
    ).fetchall()
    conn.executemany(
        "UPDATE work SET state='claimed',claimed_at=? WHERE id=?",
        ((stamp, row["work_id"]) for row in rows),
    )
    items = []
    for row in rows:
        values = conn.execute(
            """SELECT c.name,v.value FROM cells v JOIN columns c ON c.id=v.column_id
            WHERE v.row_id=? AND v.value<>'' ORDER BY c.position""",
            (row["row_id"],),
        )
        item = {"work_id": row["work_id"], "row_id": row["row_id"], "values": dict(values)}
        if row["suggestions"]:
            item["review_people"] = json.loads(row["suggestions"])
        items.append(item)
    return items


def claimed_cell(
    conn: sqlite3.Connection, run_id: int, work_id: int, cutoff: str
) -> sqlite3.Row | None:
    """A previous save wins even when its acknowledgement got lost."""
    item: sqlite3.Row | None = conn.execute(
        """SELECT w.id,w.row_id,w.column_id,w.state,w.result,w.step,w.claimed_at,c.by_hand,w.data,
               json_extract(w.data,'$.review_provider') AS review_provider
        FROM work w LEFT JOIN cells c ON c.row_id=w.row_id AND c.column_id=w.column_id
        WHERE w.run_id=? AND w.id=? AND w.column_id IS NOT NULL""",
        (run_id, work_id),
    ).fetchone()
    if item and item["state"] == "skipped" and item["result"] == "deleted":
        raise Fail("This person was deleted on request.")
    if item and item["state"] == "skipped" and item["result"] == "blocked":
        raise Fail("This row is on Do not contact.")
    if item and (item["state"] == "done" or item["step"] != "pana"):
        return None
    if item and item["state"] == "skipped" and item["by_hand"]:
        raise Fail("This cell was changed by hand.")
    if not item or not (
        item["state"] == "claimed"
        or (item["state"] == "pending" and item["claimed_at"] and item["claimed_at"] > cutoff)
    ):
        raise Fail("That work was not claimed.")
    if item["row_id"] is None:
        raise Fail("That row no longer exists.")
    if item["by_hand"]:
        raise Fail("This cell was changed by hand.")
    return item


def supersede_stopped(conn: sqlite3.Connection, column_id: int, rows: list[int]) -> set[int]:
    """A late reply from a stopped run must not overwrite a newer run on the same cell."""
    removed = conn.execute(
        """DELETE FROM work WHERE column_id=? AND state IN ('pending','claimed')
        AND row_id IN (SELECT value FROM json_each(?))
        AND run_id IN (SELECT id FROM runs WHERE state='stopped' AND column_id=?)
        RETURNING run_id""",
        (column_id, json.dumps(rows), column_id),
    )
    return {row[0] for row in removed}


def requeue_claims(conn: sqlite3.Connection, run_id: int) -> None:
    # Keep proof of an unexpired claim in case its reply arrives just after Resume.
    conn.execute(
        """UPDATE work SET state='pending'
                    WHERE run_id=? AND state='claimed' AND row_id IS NOT NULL""",
        (run_id,),
    )


def protect_manual_answer(conn: sqlite3.Connection, row_id: int, column_id: int) -> list[int]:
    """Keep the old work id for late replies but exclude this cell even before Resume."""
    skipped = conn.execute(
        """UPDATE work SET state='skipped',claimed_at=NULL,data='{}'
        WHERE row_id=? AND column_id=? AND state IN ('pending','claimed')
        AND run_id IN (SELECT id FROM runs WHERE (state='stopped' OR kind='message_draft')
                       AND column_id=?)
        RETURNING run_id""",
        (row_id, column_id, column_id),
    )
    return [r[0] for r in skipped]


def skip_unlinked_people(conn: sqlite3.Connection, table_id: int, ids: list[int]) -> set[int]:
    """A removed company can no longer supply a domain to any pending email work."""
    skipped = conn.execute(
        """UPDATE work SET state='skipped',claimed_at=NULL,data='{}'
        WHERE state IN ('pending','claimed') AND run_id IN (
            SELECT id FROM runs WHERE kind='work_email' AND state<>'finished')
        AND row_id IN (
            SELECT p.id FROM lead_rows p JOIN lead_rows c ON p.company_row_id=c.id
            WHERE c.table_id=? AND c.id IN (SELECT value FROM json_each(?)))
        RETURNING run_id""",
        (table_id, json.dumps(ids)),
    )
    return {r[0] for r in skipped}
