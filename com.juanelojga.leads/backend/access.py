"""Resolve Pana's signed caller once, then check each object under the database lock."""

import json
import sqlite3
from dataclasses import dataclass
from typing import Any

from addresses import validate_email
from pana_trick import Fail, Trick

type DB = sqlite3.Connection
PRIVATE = "You don't have access to that table."
VIEW_ONLY = "You can view this table but not change it. Ask the owner for Editor access."
OWNER_ONLY = "Only the owner can do that."
OTHER_WORKER = "That run belongs to someone else."
CREATOR_ONLY = "Only the table's creator or the owner can remove it."

# Explicit allowlist. New handlers default to owner-only.
GENERAL = {"overview", "list_tables", "pending_work", "table_created", "do_not_contact_added"}
READ = {
    "get_table",
    "get_row",
    "list_rows",
    "list_runs",
    "formula_preview",
    "run_preview",
    "export_table",
}
WORKER = {"work_claimed", "answers_saved", "companies_found"}
COLUMN = {"column_saved", "column_hidden", "column_changed", "column_moved", "column_removed"}
ROW = {"cell_edited", "person_approved", "person_rejected", "decision_undone", "person_deleted"}
UPLOAD = {"import_chunk_added", "import_preview", "import_finished"}
# Only the guest variants ask the host to wake the caller. Map them to
# the original operations for the same transaction and object checks.
GUEST_EVENTS = {
    "guest_company_search_started": "company_search_started",
    "guest_run_started": "run_started",
    "guest_run_resumed": "run_resumed",
}
WRITE = (
    COLUMN
    | ROW
    | UPLOAD
    | {
        "table_renamed",
        "table_duplicated",
        "table_removed",
        "column_added",
        "row_added",
        "rows_removed",
        "people_approved",
        "import_started",
        "company_search_started",
        "run_started",
        "run_stopped",
        "run_resumed",
    }
)


def object_id(value: int) -> int:
    if not 1 <= value < 2**63:
        raise Fail(PRIVATE)
    return value


def listed(trick: Trick, email: str) -> bool:
    try:
        allowed = json.loads((trick.data_dir / "full_access.json").read_text("utf-8"))
    except (OSError, ValueError, RecursionError):
        return False
    return isinstance(allowed, list) and any(
        isinstance(entry, str) and entry.strip().casefold() == email for entry in allowed
    )


