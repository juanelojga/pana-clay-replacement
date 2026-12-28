"""Column research from draft to results through Pana's public calls."""

import json
from typing import Any
from unittest.mock import patch

from test_app import CompanyTable

QUESTION = {"question": "Does {Name} sell to public hospitals?", "answer": "yes_no", "choices": []}
IDEAL = {"ideal_customer": "Private hospitals with 200+ beds in Mexico"}
IF_FIT = {"column_id": 3, "op": "is", "value": "Fit"}


class ResearchTable(CompanyTable):
    def change(
        self, col: int, name: str, settings: object, condition: object = None
    ) -> dict[str, Any]:
        return self.event(
            "column_changed",
            id=col,
            name=name,
            settings=json.dumps(settings),
            only_run_if=json.dumps(condition) if condition else "",
        )

    def edit(self, col: int, value: str, row: int = 1) -> dict[str, Any]:
        return self.event("cell_edited", row_id=row, column_id=col, value=value)

    def cell(self, col: int, row: int = 1) -> dict[str, Any]:
        cells: list[dict[str, Any]] = self.query("get_row", id=row)["row"]["cells"]
        return next(c for c in cells if c["column_id"] == col)


class Drafts(ResearchTable):
    def test_save_does_not_replace_a_concurrent_change_from_chat(self) -> None:
        self.add_column("Fit", "fit_score", IDEAL)
        before = {"name": "Fit", "settings": IDEAL, "only_run_if": ""}
        planned = {"ideal_customer": "Clinics", "_if_current": before}
        self.assertTrue(self.change(3, "Local", planned)["ok"])
        self.assertEqual(self.cols()[-1]["settings"], {"ideal_customer": "Clinics"})
        self.error(
            self.change(3, "Stale", planned),
            "The column changed in chat. Review your edits and try again.",
        )
        self.assertEqual(self.cols()[-1]["name"], "Local")

    def test_draft_settings_and_dependencies(self) -> None:
        self.assertEqual(
            self.add_column("Fit", "fit_score", IDEAL), {"ok": True, "id": 3, "draft": True}
        )
        self.assertEqual(
            self.add_column("Sells", "ai", QUESTION, IF_FIT), {"ok": True, "id": 4, "draft": True}
        )
        fit, sells = self.cols()[2:]
        self.assertTrue(fit["draft"] and sells["draft"])
        self.assertEqual(
            (fit["settings"], sells["settings"], sells["only_run_if"]), (IDEAL, QUESTION, IF_FIT)
        )
        self.error(
            self.event("column_removed", id=3),
            "Another column's Only run if uses this column. Change that first.",
        )
        self.error(self.change(3, "Fit", IDEAL, IF_FIT), "Only run if cannot use its own column.")
        self.event("table_created", name="Other", kind="people")
        self.error(
            self.add_column("Fit", "fit_score", IDEAL, table_id=2),
            "Fit score works on company tables only.",
        )
        self.error(
            self.change(4, "Sells", QUESTION, {**IF_FIT, "column_id": 5}),
            "Only run if needs a column from this table.",
        )
        for invalid in [
            [IF_FIT],
            {**IF_FIT, "op": "contains"},
            {"column_id": 3, "op": "is"},
            {"column_id": 3, "op": "is_empty", "value": []},
            {"column_id": 3, "op": "is_not_empty", "value": {}},
        ]:
            self.error(
                self.add_column("A", "ai", QUESTION, invalid),
                "That Only run if condition is not valid.",
            )
            self.error(
                self.change(4, "Sells", QUESTION, invalid),
                "That Only run if condition is not valid.",
            )
        self.assertTrue(self.change(4, "Sells", QUESTION)["ok"])
        self.assertTrue(self.event("column_removed", id=3)["ok"])
        self.assertEqual(self.query("list_runs", table_id=1)["items"], [])

    def test_validation_on_add_and_change(self) -> None:
        self.add_column("A", "ai", QUESTION)
        self.add_column("B", "fit_score", IDEAL)
        for kind, settings, msg in [
            ("ai", {}, "Write the question Pana should answer."),
            ("ai", {"question": "x" * 1001}, "Use 1,000 characters or fewer for the question."),
            (
                "ai",
                {"question": "OK?"},
                "Choose the kind of answer: text, number, yes or no, or one of a list.",
            ),
            ("ai", {**QUESTION, "answer": "choice", "choices": ["a"]}, "Add at least two choices."),
            (
                "ai",
                {**QUESTION, "answer": "choice", "choices": ["a", " a "]},
                "Add at least two choices.",
            ),
            ("fit_score", {}, "Describe your ideal customer."),
            (
                "fit_score",
                {"ideal_customer": "x" * 2001},
                "Use 2,000 characters or fewer for the ideal customer.",
            ),
        ]:
            self.error(self.add_column("Bad", kind, settings), msg)
            self.error(self.change(3 if kind == "ai" else 4, "Bad", settings), msg)

    def test_manual_answers_are_protected_until_cleared(self) -> None:
        self.add()
        for idx, (kind, settings, bad, good, error) in enumerate(
            [
                ("ai", QUESTION, "perhaps", "Yes", "Choose yes or no."),
                ("ai", {**QUESTION, "answer": "number"}, "NaN", "10", "Enter a number."),
                (
                    "ai",
                    {**QUESTION, "answer": "choice", "choices": ["A", "B"]},
                    "C",
                    "A",
                    "Choose one of: A, B.",
                ),
                ("fit_score", IDEAL, "No", "No fit", "Choose Fit, Maybe or No fit."),
            ],
            3,
        ):
            self.add_column(str(idx), kind, settings)
            self.error(
                self.add("other.example", **{str(idx): good}), "Add values for data columns only."
            )
            self.error(self.edit(idx, bad), error)
            self.assertTrue(self.edit(idx, good)["ok"])
            self.assertTrue(self.rows()["items"][0]["cells"][str(idx)]["by_hand"])
            self.assertTrue(self.change(idx, "changed" + str(idx), settings)["ok"])
            self.assertTrue(self.cell(idx)["by_hand"])
            self.assertEqual(self.cell(idx)["value"], good)
            self.assertTrue(self.edit(idx, "")["ok"])
            self.assertFalse(self.cell(idx)["by_hand"])

    def test_saved_positions_ignore_drafts_and_repeated_saves(self) -> None:
        self.add_column("A", "ai", QUESTION)
        self.add_column("B", "fit_score", IDEAL)
        self.add_column("C")
        self.error(self.event("column_moved", id=1, position=4), "Use a position from 1 to 3.")
        for i in (4, 3, 4, 2):
            self.assertEqual(self.event("column_saved", id=i), {"ok": True})
        self.assertEqual(
            [(c["id"], c["position"], c["draft"]) for c in self.cols()],
            [(1, 1, False), (2, 2, False), (5, 3, False), (4, 4, False), (3, 5, False)],
        )
        self.error(self.event("column_saved", id=6), "That column no longer exists.")


