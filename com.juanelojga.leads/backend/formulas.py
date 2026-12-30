"""Small, closed expression language for Leads columns. Never execute input as code."""

from __future__ import annotations

import json
import operator
import re
import sqlite3
from collections.abc import Iterator, Mapping
from dataclasses import dataclass
from graphlib import CycleError, TopologicalSorter
from itertools import groupby
from typing import NoReturn
from urllib.parse import urlsplit

from addresses import is_url, normalize_domain, validate_email
from pana_trick import Fail
from research import MAX_VALUE, finite

MAX_FORMULA = 1000
IF_ARGS = 3
ORDER = {">": operator.gt, "<": operator.lt, "<=": operator.le, ">=": operator.ge}
COMPARISONS = set(ORDER) | {"=", "!="}


def domain(value: str) -> str:
    try:
        if is_url(value):
            return normalize_domain(urlsplit(value).hostname or "")
        if "@" in value:
            validate_email(value)
            return normalize_domain(value.partition("@")[2])
        return normalize_domain(value)
    except Fail:
        raise Fail(f'Not a link or an email: "{value}"') from None


def compare(op: str, a: str, b: str) -> bool:
    if op in ORDER:
        for value in (a, b):
            if not finite(value):
                raise Fail(f'Not a number: "{value}"')
        return bool(ORDER[op](float(a), float(b)))
    equal = float(a) == float(b) if finite(a) and finite(b) else a.casefold() == b.casefold()
    return equal == (op == "=")


TOKEN = re.compile(r'"(?:[^"\\]|\\.)*"|\{(?:[^}]|}})+\}|[a-zA-Z_]\w*|-?\d+(?:\.\d+)?|>=|<=|!=|\S')


@dataclass(frozen=True)
class Expression:
    kind: str
    text: str
    args: tuple[Expression, ...] = ()

    def references(self) -> Iterator[str]:
        if self.kind == "column":
            yield self.text
        for arg in self.args:
            yield from arg.references()

    def evaluate(self, values: Mapping[str, str | Fail]) -> str:
        if self.kind == "column":
            value = values.get(self.text, "")
            if isinstance(value, Fail):
                raise Fail(value.message)
            return value
        if self.kind == "literal":
            return self.text
        if self.kind == "IF":
            condition, yes, no = self.args
            truth = condition.evaluate(values).casefold() not in {"", "no", "false", "0"}
            return (yes if truth else no).evaluate(values)
        if self.kind == "DOMAIN":
            return domain(self.args[0].evaluate(values))
        if self.kind in COMPARISONS:
            a, b = self.args
            return "Yes" if compare(self.kind, a.evaluate(values), b.evaluate(values)) else "No"
        parts = []
        size = 0
        for arg in self.args:
            part = arg.evaluate(values)
            size += len(part)
            if size > MAX_VALUE:
                raise Fail("Use 5,000 characters or fewer.")
            parts.append(part)
        return "".join(parts)


