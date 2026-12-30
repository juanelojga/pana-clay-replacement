"""Do not contact matching. Build one index per database transaction, never across calls."""

import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import tempfile
from collections.abc import Iterable
from dataclasses import dataclass
from enum import IntEnum
from pathlib import Path
from typing import NamedTuple

import formulas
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


class AddressField(IntEnum):
    OTHER = 0
    MAPPED = 1
    PERSONAL = 2
    WORK = 3
    RESEARCH = 4


def heading_role(name: str) -> AddressField:
    heading = re.sub(r"[\s_-]+", "", name.casefold())
    if heading in {
        "workemail",
        "workemailaddress",
        "businessemail",
        "businessemailaddress",
        "corporateemail",
        "corporateemailaddress",
        "correolaboral",
        "correocorporativo",
    }:
        return AddressField.WORK
    if heading in {
        "email",
        "emailaddress",
        "primaryemail",
        "personalemail",
        "secondaryemail",
        "correo",
        "correoelectrónico",
        "correoelectronico",
    }:
        return AddressField.PERSONAL
    return AddressField.OTHER


def email_heading(name: str) -> bool:
    return heading_role(name) != AddressField.OTHER


def address_field(kind: str, name: str, recorded: int | None) -> AddressField:
    # Preserve the original meaning after a rename or table copy. Only fall
    # back to an arbitrary Email mapping when the person has no clearer address.
    if recorded is not None:
        return AddressField(recorded)
    if kind == "work_email":
        return AddressField.RESEARCH
    if kind not in ("email", "text"):
        return AddressField.OTHER
    if role := heading_role(name):
        return role
    if kind == "text":
        return AddressField.OTHER
    words = set(re.findall(r"[a-z]+", name.casefold()))
    if words.intersection(
        {
            "manager",
            "supervisor",
            "boss",
            "assistant",
            "referrer",
            "jefe",
            "gerente",
            "asistente",
            "team",
            "shared",
            "company",
            "office",
            "department",
            "general",
            "group",
            "support",
            "equipo",
            "empresa",
        }
    ):
        return AddressField.OTHER
    if words == {"work", "address"}:
        return AddressField.WORK
    if words in ({"secondary"}, {"alternate"}, {"alternative"}):
        return AddressField.PERSONAL
    return AddressField.MAPPED


def queued_addresses(raw: str) -> set[str]:
    data = json.loads(raw)
    found = {c["email"].strip().lower() for c in data.get("candidates", [])}
    if "found" in data:
        found.add(data["found"]["email"].strip().lower())
    return found


def matching_people(conn: sqlite3.Connection, row_id: int) -> tuple[list[int], set[str]]:
    """Match copies by one identity, then collect every address and suggestion.

    A custom Email mapping can be an alias even after a better work address
    is found. A secondary custom value shared by distinct identities is a
    shared mailbox, so it cannot become a deletion restriction for either.
    """
    conn.create_function("email_key", 1, lambda value: value.strip().lower())
    conn.create_function("address_field", 3, address_field)
    matches = conn.execute(
        """WITH fields AS MATERIALIZED (
            SELECT v.row_id,v.column_id,email_key(v.value) AS email,
                   address_field(c.type,c.name,c.address_field) AS role
            FROM cells v JOIN columns c ON c.id=v.column_id
            JOIN lead_tables t ON t.id=c.table_id
            WHERE t.kind='people' AND instr(v.value,'@')>1
        ), identities AS (
            SELECT row_id,email,role,first_value(email) OVER (
                PARTITION BY row_id ORDER BY role DESC,column_id
            ) AS primary_email FROM fields WHERE role>0
        ), shared AS (
            SELECT email FROM identities WHERE role=? AND email<>primary_email
            GROUP BY email HAVING count(DISTINCT primary_email)>1
        )
        SELECT row_id,email FROM identities
        WHERE primary_email=(SELECT primary_email FROM identities WHERE row_id=? LIMIT 1)
        AND (role<>? OR email=primary_email OR email NOT IN (SELECT email FROM shared))""",
        (AddressField.MAPPED, row_id, AddressField.MAPPED),
    )
    ids = {row_id}
    emails = set[str]()
    for row, email in matches:
        ids.add(row)
        emails.add(email)
    rows = sorted(ids)
    selected = json.dumps(rows)
    for (raw,) in conn.execute(
        """SELECT candidates FROM cells WHERE candidates<>'[]'
           AND row_id IN (SELECT value FROM json_each(?))""",
        (selected,),
    ):
        emails.update(c["email"].strip().lower() for c in json.loads(raw))
    for (raw,) in conn.execute(
        "SELECT data FROM work WHERE row_id IN (SELECT value FROM json_each(?)) AND data<>'{}'",
        (selected,),
    ):
        emails.update(queued_addresses(raw))
    return rows, emails


