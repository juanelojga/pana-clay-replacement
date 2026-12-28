"""Rules shared by research columns, manual edits and Pana's answers."""

import math
from typing import Any

from pana_trick import Fail

RESEARCH_TYPES = {"ai", "fit_score"}
ANSWER_TYPES = {"text", "number", "yes_no", "choice"}
FIT_OPTIONS = ("Fit", "Maybe", "No fit")
MAX_QUESTION = 1000
MAX_IDEAL = 2000
MAX_VALUE = 5000
MIN_OPTIONS = 2


def string_field(obj: dict[str, Any], key: str) -> str:
    value = obj.get(key)
    return value.strip() if isinstance(value, str) else ""


def finite(text: str) -> bool:
    try:
        return "_" not in text and math.isfinite(float(text))
    except ValueError:
        return False


def research_settings(kind: str, settings: dict[str, Any], table_kind: str) -> dict[str, Any]:
    if kind == "fit_score":
        if table_kind != "companies":
            raise Fail("Fit score works on company tables only.")
        ideal = string_field(settings, "ideal_customer")
        if not ideal:
            raise Fail("Describe your ideal customer.")
        if len(ideal) > MAX_IDEAL:
            raise Fail("Use 2,000 characters or fewer for the ideal customer.")
        return {"ideal_customer": ideal}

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
