"""Research tables shared by Pana chat and the Leads screen."""

import csv
import hashlib
import io
import json
import re
import sqlite3
import unicodedata
from collections import Counter
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from http import HTTPStatus
from http.client import HTTPConnection, HTTPException
from ipaddress import IPv4Address
from typing import Any
from urllib.parse import urlsplit

from pana_trick import Fail, Result, Trick
from research import (
    MAX_VALUE,
    RESEARCH_TYPES,
    check_answer,
    finite,
    research_settings,
    string_field,
)
from work import (
    claim_rows,
    claimed_cell,
    expire_claims,
    protect_manual_answer,
    requeue_stopped,
    review_revision,
    supersede_stopped,
)

PAGE_SIZE = 100
ACCENTS = re.compile("[\u0300-\u036f]")
MAX_ROW_ID = 2**63 - 1
MAX_DOMAIN_LENGTH = 253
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
]


Handler = Callable[[], Result]


class Leads(Trick):
    """Gate every entry point before reading its parameters or opening the database."""

    def handler(self, name: str) -> Callable[[Handler], Handler]:
        register = super().handler(name)
        if name == "overview":
            return register

        def owner_only(fn: Handler) -> Handler:
            def checked() -> Result:
                if self.env.get("TRICK_CALLER_ROLE") != "owner":
                    raise Fail("Only the owner can use Pana Leads for now.")
                return fn()

            return register(checked)

        return owner_only


trick = Leads(MIGRATIONS)


@trick.handler("overview")
def overview() -> Result:
    with trick.db() as conn:
        return dict(
            conn.execute("""SELECT (SELECT count(*) FROM lead_rows) AS count,
                           (SELECT count(*) FROM lead_tables) AS tables""").fetchone()
        )


