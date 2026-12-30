"""Research tables shared by Pana chat and the Leads screen."""

import csv
import hashlib
import io
import json
import re
import secrets
import sqlite3
import unicodedata
from collections import Counter
from collections.abc import Callable, Iterator
from contextlib import contextmanager, suppress
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, timedelta
from http import HTTPStatus
from http.client import HTTPConnection, HTTPException
from typing import Any
from urllib.parse import urlsplit

import access
import background
import formulas
import messages
import reports
import spending
import treg
from addresses import company_domain, is_url, normalize_domain, validate_email
from contacts import (
    ContactList,
    Deletion,
    address_field,
    deletion_scope,
    discard_addresses,
    email_heading,
    pending_for_deletion,
    private_key,
    prune_expired_blocks,
    remember_deletion,
)
from csv_export import export_page
from pana_trick import Fail, Result, Trick
from research import (
    MAX_VALUE,
    RESEARCH_TYPES,
    check_answer,
    connection_required,
    finite,
    grouped_people,
    research_settings,
    string_field,
)
from work import (
    claim_rows,
    claimed_cell,
    expire_claims,
    protect_manual_answer,
    requeue_claims,
    review_revision,
    skip_unlinked_people,
    supersede_stopped,
)

PAGE_SIZE = 100
ACCENTS = re.compile("[\u0300-\u036f]")
MAX_ROW_ID = 2**63 - 1
MAX_NAME_LENGTH = 200

MIGRATIONS = [
    # Do not reuse a removed id while another client has a confirmation dialog open.
    """CREATE TABLE companies(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        domain TEXT NOT NULL UNIQUE
    )""",
    """
    CREATE TABLE lead_tables(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        kind TEXT NOT NULL CHECK(kind IN ('companies','people')),
        created_by TEXT NOT NULL DEFAULT 'owner',
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE TABLE columns(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL REFERENCES lead_tables ON DELETE CASCADE,
        position INTEGER NOT NULL,
        name TEXT NOT NULL COLLATE NOCASE,
        type TEXT NOT NULL,
        settings TEXT NOT NULL DEFAULT '{}',
        only_run_if TEXT NOT NULL DEFAULT '',
        builtin TEXT NOT NULL DEFAULT '',
        draft INTEGER NOT NULL DEFAULT 0,
        hidden INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        UNIQUE(table_id,name)
    );
    CREATE TABLE lead_rows(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL REFERENCES lead_tables ON DELETE CASCADE,
        domain TEXT,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        UNIQUE(table_id,domain)
    );
    CREATE INDEX rows_in_order ON lead_rows(table_id,id);
    CREATE TABLE cells(
        row_id INTEGER NOT NULL REFERENCES lead_rows ON DELETE CASCADE,
        column_id INTEGER NOT NULL REFERENCES columns ON DELETE CASCADE,
        value TEXT NOT NULL,
        state TEXT NOT NULL DEFAULT 'done',
        source TEXT NOT NULL DEFAULT '',
        note TEXT NOT NULL DEFAULT '',
        by_hand INTEGER NOT NULL DEFAULT 0,
        date TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        PRIMARY KEY(row_id,column_id)
    ) WITHOUT ROWID;
    CREATE INDEX column_cells ON cells(column_id);
    CREATE TABLE runs(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL REFERENCES lead_tables ON DELETE CASCADE,
        column_id INTEGER REFERENCES columns ON DELETE CASCADE,
        kind TEXT NOT NULL,
        started_by TEXT NOT NULL DEFAULT 'owner',
        scope TEXT NOT NULL,
        request TEXT NOT NULL,
        total INTEGER NOT NULL,
        done INTEGER NOT NULL DEFAULT 0,
        failed INTEGER NOT NULL DEFAULT 0,
        max_cost INTEGER NOT NULL DEFAULT 0,
        real_cost INTEGER NOT NULL DEFAULT 0,
        state TEXT NOT NULL DEFAULT 'running',
        created_at TEXT NOT NULL,
        activity TEXT NOT NULL,
        finished_at TEXT
    );
    CREATE UNIQUE INDEX running_table ON runs(table_id) WHERE state='running';
    CREATE INDEX recent_runs ON runs(table_id,id);
    CREATE TABLE work(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        run_id INTEGER NOT NULL REFERENCES runs ON DELETE CASCADE,
        row_id INTEGER REFERENCES lead_rows ON DELETE SET NULL,
        column_id INTEGER REFERENCES columns ON DELETE CASCADE,
        work_key TEXT UNIQUE NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        state TEXT NOT NULL DEFAULT 'pending',
        claimed_at TEXT
    );
    CREATE INDEX work_by_run ON work(run_id,state,id);
    CREATE INDEX work_by_cell ON work(row_id,column_id);
    CREATE TABLE imports(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL REFERENCES lead_tables ON DELETE CASCADE,
        created_by TEXT NOT NULL DEFAULT 'owner',
        created_at TEXT NOT NULL
    );
    CREATE INDEX table_imports ON imports(table_id);
    CREATE TABLE chunks(
        import_id INTEGER NOT NULL REFERENCES imports ON DELETE CASCADE,
        position INTEGER NOT NULL,
        text TEXT NOT NULL,
        PRIMARY KEY(import_id,position)
    ) WITHOUT ROWID;

    INSERT INTO lead_tables(name,kind)
        SELECT 'Companies','companies' WHERE EXISTS(SELECT 1 FROM companies);
    INSERT INTO columns(table_id,position,name,type,builtin)
        SELECT id,1,'Name','text','name' FROM lead_tables
        UNION ALL SELECT id,2,'Domain','text','domain' FROM lead_tables;
    INSERT INTO lead_rows(table_id,domain)
        SELECT t.id,c.domain FROM companies c CROSS JOIN lead_tables t ORDER BY c.id DESC;
    INSERT INTO cells(row_id,column_id,value)
        SELECT r.id,col.id,CASE col.builtin WHEN 'name' THEN c.name ELSE c.domain END
        FROM lead_rows r JOIN companies c ON r.domain=c.domain
        JOIN columns col ON r.table_id=col.table_id;
    DROP TABLE companies;
    """,
    # A redo can be stopped. Show its progress without touching the previous answer.
    """CREATE VIEW in_flight AS
        SELECT w.row_id,w.column_id,
               CASE w.state WHEN 'pending' THEN 'queued' ELSE 'working' END AS state
        FROM work w JOIN runs r ON w.run_id=r.id
        WHERE r.state='running' AND w.row_id IS NOT NULL AND w.state IN ('pending','claimed')
    """,
    # Add durable background work and expose progress without replacing earlier answers.
    """
    ALTER TABLE work ADD COLUMN step TEXT NOT NULL DEFAULT 'pana';
    ALTER TABLE work ADD COLUMN data TEXT NOT NULL DEFAULT '{}';
    ALTER TABLE work ADD COLUMN result TEXT NOT NULL DEFAULT '';
    ALTER TABLE runs ADD COLUMN paused_reason TEXT;
    ALTER TABLE runs ADD COLUMN dispatched INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE runs ADD COLUMN checks INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE runs ADD COLUMN lookups INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE cells ADD COLUMN provider TEXT NOT NULL DEFAULT '';
    ALTER TABLE cells ADD COLUMN cost INTEGER NOT NULL DEFAULT 0;
    DROP INDEX running_table;
    CREATE UNIQUE INDEX running_table ON runs(table_id) WHERE state IN ('running','paused');
    DROP VIEW in_flight;
    CREATE VIEW in_flight AS
        SELECT w.row_id,w.column_id,
               CASE WHEN w.step<>'pana' THEN 'checking'
                    WHEN w.state='pending' THEN 'queued' ELSE 'working' END AS state
        FROM work w JOIN runs r ON w.run_id=r.id WHERE r.state IN ('running','paused')
            AND w.row_id IS NOT NULL AND w.state IN ('pending','claimed');
    """,
    # Keep receipts after a run or table has been removed. The view holds unspent approvals.
    """
    CREATE TABLE treg_settings(
        id INTEGER PRIMARY KEY CHECK(id=1),
        monthly_budget INTEGER, max_per_run INTEGER, max_per_check INTEGER, max_per_lookup INTEGER,
        connected_at TEXT, balance INTEGER, balance_at TEXT, checked_at TEXT, problem TEXT
    );
    INSERT INTO treg_settings(id) VALUES(1);
    CREATE TABLE treg_calls(
        id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL, work_id INTEGER NOT NULL,
        row_id INTEGER, column_id INTEGER, kind TEXT NOT NULL, idempotency_key TEXT NOT NULL UNIQUE,
        max_cost INTEGER NOT NULL, real_cost INTEGER, provider TEXT, outcome TEXT,
        state TEXT NOT NULL CHECK(state IN ('sent','answered','unknown')),
        sent_at TEXT NOT NULL, answered_at TEXT
    );
    CREATE INDEX calls_by_run ON treg_calls(run_id,work_id);
    CREATE INDEX calls_by_month ON treg_calls(substr(sent_at,1,7));
    CREATE VIEW run_balances AS
        SELECT r.id, CASE WHEN r.state IN ('running','paused') AND
            json_extract(r.request,'$.unpaid') IS NULL THEN
            max(0,r.max_cost-r.real_cost-coalesce((SELECT sum(max_cost) FROM treg_calls
            WHERE run_id=r.id AND state='unknown'),0)) ELSE 0 END AS reserved
        FROM runs r;
    """,
    # A work address carries a separate status and its ordered evidence.
    """
    ALTER TABLE cells ADD COLUMN email_status TEXT
        CHECK(email_status IN ('verified','risky','probable','not_found'));
    ALTER TABLE cells ADD COLUMN candidates TEXT NOT NULL DEFAULT '[]';
    CREATE UNIQUE INDEX one_work_email ON columns(table_id) WHERE type='work_email';
    """,
    # Promote compatible fields in place. Keep typed or research columns and their run
    # history under an unused name, and copy their answers into the new built-ins.
    """
    ALTER TABLE lead_tables ADD COLUMN company_table_id INTEGER REFERENCES lead_tables;
    CREATE UNIQUE INDEX one_people_table ON lead_tables(company_table_id);
    ALTER TABLE lead_rows ADD COLUMN company_row_id INTEGER REFERENCES lead_rows ON DELETE SET NULL;
    ALTER TABLE lead_rows ADD COLUMN company_name TEXT NOT NULL DEFAULT '';
    CREATE INDEX people_at_company ON lead_rows(company_row_id);
    CREATE TEMP TABLE person_fields(name TEXT, builtin TEXT, type TEXT, position INTEGER);
    INSERT INTO person_fields VALUES
        ('Role','role','text',2),('Company','company','text',3),
        ('Profile link','profile_link','link',4);
    CREATE TEMP TABLE previous_fields AS
        SELECT c.id,f.builtin FROM columns c JOIN person_fields f ON c.name=f.name
        JOIN lead_tables t ON c.table_id=t.id WHERE t.kind='people'
            AND (c.type<>f.type OR c.draft=1 OR c.only_run_if<>'');
    WITH RECURSIVE available(id, table_id, base, n) AS (
        SELECT c.id,c.table_id,c.name,1 FROM columns c JOIN previous_fields p ON c.id=p.id
        UNION ALL
        SELECT a.id,a.table_id,a.base,a.n+1 FROM available a JOIN columns c
        ON c.table_id=a.table_id AND c.name=a.base||' (previous '||a.n||')'
    )
    UPDATE columns AS c SET name=(SELECT base||' (previous '||max(n)||')'
        FROM available WHERE id=c.id) WHERE c.id IN (SELECT id FROM previous_fields);
    UPDATE columns AS c SET builtin=f.builtin,name=f.name,type=f.type,settings='{}',
        only_run_if='',draft=0 FROM person_fields f
        WHERE c.table_id IN (SELECT id FROM lead_tables WHERE kind='people') AND c.name=f.name;
    INSERT INTO columns(table_id,position,name,type,builtin)
        SELECT t.id,f.position,f.name,f.type,f.builtin
        FROM lead_tables t CROSS JOIN person_fields f
        WHERE t.kind='people' AND NOT EXISTS
        (SELECT 1 FROM columns c WHERE c.table_id=t.id AND c.name=f.name);
    WITH ordered AS (
        SELECT c.id,row_number() OVER (PARTITION BY c.table_id
            ORDER BY CASE WHEN c.builtin='name' THEN 1 ELSE coalesce(f.position,5) END,
            c.draft,c.position,c.id) AS pos
        FROM columns c LEFT JOIN person_fields f ON c.builtin=f.builtin
        JOIN lead_tables t ON t.id=c.table_id WHERE t.kind='people'
    )
    UPDATE columns SET position=ordered.pos FROM ordered WHERE columns.id=ordered.id;
    INSERT INTO cells(row_id,column_id,value,state,source,note,by_hand,date)
        SELECT v.row_id,b.id,v.value,v.state,v.source,v.note,v.by_hand,v.date
        FROM previous_fields p JOIN cells v ON p.id=v.column_id
        JOIN lead_rows r ON r.id=v.row_id
        JOIN columns b ON b.table_id=r.table_id AND b.builtin=p.builtin;
    DROP TABLE previous_fields;
    DROP TABLE person_fields;
    UPDATE lead_rows AS r SET company_name=v.value FROM cells v
        JOIN columns c ON c.id=v.column_id WHERE r.id=v.row_id AND c.builtin='company';
    """,
    # Keep receipts visible across edits and the history's 20-run page boundary.
    """
    ALTER TABLE treg_settings ADD COLUMN cost_warning TEXT;
    CREATE INDEX calls_by_cell ON treg_calls(row_id,column_id);
    CREATE VIEW monthly_calls AS
        SELECT c.run_id,substr(c.sent_at,1,7) AS month,
               coalesce(c.real_cost,c.max_cost) AS cost,c.real_cost IS NULL AS uncertain
        FROM treg_calls c WHERE c.state IN ('answered','unknown') OR (
            c.state='sent' AND c.outcome IS NULL AND NOT EXISTS (
                SELECT 1 FROM runs r WHERE r.id=c.run_id AND r.state IN ('running','paused')
            )
        );
    """,
    # in_flight protects every unfinished cell. cell_progress is what a person sees: a paused
    # run makes no progress, so its earlier answers show again.
    """
    DROP VIEW in_flight;
    CREATE VIEW in_flight AS
        SELECT w.row_id,w.column_id,
               CASE WHEN r.state='paused' THEN 'paused'
                    WHEN w.step<>'pana' THEN 'checking'
                    WHEN w.state='pending' THEN 'queued' ELSE 'working' END AS state
        FROM work w JOIN runs r ON w.run_id=r.id WHERE r.state IN ('running','paused')
            AND w.row_id IS NOT NULL AND w.state IN ('pending','claimed');
    CREATE VIEW cell_progress AS
        SELECT p.row_id,p.column_id,p.state FROM in_flight p
        WHERE p.state<>'paused' OR NOT EXISTS (
            SELECT 1 FROM cells c WHERE c.row_id=p.row_id AND c.column_id=p.column_id
        );
    """,
    # Decisions belong to a row. Private comparison tokens for discarded addresses
    # expire with their last matching restriction.
    """
    ALTER TABLE lead_rows ADD COLUMN approval TEXT NOT NULL DEFAULT 'pending'
        CHECK(approval IN ('pending','approved','rejected'));
    ALTER TABLE lead_rows ADD COLUMN decided_by TEXT;
    ALTER TABLE lead_rows ADD COLUMN decided_at TEXT;
    ALTER TABLE columns ADD COLUMN address_field INTEGER CHECK(address_field BETWEEN 0 AND 4);
    ALTER TABLE lead_rows ADD COLUMN prior_domain TEXT;
    ALTER TABLE lead_rows ADD COLUMN search_run INTEGER REFERENCES runs(id) ON DELETE SET NULL;
    ALTER TABLE lead_rows ADD COLUMN company_match TEXT
        CHECK(company_match IN ('candidate','confirmed'));
    ALTER TABLE lead_rows ADD COLUMN match_checks TEXT NOT NULL DEFAULT '[]';
    UPDATE lead_rows SET company_match='candidate'
        WHERE domain IS NOT NULL AND id IN (
            SELECT v.row_id FROM cells v JOIN columns c ON c.id=v.column_id
            WHERE c.builtin='name' AND v.provider<>''
        );
    CREATE TRIGGER clear_removed_inputs BEFORE DELETE ON lead_rows BEGIN
        UPDATE work SET data='{}' WHERE row_id=OLD.id AND data<>'{}';
    END;
    CREATE TRIGGER remember_company_domain BEFORE DELETE ON lead_rows
        WHEN OLD.domain IS NOT NULL BEGIN
        UPDATE lead_rows SET prior_domain=OLD.domain WHERE company_row_id=OLD.id;
    END;
    CREATE INDEX approved_people ON lead_rows(table_id) WHERE approval='approved';
    CREATE TABLE decisions(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        row_id INTEGER NOT NULL REFERENCES lead_rows ON DELETE CASCADE,
        action TEXT NOT NULL CHECK(action IN (
            'approved','rejected','undone','reset_by_edit','reset_by_do_not_contact')),
        actor TEXT NOT NULL,
        at TEXT NOT NULL
    );
    CREATE INDEX row_decisions ON decisions(row_id,id);
    CREATE TABLE do_not_contact(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL CHECK(kind IN ('email','domain','hash')),
        value TEXT NOT NULL,
        reason TEXT NOT NULL,
        added_by TEXT NOT NULL,
        added_at TEXT NOT NULL,
        UNIQUE(kind,value)
    );
    CREATE TABLE blocked_candidates(
        row_id INTEGER NOT NULL REFERENCES lead_rows ON DELETE CASCADE,
        address_key TEXT NOT NULL,
        domain_keys TEXT NOT NULL,
        PRIMARY KEY(row_id,address_key)
    ) WITHOUT ROWID;
    """,
    # Keep the evidence the reviewer saw. All pre-sharing runs belong to the owner.
    """
    ALTER TABLE cells ADD COLUMN facts_used TEXT NOT NULL DEFAULT '[]';
    ALTER TABLE decisions ADD COLUMN changed TEXT;
    ALTER TABLE runs ADD COLUMN worker TEXT NOT NULL DEFAULT 'owner';
    ALTER TABLE runs ADD COLUMN reported INTEGER NOT NULL DEFAULT 0 CHECK(reported IN (0,1));
    UPDATE runs SET worker=started_by,reported=(state='finished');
    CREATE TABLE access(
        table_id INTEGER NOT NULL REFERENCES lead_tables ON DELETE CASCADE,
        email TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('viewer','editor')),
        granted_by TEXT NOT NULL,
        granted_at TEXT NOT NULL,
        PRIMARY KEY(table_id,email)
    ) WITHOUT ROWID;
    CREATE INDEX access_by_email ON access(email,table_id);
    CREATE TABLE teammates(
        email TEXT PRIMARY KEY,
        first_seen TEXT NOT NULL,
        last_seen TEXT NOT NULL,
        permission TEXT NOT NULL CHECK(permission IN ('read','write'))
    ) WITHOUT ROWID;
    """,
]


Handler = Callable[[], Result]


class Leads(Trick):
    """Check the signed caller on entry and the current role under each transaction lock."""

    caller = access.Caller()
    action = ""

    def handler(self, name: str) -> Callable[[Handler], Handler]:
        register = super().handler(name)

        def guard(fn: Handler) -> Handler:
            def checked() -> Result:
                caller = access.Caller.identify(self)
                if caller.actor != "owner":
                    # Remember visits even when the following operation is refused or rolled back.
                    with super(Leads, self).db() as conn:
                        caller.visit(conn, now())
                action = caller.check_handler(name)
                previous = self.action, self.caller
                self.action, self.caller = action, caller
                try:
                    return fn()
                finally:
                    self.action, self.caller = previous

            return register(checked)

        return guard

    @contextmanager
    def db(self) -> Iterator[sqlite3.Connection]:
        with super().db() as conn:
            if self.action:
                self.caller.authorize(conn, self, self.action)
            yield conn


trick = Leads(MIGRATIONS)