class ColumnRuns(ResearchTable):
    def setUp(self) -> None:
        super().setUp()
        self.add_column("Sells", "ai", QUESTION)

    def seed(self, n: int) -> None:
        for i in range(1, n + 1):
            self.assertTrue(self.add(f"clinic{i}.example", f"Clinic {i}")["ok"])

    def preview(self, **overrides: object) -> dict[str, Any]:
        return self.query(
            "run_preview",
            **{"column_id": 3, "scope": "test", "row_ids": "[]", "redo": "false", **overrides},
        )

    def start(self, count: int, **overrides: object) -> dict[str, Any]:
        return self.event(
            "run_started",
            **{
                "column_id": 3,
                "scope": "test",
                "row_ids": "[]",
                "redo": False,
                "expected_rows": count,
                "expected_cost": 0,
                **overrides,
            },
        )

    def claim(self, limit: int = 10, run_id: int = 1) -> dict[str, Any]:
        return self.event("work_claimed", run_id=run_id, limit=limit)

    def submit(self, *answers: dict[str, Any], run_id: int = 1) -> dict[str, Any]:
        return self.event("answers_saved", run_id=run_id, answers=json.dumps(answers))

    def run_info(self, index: int = 0) -> dict[str, Any]:
        items: list[dict[str, Any]] = self.query("list_runs", table_id=1)["items"]
        return items[index]


