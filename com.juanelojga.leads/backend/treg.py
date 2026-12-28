"""Transport boundary for treg. Local runs and previews use a closed, offline fixture."""

import json
import os
import tempfile
from collections.abc import Mapping
from dataclasses import dataclass
from http import HTTPStatus
from http.client import HTTPException, HTTPSConnection
from pathlib import Path
from typing import Any

import mock_treg
from pana_trick import Fail, Trick
from spending import MAX_MICRO, money

REFUSED = "treg did not accept that token. Check it in treg and paste it again."
UNREACHABLE = "Couldn't reach treg. Try again in a minute."
MAX_RESPONSE = 4 * 1024 * 1024


def mocked(env: Mapping[str, str]) -> bool:
    return not env.get("TRICK_ID") or env.get("PANA_TRICK_PREVIEW") == "1"


def secret(trick: Trick) -> Path:
    return trick.data_dir / "treg.token"


def store_secret(trick: Trick, value: str) -> None:
    folder = trick.data_dir
    folder.chmod(0o700)
    with tempfile.NamedTemporaryFile(dir=folder, mode="w", delete=False) as out:
        temporary = Path(out.name)
        try:
            os.fchmod(out.fileno(), 0o600)
            out.write(value)
            out.flush()
            os.fsync(out.fileno())
            temporary.replace(secret(trick))
        finally:
            temporary.unlink(missing_ok=True)


class BalanceError(OSError):
    """treg refused this call because the team cannot fund it."""


class RefusedError(OSError):
    """Definitive provider failure, no charge."""


class UnavailableError(OSError):
    """A charge might exist but the result is no longer available."""


def check_status(status: int, error: object) -> None:
    if status in {HTTPStatus.PAYMENT_REQUIRED, HTTPStatus.FORBIDDEN} and error in (
        "insufficient_balance",
        "funds_required",
    ):
        raise BalanceError
    if status == HTTPStatus.FORBIDDEN and error != "capability_pinned":
        raise PermissionError
    if status >= HTTPStatus.INTERNAL_SERVER_ERROR and error != "route_failed":
        # The request may have settled before a gateway lost the response.
        raise TimeoutError
    if status != HTTPStatus.OK:
        raise RefusedError


def request(
    token: str, path: str, body: dict[str, Any] | None = None, headers: dict[str, str] | None = None
) -> tuple[dict[str, Any], dict[str, str]]:
    """Fixed HTTPS origin, no redirects, credentials and response bodies never reach errors."""
    if not token.isascii() or not token.isprintable() or token.startswith("mock"):
        raise PermissionError
    client = HTTPSConnection("treg.to", timeout=4 if body is None else 15)
    try:
        client.request(
            "GET" if body is None else "POST",
            path,
            body=None if body is None else json.dumps(body),
            headers={"Content-Type": "application/json", "X-Treg-Token": token, **(headers or {})},
        )
        response = client.getresponse()
        if response.status == HTTPStatus.UNAUTHORIZED:
            raise PermissionError
        if response.status in {HTTPStatus.GONE, HTTPStatus.ACCEPTED, HTTPStatus.FAILED_DEPENDENCY}:
            raise UnavailableError
        if response.status == HTTPStatus.CONFLICT:
            raise TimeoutError
        received = {k.lower(): v for k, v in response.getheaders()}
        if body is not None and received.get("x-treg-result-state") == "empty":
            return {"output": {}}, received
        raw = response.read(MAX_RESPONSE + 1)
        if len(raw) > MAX_RESPONSE:
            raise OSError
        result = json.loads(raw)
        if not isinstance(result, dict):
            raise OSError
        check_status(response.status, result.get("error"))
        return result, received
    except (HTTPException, ValueError, RecursionError):
        raise OSError from None
    finally:
        client.close()


def balance(token: str, *, mock: bool) -> int:
    if mock:
        return mock_treg.balance(token)
    identity, _ = request(token, "/auth/me")
    org = identity.get("org_id")
    if type(org) is not int:
        raise PermissionError
    data, _ = request(token, f"/orgs/{org}/balance?limit=1")
    credit = data.get("balance_micro")
    if type(credit) is not int:
        raise OSError
    return max(0, credit)