@trick.handler("overview")
def overview() -> Result:
    with trick.db() as conn:
        return dict(
            conn.execute(
                """SELECT count(*) AS tables,coalesce(sum(
            (SELECT count(*) FROM lead_rows WHERE table_id=t.id)),0) AS count
            FROM lead_tables t WHERE ? OR t.id IN
            (SELECT table_id FROM access WHERE email=?)""",
                (trick.caller.full, actor()),
            ).fetchone()
        )


@trick.handler("list_tables")
def list_tables() -> Result:
    with work_db(query=True) as conn:
        rows = conn.execute(
            """
            SELECT t.id,t.name,t.kind,t.created_at,t.created_by,t.company_table_id,
                (SELECT id FROM lead_tables WHERE company_table_id=t.id) AS people_table_id,
                (SELECT count(*) FROM lead_rows WHERE table_id=t.id) AS rows,
                (SELECT count(*) FROM columns WHERE table_id=t.id AND draft=0) AS columns,
                CASE WHEN t.kind='people' THEN (SELECT count(*) FROM lead_rows
                    WHERE table_id=t.id AND approval='approved') END AS approved,
                (SELECT json_object('id',id,'kind',kind,'state',state,'done',done,
                    'total',total,'at',activity,'candidates',json_extract(request,'$.candidates'))
                 FROM runs WHERE table_id=t.id
                 ORDER BY (state IN ('running','paused')) DESC,activity DESC,id DESC
                 LIMIT 1) AS last_run
            FROM lead_tables t WHERE ? OR t.id IN (SELECT table_id FROM access WHERE email=?)
            ORDER BY t.id DESC""",
            (trick.caller.full, actor()),
        )
        items = []
        for row in rows:
            item = {
                **trick.caller.table(conn, row),
                "last_run": json.loads(row["last_run"] or "null"),
            }
            if item["kind"] != "people":
                del item["approved"]
            if last := item["last_run"]:
                if last["candidates"] is None:
                    del last["candidates"]
                else:
                    last["confirmed"] = last["done"] - last["candidates"]
            items.append(item)
        return {
            "items": items,
            "me": {
                "role": "owner" if trick.caller.admin else "teammate",
                "email": "" if actor() == "owner" else actor(),
            },
            "can_create": trick.caller.permission == "write",
            **(editor_pricing(conn) if any(t["role"] == "editor" for t in items) else {}),
        }


type Record = dict[str, Any]
type DB = sqlite3.Connection


def new_id(cursor: sqlite3.Cursor) -> int:
    if cursor.lastrowid is None:
        raise RuntimeError("Insert returned no id")
    return cursor.lastrowid


def checked_name(value: str, kind: str) -> str:
    name = value.strip()
    if not name:
        raise Fail(f"Enter a {kind} name.")
    if len(name) > MAX_NAME_LENGTH:
        raise Fail(f"Use 200 characters or fewer for the {kind} name.")
    return name


def table(conn: DB, table_id: int) -> sqlite3.Row:
    record: sqlite3.Row | None = conn.execute(
        """SELECT t.*,(SELECT id FROM lead_tables WHERE company_table_id=t.id) AS people_table_id,
           (SELECT count(*) FROM lead_rows WHERE table_id=t.id) AS rows
           FROM lead_tables t WHERE id=?""",
        (table_id,),
    ).fetchone()
    if not record:
        raise Fail("That table no longer exists.")
    return record


def columns(conn: DB, table_id: int) -> list[sqlite3.Row]:
    return conn.execute(
        "SELECT * FROM columns WHERE table_id=? ORDER BY draft,position,id", (table_id,)
    ).fetchall()


def describe_column(col: sqlite3.Row) -> Record:
    return {
        "id": col["id"],
        "name": col["name"],
        "type": col["type"],
        "position": col["position"],
        "settings": json.loads(col["settings"]),
        "only_run_if": json.loads(col["only_run_if"]) if col["only_run_if"] else "",
        "builtin": col["builtin"],
        "draft": bool(col["draft"]),
        "hidden": bool(col["hidden"]),
    }


@trick.handler("table_created")
def table_created() -> Result:
    name = checked_name(trick.payload("name"), "table")
    kind = trick.payload("kind")
    if kind not in ("companies", "people"):
        raise Fail("Choose companies or people.")
    with trick.db() as conn:
        return {"id": create_table(conn, name, kind)}


def new_table(conn: DB, name: str, kind: str, company_id: int | None, creator: str) -> int:
    table_id = new_id(
        conn.execute(
            "INSERT INTO lead_tables(name,kind,company_table_id,created_by) VALUES (?,?,?,?)",
            (name, kind, company_id, creator),
        )
    )
    if creator != "owner":
        access.grant(conn, table_id, creator, "editor", by=creator, stamp=now())
    return table_id


def create_table(
    conn: DB, name: str, kind: str, company_id: int | None = None, *, creator: str | None = None
) -> int:
    table_id = new_table(conn, name, kind, company_id, creator or trick.caller.principal)
    names = (
        ["Name", "Domain"] if kind == "companies" else ["Name", "Role", "Company", "Profile link"]
    )
    conn.executemany(
        """INSERT INTO columns(table_id,position,name,type,builtin)
        VALUES(?,?,?,?,?)""",
        [
            (
                table_id,
                pos,
                label,
                "link" if label == "Profile link" else "text",
                label.lower().replace(" ", "_"),
            )
            for pos, label in enumerate(names, 1)
        ],
    )
    return table_id


def people_table(conn: DB, table_id: int, *, worker: str | None = None) -> int:
    company = table(conn, table_id)
    if company["people_table_id"]:
        trick.caller.require(conn, company["people_table_id"], write=True)
        return int(company["people_table_id"])
    return create_table(conn, company["name"] + " people", "people", table_id, creator=worker)


@trick.handler("get_table")
def get_table() -> Result:
    table_id = trick.param("id", int)
    with trick.db() as conn:
        return {
            "table": trick.caller.table(conn, table(conn, table_id)),
            "columns": [describe_column(col) for col in columns(conn, table_id)],
            **(editor_pricing(conn) if trick.caller.role(conn, table_id) == "editor" else {}),
        }


@trick.handler("table_renamed")
def table_renamed() -> Result:
    name = checked_name(trick.payload("name"), "table")
    with trick.db() as conn:
        if not conn.execute(
            "UPDATE lead_tables SET name=? WHERE id=?", (name, trick.payload("id", int))
        ).rowcount:
            raise Fail("That table no longer exists.")
    return None


@trick.handler("table_removed")
def table_removed() -> Result:
    with trick.db() as conn:
        table_id = trick.payload("id", int)
        target = table(conn, table_id)
        if target["people_table_id"]:
            if not trick.caller.role(conn, target["people_table_id"]):
                raise Fail("Ask the owner to remove this table.")
            linked = table(conn, target["people_table_id"])
            raise Fail(f'Remove "{linked["name"]}" first.')
        conn.execute("DELETE FROM lead_tables WHERE id=?", (table_id,))
    return None


MAX_COLUMNS = 50
MAX_CHOICES = 50
MAX_ROWS = 5000
DATA_TYPES = {"text", "number", "link", "email", "date", "choice", "checkbox"}


def decode(text: str, message: str) -> object:
    try:
        return json.loads(text)
    except (ValueError, RecursionError):
        raise Fail(message) from None


def column(conn: DB, column_id: int, table_id: int | None = None) -> sqlite3.Row:
    col: sqlite3.Row | None = conn.execute(
        "SELECT * FROM columns WHERE id=?", (column_id,)
    ).fetchone()
    if not col or (table_id is not None and col["table_id"] != table_id):
        raise Fail("That column no longer exists.")
    return col


def choices(settings: Record) -> list[str]:
    values = settings.get("choices")
    if (
        not isinstance(values, list)
        or not values
        or any(not isinstance(v, str) or not v.strip() for v in values)
    ):
        raise Fail("Add at least one choice.")
    if len(values) > MAX_CHOICES:
        raise Fail("Use up to 50 choices.")
    return [v.strip() for v in values]


def only_run_if(text: str, cols: list[sqlite3.Row], editing: int | None) -> str:
    if not text:
        return ""
    message = "That Only run if condition is not valid."
    rule = decode(text, message)
    if not isinstance(rule, dict) or not valid_condition(rule, CONDITIONS):
        raise Fail(message)
    if rule["column_id"] == editing:
        raise Fail("Only run if cannot use its own column.")
    if not any(c["id"] == rule["column_id"] for c in cols):
        raise Fail("Only run if needs a column from this table.")
    return json.dumps(
        {"column_id": rule["column_id"], "op": rule["op"], "value": text_value(rule.get("value"))}
    )


def column_definition(
    conn: DB,
    table_id: int,
    name: str,
    kind: str,
    settings: object,
    *,
    condition: str,
    editing: int | None = None,
) -> tuple[str, str, str]:
    name = checked_name(name, "column")
    existing = columns(conn, table_id)
    unique = {"message_draft": "Message draft", "work_email": "Work email"}
    if kind in unique and any(c["id"] != editing and c["type"] == kind for c in existing):
        raise Fail(f"A people table can have one {unique[kind]} column.")
    if any(c["id"] != editing and c["name"].casefold() == name.casefold() for c in existing):
        raise Fail("This table already has a column with that name.")
    if editing is None and len(existing) >= MAX_COLUMNS:
        raise Fail("A table can have up to 50 columns.")
    if not isinstance(settings, dict):
        raise Fail("That column type is not available.")
    if kind == "formula":
        if condition:
            raise Fail("Formula columns have no Only run if.")
        text = settings.get("formula")
        if not isinstance(text, str):
            raise Fail("Write a formula.")
        return name, json.dumps({"formula": text}), ""
    if kind in RESEARCH_TYPES:
        settings = research_settings(
            kind,
            settings,
            table(conn, table_id)["kind"],
            connected=connected(conn),
            admin=trick.caller.admin,
        )
        if kind == "message_draft" and condition:
            rule = decode(condition, "That Only run if condition is not valid.")
            if rule == {"op": "approval_is", "value": "approved"}:
                return name, json.dumps(settings), json.dumps(rule)
        return name, json.dumps(settings), only_run_if(condition, existing, editing)
    if kind not in DATA_TYPES:
        raise Fail("That column type is not available.")
    if condition:
        raise Fail("Only columns that run can have Only run if.")
    config = {"choices": choices(settings)} if kind == "choice" else {}
    return name, json.dumps(config), ""


def insert_column(
    conn: DB, table_id: int, name: str, kind: str, settings: object, *, condition: str = ""
) -> int:
    definition = column_definition(conn, table_id, name, kind, settings, condition=condition)
    return new_id(
        conn.execute(
            """INSERT INTO columns(table_id,position,type,name,settings,only_run_if,draft)
        VALUES (?,(SELECT count(*)+1 FROM columns WHERE table_id=? AND draft=0),?,?,?,?,?)""",
            (table_id, table_id, kind, *definition, kind in RESEARCH_TYPES),
        )
    )


def column_settings() -> object:
    return decode(trick.payload("settings"), "That column type is not available.")


@trick.handler("column_added")
def column_added() -> Result:
    table_id = trick.payload("table_id", int)
    with trick.db() as conn:
        table(conn, table_id)
        col_id = insert_column(
            conn,
            table_id,
            trick.payload("name"),
            trick.payload("type"),
            column_settings(),
            condition=trick.payload("only_run_if"),
        )
        if trick.payload("type") == "formula":
            formulas.expressions(columns(conn, table_id))
            reset_blocked(conn, ContactList(conn, trick.data_dir))
        return {"id": col_id, "draft": trick.payload("type") in RESEARCH_TYPES}


DUPLICATE = "That domain is already in this table."
MAX_SELECTION = 500


def data_value(col: sqlite3.Row, value: str) -> str:
    if len(value) > MAX_VALUE:
        raise Fail("Use 5,000 characters or fewer.")
    kind = col["type"]
    if kind == "number" and not finite(value):
        raise Fail("Enter a number.")
    if kind == "link" and not is_url(value):
        try:
            normalize_domain(value)
        except Fail:
            raise Fail("Enter a link like https://example.com.") from None
        return "https://" + value
    if kind in {"email", "work_email"}:
        validate_email(value)
    if kind == "date":
        try:
            if date.fromisoformat(value).isoformat() != value:
                raise ValueError
        except ValueError:
            raise Fail("Enter a date as YYYY-MM-DD.") from None
    if kind == "choice":
        options = json.loads(col["settings"])["choices"]
        if value not in options:
            raise Fail(f"Choose one of: {', '.join(options)}.")
    if kind == "checkbox" and value not in {"true", "false"}:
        raise Fail("Use true or false.")
    return value


def text_value(raw: object) -> str:
    if raw is None:
        return ""
    if isinstance(raw, bool):
        return "true" if raw else "false"
    if isinstance(raw, str | int | float):
        return str(raw).strip()
    raise Fail("Enter a value.")


def checked_value(col: sqlite3.Row, raw: object) -> str:
    value = text_value(raw)
    if col["builtin"] == "name":
        if not value:
            raise Fail("Enter a name.")
        if len(value) > MAX_NAME_LENGTH:
            raise Fail("Use 200 characters or fewer for the name.")
    if col["builtin"] == "domain":
        return company_domain(value)
    if value and col["type"] in {"ai", "fit_score"}:
        check_answer(col["type"], json.loads(col["settings"]), value, by_hand=True)
        return value
    return data_value(col, value) if value else ""


def insert_row(
    conn: DB, table_id: int, domain: str | None, values: dict[int, str], source: str = ""
) -> int:
    try:
        row_id = new_id(
            conn.execute("INSERT INTO lead_rows(table_id,domain) VALUES(?,?)", (table_id, domain))
        )
    except sqlite3.IntegrityError:
        raise Fail("Domain: " + DUPLICATE) from None
    conn.executemany(
        "INSERT INTO cells(row_id,column_id,value,source) VALUES (?,?,?,?)",
        [(row_id, key, v, source) for key, v in values.items() if v],
    )
    if domain is None:
        conn.execute(
            """UPDATE lead_rows SET company_name=coalesce((
                SELECT v.value FROM cells v JOIN columns c ON v.column_id=c.id
                WHERE v.row_id=? AND c.builtin='company'),'') WHERE id=?""",
            (row_id, row_id),
        )
    return row_id


@trick.handler("row_added")
def row_added() -> Result:
    table_id = trick.payload("table_id", int)
    with trick.db() as conn:
        if table(conn, table_id)["rows"] >= MAX_ROWS:
            raise Fail("This table is full. A table can hold 5,000 rows.")
        raw = decode(trick.payload("values"), "Add values for data columns only.")
        cols = {str(c["id"]): c for c in columns(conn, table_id)}
        if not isinstance(raw, dict) or not raw.keys() <= cols.keys():
            raise Fail("That column no longer exists.")
        if any(cols[key]["type"] not in DATA_TYPES for key in raw):
            raise Fail("Add values for data columns only.")
        domain = None
        values = {}
        for key, col in cols.items():
            if col["type"] not in DATA_TYPES:
                continue
            try:
                value = checked_value(col, raw.get(key))
            except Fail as exc:
                raise Fail(f"{col['name']}: {exc.message}") from None
            if col["builtin"] == "domain":
                domain = value
            values[col["id"]] = value
        if domain is None:
            contacts = ContactList(conn, trick.data_dir)
            if any(
                contacts.deleted(values.get(c["id"], ""))
                for c in cols.values()
                if c["type"] in {"email", "text"} and "@" in values.get(c["id"], "")
            ):
                raise Fail("That address belongs to a deleted person.")
        row_id = insert_row(conn, table_id, domain, values)
        finish_full_searches(conn, table_id)
        return {"id": row_id}


def row_table(conn: DB, row_id: int) -> int:
    row = conn.execute("SELECT table_id FROM lead_rows WHERE id=?", (row_id,)).fetchone()
    if not row:
        raise Fail("That row no longer exists.")
    return int(row["table_id"])


CONDITIONS = {"is", "is_not", "is_empty", "is_not_empty", "greater_than", "less_than"}
FILTERS = CONDITIONS | {"contains", "state_is", "email_status_is"}
EMAIL_FILTERS = {"verified", "risky", "probable", "not_found", "never", "missing"}
MAX_FILTERS = 10
FILTER_ERROR = "That filter is not valid."


def valid_condition(item: object, ops: set[str]) -> bool:
    return (
        isinstance(item, dict)
        and type(item.get("column_id")) is int
        and isinstance(item.get("op"), str)
        and item["op"] in ops
        and (
            (item["op"] in {"is_empty", "is_not_empty"} and item.get("value") is None)
            or isinstance(item.get("value"), str | int | float | bool)
        )
    )


def numeric_column(col: sqlite3.Row) -> bool:
    return bool(
        col["type"] in {"number", "formula"}
        or json.loads(col["settings"]).get("answer") == "number"
    )


def matches(actual: str | None, op: str, want: str, numeric: bool = False) -> bool:
    value = (actual or "").casefold()
    want = want.casefold()
    if op == "is_empty":
        return not value
    if op == "is_not_empty":
        return bool(value)
    if op == "contains":
        return want in value
    if numeric and op in {"is", "is_not"} and finite(value) and finite(want):
        return (float(value) == float(want)) == (op == "is")
    if op == "is":
        return value == want
    if op == "is_not":
        return value != want
    if not value or not want:
        return False
    if finite(value) and finite(want):
        return float(value) > float(want) if op == "greater_than" else float(value) < float(want)
    if finite(want):
        return False
    return value > want if op == "greater_than" else value < want


def fold(text: str) -> str:
    """Ignore capitalization and accents, so "clinica" finds "Clínica"."""
    if text.isascii():
        return text.lower()
    return ACCENTS.sub("", unicodedata.normalize("NFD", text.casefold()))


def filter_people(conn: DB, item: Record, parent: sqlite3.Row) -> None:
    if parent["kind"] != "people":
        raise Fail(FILTER_ERROR)
    want = text_value(item.get("value"))
    if item["op"] == "approval_is" and want in ("pending", "approved", "rejected"):
        conn.execute(
            """DELETE FROM matching WHERE id IN
               (SELECT id FROM lead_rows WHERE table_id=? AND approval<>?)""",
            (parent["id"], want),
        )
    elif item["op"] == "blocked_is" and want in ("true", "false"):
        ids = [r[0] for r in conn.execute("SELECT id FROM matching")]
        status = people_status(conn, ids)
        conn.executemany(
            "DELETE FROM matching WHERE id=?",
            ((i,) for i in ids if status[i]["blocked"] != (want == "true")),
        )
    else:
        raise Fail(FILTER_ERROR)


def visible_rows(conn: DB, parent: sqlite3.Row, cols: dict[int, sqlite3.Row]) -> int:
    table_id = parent["id"]
    # Keep only ids between filters. The cell index serves one lookup per remaining row.
    search = fold(trick.param("search", default="").strip())
    filters = decode(trick.param("filters", default="[]") or "[]", FILTER_ERROR)
    if not isinstance(filters, list) or len(filters) > MAX_FILTERS:
        raise Fail(FILTER_ERROR)
    # A plain page needs computed values only for the rows being displayed.
    needed = search or filters or trick.param("sort", default="")
    formulas.prepare_values(conn, list(cols.values()) if needed else [])
    conn.create_function("fold", 1, fold)
    conn.create_function("matches", 4, matches)
    conn.execute("CREATE TEMP TABLE matching(id INTEGER PRIMARY KEY)")
    conn.execute(
        """INSERT INTO matching SELECT r.id FROM lead_rows r WHERE table_id=?
        AND (?='' OR EXISTS(SELECT 1 FROM current_values c
            WHERE c.row_id=r.id AND instr(fold(value),?)))""",
        (table_id, search, search),
    )
    for item in filters:
        if isinstance(item, dict) and item.get("op") in ("approval_is", "blocked_is"):
            filter_people(conn, item, parent)
            continue
        if not valid_condition(item, FILTERS) or item["column_id"] not in cols:
            raise Fail(FILTER_ERROR)
        col_id = item["column_id"]
        want = text_value(item.get("value"))
        if item["op"] == "email_status_is":
            if cols[col_id]["type"] != "work_email" or want not in EMAIL_FILTERS:
                raise Fail(FILTER_ERROR)
            statuses = ["never", "not_found"] if want == "missing" else [want]
            conn.execute(
                """DELETE FROM matching WHERE
                EXISTS(SELECT 1 FROM cell_progress WHERE row_id=matching.id AND column_id=?)
                OR coalesce((SELECT email_status FROM current_values
                    WHERE row_id=matching.id AND column_id=?),'never')
                    NOT IN (SELECT value FROM json_each(?))""",
                (col_id, col_id, json.dumps(statuses)),
            )
        elif item["op"] == "state_is":
            conn.execute(
                """DELETE FROM matching WHERE coalesce(
                (SELECT state FROM cell_progress WHERE row_id=matching.id AND column_id=?),
                (SELECT state FROM current_values
                 WHERE row_id=matching.id AND column_id=?),'empty')<>?""",
                (col_id, col_id, want),
            )
        else:
            conn.execute(
                """DELETE FROM matching WHERE NOT matches((SELECT value FROM current_values
                WHERE row_id=matching.id AND column_id=?),?,?,?)""",
                (col_id, item["op"], want, numeric_column(cols[col_id])),
            )
    return int(conn.execute("SELECT count(*) FROM matching").fetchone()[0])


