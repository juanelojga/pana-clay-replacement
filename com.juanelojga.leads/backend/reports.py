"""The pending-work reply and the completion notice use the same paid results."""

import json
import sqlite3
from collections import Counter

import spending


def column_counts(conn: sqlite3.Connection, run_id: int, kind: str) -> dict[str, int]:
    counts = Counter(
        r[0]
        for r in conn.execute("SELECT result FROM work WHERE run_id=? AND state='done'", (run_id,))
    )
    if kind == "find_people":
        return {"people_found": sum(int(n) * rows for n, rows in counts.items() if n)}
    return {k: counts[k] for k in ("verified", "risky", "not_found")}


def column_summary(conn: sqlite3.Connection, run: sqlite3.Row) -> str:
    counts = column_counts(conn, run["id"], run["kind"])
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
        people = counts["people_found"]
        return (
            f'Pana Leads finished "{col}" on {run["done"]} companies. Found {people} people. '
            f"It cost {spending.money(run['real_cost'])}."
        )
    return (
        f'Pana Leads finished "{col}" on {run["done"]} people: '
        f"{counts['verified']} Verified, {counts['risky']} Risky, "
        f"{counts['not_found']} Not found. It cost {spending.money(run['real_cost'])}."
    )
