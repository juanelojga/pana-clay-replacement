"""USD crosses the handler boundary. All ledger and reservation arithmetic uses integers."""

import json
import sqlite3
from decimal import Decimal

from pana_trick import Fail, Trick

MICRO = 1_000_000
FIELDS = ("monthly_budget", "max_per_run", "max_per_check", "max_per_lookup")
type DB = sqlite3.Connection


def dollars(value: int) -> float:
    return value / MICRO


def settings(conn: DB) -> sqlite3.Row:
    row: sqlite3.Row = conn.execute("SELECT * FROM treg_settings WHERE id=1").fetchone()
    return row


def amounts(conn: DB, month: str, exclude: int = 0) -> tuple[int, int, int | None]:
    # A sent call is covered by the active run's reservation. If Stop, removal or
    # a last-row edit releases it during I/O, hold just that call as an unknown
    # charge. The receipt replaces the hold even when the table no longer exists.
    spent = conn.execute(
        "SELECT coalesce(sum(cost),0) FROM monthly_calls WHERE month=?",
        (month,),
    ).fetchone()[0]
    reserved = conn.execute(
        """SELECT coalesce(sum(reserved),0) FROM run_balances
        WHERE id<>?""",
        (exclude,),
    ).fetchone()[0]
    budget = settings(conn)["monthly_budget"]
    return spent, reserved, None if budget is None else budget - spent - reserved


def history(conn: DB, table_id: int, month: str, visible: list[int]) -> dict[str, float | str]:
    """Reconcile this table to settings, including holds and charges before the visible page."""
    spent, earlier, uncertain = conn.execute(
        """SELECT sum(c.cost),
                  sum(CASE WHEN c.run_id NOT IN (SELECT value FROM json_each(?)) THEN c.cost END),
                  sum(CASE WHEN c.uncertain THEN c.cost END)
           FROM monthly_calls c JOIN runs r ON c.run_id=r.id WHERE r.table_id=? AND c.month=?""",
        (json.dumps(visible), table_id, month),
    ).fetchone()
    return {
        "month": month,
        "spent": dollars(spent or 0),
        "earlier": dollars(earlier or 0),
        "uncertain": dollars(uncertain or 0),
    }


AMOUNTS = "Enter all four amounts in dollars, greater than zero."
# Counts and prices cross a JSON boundary. Reject amounts whose millionths cannot round-trip.
MAX_MICRO = 2**53 - 1


def micro(amount: float) -> int:
    units = Decimal(str(amount)) * MICRO
    if units != units.to_integral_value():
        raise Fail("Use at most six decimal places.")
    if abs(units) > MAX_MICRO:
        raise Fail("Enter a smaller dollar amount.")
    return int(units)


def read_limits(trick: Trick) -> tuple[int, int, int, int]:
    try:
        amounts = [trick.payload(key, float) for key in FIELDS]
    except (Fail, OverflowError):
        raise Fail(AMOUNTS) from None
    if min(amounts) <= 0:
        raise Fail(AMOUNTS)
    monthly, run, check, lookup = map(micro, amounts)
    if run > monthly:
        raise Fail("The maximum per run cannot be more than the monthly budget.")
    if check > run:
        raise Fail("The maximum per check cannot be more than the maximum per run.")
    if lookup > run:
        raise Fail("The maximum per lookup cannot be more than the maximum per run.")
    return monthly, run, check, lookup


SHARED_LIMITS = "Ask the owner to set all four treg spending limits before starting a paid run."
SHARED_EMPTY = "The treg balance is empty. Ask the owner to add credit, then try again."
LIMITS_REQUIRED = "Set all four spending limits on the treg screen before starting a paid run."
COST_CHANGED = "The cost changed. Check the confirmation again."
EMPTY = "The treg balance is empty. Add credit in treg, then try again."


def money(units: int) -> str:
    whole, part = divmod(units, MICRO)
    digits = f"{part:06d}".rstrip("0").ljust(2, "0")
    return f"${whole}.{digits}"


def quote(conn: DB, checks: int, lookups: int, *, admin: bool) -> dict[str, int]:
    config = settings(conn)
    if (checks or lookups) and config["monthly_budget"] is None:
        raise Fail(LIMITS_REQUIRED if admin else SHARED_LIMITS)
    check = config["max_per_check"] if checks else 0
    lookup = config["max_per_lookup"] if lookups else 0
    return {
        "checks": checks,
        "lookups": lookups,
        "check": check,
        "lookup": lookup,
        "maximum": checks * check + lookups * lookup,
    }


def confirm_cost(expected: float, maximum: int) -> None:
    if Decimal(str(expected)) * MICRO != maximum:
        raise Fail(COST_CHANGED)


def charge_warning(config: sqlite3.Row, *, admin: bool) -> str:
    """The global pause may have been caused by a charge on a private table."""
    if not config["cost_warning"]:
        return ""
    if admin:
        return str(config["cost_warning"])
    return "Paid runs are paused. Ask the owner to review treg before continuing."


def lower_limit(config: sqlite3.Row, price: dict[str, int], lookup: bool, *, admin: bool) -> str:
    if price["maximum"] > config["monthly_budget"]:
        return ""  # The monthly refusal takes precedence.
    for label, limit, approved in (
        ("email check", "max_per_check", price["check"]),
        ("lookup", "max_per_lookup", price["lookup"] if lookup else 0),
        ("run", "max_per_run", price["maximum"]),
    ):
        if config[limit] < approved:
            if not admin:
                return "A spending limit changed. Ask the owner to review it before resuming."
            return (
                f"The maximum per {label} is now {money(config[limit])}. "
                f"Set it to at least {money(approved)} on the treg screen to resume, "
                "or stop and start a new run with the lower limit."
            )
    return ""


def approve(
    conn: DB, month: str, maximum: int, *, admin: bool, exclude: int = 0, spent: int = 0
) -> None:
    """Called under the same IMMEDIATE transaction that creates or resumes the run."""
    if not maximum:
        return
    config = settings(conn)
    if warning := charge_warning(config, admin=admin):
        raise Fail(warning)
    _, _, left = amounts(conn, month, exclude)
    if left is None:
        raise Fail(LIMITS_REQUIRED if admin else SHARED_LIMITS)
    if maximum > config["max_per_run"]:
        if not admin:
            raise Fail("This exceeds the owner's limit per run. Choose fewer rows.")
        raise Fail(
            f"This run could cost up to {money(maximum)}. The maximum per run is "
            f"{money(config['max_per_run'])}. Choose fewer rows."
        )
    if maximum - spent > left:
        raise Fail(
            f"This run could cost up to {money(maximum - spent)} and {money(max(0, left))} "
            "of this month's budget is left. Choose fewer rows or "
            + ("raise the budget." if admin else "ask the owner to raise the budget.")
        )
    if config["balance"] == 0:
        raise Fail(EMPTY if admin else SHARED_EMPTY)
    if config["problem"] == "token":
        raise Fail(
            "treg no longer accepts the token. Connect treg again, then resume."
            if admin
            else "Ask the owner to reconnect treg, then try again."
        )
    if config["problem"] == "unreachable":
        raise Fail("Couldn't reach treg. Try again in a minute.")