class Preview(ColumnRuns):
    def test_scope_errors_are_identical_on_start(self) -> None:
        cases: list[tuple[dict[str, Any], str]] = [
            ({"scope": "other"}, "Choose test, selected or all."),
            ({"column_id": 5}, "That column no longer exists."),
            ({"column_id": 1}, "Data columns have nothing to run."),
            (
                {"scope": "selected", "row_ids": "[1]"},
                "Save the column before running more than the 5 test rows.",
            ),
            ({"scope": "all"}, "Save the column before running more than the 5 test rows."),
        ]
        for fields, message in cases:
            self.error(self.preview(**fields), message)
            self.error(self.start(1, **fields), message)
        self.event("column_saved", id=3)
        for ids, msg in [
            ("[]", "Choose at least one row."),
            (json.dumps([1] * 501), "Select up to 500 rows, or run all."),
        ]:
            self.error(self.preview(scope="selected", row_ids=ids), msg)
            self.error(self.start(1, scope="selected", row_ids=ids), msg)

    def test_six_conditions(self) -> None:
        self.seed(3)
        self.add_column("People", "number")
        self.edit(4, "10")
        self.edit(4, "2", row=2)
        for op, count in [
            ("is", 1),
            ("is_not", 2),
            ("is_empty", 1),
            ("is_not_empty", 2),
            ("less_than", 1),
            ("greater_than", 1),
        ]:
            rule = {"column_id": 4, "op": op, "value": "10.0" if op in ("is", "is_not") else "5"}
            self.assertTrue(self.change(3, "Sells", QUESTION, rule)["ok"])
            self.assertEqual(
                self.preview(),
                {
                    "ok": True,
                    "rows": count,
                    "skipped": [{"reason": "Only run if not met", "count": 3 - count}],
                    "max_cost": 0,
                    "budget_left": None,
                    "calls": {"checks": 0, "lookups": 0},
                    "unpaid": "",
                },
            )

    def test_selected_all_and_test(self) -> None:
        self.seed(103)
        self.event("column_saved", id=3)
        self.edit(3, "Yes")
        self.assertEqual(self.preview()["rows"], 5)
        for redo in ("true", "false"):
            with self.subTest(redo=redo):
                selection = self.preview(scope="selected", row_ids="[3,3,1,104]", redo=redo)
                self.assertEqual(selection["rows"], 1)
                self.assertEqual(selection["skipped"], [{"reason": "Changed by hand", "count": 1}])
                all_rows = self.preview(scope="all", redo=redo)
                self.assertEqual(all_rows["rows"], 100)
                self.assertEqual(
                    all_rows["skipped"],
                    [
                        {"reason": "Changed by hand", "count": 1},
                        {"reason": "Over 100 rows per run", "count": 2},
                    ],
                )
        self.assertEqual(self.query("pending_work")["items"], [])


class Start(ColumnRuns):
    def test_approval_matches_rows_inputs_and_question_even_with_the_same_count(self) -> None:
        self.seed(6)
        changed = "The rows to run changed. Check the confirmation again."
        with patch("app.notify_owner") as wake:
            reviewed = self.preview(row_ids='{"ids":[]}')["reviewed_rows"]
            self.edit(3, "No")
            self.assertEqual(self.preview()["rows"], 5)
            self.error(self.start(5, row_ids=reviewed), changed)
            reviewed = self.preview(row_ids='{"ids":[]}')["reviewed_rows"]
            self.edit(1, "New name", row=3)
            self.error(self.start(5, row_ids=reviewed), changed)
            reviewed = self.preview(row_ids='{"ids":[]}')["reviewed_rows"]
            self.change(3, "Sells", {**QUESTION, "question": "Schools?"})
            self.error(self.start(5, row_ids=reviewed), changed)
            wake.assert_not_called()
            self.assertEqual(self.query("list_runs", table_id=1)["items"], [])
            reviewed = self.preview(row_ids='{"ids":[]}')["reviewed_rows"]
            self.assertEqual(self.start(5, row_ids=reviewed)["rows"], 5)
            self.assertEqual([item["row_id"] for item in self.claim()["items"]], [2, 3, 4, 5, 6])
            wake.assert_called_once()

    def test_confirmed_count_and_cost_are_checked_before_waking(self) -> None:
        with patch("app.notify_owner") as wake:
            self.error(self.start(0), "No rows need this column right now.")
            self.seed(2)
            self.error(self.start(1), "The rows to run changed. Check the confirmation again.")
            self.error(
                self.start(2, expected_cost=0.01), "The cost changed. Check the confirmation again."
            )
            wake.assert_not_called()
            self.assertEqual(self.start(2), {"ok": True, "run_id": 1, "rows": 2})
            busy = "This table already has a run in progress. Stop it or wait for it to finish."
            self.error(self.start(2), busy)
            self.error(
                self.event(
                    "company_search_started",
                    table_id=1,
                    description="Clinics",
                    max_rows=10,
                    try_treg=False,
                    expected_cost=0,
                ),
                busy,
            )
            wake.assert_called_once_with(
                "Pana Leads has research waiting. Call the pending_work query of "
                "com.juanelojga.leads and work through it."
            )
        run = self.run_info()
        self.assertEqual((run["column_id"], run["column_name"], run["scope"]), (3, "Sells", "test"))
        self.assertEqual(self.query("pending_work")["items"][0]["column_name"], "Sells")
        self.error(
            self.event("companies_found", run_id=1, companies="[]", done=True),
            "That run is not a company search.",
        )

    def test_queued_in_table_order_and_failed_wake_can_resume(self) -> None:
        self.seed(7)
        self.edit(3, "Yes", row=2)
        with patch("app.notify_owner", side_effect=OSError):
            self.assertEqual(self.start(5), {"ok": True, "run_id": 1, "rows": 5})
        self.assertTrue(self.run_info()["stalled"])
        self.assertEqual(self.run_info()["row_ids"], [1, 3, 4, 5, 6])
        self.assertEqual(self.cell(3)["state"], "queued")
        rows = self.rows(filters='[{"column_id":3,"op":"state_is","value":"queued"}]')["items"]
        self.assertEqual([r["id"] for r in rows], [1, 3, 4, 5, 6])
        self.assertTrue(all(r["cells"]["3"]["state"] == "queued" for r in rows))
        self.error(self.edit(3, "No"), "Wait for the run to finish this cell, or stop the run.")
        self.error(self.event("column_removed", id=3), "Stop this column's run before removing it.")
        self.assertEqual(self.event("rows_removed", table_id=1, row_ids="[1,2,3]")["removed"], 3)
        self.assertEqual(self.run_info()["left"], 3)
        self.event("rows_removed", table_id=1, row_ids="[4,5,6]")
        self.assertEqual(self.run_info()["state"], "finished")
        self.assertEqual(self.query("pending_work")["items"], [])

    def test_run_maximum(self) -> None:
        self.seed(102)
        self.event("column_saved", id=3)
        self.assertEqual(self.start(100, scope="all"), {"ok": True, "run_id": 1, "rows": 100})
        self.assertEqual(
            self.rows(filters='[{"column_id":3,"op":"state_is","value":"queued"}]')["matching"], 100
        )


