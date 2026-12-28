"""USD crosses the handler boundary. All ledger and reservation arithmetic uses integers."""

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
        """SELECT coalesce(sum(coalesce(c.real_cost,c.max_cost)),0)
        FROM treg_calls c WHERE substr(c.sent_at,1,7)=? AND (
        c.state IN ('answered','unknown') OR (
            c.state='sent' AND c.outcome IS NULL AND NOT EXISTS (
                SELECT 1 FROM runs r WHERE r.id=c.run_id AND r.state IN ('running','paused')
            )
        ))""",
        (month,),
    ).fetchone()[0]
    reserved = conn.execute(
        """SELECT coalesce(sum(reserved),0) FROM run_balances
        WHERE id<>?""",
        (exclude,),
    ).fetchone()[0]
    budget = settings(conn)["monthly_budget"]
    return spent, reserved, None if budget is None else budget - spent - reserved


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


LIMITS_REQUIRED = "Set all four spending limits on the treg screen before starting a paid run."
COST_CHANGED = "The cost changed. Check the confirmation again."
EMPTY = "The treg balance is empty. Add credit in treg, then try again."


def money(units: int) -> str:
    whole, part = divmod(units, MICRO)
    digits = f"{part:06d}".rstrip("0").ljust(2, "0")
    return f"${whole}.{digits}"


def quote(conn: DB, checks: int, lookups: int) -> dict[str, int]:
    config = settings(conn)
    if (checks or lookups) and config["monthly_budget"] is None:
        raise Fail(LIMITS_REQUIRED)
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


def approve(conn: DB, month: str, maximum: int, *, exclude: int = 0, spent: int = 0) -> None:
    """Called under the same IMMEDIATE transaction that creates or resumes the run."""
    if not maximum:
        return
    config = settings(conn)
    _, _, left = amounts(conn, month, exclude)
    if left is None:
        raise Fail(LIMITS_REQUIRED)
    if maximum > config["max_per_run"]:
        raise Fail(
            f"This run could cost up to {money(maximum)}. The maximum per run is "
            f"{money(config['max_per_run'])}. Choose fewer rows."
        )
    if maximum - spent > left:
        raise Fail(
            f"This run could cost up to {money(maximum - spent)} and {money(max(0, left))} "
            "of this month's budget is left. Choose fewer rows or raise the budget."
        )
    if config["balance"] == 0:
        raise Fail(EMPTY)
    if config["problem"] == "token":
        raise Fail("treg no longer accepts the token. Connect treg again, then resume.")
    if config["problem"] == "unreachable":
        raise Fail("Couldn't reach treg. Try again in a minute.")