class Parser:
    def __init__(self, formula: str, names: set[str]) -> None:
        if not formula.strip():
            raise Fail("Write a formula.")
        if len(formula) > MAX_FORMULA:
            raise Fail("Use 1,000 characters or fewer for the formula.")
        self.formula = formula
        self.names = names
        self.tokens = iter(TOKEN.finditer(formula))
        self.current = ""
        self.take()

    def take(self) -> str:
        token = self.current
        match = next(self.tokens, None)
        self.pos = match.start() if match else len(self.formula)
        self.current = match[0] if match else ""
        return token

    def invalid(self) -> NoReturn:
        text = self.formula[self.pos : self.pos + 30] or self.formula[-10:]
        raise Fail(f'Check the formula near "{text}".')

    def parse(self) -> Expression:
        try:
            result = self.expression()
        except RecursionError:
            self.invalid()
        if self.current:
            self.invalid()
        return result

    def expression(self) -> Expression:
        left = self.atom()
        if self.current in COMPARISONS:
            op = self.take()
            return Expression(op, "", (left, self.atom()))
        return left

    def atom(self) -> Expression:
        token = self.current
        if finite(token):
            return Expression("literal", self.take())
        if token.startswith("{") and token.endswith("}"):
            name = self.take()[1:-1].replace("}}", "}").strip()
            if name.casefold() not in self.names:
                raise Fail(f"Unknown column {{{name}}}.")
            return Expression("column", name.casefold())
        if token.startswith('"') and len(token) > 1:
            try:
                value = json.loads(token)
                value.encode()
            except ValueError:
                self.invalid()
            self.take()
            return Expression("literal", value)
        if not token.isidentifier():
            self.invalid()
        return self.function(self.take())

    def function(self, name: str) -> Expression:
        token = name
        name = name.upper()
        if self.current != "(":
            self.invalid()
        if name not in {"IF", "JOIN", "DOMAIN"}:
            raise Fail(f"Unknown function {token}. Use JOIN, DOMAIN or IF.")
        self.take()
        args = []
        if self.current != ")":
            args.append(self.expression())
            while self.current == ",":
                self.take()
                args.append(self.expression())
        if self.current != ")":
            self.invalid()
        if name == "DOMAIN" and len(args) != 1:
            raise Fail("DOMAIN needs one link or email.")
        if name == "IF" and len(args) != IF_ARGS:
            raise Fail("IF needs a condition, a value if true and a value if false.")
        if not args:
            self.invalid()
        self.take()
        return Expression(name, "", tuple(args))


def rename(conn: sqlite3.Connection, col: sqlite3.Row, new: str) -> None:
    old = col["name"].casefold()

    def replace(match: re.Match[str]) -> str:
        token = match[0]
        if token.startswith("{") and token[1:-1].replace("}}", "}").strip().casefold() == old:
            return "{" + new.replace("}", "}}") + "}"
        return token

    for other in conn.execute(
        "SELECT id,settings FROM columns WHERE table_id=? AND type='formula'", (col["table_id"],)
    ).fetchall():
        settings = json.loads(other["settings"])
        formula = TOKEN.sub(replace, settings["formula"])
        if formula != settings["formula"]:
            conn.execute(
                "UPDATE columns SET settings=? WHERE id=?",
                (json.dumps({"formula": formula}), other["id"]),
            )


def protect(cols: list[sqlite3.Row], col: sqlite3.Row) -> None:
    parsed = expressions(cols)
    for other in cols:
        expr = parsed.get(other["name"].casefold())
        if expr and col["name"].casefold() in expr.references():
            raise Fail(f'The formula in "{other["name"]}" uses this column. Change that first.')


def expressions(cols: list[sqlite3.Row]) -> dict[str, Expression]:
    """Evaluate dependencies once in order, even if many formulas use the same input."""
    names = {c["name"].casefold(): c["name"] for c in cols}
    parsed = {
        c["name"].casefold(): Parser(json.loads(c["settings"])["formula"], set(names)).parse()
        for c in cols
        if c["type"] == "formula"
    }
    graph = {key: list(expr.references()) for key, expr in parsed.items()}
    try:
        return {k: parsed[k] for k in TopologicalSorter(graph).static_order() if k in parsed}
    except CycleError as exc:
        loop = exc.args[1][:-1]
        if len(loop) == 1:
            raise Fail("A formula cannot use its own column.") from None
        raise Fail(
            "These formulas use each other: " + ", ".join(names[k] for k in loop) + "."
        ) from None


def calculate(parsed: dict[str, Expression], values: dict[str, str | Fail]) -> None:
    for name, expr in parsed.items():
        try:
            values[name] = expr.evaluate(values)
        except Fail as exc:
            values[name] = Fail(exc.message)