class Claims(ColumnRuns):
    def test_expiry_is_visible_without_a_fourth_claim_or_wake(self) -> None:
        self.seed(1)
        with patch("app.now") as clock:
            clock.return_value = "2026-05-01T00:00:00.000Z"
            self.start(1)
            for minute in (0, 10, 20):
                clock.return_value = f"2026-05-01T00:{minute:02}:00.000Z"
                self.assertEqual(self.cell(3)["state"], "queued")
                self.assertEqual(self.claim()["items"][0]["row_id"], 1)
            clock.return_value = "2026-05-01T00:30:00.000Z"
            self.assertEqual(self.rows()["items"][0]["cells"]["3"]["state"], "failed")
            self.assertEqual(self.query("pending_work")["items"], [])
            run = self.run_info()
            self.assertEqual((run["state"], run["failed"], run["left"]), ("finished", 1, 0))
            self.assertEqual(self.query("list_tables")["items"][0]["last_run"]["state"], "finished")
            clock.return_value = "2026-05-01T00:30:05.000Z"
            self.assertEqual(self.run_info(), run)
            self.error(self.event("run_stopped", id=1), "That run already finished.")
            self.error(self.event("run_resumed", id=1), "That run already finished.")
            self.assertEqual(self.preview()["rows"], 1)
            self.assertEqual(self.start(1)["run_id"], 2)

    def test_expired_claim_cannot_be_revived_by_stop(self) -> None:
        self.seed(2)
        with patch("app.now") as clock:
            clock.return_value = "2026-05-01T00:00:00.000Z"
            self.start(2)
            for minute in (0, 10, 20):
                clock.return_value = f"2026-05-01T00:{minute:02}:00.000Z"
                self.assertEqual(self.claim(1)["items"][0]["row_id"], 1)
            clock.return_value = "2026-05-01T00:30:00.000Z"
            self.assertEqual(self.event("run_stopped", id=1)["left"], 1)
            self.assertEqual(self.event("run_resumed", id=1)["left"], 1)
            self.assertEqual([r["row_id"] for r in self.claim()["items"]], [2])
            self.assertEqual(self.cell(3)["state"], "failed")

    def test_claims_include_values_and_are_disjoint(self) -> None:
        self.seed(12)
        self.event("column_saved", id=3)
        self.add_column("Note")
        self.edit(4, "North")
        self.event("column_hidden", id=4, hidden=True)
        self.start(12, scope="all")
        self.error(self.claim(11), "Claim 1 to 10 rows at a time.")
        batch = self.claim()
        self.assertEqual((batch["kind"], len(batch["items"]), batch["left"]), ("column", 10, 12))
        self.assertEqual(batch["column"], {"id": 3, "name": "Sells", "type": "ai", **QUESTION})
        self.assertEqual(
            batch["items"][0],
            {
                "work_id": 1,
                "row_id": 1,
                "values": {"Name": "Clinic 1", "Domain": "clinic1.example", "Note": "North"},
            },
        )
        self.assertEqual(self.rows()["items"][0]["cells"]["3"]["state"], "working")
        self.assertEqual(
            self.rows(filters='[{"column_id":3,"op":"state_is","value":"working"}]')["matching"], 10
        )
        self.error(self.edit(3, "Yes"), "Wait for the run to finish this cell, or stop the run.")
        self.assertEqual([i["work_id"] for i in self.claim()["items"]], [11, 12])
        self.assertEqual(self.claim()["items"], [])
        self.event("run_stopped", id=1)
        self.error(self.claim(), "That run is stopped.")

    def test_test_run_keeps_confirmed_version_of_question(self) -> None:
        self.seed(2)
        self.add_column("Fit", "fit_score", IDEAL)
        self.start(2, column_id=4)
        self.change(4, "Other", {"ideal_customer": "Schools"})
        self.assertEqual(
            self.claim(1)["column"], {"id": 4, "name": "Fit", "type": "fit_score", **IDEAL}
        )
        self.event("rows_removed", table_id=1, row_ids="[2]")
        self.assertEqual(self.claim()["items"], [])

    def test_unanswered_claim_fails_after_three_timeouts(self) -> None:
        self.seed(1)
        with patch("app.now") as clock:
            clock.return_value = "2026-05-01T00:00:00.000Z"
            self.start(1)
            for minute in (0, 10, 20):
                clock.return_value = f"2026-05-01T00:{minute:02}:00.000Z"
                self.assertEqual(self.claim()["items"][0]["row_id"], 1)
                clock.return_value = f"2026-05-01T00:{minute + 9:02}:59.999Z"
                self.assertEqual(self.claim()["items"], [])
            clock.return_value = "2026-05-01T00:30:00.000Z"
            self.assertEqual(self.cell(3)["state"], "failed")
            run = self.run_info()
            self.assertEqual(
                (run["state"], run["failed"], run["done"], run["left"]), ("finished", 1, 0, 0)
            )
            self.assertEqual(run["finished_at"], clock.return_value)
            clock.return_value = "2026-05-01T00:42:00.000Z"
            self.error(self.claim(), "That run already finished.")
            self.assertEqual(
                self.submit(reply(1))["rejected"],
                [{"work_id": 1, "error": "That work was not claimed."}],
            )
            self.assertEqual(self.cell(3)["date"], run["finished_at"])
            self.assertEqual(self.run_info(), run)
            self.assertEqual(self.preview()["rows"], 1)

    def test_staggered_claims_keep_their_own_expiration_dates(self) -> None:
        self.seed(2)
        with patch("app.now") as clock:
            clock.return_value = "2026-05-01T00:00:00.000Z"
            self.start(2)
            for minute in (0, 10, 20):
                for i in (0, 1):
                    clock.return_value = f"2026-05-01T00:{minute + i:02}:00.000Z"
                    self.assertEqual(self.claim(1)["items"][0]["row_id"], i + 1)
            clock.return_value = "2026-05-01T00:30:00.000Z"
            first = self.cell(3)
            self.assertEqual(first["date"], clock.return_value)
            self.assertEqual(self.run_info()["left"], 1)
            clock.return_value = "2026-05-01T00:39:00.000Z"
            self.assertEqual(self.cell(3), first)
            self.assertEqual(self.cell(3, 2)["date"], "2026-05-01T00:31:00.000Z")
            self.assertEqual(self.run_info()["finished_at"], self.cell(3, 2)["date"])


