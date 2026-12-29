"""Do not contact matching. Build one index per database transaction, never across calls."""

import hmac
import json
import os
import secrets
import sqlite3
import tempfile
from collections.abc import Iterable
from pathlib import Path

from pana_trick import Fail

KEY_BYTES = 32


def deletion_key(folder: Path, *, create: bool = False) -> bytes:
    """One key per install. Never replace a missing key while there are hashes."""
    path = folder / "deletions.key"
    if create and not path.exists():
        # All callers hold the database write lock. Publish only a complete key.
        folder.chmod(0o700)
        with tempfile.NamedTemporaryFile(dir=folder, delete=False) as temp:
            source = Path(temp.name)
            try:
                temp.write(secrets.token_bytes(KEY_BYTES))
                temp.flush()
                os.fsync(temp.fileno())
                path.hardlink_to(source)
            finally:
                source.unlink(missing_ok=True)
    try:
        key = path.read_bytes()
        if len(key) == KEY_BYTES and not path.stat().st_mode & 0o077:
            return key
    except OSError:
        pass
    raise Fail("Cannot check deleted people. Restore the private deletion key and try again.")


def digest(key: bytes, address: str) -> str:
    return hmac.digest(key, address.strip().lower().encode(), "sha256").hex()


def addresses(conn: sqlite3.Connection, ids: list[int]) -> set[str]:
    selected = json.dumps(ids)
    found = set()
    for value, candidates in conn.execute(
        """SELECT v.value,v.candidates FROM cells v JOIN columns c ON c.id=v.column_id
           WHERE v.row_id IN (SELECT value FROM json_each(?))
           AND c.type IN ('work_email','email')""",
        (selected,),
    ):
        if value:
            found.add(value.lower())
        found.update(c["email"].lower() for c in json.loads(candidates))
    for (raw,) in conn.execute(
        "SELECT data FROM work WHERE row_id IN (SELECT value FROM json_each(?)) AND data<>'{}'",
        (selected,),
    ):
        data = json.loads(raw)
        found.update(c["email"].lower() for c in data.get("candidates", []))
        if "found" in data:
            found.add(data["found"]["email"].lower())
    return found


def matching_people(conn: sqlite3.Connection, row_id: int) -> list[int]:
    # A table imported from a CSV can hold an ordinary email column before Work email.
    conn.create_function("email_key", 1, str.lower)
    ids = conn.execute(
        """WITH person_emails AS (
            SELECT v.row_id,email_key(v.value) AS email FROM cells v
            JOIN columns c ON c.id=v.column_id JOIN lead_tables t ON t.id=c.table_id
            WHERE c.type IN ('email','work_email') AND t.kind='people' AND v.value<>''
        ) SELECT ? UNION SELECT row_id FROM person_emails WHERE email IN (
            SELECT email FROM person_emails WHERE row_id=?
        )""",
        (row_id, row_id),
    )
    return [item[0] for item in ids]


def remember_deletion(
    conn: sqlite3.Connection, folder: Path, emails: set[str], by: str, stamp: str
) -> None:
    hashed = conn.execute("SELECT 1 FROM do_not_contact WHERE kind='hash' LIMIT 1").fetchone()
    key = deletion_key(folder, create=not hashed)
    entries = {}
    for address in emails:
        value = digest(key, address)
        conn.execute(
            """INSERT OR IGNORE INTO do_not_contact(kind,value,reason,added_by,added_at)
               VALUES('hash',?,'Deleted on request',?,?)""",
            (value, by, stamp),
        )
        entries[address] = conn.execute(
            "SELECT id FROM do_not_contact WHERE kind='hash' AND value=?", (value,)
        ).fetchone()[0]
        # Preserve blocks for other rows whose only candidate was discarded. Retire
        # the old id so a stale confirmation cannot remove a new deletion record.
        conn.execute(
            """INSERT OR IGNORE INTO blocked_candidates(row_id,entry_id)
               SELECT b.row_id,? FROM blocked_candidates b
               JOIN do_not_contact e ON e.id=b.entry_id
               WHERE e.kind='email' AND e.value=?""",
            (entries[address], address),
        )
        conn.execute("DELETE FROM do_not_contact WHERE kind='email' AND value=?", (address,))
    redact_shared_addresses(conn, entries)