def page_ids(
    conn: DB, cols: dict[int, sqlite3.Row], offset: int, limit: int = PAGE_SIZE
) -> list[int]:
    sort = trick.param("sort", default="")
    direction = trick.param("direction", default="asc") or "asc"
    if not sort:
        rows = conn.execute("SELECT id FROM matching ORDER BY id LIMIT ? OFFSET ?", (limit, offset))
    else:
        try:
            col = cols[int(sort)]
        except (ValueError, KeyError):
            raise Fail(FILTER_ERROR) from None
        if direction not in {"asc", "desc"}:
            raise Fail(FILTER_ERROR)
        numeric = numeric_column(col) and col["type"] != "formula"
        conn.create_function("as_number", 1, lambda s: float(s) if finite(s) else None)
        rows = conn.execute(
            """SELECT id FROM (
            SELECT m.id,CASE WHEN c.value IS NULL OR c.value='' THEN NULL
                WHEN ? THEN as_number(c.value)
                WHEN ? THEN coalesce(as_number(c.value),fold(c.value))
                ELSE fold(c.value) END AS sort_key
            FROM matching m LEFT JOIN current_values c ON c.row_id=m.id AND c.column_id=?)
            ORDER BY sort_key IS NULL,CASE WHEN ?='desc' THEN sort_key END DESC,
            sort_key ASC, id ASC LIMIT ? OFFSET ?""",
            (numeric, col["type"] == "formula", col["id"], direction, limit, offset),
        )
    return [r["id"] for r in rows]


def page_cells(conn: DB, ids: list[int]) -> dict[int, dict[str, Record]]:
    result: dict[int, dict[str, Record]] = {i: {} for i in ids}
    for cell in conn.execute(
        """SELECT * FROM cells
            WHERE row_id IN (SELECT value FROM json_each(?))""",
        (json.dumps(ids),),
    ):
        data = dict(cell)
        data["by_hand"] = bool(data["by_hand"])
        data.pop("candidates")
        data.pop("facts_used")
        data["cost"] = spending.dollars(data["cost"])
        result[data.pop("row_id")][str(data.pop("column_id"))] = data
    if ids:
        cols = columns(conn, row_table(conn, ids[0]))
        for row_id, col_id, value, state, note in formulas.calculated_rows(conn, cols, ids):
            result[row_id][str(col_id)] = {
                **EMPTY_CELL,
                "value": value,
                "state": state,
                "note": note,
            }
    for row in conn.execute(
        """SELECT r.id,r.company_match,r.search_run,r.match_checks,c.id AS name
           FROM lead_rows r JOIN columns c ON c.table_id=r.table_id AND c.builtin='name'
           WHERE r.company_match IS NOT NULL AND r.id IN (SELECT value FROM json_each(?))""",
        (json.dumps(ids),),
    ):
        name = result[row["id"]][str(row["name"])]
        name.update(
            company_match=row["company_match"],
            search_run=row["search_run"],
            checks=json.loads(row["match_checks"]),
        )
    for work in conn.execute(
        "SELECT * FROM cell_progress WHERE row_id IN (SELECT value FROM json_each(?))",
        (json.dumps(ids),),
    ):
        result[work["row_id"]][str(work["column_id"])] = {**EMPTY_CELL, "state": work["state"]}
    # Keep paid misses visible during checks and across retries, edits and runs.
    for charge in conn.execute(
        """SELECT a.row_id,a.column_id,a.cost,c.provider FROM (
            SELECT row_id,column_id,sum(real_cost) AS cost,max(id) AS last_id FROM treg_calls
            WHERE state='answered' AND row_id IN (SELECT value FROM json_each(?))
            GROUP BY row_id,column_id
        ) a JOIN treg_calls c ON c.id=a.last_id JOIN columns col ON col.id=a.column_id""",
        (json.dumps(ids),),
    ):
        billed = result[charge["row_id"]].setdefault(str(charge["column_id"]), dict(EMPTY_CELL))
        billed["cost"] = spending.dollars(charge["cost"])
        if billed["state"] in {"empty", "checking", "paused"}:
            billed["provider"] = charge["provider"]
    return result


def row_revision(
    parent: sqlite3.Row, row_id: int, cells: dict[str, Record], person: Record | None
) -> str:
    """Keep the exact row a person reviewed without posting its values back to the host."""
    content = [parent["id"], parent["name"], row_id, cells, person]
    return hashlib.sha256(
        json.dumps(content, sort_keys=True, ensure_ascii=False).encode()
    ).hexdigest()


def locate_row(
    conn: DB, parent: sqlite3.Row, cols: dict[int, sqlite3.Row], anchor: int
) -> tuple[int, Record]:
    # Include a reviewed person just long enough to locate their neighbours, even
    # if the decision or edit has now moved them out of the filtered queue.
    people = parent["kind"] == "people"
    inserted = (
        people
        and conn.execute(
            """INSERT OR IGNORE INTO matching SELECT id FROM lead_rows WHERE id=? AND table_id=?""",
            (anchor, parent["id"]),
        ).rowcount
    )
    ordered = page_ids(conn, cols, 0, MAX_ROWS)
    if anchor not in ordered:
        return 0, {}
    index = ordered.index(anchor)
    if inserted:
        conn.execute("DELETE FROM matching WHERE id=?", (anchor,))
    neighbors = (
        {
            "previous": ordered[index - 1] if index else None,
            "following": ordered[index + 1] if index + 1 < len(ordered) else None,
        }
        if people
        else {}
    )
    return index // PAGE_SIZE * PAGE_SIZE, neighbors


@trick.handler("list_rows")
def list_rows() -> Result:
    table_id = trick.param("table_id", int)
    try:
        cursor = trick.param("offset", default="")
        anchor = None
        if cursor.startswith("row:"):
            anchor = int(cursor[4:])
            if not 1 <= anchor <= MAX_ROW_ID:
                raise ValueError
            offset = 0
        else:
            offset = trick.param("offset", int, default=0)
        if not 0 <= offset <= MAX_ROW_ID:
            raise ValueError
    except (ValueError, Fail):
        raise Fail("Use a valid offset for the next page.") from None
    with work_db(query=True) as conn:
        parent = table(conn, table_id)
        cols = {c["id"]: c for c in columns(conn, table_id)}
        count = visible_rows(conn, parent, cols)
        navigation: Record = {}
        if anchor is not None:
            offset, navigation = locate_row(conn, parent, cols, anchor)
        ids = page_ids(conn, cols, offset)
        cells = page_cells(conn, ids)
        people = people_status(conn, ids) if parent["kind"] == "people" else {}
        reply: Record = {
            **navigation,
            "total": parent["rows"],
            "matching": count,
            "items": [
                {
                    "id": i,
                    "cells": cells[i],
                    "revision": row_revision(parent, i, cells[i], people.get(i)),
                    **people.get(i, {}),
                }
                for i in ids
            ],
        }
        if anchor is not None:
            reply["offset"] = offset
        if offset + PAGE_SIZE < count:
            reply["next"] = offset + PAGE_SIZE
        return reply


EMPTY_CELL = {
    "cost": 0,
    "provider": "",
    "email_status": None,
    "value": "",
    "state": "empty",
    "source": "",
    "note": "",
    "by_hand": False,
    "date": "",
}


def people_status(conn: DB, ids: list[int]) -> dict[int, Record]:
    blocked = ContactList(conn, trick.data_dir).blocked_rows(conn, ids)
    return {
        r["id"]: {
            "company": {"row_id": r["company_row_id"], "name": r["company_name"]},
            "approval": r["approval"],
            "decided_by": r["decided_by"],
            "decided_at": r["decided_at"],
            "blocked": r["id"] in blocked,
        }
        for r in conn.execute(
            """SELECT id,company_name,approval,decided_by,decided_at,
                CASE WHEN ? OR (SELECT company_table_id FROM lead_tables t WHERE t.id=r.table_id)
                    IN (SELECT table_id FROM access WHERE email=?)
                    THEN company_row_id END AS company_row_id
               FROM lead_rows r WHERE id IN (SELECT value FROM json_each(?))""",
            (trick.caller.full, actor(), json.dumps(ids)),
        )
    }


def deletion_review(conn: DB, scope: Deletion, revision: str) -> Record:
    # Global deletion still needs a fresh confirmation if a private match changes.
    # Include the visible subset too, so a permission change invalidates the review.
    rows = trick.caller.visible_rows(conn, set(scope.rows) | {r.row for r in scope.redactions})
    jobs = trick.caller.visible_jobs(conn, {job for job, _ in scope.work} | set(scope.blocked_jobs))
    shared = {r.row for r in scope.redactions if r.row in rows}
    blocked = {r.row for r in scope.redactions if r.block and r.row in rows}
    return {
        "rows": len(rows.intersection(scope.rows)),
        "shared_rows": len(shared),
        "blocked_rows": len(blocked),
        "pending": len(jobs),
        "company_lookups": sum(kind == "find_people" and job in jobs for job, kind in scope.work),
        "revision": scope.revision(json.dumps([revision, sorted(rows), sorted(jobs)])),
    }


@trick.handler("get_row")
def get_row() -> Result:
    row_id = trick.param("id", int)
    with work_db(query=True) as conn:
        table_id = row_table(conn, row_id)
        cells = page_cells(conn, [row_id])[row_id]
        detail = [
            {
                "column_id": c["id"],
                "name": c["name"],
                "type": c["type"],
                **cells.get(str(c["id"]), EMPTY_CELL),
            }
            for c in columns(conn, table_id)
        ]
        for cell in detail:
            if cell["type"] == "message_draft":
                evidence = conn.execute(
                    "SELECT facts_used FROM cells WHERE row_id=? AND column_id=?",
                    (row_id, cell["column_id"]),
                ).fetchone()
                cell["facts_used"] = (
                    [
                        messages.public(f)
                        for f in json.loads(evidence[0])
                        if "company_table" not in f or trick.caller.role(conn, f["company_table"])
                    ]
                    if evidence and cell["value"]
                    else []
                )
            if cell["type"] == "work_email":
                saved = conn.execute(
                    "SELECT candidates FROM cells WHERE row_id=? AND column_id=?",
                    (row_id, cell["column_id"]),
                ).fetchone()
                cell["candidates"] = json.loads(saved[0]) if saved else []
        parent = table(conn, table_id)
        person = people_status(conn, [row_id])[row_id] if parent["kind"] == "people" else None
        row: Record = {
            "id": row_id,
            "table_id": table_id,
            "cells": detail,
            "revision": row_revision(parent, row_id, cells, person),
        }
        if person:
            row.update(person)
            scope = deletion_scope(conn, row_id, trick.data_dir)
            row["has_address"] = scope.blocked
            row["deletion"] = deletion_review(conn, scope, row["revision"])
            row["decisions"] = [
                {k: v for k, v in dict(entry).items() if v is not None}
                for entry in conn.execute(
                    """SELECT action,actor AS 'by',at,changed FROM decisions
                       WHERE row_id=? ORDER BY id DESC""",
                    (row_id,),
                )
            ]
        return {"row": row}


def reset_decision(
    conn: DB, row_id: int, stamp: str | None = None, *, message: bool = False
) -> None:
    if conn.execute(
        "SELECT 1 FROM lead_rows WHERE id=? AND approval<>'pending'", (row_id,)
    ).fetchone():
        decide(conn, row_id, "reset_by_edit", stamp, changed="message" if message else None)


def check_identity_edit(conn: DB, col: sqlite3.Row, row_id: int, value: str) -> None:
    if col["type"] in {"work_email", "email"} or (col["type"] == "text" and "@" in value):
        contacts = ContactList(conn, trick.data_dir)
        if value and contacts.deleted(value) and table(conn, col["table_id"])["kind"] == "people":
            raise Fail("That address belongs to a deleted person.")
        if col["type"] == "work_email":
            if contacts.matches(value):
                raise Fail("That address is on Do not contact.")
            reset_decision(conn, row_id)
    if col["builtin"] in {"name", "domain"}:
        conn.execute(
            """UPDATE lead_rows SET company_match=NULL,search_run=NULL,match_checks='[]'
                WHERE id=? AND company_match IS NOT NULL""",
            (row_id,),
        )
    if col["builtin"] == "domain":
        try:
            conn.execute("UPDATE lead_rows SET domain=? WHERE id=?", (value, row_id))
        except sqlite3.IntegrityError:
            raise Fail(DUPLICATE) from None


@trick.handler("cell_edited")
def cell_edited() -> Result:
    row_id = trick.payload("row_id", int)
    with work_db(query=False) as conn:
        col = column(conn, trick.payload("column_id", int), row_table(conn, row_id))
        if (
            col["type"] != "message_draft"
            and conn.execute(
                "SELECT 1 FROM in_flight WHERE row_id=? AND column_id=?", (row_id, col["id"])
            ).fetchone()
        ):
            raise Fail("Wait for the run to finish this cell, or stop the run.")
        if col["builtin"] == "company":
            raise Fail("Company cannot be edited.")
        if col["type"] == "formula":
            raise Fail("A formula works this value out. Change the formula instead.")
        if col["type"] == "find_people":
            raise Fail("Run Find people to update this count.")
        raw = trick.payload("value").strip()
        if col["builtin"] == "name" and not raw:
            raise Fail("Name cannot be empty.")
        value = checked_value(col, raw)
        if col["type"] == "message_draft":
            if not messages.changed(conn, row_id, col["id"], value):
                return None
            messages.validate_length(value, json.loads(col["settings"])["max_words"])
            reset_decision(conn, row_id, message=True)
        check_identity_edit(conn, col, row_id, value)
        conn.execute("DELETE FROM cells WHERE row_id=? AND column_id=?", (row_id, col["id"]))
        if value:
            conn.execute(
                "INSERT INTO cells(row_id,column_id,value,by_hand,email_status) VALUES(?,?,?,?,?)",
                (
                    row_id,
                    col["id"],
                    value,
                    col["type"] not in DATA_TYPES,
                    "probable" if col["type"] == "work_email" else None,
                ),
            )
            if col["builtin"] == "name":
                # Keep the ordinary cell searchable after ON DELETE SET NULL drops the link.
                conn.execute(
                    "UPDATE lead_rows SET company_name=? WHERE company_row_id=?", (value, row_id)
                )
                conn.execute(
                    """UPDATE cells SET value=?,date=?,source=''
                    WHERE row_id IN (SELECT id FROM lead_rows WHERE company_row_id=?)
                    AND column_id IN (SELECT id FROM columns WHERE builtin='company')
                    AND value<>?""",
                    (value, now(), row_id, value),
                )
        screen_changed_inputs(
            conn,
            col["table_id"],
            address=col["type"] == "email"
            or col["builtin"] == "domain"
            or (col["type"] == "text" and "@" in value),
        )
        if col["type"] in RESEARCH_TYPES:
            for run_id in protect_manual_answer(conn, row_id, col["id"]):
                recount(conn, run_id)
    return None


def selected_ids(
    ids: object, limit_message: str, message: str = "Choose at least one row."
) -> list[int]:
    if (
        not isinstance(ids, list)
        or not ids
        or any(type(i) is not int or i < 1 or i > MAX_ROW_ID for i in ids)
    ):
        raise Fail(message)
    if len(ids) > MAX_SELECTION:
        raise Fail(limit_message)
    return ids


def row_selection(
    limit_error: str, empty: str = "Choose at least one row."
) -> tuple[list[int], list[Record] | None]:
    selection = decode(trick.payload("row_ids"), empty)
    if isinstance(selection, list) and all(isinstance(item, dict) for item in selection):
        return selected_ids([item.get("id") for item in selection], limit_error, empty), selection
    return selected_ids(selection, limit_error, empty), None


@trick.handler("rows_removed")
def rows_removed() -> Result:
    table_id = trick.payload("table_id", int)
    ids, reviewed = row_selection("Remove up to 500 rows at a time.")
    with work_db(query=False) as conn:
        parent = table(conn, table_id)
        if reviewed:
            present = conn.execute(
                """SELECT count(*) FROM lead_rows WHERE table_id=?
                AND id IN (SELECT value FROM json_each(?))""",
                (table_id, json.dumps(ids)),
            ).fetchone()[0]
            if present != len(set(ids)):
                raise Fail("The selection changed. Review the rows and try again.")
            cells = page_cells(conn, ids)
            people = people_status(conn, ids) if parent["kind"] == "people" else {}
            for r in reviewed:
                if r.get("revision") != row_revision(
                    parent, r["id"], cells[r["id"]], people.get(r["id"])
                ):
                    raise Fail("The selection changed. Review the rows and try again.")
        if parent["kind"] == "companies":
            for run_id in skip_unlinked_people(conn, table_id, ids):
                recount(conn, run_id)
        affected = conn.execute(
            """SELECT DISTINCT w.run_id
            FROM work w JOIN runs r ON r.id=w.run_id
            WHERE r.table_id=? AND w.state IN ('pending','claimed')
            AND w.row_id IN (SELECT value FROM json_each(?))""",
            (table_id, json.dumps(ids)),
        ).fetchall()
        deleted = conn.execute(
            """DELETE FROM lead_rows WHERE table_id=?
           AND id IN (SELECT value FROM json_each(?))""",
            (table_id, json.dumps(ids)),
        )
        for (run_id,) in affected:
            conn.execute(
                "DELETE FROM work WHERE run_id=? AND state='pending' AND row_id IS NULL", (run_id,)
            )
            recount(conn, run_id)
        return {"removed": deleted.rowcount}


@trick.handler("column_changed")
def column_changed() -> Result:
    with trick.db() as conn:
        col = column(conn, trick.payload("id", int))
        if col["builtin"]:
            if table(conn, col["table_id"])["kind"] == "people":
                raise Fail("Built-in people columns cannot be changed.")
            raise Fail("Name and Domain cannot be changed.")
        settings = column_settings()
        if isinstance(settings, dict) and "_if_current" in settings:
            current = describe_column(col)
            if settings.pop("_if_current") != {
                key: current[key] for key in ("name", "settings", "only_run_if")
            }:
                raise Fail("The column changed in chat. Review your edits and try again.")
        values = column_definition(
            conn,
            col["table_id"],
            trick.payload("name"),
            col["type"],
            settings,
            condition=trick.payload("only_run_if"),
            editing=col["id"],
        )
        conn.execute(
            "UPDATE columns SET name=?,settings=?,only_run_if=?,address_field=? WHERE id=?",
            (*values, address_field(col["type"], col["name"], col["address_field"]), col["id"]),
        )
        if values[0] != col["name"]:
            formulas.rename(conn, col, values[0])
        formulas.expressions(columns(conn, col["table_id"]))
        if col["type"] == "formula":
            reset_blocked(conn, ContactList(conn, trick.data_dir))
    return None


@trick.handler("column_saved")
def column_saved() -> Result:
    with trick.db() as conn:
        col = column(conn, trick.payload("id", int))
        if col["type"] == "find_people":
            people_table(conn, col["table_id"])
        if col["draft"]:
            conn.execute(
                """UPDATE columns SET draft=0, position=(
                SELECT count(*)+1 FROM columns WHERE table_id=? AND draft=0)
                WHERE id=?""",
                (col["table_id"], col["id"]),
            )
    return None