def reply(work_id: int, value: object = "Yes", **overrides: object) -> dict[str, Any]:
    return {
        "work_id": work_id,
        "value": value,
        "source": "https://clinic.example/products",
        "note": "Public clients listed",
        "not_found": False,
        **overrides,
    }


class Answers(ColumnRuns):
    def test_partial_save_correction_and_retry(self) -> None:
        self.seed(5)
        self.start(5)
        self.claim(4)
        result = self.submit(
            reply(1),
            reply(2, ""),
            reply(3, "", source="", not_found=True),
            reply(4, source="javascript:bad"),
            reply(5),
            reply(6),
        )
        self.assertEqual(
            result,
            {
                "ok": True,
                "saved": 2,
                "already_saved": 0,
                "rejected": [
                    {"work_id": 2, "error": "Answer yes or no."},
                    {
                        "work_id": 4,
                        "error": "Give a source link that starts with http:// or https://.",
                    },
                    {"work_id": 5, "error": "That work was not claimed."},
                    {"work_id": 6, "error": "That work was not claimed."},
                ],
                "left": 3,
                "finished": False,
            },
        )
        self.assertEqual(self.cell(3, 2)["state"], "working")
        self.assertEqual(self.cell(3, 3)["state"], "not_found")
        self.assertEqual(self.cell(3, 5)["state"], "queued")
        saved = self.cell(3)
        self.assertEqual(
            (saved["state"], saved["value"], saved["source"], saved["note"], saved["by_hand"]),
            ("done", "Yes", reply(1)["source"], "Public clients listed", False),
        )
        self.assertTrue(saved["date"].endswith("Z"))
        self.assertEqual(self.claim()["items"][0]["work_id"], 5)
        self.assertEqual(
            self.submit(reply(1, "No"), reply(2, "No"), reply(4), reply(5)),
            {
                "ok": True,
                "saved": 3,
                "already_saved": 1,
                "rejected": [],
                "left": 0,
                "finished": True,
            },
        )
        self.assertEqual(self.submit(reply(1, "No"))["already_saved"], 1)
        self.assertEqual(self.cell(3), saved)
        run = self.run_info()
        self.assertEqual((run["state"], run["done"], run["failed"]), ("finished", 5, 0))
        self.assertEqual(self.preview()["skipped"], [{"reason": "Already answered", "count": 5}])
        self.error(self.start(0), "No rows need this column right now.")
        self.assertEqual(self.preview(redo=True)["rows"], 5)
        self.assertTrue(self.start(5, redo=True)["ok"])

    def test_validate_each_answer_type(self) -> None:
        self.seed(1)
        for i, (kind, settings, bad, good, msg) in enumerate(
            [
                (
                    "ai",
                    {"question": "How many?", "answer": "number"},
                    "inf",
                    42,
                    "Answer with a number.",
                ),
                (
                    "ai",
                    {"question": "Size", "answer": "choice", "choices": ["S", "L"]},
                    "M",
                    "L",
                    "Answer with one of: S, L.",
                ),
                (
                    "ai",
                    {"question": "Where?", "answer": "text"},
                    "x" * 5001,
                    "MX",
                    "Use 5,000 characters or fewer for the answer.",
                ),
                ("fit_score", IDEAL, "Yes", "Maybe", "Answer Fit, Maybe or No fit."),
            ],
            1,
        ):
            self.add_column(str(i), kind, settings)
            self.start(1, column_id=i + 3)
            self.claim(run_id=i)
            self.assertEqual(
                self.submit(reply(i, bad), run_id=i)["rejected"], [{"work_id": i, "error": msg}]
            )
            if kind == "fit_score":
                for note in ("", "x" * 201, "yes\nno"):
                    self.assertEqual(
                        self.submit(reply(i, good, note=note), run_id=i)["rejected"],
                        [
                            {
                                "work_id": i,
                                "error": "Give a one-line reason of 200 characters or fewer.",
                            }
                        ],
                    )
            self.assertTrue(self.submit(reply(i, good), run_id=i)["finished"])
            self.assertEqual(self.cell(i + 3)["value"], str(good))

    def test_invalid_batches_and_deleted_rows(self) -> None:
        self.error(self.submit(reply(1)), "That run no longer exists.")
        self.seed(2)
        self.start(2)
        self.claim()
        for raw in ("{}", "oops"):
            self.error(
                self.event("answers_saved", run_id=1, answers=raw),
                "Couldn't read the answers. Send a JSON list.",
            )
        self.error(self.submit(), "Send 1 to 10 answers at a time.")
        self.error(self.submit(*[reply(1)] * 11), "Send 1 to 10 answers at a time.")
        self.event("rows_removed", table_id=1, row_ids="[1]")
        result = self.submit(reply(1), reply(2))
        self.assertEqual(
            result["rejected"], [{"work_id": 1, "error": "That row no longer exists."}]
        )
        self.assertTrue(result["finished"])
        self.assertEqual(self.run_info()["total"], 1)