@dataclass(frozen=True)
class Caller:
    actor: str = "owner"
    permission: str = "write"
    full: bool = True

    @property
    def admin(self) -> bool:
        return self.full and self.permission == "write"

    @property
    def principal(self) -> str:
        """Listed guests use the owner's tables and research. Human acts keep their email."""
        return "owner" if self.admin else self.actor

    @classmethod
    def identify(cls, trick: Trick) -> "Caller":
        role = trick.env.get("TRICK_CALLER_ROLE")
        if role == "owner":
            return cls()
        email = trick.env.get("TRICK_CALLER_EMAIL", "").strip().casefold()
        permission = trick.env.get("TRICK_CALLER_PERMISSION", "")
        if role != "guest" or permission not in {"read", "write"}:
            raise Fail(PRIVATE)
        try:
            validate_email(email)
        except Fail:
            raise Fail(PRIVATE) from None
        return cls(email, permission, listed(trick, email))

    def visit(self, conn: DB, stamp: str) -> None:
        conn.execute(
            """INSERT INTO teammates(email,first_seen,last_seen,permission)
            VALUES(?,?,?,?) ON CONFLICT(email) DO UPDATE SET
            last_seen=excluded.last_seen, permission=excluded.permission""",
            (self.actor, stamp, stamp, self.permission),
        )
        if self.permission == "read":
            # Work assigned before Pana downgraded this share cannot keep running.
            stopped = conn.execute(
                """UPDATE runs SET state='stopped',activity=?
                WHERE worker=? AND state IN ('running','paused') RETURNING id""",
                (stamp, self.actor),
            ).fetchall()
            clear_claims(conn, stopped)

    def role(self, conn: DB, table_id: int) -> str | None:
        if self.full:
            return "owner" if self.admin else "viewer"
        grant = conn.execute(
            "SELECT role FROM access WHERE table_id=? AND email=?", (table_id, self.actor)
        ).fetchone()
        if not grant:
            return None
        return str(grant["role"]) if self.permission == "write" else "viewer"

    def require(self, conn: DB, table_id: int, *, write: bool) -> None:
        if self.admin:
            return
        role = self.role(conn, table_id)
        if (
            not role
            or not conn.execute("SELECT 1 FROM lead_tables WHERE id=?", (table_id,)).fetchone()
        ):
            raise Fail(PRIVATE)
        if write and role == "viewer":
            raise Fail(VIEW_ONLY)

    def require_links(self, conn: DB, table_id: int, kind: str) -> None:
        if self.admin:
            return
        if kind == "find_people":
            target = conn.execute(
                "SELECT id FROM lead_tables WHERE company_table_id=?", (table_id,)
            ).fetchone()
            if target:
                self.require(conn, target[0], write=True)
        elif kind == "work_email" and not self.can_read_company(conn, table_id):
            raise Fail(PRIVATE)

    def check_handler(self, name: str) -> str:
        # A stale role must not start work on a route that wakes the wrong Pana
        # or leaves the worker asleep. Never take this decision from the payload.
        if (self.admin and name in GUEST_EVENTS) or (
            not self.admin and name in GUEST_EVENTS.values()
        ):
            raise Fail("Your access changed. Refresh and try again.")
        name = GUEST_EVENTS.get(name, name)
        if not self.admin and name not in GENERAL | READ | WRITE | WORKER:
            raise Fail(OWNER_ONLY)
        if self.permission == "read" and name == "table_created":
            raise Fail(VIEW_ONLY)
        return name

    def authorize(self, conn: DB, trick: Trick, name: str) -> None:
        if name in WORKER:
            job = conn.execute(
                "SELECT worker,table_id,kind FROM runs WHERE id=?",
                (object_id(trick.payload("run_id", int)),),
            ).fetchone()
            if not job:
                if not self.admin:
                    raise Fail(PRIVATE)
                return
            self.require(conn, job["table_id"], write=False)
            if self.principal != job["worker"]:
                raise Fail(OTHER_WORKER)
            self.require(conn, job["table_id"], write=True)
            self.require_links(conn, job["table_id"], job["kind"])
        elif self.admin:
            return
        elif name == "do_not_contact_added":
            if (
                self.permission != "write"
                or not conn.execute(
                    "SELECT 1 FROM access WHERE email=? AND role='editor' LIMIT 1", (self.actor,)
                ).fetchone()
            ):
                raise Fail(VIEW_ONLY)
        elif name in READ | WRITE:
            table_id = target(conn, trick, name, self.actor)
            self.require(conn, table_id, write=name not in READ)
            if (
                name == "table_removed"
                and not conn.execute(
                    "SELECT 1 FROM lead_tables WHERE id=? AND created_by=?", (table_id, self.actor)
                ).fetchone()
            ):
                raise Fail(CREATOR_ONLY)

    def table(self, conn: DB, row: sqlite3.Row) -> dict[str, Any]:
        result = dict(row)
        result["role"] = self.role(conn, row["id"])
        for key in ("company_table_id", "people_table_id"):
            if result.get(key) and not self.role(conn, result[key]):
                result[key] = None
        return result

    def visible_rows(self, conn: DB, ids: set[int]) -> set[int]:
        if self.full or not ids:
            return ids
        return {
            row[0]
            for row in conn.execute(
                """SELECT r.id FROM lead_rows r JOIN access a ON a.table_id=r.table_id
               WHERE a.email=? AND r.id IN (SELECT value FROM json_each(?))""",
                (self.actor, json.dumps(list(ids))),
            )
        }

    def visible_jobs(self, conn: DB, ids: set[int]) -> set[int]:
        if self.full or not ids:
            return ids
        return {
            row[0]
            for row in conn.execute(
                """SELECT w.id FROM work w JOIN runs r ON w.run_id=r.id
               JOIN access a ON a.table_id=r.table_id
               WHERE a.email=? AND w.id IN (SELECT value FROM json_each(?))""",
                (self.actor, json.dumps(list(ids))),
            )
        }

    def can_read_company(self, conn: DB, people_table: int) -> bool:
        parent = conn.execute(
            "SELECT company_table_id FROM lead_tables WHERE id=?", (people_table,)
        ).fetchone()
        return bool(parent and parent[0] and self.role(conn, parent[0]))


