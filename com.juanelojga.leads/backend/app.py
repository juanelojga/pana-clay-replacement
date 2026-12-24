"""Company list shared by Pana chat and the Leads screen."""

import re

from pana_trick import Fail, Result, Trick

PAGE_SIZE = 100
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
]

trick = Trick(MIGRATIONS)


# A cheap read-only query that touches the data: a smoke test after each install
# (`curl .../_api/queries/overview`). A convention, not a platform requirement (docs/testing.md §8).
@trick.handler("overview")
def overview() -> Result:
    with trick.db() as conn:
        count = conn.execute("SELECT COUNT(*) FROM companies").fetchone()[0]
    return {"count": count}


def normalize_domain(value: str) -> str:
    return value.strip().lower().removesuffix(".").removeprefix("www.")


@trick.handler("company_added")
def company_added() -> Result:
    name = trick.payload("name").strip()
    domain = normalize_domain(trick.payload("domain"))
    if not name:
        raise Fail("Enter a company name.")
    if len(name) > MAX_NAME_LENGTH:
        raise Fail("Use 200 characters or fewer for the company name.")
    labels = domain.split(".")
    if (
        len(domain) > MAX_DOMAIN_LENGTH
        or "." not in domain
        or labels[-1].isdigit()
        or any(not re.fullmatch("[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label) for label in labels)
    ):
        raise Fail("Enter a domain like example.com.")
    with trick.db() as conn:
        saved = conn.execute(
            "INSERT INTO companies(name, domain) VALUES (?, ?) ON CONFLICT(domain) DO NOTHING",
            (name, domain),
        )
        if not saved.rowcount:
            raise Fail("That domain is already on the list.")
        return {"id": saved.lastrowid}


@trick.handler("company_removed")
def company_removed() -> Result:
    company_id = trick.payload("id", int)
    with trick.db() as conn:
        removed = conn.execute("DELETE FROM companies WHERE id = ?", (company_id,))
        if not removed.rowcount:
            raise Fail("That company no longer exists.")
    return None


@trick.handler("list_companies")
def list_companies() -> Result:
    search = trick.param("search", default="").strip().lower()
    before = trick.param("before", int, default=0)
    if not 0 <= before <= MAX_ROW_ID:
        raise Fail("Use a valid company id for the next page.")
    with trick.db() as conn:
        conn.create_function("lowercase", 1, str.lower)
        rows = conn.execute(
            """SELECT id, name, domain FROM companies
               WHERE (? = 0 OR id < ?)
               AND (? = '' OR instr(lowercase(name), ?) OR instr(domain, ?))
               ORDER BY id DESC LIMIT ?""",
            (before, before, search, search, normalize_domain(search) or search, PAGE_SIZE + 1),
        ).fetchall()
    items = [dict(row) for row in rows[:PAGE_SIZE]]
    if len(rows) > PAGE_SIZE:
        return {"items": items, "next": items[-1]["id"]}
    return {"items": items}


# pana:handlers (npm run trick:add inserts new handlers above this line)


if __name__ == "__main__":
    trick.run()