def pending_for_deletion(conn: sqlite3.Connection, ids: list[int]) -> list[tuple[int, str]]:
    selected = json.dumps(ids)
    return [
        (row[0], row[1])
        for row in conn.execute(
            """SELECT w.id,r.kind FROM work w JOIN runs r ON r.id=w.run_id
           WHERE w.state IN ('pending','claimed') AND (
             w.row_id IN (SELECT value FROM json_each(?)) OR (
               r.kind='find_people' AND w.row_id IN (
                 SELECT company_row_id FROM lead_rows WHERE id IN (SELECT value FROM json_each(?))
               )
             )
           ) ORDER BY w.id""",
            (selected, selected),
        )
    ]


class Redaction(NamedTuple):
    row: int
    column: int | None
    addresses: list[str]
    clear: bool
    kept: str
    block: bool
    approval: str


def shared_addresses(
    conn: sqlite3.Connection, folder: Path, ids: list[int], emails: set[str], discarded: set[str]
) -> list[Redaction]:
    """Plan changes to surviving rows before confirmation, including unsaved checks."""
    if not emails and not discarded:
        return []
    key = deletion_key(folder) if discarded else None

    def matches(email: str) -> bool:
        return email in emails or (key is not None and digest(key, email) in discarded)

    deleted = set(ids)
    changes = []
    cells = conn.execute(
        """SELECT v.row_id,v.column_id,v.value,v.candidates,c.type,c.name,c.address_field,
                  r.approval FROM cells v
           JOIN columns c ON c.id=v.column_id JOIN lead_tables t ON t.id=c.table_id
           JOIN lead_rows r ON r.id=v.row_id
           WHERE t.kind='people' AND (c.type='work_email'
               OR (c.type IN ('email','text') AND instr(v.value,'@')>1))
           ORDER BY v.row_id,v.column_id"""
    )
    for row, column, value, raw, kind, name, role, approval in cells:
        if row in deleted:
            continue
        current = value.strip().lower()
        candidates = json.loads(raw) if raw != "[]" else []
        known = {current, *(c["email"].strip().lower() for c in candidates)}
        shared = sorted(email for email in known if email and matches(email))
        if shared:
            kept = [c for c in candidates if c["email"].strip().lower() not in shared]
            changes.append(
                Redaction(
                    row,
                    column,
                    shared,
                    current in shared,
                    json.dumps(kept),
                    address_field(kind, name, role) != AddressField.OTHER,
                    approval,
                )
            )

    # A queued suggestion can be shared even before it appears in a cell.
    for row, raw, approval in conn.execute(
        """SELECT w.row_id,w.data,r.approval FROM work w JOIN runs run ON run.id=w.run_id
           JOIN lead_rows r ON r.id=w.row_id WHERE run.kind='work_email'
           AND w.state IN ('pending','claimed') AND w.data<>'{}' ORDER BY w.id"""
    ):
        if row not in deleted:
            shared = sorted(email for email in queued_addresses(raw) if matches(email))
            if shared:
                changes.append(Redaction(row, None, shared, False, "[]", True, approval))
    return changes