def redact_shared_addresses(conn: sqlite3.Connection, entries: dict[str, int]) -> None:
    """An alternate address might also have been suggested for an unrelated person."""
    cells = conn.execute(
        """SELECT v.row_id,v.column_id,v.value,v.candidates FROM cells v
           JOIN columns c ON c.id=v.column_id JOIN lead_tables t ON t.id=c.table_id
           WHERE c.type IN ('email','work_email') AND t.kind='people'"""
    ).fetchall()
    for row, column, value, raw in cells:
        candidates = json.loads(raw)
        shared = {value.lower(), *(c["email"].lower() for c in candidates)} & entries.keys()
        if not shared:
            continue
        conn.executemany(
            "INSERT OR IGNORE INTO blocked_candidates(row_id,entry_id) VALUES(?,?)",
            ((row, entries[address]) for address in shared),
        )
        kept = [c for c in candidates if c["email"].lower() not in shared]
        if value.lower() in shared:
            conn.execute(
                """UPDATE cells SET value='',source='',email_status=NULL,by_hand=0
                   WHERE row_id=? AND column_id=?""",
                (row, column),
            )
        conn.execute(
            "UPDATE cells SET candidates=? WHERE row_id=? AND column_id=?",
            (json.dumps(kept), row, column),
        )


class ContactList:
    def __init__(self, conn: sqlite3.Connection, folder: Path) -> None:
        self.entries = {
            (kind, value): entry
            for entry, kind, value in conn.execute("SELECT id,kind,value FROM do_not_contact")
        }

        self.key = deletion_key(folder) if any(k == "hash" for k, _ in self.entries) else None

    def deleted(self, address: str) -> bool:
        return bool(self.key and address and ("hash", digest(self.key, address)) in self.entries)

    def deleted_row(self, fields: list[str]) -> bool:
        # Do this before mapping so an address mapped to text cannot restore a person.
        return bool(self.key) and any("@" in value and self.deleted(value) for value in fields)

    def domains(self, domain: str) -> set[int]:
        matches: set[int] = set()
        domain = domain.lower().removesuffix(".")
        while "." in domain:
            if found := self.entries.get(("domain", domain)):
                matches.add(found)
            domain = domain.partition(".")[2]
        return matches

    def matches(self, email: str) -> set[int]:
        email = email.strip().lower()
        matches = self.domains(email.partition("@")[2])
        if found := self.entries.get(("email", email)):
            matches.add(found)
        if self.key and email and (removed := self.entries.get(("hash", digest(self.key, email)))):
            matches.add(removed)
        return matches

    def blocked_rows(self, conn: sqlite3.Connection, ids: Iterable[int]) -> set[int]:
        if not self.entries:
            return set()
        selected = json.dumps(list(ids))
        blocked = {
            row
            for row, domain, discarded in conn.execute(
                """SELECT r.id,coalesce(r.domain,c.domain,r.prior_domain,''),
                    EXISTS(SELECT 1 FROM blocked_candidates b WHERE b.row_id=r.id)
                FROM lead_rows r LEFT JOIN lead_rows c ON c.id=r.company_row_id
                WHERE r.id IN (SELECT value FROM json_each(?))""",
                (selected,),
            )
            if discarded or self.domains(domain)
        }
        for row, address, candidates in conn.execute(
            """SELECT v.row_id,v.value,v.candidates FROM cells v
            JOIN columns col ON col.id=v.column_id
            JOIN lead_tables t ON t.id=col.table_id
            WHERE t.kind='people' AND col.type IN ('email','work_email')
              AND v.row_id IN (SELECT value FROM json_each(?))""",
            (selected,),
        ):
            if self.matches(address) or any(
                self.matches(c["email"]) for c in json.loads(candidates)
            ):
                blocked.add(row)
        return blocked