def preview(
    conn: sqlite3.Connection, table_id: int, cols: list[sqlite3.Row], formula: str
) -> list[dict[str, str | int]]:
    expression = Parser(formula, {c["name"].casefold() for c in cols}).parse()
    parsed = expressions(cols)
    items: list[dict[str, str | int]] = []
    for (row_id,) in conn.execute(
        "SELECT id FROM lead_rows WHERE table_id=? ORDER BY id LIMIT 5", (table_id,)
    ):
        values: dict[str, str | Fail] = {
            name.casefold(): value
            for name, value in conn.execute(
                """SELECT c.name,v.value FROM cells v JOIN columns c ON c.id=v.column_id
                   WHERE row_id=?""",
                (row_id,),
            )
        }
        calculate(parsed, values)
        try:
            result, error = expression.evaluate(values), ""
        except Fail as exc:
            result, error = "", exc.message
        items.append(
            {"row_id": row_id, "name": str(values["name"]), "result": result, "error": error}
        )
    return items


def calculated_rows(
    conn: sqlite3.Connection, cols: list[sqlite3.Row], ids: list[int]
) -> Iterator[tuple[int, int, str, str, str]]:
    parsed = expressions(cols)
    if not parsed:
        return
    keys = {c["id"]: c["name"].casefold() for c in cols}
    by_name = {name: key for key, name in keys.items()}
    rows = conn.execute(
        """SELECT row_id,column_id,value FROM cells WHERE row_id IN
           (SELECT value FROM json_each(?)) ORDER BY row_id""",
        (json.dumps(ids),),
    )
    for row_id, cells in groupby(rows, key=operator.itemgetter(0)):
        values: dict[str, str | Fail] = {keys[col]: v for _, col, v in cells}
        calculate(parsed, values)
        for name in parsed:
            result = values[name]
            if isinstance(result, Fail):
                yield row_id, by_name[name], "", "failed", result.message
            else:
                yield row_id, by_name[name], result, "done", ""


def contact_values(conn: sqlite3.Connection, selected: str) -> Iterator[tuple[int, str]]:
    """Screen live addresses, including a batch of rows spanning several tables."""
    rows = conn.execute(
        """SELECT table_id,id FROM lead_rows WHERE id IN (SELECT value FROM json_each(?))
           AND table_id IN (SELECT table_id FROM columns WHERE type='formula')
           ORDER BY table_id,id""",
        (selected,),
    )
    for table_id, group in groupby(rows, key=operator.itemgetter(0)):
        cols = conn.execute("SELECT * FROM columns WHERE table_id=?", (table_id,)).fetchall()
        for row, _, value, state, _ in calculated_rows(conn, cols, [item[1] for item in group]):
            if state != "done" or "." not in value:
                continue
            address = value.strip().lower()
            try:
                if "@" in address:
                    validate_email(address)
                else:
                    address = normalize_domain(address)
            except Fail:
                continue
            yield row, address


def prepare_values(conn: sqlite3.Connection, cols: list[sqlite3.Row]) -> None:
    """Index the calculated values for this query only, before filtering or paging."""
    if not any(c["type"] == "formula" for c in cols):
        conn.execute("CREATE TEMP VIEW current_values AS SELECT * FROM cells")
        return
    table_id = cols[0]["table_id"]
    ids = [r[0] for r in conn.execute("SELECT id FROM lead_rows WHERE table_id=?", (table_id,))]
    conn.execute("""CREATE TEMP TABLE current_values(
        row_id INTEGER, column_id INTEGER, value TEXT, state TEXT, email_status TEXT, note TEXT,
        PRIMARY KEY(row_id,column_id)) WITHOUT ROWID""")
    conn.execute(
        """INSERT INTO current_values(row_id,column_id,value,state,email_status)
        SELECT row_id,column_id,value,state,email_status FROM cells
        WHERE row_id IN (SELECT id FROM lead_rows WHERE table_id=?)""",
        (table_id,),
    )
    conn.executemany(
        "INSERT INTO current_values(row_id,column_id,value,state,note) VALUES (?,?,?,?,?)",
        calculated_rows(conn, cols, ids),
    )