def reorder(conn: DB, order: list[int]) -> None:
    conn.executemany("UPDATE columns SET position=? WHERE id=?", enumerate(order, 1))


@trick.handler("column_moved")
def column_moved() -> Result:
    with trick.db() as conn:
        col = column(conn, trick.payload("id", int))
        pos = trick.payload("position", int)
        order = [c["id"] for c in columns(conn, col["table_id"]) if not c["draft"]]
        if col["draft"] or not 1 <= pos <= len(order):
            raise Fail(f"Use a position from 1 to {len(order)}.")
        order.remove(col["id"])
        order.insert(pos - 1, col["id"])
        reorder(conn, order)
    return None


@trick.handler("column_hidden")
def column_hidden() -> Result:
    with trick.db() as conn:
        col = column(conn, trick.payload("id", int))
        conn.execute(
            "UPDATE columns SET hidden=? WHERE id=?", (trick.payload("hidden", bool), col["id"])
        )
    return None


@trick.handler("column_removed")
def column_removed() -> Result:
    with work_db(query=False) as conn:
        col = column(conn, trick.payload("id", int))
        if col["builtin"]:
            if table(conn, col["table_id"])["kind"] == "people":
                raise Fail("Built-in people columns cannot be removed.")
            raise Fail("Name and Domain cannot be removed.")
        if conn.execute(
            "SELECT 1 FROM runs WHERE column_id=? AND state IN ('running','paused')", (col["id"],)
        ).fetchone():
            raise Fail("Stop this column's run before removing it.")
        cols = columns(conn, col["table_id"])
        formulas.protect(cols, col)
        if any(
            c["only_run_if"] and json.loads(c["only_run_if"]).get("column_id") == col["id"]
            for c in cols
        ):
            raise Fail("Another column's Only run if uses this column. Change that first.")
        # A message run checks its original condition again at claim and save,
        # even if its column was edited or the run was stopped for a handoff.
        if conn.execute(
            """SELECT 1 FROM runs WHERE table_id=? AND kind='message_draft' AND state<>'finished'
            AND json_extract(nullif(json_extract(request,'$.condition'),''),'$.column_id')=?
            LIMIT 1""",
            (col["table_id"], col["id"]),
        ).fetchone():
            raise Fail(
                "An unfinished message run uses this column. Finish it before removing the column."
            )
        if col["type"] in {"work_email", "message_draft"}:
            for (row_id,) in conn.execute(
                """SELECT row_id FROM cells JOIN lead_rows ON lead_rows.id=cells.row_id
                   WHERE column_id=? AND approval<>'pending' AND (? OR value<>'')""",
                (col["id"], col["type"] == "work_email"),
            ).fetchall():
                reset_decision(conn, row_id, message=col["type"] == "message_draft")
        # Keep receipts attributable to a run even after the owner removes the
        # column. Its answers and pending inputs still disappear with the column.
        conn.execute(
            """UPDATE runs SET column_id=NULL,state='finished',finished_at=coalesce(finished_at,?)
            WHERE column_id=? AND EXISTS(SELECT 1 FROM treg_calls WHERE run_id=runs.id)""",
            (now(), col["id"]),
        )
        conn.execute("DELETE FROM columns WHERE id=?", (col["id"],))
        reorder(conn, [c["id"] for c in columns(conn, col["table_id"]) if not c["draft"]])
    return None


MAX_CHUNK = 20_000
MAX_FILE = 5 * 1024 * 1024
MISSING_IMPORT = "That import no longer exists. Start it again."
EMPTY_FILE = "This file is empty."
BAD_MAPPING = "The mapping does not match the file's columns."


def now() -> str:
    return datetime.now(UTC).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def ago(duration: timedelta) -> str:
    return (
        (datetime.fromisoformat(now()) - duration)
        .isoformat(timespec="milliseconds")
        .replace("+00:00", "Z")
    )


@trick.handler("import_started")
def import_started() -> Result:
    table_id = trick.payload("table_id", int)
    with trick.db() as conn:
        table(conn, table_id)
        conn.execute(
            "DELETE FROM imports WHERE created_by=? AND created_at<?",
            (actor(), ago(timedelta(days=1))),
        )
        return {
            "import_id": new_id(
                conn.execute(
                    "INSERT INTO imports(table_id,created_at,created_by) VALUES (?,?,?)",
                    (table_id, now(), actor()),
                )
            )
        }


def import_table(conn: DB, upload: int) -> int:
    row = conn.execute(
        "SELECT table_id FROM imports WHERE id=? AND created_by=?", (upload, actor())
    ).fetchone()
    if not row:
        raise Fail(MISSING_IMPORT)
    return int(row["table_id"])


@trick.handler("import_chunk_added")
def import_chunk_added() -> Result:
    upload = trick.payload("import_id", int)
    position = trick.payload("position", int)
    text = trick.payload("text")
    if len(text) > MAX_CHUNK:
        raise Fail("Send at most 20,000 characters per chunk.")
    if not 0 <= position < MAX_FILE:
        raise Fail("Send chunks in order, starting at 0.")
    with trick.db() as conn:
        import_table(conn, upload)
        size = conn.execute(
            """SELECT coalesce(sum(length(CAST(text AS BLOB))),0)
                   FROM chunks WHERE import_id=? AND position<>?""",
            (upload, position),
        ).fetchone()[0]
        if size + len(text.encode()) > MAX_FILE:
            raise Fail("This file is too large to import.")
        conn.execute(
            "INSERT OR REPLACE INTO chunks(import_id,position,text) VALUES(?,?,?)",
            (upload, position, text),
        )
    return None


@dataclass
class FileRows:
    headers: list[str]
    separator: str
    count: int
    rows: list[list[str]]


def separator(text: str) -> str:
    counts = {",": 0, ";": 0, "\t": 0}
    quoted = False
    for ch in text:
        if ch == '"':
            quoted = not quoted
        elif not quoted:
            if ch in "\r\n":
                break
            if ch in counts:
                counts[ch] += 1
    return max(counts, key=counts.__getitem__)


def read_file(conn: DB, upload: int, keep: int) -> FileRows:
    chunks = conn.execute(
        "SELECT position,text FROM chunks WHERE import_id=? ORDER BY position", (upload,)
    )
    parts = []
    for idx, chunk in enumerate(chunks):
        if chunk["position"] != idx:
            raise Fail("A chunk is missing. Send the file again.")
        parts.append(chunk["text"])
    text = "".join(parts).removeprefix("\ufeff")
    if not text.strip():
        raise Fail(EMPTY_FILE)
    sep = separator(text)
    csv.field_size_limit(MAX_FILE)
    reader = csv.reader(io.StringIO(text, newline=""), delimiter=sep, strict=True)
    rows = []
    try:
        headers = [name.strip() for name in next(reader)]
        names: set[str] = set()
        if not any(headers):
            raise Fail(EMPTY_FILE)
        for name in headers:
            if name.casefold() in names:
                raise Fail(
                    f'Two columns in the file are both named "{name}". Rename one and try again.'
                )
            names.add(name.casefold())
        count = 0
        for values in reader:
            if len(values) > len(headers):
                raise Fail(f"Line {reader.line_num} has more values than the first row.")
            # Count and validate the whole file. Store only usable rows, unpadded.
            count += 1
            if count <= keep:
                rows.append(values)
    except csv.Error:
        raise Fail(f"Couldn't read this file as CSV. Check line {reader.line_num}.") from None
    return FileRows(headers, sep, count, rows)


def suggest(header: str, cols: dict[str, sqlite3.Row], *, people: bool) -> Record:
    col = cols.get(header.casefold())
    if col and col["type"] in DATA_TYPES:
        return {"column_id": col["id"]}
    if col or not header:
        return {"skip": True}
    email = people and email_heading(header)
    return {"new": {"name": header, "type": "email" if email else "text"}}


@trick.handler("import_preview")
def import_preview() -> Result:
    upload = trick.param("import_id", int)
    with trick.db() as conn:
        table_id = import_table(conn, upload)
        data = read_file(conn, upload, 5)
        cols = {c["name"].casefold(): c for c in columns(conn, table_id)}
        people = table(conn, table_id)["kind"] == "people"
        if people:
            contacts = ContactList(conn, trick.data_dir)
            for i, fields in enumerate(data.rows):
                if contacts.deleted_row(fields):
                    data.rows[i] = ["Deleted person"]
        return {
            "headers": data.headers,
            "sample": [row + [""] * (len(data.headers) - len(row)) for row in data.rows],
            "rows": data.count,
            "separator": data.separator,
            "suggested": [suggest(h, cols, people=people) for h in data.headers],
        }


def mapped_id(
    conn: DB, table_id: int, choice: object, existing: dict[int, sqlite3.Row]
) -> int | None:
    if not isinstance(choice, dict) or len(choice) != 1:
        raise Fail(BAD_MAPPING)
    if choice.get("skip") is True:
        return None
    col_id = choice.get("column_id")
    if type(col_id) is int and col_id in existing and existing[col_id]["type"] in DATA_TYPES:
        return col_id
    spec = choice.get("new")
    if (
        not isinstance(spec, dict)
        or not isinstance(spec.get("name"), str)
        or not isinstance(spec.get("type"), str)
    ):
        raise Fail(BAD_MAPPING)
    if spec["type"] not in DATA_TYPES:
        raise Fail("That column type is not available.")
    return insert_column(conn, table_id, spec["name"], spec["type"], spec.get("settings", {}))


def map_columns(conn: DB, target: sqlite3.Row, headers: list[str]) -> dict[int, sqlite3.Row]:
    mapping = decode(trick.payload("mapping"), BAD_MAPPING)
    if not isinstance(mapping, list) or len(mapping) != len(headers):
        raise Fail(BAD_MAPPING)
    table_id = target["id"]
    existing = {col["id"]: col for col in columns(conn, table_id)}
    mapped = {}
    for i, entry in enumerate(mapping):
        col_id = mapped_id(conn, table_id, entry, existing)
        if col_id is None:
            continue
        if col_id in mapped:
            raise Fail("Map each table column once.")
        mapped[col_id] = i
    cols = columns(conn, table_id)
    if target["kind"] == "companies" and not any(
        c["builtin"] == "domain" and c["id"] in mapped for c in cols
    ):
        raise Fail("Map a file column to Domain.")
    return {mapped[c["id"]]: c for c in cols if c["id"] in mapped}


def counts(reasons: Counter[str]) -> list[Record]:
    return [{"reason": key, "count": count} for key, count in reasons.items() if count]


@dataclass
class ImportBatch:
    table_id: int
    name_id: int
    mapping: dict[int, sqlite3.Row]
    dedupe: int | None
    seen: set[str]
    domains: set[str]
    contacts: ContactList | None
    dropped: int = 0

    def dedupe_key(self, fields: list[str]) -> str:
        i = self.dedupe
        if i is None or i >= len(fields):
            return ""
        if i in self.mapping and self.mapping[i]["builtin"] == "domain":
            return company_domain(fields[i].strip())
        return fields[i].strip().casefold()

    def add(self, conn: DB, fields: list[str]) -> str:
        if not any(v.strip() for v in fields):
            return "Empty row"
        if self.contacts and self.contacts.deleted_row(fields):
            return "Deleted person"
        try:
            key = self.dedupe_key(fields)
        except Fail:
            return "No valid domain"
        if key and key in self.seen:
            return "Duplicate in the file"
        values = {}
        domain = None
        dropped = 0
        for i, col in self.mapping.items():
            try:
                value = checked_value(col, fields[i] if i < len(fields) else "")
            except Fail:
                if col["builtin"] == "domain":
                    return "No valid domain"
                dropped += int(i < len(fields) and bool(fields[i].strip()))
                continue
            if col["builtin"] == "domain":
                if value in self.domains:
                    return "Domain already in this table"
                domain = value
            values[col["id"]] = value
        if not values.get(self.name_id):
            if not domain:
                return "No name"
            values[self.name_id] = domain[:MAX_NAME_LENGTH]
        insert_row(conn, self.table_id, domain, values)
        self.seen.add(key)
        if domain:
            self.domains.add(domain)
        self.dropped += dropped
        return ""


@trick.handler("import_finished")
def import_finished() -> Result:
    upload = trick.payload("import_id", int)
    dedupe = trick.payload("dedupe_by")
    with trick.db() as conn:
        table_id = import_table(conn, upload)
        target = table(conn, table_id)
        room = MAX_ROWS - target["rows"]
        data = read_file(conn, upload, room)
        if data.count > room:
            raise Fail(f"The file has {data.count} rows and this table has room for {room}.")
        if dedupe and dedupe not in data.headers:
            raise Fail("Choose a file column to remove duplicates by, or none.")
        mapping = map_columns(conn, target, data.headers)
        name_id = next(c["id"] for c in columns(conn, table_id) if c["builtin"] == "name")
        domains = {
            r[0] for r in conn.execute("SELECT domain FROM lead_rows WHERE table_id=?", (table_id,))
        }
        batch = ImportBatch(
            table_id,
            name_id,
            mapping,
            data.headers.index(dedupe) if dedupe else None,
            set(),
            domains,
            ContactList(conn, trick.data_dir) if target["kind"] == "people" else None,
        )
        results = Counter(batch.add(conn, fields) for fields in data.rows)
        finish_full_searches(conn, table_id)
        conn.execute("DELETE FROM imports WHERE id=?", (upload,))
        return {
            "imported": results.pop("", 0),
            "skipped": counts(results),
            "dropped_values": batch.dropped,
        }


MAX_DESCRIPTION = 1000
MAX_RUN = 100
MAX_CLAIM = 10
CLAIM_TIME = timedelta(minutes=10)
BUSY = "This table already has a run in progress. Stop it or wait for it to finish."
FINISHED = "That run already finished."
MISSING_RUN = "That run no longer exists."
WAKE = (
    "Pana Leads has research waiting. Call the pending_work query of "
    "com.juanelojga.leads and work through it."
)


def post_local(path: str, body: Record) -> None:
    trick_id = trick.env.get("TRICK_ID")
    if not trick_id or (treg.mocked(trick.env) and not trick.env.get("WEBHOOK_PORT")):
        return  # A local preview has no host unless a test supplies a notification listener.
    port = int(trick.env.get("WEBHOOK_PORT", "8443"))
    client = HTTPConnection("localhost", port, timeout=2)
    try:
        client.request(
            "POST",
            f"/tricks/{trick_id}/_api/{path}",
            body=json.dumps(body),
            headers={"Content-Type": "application/json"},
        )
        if client.getresponse().status not in {HTTPStatus.OK, HTTPStatus.NO_CONTENT}:
            raise OSError("Wake-up not delivered")
    finally:
        client.close()


def notify_owner(message: str) -> None:
    post_local("notify", {"msg": message, "spawn_session": True})


def report_guest(run_id: int) -> None:
    # The local host fixture exercises this route. Verify the real host contract
    # with a consenting guest before rollout (#131). The handler chooses the target.
    with suppress(OSError, HTTPException, ValueError):
        post_local("events/run_reported", {"run_id": run_id})


def report_finished(run_id: int, starter: str, message: str) -> None:
    if starter == "owner":
        with suppress(OSError, HTTPException, ValueError):
            notify_owner(message)
    else:
        report_guest(run_id)


def wake(run_id: int) -> None:
    # The transaction has committed. A wake can cause Pana to claim work immediately.
    try:
        notify_owner(WAKE)
    except (OSError, HTTPException, ValueError):
        with trick.db() as conn:
            conn.execute(
                """UPDATE runs SET request=json_set(request,'$.wake_failed',1)
                           WHERE id=? AND state='running' AND NOT EXISTS
                           (SELECT 1 FROM work WHERE run_id=? AND state='claimed')""",
                (run_id, run_id),
            )


def dispatch(run_id: int, *, notify: bool = True) -> None:
    """Wake only the actor whose step is ready, after the queue has committed."""
    with trick.db() as conn:
        run = get_run(conn, run_id)
        if run["state"] != "running":
            return
        paid = background.waiting(conn, run_id)
        research = (
            notify
            and conn.execute(
                """SELECT 1 FROM work
            WHERE run_id=? AND step='pana' AND state IN ('pending','claimed')""",
                (run_id,),
            ).fetchone()
        )
    if paid:
        background.start(trick, run_id)
    if research and run["worker"] == "owner":
        wake(run_id)


def ensure_idle(conn: DB, table_id: int, exclude: int = 0) -> None:
    if conn.execute(
        "SELECT 1 FROM runs WHERE table_id=? AND state IN ('running','paused') AND id<>?",
        (table_id, exclude),
    ).fetchone():
        raise Fail(BUSY)


def start_run(
    conn: DB, table_id: int, column_id: int | None, scope: str, *, request: Record, total: int
) -> int:
    ensure_idle(conn, table_id)
    stamp = now()
    kind = request.get("column", {}).get("type")
    if kind not in {"find_people", "work_email", "message_draft"}:
        kind = "column" if column_id else "company_search"
    trick.caller.require_links(conn, table_id, kind)
    maximum = request.get("price", {}).get("maximum", 0)
    if maximum:
        request["nonce"] = secrets.token_hex(16)
    spending.confirm_cost(trick.payload("expected_cost", float), maximum)
    spending.approve(conn, stamp[:7], maximum, admin=trick.caller.admin)
    return new_id(
        conn.execute(
            """INSERT INTO runs(table_id,column_id,kind,scope,request,total,
                      created_at,activity,max_cost,started_by,worker)
                VALUES(?,?,?,?,?,?,?,?,?,?,?)""",
            (
                table_id,
                column_id,
                kind,
                scope,
                json.dumps(request),
                total,
                stamp,
                stamp,
                maximum,
                trick.caller.principal,
                trick.caller.principal,
            ),
        )
    )


@trick.handler("company_search_started")
def company_search_started() -> Result:
    return start_company_search()


@trick.handler("guest_company_search_started")
def guest_company_search_started() -> Result:
    return start_company_search()


def start_company_search() -> Result:
    table_id = trick.payload("table_id", int)
    description = trick.payload("description").strip()
    maximum = trick.payload("max_rows", int)
    if not description:
        raise Fail("Describe the companies to find.")
    if len(description) > MAX_DESCRIPTION:
        raise Fail("Use 1,000 characters or fewer for the description.")
    if not 1 <= maximum <= MAX_RUN:
        raise Fail("Ask for 1 to 100 companies per run.")
    paid = trick.payload("try_treg", bool)
    if paid:
        refresh_balance()
    with work_db(query=False) as conn:
        if paid and not connected(conn):
            raise Fail(connection_required(admin=trick.caller.admin))
        price = spending.quote(conn, 0, maximum if paid else 0, admin=trick.caller.admin)
        target = table(conn, table_id)
        if target["kind"] != "companies":
            raise Fail("Company search works on company tables only.")
        room = MAX_ROWS - target["rows"]
        if room < maximum:
            raise Fail(f"This table has room for {room} more rows.")
        run_id = start_run(
            conn,
            table_id,
            None,
            "search",
            request={"description": description, "max_rows": maximum, "price": price},
            total=maximum,
        )
        conn.execute("INSERT INTO work(run_id,work_key) VALUES(?,?)", (run_id, f"search:{run_id}"))
    if trick.caller.admin:
        wake(run_id)
    return {"run_id": run_id}