def target(conn: DB, trick: Trick, name: str, actor: str) -> int:
    """Resolve indirect IDs from stored relationships, never from accompanying UI fields."""

    def read(key: str) -> int:
        field = trick.param if name in READ or name == "import_preview" else trick.payload
        return object_id(field(key, int))

    if name in {"get_table", "table_renamed", "table_removed", "table_duplicated"}:
        return read("id")
    if name in COLUMN or name in {"run_preview", "run_started"}:
        key = "id" if name in COLUMN else "column_id"
        row = conn.execute("SELECT table_id FROM columns WHERE id=?", (read(key),)).fetchone()
    elif name in ROW or name == "get_row":
        key = "id" if name == "get_row" else "row_id"
        row = conn.execute("SELECT table_id FROM lead_rows WHERE id=?", (read(key),)).fetchone()
    elif name in {"run_stopped", "run_resumed"}:
        row = conn.execute("SELECT table_id FROM runs WHERE id=?", (read("id"),)).fetchone()
    elif name in UPLOAD:
        row = conn.execute(
            "SELECT table_id FROM imports WHERE id=? AND created_by=?",
            (read("import_id"), actor),
        ).fetchone()
    else:
        return read("table_id")
    if not row:
        raise Fail(PRIVATE)
    return int(row[0])


def grant(conn: DB, table_id: int, email: str, role: str, *, by: str, stamp: str) -> None:
    validate_email(email)
    if role not in {"editor", "viewer"}:
        raise Fail("Choose Viewer or Editor.")
    conn.execute(
        """INSERT INTO access(table_id,email,role,granted_by,granted_at)
                    VALUES(?,?,?,?,?) ON CONFLICT(table_id,email) DO UPDATE SET
                    role=excluded.role,granted_by=excluded.granted_by,granted_at=excluded.granted_at""",
        (table_id, email, role, by, stamp),
    )


def inventory(conn: DB) -> dict[str, Any]:
    teammates = [
        dict(r)
        for r in conn.execute("SELECT email,last_seen,permission FROM teammates ORDER BY email")
    ]
    seen = {p["email"] for p in teammates}
    tables = {
        r["id"]: {**r, "people": []}
        for r in conn.execute("SELECT id,name,created_by FROM lead_tables ORDER BY id DESC")
    }
    for table_id, email, role in conn.execute(
        "SELECT table_id,email,role FROM access ORDER BY email"
    ):
        tables[table_id]["people"].append({"email": email, "role": role, "seen": email in seen})
    return {"tables": list(tables.values()), "teammates": teammates}


def stop_work(conn: DB, table_id: int, email: str, stamp: str) -> int:
    # Stop the current worker, even after a handoff. Also stop dependent work
    # on linked tables if its destination or input is no longer allowed.
    stopped = conn.execute(
        """UPDATE runs SET state='stopped',activity=?
        WHERE worker=? AND state IN ('running','paused') AND (
            table_id=? OR
            (kind='find_people' AND table_id=(SELECT company_table_id FROM lead_tables WHERE id=?))
            OR (kind='work_email' AND table_id=(SELECT id FROM lead_tables WHERE company_table_id=?)
                AND NOT EXISTS (SELECT 1 FROM access WHERE table_id=? AND email=?)))
        RETURNING id""",
        (stamp, email, table_id, table_id, table_id, table_id, email),
    ).fetchall()
    clear_claims(conn, stopped)
    return len(stopped)


def clear_claims(conn: DB, stopped: list[sqlite3.Row]) -> None:
    conn.executemany(
        """UPDATE work SET state='pending',claimed_at=NULL WHERE run_id=?
                      AND state='claimed'""",
        ((row["id"],) for row in stopped),
    )
