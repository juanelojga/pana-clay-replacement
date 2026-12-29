"""Offline treg responses for temporary installs. No credentials or HTTP required."""

from time import sleep
from typing import Any

MOCK_PAGES = 3


def balance(scenario: str) -> int:
    if scenario == "mock-unreachable":
        raise TimeoutError
    if scenario != "mock" and not scenario.startswith("mock-"):
        raise PermissionError
    return 0 if scenario == "mock-empty" else 25_000_000


def reply(
    scenario: str, kind: str, body: dict[str, Any], maximum: int
) -> tuple[dict[str, Any], dict[str, str]]:
    if scenario == "mock-slow":
        sleep(2)
    if kind == "company_lookup":
        page = int(body.get("cursor", "1"))
        companies = (
            []
            if "miss" in body["q"].lower()
            else [
                {
                    "name": f"Example Clinic {page}",
                    "domain": f"clinic{page}.example",
                    "website": "https://example.org/",
                }
            ]
        )
        next_page = str(page + 1) if page < MOCK_PAGES and companies else None
        return {
            "output": {"companies": companies, "next_cursor": next_page},
            "_treg": {"served_by": "Mock directory", "charged_micro": min(maximum, 3000)},
        }, {}
    if kind == "people_lookup":
        people = (
            []
            if body["domain"].startswith("miss")
            else [
                {
                    "name": "Sam Example",
                    "title": body["titles"][0],
                    "profile_url": "https://example.org/",
                    "page_url": "https://example.org/team",
                    "company_domain": body["domain"],
                }
            ]
        )
        return {
            "output": {"people": people},
            "_treg": {"served_by": "Mock directory", "charged_micro": min(maximum, 3000)},
        }, {}
    if kind == "email_lookup":
        address = None if body["domain"].startswith("miss") else "valid@" + body["domain"]
        return {
            "output": {"email": address, "source": "https://example.org/"},
            "_treg": {"served_by": "Mock directory", "charged_micro": min(maximum, 3000)},
        }, {}
    local = body.get("email", "").partition("@")[0].lower()
    status = {
        "valid": "valid",
        "invalid": "invalid",
        "bad": "invalid",
        "catchall": "accept_all",
        "risky": "catch_all",
        "unclear": "unknown",
        "unknown": "unknown",
    }.get(local, "unknown")
    cost = min(1000, maximum)
    return {
        "output": {"status": status},
        "_treg": {"served_by": "Mock verifier", "charged_micro": cost},
    }, {}
