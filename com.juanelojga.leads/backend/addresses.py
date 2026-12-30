"""Address, domain and link validation shared by data columns and formulas."""

import re
from ipaddress import IPv4Address
from urllib.parse import urlsplit

from pana_trick import Fail

MAX_DOMAIN_LENGTH = 253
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


def company_domain(value: str) -> str:
    """Accept pasted websites only for the company Domain field."""
    if is_url(value) and "\x7f" not in value:
        url = urlsplit(value)
        # urlsplit accepts empty ports and bracketed IPvFuture literals.
        if not url.netloc.endswith(":") and "[" not in url.netloc:
            return normalize_domain(url.hostname or "")
    bare = re.fullmatch(r"([^/\s]+)/", value)
    return normalize_domain(bare[1] if bare else value)


def validate_email(value: str) -> None:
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