@dataclass
class Deletion:
    rows: list[int]
    emails: set[str]
    discarded: set[str]
    work: list[tuple[int, str]]
    fields: list[tuple[int, str]]
    redactions: list[Redaction]
    blocked_jobs: list[int]

    @property
    def shared_rows(self) -> int:
        return len({change.row for change in self.redactions})

    @property
    def blocked_rows(self) -> int:
        return len({change.row for change in self.redactions if change.block})

    @property
    def blocked(self) -> bool:
        return bool(self.emails or self.discarded)

    def revision(self, row_revision: str) -> str:
        # Only the opaque revision and counts leave the handler. Never expose
        # another table's addresses, queued candidates or private matches.
        scope = [
            row_revision,
            self.rows,
            sorted(self.emails),
            sorted(self.discarded),
            self.work,
            self.fields,
            self.redactions,
            self.blocked_jobs,
        ]
        return hashlib.sha256(json.dumps(scope).encode()).hexdigest()


def deletion_scope(conn: sqlite3.Connection, row_id: int, folder: Path) -> Deletion:
    ids, emails = matching_people(conn, row_id)
    discarded = {
        r[0]
        for r in conn.execute(
            """SELECT address_key FROM blocked_candidates
           WHERE row_id IN (SELECT value FROM json_each(?))""",
            (json.dumps(ids),),
        )
    }
    fields = [
        (r[0], r[1])
        for r in conn.execute(
            """SELECT id,name FROM columns WHERE table_id=(
               SELECT table_id FROM lead_rows WHERE id=?
           ) ORDER BY position,id""",
            (row_id,),
        )
    ]
    redactions = shared_addresses(conn, folder, ids, emails, discarded)
    blocked = {change.row for change in redactions if change.block}
    blocked_jobs = (
        [
            job[0]
            for job in conn.execute(
                """SELECT w.id FROM work w JOIN runs r ON r.id=w.run_id
               WHERE r.kind='work_email' AND w.state IN ('pending','claimed')
               AND w.row_id IN (SELECT value FROM json_each(?)) ORDER BY w.id""",
                (json.dumps(sorted(blocked)),),
            )
        ]
        if blocked
        else []
    )
    return Deletion(
        ids, emails, discarded, pending_for_deletion(conn, ids), fields, redactions, blocked_jobs
    )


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
    conn: sqlite3.Connection, folder: Path, scope: Deletion, by: str, stamp: str
) -> None:
    # Discarded candidates no longer have plaintext. Promote their existing
    # keyed matches even when they were excluded by a domain-only restriction.
    key = deletion_key(folder) if scope.discarded else private_key(conn, folder)
    hashes = scope.discarded | {digest(key, address) for address in scope.emails}
    conn.executemany(
        """INSERT OR IGNORE INTO do_not_contact(kind,value,reason,added_by,added_at)
           VALUES('hash',?,'Deleted on request',?,?)""",
        ((value, by, stamp) for value in sorted(hashes)),
    )
    # Retire the old ids so stale confirmations cannot lift a deletion.
    plain = [
        (r[0],)
        for r in conn.execute("SELECT id,value FROM do_not_contact WHERE kind='email'")
        if digest(key, r[1]) in hashes
    ]
    conn.executemany("DELETE FROM do_not_contact WHERE id=?", plain)
    for change in scope.redactions:
        # A reference like Manager email is cleared for privacy. A shared personal
        # address or suggestion excludes the surviving person from outreach.
        if change.block:
            discard_addresses(conn, key, change.row, change.addresses)
        if change.column is None:
            continue
        if change.clear:
            conn.execute(
                """UPDATE cells SET value='',source='',note='',email_status=NULL,by_hand=0
                   WHERE row_id=? AND column_id=?""",
                (change.row, change.column),
            )
        conn.execute(
            "UPDATE cells SET candidates=? WHERE row_id=? AND column_id=?",
            (change.kept, change.row, change.column),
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
        for row, value in formulas.contact_values(conn, selected):
            matches = self.matches(value) if "@" in value else self.domains(value)
            if matches:
                blocked.add(row)
        return blocked
