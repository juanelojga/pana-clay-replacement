"""Do not contact matching. Build one index per database transaction, never across calls."""

import hmac
import json
import os
import re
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


def email_heading(name: str) -> bool:
    # Ordinary imports may have an email column before the Work email research
    # column exists. A field such as “Manager email” does not identify this row.
    return re.sub(r"[\s_-]+", "", name.casefold()) in {
        "email",
        "emailaddress",
        "workemail",
        "workemailaddress",
        "businessemail",
        "businessemailaddress",
        "corporateemail",
        "primaryemail",
    }


def addresses(conn: sqlite3.Connection, ids: list[int]) -> set[str]:
    selected = json.dumps(ids)
    found = set()
    for value, candidates, kind, name in conn.execute(
        """SELECT v.value,v.candidates,c.type,c.name FROM cells v JOIN columns c ON c.id=v.column_id
           WHERE v.row_id IN (SELECT value FROM json_each(?))
           AND c.type IN ('work_email','email','text')""",
        (selected,),
    ):
        if "@" in value and (kind == "work_email" or email_heading(name)):
            found.add(value.strip().lower())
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
    # Use the Work email when available. Additional email fields are never a
    # reason to delete another person whose Work email is different.
    conn.create_function("email_key", 1, str.lower)
    conn.create_function("email_heading", 1, email_heading)
    ids = conn.execute(
        """WITH identities AS (
            SELECT v.row_id,email_key(trim(v.value)) AS email,
                   row_number() OVER (PARTITION BY v.row_id
                      ORDER BY c.type='work_email' DESC,c.position) AS priority
            FROM cells v JOIN columns c ON c.id=v.column_id
            JOIN lead_tables t ON t.id=c.table_id
            WHERE t.kind='people' AND (c.type='work_email'
               OR (c.type IN ('email','text') AND email_heading(c.name)))
               AND instr(v.value,'@')>1
        ) SELECT ? UNION SELECT row_id FROM identities WHERE priority=1 AND email=(
            SELECT email FROM identities WHERE row_id=? AND priority=1
        )""",
        (row_id, row_id),
    )
    return [item[0] for item in ids]


def private_key(conn: sqlite3.Connection, folder: Path) -> bytes:
    in_use = conn.execute(
        """SELECT 1 FROM do_not_contact WHERE kind='hash'
           UNION ALL SELECT 1 FROM blocked_candidates LIMIT 1"""
    ).fetchone()
    return deletion_key(folder, create=not in_use)


def domain_labels(domain: str) -> Iterable[str]:
    domain = domain.lower().removesuffix(".")
    while "." in domain:
        yield domain
        domain = domain.partition(".")[2]


def discard_addresses(
    conn: sqlite3.Connection, key: bytes, row_id: int, emails: Iterable[str]
) -> None:
    # An overlapping rule can be added *after* discard. Keep only private equality
    # tokens until the last applicable rule is removed. No address or source survives.
    for email in emails:
        domains = domain_labels(email.partition("@")[2])
        conn.execute(
            """INSERT OR IGNORE INTO blocked_candidates(row_id,address_key,domain_keys)
               VALUES(?,?,?)""",
            (row_id, digest(key, email), json.dumps([digest(key, d) for d in domains])),
        )


def prune_expired_blocks(conn: sqlite3.Connection, folder: Path) -> None:
    if not conn.execute("SELECT 1 FROM blocked_candidates LIMIT 1").fetchone():
        return
    key = deletion_key(folder)
    live = {
        value if kind == "hash" else digest(key, value)
        for kind, value in conn.execute("SELECT kind,value FROM do_not_contact")
    }
    remove = [
        (row, address)
        for row, address, domains in conn.execute(
            "SELECT row_id,address_key,domain_keys FROM blocked_candidates"
        )
        if address not in live and live.isdisjoint(json.loads(domains))
    ]
    conn.executemany("DELETE FROM blocked_candidates WHERE row_id=? AND address_key=?", remove)


def remember_deletion(
    conn: sqlite3.Connection, folder: Path, emails: set[str], by: str, stamp: str
) -> None:
    key = private_key(conn, folder)
    for address in emails:
        conn.execute(
            """INSERT OR IGNORE INTO do_not_contact(kind,value,reason,added_by,added_at)
               VALUES('hash',?,'Deleted on request',?,?)""",
            (digest(key, address), by, stamp),
        )
        # Retire the old id so a stale confirmation cannot remove a new deletion record.
        conn.execute("DELETE FROM do_not_contact WHERE kind='email' AND value=?", (address,))
    redact_shared_addresses(conn, key, emails)


def redact_shared_addresses(conn: sqlite3.Connection, key: bytes, emails: set[str]) -> None:
    """An alternate address might also have been suggested for an unrelated person."""
    cells = conn.execute(
        """SELECT v.row_id,v.column_id,v.value,v.candidates FROM cells v
           JOIN columns c ON c.id=v.column_id JOIN lead_tables t ON t.id=c.table_id
           WHERE t.kind='people' AND (c.type='work_email'
               OR (c.type IN ('email','text') AND instr(v.value,'@')>1))"""
    ).fetchall()
    for row, column, value, raw in cells:
        candidates = json.loads(raw)
        shared = {value.lower(), *(c["email"].lower() for c in candidates)} & emails
        if not shared:
            continue
        discard_addresses(conn, key, row, shared)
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
        for label in domain_labels(domain):
            if found := self.entries.get(("domain", label)):
                matches.add(found)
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
            WHERE t.kind='people' AND (col.type='work_email'
                  OR (col.type IN ('email','text') AND instr(v.value,'@')>1))
              AND v.row_id IN (SELECT value FROM json_each(?))""",
            (selected,),
        ):
            if self.matches(address) or any(
                self.matches(c["email"]) for c in json.loads(candidates)
            ):
                blocked.add(row)
        return blocked
