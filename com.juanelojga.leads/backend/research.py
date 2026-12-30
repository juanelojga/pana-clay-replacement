"""Rules shared by research columns, manual edits and Pana's answers."""

import math
from collections import defaultdict
from collections.abc import Iterator
from typing import Any

from pana_trick import Fail

RESEARCH_TYPES = {"ai", "fit_score", "find_people", "work_email", "message_draft"}
MAX_INSTRUCTIONS = 2000
MIN_WORDS = 20
MAX_WORDS = 300
ANSWER_TYPES = {"text", "number", "yes_no", "choice"}
FIT_OPTIONS = ("Fit", "Maybe", "No fit")
MAX_QUESTION = 1000
MAX_IDEAL = 2000
MAX_VALUE = 5000
MIN_OPTIONS = 2
MAX_PEOPLE = 10


def connection_required(*, admin: bool) -> str:
    if admin:
        return "Connect treg before using it to fill gaps."
    return "Ask the owner to connect treg, or turn off the optional lookup."


def string_field(obj: dict[str, Any], key: str) -> str:
    value = obj.get(key)
    return value.strip() if isinstance(value, str) else ""


def finite(text: str) -> bool:
    try:
        return "_" not in text and math.isfinite(float(text))
    except ValueError:
        return False


def grouped_people(people: list[dict[str, Any]]) -> Iterator[list[dict[str, Any]]]:
    """Combine all matching names and profiles before allocating rows, in answer order."""
    names: dict[str, list[int]] = defaultdict(list)
    profiles: dict[str, list[int]] = defaultdict(list)
    for index, person in enumerate(people):
        names[person["name"].casefold()].append(index)
        if person["profile_link"]:
            profiles[person["profile_link"]].append(index)

    # A third record can connect two spellings through a profile missing in the first.
    seen: set[int] = set()
    for start in range(len(people)):
        if start in seen:
            continue
        pending = [start]
        group = []
        while pending:
            index = pending.pop()
            if index in seen:
                continue
            seen.add(index)
            group.append(index)
            person = people[index]
            pending.extend(names.pop(person["name"].casefold(), []))
            pending.extend(profiles.pop(person["profile_link"], []))
        yield [people[i] for i in sorted(group)]


def contact_settings(kind: str, settings: dict[str, Any], table_kind: str) -> dict[str, Any]:
    if kind == "work_email":
        if table_kind != "people":
            raise Fail("Work email works on people tables only.")
        return {"try_treg": settings.get("try_treg") is True}
    if table_kind != "companies":
        raise Fail("Find people works on company tables only.")
    titles = settings.get("titles")
    if (
        not isinstance(titles, list)
        or not titles
        or any(not isinstance(t, str) or not t.strip() for t in titles)
    ):
        raise Fail("Add at least one job title.")
    if len(titles) > MAX_PEOPLE:
        raise Fail("Use up to 10 job titles.")
    maximum = settings.get("max_people")
    if type(maximum) is not int or not 1 <= maximum <= MAX_PEOPLE:
        raise Fail("Ask for 1 to 10 people per company.")
    return {
        "titles": [t.strip() for t in titles],
        "max_people": maximum,
        "try_treg": settings.get("try_treg") is True,
    }


def research_settings(
    kind: str, settings: dict[str, Any], table_kind: str, *, connected: bool, admin: bool
) -> dict[str, Any]:
    if kind == "message_draft":
        if table_kind != "people":
            raise Fail("Message draft works on people tables only.")
        instructions = string_field(settings, "instructions")
        if not instructions:
            raise Fail("Say what the message should do.")
        if len(instructions) > MAX_INSTRUCTIONS:
            raise Fail("Use 2,000 characters or fewer for the instructions.")
        limit = settings.get("max_words")
        if type(limit) is not int or not MIN_WORDS <= limit <= MAX_WORDS:
            raise Fail("Choose a length from 20 to 300 words.")
        return {"instructions": instructions, "max_words": limit}
    if kind in {"find_people", "work_email"}:
        contact = contact_settings(kind, settings, table_kind)
        if settings.get("try_treg") and not connected:
            raise Fail(connection_required(admin=admin))
        return contact
    if kind == "fit_score":
        if table_kind != "companies":
            raise Fail("Fit score works on company tables only.")
        ideal = string_field(settings, "ideal_customer")
        if not ideal:
            raise Fail("Describe your ideal customer.")
        if len(ideal) > MAX_IDEAL:
            raise Fail("Use 2,000 characters or fewer for the ideal customer.")
        return {"ideal_customer": ideal}

    return question_settings(settings)


def question_settings(settings: dict[str, Any]) -> dict[str, Any]:
    question = string_field(settings, "question")
    if not question:
        raise Fail("Write the question Pana should answer.")
    if len(question) > MAX_QUESTION:
        raise Fail("Use 1,000 characters or fewer for the question.")
    answer = string_field(settings, "answer")
    if answer not in ANSWER_TYPES:
        raise Fail("Choose the kind of answer: text, number, yes or no, or one of a list.")
    options: list[str] = []
    if answer == "choice":
        raw = settings.get("choices")
        if not isinstance(raw, list):
            raise Fail("Add at least two choices.")
        options = [v.strip() for v in raw if isinstance(v, str) and v.strip()]
        if len(set(options)) < MIN_OPTIONS or len(options) != len(raw):
            raise Fail("Add at least two choices.")
        if any(len(option) > MAX_VALUE for option in options):
            raise Fail("Use 5,000 characters or fewer.")
    return {"question": question, "answer": answer, "choices": options}


def check_answer(kind: str, settings: dict[str, Any], value: str, *, by_hand: bool) -> None:
    if len(value) > MAX_VALUE:
        raise Fail(
            "Use 5,000 characters or fewer."
            if by_hand
            else "Use 5,000 characters or fewer for the answer."
        )
    if kind == "fit_score":
        if value not in FIT_OPTIONS:
            raise Fail(
                "Choose Fit, Maybe or No fit." if by_hand else "Answer Fit, Maybe or No fit."
            )
        return
    answer = settings["answer"]
    if answer == "number" and not finite(value):
        raise Fail("Enter a number." if by_hand else "Answer with a number.")
    if answer == "yes_no" and value.casefold() not in {"yes", "no"}:
        raise Fail("Choose yes or no." if by_hand else "Answer yes or no.")
    if answer == "choice" and value not in settings["choices"]:
        verb = "Choose" if by_hand else "Answer with"
        raise Fail(f"{verb} one of: {', '.join(settings['choices'])}.")