@trick.handler("pending_work")
def pending_work() -> Result:
    with work_db(query=True) as conn:
        principal = trick.caller.principal
        runs = conn.execute(
            """SELECT r.id AS run_id,r.table_id,t.name AS table_name,r.kind,
            coalesce(json_extract(r.request,'$.column.name'),'') AS column_name,
            r.total-r.done-r.failed AS 'left'
            FROM runs r JOIN lead_tables t ON t.id=r.table_id
            WHERE r.worker=? AND r.state='running' AND r.total>r.done+r.failed
            AND (? OR (r.table_id IN (SELECT table_id FROM access
                WHERE email=? AND role='editor') AND ?))
            AND EXISTS(SELECT 1 FROM work w WHERE w.run_id=r.id AND w.step='pana'
                       AND w.state IN ('pending','claimed') AND
                       (w.row_id IS NOT NULL OR r.kind='company_search'))
            ORDER BY r.id""",
            (principal, trick.caller.admin, actor(), trick.caller.permission == "write"),
        )
        finished = conn.execute(
            """SELECT r.id AS run_id,r.table_id,t.name AS table_name,
            r.kind,r.finished_at,r.total,r.done,r.failed,r.real_cost,r.checks,r.lookups,
            json_extract(r.request,'$.candidates') AS candidates,
            coalesce(json_extract(r.request,'$.column.name'),'') AS column_name
            FROM runs r JOIN lead_tables t ON t.id=r.table_id
            WHERE r.started_by=? AND r.state='finished' AND r.finished_at BETWEEN ? AND ?
            AND (? OR r.table_id IN (SELECT table_id FROM access WHERE email=?))
            ORDER BY r.finished_at DESC,r.id DESC""",
            (principal, ago(timedelta(hours=1)), now(), trick.caller.full, actor()),
        )
        return {
            "items": [dict(r) for r in runs],
            "finished": [finished_counts(conn, r) for r in finished],
        }


def finished_counts(conn: DB, run: sqlite3.Row) -> Record:
    item = dict(run)
    item["real_cost"] = spending.dollars(run["real_cost"])
    candidates = item.pop("candidates") or 0
    if run["kind"] == "company_search":
        item.update(candidates=candidates, confirmed=run["done"] - candidates)
    if run["kind"] in {"find_people", "work_email"}:
        item.update(reports.column_counts(conn, run["run_id"], run["kind"]))
    return item


def get_run(conn: DB, run_id: int) -> sqlite3.Row:
    run: sqlite3.Row | None = conn.execute("SELECT * FROM runs WHERE id=?", (run_id,)).fetchone()
    if not run:
        raise Fail(MISSING_RUN if trick.caller.admin else access.PRIVATE)
    return run


def finish_full_searches(conn: DB, table_id: int) -> None:
    """A manual add or import can use the last slot while a search is in flight."""
    if table(conn, table_id)["rows"] < MAX_ROWS:
        return
    stamp = now()
    runs = conn.execute(
        """UPDATE runs SET state='finished',activity=?,finished_at=?
                WHERE table_id=? AND kind='company_search' AND state<>'finished'
                RETURNING id""",
        (stamp, stamp, table_id),
    ).fetchall()
    conn.executemany("UPDATE work SET state='done',claimed_at=NULL WHERE run_id=?", runs)


def recount(conn: DB, run_id: int, *, finished_at: str | None = None) -> sqlite3.Row:
    """Reconcile a bounded column queue. Keep a deleted claim for its late reply."""
    tally = Counter(
        row[0]
        for row in conn.execute(
            """SELECT state FROM work WHERE run_id=? AND state<>'skipped'
        AND (row_id IS NOT NULL OR state IN ('done','failed'))""",
            (run_id,),
        )
    )
    finished = not (tally["pending"] or tally["claimed"])
    conn.execute(
        """UPDATE runs SET total=?, done=?, failed=?,
        state=CASE WHEN ? THEN 'finished' ELSE state END,
        finished_at=CASE WHEN ? THEN ? ELSE finished_at END WHERE id=?""",
        (
            tally.total(),
            tally["done"],
            tally["failed"],
            finished,
            finished,
            finished_at or now(),
            run_id,
        ),
    )
    if not finished:
        # Reviewing a paid directory answer cannot buy another lookup. Release
        # the rest of the reservation when only source reviews are outstanding.
        conn.execute(
            """UPDATE runs SET request=json_set(request,'$.unpaid',1)
               WHERE id=? AND kind='find_people' AND max_cost>0 AND NOT EXISTS (
                 SELECT 1 FROM work WHERE run_id=? AND state IN ('pending','claimed')
                 AND row_id IS NOT NULL AND json_type(data,'$.review_people') IS NULL
               )""",
            (run_id, run_id),
        )
    return get_run(conn, run_id)


@contextmanager
def work_db(*, query: bool) -> Iterator[DB]:
    """Project expired leases for reads. Only events persist that same transition."""
    with trick.db() as conn:
        cutoff = ago(CLAIM_TIME)
        expired = conn.execute(
            """SELECT DISTINCT r.id, w.claimed_at, r.kind FROM runs r JOIN work w ON w.run_id=r.id
            WHERE r.state='running' AND r.column_id IS NOT NULL AND w.state='claimed'
            AND w.row_id IS NOT NULL AND w.claimed_at<=? ORDER BY w.claimed_at""",
            (cutoff,),
        ).fetchall()
        if query and expired:
            conn.execute("SAVEPOINT projected_expiry")
        deadlines: dict[int, str] = {}
        for run_id, claimed, kind in expired:
            # Repeated reads after expiry must return the same date, even without a new event.
            end = datetime.fromisoformat(claimed) + CLAIM_TIME
            stamp = end.isoformat(timespec="milliseconds").replace("+00:00", "Z")
            failed = expire_claims(conn, run_id, claimed, stamp)
            if kind in {"work_email", "message_draft"}:
                for row_id, had_value in failed:
                    if kind == "work_email" or had_value:
                        reset_decision(conn, row_id, stamp, message=kind == "message_draft")
            deadlines[run_id] = stamp
        for run_id, stamp in deadlines.items():
            recount(conn, run_id, finished_at=stamp)
        yield conn
        if query and expired:
            conn.execute("ROLLBACK TO projected_expiry")
            conn.execute("RELEASE projected_expiry")


def remaining(run: sqlite3.Row) -> int:
    return 0 if run["state"] == "finished" else int(run["total"] - run["done"] - run["failed"])


def stalled(conn: DB, run: sqlite3.Row) -> bool:
    return run["state"] == "running" and (
        (
            background.waiting(conn, run["id"])
            and (not run["dispatched"] or not background.running(trick))
        )
        or run["activity"] <= ago(CLAIM_TIME)
        or bool(json.loads(run["request"]).get("wake_failed"))
    )


def activity(conn: DB, run_id: int) -> None:
    conn.execute(
        """UPDATE runs SET activity=?,request=json_remove(request,'$.wake_failed')
                WHERE id=?""",
        (now(), run_id),
    )


def claim_search(conn: DB, run: sqlite3.Row) -> Record:
    run_id = run["id"]
    conn.execute(
        """UPDATE work SET state='pending',attempts=attempts+1,claimed_at=NULL
        WHERE run_id=? AND state='claimed' AND claimed_at<=?""",
        (run_id, ago(CLAIM_TIME)),
    )
    claimed = conn.execute(
        """UPDATE work SET state='claimed',claimed_at=?
        WHERE run_id=? AND state='pending' AND step='pana' RETURNING id""",
        (now(), run_id),
    ).fetchone()
    if claimed:
        activity(conn, run_id)
    domains = conn.execute(
        "SELECT domain FROM lead_rows WHERE table_id=? ORDER BY id", (run["table_id"],)
    )
    return {
        "kind": "company_search",
        "description": json.loads(run["request"])["description"],
        "items": [{"work_id": claimed["id"]}] if claimed else [],
        "left": remaining(run),
        "wanted": remaining(run) if claimed else 0,
        "known_domains": [row[0] for row in domains],
    }


def screen_messages(conn: DB, run: sqlite3.Row) -> sqlite3.Row:
    """Withdraw anyone no longer eligible, before revealing facts and before saving."""
    pending = {
        r[0]
        for r in conn.execute(
            """SELECT row_id FROM work WHERE run_id=? AND row_id IS NOT NULL
           AND state IN ('pending','claimed')""",
            (run["id"],),
        )
    }
    if not pending:
        return run
    plan = plan_run(
        conn,
        run["column_id"],
        "all",
        "[]",
        True,
        pending=pending,
        condition=json.loads(run["request"])["condition"],
    )
    excluded = pending.difference(plan.rows)
    if excluded:
        conn.executemany(
            """UPDATE work SET state='skipped',data='{}',claimed_at=NULL
                              WHERE run_id=? AND row_id=?""",
            ((run["id"], row) for row in excluded),
        )
        return recount(conn, run["id"])
    return run


@trick.handler("work_claimed")
def work_claimed() -> Result:
    run_id = trick.payload("run_id", int)
    limit = trick.payload("limit", int)
    if not 1 <= limit <= MAX_CLAIM:
        raise Fail("Claim 1 to 10 rows at a time.")
    with work_db(query=False) as conn:
        run = get_run(conn, run_id)
        if run["state"] == "finished":
            raise Fail(FINISHED)
        if run["state"] == "paused":
            raise Fail("That run is paused.")
        if run["state"] == "stopped":
            raise Fail("That run is stopped.")
        if run["kind"] == "company_search":
            return claim_search(conn, run)
        if run["kind"] in {"work_email", "find_people"}:
            skip_blocked(conn, ContactList(conn, trick.data_dir), run_id)
            run = get_run(conn, run_id)
        if run["kind"] == "message_draft":
            run = screen_messages(conn, run)
        items = claim_rows(conn, run_id, limit, now())
        if items:
            activity(conn, run_id)
        describe_claims(conn, run, items)
        return {
            "kind": run["kind"],
            "column": json.loads(run["request"])["column"],
            "items": items,
            "left": remaining(run),
        }


def describe_claims(conn: DB, run: sqlite3.Row, items: list[Record]) -> None:
    if not items:
        return
    if run["kind"] == "column":
        by_row = {item["row_id"]: item["values"] for item in items}
        cols = columns(conn, run["table_id"])
        names = {col["id"]: col["name"] for col in cols}
        for row, key, value, state, _ in formulas.calculated_rows(conn, cols, list(by_row)):
            if value and state == "done":
                by_row[row][names[key]] = value
    if run["kind"] == "message_draft":
        company = trick.caller.can_read_company(conn, run["table_id"])
        for item in items:
            messages.offer(conn, item, company=company)
    if run["kind"] == "work_email":
        for item in items:
            values = item.pop("values")
            company = conn.execute(
                """SELECT c.domain FROM lead_rows p
                LEFT JOIN lead_rows c ON c.id=p.company_row_id WHERE p.id=?""",
                (item["row_id"],),
            ).fetchone()
            item.update(
                name=values["Name"],
                role=values.get("Role", ""),
                company=values.get("Company", ""),
                domain=company["domain"] or "",
            )
    if run["kind"] == "find_people":
        for item in items:
            item.update(name=item["values"]["Name"], domain=item["values"]["Domain"])


SOURCE_ERROR = "Give a source link that starts with http:// or https://."
MAX_FOUND = 20


def json_list(key: str) -> list[Any]:
    message = f"Couldn't read the {key}. Send a JSON list."
    items = decode(trick.payload(key), message)
    if not isinstance(items, list):
        raise Fail(message)
    return items


def source_link(item: Record) -> str:
    source = string_field(item, "source")
    if not is_url(source) or len(source) > MAX_VALUE:
        raise Fail(SOURCE_ERROR)
    return source


def add_found(conn: DB, table_id: int, builtins: dict[str, int], company: Record) -> int:
    name = string_field(company, "name")
    if not name or len(name) > MAX_NAME_LENGTH:
        raise Fail("Enter a name.")
    domain = normalize_domain(string_field(company, "domain"))
    source = source_link(company)
    return insert_row(
        conn, table_id, domain, {builtins["name"]: name, builtins["domain"]: domain}, source
    )


REFUSALS = {
    "profile_link": "with only a profile link",
    "no_website": "with no website",
    "no_name": "with no name",
    "duplicate": "already in the table",
}


def unsaved_note(run: sqlite3.Row) -> str:
    """Why paid companies from treg were not saved, while the search is still short."""
    refused = json.loads(run["request"]).get("refused", {})
    total = sum(refused.values())
    if not total or run["done"] >= run["total"]:
        return ""
    count = "1 company from treg was" if total == 1 else f"{total} companies from treg were"
    reasons = ", ".join(f"{refused[k]} {text}" for k, text in REFUSALS.items() if k in refused)
    return f"{count} not saved: {reasons}."


# Providers with one price per request include at least this many companies in it.
LOOKUP_SIZE = 10
# The rest charge about this much for each company, in millionths of a dollar.
COMPANY_PRICE = 1000