@trick.handler("list_tables")
def list_tables() -> Result:
    with work_db(query=True) as conn:
        rows = conn.execute("""
            SELECT t.id,t.name,t.kind,t.created_at,
                (SELECT count(*) FROM lead_rows WHERE table_id=t.id) AS rows,
                (SELECT count(*) FROM columns WHERE table_id=t.id AND draft=0) AS columns,
                (SELECT json_object('id',id,'kind',kind,'state',state,'done',done,
                    'total',total,'at',activity)
                 FROM runs WHERE table_id=t.id
                 ORDER BY (state='running') DESC,activity DESC,id DESC LIMIT 1) AS last_run
            FROM lead_tables t ORDER BY t.id DESC""")
        return {
            "items": [{**row, "last_run": json.loads(row["last_run"] or "null")} for row in rows]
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
        """SELECT t.*,(SELECT count(*) FROM lead_rows WHERE table_id=t.id) AS rows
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
        table_id = new_id(
            conn.execute("INSERT INTO lead_tables(name,kind) VALUES (?,?)", (name, kind))
        )
        names = ["Name", "Domain"] if kind == "companies" else ["Name"]
        conn.executemany(
            """INSERT INTO columns(table_id,position,name,type,builtin)
            VALUES(?,?,?,'text',?)""",
            [(table_id, pos, label, label.lower()) for pos, label in enumerate(names, 1)],
        )
        return {"id": table_id}


@trick.handler("get_table")
def get_table() -> Result:
    table_id = trick.param("id", int)
    with trick.db() as conn:
        return {
            "table": dict(table(conn, table_id)),
            "columns": [describe_column(col) for col in columns(conn, table_id)],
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
        if not conn.execute(
            "DELETE FROM lead_tables WHERE id=?", (trick.payload("id", int),)
        ).rowcount:
            raise Fail("That table no longer exists.")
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
    if any(c["id"] != editing and c["name"].casefold() == name.casefold() for c in existing):
        raise Fail("This table already has a column with that name.")
    if editing is None and len(existing) >= MAX_COLUMNS:
        raise Fail("A table can have up to 50 columns.")
    if not isinstance(settings, dict):
        raise Fail("That column type is not available.")
    if kind in RESEARCH_TYPES:
        settings = research_settings(kind, settings, table(conn, table_id)["kind"])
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
        return {"id": col_id, "draft": trick.payload("type") in RESEARCH_TYPES}


DUPLICATE = "That domain is already in this table."
MAX_SELECTION = 500


HOST_LABEL = re.compile("[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?")


def normalize_domain(raw: str) -> str:
    domain = raw.strip().lower().removesuffix(".").removeprefix("www.")
    labels = domain.split(".")
    if (
        len(domain) > MAX_DOMAIN_LENGTH
        or "." not in domain
        or labels[-1].isdigit()
        or any(not HOST_LABEL.fullmatch(label) for label in labels)
    ):
        raise Fail("Enter a domain like example.com.")
    return domain


def is_url(text: str) -> bool:
    try:
        url = urlsplit(text)
        if not url.hostname:
            return False
        # urlsplit validates bracketed IPv6 but accepts malformed DNS names.
        if ":" not in url.hostname:
            host = url.hostname.removesuffix(".").encode("idna").decode("ascii").lower()
            if host.split(".")[-1].isdigit():
                IPv4Address(host)
            if len(host) > MAX_DOMAIN_LENGTH or not all(
                HOST_LABEL.fullmatch(part) for part in host.split(".")
            ):
                return False
        return (
            url.scheme in {"http", "https"}
            and url.username is None
            and url.password is None
            and (url.port is None or url.port > 0)
            and not re.search(r"[\s\\\x00-\x1f]", text)
        )
    except ValueError:
        return False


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
    if kind == "email":
        local, _, host = value.partition("@")
        if (
            not re.fullmatch(r"[^@\s,;<>]+", local)
            or local.startswith(".")
            or local.endswith(".")
            or ".." in local
            or "." not in host
            or not all(HOST_LABEL.fullmatch(part.lower()) for part in host.split("."))
        ):
            raise Fail("Enter an email like name@example.com.")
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
        return normalize_domain(value)
    if value and col["type"] in RESEARCH_TYPES:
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
        row_id = insert_row(conn, table_id, domain, values)
        finish_full_searches(conn, table_id)
        return {"id": row_id}


def row_table(conn: DB, row_id: int) -> int:
    row = conn.execute("SELECT table_id FROM lead_rows WHERE id=?", (row_id,)).fetchone()
    if not row:
        raise Fail("That row no longer exists.")
    return int(row["table_id"])


CONDITIONS = {"is", "is_not", "is_empty", "is_not_empty", "greater_than", "less_than"}
FILTERS = CONDITIONS | {"contains", "state_is"}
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
    return bool(col["type"] == "number" or json.loads(col["settings"]).get("answer") == "number")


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


def visible_rows(conn: DB, table_id: int, cols: dict[int, sqlite3.Row]) -> int:
    # Keep only ids between filters. The cell index serves one lookup per remaining row.
    search = fold(trick.param("search", default="").strip())
    filters = decode(trick.param("filters", default="[]") or "[]", FILTER_ERROR)
    if not isinstance(filters, list) or len(filters) > MAX_FILTERS:
        raise Fail(FILTER_ERROR)
    conn.create_function("fold", 1, fold)
    conn.create_function("matches", 4, matches)
    conn.execute("CREATE TEMP TABLE matching(id INTEGER PRIMARY KEY)")
    conn.execute(
        """INSERT INTO matching SELECT r.id FROM lead_rows r WHERE table_id=?
        AND (?='' OR EXISTS(SELECT 1 FROM cells c WHERE c.row_id=r.id AND instr(fold(value),?)))""",
        (table_id, search, search),
    )
    for item in filters:
        if not valid_condition(item, FILTERS) or item["column_id"] not in cols:
            raise Fail(FILTER_ERROR)
        col_id = item["column_id"]
        want = text_value(item.get("value"))
        if item["op"] == "state_is":
            conn.execute(
                """DELETE FROM matching WHERE coalesce(
                (SELECT state FROM in_flight WHERE row_id=matching.id AND column_id=?),
                (SELECT state FROM cells WHERE row_id=matching.id AND column_id=?),'empty')<>?""",
                (col_id, col_id, want),
            )
        else:
            conn.execute(
                """DELETE FROM matching WHERE NOT matches((SELECT value FROM cells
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
        numeric = numeric_column(col)
        conn.create_function("as_number", 1, lambda s: float(s) if finite(s) else None)
        rows = conn.execute(
            """SELECT id FROM (
            SELECT m.id,CASE WHEN c.value IS NULL OR c.value='' THEN NULL
                WHEN ? THEN as_number(c.value) ELSE fold(c.value) END AS sort_key
            FROM matching m LEFT JOIN cells c ON c.row_id=m.id AND c.column_id=?)
            ORDER BY sort_key IS NULL,CASE WHEN ?='desc' THEN sort_key END DESC,
            sort_key ASC, id ASC LIMIT ? OFFSET ?""",
            (numeric, col["id"], direction, limit, offset),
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
        result[data.pop("row_id")][str(data.pop("column_id"))] = data
    for work in conn.execute(
        "SELECT * FROM in_flight WHERE row_id IN (SELECT value FROM json_each(?))",
        (json.dumps(ids),),
    ):
        result[work["row_id"]][str(work["column_id"])] = {**EMPTY_CELL, "state": work["state"]}
    return result


def row_revision(parent: sqlite3.Row, row_id: int, cells: dict[str, Record]) -> str:
    """Keep the exact row a person reviewed without posting its values back to the host."""
    content = [parent["id"], parent["name"], row_id, cells]
    return hashlib.sha256(
        json.dumps(content, sort_keys=True, ensure_ascii=False).encode()
    ).hexdigest()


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
        count = visible_rows(conn, table_id, cols)
        if anchor is not None:
            # Locate the containing page using ids only. Never load the other pages' cells.
            ordered = page_ids(conn, cols, 0, MAX_ROWS)
            if anchor in ordered:
                offset = ordered.index(anchor) // PAGE_SIZE * PAGE_SIZE
            ids = ordered[offset : offset + PAGE_SIZE]
        else:
            ids = page_ids(conn, cols, offset)
        cells = page_cells(conn, ids)
        reply: Record = {
            "total": parent["rows"],
            "matching": count,
            "items": [
                {"id": i, "cells": cells[i], "revision": row_revision(parent, i, cells[i])}
                for i in ids
            ],
        }
        if anchor is not None:
            reply["offset"] = offset
        if offset + PAGE_SIZE < count:
            reply["next"] = offset + PAGE_SIZE
        return reply


EMPTY_CELL = {"value": "", "state": "empty", "source": "", "note": "", "by_hand": False, "date": ""}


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
        revision = row_revision(table(conn, table_id), row_id, cells)
        return {"row": {"id": row_id, "table_id": table_id, "cells": detail, "revision": revision}}


@trick.handler("cell_edited")
def cell_edited() -> Result:
    row_id = trick.payload("row_id", int)
    with work_db(query=False) as conn:
        col = column(conn, trick.payload("column_id", int), row_table(conn, row_id))
        if conn.execute(
            "SELECT 1 FROM in_flight WHERE row_id=? AND column_id=?", (row_id, col["id"])
        ).fetchone():
            raise Fail("Wait for the run to finish this cell, or stop the run.")
        raw = trick.payload("value").strip()
        if col["builtin"] == "name" and not raw:
            raise Fail("Name cannot be empty.")
        value = checked_value(col, raw)
        if col["builtin"] == "domain":
            try:
                conn.execute("UPDATE lead_rows SET domain=? WHERE id=?", (value, row_id))
            except sqlite3.IntegrityError:
                raise Fail(DUPLICATE) from None
        conn.execute("DELETE FROM cells WHERE row_id=? AND column_id=?", (row_id, col["id"]))
        if value:
            conn.execute(
                "INSERT INTO cells(row_id,column_id,value,by_hand) VALUES(?,?,?,?)",
                (row_id, col["id"], value, col["type"] not in DATA_TYPES),
            )
            if col["type"] in RESEARCH_TYPES:
                for run_id in protect_manual_answer(conn, row_id, col["id"]):
                    recount(conn, run_id)
    return None


def selected_ids(ids: object, limit_message: str) -> list[int]:
    message = "Choose at least one row."
    if (
        not isinstance(ids, list)
        or not ids
        or any(type(i) is not int or i < 1 or i > MAX_ROW_ID for i in ids)
    ):
        raise Fail(message)
    if len(ids) > MAX_SELECTION:
        raise Fail(limit_message)
    return ids


@trick.handler("rows_removed")
def rows_removed() -> Result:
    table_id = trick.payload("table_id", int)
    selection = decode(trick.payload("row_ids"), "Choose at least one row.")
    reviewed = (
        selection
        if isinstance(selection, list) and all(isinstance(r, dict) for r in selection)
        else None
    )
    ids = selected_ids(
        [r.get("id") for r in reviewed] if reviewed else selection,
        "Remove up to 500 rows at a time.",
    )
    with work_db(query=False) as conn:
        parent = table(conn, table_id)
        if reviewed:
            cells = page_cells(conn, ids)
            for r in reviewed:
                if r.get("revision") != row_revision(parent, r["id"], cells[r["id"]]):
                    raise Fail("The selection changed. Review the rows and try again.")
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
            "UPDATE columns SET name=?,settings=?,only_run_if=? WHERE id=?", (*values, col["id"])
        )
    return None


@trick.handler("column_saved")
def column_saved() -> Result:
    with trick.db() as conn:
        col = column(conn, trick.payload("id", int))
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
            raise Fail("Name and Domain cannot be removed.")
        if conn.execute(
            "SELECT 1 FROM runs WHERE column_id=? AND state='running'", (col["id"],)
        ).fetchone():
            raise Fail("Stop this column's run before removing it.")
        if any(
            c["only_run_if"] and json.loads(c["only_run_if"])["column_id"] == col["id"]
            for c in columns(conn, col["table_id"])
        ):
            raise Fail("Another column's Only run if uses this column. Change that first.")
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
            "DELETE FROM imports WHERE created_by='owner' AND created_at<?",
            (ago(timedelta(days=1)),),
        )
        return {
            "import_id": new_id(
                conn.execute(
                    "INSERT INTO imports(table_id,created_at) VALUES (?,?)", (table_id, now())
                )
            )
        }


def import_table(conn: DB, upload: int) -> int:
    row = conn.execute(
        "SELECT table_id FROM imports WHERE id=? AND created_by='owner'", (upload,)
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


def suggest(header: str, cols: dict[str, sqlite3.Row]) -> Record:
    col = cols.get(header.casefold())
    if col and col["type"] in DATA_TYPES:
        return {"column_id": col["id"]}
    if col or not header:
        return {"skip": True}
    return {"new": {"name": header, "type": "text"}}


@trick.handler("import_preview")
def import_preview() -> Result:
    upload = trick.param("import_id", int)
    with trick.db() as conn:
        table_id = import_table(conn, upload)
        data = read_file(conn, upload, 5)
        cols = {c["name"].casefold(): c for c in columns(conn, table_id)}
        return {
            "headers": data.headers,
            "sample": [row + [""] * (len(data.headers) - len(row)) for row in data.rows],
            "rows": data.count,
            "separator": data.separator,
            "suggested": [suggest(h, cols) for h in data.headers],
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
    dropped: int = 0

    def add(self, conn: DB, fields: list[str]) -> str:
        if not any(v.strip() for v in fields):
            return "Empty row"
        key = (
            fields[self.dedupe].strip().casefold()
            if self.dedupe is not None and self.dedupe < len(fields)
            else ""
        )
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
COST_CHANGED = "The cost changed. Check the confirmation again."
FINISHED = "That run already finished."
MISSING_RUN = "That run no longer exists."
WAKE = (
    "Pana Leads has research waiting. Call the pending_work query of "
    "com.juanelojga.leads and work through it."
)


def notify_owner(message: str) -> None:
    trick_id = trick.env.get("TRICK_ID")
    if not trick_id:
        return  # Local tests and the development SDK have no host.
    port = int(trick.env.get("WEBHOOK_PORT", "8443"))
    client = HTTPConnection("localhost", port, timeout=2)
    try:
        client.request(
            "POST",
            f"/tricks/{trick_id}/_api/notify",
            body=json.dumps({"msg": message, "spawn_session": True}),
            headers={"Content-Type": "application/json"},
        )
        if client.getresponse().status != HTTPStatus.NO_CONTENT:
            raise OSError("Wake-up not delivered")
    finally:
        client.close()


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


def ensure_idle(conn: DB, table_id: int, exclude: int = 0) -> None:
    if conn.execute(
        "SELECT 1 FROM runs WHERE table_id=? AND state='running' AND id<>?", (table_id, exclude)
    ).fetchone():
        raise Fail(BUSY)


def start_run(
    conn: DB, table_id: int, column_id: int | None, scope: str, *, request: Record, total: int
) -> int:
    ensure_idle(conn, table_id)
    stamp = now()
    return new_id(
        conn.execute(
            """INSERT INTO runs(table_id,column_id,kind,scope,request,total,created_at,activity)
       VALUES(?,?,?,?,?,?,?,?)""",
            (
                table_id,
                column_id,
                "column" if column_id else "company_search",
                scope,
                json.dumps(request),
                total,
                stamp,
                stamp,
            ),
        )
    )


@trick.handler("company_search_started")
def company_search_started() -> Result:
    table_id = trick.payload("table_id", int)
    description = trick.payload("description").strip()
    maximum = trick.payload("max_rows", int)
    if not description:
        raise Fail("Describe the companies to find.")
    if len(description) > MAX_DESCRIPTION:
        raise Fail("Use 1,000 characters or fewer for the description.")
    if not 1 <= maximum <= MAX_RUN:
        raise Fail("Ask for 1 to 100 companies per run.")
    if trick.payload("try_treg", bool):
        raise Fail("Connect treg before using it to fill gaps.")
    if trick.payload("expected_cost", float) != 0:
        raise Fail(COST_CHANGED)
    with work_db(query=False) as conn:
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
            request={"description": description, "max_rows": maximum},
            total=maximum,
        )
        conn.execute("INSERT INTO work(run_id,work_key) VALUES(?,?)", (run_id, f"search:{run_id}"))
    wake(run_id)
    return {"run_id": run_id}


@trick.handler("pending_work")
def pending_work() -> Result:
    with work_db(query=True) as conn:
        runs = conn.execute("""SELECT r.id AS run_id,r.table_id,t.name AS table_name,r.kind,
            coalesce(json_extract(r.request,'$.column.name'),'') AS column_name,
            r.total-r.done-r.failed AS 'left'
            FROM runs r JOIN lead_tables t ON t.id=r.table_id
            WHERE r.started_by='owner' AND r.state='running' AND r.total>r.done+r.failed
            ORDER BY r.id""")
        return {"items": [dict(r) for r in runs]}


def get_run(conn: DB, run_id: int) -> sqlite3.Row:
    run: sqlite3.Row | None = conn.execute("SELECT * FROM runs WHERE id=?", (run_id,)).fetchone()
    if not run:
        raise Fail(MISSING_RUN)
    if run["started_by"] != "owner":
        raise Fail("That run belongs to someone else.")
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
    return get_run(conn, run_id)


@contextmanager
def work_db(*, query: bool) -> Iterator[DB]:
    """Project expired leases for reads. Only events persist that same transition."""
    with trick.db() as conn:
        cutoff = ago(CLAIM_TIME)
        expired = conn.execute(
            """SELECT DISTINCT r.id, w.claimed_at FROM runs r JOIN work w ON w.run_id=r.id
            WHERE r.state='running' AND r.kind='column' AND w.state='claimed'
            AND w.row_id IS NOT NULL AND w.claimed_at<=? ORDER BY w.claimed_at""",
            (cutoff,),
        ).fetchall()
        if query and expired:
            conn.execute("SAVEPOINT projected_expiry")
        deadlines: dict[int, str] = {}
        for run_id, claimed in expired:
            # Repeated reads after expiry must return the same date, even without a new event.
            end = datetime.fromisoformat(claimed) + CLAIM_TIME
            stamp = end.isoformat(timespec="milliseconds").replace("+00:00", "Z")
            expire_claims(conn, run_id, claimed, stamp)
            deadlines[run_id] = stamp
        for run_id, stamp in deadlines.items():
            recount(conn, run_id, finished_at=stamp)
        yield conn
        if query and expired:
            conn.execute("ROLLBACK TO projected_expiry")
            conn.execute("RELEASE projected_expiry")


def remaining(run: sqlite3.Row) -> int:
    return 0 if run["state"] == "finished" else int(run["total"] - run["done"] - run["failed"])


def stalled(run: sqlite3.Row) -> bool:
    return run["state"] == "running" and (
        run["activity"] <= ago(CLAIM_TIME) or bool(json.loads(run["request"]).get("wake_failed"))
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
        WHERE run_id=? AND state='pending' RETURNING id""",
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
        if run["state"] == "stopped":
            raise Fail("That run is stopped.")
        if run["kind"] == "company_search":
            return claim_search(conn, run)
        items = claim_rows(conn, run_id, limit, now())
        if items:
            activity(conn, run_id)
        return {
            "kind": "column",
            "column": json.loads(run["request"])["column"],
            "items": items,
            "left": remaining(run),
        }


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


def add_found(conn: DB, table_id: int, builtins: dict[str, int], company: Record) -> None:
    name = string_field(company, "name")
    if not name or len(name) > MAX_NAME_LENGTH:
        raise Fail("Enter a name.")
    domain = normalize_domain(string_field(company, "domain"))
    source = source_link(company)
    insert_row(conn, table_id, domain, {builtins["name"]: name, builtins["domain"]: domain}, source)


def save_companies(conn: DB, run: sqlite3.Row, companies: list[Any], done: bool) -> Record:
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
            add_found(conn, table_id, builtins, company)
            added += 1
        except Fail as exc:
            if exc.message == "Domain: " + DUPLICATE:
                duplicates += 1
            else:
                rejected.append({"domain": string_field(company, "domain"), "error": exc.message})
    finished = done or added >= cap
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


@trick.handler("companies_found")
def companies_found() -> Result:
    companies = json_list("companies")
    if len(companies) > MAX_FOUND:
        raise Fail("Send up to 20 companies at a time.")
    with trick.db() as conn:
        run = get_run(conn, trick.payload("run_id", int))
        if run["kind"] != "company_search":
            raise Fail("That run is not a company search.")
        if run["state"] == "stopped":
            raise Fail("That run is stopped.")
        return save_companies(conn, run, companies, trick.payload("done", bool))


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
        run["request"],
        table(conn, run["table_id"])["name"],
        column(conn, run["column_id"])["name"],
    ]
    return review_revision(conn, waiting, request)


@trick.handler("list_runs")
def list_runs() -> Result:
    table_id = trick.param("table_id", int)
    with work_db(query=True) as conn:
        table(conn, table_id)
        runs = conn.execute(
            """SELECT r.* FROM runs r
             WHERE r.table_id=?
             ORDER BY (r.state='running') DESC,r.activity DESC,r.id DESC LIMIT 20""",
            (table_id,),
        )
        items = []
        for r in runs:
            item = {k: r[k] for k in dict(r) if k not in {"table_id", "activity", "request"}}
            request = json.loads(r["request"])
            original = request.get("column", {})
            item.update(
                column_name=original.get("name", ""),
                description=original.get("question")
                or original.get("ideal_customer")
                or request.get("description", ""),
                stalled=stalled(r),
                left=remaining(r),
            )
            if "start_revision" in request:
                item["start_revision"] = request["start_revision"]
            if original and (item["stalled"] or r["state"] == "stopped"):
                item["resume_revision"] = resume_revision(conn, r)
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
        return {"items": items}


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
    return {"left": resume(trick.payload("id", int))}


def resume(run_id: int, review: Record | None = None) -> int:
    """Both the original id-only event and a reviewed column restart reuse this queue."""
    with work_db(query=False) as conn:
        run = get_run(conn, run_id)
        if run["state"] == "finished":
            raise Fail(FINISHED)
        if run["state"] == "running" and not stalled(run):
            raise Fail("That run is still going.")
        if review is not None:
            if trick.payload("expected_cost", float) != 0:
                raise Fail(COST_CHANGED)
            if (
                run["kind"] != "column"
                or run["column_id"] != trick.payload("column_id", int)
                or run["scope"] != trick.payload("scope")
                or trick.payload("redo", bool)
                or remaining(run) != trick.payload("expected_rows", int)
                or review.get("revision") != resume_revision(conn, run)
            ):
                raise Fail("The run changed. Check its progress before resuming.")
        ensure_idle(conn, run["table_id"], exclude=run_id)
        if run["kind"] == "column":
            if run["state"] == "stopped":
                requeue_stopped(conn, run_id)
            run = recount(conn, run_id)
            if run["state"] == "finished":
                return 0
        conn.execute("UPDATE runs SET state='running' WHERE id=?", (run_id,))
        activity(conn, run_id)
    wake(run_id)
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

    def instructions(self) -> Record:
        col = self.column
        return {
            "id": col["id"],
            "name": col["name"],
            "type": col["type"],
            **json.loads(col["settings"]),
        }


def plan_run(conn: DB, col_id: int, scope: str, row_ids: str, redo: bool) -> RunPlan:
    col = column(conn, col_id)
    if scope not in {"test", "selected", "all"}:
        raise Fail("Choose test, selected or all.")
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
    rule = json.loads(col["only_run_if"] or "{}")
    numeric = bool(rule) and numeric_column(column(conn, rule["column_id"], col["table_id"]))
    plan = RunPlan(col, [], Counter())
    rows = conn.execute(
        """SELECT r.id, c.by_hand, c.state, input.value
        FROM lead_rows r LEFT JOIN cells c ON c.row_id=r.id AND c.column_id=?
        LEFT JOIN cells input ON input.row_id=r.id AND input.column_id=?
        WHERE r.table_id=? ORDER BY r.id""",
        (col_id, rule.get("column_id"), col["table_id"]),
    )
    for row in rows:
        if selected is not None and row["id"] not in selected:
            continue
        if row["by_hand"]:
            plan.skipped["Changed by hand"] += 1
        elif rule and not matches(row["value"], rule["op"], rule["value"], numeric):
            plan.skipped["Only run if not met"] += 1
        elif row["state"] in {"done", "not_found"} and not redo:
            plan.skipped["Already answered"] += 1
        elif len(plan.rows) >= MAX_RUN:
            plan.skipped["Over 100 rows per run"] += 1
        else:
            plan.rows.append(row["id"])
            if scope == "test" and len(plan.rows) == TEST_SIZE:
                break
    return plan


def reviewed_plan(
    conn: DB, col_id: int, scope: str, row_ids: str, redo: bool, *, starting: bool
) -> RunPlan:
    # Count-only callers send a list. An interactive review echoes the same selection
    # with the revision of the qualifying rows, their inputs and the instructions.
    if not row_ids.lstrip().startswith("{"):
        return plan_run(conn, col_id, scope, row_ids, redo)
    review = decode(row_ids, ROWS_CHANGED)
    if not isinstance(review, dict) or not isinstance(review.get("ids"), list):
        raise Fail(ROWS_CHANGED)
    plan = plan_run(conn, col_id, scope, json.dumps(review["ids"]), redo)
    col = plan.column
    request = [table(conn, col["table_id"])["name"], dict(col), scope, redo, plan.skipped]
    revision = review_revision(conn, plan.rows, request)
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
        return {
            "rows": len(plan.rows),
            "skipped": counts(plan.skipped),
            "max_cost": 0,
            "budget_left": None,
            **({"reviewed_rows": plan.reviewed_rows} if plan.reviewed_rows else {}),
        }


@trick.handler("run_started")
def run_started() -> Result:
    col_id = trick.payload("column_id", int)
    scope = trick.payload("scope")
    row_ids = trick.payload("row_ids")
    if row_ids.lstrip().startswith("{"):
        review = decode(row_ids, ROWS_CHANGED)
        if isinstance(review, dict) and "resume" in review:
            run_id = review["resume"]
            if type(run_id) is not int or not 1 <= run_id <= MAX_ROW_ID:
                raise Fail(MISSING_RUN)
            return {"run_id": run_id, "rows": resume(run_id, review)}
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
        if trick.payload("expected_cost", float) != 0:
            raise Fail(COST_CHANGED)
        run_id = start_run(
            conn,
            plan.column["table_id"],
            col_id,
            scope,
            request={"column": plan.instructions(), "start_revision": plan.revision},
            total=total,
        )
        for earlier in supersede_stopped(conn, col_id, plan.rows):
            recount(conn, earlier)
        conn.executemany(
            "INSERT INTO work(run_id,row_id,column_id,work_key) VALUES(?,?,?,?)",
            ((run_id, row_id, col_id, f"column:{run_id}:{row_id}") for row_id in plan.rows),
        )
    wake(run_id)
    return {"run_id": run_id, "rows": total}


MAX_REASON = 200


def save_answer(conn: DB, run: sqlite3.Row, work_id: int, answer: Record) -> bool:
    item = claimed_cell(conn, run["id"], work_id, ago(CLAIM_TIME))
    if item is None:
        return False
    col = json.loads(run["request"])["column"]
    missing = answer.get("not_found") is True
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
        if run["state"] == "stopped":
            raise Fail("That run is stopped.")
        for raw in answers:
            answer = raw if isinstance(raw, dict) else {}
            key = answer.get("work_id")
            work_id = key if type(key) is int and 1 <= key <= MAX_ROW_ID else 0
            try:
                if save_answer(conn, run, work_id, answer):
                    saved += 1
                else:
                    already_saved += 1
            except Fail as exc:
                rejected.append({"work_id": work_id, "error": exc.message})
        if saved:
            activity(conn, run_id)
            run = recount(conn, run_id)
        return {
            "saved": saved,
            "already_saved": already_saved,
            "rejected": rejected,
            "left": remaining(run),
            "finished": run["state"] == "finished",
        }


def copy_columns(conn: DB, source: int, target: int) -> None:
    cols = columns(conn, source)
    ids = {}
    for col in cols:
        ids[col["id"]] = new_id(
            conn.execute(
                """INSERT INTO columns(table_id,position,name,type,settings,builtin,draft,hidden)
            SELECT ?,position,name,type,settings,builtin,draft,hidden FROM columns WHERE id=?""",
                (target, col["id"]),
            )
        )
    # Resolve conditions only once every column has a new id, including later columns.
    for col in cols:
        if col["only_run_if"]:
            rule = json.loads(col["only_run_if"])
            rule["column_id"] = ids[rule["column_id"]]
            conn.execute(
                "UPDATE columns SET only_run_if=? WHERE id=?", (json.dumps(rule), ids[col["id"]])
            )


def copy_rows(conn: DB, source: int, target: int) -> None:
    conn.execute(
        """INSERT INTO lead_rows(table_id,domain)
        SELECT ?,domain FROM lead_rows WHERE table_id=? ORDER BY id""",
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
        """INSERT INTO cells(row_id,column_id,value,state,source,note,by_hand,date)
        SELECT r.copy, n.id, v.value, v.state, v.source, v.note, v.by_hand, v.date
        FROM copies r JOIN cells v ON v.row_id=r.original
        JOIN columns c ON c.id=v.column_id JOIN columns n ON n.table_id=? AND n.name=c.name
        WHERE NOT EXISTS (SELECT 1 FROM in_flight w
                     WHERE w.row_id=v.row_id AND w.column_id=v.column_id)""",
        (target,),
    )


@trick.handler("table_duplicated")
def table_duplicated() -> Result:
    source = trick.payload("id", int)
    name = checked_name(trick.payload("name"), "table")
    with work_db(query=False) as conn:
        kind = table(conn, source)["kind"]
        target = new_id(
            conn.execute("INSERT INTO lead_tables(name,kind) VALUES(?,?)", (name, kind))
        )
        copy_columns(conn, source, target)
        copy_rows(conn, source, target)
        return {"id": target}


# pana:handlers (npm run trick:add inserts new handlers above this line)


if __name__ == "__main__":
    trick.run()