class Interruptions(ColumnRuns):
    def test_reviewed_resume_rechecks_the_same_run_in_the_event(self) -> None:
        self.seed(2)
        self.start(2)
        self.event("run_stopped", id=1)

        def review() -> str:
            return json.dumps({"resume": 1, "revision": self.run_info()["resume_revision"]})

        approval = review()
        self.edit(1, "New name", row=2)
        with patch("app.notify_owner") as wake:
            self.error(
                self.start(2, row_ids=approval),
                "The run changed. Check its progress before resuming.",
            )
            self.assertEqual(self.run_info()["state"], "stopped")
            wake.assert_not_called()
            self.assertEqual(self.start(2, row_ids=review()), {"ok": True, "run_id": 1, "rows": 2})
            wake.assert_called_once()
        self.assertEqual(len(self.query("list_runs", table_id=1)["items"]), 1)
        self.assertEqual(self.claim()["items"][-1]["values"]["Name"], "New name")

    def test_resume_reports_the_original_request_and_excludes_manual_answers(self) -> None:
        self.seed(2)
        self.start(2)
        self.claim()
        self.event("run_stopped", id=1)
        self.change(3, "Buying", {**QUESTION, "question": "Did they buy last year?"})
        self.edit(3, "Yes", row=2)
        run = self.run_info()
        self.assertEqual(
            (run["column_name"], run["description"], run["left"]),
            ("Sells", QUESTION["question"], 1),
        )
        self.edit(1, "Updated", row=1)
        self.assertNotEqual(run["resume_revision"], self.run_info()["resume_revision"])
        self.assertEqual(self.event("run_resumed", id=1)["left"], 1)
        claim = self.claim()
        self.assertEqual(claim["column"]["question"], QUESTION["question"])
        self.assertEqual([item["row_id"] for item in claim["items"]], [1])

    def test_stop_holds_when_every_row_is_already_claimed(self) -> None:
        self.seed(5)
        self.start(5)
        self.assertEqual(len(self.claim()["items"]), 5)
        self.assertEqual(self.event("run_stopped", id=1), {"ok": True, "left": 5})
        self.error(self.submit(*(reply(i) for i in range(1, 6))), "That run is stopped.")
        run = self.run_info()
        self.assertEqual((run["state"], run["done"], run["left"]), ("stopped", 0, 5))
        self.assertEqual([self.cell(3, r)["state"] for r in range(1, 6)], ["empty"] * 5)
        self.assertEqual(self.query("pending_work")["items"], [])
        self.assertEqual(self.event("run_resumed", id=1)["left"], 5)
        self.assertEqual(len(self.claim()["items"]), 5)
        self.assertTrue(self.submit(*(reply(i) for i in range(1, 6)))["finished"])

    def test_stop_including_in_flight_reply_and_resume(self) -> None:
        self.seed(5)
        self.start(5)
        self.claim(3)
        self.submit(reply(1))
        previous = self.cell(3)
        self.assertEqual(self.event("run_stopped", id=1), {"ok": True, "left": 4})
        self.assertEqual(self.cell(3), previous)
        self.assertEqual(self.cell(3, 2)["state"], "empty")
        self.assertEqual(self.cell(3, 4)["state"], "empty")
        self.error(self.submit(reply(2, "No")), "That run is stopped.")
        self.assertEqual(self.cell(3, 2)["state"], "empty")
        self.assertEqual(self.run_info()["state"], "stopped")
        self.error(self.claim(), "That run is stopped.")
        with patch("app.notify_owner") as wake:
            self.assertEqual(self.event("run_resumed", id=1), {"ok": True, "left": 4})
            wake.assert_called_once()
        self.assertEqual(
            [self.cell(3, r)["state"] for r in range(1, 6)],
            ["done", "queued", "queued", "queued", "queued"],
        )
        self.assertEqual([i["row_id"] for i in self.claim()["items"]], [2, 3, 4, 5])
        self.assertTrue(self.submit(reply(2), reply(3), reply(4), reply(5))["finished"])
        self.assertEqual(self.cell(3), previous)
        self.error(self.event("run_resumed", id=1), "That run already finished.")

    def test_stopping_a_redo_restores_original_sources(self) -> None:
        self.seed(2)
        self.start(2)
        self.claim()
        self.submit(reply(1), reply(2))
        before = self.rows()["items"]
        self.start(2, redo=True)
        self.claim(1, run_id=2)
        self.event("run_stopped", id=2)
        self.assertEqual(self.rows()["items"], before)
        self.assertTrue(self.edit(3, "No")["ok"])
        self.error(self.submit(reply(3), run_id=2), "That run is stopped.")
        self.assertEqual(self.event("run_resumed", id=2)["left"], 1)
        self.assertEqual(
            self.submit(reply(3), run_id=2)["rejected"],
            [{"work_id": 3, "error": "This cell was changed by hand."}],
        )
        self.assertTrue(self.cell(3)["by_hand"])
        self.assertEqual(self.cell(3)["value"], "No")
        self.assertEqual([item["row_id"] for item in self.claim(run_id=2)["items"]], [2])
        self.event("run_stopped", id=2)
        self.assertTrue(self.event("column_removed", id=3)["ok"])

    def test_new_job_replaces_overlapping_stopped_work(self) -> None:
        self.seed(2)
        self.start(2)
        self.claim()
        self.event("run_stopped", id=1)
        self.event("column_saved", id=3)
        self.start(1, scope="selected", row_ids="[1]")
        self.error(
            self.event("run_resumed", id=1),
            "This table already has a run in progress. Stop it or wait for it to finish.",
        )
        item = self.claim(run_id=2)["items"][0]
        self.submit(reply(item["work_id"], "No"), run_id=2)
        self.error(self.submit(reply(1)), "That run is stopped.")
        self.assertEqual(self.event("run_resumed", id=1)["left"], 1)
        self.assertEqual(self.submit(reply(1))["saved"], 0)
        self.assertEqual(self.cell(3)["value"], "No")
        self.assertEqual([i["row_id"] for i in self.claim()["items"]], [2])

    def test_resume_stalled_claim(self) -> None:
        self.seed(1)
        with patch("app.now") as clock:
            clock.return_value = "2026-05-01T00:00:00.000Z"
            self.start(1)
            self.claim()
            self.error(self.event("run_resumed", id=1), "That run is still going.")
            clock.return_value = "2026-05-01T00:10:00.000Z"
            self.assertTrue(self.run_info()["stalled"])
            with patch("app.notify_owner") as wake:
                self.assertEqual(self.event("run_resumed", id=1)["left"], 1)
                wake.assert_called_once()
            self.assertFalse(self.run_info()["stalled"])
            self.assertEqual(self.cell(3)["state"], "queued")
            self.assertEqual(len(self.claim()["items"]), 1)


