"""Shared research, isolated assignment, frozen work and the recipient of the report."""

import json
from pathlib import Path
from typing import Any
from unittest.mock import patch

import treg
from test_access import ADMIN, EDITOR, OTHER_WORKER, PRIVATE, READ_ONLY, VIEWER, Shared
from test_messages import BRIEF
from test_people import PEOPLE
from test_treg import MOCK, candidate, foreground

SEARCH: dict[str, Any] = {
    "table_id": 1,
    "description": "Hospitals",
    "max_rows": 2,
    "try_treg": False,
    "expected_cost": 0,
}
ANSWER = {"value": "North", "source": "https://atlas.example/region"}
COMPANY = {"name": "Atlas", "domain": "atlas.example", "source": "https://atlas.example"}
UNKNOWN = "unlisted@team.example"


class Research(Shared):
    def setUp(self) -> None:
        super().setUp()
        self.grant()
        self.grant("viewer", VIEWER)
        Path(self.data, "full_access.json").write_text(json.dumps([ADMIN]))

    def begin_as(self, col: int, who: str = EDITOR, *, redo: bool = False) -> dict[str, Any]:
        args: dict[str, Any] = {
            "column_id": col,
            "scope": "test",
            "row_ids": '{"ids":[]}',
            "redo": redo,
        }
        plan = self.guest("run_preview", who=who, **args)
        return self.guest(
            "guest_run_started",
            who=who,
            **{**args, "row_ids": plan["reviewed_rows"]},
            expected_rows=plan["rows"],
            expected_cost=plan["max_cost"],
        )

    def column_run(self) -> int:
        self.add()
        self.add("place.example", "Place")
        col = self.add_column("Area", "ai", {"question": "Where?", "answer": "text"})["id"]
        return int(self.begin_as(col)["run_id"])

    def take(self, run: int, who: str = EDITOR) -> dict[str, Any]:
        return self.guest("work_claimed", run_id=run, limit=10, who=who)

    def save_as(self, run: int, answer: dict[str, Any], who: str = EDITOR) -> dict[str, Any]:
        return self.guest("answers_saved", run_id=run, answers=json.dumps([answer]), who=who)

    def test_only_worker_can_claim_or_submit_and_no_cross_wake(self) -> None:
        with patch("app.notify_owner") as notify:
            run = self.column_run()
            notify.assert_not_called()
            self.assertTrue(self.event("table_created", name="Private", kind="companies")["ok"])
            self.event("company_search_started", **{**SEARCH, "table_id": 2})
            notify.assert_called_once()
        self.assertEqual(self.guest("pending_work", who=VIEWER)["items"], [])
        self.assertEqual(self.guest("pending_work")["items"][0]["run_id"], run)
        self.assertNotIn("Private", json.dumps(self.guest("pending_work")))
        self.assertEqual([r["run_id"] for r in self.query("pending_work")["items"]], [2])
        self.assertEqual(self.guest("pending_work", who=ADMIN), self.query("pending_work"))
        last = self.history(1)
        self.assertEqual((last["started_by"], last["worker"]), (EDITOR, EDITOR))
        self.error(self.claim(run), OTHER_WORKER)
        self.error(self.take(run, ADMIN), OTHER_WORKER)
        self.error(self.take(run, VIEWER), OTHER_WORKER)
        self.error(self.take(run, UNKNOWN), PRIVATE)
        self.error(self.take(1000, UNKNOWN), PRIVATE)
        self.error(self.take(2), PRIVATE)
        work = self.take(run)["items"]
        self.assertEqual(len(work), 2)
        self.assertEqual(self.take(run)["items"], [])
        answer = {**ANSWER, "work_id": work[0]["work_id"]}
        self.error(self.save(run, answer), OTHER_WORKER)
        self.assertEqual(self.save_as(run, answer)["saved"], 1)
        self.assertEqual(self.save_as(run, answer)["already_saved"], 1)
        self.error(self.guest("run_stopped", id=run, who=VIEWER), READ_ONLY)
        self.error(self.guest("run_stopped", id=run, who=UNKNOWN), PRIVATE)
        self.assertEqual(self.event("run_stopped", id=run)["left"], 1)
        self.assertEqual(self.guest("run_stopped", id=run)["left"], 1)
        self.assertEqual(self.cell(3)["value"], "North")
        late = {**ANSWER, "work_id": work[1]["work_id"]}
        self.error(self.save_as(run, late), "That run is stopped.")
        self.grant("editor", VIEWER)
        with patch("app.notify_owner") as notify:
            self.assertEqual(self.guest("guest_run_resumed", id=run, who=VIEWER)["left"], 1)
            notify.assert_not_called()
        self.assertEqual(self.guest("pending_work")["items"], [])
        self.assertEqual(self.history(1)["worker"], VIEWER)
        self.error(self.save_as(run, late), OTHER_WORKER)
        self.assertEqual(
            self.save_as(run, late, VIEWER)["rejected"][0]["error"], "That work was not claimed."
        )
        self.assertEqual(len(self.take(run, VIEWER)["items"]), 1)
        with patch("app.now", return_value="2026-12-30T10:00:00.000Z"):
            self.assertTrue(self.save_as(run, late, VIEWER)["finished"])
        with patch("app.now", return_value="2026-12-30T11:00:00.000Z"):
            self.assertEqual(self.guest("pending_work", who=VIEWER)["finished"], [])
            finish = self.guest("pending_work")["finished"][0]
            self.assertEqual(
                (finish["run_id"], finish["done"], finish["failed"], finish["real_cost"]),
                (run, 2, 0, 0),
            )
        with patch("app.now", return_value="2026-12-30T11:00:00.001Z"):
            self.assertEqual(self.guest("pending_work")["finished"], [])

    def test_guest_search_changes_hands_and_full_access_is_owner_work(self) -> None:
        with patch("app.notify_owner") as notify:
            run = self.guest("guest_company_search_started", **SEARCH)["run_id"]
            notify.assert_not_called()
            self.assertEqual(self.take(run)["wanted"], 2)
            self.assertEqual(self.take(run)["wanted"], 0)
            args = {"run_id": run, "companies": json.dumps([COMPANY]), "done": False}
            self.error(self.event("companies_found", **args), OTHER_WORKER)
            self.assertEqual(self.guest("companies_found", **args)["added"], 1)
            self.assertEqual(self.guest("companies_found", **args)["duplicates"], 1)
            self.event("run_stopped", id=run)
            self.assertTrue(self.guest("run_resumed", who=ADMIN, id=run)["ok"])
            notify.assert_called_once()
            self.error(self.guest("companies_found", **args), OTHER_WORKER)
            self.assertEqual(self.history(1)["started_by"], EDITOR)
            self.assertEqual(self.history(1)["worker"], "owner")
            self.assertEqual(self.claim(run)["wanted"], 1)
            self.assertTrue(
                self.event("companies_found", run_id=run, companies="[]", done=True)["finished"]
            )
            self.assertEqual(self.guest("pending_work")["finished"][0]["done"], 1)
            self.assertEqual(self.query("pending_work")["finished"], [])
            self.guest("company_search_started", who=ADMIN, **SEARCH)
            self.assertEqual(notify.call_count, 2)
            self.assertEqual(self.history(1)["started_by"], "owner")
            self.assertEqual(self.history(1)["worker"], "owner")

    def test_stale_owner_route_cannot_queue_silent_guest_work(self) -> None:
        self.grant(who=ADMIN)
        Path(self.data, "full_access.json").write_text("[]")
        self.error(
            self.guest("company_search_started", who=ADMIN, **SEARCH),
            "Your access changed. Refresh and try again.",
        )
        self.assertEqual(self.guest("pending_work", who=ADMIN)["items"], [])
        self.assertEqual(self.query("list_runs", table_id=1)["items"], [])

    def test_guest_events_cannot_double_wake_owner_or_bypass_table_access(self) -> None:
        for name in ("guest_company_search_started", "guest_run_started", "guest_run_resumed"):
            with self.subTest(name=name):
                for reply in (self.event(name), self.guest(name, who=ADMIN)):
                    self.error(reply, "Your access changed. Refresh and try again.")
        self.error(self.guest("guest_company_search_started", who=VIEWER, **SEARCH), READ_ONLY)
        self.error(
            self.guest("guest_company_search_started", permission="read", **SEARCH), READ_ONLY
        )
        self.error(self.guest("guest_company_search_started", who=UNKNOWN, **SEARCH), PRIVATE)
        self.assertEqual(self.query("list_runs", table_id=1)["items"], [])

    def test_removal_stops_assigned_work_and_revokes_late_answers(self) -> None:
        run = self.column_run()
        self.guest("table_created", name="Other", kind="companies")
        self.guest("guest_company_search_started", **{**SEARCH, "table_id": 2})
        work = self.take(run)["items"][0]
        self.assertEqual(self.revoke()["stopped"], 1)
        self.error(self.take(run), PRIVATE)
        self.error(self.save_as(run, {**ANSWER, "work_id": work["work_id"]}), PRIVATE)
        self.assertEqual(self.history(1)["state"], "stopped")
        self.assertEqual(self.history(2)["state"], "running")
        self.assertEqual([r["table_id"] for r in self.guest("pending_work")["items"]], [2])
        self.grant("editor", VIEWER)
        self.guest("guest_run_resumed", id=run, who=VIEWER)
        self.assertEqual(self.history(1)["worker"], VIEWER)
        self.assertEqual(self.revoke(VIEWER)["stopped"], 1)
        self.assertEqual(self.history(1)["state"], "stopped")
        self.grant("viewer", EDITOR, table_id=2)
        self.assertEqual(self.history(2)["state"], "stopped")

    def test_private_company_does_not_supply_message_facts(self) -> None:
        self.people()
        region = self.add_column("Private region", "ai", {"question": "Where?", "answer": "text"})[
            "id"
        ]
        run = self.start(region)
        self.save(run, {**ANSWER, "work_id": self.claim(run)["items"][0]["work_id"]})
        message = self.add_column("Greeting", "message_draft", BRIEF, table_id=2)["id"]
        self.grant(table_id=2)
        run = self.begin_as(message)["run_id"]
        job = self.take(run)["items"][0]
        company = next(f for f in job["facts"] if f["column"] == "Private region")
        person = next(f for f in job["facts"] if f["column"] == "Name")
        self.revoke()
        answer = {"work_id": job["work_id"], "value": "Hello", "facts_used": [company["id"]]}
        self.assertIn("Unknown fact", self.save_as(run, answer)["rejected"][0]["error"])
        self.assertTrue(self.save_as(run, {**answer, "facts_used": [person["id"]]})["finished"])
        run = self.begin_as(message, redo=True)["run_id"]
        job = self.take(run)["items"][0]
        self.assertNotIn("Private region", json.dumps(job))
        self.event("run_stopped", id=run)
        self.event("run_resumed", id=run)
        job = self.claim(run)["items"][0]
        answer.update(work_id=job["work_id"], facts_used=[company["id"], person["id"]])
        self.assertTrue(self.save(run, answer)["finished"])
        self.assertEqual(len(self.cell(message, 2)["facts_used"]), 2)
        self.assertNotIn("Private region", json.dumps(self.guest("get_row", id=2)))
        copy = self.guest("table_duplicated", id=2, name="My copy")["id"]
        copy_id = self.rows(copy)["items"][0]["id"]
        copied = self.query("get_row", id=copy_id)
        self.assertNotIn("Private region", json.dumps(copied))
        self.assertEqual(len(copied["row"]["cells"][-1]["facts_used"]), 1)

    def test_linked_table_requires_appropriate_permission_for_research(self) -> None:
        email = self.people()
        self.grant(table_id=2)
        run = self.begin_as(email)["run_id"]
        self.assertEqual(self.revoke()["stopped"], 1)
        self.assertEqual(self.history(2)["state"], "stopped")
        self.error(self.guest("guest_run_resumed", id=run), PRIVATE)
        self.grant()
        self.grant("viewer", table_id=2)
        col = self.add_column("More", "find_people", PEOPLE)["id"]
        self.error(self.begin_as(col), READ_ONLY)
        self.revoke(table_id=2)
        self.error(self.begin_as(col), PRIVATE)

    def test_editor_sees_quote_and_reservations_without_owner_settings(self) -> None:
        self.connect(monthly_budget=0.06, max_per_run=0.06)
        self.add()
        col = self.add_column("Leaders", "find_people", {**PEOPLE, "try_treg": True})["id"]
        self.event("table_created", name="Other", kind="companies")
        self.event(
            "company_search_started",
            **{**SEARCH, "table_id": 2, "expected_cost": 0.06, "try_treg": True},
        )
        args: dict[str, Any] = {"column_id": col, "scope": "test", "row_ids": '{"ids":[]}'}
        plan = self.guest("run_preview", **args)
        self.assertEqual((plan["max_cost"], plan["budget_left"]), (0.03, 0))
        self.assertEqual(plan, self.query("run_preview", **args))
        self.assertNotIn("Other", json.dumps(plan))
        self.assertIn("$0.00", self.begin_as(col)["error"])
        for name in ("get_table", "list_tables"):
            data = self.guest(name, id=1)
            self.assertEqual(data["pricing"]["left"], 0)
            self.assertEqual(data["pricing"]["limits"], {"max_per_lookup": 0.03})
            for secret in ("token", "balance", "monthly_budget", "max_per_run", "Other"):
                self.assertNotIn(secret, json.dumps(data))
            self.assertNotIn("pricing", self.guest(name, id=1, who=VIEWER))
        self.assertIsNone(self.guest("run_preview", who=VIEWER, **args)["budget_left"])

    def test_paid_handoff_reports_the_starter_if_the_last_step_is_free(self) -> None:
        email = self.people(2)
        self.grant(table_id=2)
        self.connect()
        run = self.begin_as(email)["run_id"]
        jobs = self.take(run)["items"]
        with patch("subprocess.Popen", side_effect=foreground):
            self.save_as(
                run,
                {
                    "work_id": jobs[0]["work_id"],
                    "candidates": [candidate("valid", "clinic0.example")],
                },
            )
        self.assertEqual(self.history()["checks"], 1)
        self.assertEqual(self.event("run_stopped", id=run)["left"], 1)
        self.assertTrue(self.event("run_resumed", id=run)["ok"])
        (last,) = self.claim(run)["items"]
        answer = {"work_id": last["work_id"], "not_found": True}
        with patch("app.post_local", side_effect=OSError("dropped")) as post:
            self.assertTrue(self.save(run, answer)["finished"])
            self.assertEqual(self.save(run, answer)["already_saved"], 1)
        post.assert_called_once_with("events/run_reported", {"run_id": run})
        (finished,) = self.guest("pending_work")["finished"]
        self.assertEqual(
            (finished["verified"], finished["not_found"], finished["real_cost"]), (1, 1, 0.001)
        )
        self.assertEqual(self.history()["checks"], 1)
        self.revoke(table_id=2)
        self.assertEqual(self.event("run_reported", run_id=run), {"ok": True})
        self.assertEqual(self.guest("pending_work")["finished"], [])

    def test_directory_review_returns_to_teammate_without_waking_owner(self) -> None:
        self.connect()
        self.add("pine.example", "Pine")
        col = self.add_column(
            "Leaders", "find_people", {"titles": ["CTO"], "max_people": 1, "try_treg": True}
        )["id"]
        self.event("column_saved", id=col)
        self.grant(table_id=2)
        with patch("subprocess.Popen", side_effect=foreground), patch("app.post_local") as post:
            run = self.begin_as(col)["run_id"]
            (job,) = self.take(run)["items"]
            self.save_as(run, {"work_id": job["work_id"], "not_found": True})
            self.assertTrue(self.history(1)["stalled"])
            self.assertEqual(self.guest("pending_work")["items"][0]["run_id"], run)
            self.assertEqual(self.query("pending_work")["items"], [])
            self.assertEqual(self.guest("guest_run_resumed", id=run)["left"], 1)
            (review,) = self.take(run)["items"]
            self.assertTrue(review["review_people"])
            self.assertTrue(
                self.save_as(run, {"work_id": review["work_id"], "not_found": True})["finished"]
            )
        post.assert_not_called()
        self.assertEqual(self.history(1)["lookups"], 1)
        (finished,) = self.guest("pending_work")["finished"]
        self.assertEqual((finished["people_found"], finished["real_cost"]), (0, 0.003))

    def test_owner_receives_one_summary_after_guest_takes_over_paid_review(self) -> None:
        self.connect()
        self.add("pine.example", "Pine")
        col = self.add_column(
            "Leaders", "find_people", {"titles": ["CTO"], "max_people": 1, "try_treg": True}
        )["id"]
        self.event("column_saved", id=col)
        self.grant(table_id=2)
        run = self.start(col)
        (job,) = self.claim(run)["items"]
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(run, {"work_id": job["work_id"], "not_found": True})
        self.event("run_stopped", id=run)
        with patch("app.notify_owner") as notify, patch("app.report_guest") as report:
            self.assertEqual(self.guest("guest_run_resumed", id=run)["left"], 1)
            (review,) = self.take(run)["items"]
            answer = {"work_id": review["work_id"], "people": review["review_people"]}
            self.assertTrue(self.save_as(run, answer)["finished"])
            self.assertEqual(self.save_as(run, answer)["already_saved"], 1)
        notify.assert_called_once()
        self.assertIn("Found 1", notify.call_args.args[0])
        report.assert_not_called()
        self.assertEqual(self.history(1)["lookups"], 1)
        self.assertEqual(self.guest("pending_work")["finished"], [])

    def test_editors_get_actionable_treg_recovery_without_owner_controls(self) -> None:
        args = {**SEARCH, "try_treg": True, "expected_cost": 0.06}
        self.assertIn(
            "Ask the owner to connect treg",
            self.guest("guest_company_search_started", **args)["error"],
        )
        self.assertIn(
            "Ask the owner to connect treg",
            self.guest(
                "column_added",
                table_id=1,
                name="Contacts",
                type="find_people",
                settings=json.dumps({**PEOPLE, "try_treg": True}),
                only_run_if="",
            )["error"],
        )
        self.assertTrue(self.event("treg_connected", token=MOCK)["ok"])
        self.assertIn(
            "Ask the owner to set", self.guest("guest_company_search_started", **args)["error"]
        )
        self.connect("mock-empty")
        self.assertIn(
            "Ask the owner to add credit",
            self.guest("guest_company_search_started", **args)["error"],
        )
        self.connect()
        run = self.guest("guest_company_search_started", **args)["run_id"]
        self.event("run_stopped", id=run)
        self.connect("mock-empty")
        self.assertIn(
            "Ask the owner to add credit", self.guest("guest_run_resumed", id=run)["error"]
        )
        self.assertEqual(self.history(1)["state"], "stopped")

    def test_hidden_settings_do_not_leak_when_limits_change(self) -> None:
        self.connect()
        run = self.guest(
            "guest_company_search_started", **{**SEARCH, "try_treg": True, "expected_cost": 0.06}
        )["run_id"]
        self.event("run_stopped", id=run)
        self.connect(max_per_run=0.047)
        self.assertIn("$0.047", self.history(1)["limit_issue"])
        for who in [VIEWER, EDITOR]:
            history = self.guest("list_runs", who=who, table_id=1)
            self.assertNotIn("$0.047", json.dumps(history))
            self.assertIn("owner", history["items"][0]["limit_issue"])
        self.assertNotIn("$0.047", self.guest("guest_run_resumed", id=run)["error"])
        self.assertNotIn(
            "$0.047",
            self.guest(
                "guest_company_search_started",
                **{**SEARCH, "try_treg": True, "expected_cost": 0.06},
            )["error"],
        )

    def test_private_charges_are_absent_from_shared_resumes_and_refusals(self) -> None:
        self.connect()
        args = {**SEARCH, "try_treg": True, "expected_cost": 0.06}
        shared = self.guest("guest_company_search_started", **args)["run_id"]
        self.event("run_stopped", id=shared)
        self.event("table_created", kind="companies", name="Private")
        private = self.event("company_search_started", **{**args, "table_id": 2})["run_id"]
        self.claim(private)
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", return_value=treg.Receipt(71900, "Test", "missing", {})),
        ):
            self.event("companies_found", run_id=private, companies="[]", done=True)
        self.assertIn("0.0719", self.query("treg_status")["cost_warning"])
        for who in [VIEWER, EDITOR]:
            self.assertNotIn("0.0719", json.dumps(self.guest("list_runs", who=who, table_id=1)))
        self.assertNotIn("0.0719", self.guest("guest_run_resumed", id=shared)["error"])
        self.assertNotIn("0.0719", self.guest("guest_company_search_started", **args)["error"])
