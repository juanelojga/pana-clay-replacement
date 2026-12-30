"""Complete CSV pages for the screen and chat. No file or export log on the host."""

import hashlib
import json
import re
import sqlite3
from typing import Any

import formulas
from contacts import ContactList
from pana_trick import Fail

PAGE = 500
METADATA = ["Email status", "Approval", "Decided by", "Decided at"]
OFFSET_ERROR = "Use a valid offset for the next page."


def safe_value(value: str) -> str:
    # A spreadsheet may strip leading whitespace before interpreting a formula.
    return (
        "'" + value
        if value.lstrip().lstrip("\ufeff").lstrip().startswith(("=", "+", "-", "@"))
        else value
    )


def export_page(
    conn: sqlite3.Connection,
    table: sqlite3.Row,
    columns: list[sqlite3.Row],
    contacts: ContactList,
    *,
    scope: str,
    start: str,
) -> dict[str, Any]:
    formulas.prepare_values(conn, columns)
    people = table["kind"] == "people"
    if scope not in {"approved", "all"}:
        raise Fail("Choose all or approved.")
    if scope == "approved" and not people:
        raise Fail("Only people tables have approvals.")
    if not re.fullmatch(r"[0-9]{1,5}", start):
        raise Fail(OFFSET_ERROR)
    offset = int(start)
    rows = conn.execute(
        "SELECT id,approval,decided_by,decided_at FROM lead_rows WHERE table_id=? ORDER BY id",
        (table["id"],),
    ).fetchall()
    blocked = contacts.blocked_rows(conn, (r["id"] for r in rows))
    eligible = [
        r
        for r in rows
        if r["id"] not in blocked and (scope == "all" or r["approval"] == "approved")
    ]
    if scope == "approved" and not eligible:
        raise Fail("Nobody in this table is approved yet.")
    total = len(eligible)
    if offset % PAGE or (offset and offset >= total):
        raise Fail(OFFSET_ERROR)
    page = eligible[offset : offset + PAGE]
    saved = [col for col in columns if not col["draft"]]
    headers = [col["name"] for col in saved] + (METADATA if people else [])
    values: dict[int, dict[int, str]] = {r["id"]: {} for r in page}
    statuses: dict[int, str] = {}
    # Equal counts alone miss a replaced row or a change to an earlier page. Compute
    # the same revision for every page, streaming the saved values without retaining them.
    signature = hashlib.sha256(json.dumps([scope, headers, [tuple(r) for r in eligible]]).encode())
    for row_id, column_id, value, status in conn.execute(
        """SELECT v.row_id,v.column_id,v.value,v.email_status FROM current_values v
           JOIN columns c ON c.id=v.column_id WHERE (c.draft=0 OR c.type='work_email')
           AND v.row_id IN (SELECT value FROM json_each(?)) ORDER BY v.row_id,v.column_id""",
        (json.dumps([r["id"] for r in eligible]),),
    ):
        if total > PAGE:
            signature.update(
                json.dumps([row_id, column_id, value, status], ensure_ascii=False).encode()
            )
        if row_id in values:
            values[row_id][column_id] = value
            if status:
                statuses[row_id] = status.replace("_", " ").capitalize()
    result = []
    for row in page:
        fields = [values[row["id"]].get(col["id"], "") for col in saved]
        if people:
            fields.extend(
                [
                    statuses.get(row["id"], "Never searched"),
                    row["approval"].capitalize(),
                    row["decided_by"] or "",
                    row["decided_at"] or "",
                ]
            )
        result.append([safe_value(field) for field in fields])
    return {
        "columns": [safe_value(name) for name in headers],
        "rows": result,
        "exported": total,
        "left_out": len(blocked),
        **({"revision": signature.hexdigest()} if total > PAGE else {}),
        **({"next": offset + PAGE} if offset + PAGE < total else {}),
    }
