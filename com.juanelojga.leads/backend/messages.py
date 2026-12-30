"""A draft may cite only evidence offered for that person, still available at save."""

import hashlib
import json
import sqlite3
from typing import Any

from addresses import is_url
from pana_trick import Fail
from research import MAX_VALUE, string_field

type Fact = dict[str, Any]


def facts(conn: sqlite3.Connection, row_id: int, *, company: bool) -> list[Fact]:
    rows = conn.execute(
        """SELECT v.row_id, c.id, c.name, v.value, v.source, v.date, c.table_id
        FROM cells v JOIN columns c ON c.id=v.column_id
        WHERE v.row_id IN (?, (SELECT company_row_id FROM lead_rows WHERE id=? AND ?))
          AND c.type NOT IN ('formula','message_draft') AND v.source<>'' AND v.value<>''
          AND v.state='done' ORDER BY v.row_id<>?,c.position,c.id""",
        (row_id, row_id, company, row_id),
    )
    results = []
    for row in rows:
        if not is_url(row["source"]):
            continue
        # Bind even a shared company's facts to this person and this version of the source.
        fingerprint = json.dumps([row_id, tuple(row)], ensure_ascii=False).encode()
        fact: Fact = {
            "id": hashlib.sha256(fingerprint).hexdigest(),
            "column": row["name"],
            "value": row["value"],
            "date": row["date"],
            "source": row["source"],
        }
        if row["row_id"] != row_id:
            fact["company_table"] = row["table_id"]
        results.append(fact)
    return results


def public(fact: Fact) -> Fact:
    return {k: v for k, v in fact.items() if k != "company_table"}


def offer(conn: sqlite3.Connection, item: dict[str, Any], *, company: bool) -> None:
    item.pop("values")
    offered = facts(conn, item["row_id"], company=company)
    item["facts"] = [public(f) for f in offered]
    conn.execute(
        "UPDATE work SET data=? WHERE id=?",
        (json.dumps({"offered": [f["id"] for f in offered]}), item["work_id"]),
    )


def validate_length(text: str, limit: int) -> None:
    if len(text.split()) > limit:
        raise Fail(f"Use {limit} words or fewer.")
    if len(text) > MAX_VALUE:
        raise Fail("Use 5,000 characters or fewer.")


def answer(
    conn: sqlite3.Connection, item: sqlite3.Row, raw: dict[str, Any], limit: int, *, company: bool
) -> tuple[str, list[Fact]]:
    if raw.get("not_found") is True:
        return "", []
    text = string_field(raw, "value")
    if not text:
        raise Fail("Write the message.")
    ids = raw.get("facts_used")
    if not isinstance(ids, list) or not ids:
        raise Fail("List the facts this message uses.")
    offered = set(json.loads(item["data"]).get("offered", []))
    current = {f["id"]: f for f in facts(conn, item["row_id"], company=company)}
    for key in ids:
        if not isinstance(key, str) or key not in offered or key not in current:
            raise Fail(f"Use only facts from this row. Unknown fact: {key}.")
    validate_length(text, limit)
    return text, [current[k] for k in dict.fromkeys(ids)]


def changed(conn: sqlite3.Connection, row_id: int, column_id: int, value: str) -> bool:
    row = conn.execute(
        "SELECT value FROM cells WHERE row_id=? AND column_id=?", (row_id, column_id)
    ).fetchone()
    return value != (row["value"] if row else "")