def lookup_size(maximum: int) -> int:
    """Ask for several companies, but fewer when the owner's limit would refuse a full page."""
    return max(1, min(LOOKUP_SIZE, maximum // COMPANY_PRICE))


def save_companies(
    conn: DB,
    run: sqlite3.Row,
    companies: list[Any],
    done: bool,
    *,
    provider: str = "",
    cost: int = 0,
) -> Record:
    table_id = run["table_id"]
    room = MAX_ROWS - table(conn, table_id)["rows"]
    builtins = {c["builtin"]: c["id"] for c in columns(conn, table_id)}
    added = duplicates = not_needed = 0
    rejected = []
    cap = min(remaining(run), room)
    for item in companies:
        if added >= cap:
            not_needed += 1
            continue
        company = item if isinstance(item, dict) else {}
        try:
            row_id = add_found(conn, table_id, builtins, company)
            conn.execute(
                "UPDATE lead_rows SET company_match=?,search_run=? WHERE id=?",
                ("candidate" if provider else "confirmed", run["id"], row_id),
            )
            if provider:
                conn.execute(
                    "UPDATE cells SET provider=?,cost=? WHERE row_id=?",
                    # One answer can fill several rows. Its cost belongs to only one of them.
                    (provider, 0 if added else cost, row_id),
                )
            added += 1
        except Fail as exc:
            if exc.message == "Domain: " + DUPLICATE:
                duplicates += 1
            else:
                rejected.append({"domain": string_field(company, "domain"), "error": exc.message})
    finished = done or added >= cap
    if provider:
        conn.execute(
            """UPDATE runs SET request=json_set(request,'$.candidates',
               coalesce(json_extract(request,'$.candidates'),0)+?) WHERE id=?""",
            (added, run["id"]),
        )
    if run["state"] != "finished":
        activity(conn, run["id"])
        conn.execute(
            """UPDATE runs SET done=done+?,state=?,finished_at=? WHERE id=?""",
            (
                added,
                "finished" if finished else run["state"],
                now() if finished else None,
                run["id"],
            ),
        )
        conn.execute(
            "UPDATE work SET state=?,claimed_at=NULL WHERE run_id=?",
            ("done" if finished else "pending", run["id"]),
        )
    if added >= room:
        finish_full_searches(conn, table_id)
    return {
        "added": added,
        "duplicates": duplicates,
        "not_needed": not_needed,
        "rejected": rejected,
        "left": 0 if finished else remaining(run) - added,
        "finished": finished,
    }


def review_companies(conn: DB, run: sqlite3.Row, companies: list[Any]) -> Record:
    """Attach Pana's source checks to existing provider results. Never queue another lookup."""
    brief = json.loads(run["request"])["description"]
    confirmed = 0
    rejected = []
    for company in companies:
        review = company if isinstance(company, dict) else {}
        key = review.get("row_id")
        checks = review.get("checks")
        if (
            type(key) is not int
            or not 0 < key <= MAX_ROW_ID
            or review.get("brief") != brief
            or not isinstance(checks, list)
            or not 1 <= len(checks) <= MAX_FOUND
        ):
            raise Fail("Check the original search and give evidence for each requirement.")
        evidence = []
        for check in checks:
            if not isinstance(check, dict) or type(check.get("met")) is not bool:
                raise Fail("Say which requirements the evidence supports.")
            criterion = string_field(check, "criterion")
            finding = string_field(check, "evidence")
            if (
                not criterion
                or not finding
                or len(criterion) > MAX_DESCRIPTION
                or len(finding) > MAX_VALUE
            ):
                raise Fail("Give each requirement and the evidence you found.")
            evidence.append(
                {
                    "criterion": criterion,
                    "evidence": finding,
                    "met": check["met"],
                    "source": source_link(check),
                }
            )
        matched = review.get("checked_all") is True and all(check["met"] for check in evidence)
        domain = normalize_domain(string_field(review, "domain"))
        saved = conn.execute(
            """UPDATE lead_rows SET company_match=?,match_checks=?
               WHERE id=? AND search_run=? AND domain=? AND company_match='candidate'""",
            ("confirmed" if matched else "candidate", json.dumps(evidence), key, run["id"], domain),
        ).rowcount
        if saved and matched:
            confirmed += 1
        elif (
            not saved
            and not conn.execute(
                """SELECT 1 FROM lead_rows WHERE id=? AND search_run=?
               AND domain=? AND company_match='confirmed'""",
                (key, run["id"], domain),
            ).fetchone()
        ):
            rejected.append(
                {"domain": domain, "error": "That company is no longer a candidate in this search."}
            )
    conn.execute(
        """UPDATE runs SET request=json_set(request,'$.candidates',
            json_extract(request,'$.candidates')-?) WHERE id=? AND ?>0""",
        (confirmed, run["id"], confirmed),
    )
    return {
        "added": 0,
        "duplicates": 0,
        "not_needed": 0,
        "rejected": rejected,
        "left": 0,
        "finished": True,
        "confirmed": confirmed,
    }


@trick.handler("companies_found")
def companies_found() -> Result:
    companies = json_list("companies")
    if len(companies) > MAX_FOUND:
        raise Fail("Send up to 20 companies at a time.")
    with trick.db() as conn:
        run = get_run(conn, trick.payload("run_id", int))
        if run["kind"] != "company_search":
            raise Fail("That run is not a company search.")
        if run["state"] == "paused":
            raise Fail("That run is paused.")
        if run["state"] == "stopped":
            raise Fail("That run is stopped.")
        request = json.loads(run["request"])
        done = trick.payload("done", bool)
        if any(isinstance(c, dict) and "checks" in c for c in companies):
            if run["state"] != "finished" or not done or "candidates" not in request:
                raise Fail("Wait for the company search to finish before checking candidates.")
            return review_companies(conn, run, companies)
        if background.waiting(conn, run["id"]):
            return {
                "added": 0,
                "duplicates": 0,
                "not_needed": len(companies),
                "rejected": [],
                "left": remaining(run),
                "finished": False,
            }
        lookup = done and run["max_cost"] and not request.get("unpaid")
        reply = save_companies(conn, run, companies, done and not lookup)
        if not lookup or reply["finished"]:
            return reply
        size = lookup_size(request["price"]["lookup"])
        data = {"lookup": {"q": request["description"], "limit": size}, "remaining": reply["left"]}
        conn.execute(
            "UPDATE work SET step='lookup',attempts=0,data=? WHERE run_id=?",
            (json.dumps(data), run["id"]),
        )
    dispatch(run["id"], notify=False)
    return reply


def resume_revision(conn: DB, run: sqlite3.Row) -> str:
    waiting = [
        w[0]
        for w in conn.execute(
            """SELECT row_id FROM work WHERE run_id=? AND row_id IS NOT NULL
            AND state IN ('claimed','pending') ORDER BY id""",
            (run["id"],),
        )
    ]
    request = [
        run["id"],
        run["scope"],
        run["state"],
        run["worker"],
        run["started_by"],
        run["request"],
        table(conn, run["table_id"])["name"],
        column(conn, run["column_id"])["name"],
    ]
    return review_revision(
        conn,
        run["table_id"],
        waiting,
        request,
        company=trick.caller.can_read_company(conn, run["table_id"]),
    )


def resume_plan(conn: DB, run: sqlite3.Row, left: int | None) -> Record:
    # Do not infer remaining work from the live column. Settings can change after Stop.
    steps = conn.execute(
        """SELECT max(step='pana'), max(step='lookup' OR (
          json_type(data,'$.lookup') IS NOT NULL AND json_type(data,'$.found') IS NULL
          AND json_type(data,'$.unclear') IS NULL))
        FROM work WHERE run_id=? AND state IN ('pending','claimed')""",
        (run["id"],),
    ).fetchone()
    paid = resume_cost(run) > 0
    return {
        "research": bool(steps[0]),
        "lookup": paid and bool(steps[1]),
        "budget_left": spending.dollars(max(0, left)) if left is not None else None,
    }


@trick.handler("list_runs")
def list_runs() -> Result:
    table_id = trick.param("table_id", int)
    with work_db(query=True) as conn:
        table(conn, table_id)
        runs = conn.execute(
            """SELECT r.*,b.reserved FROM runs r JOIN run_balances b ON b.id=r.id
             WHERE r.table_id=?
             ORDER BY (r.state IN ('running','paused')) DESC,r.activity DESC,r.id DESC LIMIT 20""",
            (table_id,),
        )
        items = []
        config = spending.settings(conn)
        month = now()[:7]
        left = None
        for r in runs:
            item = {
                k: r[k]
                for k in dict(r)
                if k not in {"table_id", "activity", "request", "dispatched", "reported"}
            }
            request = json.loads(r["request"])
            original = request.get("column", {})
            item.update(
                max_cost=spending.dollars(r["max_cost"]),
                real_cost=spending.dollars(r["real_cost"]),
                reserved=spending.dollars(r["reserved"]),
                mock=treg.mocked(trick.env),
                column_name=original.get("name", ""),
                description=original.get("question")
                or original.get("instructions")
                or original.get("ideal_customer")
                or ", ".join(original.get("titles", []))
                or (
                    "Find work emails"
                    if r["kind"] == "work_email"
                    else request.get("description", "")
                ),
                stalled=stalled(conn, r),
                left=remaining(r),
            )
            if "candidates" in request:
                item.update(
                    candidates=request["candidates"], confirmed=r["done"] - request["candidates"]
                )
            if warning := request.get("cost_warning"):
                item["cost_warning"] = warning
            if note := unsaved_note(r):
                item["unsaved_note"] = note
            if "start_revision" in request:
                item["start_revision"] = request["start_revision"]
            item["resume_cost"] = spending.dollars(resume_cost(r))
            if item["stalled"] or r["state"] in {"stopped", "paused"}:
                if (
                    left is None
                    and item["resume_cost"]
                    and trick.caller.role(conn, table_id) != "viewer"
                ):
                    _, _, left = spending.amounts(conn, month)
                plan = resume_plan(conn, r, left)
                item["resume_plan"] = plan
                if original:
                    item["resume_revision"] = resume_revision(conn, r)
                if item["resume_cost"]:
                    issue = spending.lower_limit(
                        config, request["price"], plan["lookup"], admin=trick.caller.admin
                    )
                    if issue:
                        item["limit_issue"] = issue
                    if warning := spending.charge_warning(config, admin=trick.caller.admin):
                        item["cost_warning"] = warning
            if r["scope"] == "test":
                # The first five qualifying rows can span several pages.
                item["row_ids"] = [
                    w[0]
                    for w in conn.execute(
                        "SELECT row_id FROM work WHERE run_id=? AND row_id IS NOT NULL ORDER BY id",
                        (r["id"],),
                    )
                ]
            items.append(item)
        totals = spending.history(conn, table_id, month, [item["id"] for item in items])
        return {"items": items, "spending": totals}


@trick.handler("run_stopped")
def run_stopped() -> Result:
    run_id = trick.payload("id", int)
    with work_db(query=False) as conn:
        run = get_run(conn, run_id)
        if run["state"] == "finished":
            raise Fail(FINISHED)
        conn.execute("UPDATE runs SET state='stopped',activity=? WHERE id=?", (now(), run_id))
        if run["kind"] == "company_search":
            conn.execute(
                "UPDATE work SET state='pending',claimed_at=NULL WHERE run_id=?", (run_id,)
            )
        return {"left": remaining(run)}


@trick.handler("run_resumed")
def run_resumed() -> Result:
    return resume_by_id()


@trick.handler("guest_run_resumed")
def guest_run_resumed() -> Result:
    return resume_by_id()


def resume_by_id() -> Result:
    return {"left": resume(trick.payload("id", int))}


def resume_cost(run: sqlite3.Row) -> int:
    if json.loads(run["request"]).get("unpaid"):
        return 0
    return int(max(0, run["max_cost"] - run["real_cost"]))


def approve_resume(conn: DB, run: sqlite3.Row) -> None:
    admin = trick.caller.admin
    if conn.execute(
        "SELECT 1 FROM treg_calls WHERE run_id=? AND state='unknown' AND outcome='unavailable'",
        (run["id"],),
    ).fetchone():
        raise Fail(
            "treg could not return a result for this call. "
            + (
                "Check the charge in treg before starting another run."
                if admin
                else "Ask the owner to check the charge before starting another run."
            )
        )
    if conn.execute(
        """SELECT 1 FROM treg_calls WHERE run_id=? AND
        (state='unknown' OR (state='sent' AND outcome IS NULL)) AND sent_at<=?""",
        (run["id"], ago(timedelta(days=1))),
    ).fetchone():
        raise Fail(
            "A treg call is over 24 hours old and its cost is unknown. "
            + (
                "Check it in treg before starting another run."
                if admin
                else "Ask the owner to check the charge before starting another run."
            )
        )
    config = spending.settings(conn)
    if not connected(conn) or config["problem"] == "token":
        raise Fail(
            "treg is still not connected. Connect it on the treg screen, then resume."
            if admin
            else "Ask the owner to reconnect treg, then resume."
        )
    if config["balance"] == 0:
        raise Fail(
            "The treg balance is still empty. Add credit in treg, then resume."
            if admin
            else spending.SHARED_EMPTY
        )
    unknown = conn.execute(
        """SELECT coalesce(sum(max_cost),0) FROM treg_calls
        WHERE run_id=? AND (state='unknown' OR
            (?='stopped' AND state='sent' AND outcome IS NULL))""",
        (run["id"], run["state"]),
    ).fetchone()[0]
    _, _, left = spending.amounts(conn, now()[:7], run["id"])
    if run["paused_reason"] == "budget" and (left is None or left < resume_cost(run) - unknown):
        raise Fail(
            "This month's budget is still used up. Raise it on the treg screen, then resume."
            if admin
            else "This month's budget is used up. Ask the owner to raise it or wait for next month."
        )
    plan = resume_plan(conn, run, left)
    if issue := spending.lower_limit(
        config, json.loads(run["request"])["price"], plan["lookup"], admin=trick.caller.admin
    ):
        raise Fail(issue)
    spending.approve(
        conn,
        now()[:7],
        run["max_cost"],
        admin=trick.caller.admin,
        exclude=run["id"],
        spent=run["real_cost"] + unknown,
    )


def resume(run_id: int, review: Record | None = None) -> int:
    """Both the original id-only event and a reviewed column restart reuse this queue."""
    with trick.db() as conn:
        run = get_run(conn, run_id)
        trick.caller.require(conn, run["table_id"], write=True)
        paid = resume_cost(run) > 0
    if paid:
        refresh_balance()
    with work_db(query=False) as conn:
        run = get_run(conn, run_id)
        trick.caller.require(conn, run["table_id"], write=True)
        trick.caller.require_links(conn, run["table_id"], run["kind"])
        if run["state"] == "finished":
            raise Fail(FINISHED)
        if run["state"] == "running" and not stalled(conn, run):
            raise Fail("That run is still going.")
        if run["kind"] in {"work_email", "find_people"}:
            skip_blocked(conn, ContactList(conn, trick.data_dir), run_id)
            run = get_run(conn, run_id)
            if run["state"] == "finished":
                return 0
        if review is not None:
            spending.confirm_cost(trick.payload("expected_cost", float), resume_cost(run))
            if (
                run["column_id"] is None
                or run["column_id"] != trick.payload("column_id", int)
                or run["scope"] != trick.payload("scope")
                or trick.payload("redo", bool)
                or remaining(run) != trick.payload("expected_rows", int)
                or review.get("revision") != resume_revision(conn, run)
            ):
                raise Fail("The run changed. Check its progress before resuming.")
        ensure_idle(conn, run["table_id"], exclude=run_id)
        if warning := json.loads(run["request"]).get("cost_warning"):
            raise Fail(warning + " Stop this run and review the remaining rows separately.")
        if resume_cost(run):
            approve_resume(conn, run)
        if run["column_id"] is not None:
            requeue_claims(conn, run_id)
            run = recount(conn, run_id)
            if run["state"] == "finished":
                return 0
        if run["worker"] != trick.caller.principal:
            # Do not let a new worker cash in the prior worker's unexpired claim.
            conn.execute(
                """UPDATE work SET state='pending',claimed_at=NULL
                WHERE run_id=? AND state IN ('pending','claimed')""",
                (run_id,),
            )
        conn.execute(
            "UPDATE runs SET state='running',paused_reason=NULL,worker=? WHERE id=?",
            (trick.caller.principal, run_id),
        )
        conn.execute("UPDATE work SET attempts=0 WHERE run_id=? AND step<>'pana'", (run_id,))
        activity(conn, run_id)
    dispatch(run_id)
    return remaining(run)


TEST_SIZE = 5
ROWS_CHANGED = "The rows to run changed. Check the confirmation again."


@dataclass
class RunPlan:
    column: sqlite3.Row
    rows: list[int]
    skipped: Counter[str]
    reviewed_rows: str = ""
    revision: str = ""
    stored: dict[int, list[Record]] = field(default_factory=dict)
    price: dict[str, int] = field(default_factory=dict)
    unpaid: str = ""

    def instructions(self) -> Record:
        col = self.column
        return {
            "id": col["id"],
            "name": col["name"],
            "type": col["type"],
            **json.loads(col["settings"]),
        }


def price_run(conn: DB, plan: RunPlan, *, paid: bool, email: bool) -> None:
    if email and not paid:
        plan.unpaid = "treg is not connected, so emails will stay Probable."
    lookups = len(plan.rows) if paid and plan.instructions().get("try_treg") else 0
    checks = 0
    if paid and email:
        checks = (len(plan.rows) - len(plan.stored)) * MAX_CANDIDATES
        checks += sum(map(len, plan.stored.values())) + lookups
    plan.price = spending.quote(conn, checks, lookups, admin=trick.caller.admin)


def run_selection(col: sqlite3.Row, scope: str, row_ids: str) -> set[int] | None:
    if scope not in {"test", "selected", "all"}:
        raise Fail("Choose test, selected or all.")
    if col["type"] == "formula":
        raise Fail("Formula columns update by themselves.")
    if col["type"] not in RESEARCH_TYPES:
        raise Fail("Data columns have nothing to run.")
    if col["draft"] and scope != "test":
        raise Fail("Save the column before running more than the 5 test rows.")
    selected = None
    if scope == "selected":
        selected = set(
            selected_ids(
                decode(row_ids, "Choose at least one row."), "Select up to 500 rows, or run all."
            )
        )
    return selected


def passes_condition(row: sqlite3.Row, rule: Record, numeric: bool) -> bool:
    if rule["op"] == "approval_is":
        return bool(row["approval"] == rule["value"])
    return row["input_state"] != "failed" and matches(
        row["value"], rule["op"], rule["value"], numeric
    )


def skip_reason(conn: DB, row: sqlite3.Row, *, kind: str, blocked: set[int], company: bool) -> str:
    if row["id"] in blocked:
        return "Do not contact"
    if kind == "message_draft" and row["approval"] == "rejected":
        return "Rejected"
    if row["by_hand"]:
        return "Changed by hand"
    if kind == "work_email" and (not company or not row["company_row_id"]):
        return "No company linked"
    if kind == "message_draft" and not messages.facts(conn, row["id"], company=company):
        return "No sourced facts"
    return ""


def plan_run(
    conn: DB,
    col_id: int,
    scope: str,
    row_ids: str,
    redo: bool,
    *,
    pending: set[int] | None = None,
    condition: str | None = None,
) -> RunPlan:
    col = column(conn, col_id)
    selected = pending if pending is not None else run_selection(col, scope, row_ids)
    rule = json.loads((col["only_run_if"] if condition is None else condition) or "{}")
    input_col = column(conn, rule["column_id"], col["table_id"]) if "column_id" in rule else None
    numeric = input_col is not None and numeric_column(input_col)
    formulas.prepare_values(
        conn, columns(conn, col["table_id"]) if input_col and input_col["type"] == "formula" else []
    )
    plan = RunPlan(col, [], Counter())
    paid = connected(conn)
    email = col["type"] == "work_email"
    blocked = set[int]()
    drafting = col["type"] == "message_draft"
    company = (email or drafting) and trick.caller.can_read_company(conn, col["table_id"])
    if email or drafting or col["type"] == "find_people":
        contacts = ContactList(conn, trick.data_dir)
        blocked = contacts.blocked_rows(
            conn,
            (
                row[0]
                for row in conn.execute(
                    "SELECT id FROM lead_rows WHERE table_id=?", (col["table_id"],)
                )
            ),
        )
    rows = conn.execute(
        """SELECT r.id,r.company_row_id,r.approval,c.by_hand,c.state,c.candidates,c.email_status,
            input.value,input.state AS input_state
        FROM lead_rows r LEFT JOIN cells c ON c.row_id=r.id AND c.column_id=?
        LEFT JOIN current_values input ON input.row_id=r.id AND input.column_id=?
        WHERE r.table_id=? ORDER BY r.id""",
        (col_id, rule.get("column_id"), col["table_id"]),
    )
    for row in rows:
        if selected is not None and row["id"] not in selected:
            continue
        stored = paid and email and row["email_status"] == "probable" and row["candidates"] != "[]"
        reason = skip_reason(conn, row, kind=col["type"], blocked=blocked, company=company)
        if reason:
            plan.skipped[reason] += 1
        elif rule and not passes_condition(row, rule, numeric):
            plan.skipped["Only run if not met"] += 1
        elif row["state"] in {"done", "not_found"} and not redo and not stored:
            plan.skipped["Already answered"] += 1
        elif len(plan.rows) >= MAX_RUN:
            plan.skipped["Over 100 rows per run"] += 1
        else:
            plan.rows.append(row["id"])
            if stored:
                plan.stored[row["id"]] = json.loads(row["candidates"])
            if scope == "test" and len(plan.rows) == TEST_SIZE:
                break
    price_run(conn, plan, paid=paid, email=email)
    return plan


def reviewed_plan(
    conn: DB, col_id: int, scope: str, row_ids: str, redo: bool, *, starting: bool
) -> RunPlan:
    # A count-only confirmation cannot prove which people or companies still
    # qualify. Every screened run must echo the revision returned by its preview.
    if not row_ids.lstrip().startswith("{"):
        plan = plan_run(conn, col_id, scope, row_ids, redo)
        condition = json.loads(plan.column["only_run_if"] or "{}")
        if (
            trick.caller.admin
            and plan.column["type"] not in {"find_people", "work_email", "message_draft"}
            and not (condition and column(conn, condition["column_id"])["type"] == "formula")
        ):
            return plan
        review = {"ids": decode(row_ids, ROWS_CHANGED) if scope == "selected" else []}
    else:
        data = decode(row_ids, ROWS_CHANGED)
        if not isinstance(data, dict) or not isinstance(data.get("ids"), list):
            raise Fail(ROWS_CHANGED)
        review = data
        plan = plan_run(conn, col_id, scope, json.dumps(review["ids"]), redo)
    col = plan.column
    request = [
        table(conn, col["table_id"])["name"],
        dict(col),
        scope,
        redo,
        plan.skipped,
        plan.price,
    ]
    if col["type"] == "message_draft":
        company = trick.caller.can_read_company(conn, col["table_id"])
        request.append(
            [[f["id"] for f in messages.facts(conn, row, company=company)] for row in plan.rows]
        )
    if starting:
        spending.confirm_cost(trick.payload("expected_cost", float), plan.price["maximum"])
    revision = review_revision(
        conn,
        col["table_id"],
        plan.rows,
        request,
        company=trick.caller.can_read_company(conn, col["table_id"]),
    )
    if starting and review.get("revision") != revision:
        raise Fail(ROWS_CHANGED)
    plan.revision = revision
    plan.reviewed_rows = json.dumps(
        {"ids": review["ids"], "revision": revision}, separators=(",", ":")
    )
    return plan


@trick.handler("run_preview")
def run_preview() -> Result:
    with work_db(query=True) as conn:
        plan = reviewed_plan(
            conn,
            trick.param("column_id", int),
            trick.param("scope"),
            trick.param("row_ids", default=""),
            trick.param("redo", bool, default=False),
            starting=False,
        )
        _, _, left = spending.amounts(conn, now()[:7])
        if trick.caller.role(conn, plan.column["table_id"]) == "viewer":
            left = None
        return {
            "rows": len(plan.rows),
            "skipped": counts(plan.skipped),
            "max_cost": spending.dollars(plan.price["maximum"]),
            "budget_left": spending.dollars(max(0, left)) if left is not None else None,
            "calls": {"checks": plan.price["checks"], "lookups": plan.price["lookups"]},
            "unpaid": plan.unpaid,
            **(
                {
                    "max_per_check": spending.dollars(plan.price["check"]),
                    "max_per_lookup": spending.dollars(plan.price["lookup"]),
                    "mock": treg.mocked(trick.env),
                    "stored": len(plan.stored),
                }
                if plan.price["maximum"]
                else {}
            ),
            **({"reviewed_rows": plan.reviewed_rows} if plan.reviewed_rows else {}),
        }


@trick.handler("run_started")
def run_started() -> Result:
    return start_column_run()


@trick.handler("guest_run_started")
def guest_run_started() -> Result:
    return start_column_run()


def start_column_run() -> Result:
    col_id = trick.payload("column_id", int)
    scope = trick.payload("scope")
    row_ids = trick.payload("row_ids")
    if row_ids.lstrip().startswith("{"):
        review = decode(row_ids, ROWS_CHANGED)
        if isinstance(review, dict) and "resume" in review:
            run_id = review["resume"]
            if type(run_id) is not int or not 1 <= run_id <= MAX_ROW_ID:
                raise Fail(MISSING_RUN if trick.caller.admin else access.PRIVATE)
            return {"run_id": run_id, "rows": resume(run_id, review)}
    if trick.payload("expected_cost", float) > 0:
        refresh_balance()
    with work_db(query=False) as conn:
        plan = reviewed_plan(
            conn,
            col_id,
            scope,
            row_ids,
            trick.payload("redo", bool),
            starting=True,
        )
        total = len(plan.rows)
        if not total:
            raise Fail("No rows need this column right now.")
        if total != trick.payload("expected_rows", int):
            raise Fail(ROWS_CHANGED)
        run_id = start_run(
            conn,
            plan.column["table_id"],
            col_id,
            scope,
            request={
                "column": plan.instructions(),
                "start_revision": plan.revision,
                "condition": plan.column["only_run_if"],
                "price": plan.price,
            },
            total=total,
        )
        for earlier in supersede_stopped(conn, col_id, plan.rows):
            recount(conn, earlier)
        conn.executemany(
            "INSERT INTO work(run_id,row_id,column_id,work_key) VALUES(?,?,?,?)",
            ((run_id, row_id, col_id, f"column:{run_id}:{row_id}") for row_id in plan.rows),
        )
        if plan.price["maximum"]:
            for row_id in plan.rows:
                data: Record = {}
                if plan.price["lookups"]:
                    data["lookup"] = lookup_inputs(conn, row_id, plan.instructions())
                if row_id in plan.stored:
                    data["candidates"] = plan.stored[row_id]
                conn.execute(
                    """UPDATE work SET step=?,data=? WHERE run_id=? AND row_id=?""",
                    (
                        "check" if row_id in plan.stored else "pana",
                        json.dumps(data),
                        run_id,
                        row_id,
                    ),
                )
    dispatch(run_id)
    return {"run_id": run_id, "rows": total}


def lookup_inputs(conn: DB, row_id: int, col: Record) -> Record:
    # Freeze only the fields approved for an optional lookup.
    values = dict(
        conn.execute(
            """SELECT c.builtin,v.value FROM cells v JOIN columns c
        ON v.column_id=c.id WHERE v.row_id=? AND c.builtin<>''""",
            (row_id,),
        )
    )
    if col["type"] == "find_people":
        return {"company": values["name"], "domain": values["domain"], "titles": col["titles"]}
    company = conn.execute(
        """SELECT c.domain FROM lead_rows p JOIN lead_rows c
        ON p.company_row_id=c.id WHERE p.id=?""",
        (row_id,),
    ).fetchone()
    return {
        "name": values["name"],
        "title": values.get("role", ""),
        "company": values["company"],
        "domain": company["domain"],
    }


def validated_people(raw: object, maximum: int) -> list[Record]:
    if not isinstance(raw, list) or not raw:
        raise Fail("Give each person a name.")
    if len(raw) > maximum:
        raise Fail(f"Send up to {maximum} people for this company.")
    people = []
    for entry in raw:
        person = entry if isinstance(entry, dict) else {}
        name = string_field(person, "name")
        if not name or len(name) > MAX_NAME_LENGTH:
            raise Fail("Give each person a name.")
        link = string_field(person, "profile_link")
        if link and (not is_url(link) or len(link) > MAX_VALUE):
            raise Fail("Enter a link like https://example.com.")
        try:
            source = source_link(person)
        except Fail:
            raise Fail(
                "Give each person a source link that starts with http:// or https://."
            ) from None
        host = (urlsplit(source).hostname or "").lower().rstrip(".")
        if (
            source.rstrip("/") == link.rstrip("/")
            or host == "linkedin.com"
            or host.endswith(".linkedin.com")
        ):
            raise Fail(
                "Give a supporting page for the person, role and company, not just a profile."
            )
        role = string_field(person, "role")
        if len(role) > MAX_VALUE:
            raise Fail("Use 5,000 characters or fewer.")
        people.append({"name": name, "role": role, "profile_link": link, "source": source})
    return people


def save_people(
    conn: DB,
    run: sqlite3.Row,
    item: sqlite3.Row,
    people: list[Record],
    *,
    provider: str = "",
) -> int:
    company_id = item["row_id"]
    matched: set[int] = set()
    if people:
        # A draft test can be the first time someone wants to review the people found.
        target = people_table(conn, run["table_id"], worker=run["worker"])
        fields = {c["builtin"]: c["id"] for c in columns(conn, target)}
        company = conn.execute(
            """SELECT v.value FROM cells v JOIN columns c ON v.column_id=c.id
            WHERE v.row_id=? AND c.builtin='name'""",
            (company_id,),
        ).fetchone()[0]
        room = MAX_ROWS - table(conn, target)["rows"]
        existing = conn.execute(
            """SELECT r.id,n.value AS name,p.value AS profile
            FROM lead_rows r JOIN cells n ON n.row_id=r.id AND n.column_id=?
            LEFT JOIN cells p ON p.row_id=r.id AND p.column_id=?
            WHERE r.company_row_id=? AND r.table_id=?""",
            (fields["name"], fields["profile_link"], company_id, target),
        ).fetchall()
        names = {r["name"].casefold(): r["id"] for r in existing}
        profiles = {r["profile"]: r["id"] for r in existing if r["profile"]}
        maximum = json.loads(run["request"])["column"]["max_people"]
        for group in grouped_people(people):
            if len(matched) >= maximum:
                break
            person = group[0]
            profile = next((p for p in group if p["profile_link"]), person)
            row_id = next(
                (profiles[p["profile_link"]] for p in group if p["profile_link"] in profiles), None
            )
            if not row_id:
                row_id = next(
                    (names[p["name"].casefold()] for p in group if p["name"].casefold() in names),
                    None,
                )
            if not row_id:
                if room <= 0:
                    if provider:
                        break
                    raise Fail("This table is full. A table can hold 5,000 rows.")
                values = {fields[k]: person[k] for k in ("name", "role")}
                values[fields["company"]] = company
                row_id = insert_row(conn, target, None, values, person["source"])
                conn.execute(
                    "UPDATE lead_rows SET company_row_id=? WHERE id=?", (company_id, row_id)
                )
                if provider:
                    conn.execute("UPDATE cells SET provider=? WHERE row_id=?", (provider, row_id))
                room -= 1
            if profile["profile_link"]:
                conn.execute(
                    """INSERT INTO cells(row_id,column_id,value,source,provider)
                    VALUES(?,?,?,?,?) ON CONFLICT(row_id,column_id) DO UPDATE SET
                    value=excluded.value,source=excluded.source,provider=excluded.provider
                    WHERE cells.value='' AND cells.by_hand=0""",
                    (
                        row_id,
                        fields["profile_link"],
                        profile["profile_link"],
                        profile["source"],
                        provider,
                    ),
                )
            matched.add(row_id)
    conn.execute(
        """INSERT OR REPLACE INTO cells(row_id,column_id,value,state,date,provider,cost)
        VALUES(?,?,?,?,?,?,?)""",
        (
            company_id,
            item["column_id"],
            str(len(matched)) if matched else "",
            "done" if matched else "not_found",
            now(),
            provider,
            cell_cost(conn, item),
        ),
    )
    return len(matched)


MAX_CANDIDATES = 3


def validated_candidates(raw: object) -> list[Record]:
    if not isinstance(raw, list) or not raw:
        raise Fail("Give an answer or mark it Not found.")
    if len(raw) > MAX_CANDIDATES:
        raise Fail("Send up to three candidate addresses.")
    candidates = []
    seen: set[str] = set()
    for entry in raw:
        candidate = entry if isinstance(entry, dict) else {}
        email = string_field(candidate, "email")
        validate_email(email)
        if len(email) > MAX_VALUE:
            raise Fail("Enter an email like name@example.com.")
        try:
            source = source_link(candidate)
        except Fail:
            raise Fail(
                "Give each candidate a source link that starts with http:// or https://."
            ) from None
        if email.casefold() in seen:
            continue
        seen.add(email.casefold())
        candidates.append(
            {"email": email, "source": source, "published": candidate.get("published") is True}
        )
    return candidates


def cell_cost(conn: DB, item: sqlite3.Row) -> int:
    charge = conn.execute(
        """SELECT coalesce(sum(real_cost),0) FROM treg_calls
        WHERE row_id=? AND column_id=? AND state='answered'""",
        (item["row_id"], item["column_id"]),
    ).fetchone()
    return int(charge[0])


def store_email(
    conn: DB,
    item: sqlite3.Row,
    candidates: list[Record],
    status: str,
    chosen: Record | None,
    *,
    provider: str = "",
) -> None:
    previous = conn.execute(
        "SELECT value,email_status FROM cells WHERE row_id=? AND column_id=?",
        (item["row_id"], item["column_id"]),
    ).fetchone()
    value = chosen["email"] if chosen else ""
    if (previous and tuple(previous) != (value, status)) or (not previous and chosen):
        reset_decision(conn, item["row_id"])
    conn.execute(
        """INSERT OR REPLACE INTO cells(row_id,column_id,value,state,
                 source,email_status,candidates,date,provider,cost) VALUES(?,?,?,?,?,?,?,?,?,?)""",
        (
            item["row_id"],
            item["column_id"],
            value,
            "done" if chosen or status == "blocked" else "not_found",
            chosen["source"] if chosen else "",
            "not_found" if status == "blocked" else status,
            json.dumps(candidates),
            now(),
            provider,
            cell_cost(conn, item),
        ),
    )


def screen_candidates(
    conn: DB, item: sqlite3.Row, candidates: list[Record], contacts: ContactList
) -> list[Record] | None:
    """Keep allowed evidence only. None means the person was removed."""
    allowed = []
    blocked = set[str]()
    for candidate in candidates:
        email = candidate["email"]
        if contacts.deleted(email):
            forget_people(conn, [item["row_id"]])
            return None
        if contacts.matches(email):
            blocked.add(email)
        else:
            allowed.append(candidate)
    if blocked and not allowed:
        discard_addresses(conn, private_key(conn, trick.data_dir), item["row_id"], blocked)
        store_email(conn, item, [], "blocked", None)
        conn.execute(
            """UPDATE work SET state='done',claimed_at=NULL,result='not_found',data='{}'
               WHERE id=?""",
            (item["id"],),
        )
    return allowed


class DeletedPersonError(Exception):
    """A rejected answer whose removal must survive the answer savepoint."""


MAX_REASON = 200


def save_message(
    conn: DB, run: sqlite3.Row, item: sqlite3.Row, answer: Record, max_words: int
) -> None:
    value, facts = messages.answer(
        conn, item, answer, max_words, company=trick.caller.can_read_company(conn, run["table_id"])
    )
    if messages.changed(conn, item["row_id"], item["column_id"], value):
        reset_decision(conn, item["row_id"], message=True)
    conn.execute(
        """INSERT OR REPLACE INTO cells(row_id,column_id,value,state,facts_used,date)
                     VALUES(?,?,?,?,?,?)""",
        (
            item["row_id"],
            item["column_id"],
            value,
            "not_found" if answer.get("not_found") is True else "done",
            json.dumps(facts),
            now(),
        ),
    )
    conn.execute("UPDATE work SET state='done',claimed_at=NULL,data='{}' WHERE id=?", (item["id"],))


def save_answer(
    conn: DB, run: sqlite3.Row, work_id: int, answer: Record, contacts: ContactList | None
) -> bool:
    item = claimed_cell(conn, run["id"], work_id, ago(CLAIM_TIME))
    if item is None:
        return False
    request = json.loads(run["request"])
    col = request["column"]
    paid = run["max_cost"] and not request.get("unpaid")
    missing = answer.get("not_found") is True
    if run["kind"] == "message_draft":
        save_message(conn, run, item, answer, col["max_words"])
        return True
    if run["kind"] == "work_email":
        candidates = [] if missing else validated_candidates(answer.get("candidates"))
        if candidates and contacts:
            allowed = screen_candidates(conn, item, candidates, contacts)
            if allowed is None:
                raise DeletedPersonError
            if not allowed:
                return True
            candidates = allowed
        if paid and (candidates or col.get("try_treg")):
            conn.execute(
                """UPDATE work SET state='pending',claimed_at=NULL,attempts=0,step=?,
                data=json_set(data,'$.candidates',json(?)) WHERE id=?""",
                ("check" if candidates else "lookup", json.dumps(candidates), work_id),
            )
            return True
        store_email(
            conn,
            item,
            candidates,
            "probable" if candidates else "not_found",
            candidates[0] if candidates else None,
        )
        conn.execute(
            "UPDATE work SET state='done',claimed_at=NULL,result=?,data='{}' WHERE id=?",
            ("probable" if candidates else "not_found", work_id),
        )
        return True
    if run["kind"] == "find_people":
        provider = item["review_provider"] or ""
        if missing and paid and col["try_treg"] and not provider:
            conn.execute(
                """UPDATE work SET state='pending',claimed_at=NULL,attempts=0,step='lookup'
                WHERE id=?""",
                (work_id,),
            )
            return True
        people = [] if missing else validated_people(answer.get("people"), col["max_people"])
        count = save_people(conn, run, item, people, provider=provider)
        conn.execute(
            "UPDATE work SET state='done',claimed_at=NULL,result=?,data='{}' WHERE id=?",
            (str(count), work_id),
        )
        return True
    note = string_field(answer, "note")
    if (
        len(note) > MAX_REASON
        or len(note.splitlines()) > 1
        or (col["type"] == "fit_score" and not missing and not note)
    ):
        raise Fail("Give a one-line reason of 200 characters or fewer.")
    value = ""
    source = ""
    if not missing:
        raw = answer.get("value")
        value = text_value(raw) if isinstance(raw, str | int | float) else ""
        check_answer(col["type"], col, value, by_hand=False)
        source = source_link(answer)
        if not value:
            raise Fail("Give an answer or mark it Not found.")
    conn.execute(
        """INSERT OR REPLACE INTO cells(row_id,column_id,value,state,source,note,date)
            VALUES(?,?,?,?,?,?,?)""",
        (
            item["row_id"],
            item["column_id"],
            value,
            "not_found" if missing else "done",
            source,
            note,
            now(),
        ),
    )
    conn.execute("UPDATE work SET state='done',claimed_at=NULL WHERE id=?", (work_id,))
    return True


def screen_answers(conn: DB, run: sqlite3.Row) -> ContactList | None:
    if run["kind"] in {"find_people", "work_email"}:
        contacts = ContactList(conn, trick.data_dir)
        skip_blocked(conn, contacts, run["id"])
        return contacts
    if run["kind"] == "message_draft":
        screen_messages(conn, run)
    return None


@trick.handler("answers_saved")
def answers_saved() -> Result:
    run_id = trick.payload("run_id", int)
    answers = json_list("answers")
    if not 1 <= len(answers) <= MAX_CLAIM:
        raise Fail("Send 1 to 10 answers at a time.")
    saved = already_saved = 0
    rejected = []
    with work_db(query=False) as conn:
        run = get_run(conn, run_id)
        # Pana can claim every row at once. Saving those answers would finish a stopped run.
        if run["state"] in {"paused", "stopped"}:
            raise Fail(f"That run is {run['state']}.")
        was_running = run["state"] == "running"
        contacts = screen_answers(conn, run)
        for raw in answers:
            answer = raw if isinstance(raw, dict) else {}
            key = answer.get("work_id")
            work_id = key if type(key) is int and 1 <= key <= MAX_ROW_ID else 0
            conn.execute("SAVEPOINT one_answer")
            try:
                if save_answer(conn, run, work_id, answer, contacts):
                    saved += 1
                else:
                    already_saved += 1
            except DeletedPersonError:
                rejected.append(
                    {"work_id": work_id, "error": "This person was deleted on request."}
                )
            except Fail as exc:
                conn.execute("ROLLBACK TO one_answer")
                rejected.append({"work_id": work_id, "error": exc.message})
            finally:
                conn.execute("RELEASE one_answer")
        if saved:
            screen_changed_inputs(conn, run["table_id"])
            activity(conn, run_id)
            run = recount(conn, run_id)
        else:
            run = get_run(conn, run_id)
        waiting = saved and background.waiting(conn, run_id)
        reply = {
            "saved": saved,
            "already_saved": already_saved,
            "rejected": rejected,
            "left": remaining(run),
            "finished": run["state"] == "finished",
        }
        # When Pana completes a paid run itself it already has the result.
        # After handoff the initiating Pana still needs that one report.
        handoff = (
            was_running
            and reply["finished"]
            and run["started_by"] != run["worker"]
            and (run["checks"] or run["lookups"])
        )
        message = (
            reports.column_summary(conn, run) if handoff and run["started_by"] == "owner" else ""
        )
    if waiting:
        dispatch(run_id, notify=False)
    elif handoff:
        report_finished(run_id, run["started_by"], message)
    return reply


def copy_columns(conn: DB, source: int, target: int) -> None:
    cols = columns(conn, source)
    ids = {}
    for col in cols:
        ids[col["id"]] = new_id(
            conn.execute(
                """INSERT INTO columns(
                table_id,position,name,type,settings,builtin,draft,hidden,address_field
            )
            SELECT ?,position,name,type,settings,builtin,draft OR type='find_people',hidden,
                   address_field
            FROM columns WHERE id=?""",
                (target, col["id"]),
            )
        )
    reorder(conn, [c["id"] for c in columns(conn, target) if not c["draft"]])
    # Resolve conditions only once every column has a new id, including later columns.
    for col in cols:
        if col["only_run_if"]:
            rule = json.loads(col["only_run_if"])
            if "column_id" in rule:
                rule["column_id"] = ids[rule["column_id"]]
            conn.execute(
                "UPDATE columns SET only_run_if=? WHERE id=?", (json.dumps(rule), ids[col["id"]])
            )


def copy_rows(conn: DB, source: int, target: int) -> None:
    conn.execute(
        """INSERT INTO lead_rows(
            table_id,domain,company_name,prior_domain,company_match,match_checks)
        SELECT ?,r.domain,r.company_name,coalesce(c.domain,r.prior_domain),
            r.company_match,r.match_checks
        FROM lead_rows r LEFT JOIN lead_rows c ON c.id=r.company_row_id
        WHERE r.table_id=? ORDER BY r.id""",
        (target, source),
    )
    # Table order maps the ids even for people (no domain) or a source with deleted rows.
    conn.execute(
        """CREATE TEMP TABLE copies(original INTEGER PRIMARY KEY, copy INTEGER NOT NULL)"""
    )
    conn.execute(
        """INSERT INTO copies
        SELECT old.id, new.id FROM
        (SELECT id,row_number() OVER (ORDER BY id) AS pos FROM lead_rows WHERE table_id=?) old
        JOIN (SELECT id,row_number() OVER (ORDER BY id) AS pos FROM lead_rows WHERE table_id=?) new
        USING (pos)""",
        (source, target),
    )
    conn.execute(
        """INSERT INTO blocked_candidates(row_id,address_key,domain_keys)
           SELECT c.copy,b.address_key,b.domain_keys FROM copies c
           JOIN blocked_candidates b ON b.row_id=c.original"""
    )
    conn.execute(
        """INSERT INTO cells(row_id,column_id,value,state,source,note,by_hand,date,
                    email_status,candidates,provider,cost,facts_used)
        SELECT r.copy, n.id, v.value, v.state, v.source, v.note, v.by_hand, v.date,
               v.email_status,v.candidates,v.provider,v.cost,
               CASE WHEN v.facts_used='[]' OR ? THEN v.facts_used ELSE
                   (SELECT json_group_array(json(f.value)) FROM json_each(v.facts_used) f
                    WHERE json_extract(f.value,'$.company_table') IS NULL OR
                          json_extract(f.value,'$.company_table') IN
                            (SELECT table_id FROM access WHERE email=?)) END
        FROM copies r JOIN cells v ON v.row_id=r.original
        JOIN columns c ON c.id=v.column_id JOIN columns n ON n.table_id=? AND n.name=c.name
        WHERE c.type<>'find_people' AND NOT EXISTS (SELECT 1 FROM cell_progress w
                     WHERE w.row_id=v.row_id AND w.column_id=v.column_id)""",
        (trick.caller.full, actor(), target),
    )


@trick.handler("table_duplicated")
def table_duplicated() -> Result:
    source = trick.payload("id", int)
    name = checked_name(trick.payload("name"), "table")
    with work_db(query=False) as conn:
        kind = table(conn, source)["kind"]
        target = new_table(conn, name, kind, None, trick.caller.principal)
        copy_columns(conn, source, target)
        copy_rows(conn, source, target)
        return {"id": target}


def available_credit(conn: DB, balance: int) -> int:
    if not treg.mocked(trick.env):
        return balance
    # The fixture supplies opening credit. Simulate the provider debiting the team once.
    paid = conn.execute("SELECT coalesce(sum(real_cost),0) FROM treg_calls").fetchone()[0]
    return max(0, balance - paid)


def refresh_balance() -> None:
    # Claim the refresh before releasing the write lock. Even failed attempts are rate limited.
    with trick.db() as conn:
        config = spending.settings(conn)
        stamp = now()
        if (
            not config["connected_at"]
            or not treg.secret(trick).exists()
            or (config["checked_at"] and config["checked_at"] > ago(timedelta(minutes=1)))
        ):
            return
        token = treg.secret(trick).read_text()
        conn.execute("UPDATE treg_settings SET checked_at=?", (stamp,))
    problem = None
    try:
        balance = treg.balance(token, mock=treg.mocked(trick.env))
    except PermissionError:
        problem = "token"
    except OSError:
        problem = "unreachable"
    with trick.db() as conn:
        if problem:
            conn.execute("UPDATE treg_settings SET problem=? WHERE checked_at=?", (problem, stamp))
        else:
            conn.execute(
                """UPDATE treg_settings SET balance=?,balance_at=?,problem=NULL
                WHERE checked_at=?""",
                (available_credit(conn, balance), stamp, stamp),
            )


def connected(conn: DB) -> bool:
    return bool(spending.settings(conn)["connected_at"]) and treg.secret(trick).is_file()


def editor_pricing(conn: DB) -> Record:
    # Company search is priced before a new table or column exists. Do not
    # expose credentials, the balance, monthly settings or other runs.
    config = spending.settings(conn)
    _, _, left = spending.amounts(conn, now()[:7])
    return {
        "pricing": {
            "connected": connected(conn) and config["problem"] != "token",
            "mock": treg.mocked(trick.env),
            "limits": {"max_per_lookup": spending.dollars(config["max_per_lookup"])}
            if left is not None
            else None,
            "left": spending.dollars(max(0, left)) if left is not None else None,
        }
    }


@trick.handler("treg_status")
def treg_status() -> Result:
    refresh_balance()
    with trick.db() as conn:
        config = spending.settings(conn)
        month = now()[:7]
        spent, reserved, left = spending.amounts(conn, month)
        limits = (
            {key: spending.dollars(config[key]) for key in spending.FIELDS}
            if left is not None
            else None
        )
        return {
            "connected": connected(conn),
            "mock": treg.mocked(trick.env),
            "balance": spending.dollars(config["balance"])
            if config["balance"] is not None
            else None,
            "balance_at": config["balance_at"],
            "month": month,
            "spent": spending.dollars(spent),
            "reserved": spending.dollars(reserved),
            "left": spending.dollars(max(0, left)) if left is not None else None,
            "limits": limits,
            "problem": config["problem"],
            "cost_warning": config["cost_warning"],
        }


@trick.handler("treg_connected")
def treg_connected() -> Result:
    token = trick.payload("token").strip()
    balance = treg.verify(trick, token)
    with trick.db() as conn:
        balance = available_credit(conn, balance)
        stamp = now()
        conn.execute(
            """UPDATE treg_settings SET balance=?,connected_at=?,balance_at=?,
                        checked_at=?,problem=NULL,cost_warning=NULL""",
            (balance, stamp, stamp, stamp),
        )
        treg.store_secret(trick, token)
    return {"balance": spending.dollars(balance)}


@trick.handler("treg_limits_set")
def treg_limits_set() -> Result:
    limits = spending.read_limits(trick)
    with trick.db() as conn:
        conn.execute(
            """UPDATE treg_settings SET monthly_budget=?,max_per_run=?,
                     max_per_check=?,max_per_lookup=?""",
            limits,
        )
    return None


@trick.handler("treg_disconnected")
def treg_disconnected() -> Result:
    with trick.db() as conn:
        if not connected(conn):
            raise Fail("treg is not connected.")
        treg.secret(trick).unlink(missing_ok=True)
        conn.execute("""UPDATE treg_settings SET connected_at=NULL, balance=NULL, balance_at=NULL,
                        checked_at=NULL,problem=NULL""")
        paused = conn.execute(
            """UPDATE runs SET state='paused',paused_reason='token',activity=?
            WHERE state IN ('running','paused') AND max_cost>0 AND EXISTS (
                SELECT 1 FROM work WHERE run_id=runs.id AND step<>'pana' AND state='pending')""",
            (now(),),
        ).rowcount
        # A run still awaiting only research must not silently re-enable charges after reconnect.
        conn.execute("""UPDATE runs SET request=json_set(request,'$.unpaid',1)
            WHERE state='running' AND max_cost>0""")
        return {"paused": paused}


def actor() -> str:
    return trick.caller.actor


def reviewed_person(
    conn: DB, row_id: int, error: str, *, already: str = "", deletion: Deletion | None = None
) -> sqlite3.Row:
    row: sqlite3.Row | None = conn.execute(
        """SELECT r.*,t.kind FROM lead_rows r JOIN lead_tables t ON t.id=r.table_id
           WHERE r.id=?""",
        (row_id,),
    ).fetchone()
    if not row:
        raise Fail("That row no longer exists.")
    if row["kind"] != "people":
        raise Fail(error)
    if row["approval"] != already:
        parent = table(conn, row["table_id"])
        cells = page_cells(conn, [row_id])[row_id]
        person = people_status(conn, [row_id])[row_id]
        revision = row_revision(parent, row_id, cells, person)
        if deletion:
            revision = deletion_review(conn, deletion, revision)["revision"]
        if trick.payload("revision") != revision:
            raise Fail("This person changed. Review the row and try again.")
    return row


def decide(
    conn: DB, row_id: int, action: str, stamp: str | None = None, *, changed: str | None = None
) -> None:
    direct = action in ("approved", "rejected")
    by, stamp = actor(), stamp or now()
    conn.execute(
        "UPDATE lead_rows SET approval=?,decided_by=?,decided_at=? WHERE id=?",
        (
            action if direct else "pending",
            by if direct else None,
            stamp if direct else None,
            row_id,
        ),
    )
    conn.execute(
        "INSERT INTO decisions(row_id,action,actor,at,changed) VALUES(?,?,?,?,?)",
        (row_id, action, by, stamp, changed),
    )


@trick.handler("person_rejected")
def person_rejected() -> Result:
    row_id = trick.payload("row_id", int)
    with work_db(query=False) as conn:
        if (
            reviewed_person(conn, row_id, "Only people can be rejected.", already="rejected")[
                "approval"
            ]
            != "rejected"
        ):
            decide(conn, row_id, "rejected")
    return None


@trick.handler("decision_undone")
def decision_undone() -> Result:
    row_id = trick.payload("row_id", int)
    with work_db(query=False) as conn:
        if reviewed_person(conn, row_id, "Only people have decisions.")["approval"] == "pending":
            raise Fail("This person is already Pending.")
        decide(conn, row_id, "undone")
    return None


@trick.handler("list_do_not_contact")
def list_do_not_contact() -> Result:
    search = fold(trick.param("search", default="").strip())
    cursor = trick.param("before", default="")
    try:
        before = int(cursor) if cursor else MAX_ROW_ID
        if not 1 <= before <= MAX_ROW_ID:
            raise ValueError
    except ValueError:
        raise Fail("Use a valid cursor for the next page.") from None
    with trick.db() as conn:
        conn.create_function("fold", 1, fold)
        rows = conn.execute(
            """SELECT * FROM (
                SELECT id,kind,CASE WHEN kind='hash' THEN 'Deleted person' ELSE value END AS entry,
                       reason,added_by,added_at FROM do_not_contact WHERE id<?
            ) WHERE instr(fold(entry),?) OR instr(fold(reason),?)
              ORDER BY id DESC LIMIT ?""",
            (before, search, search, PAGE_SIZE + 1),
        ).fetchall()
        items = [dict(row) for row in rows[:PAGE_SIZE]]
        for item in items:
            item["value"] = item.pop("entry")
        return {"items": items, **({"next": items[-1]["id"]} if len(rows) > PAGE_SIZE else {})}


def contact_entry(raw: object) -> tuple[str, str]:
    if not isinstance(raw, str):
        raise Fail("Use an email or domain.")
    value = raw.strip().lower()
    if "@" in value:
        validate_email(value)
        return "email", value
    return "domain", normalize_domain(value)


def screen_queue(conn: DB, contacts: ContactList, item: sqlite3.Row) -> bool:
    """Rescreen an unfinished email queue without retrying checks already purchased."""
    data = json.loads(item["data"])
    if "found" in data:
        if not screen_candidates(conn, item, [data["found"]], contacts):
            return True
        # Previous candidates have already failed. Clear any newly excluded evidence.
        data["candidates"] = [c for c in data["candidates"] if not contacts.matches(c["email"])]
        conn.execute("UPDATE work SET data=? WHERE id=?", (json.dumps(data), item["id"]))
        return False
    previous = data.get("candidates", [])
    if not previous:
        return False
    allowed = screen_candidates(conn, item, previous, contacts)
    if not allowed:
        return True
    if allowed == previous:
        return False
    # Keep the original positions in the billing key even when a preceding entry disappears.
    keep = [i for i, candidate in enumerate(previous) if candidate in allowed]
    positions = data.get("positions", list(range(len(previous))))
    data["positions"] = [positions[i] for i in keep]
    data["candidates"] = allowed
    if "unclear" in data:
        if data["unclear"] in keep:
            data["unclear"] = keep.index(data["unclear"])
        else:
            del data["unclear"], data["unclear_provider"]
    if item["step"] == "check":
        index = sum(i < data.get("index", 0) for i in keep)
        if index == len(allowed):
            # Only earlier answers remain. Never buy a second answer for one of them.
            status = "risky" if "unclear" in data else "not_found"
            chosen = allowed[data["unclear"]] if "unclear" in data else None
            store_email(
                conn, item, allowed, status, chosen, provider=data.get("unclear_provider", "")
            )
            conn.execute(
                "UPDATE work SET state='done',data='{}',result=? WHERE id=?", (status, item["id"])
            )
            return True
        data["index"] = index
    conn.execute("UPDATE work SET data=? WHERE id=?", (json.dumps(data), item["id"]))
    return False


def skip_blocked(conn: DB, contacts: ContactList, run_id: int | None = None) -> None:
    """Withdraw queued inputs, including the original domain frozen for a paid lookup."""
    if not contacts.entries:
        return
    pending = conn.execute(
        """SELECT w.id,w.row_id,coalesce(json_extract(w.data,'$.lookup.domain'),'')
           FROM work w JOIN runs r ON r.id=w.run_id
           WHERE r.kind IN ('work_email','find_people','message_draft')
           AND w.state IN ('pending','claimed')
           AND w.row_id IS NOT NULL AND (? IS NULL OR r.id=?)""",
        (run_id, run_id),
    ).fetchall()
    blocked = contacts.blocked_rows(conn, (row[1] for row in pending))
    excluded = [work for work, row, domain in pending if row in blocked or contacts.domains(domain)]
    affected = conn.execute(
        """UPDATE work SET state='skipped',data='{}',claimed_at=NULL,result='blocked'
           WHERE id IN (SELECT value FROM json_each(?)) RETURNING run_id""",
        (json.dumps(excluded),),
    ).fetchall()
    changed = {row[0] for row in affected}
    queued = conn.execute(
        """SELECT w.* FROM work w JOIN runs r ON r.id=w.run_id
           WHERE r.kind='work_email' AND w.state='pending' AND w.step<>'pana'
           AND w.row_id IS NOT NULL AND (? IS NULL OR r.id=?)""",
        (run_id, run_id),
    ).fetchall()
    for item in queued:
        if screen_queue(conn, contacts, item):
            changed.add(item["run_id"])
    for affected_id in changed:
        recount(conn, affected_id)


def screen_changed_inputs(conn: DB, table_id: int, *, address: bool = False) -> None:
    # Changes to a company can also change the Company cell on its linked people.
    if (
        address
        or conn.execute(
            """SELECT 1 FROM columns c JOIN lead_tables t ON t.id=c.table_id
        WHERE c.type='formula' AND (t.id=? OR t.company_table_id=?) LIMIT 1""",
            (table_id, table_id),
        ).fetchone()
    ):
        reset_blocked(conn, ContactList(conn, trick.data_dir))


def reset_blocked(conn: DB, contacts: ContactList) -> int:
    if not contacts.entries:
        return 0
    skip_blocked(conn, contacts)
    ids = [r[0] for r in conn.execute("SELECT id FROM lead_rows WHERE approval='approved'")]
    blocked = contacts.blocked_rows(conn, ids)
    for row_id in blocked:
        decide(conn, row_id, "reset_by_do_not_contact")
    return len(trick.caller.visible_rows(conn, blocked))


MAX_ENTRIES = 1000


@trick.handler("do_not_contact_added")
def do_not_contact_added() -> Result:
    message = "Add at least one email or domain."
    entries = decode(trick.payload("entries"), message)
    reason = trick.payload("reason").strip()
    if not isinstance(entries, list) or not entries:
        raise Fail(message)
    if len(entries) > MAX_ENTRIES:
        raise Fail("Add up to 1,000 entries at a time.")
    if len(reason) > MAX_REASON:
        raise Fail("Use 200 characters or fewer for the reason.")
    invalid = []
    valid = []
    for raw in entries:
        try:
            valid.append(contact_entry(raw))
        except Fail:
            invalid.append(raw)
    if not valid:
        raise Fail("None of those is an email or a domain.")
    by, stamp = actor(), now()
    with trick.db() as conn:
        contacts = ContactList(conn, trick.data_dir)
        added = conn.executemany(
            """INSERT INTO do_not_contact(kind,value,reason,added_by,added_at)
               VALUES(?,?,?,?,?) ON CONFLICT(kind,value) DO NOTHING""",
            (
                (kind, value, reason, by, stamp)
                for kind, value in valid
                if kind != "email" or not contacts.deleted(value)
            ),
        ).rowcount
        unapproved = reset_blocked(conn, ContactList(conn, trick.data_dir)) if added else 0
        return {
            "added": added,
            "already_listed": len(valid) - added,
            "invalid": invalid,
            "unapproved": unapproved,
        }


@trick.handler("do_not_contact_removed")
def do_not_contact_removed() -> Result:
    with trick.db() as conn:
        if not conn.execute(
            "DELETE FROM do_not_contact WHERE id=?", (trick.payload("id", int),)
        ).rowcount:
            raise Fail("That entry is no longer on the list.")
        prune_expired_blocks(conn, trick.data_dir)
    return None


def forget_people(conn: DB, ids: list[int], work: list[tuple[int, str]] | None = None) -> int:
    selected = json.dumps(ids)
    # Send no further work, even when a stopped queue is resumed. A late receipt can
    # still settle against its work id without recovering any personal information.
    if work is None:
        work = pending_for_deletion(conn, ids)
    affected = conn.execute(
        """UPDATE work SET state='skipped',data='{}',result='deleted',claimed_at=NULL
           WHERE id IN (SELECT value FROM json_each(?)) RETURNING run_id""",
        (json.dumps([i for i, _ in work]),),
    ).fetchall()
    removed = conn.execute(
        "DELETE FROM lead_rows WHERE id IN (SELECT value FROM json_each(?))", (selected,)
    ).rowcount
    for run_id in {work[0] for work in affected}:
        recount(conn, run_id)
    return removed


@trick.handler("person_deleted")
def person_deleted() -> Result:
    row_id = trick.payload("row_id", int)
    with work_db(query=False) as conn:
        scope = deletion_scope(conn, row_id, trick.data_dir)
        reviewed_person(
            conn,
            row_id,
            "Only people can be deleted this way. Remove a company with Remove rows.",
            deletion=scope,
        )
        removed = len(trick.caller.visible_rows(conn, set(scope.rows)))
        forget_people(conn, scope.rows, scope.work)
        if scope.blocked:
            remember_deletion(conn, trick.data_dir, scope, actor(), now())
            reset_blocked(conn, ContactList(conn, trick.data_dir))
        return {"removed": removed, "blocked": scope.blocked}


ONLY_PEOPLE = "Only people can be approved."
WARNING = {
    "risky": (
        "This email is Risky: the check was unclear or the server accepts any address. "
        "Confirm the warning to approve."
    ),
    "probable": "This email is Probable: nobody has checked it. Confirm the warning to approve.",
}


def approval_email(conn: DB, table_id: int) -> str:
    return next((str(c["id"]) for c in columns(conn, table_id) if c["type"] == "work_email"), "")


def drafting(conn: DB, ids: list[int]) -> set[int]:
    return {
        row[0]
        for row in conn.execute(
            """SELECT f.row_id FROM in_flight f JOIN columns c ON c.id=f.column_id
        WHERE c.type='message_draft' AND f.row_id IN (SELECT value FROM json_each(?))""",
            (json.dumps(ids),),
        )
    }


@trick.handler("person_approved")
def person_approved() -> Result:
    row_id = trick.payload("row_id", int)
    accept = trick.payload("accept_risk", bool)
    with work_db(query=False) as conn:
        person = reviewed_person(conn, row_id, ONLY_PEOPLE, already="approved")
        if person["approval"] == "approved":
            return None
        if ContactList(conn, trick.data_dir).blocked_rows(conn, [row_id]):
            raise Fail("This person is on Do not contact.")
        if drafting(conn, [row_id]):
            raise Fail("Wait for the message to finish before approving.")
        col = approval_email(conn, person["table_id"])
        email = page_cells(conn, [row_id])[row_id].get(col, EMPTY_CELL)
        status = email["email_status"]
        if not email["value"] or status not in {"verified", "risky", "probable"}:
            raise Fail("Find a work email before approving this person.")
        if status in WARNING and not accept:
            raise Fail(WARNING[status])
        decide(conn, row_id, "approved")
    return None


@trick.handler("people_approved")
def people_approved() -> Result:
    table_id = trick.payload("table_id", int)
    ids, reviewed = row_selection(
        "Approve up to 500 people at a time.", "Choose at least one person."
    )
    with work_db(query=False) as conn:
        parent = table(conn, table_id)
        if parent["kind"] != "people":
            raise Fail(ONLY_PEOPLE)
        present = [
            r[0]
            for r in conn.execute(
                """SELECT id FROM lead_rows WHERE table_id=?
                   AND id IN (SELECT value FROM json_each(?))""",
                (table_id, json.dumps(ids)),
            )
        ]
        # Preserve the original owner's id-only shortcut only for pre-message workflows.
        if not reviewed and (
            actor() != "owner" or any(c["type"] == "message_draft" for c in columns(conn, table_id))
        ):
            raise Fail("The selection changed. Review the rows and try again.")
        writing = drafting(conn, present)
        people = people_status(conn, present)
        cells = page_cells(conn, present)
        col = approval_email(conn, table_id)
        if reviewed:
            for target in reviewed:
                i = target["id"]
                if i not in people or target.get("revision") != row_revision(
                    parent, i, cells[i], people[i]
                ):
                    raise Fail("The selection changed. Review the rows and try again.")
        approved = 0
        left_out: Counter[str] = Counter()
        for i in dict.fromkeys(ids):
            person = people.get(i)
            if not person:
                left_out["No longer exists"] += 1
            elif person["blocked"]:
                left_out["Do not contact"] += 1
            elif person["approval"] == "approved":
                left_out["Already approved"] += 1
            elif i in writing:
                left_out["Message in progress"] += 1
            elif (
                cells[i].get(col, EMPTY_CELL)["email_status"] != "verified"
                or not cells[i][col]["value"]
            ):
                left_out["Email is not Verified"] += 1
            else:
                decide(conn, i, "approved")
                approved += 1
        return {"approved": approved, "left_out": counts(left_out)}


@trick.handler("export_table")
def export_table() -> Result:
    table_id = trick.param("table_id", int)
    with work_db(query=True) as conn:
        return export_page(
            conn,
            table(conn, table_id),
            columns(conn, table_id),
            ContactList(conn, trick.data_dir),
            scope=trick.param("scope"),
            start=trick.param("offset", default="0"),
        )


@trick.handler("formula_preview")
def formula_preview() -> Result:
    table_id = trick.param("table_id", int)
    with trick.db() as conn:
        table(conn, table_id)
        return {
            "items": formulas.preview(
                conn, table_id, columns(conn, table_id), trick.param("formula")
            )
        }


@trick.handler("list_access")
def list_access() -> Result:
    with trick.db() as conn:
        return access.inventory(conn)


@trick.handler("access_granted")
def access_granted() -> Result:
    table_id = trick.payload("table_id", int)
    email = trick.payload("email").strip().casefold()
    role = trick.payload("role")
    with trick.db() as conn:
        table(conn, table_id)
        access.grant(conn, table_id, email, role, by=actor(), stamp=now())
        if role == "viewer":
            access.stop_work(conn, table_id, email, now())
        seen = conn.execute("SELECT 1 FROM teammates WHERE email=?", (email,)).fetchone()
        return {"seen": bool(seen)}


@trick.handler("access_removed")
def access_removed() -> Result:
    table_id = trick.payload("table_id", int)
    email = trick.payload("email").strip().casefold()
    with trick.db() as conn:
        table(conn, table_id)
        if not conn.execute(
            "DELETE FROM access WHERE table_id=? AND email=?", (table_id, email)
        ).rowcount:
            raise Fail("That person has no access to this table.")
        return {"stopped": access.stop_work(conn, table_id, email, now())}


@trick.handler("run_reported")
def run_reported() -> Result:
    run_id = trick.payload("run_id", int)
    with trick.db() as conn:
        run = get_run(conn, run_id)
        if run["state"] != "finished":
            raise Fail("That run has not finished.")
        if run["reported"]:
            raise Fail("That run was already reported.")
        conn.execute("UPDATE runs SET reported=1 WHERE id=?", (run_id,))
        starter = run["started_by"]
        # A removed teammate must receive neither the notice nor table details.
        if (
            starter == "owner"
            or not conn.execute(
                "SELECT 1 FROM access WHERE table_id=? AND email=?", (run["table_id"], starter)
            ).fetchone()
        ):
            return None
        return {"notify_targets": [starter]}


# pana:handlers (npm run trick:add inserts new handlers above this line)


if __name__ == "__main__":
    trick.run()