def verify(trick: Trick, token: str) -> int:
    if not token:
        raise Fail("Paste the treg token.")
    try:
        return balance(token, mock=mocked(trick.env))
    except PermissionError:
        raise Fail(REFUSED) from None
    except OSError:
        raise Fail(UNREACHABLE) from None


@dataclass(frozen=True)
class Call:
    kind: str
    payload: dict[str, Any]
    key: str
    maximum: int
    limit: int = 1


@dataclass(frozen=True)
class Receipt:
    cost: int
    provider: str
    outcome: str
    output: dict[str, Any]


def verdict(output: dict[str, Any]) -> str:
    status = str(output.get("status", "")).casefold().strip().replace("-", "_")
    if status in {"catch_all", "accept_all", "catchall", "accepts_all"}:
        return "accept_all"
    if status in {"valid", "deliverable"} and output.get("valid", True) is True:
        return "valid"
    if status in {"invalid", "undeliverable"}:
        return "invalid"
    return "unclear"


def send(token: str, job: Call, *, mock: bool) -> tuple[dict[str, Any], dict[str, str]]:
    headers = {"X-Treg-Route-Max-Cost": money(job.maximum)[1:], "Idempotency-Key": job.key}
    if mock:
        scenario = token
        if scenario == "mock-token":
            raise PermissionError
        if scenario == "mock-balance":
            raise BalanceError
        if scenario == "mock-error":
            raise RefusedError
        if scenario == "mock-timeout":
            raise TimeoutError
        return mock_treg.reply(token, job.kind, job.payload, job.maximum)
    if job.kind == "company_lookup":
        return request(token, "/call/treg.companies.search", job.payload, headers)
    if job.kind == "people_lookup":
        headers["X-Treg-Route-Strict-Filters"] = "1"
        body = {
            "company_domain": job.payload["domain"],
            "title": job.payload["titles"],
            "limit": job.limit,
        }
        return request(token, "/call/treg.people.search", body, headers)
    if job.kind == "email_lookup":
        # The routed API only accepts a name and domain here. Flash avoids a second,
        # implicit verification charge. Our own explicit check decides the status.
        headers["X-Treg-Route"] = "flash"
        headers["X-Treg-Route-Domain-Match"] = "strict"
        body = {"full_name": job.payload["name"], "domain": job.payload["domain"]}
        return request(token, "/call/treg.people.email.find", body, headers)
    return request(token, "/call/treg.people.email.verify", job.payload, headers)


def call(token: str, job: Call, *, mock: bool) -> Receipt:
    result, response = send(token, job, mock=mock)
    meta = result.get("_treg", {})
    output = result.get("output", {})
    if not isinstance(meta, dict) or not isinstance(output, dict):
        raise OSError
    if (
        response.get("x-treg-idempotent-replay", "").lower() == "true"
        and "x-treg-original-cost-micro" not in response
    ):
        raise UnavailableError
    charge: Any = response.get(
        "x-treg-original-cost-micro",
        response.get("x-treg-cost-micro", meta.get("charged_micro")),
    )
    # A malformed or absent price must never release money as a free answer.
    if (
        isinstance(charge, str)
        and charge.isascii()
        and charge.isdecimal()
        and len(charge) <= len(str(MAX_MICRO))
    ):
        charge = int(charge)
    if type(charge) is not int or not 0 <= charge <= MAX_MICRO:
        raise UnavailableError
    cost = charge
    provider = response.get("x-treg-served-by") or meta.get("served_by")
    if not isinstance(provider, str) or not provider or "@" in provider or token in provider:
        provider = "treg"
    field = {"email_lookup": "email", "people_lookup": "people", "company_lookup": "companies"}.get(
        job.kind, ""
    )
    outcome = verdict(output) if job.kind == "check" else ("found" if output.get(field) else "miss")
    return Receipt(cost, provider[:120], outcome, output)