class Duplicate(ColumnRuns):
    def test_copy_remaps_settings_and_keeps_sources_without_work(self) -> None:
        self.seed(4)
        self.add_column("Fit", "fit_score", IDEAL)
        self.event("column_saved", id=4)
        self.event("column_moved", id=4, position=1)
        self.event("column_hidden", id=2, hidden=True)
        self.change(3, "Sells", QUESTION, {"column_id": 4, "op": "is", "value": "Fit"})
        self.edit(4, "Maybe", row=4)
        self.start(3, column_id=4)
        self.claim(2)
        self.submit(reply(1, "Fit"))
        self.assertEqual(
            self.event("table_duplicated", id=1, name="Hospitals v2"), {"ok": True, "id": 2}
        )
        copy = self.cols(2)
        mapping = {a["id"]: b["id"] for a, b in zip(self.cols(), copy, strict=True)}
        for original, twin in zip(self.cols(), copy, strict=True):
            self.assertNotEqual(original["id"], twin["id"])
            if original["only_run_if"]:
                original["only_run_if"]["column_id"] = mapping[4]
            self.assertEqual({**original, "id": mapping[original["id"]]}, twin)
        rows = self.rows(2)["items"]
        for i, row in enumerate(rows):
            original_cells = self.rows()["items"][i]["cells"]
            self.assertEqual(
                row["cells"],
                {
                    str(mapping[int(k)]): v
                    for k, v in original_cells.items()
                    if v["state"] == "done"
                },
            )
        self.assertEqual(self.query("list_runs", table_id=2)["items"], [])
        self.assertEqual(self.preview(column_id=mapping[3])["rows"], 1)
        self.edit(mapping[4], "No fit", row=rows[0]["id"])
        self.assertEqual(self.cell(4)["value"], "Fit")
        self.edit(1, "New Name")
        self.assertEqual(self.cell(mapping[1], row=rows[0]["id"])["value"], "Clinic 1")
        self.assertEqual(self.query("pending_work")["items"][0]["left"], 2)

    def test_copy_omits_queued_redo_and_accepts_people(self) -> None:
        self.seed(1)
        self.start(1)
        self.claim()
        self.submit(reply(1))
        self.start(1, redo=True)
        self.event("table_duplicated", id=1, name="Work")
        self.assertEqual(len(self.rows(2)["items"][0]["cells"]), 2)
        self.event("table_created", kind="people", name="Contacts")
        self.event("row_added", table_id=3, values='{"7":"River"}')
        self.event("table_duplicated", id=3, name="Copy")
        name = next(c["id"] for c in self.cols(4) if c["builtin"] == "name")
        self.assertEqual(self.rows(4)["items"][0]["cells"][str(name)]["value"], "River")
        self.error(
            self.event("table_duplicated", id=9, name="Missing"), "That table no longer exists."
        )
        self.error(self.event("table_duplicated", id=1, name=" "), "Enter a table name.")
        self.error(
            self.event("table_duplicated", id=1, name="x" * 201),
            "Use 200 characters or fewer for the table name.",
        )


class Boundaries(ColumnRuns):
    def test_non_data_values_rejected_before_missing_builtins(self) -> None:
        self.error(
            self.event("row_added", table_id=1, values='{"3":"No"}'),
            "Add values for data columns only.",
        )

    def test_in_flight_reply_arriving_immediately_after_resume(self) -> None:
        self.seed(2)
        self.start(2)
        self.claim(1)
        self.event("run_stopped", id=1)
        self.event("run_resumed", id=1)
        result = self.submit(reply(1), reply(2))
        self.assertEqual(result["saved"], 1)
        self.assertEqual(
            result["rejected"], [{"work_id": 2, "error": "That work was not claimed."}]
        )
        self.assertEqual([r["row_id"] for r in self.claim()["items"]], [2])
