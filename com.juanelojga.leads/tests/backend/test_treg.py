"""Owner connection and approvals. Only simulated treg is used."""

import json
import sqlite3
import subprocess
from collections.abc import Callable
from contextlib import closing
from pathlib import Path
from time import monotonic, sleep
from typing import Any
from unittest.mock import patch

import app
import mock_treg
import treg
import worker
from test_app import LeadsTest
from test_people import Linked

MOCK = "mock"
PRIVATE = "mock-private"
BLANK = " "
LIMITS = {"monthly_budget": 20, "max_per_run": 5, "max_per_check": 0.005, "max_per_lookup": 0.03}


class Owner(LeadsTest):
    def test_connection_lifecycle_keeps_the_last_good_connection_private(self) -> None:
        status = self.query("treg_status")
        self.assertTrue(status["ok"], status)
        self.assertFalse(status["connected"])
        self.assertIsNone(status["balance"])
        self.assertIsNone(status["limits"])
        self.assertEqual((status["spent"], status["reserved"], status["left"]), (0, 0, None))
        self.error(self.event("treg_disconnected"), "treg is not connected.")
        self.error(self.event("treg_connected", token=BLANK), "Paste the treg token.")
        self.assertEqual(self.event("treg_connected", token=PRIVATE), {"ok": True, "balance": 25})
        for token, message in [
            ("bad-token", "treg did not accept that token. Check it in treg and paste it again."),
            ("mock-unreachable", "Couldn't reach treg. Try again in a minute."),
        ]:
            self.error(self.event("treg_connected", token=token), message)
            status = self.query("treg_status")
            self.assertTrue(status["connected"])
            self.assertNotIn("mock-private", json.dumps(status))
            self.assertEqual(status["balance"], 25)
            self.assertIsNone(status["problem"])
        self.assertNotIn(b"mock-private", (Path(self.data) / "data.db").read_bytes())
        self.assertEqual(self.event("treg_disconnected"), {"ok": True, "paused": 0})
        self.assertFalse(self.query("treg_status")["connected"])

    def test_cached_balance_is_retained_during_an_outage(self) -> None:
        with patch("app.now", return_value="2026-12-31T23:59:10.000Z"):
            self.event("treg_connected", token=MOCK)
        with patch("treg.balance", side_effect=TimeoutError) as balance:
            with patch("app.now", return_value="2026-12-31T23:59:55.000Z"):
                self.assertEqual(self.query("treg_status")["balance"], 25)
                balance.assert_not_called()
            with patch("app.now", return_value="2027-01-01T00:00:15.000Z"):
                for _ in range(2):
                    status = self.query("treg_status")
                    self.assertEqual(status["month"], "2027-01")
                    self.assertEqual(status["problem"], "unreachable")
                    self.assertEqual(status["balance_at"], "2026-12-31T23:59:10.000Z")
                balance.assert_called_once()
        with (
            patch("app.now", return_value="2027-01-01T00:01:17.000Z"),
            patch("treg.balance", side_effect=PermissionError),
        ):
            self.assertEqual(self.query("treg_status")["problem"], "token")

    def test_exact_limits_can_be_set_offline_and_survive_disconnect(self) -> None:
        limits = {**LIMITS, "max_per_check": 0.000001}
        self.assertEqual(self.event("treg_limits_set", **limits), {"ok": True})
        self.assertEqual(self.query("treg_status")["limits"], limits)
        self.error(
            self.event("treg_limits_set", monthly_budget=1),
            "Enter all four amounts in dollars, greater than zero.",
        )
        cases: list[tuple[dict[str, Any], str]] = [
            ({"max_per_run": 0}, "Enter all four amounts in dollars, greater than zero."),
            ({"monthly_budget": -2}, "Enter all four amounts in dollars, greater than zero."),
            ({"max_per_lookup": True}, "Enter all four amounts in dollars, greater than zero."),
            ({"max_per_check": 0.0000009}, "Use at most six decimal places."),
            ({"max_per_run": 21}, "The maximum per run cannot be more than the monthly budget."),
            (
                {"max_per_check": 6},
                "The maximum per check cannot be more than the maximum per run.",
            ),
            (
                {"max_per_lookup": 6},
                "The maximum per lookup cannot be more than the maximum per run.",
            ),
        ]
        for bad, message in cases:
            self.error(self.event("treg_limits_set", **{**LIMITS, **bad}), message)
        self.event("treg_connected", token=MOCK)
        self.event("treg_disconnected")
        self.assertEqual(self.query("treg_status")["limits"], limits)
        self.assertEqual(self.query("treg_status")["left"], 20)


class Paid(Linked):
    def connect(self, token: str = MOCK, **limits: float) -> None:
        self.assertTrue(self.event("treg_connected", token=token)["ok"])
        self.assertTrue(self.event("treg_limits_set", **{**LIMITS, **limits})["ok"])

    def preview(self, col: int, scope: str = "test") -> dict[str, Any]:
        return self.query("run_preview", column_id=col, scope=scope, row_ids='{"ids":[]}')

    def begin(self, col: int, count: int, cost: float, scope: str = "test") -> dict[str, Any]:
        return self.event(
            "run_started",
            column_id=col,
            scope=scope,
            expected_rows=count,
            row_ids=self.preview(col, scope).get("reviewed_rows", "[]"),
            redo=False,
            expected_cost=cost,
        )

    def history(self, table: int = 2) -> dict[str, Any]:
        result: dict[str, Any] = self.query("list_runs", table_id=table)["items"][0]
        return result


class Costs(Paid):
    def test_maximum_and_reservation_for_one_hundred_people(self) -> None:
        col = self.people(100)
        self.event("column_saved", id=col)
        self.assertEqual(self.preview(col, "all")["max_cost"], 0)
        self.event("treg_connected", token=MOCK)
        self.error(
            self.begin(col, 100, 0, "all"),
            "Set all four spending limits on the treg screen before starting a paid run.",
        )
        self.connect()
        preview = self.preview(col, "all")
        self.assertEqual(preview["max_cost"], 1.50)
        self.assertEqual(preview["calls"], {"checks": 300, "lookups": 0})
        self.assertEqual(preview["budget_left"], 20)
        self.assertTrue(self.change(col, "Email", {"try_treg": True})["ok"])
        self.error(
            self.begin(col, 100, 1.5, "all"), "The cost changed. Check the confirmation again."
        )
        preview = self.preview(col, "all")
        self.assertEqual(preview["max_cost"], 5)
        self.assertEqual(preview["calls"], {"checks": 400, "lookups": 100})
        run = self.start(col, scope="all")
        self.assertEqual(self.history()["reserved"], 5)
        self.assertEqual(self.history()["max_cost"], 5)
        self.assertEqual(self.query("treg_status")["left"], 15)
        self.event("run_stopped", id=run)
        self.assertEqual(self.query("treg_status")["reserved"], 0)
        self.assertEqual(self.event("run_resumed", id=run)["left"], 100)
        self.assertEqual(self.query("treg_status")["reserved"], 5)

    def test_each_refusal_includes_the_reviewed_amount(self) -> None:
        col = self.people(2)
        self.connect(monthly_budget=0.05, max_per_run=0.02, max_per_lookup=0.01)
        self.error(
            self.begin(col, 2, 0.03),
            "This run could cost up to $0.03. The maximum per run is $0.02. Choose fewer rows.",
        )
        self.connect("mock-empty")
        self.error(
            self.begin(col, 2, 0.03),
            "The treg balance is empty. Add credit in treg, then try again.",
        )
        self.connect(monthly_budget=0.04, max_per_run=0.04)
        run = self.start(col)
        self.assertEqual(self.query("treg_status")["reserved"], 0.03)
        self.assertTrue(
            self.change(3, "People", {"titles": ["CTO"], "max_people": 1, "try_treg": True})["ok"]
        )
        self.error(
            self.event(
                "run_started",
                column_id=3,
                scope="selected",
                row_ids=self.query(
                    "run_preview", column_id=3, scope="selected", row_ids="[1]", redo=True
                )["reviewed_rows"],
                redo=True,
                expected_rows=1,
                expected_cost=0.03,
            ),
            "This run could cost up to $0.03 and $0.01 of this month's budget "
            "is left. Choose fewer rows or raise the budget.",
        )
        self.event(
            "treg_limits_set",
            monthly_budget=0.01,
            max_per_run=0.01,
            max_per_check=0.005,
            max_per_lookup=0.01,
        )
        self.assertEqual(self.query("treg_status")["left"], 0)
        self.event("run_stopped", id=run)
        self.assertEqual(self.query("treg_status")["left"], 0.01)
        self.assertFalse(self.event("run_resumed", id=run)["ok"])


def candidate(outcome: str, domain: str = "clinic0.example") -> dict[str, Any]:
    return {"email": f"{outcome}@{domain}", "source": f"https://{domain}/team", "published": False}


class Checks(Paid):
    def test_probable_goes_straight_to_checking_without_a_wake(self) -> None:
        col = self.people()
        run = self.start(col)
        self.claim(run)
        self.save(run, {"work_id": 2, "candidates": [candidate("invalid"), candidate("valid")]})
        self.connect()
        self.assertEqual(self.preview(col)["max_cost"], 0.01)
        self.assertEqual(self.preview(col)["stored"], 1)
        with patch("subprocess.Popen"), patch("app.notify_owner") as notify:
            run = self.start(col)
            notify.assert_not_called()
            self.assertEqual(self.query("pending_work")["items"], [])
            self.assertEqual(self.claim(run)["items"], [])
            self.assertEqual(self.cell(col, 2)["state"], "checking")
            self.assertEqual(self.history()["left"], 1)
            self.assertTrue(self.history()["stalled"])
            self.assertEqual(self.event("run_stopped", id=run)["left"], 1)
            self.assertEqual(self.cell(col, 2)["email_status"], "probable")

    def test_pana_claims_only_the_new_people_in_a_mixed_run(self) -> None:
        col = self.people(3)
        run = self.start(col)
        self.claim(run)
        self.save(run, {"work_id": 4, "candidates": [candidate("invalid"), candidate("valid")]})
        self.event("run_stopped", id=run)
        self.connect()
        self.assertEqual(self.preview(col)["calls"], {"checks": 8, "lookups": 0})
        self.assertEqual(self.preview(col)["stored"], 1)
        with patch("subprocess.Popen"), patch("app.notify_owner") as notify:
            run = self.start(col)
            notify.assert_called_once()
            self.assertEqual([r["row_id"] for r in self.claim(run)["items"]], [5, 6])
            answer = {"work_id": 8, "candidates": [candidate("valid")]}
            self.assertEqual(self.save(run, answer)["left"], 3)
            self.assertEqual(self.save(run, answer)["already_saved"], 1)
            self.assertEqual(self.cell(col, 5)["state"], "checking")
            self.assertEqual(self.save(run, {"work_id": 9, "not_found": True})["left"], 2)
            self.assertEqual(self.cell(col, 6)["email_status"], "not_found")
            self.assertEqual(self.query("pending_work")["items"], [])


def foreground(argv: list[str], **_options: object) -> None:
    # Exercise the same entry point with the test's network and clock, in this process.
    worker.drain(int(argv[-1]))


class Outcomes(Paid):
    def test_ordered_checks_and_total_cell_cost(self) -> None:
        scenarios = [
            (["valid", "invalid"], "verified", "valid", 1),
            (["invalid", "valid"], "verified", "valid", 2),
            (["catchall", "valid"], "risky", "catchall", 1),
            (["invalid", "bad"], "not_found", "", 2),
            (["unclear", "valid"], "verified", "valid", 2),
            (["unclear", "invalid"], "risky", "unclear", 2),
            (["unclear", "unknown"], "risky", "unclear", 2),
            (["invalid", "bad", "valid"], "verified", "valid", 3),
        ]
        col = self.people(len(scenarios))
        self.event("column_saved", id=col)
        self.connect()
        run = self.start(col, scope="all")
        items = self.claim(run)["items"]
        with patch("subprocess.Popen", side_effect=foreground), patch("app.notify_owner") as notify:
            reply = self.save(
                run,
                *[
                    {"work_id": work["work_id"], "candidates": [candidate(c) for c in case[0]]}
                    for work, case in zip(items, scenarios, strict=True)
                ],
            )
            self.assertEqual(reply["left"], 8)
            self.assertFalse(reply["finished"])
        for item, (_, status, address, count) in zip(items, scenarios, strict=True):
            result = self.cell(col, item["row_id"])
            self.assertEqual(result["email_status"], status)
            self.assertEqual(result["value"], address + "@clinic0.example" if address else "")
            self.assertEqual(result["cost"], count * 0.001)
            self.assertEqual(result["provider"], "Mock verifier")
        info = self.history()
        self.assertEqual((info["state"], info["checks"], info["lookups"]), ("finished", 15, 0))
        self.assertEqual((info["real_cost"], info["reserved"]), (0.015, 0))
        after = self.query("treg_status")
        self.assertEqual((after["spent"], after["reserved"], after["left"]), (0.015, 0, 19.985))
        self.assertEqual(self.preview(col)["rows"], 0)
        notify.assert_called_once_with(
            'Pana Leads finished "Work email" on 8 people: '
            "4 Verified, 3 Risky, 1 Not found. It cost $0.015."
        )
        self.event("table_removed", id=2)
        self.assertEqual(self.query("treg_status")["spent"], 0.015)


class Pauses(Paid):
    def queue(self, token: str = MOCK, count: int = 1) -> tuple[int, int]:
        col = self.people(count)
        self.connect(token)
        run = self.start(col)
        self.claim(run)
        return col, run

    def test_cell_cost_is_cumulative_including_a_miss_before_a_pause(self) -> None:
        col, run = self.queue()
        with patch("subprocess.Popen", side_effect=foreground):
            with patch(
                "treg.call", side_effect=[treg.Receipt(1200, "A", "invalid", {}), PermissionError()]
            ):
                self.save(
                    run, {"work_id": 2, "candidates": [candidate("invalid"), candidate("valid")]}
                )
            self.assertEqual(self.history()["paused_reason"], "token")
            self.assertEqual(self.cell(col, 2)["cost"], 0.0012)
            self.assertEqual(self.rows(2)["items"][0]["cells"][str(col)]["cost"], 0.0012)
            self.connect()
            self.event("run_resumed", id=run)
            self.assertEqual(self.cell(col, 2)["cost"], 0.0022)
            redo = self.start(col, redo=True)
            work_id = self.claim(redo)["items"][0]["work_id"]
            self.save(redo, {"work_id": work_id, "candidates": [candidate("valid")]})
            self.assertEqual(self.cell(col, 2)["cost"], 0.0032)
            self.assertEqual(self.history()["real_cost"], 0.001)
            self.assertEqual(self.query("treg_status")["spent"], 0.0032)

    def test_removing_a_column_keeps_its_paid_history_but_removes_its_cells(self) -> None:
        col, run = self.queue()
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
        self.assertTrue(self.event("column_removed", id=col)["ok"])
        self.assertNotIn(str(col), self.rows(2)["items"][0]["cells"])
        self.assertEqual(self.query("treg_status")["spent"], 0.001)
        self.assertEqual(self.history()["real_cost"], 0.001)
        self.assertEqual(self.history()["state"], "finished")
        self.assertIsNone(self.history()["column_id"])
        self.assertEqual(self.history()["column_name"], "Work email")
        self.error(self.event("run_resumed", id=run), "That run already finished.")

    def test_receipt_over_unit_limit_keeps_the_real_charge_and_halts_all_paid_work(self) -> None:
        col, run = self.queue(count=2)
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("app.notify_owner") as notice,
            patch("treg.call", return_value=treg.Receipt(6000, "A", "valid", {})) as call,
        ):
            self.save(run, *[{"work_id": i, "candidates": [candidate("valid")]} for i in (3, 4)])
            call.assert_called_once()
            self.assertEqual(self.history()["state"], "paused")
            self.assertEqual(self.history()["real_cost"], 0.006)
            self.assertEqual(self.cell(col, 3)["cost"], 0.006)
            status = self.query("treg_status")
            self.assertIn("$0.006", status["cost_warning"])
            self.assertIn("$0.005", status["cost_warning"])
            self.assertIn("Check the charge", notice.call_args.args[0])
            self.assertIn("Check the charge", self.event("run_resumed", id=run)["error"])
            self.event("run_stopped", id=run)
            refused = self.begin(col, 1, 0.015)
            self.assertIn("Check the charge", refused["error"])
            self.event("treg_disconnected")
            self.connect()
            self.assertFalse(self.query("treg_status").get("cost_warning"))
            self.assertTrue(self.begin(col, 1, 0.015)["ok"])
            call.assert_called_once()

    def test_last_call_over_run_limit_is_never_reported_as_an_ordinary_success(self) -> None:
        _, run = self.queue()
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("app.notify_owner") as notice,
            patch("treg.call", return_value=treg.Receipt(16000, "A", "valid", {})),
        ):
            self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertEqual(self.history()["real_cost"], 0.016)
            self.assertIn("$0.016", self.history()["cost_warning"])
            self.assertIn("Check the charge", notice.call_args.args[0])
            self.assertEqual(self.query("treg_status")["spent"], 0.016)

    def test_resume_requeues_a_partial_pana_batch_after_token_refusal(self) -> None:
        _, run = self.queue("mock-token", count=2)
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(run, {"work_id": 3, "candidates": [candidate("valid")]})
            self.assertEqual(self.history()["paused_reason"], "token")
            self.connect()
            self.event("run_resumed", id=run)
            self.assertEqual([i["work_id"] for i in self.claim(run)["items"]], [4])
            self.assertTrue(self.save(run, {"work_id": 4, "not_found": True})["finished"])
        self.assertEqual(self.history()["checks"], 1)

    def test_research_timeouts_do_not_consume_check_retries(self) -> None:
        with patch("app.now") as clock:
            clock.return_value = "2026-05-01T00:00:00.000Z"
            _, run = self.queue()
            for minute in (10, 20):
                clock.return_value = f"2026-05-01T00:{minute}:00.000Z"
                self.assertEqual(self.claim(run)["items"][0]["work_id"], 2)
            with (
                patch("subprocess.Popen", side_effect=foreground),
                patch("treg.call", side_effect=TimeoutError) as call,
            ):
                self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
                self.assertEqual(call.call_count, 3)
                self.assertEqual(self.history()["paused_reason"], "treg")

    def test_disconnect_while_checking_keeps_results_and_protects_reservation(self) -> None:
        col, run = self.queue(count=2)
        with patch("subprocess.Popen"):
            self.save(
                run,
                {"work_id": 3, "candidates": [candidate("valid")]},
                {"work_id": 4, "not_found": True},
            )
        self.assertEqual(self.event("treg_disconnected"), {"ok": True, "paused": 1})
        self.assertEqual(
            (self.history()["paused_reason"], self.history()["state"]), ("token", "paused")
        )
        self.assertEqual(self.query("list_tables")["items"][0]["last_run"]["state"], "paused")
        self.assertEqual(self.query("treg_status")["reserved"], 0.03)
        self.assertEqual(self.cell(col, 4)["email_status"], "not_found")
        self.error(
            self.event("run_resumed", id=run),
            "treg is still not connected. Connect it on the treg screen, then resume.",
        )
        self.error(
            self.event(
                "run_started",
                column_id=col,
                scope="test",
                row_ids=self.query(
                    "run_preview", column_id=col, scope="test", row_ids="[]", redo=True
                )["reviewed_rows"],
                redo=True,
                expected_rows=2,
                expected_cost=0,
            ),
            "This table already has a run in progress. Stop it or wait for it to finish.",
        )
        self.connect()
        with patch("subprocess.Popen", side_effect=foreground), patch("app.notify_owner") as notify:
            self.assertEqual(self.event("run_resumed", id=run)["left"], 1)
            notify.assert_called_once_with(
                'Pana Leads finished "Work email" on 2 people: '
                "1 Verified, 0 Risky, 1 Not found. It cost $0.001."
            )
        self.assertIsNone(self.history()["paused_reason"])
        self.assertEqual(self.history()["reserved"], 0)

    def test_pause_shows_stored_answers_and_marks_the_rest_paused(self) -> None:
        col = self.people(2)
        first = self.start(col)
        self.claim(first)
        # Row 4 has a stored Probable address. Row 3 has never been answered.
        self.save(first, {"work_id": 4, "candidates": [candidate("valid")]})
        self.event("run_stopped", id=first)
        self.connect()

        def matching(op: str, value: str) -> list[int]:
            rule = json.dumps([{"column_id": col, "op": op, "value": value}])
            return [r["id"] for r in self.rows(2, filters=rule)["items"]]

        with patch("subprocess.Popen"):
            run = self.start(col)
            self.assertEqual(self.cell(col, 3)["state"], "queued")
            self.assertEqual(self.cell(col, 4)["state"], "checking")
            self.assertEqual(matching("email_status_is", "probable"), [])
            self.assertEqual(self.event("treg_disconnected")["paused"], 1)
        stored = self.cell(col, 4)
        self.assertEqual(
            (stored["state"], stored["email_status"], stored["value"]),
            ("done", "probable", "valid@clinic0.example"),
        )
        self.assertEqual(self.cell(col, 3)["state"], "paused")
        listed = {r["id"]: r["cells"][str(col)]["state"] for r in self.rows(2)["items"]}
        self.assertEqual(listed, {3: "paused", 4: "done"})
        # Filters agree with what each row shows. A paused row is neither missing nor checking.
        self.assertEqual(matching("email_status_is", "probable"), [4])
        self.assertEqual(matching("email_status_is", "missing"), [])
        self.assertEqual(matching("state_is", "done"), [4])
        self.assertEqual(matching("state_is", "paused"), [3])
        self.assertEqual(matching("state_is", "checking"), [])
        # The run still owns both cells, so a shown answer cannot be edited underneath it.
        for row_id in (3, 4):
            self.error(
                self.edit(col, "other@clinic0.example", row_id),
                "Wait for the run to finish this cell, or stop the run.",
            )
        copy = self.event("table_duplicated", id=2, name="Copy")["id"]
        copied = self.query("get_table", id=copy)["columns"][-1]["id"]
        rows = self.rows(copy)["items"]
        self.assertEqual(
            [r["cells"].get(str(copied), {}).get("email_status") for r in rows], [None, "probable"]
        )
        self.event("run_stopped", id=run)
        self.assertEqual(self.cell(col, 4)["email_status"], "probable")
        self.assertEqual(matching("email_status_is", "missing"), [3])

    def test_only_pana_work_continues_unpaid_even_if_reconnected(self) -> None:
        col, run = self.queue()
        self.assertEqual(self.event("treg_disconnected")["paused"], 0)
        self.assertEqual(self.query("treg_status")["reserved"], 0)
        self.connect()
        with patch("subprocess.Popen") as launch:
            self.assertTrue(
                self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})["finished"]
            )
            launch.assert_not_called()
        self.assertEqual(self.cell(col, 2)["email_status"], "probable")

    def test_automatic_retry_is_same_key_and_one_charge(self) -> None:
        col, run = self.queue()
        previous = treg.call
        calls = []

        def repeat(token: str, job: treg.Call, *, mock: bool) -> treg.Receipt:
            calls.append(job)
            if len(calls) == 1:
                raise TimeoutError
            return previous(token, job, mock=mock)

        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", side_effect=repeat),
        ):
            self.save(run, {"work_id": 2, "candidates": [candidate("valid"), candidate("invalid")]})
        self.assertEqual(len(calls), 2)
        self.assertEqual(calls[0], calls[1])
        self.assertEqual(calls[0].payload, {"email": "valid@clinic0.example"})
        self.assertNotIn("valid", calls[0].key)
        self.assertEqual(calls[0].maximum, 5000)
        self.assertEqual(self.history()["checks"], 1)
        self.assertEqual(self.cell(col, 2)["cost"], 0.001)

    def test_unknown_counts_at_max_and_never_replays_outside_the_window(self) -> None:
        with patch("app.now", return_value="2026-12-01T01:00:00.000Z"):
            _, run = self.queue()
            with (
                patch("subprocess.Popen", side_effect=foreground),
                patch("treg.call", side_effect=TimeoutError) as call,
            ):
                self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertEqual(call.call_count, 3)
            self.assertEqual(self.history()["paused_reason"], "treg")
            status = self.query("treg_status")
            self.assertEqual(
                (status["spent"], status["reserved"], status["left"]), (0.005, 0.01, 19.985)
            )
            self.assertEqual(len({r.args[1].key for r in call.call_args_list}), 1)
        with patch("app.now", return_value="2026-12-02T01:00:01.000Z"), patch("treg.call") as send:
            self.error(
                self.event("run_resumed", id=run),
                "A treg call is over 24 hours old and its cost is unknown. "
                "Check it in treg before starting another run.",
            )
            send.assert_not_called()
            self.event("run_stopped", id=run)
            self.assertEqual(self.query("treg_status")["reserved"], 0)
            self.assertEqual(self.query("treg_status")["spent"], 0.005)
            self.assertEqual(self.query("list_runs", table_id=2)["spending"]["uncertain"], 0.005)
        with patch("app.now", return_value="2027-01-01T00:00:00.000Z"):
            self.assertEqual(self.query("treg_status")["spent"], 0)

    def test_token_balance_and_error_resume_without_repeating_finished_steps(self) -> None:
        col, run = self.queue("mock-token")
        with patch("subprocess.Popen", side_effect=foreground), patch("app.notify_owner") as notify:
            self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertEqual(self.history()["paused_reason"], "token")
            self.error(
                self.event("run_resumed", id=run),
                "treg is still not connected. Connect it on the treg screen, then resume.",
            )
            self.connect("mock-balance")
            self.assertEqual(self.event("run_resumed", id=run)["left"], 1)
            self.assertEqual(self.history()["paused_reason"], "balance")
            self.error(
                self.event("run_resumed", id=run),
                "The treg balance is still empty. Add credit in treg, then resume.",
            )
            self.connect("mock-error")
            self.assertEqual(self.event("run_resumed", id=run)["left"], 1)
            self.assertEqual(self.history()["paused_reason"], "treg")
            notify.assert_not_called()
            self.connect()
            self.assertEqual(self.event("run_resumed", id=run)["left"], 1)
            notify.assert_called_once()
        self.assertEqual(self.history()["checks"], 1)
        self.assertEqual(self.cell(col, 2)["email_status"], "verified")

    def test_resume_describes_pending_work_and_a_lowered_check_cap(self) -> None:
        _, run = self.queue(count=2)
        self.event("treg_limits_set", **{**LIMITS, "max_per_check": 0.001})
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(run, {"work_id": 3, "candidates": [candidate("valid")]})
            info = self.history()
            self.assertTrue(info["resume_plan"]["research"])
            self.assertFalse(info["resume_plan"]["lookup"])
            self.assertEqual(info["resume_plan"]["budget_left"], 19.97)
            self.assertEqual(info["paused_reason"], "budget")
            self.assertIn("maximum per email check", info["limit_issue"])
            self.assertIn("$0.005", info["limit_issue"])
            self.error(self.event("run_resumed", id=run), info["limit_issue"])
            self.event("treg_limits_set", **LIMITS)
            self.assertTrue(self.event("run_resumed", id=run)["ok"])
        self.assertEqual(self.history()["checks"], 1)

    def test_lowered_budget_blocks_next_call_until_raised(self) -> None:
        col, run = self.queue()
        self.event(
            "treg_limits_set",
            monthly_budget=0.01,
            max_per_run=0.01,
            max_per_check=0.005,
            max_per_lookup=0.01,
        )
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertEqual(self.history()["paused_reason"], "budget")
            self.error(
                self.event("run_resumed", id=run),
                "This month's budget is still used up. Raise it on the treg screen, then resume.",
            )
            self.event("treg_limits_set", **LIMITS)
            self.assertEqual(self.event("run_resumed", id=run)["left"], 1)
        self.assertEqual(self.cell(col, 2)["email_status"], "verified")


class Lookups(Paid):
    def test_email_gaps_only_then_an_independent_check(self) -> None:
        col = self.people(5)
        self.connect()
        self.change(col, "Work email", {"try_treg": True})
        run = self.start(col)
        self.claim(run)
        outputs = iter(["valid", "catchall", "unclear", "invalid", None])
        original = mock_treg.reply
        payloads = []

        def exchange(
            token: str, kind: str, body: dict[str, Any], maximum: int
        ) -> tuple[dict[str, Any], dict[str, str]]:
            if kind == "check":
                self.assertEqual(set(body), {"email"})
                return original(token, kind, body, maximum)
            self.assertEqual(kind, "email_lookup")
            payloads.append(body)
            address = next(outputs)
            return {
                "output": {
                    "email": address + "@" + body["domain"] if address else None,
                    "verified": True,
                },
                "_treg": {"served_by": "Directory", "charged_micro": 3000},
            }, {}

        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("mock_treg.reply", side_effect=exchange),
        ):
            self.save(
                run,
                {"work_id": 6, "candidates": [candidate("invalid")]},
                *[{"work_id": n, "not_found": True} for n in range(7, 11)],
            )
        self.assertEqual(len(payloads), 5)
        self.assertEqual(
            payloads[0],
            {
                "name": "Maya López",
                "title": "CTO",
                "company": "Clinic 0",
                "domain": "clinic0.example",
            },
        )
        for row, status, cost in [
            (6, "verified", 0.005),
            (7, "risky", 0.004),
            (8, "risky", 0.004),
            (9, "not_found", 0.004),
            (10, "not_found", 0.003),
        ]:
            cell = self.cell(col, row)
            self.assertEqual((cell["email_status"], cell["cost"]), (status, cost))
        self.assertEqual((self.history()["checks"], self.history()["lookups"]), (5, 5))
        self.assertEqual(self.history()["real_cost"], 0.02)
        self.assertEqual(self.cell(col, 10)["provider"], "Directory")

    def test_lookup_setting_stays_but_no_call_after_disconnect(self) -> None:
        col = self.people(3)
        self.connect()
        self.change(col, "Email", {"try_treg": True})
        run = self.start(col)
        self.claim(run)
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(
                run,
                *[
                    {"work_id": i, "candidates": [candidate(status)]}
                    for i, status in enumerate(["valid", "catchall", "unclear"], 4)
                ],
            )
        self.assertEqual(self.history()["lookups"], 0)
        self.event("treg_disconnected")
        self.assertTrue(self.cols(2)[-1]["settings"]["try_treg"])
        preview = self.query("run_preview", column_id=col, scope="test", redo=True)
        self.assertEqual(preview["max_cost"], 0)

    def test_people_lookup_only_for_gaps_filters_deduplicates_and_limits(self) -> None:
        self.connect()
        col = self.add_column(
            "Leaders", "find_people", {"titles": ["CTO"], "max_people": 2, "try_treg": True}
        )["id"]
        self.event("column_saved", id=col)
        for domain in ("atlas.example", "pine.example", "miss.example"):
            self.add(domain, domain.split(".")[0])
        self.assertEqual(self.preview(col)["calls"], {"checks": 0, "lookups": 3})
        run = self.start(col)
        self.claim(run)
        people = [
            {
                "name": name,
                "title": "CTO",
                "page_url": "https://pine.example/team",
                "profile_url": "https://pine.example/" + name,
            }
            for name in ("Rob", "rob", "Leslie", "Extra")
        ]
        people.insert(
            0, {"name": "Only profile", "title": "CTO", "profile_url": "https://pine.example/bio"}
        )
        miss = {
            "output": {"people": []},
            "_treg": {"served_by": "Directory", "charged_micro": 1000},
        }
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("app.notify_owner") as notify,
            patch(
                "mock_treg.reply",
                side_effect=[({**miss, "output": {"people": people}}, {}), (miss, {})],
            ) as lookup,
        ):
            self.save(
                run,
                {
                    "work_id": 1,
                    "people": [{"name": "Pat", "role": "CTO", "source": "https://atlas.example"}],
                },
                {"work_id": 2, "not_found": True},
                {"work_id": 3, "not_found": True},
            )
        self.assertEqual(lookup.call_count, 2)
        self.assertEqual(
            lookup.call_args_list[0].args[2],
            {"company": "pine", "domain": "pine.example", "titles": ["CTO"]},
        )
        # A valid-looking directory URL is not proof that the page opens.
        self.assertEqual(self.rows(2)["total"], 1)
        self.assertEqual(self.history(1)["real_cost"], 0.002)
        self.assertEqual(self.history(1)["reserved"], 0)
        self.assertEqual(self.history(1)["left"], 1)
        self.assertEqual(sorted(self.history(1)["row_ids"]), [1, 2, 3])
        notify.assert_called_once_with(app.WAKE)
        (pending,) = self.query("pending_work")["items"]
        self.assertEqual(pending["run_id"], run)
        (review,) = self.claim(run)["items"]
        self.assertEqual(review["domain"], "pine.example")
        self.assertNotEqual(review["work_id"], 2)
        self.assertEqual(self.save(run, {"work_id": 2, "not_found": True})["already_saved"], 1)
        candidates = review["review_people"]
        self.assertEqual([p["name"] for p in candidates], ["Rob", "Leslie"])
        self.assertEqual(candidates[0]["source"], "https://pine.example/team")
        candidates[0]["source"] = "https://pine.example/leadership"
        self.assertTrue(
            self.save(run, {"work_id": review["work_id"], "people": candidates})["finished"]
        )
        self.assertEqual(self.rows(2)["total"], 3)
        self.assertEqual(self.cell(col, 2)["value"], "2")
        self.assertEqual(self.cell(col, 2)["cost"], 0.001)
        self.assertEqual(self.cell(col, 3)["state"], "not_found")
        self.assertEqual(self.cell(col, 3)["cost"], 0.001)
        self.assertEqual(self.cell(4, 5)["provider"], "Directory")
        self.assertEqual(self.cell(4, 5)["source"], "https://pine.example/leadership")
        self.assertEqual(self.history(1)["lookups"], 2)
        self.assertEqual(self.history(1)["real_cost"], 0.002)

    def directory_review(self) -> tuple[int, int]:
        self.connect()
        self.add("pine.example", "Pine")
        self.add_column(
            "Leaders", "find_people", {"titles": ["CTO"], "max_people": 1, "try_treg": True}
        )
        self.event("column_saved", id=3)
        run = self.start(3)
        self.claim(run)
        with patch("subprocess.Popen", side_effect=foreground), patch("app.notify_owner") as notify:
            self.save(run, {"work_id": 1, "not_found": True})
        notify.assert_called_once_with(app.WAKE)
        self.assertEqual(self.history(1)["resume_cost"], 0)
        self.assertEqual(self.history(1)["real_cost"], 0.003)
        self.assertEqual(self.rows(2)["total"], 0)
        return run, 3

    def test_directory_miss_after_source_review_never_buys_another_lookup(self) -> None:
        run, col = self.directory_review()
        self.event("run_stopped", id=run)
        self.assertTrue(self.event("run_resumed", id=run)["ok"])
        (item,) = self.claim(run)["items"]
        self.assertEqual(len(item["review_people"]), 1)
        with patch("subprocess.Popen") as start:
            result = self.save(run, {"work_id": item["work_id"], "not_found": True})
        start.assert_not_called()
        self.assertTrue(result["finished"])
        self.assertEqual(self.cell(col, 1)["state"], "not_found")
        self.assertEqual(self.history(1)["lookups"], 1)
        self.assertEqual(self.history(1)["real_cost"], 0.003)
        self.assertEqual(self.rows(2)["total"], 0)

    def test_block_while_checking_directory_sources_discards_the_review(self) -> None:
        run, _ = self.directory_review()
        (item,) = self.claim(run)["items"]
        self.event("do_not_contact_added", entries='["pine.example"]', reason="")
        self.assertEqual(self.query("pending_work")["items"], [])
        self.assertEqual(self.history(1)["state"], "finished")
        result = self.save(run, {"work_id": item["work_id"], "people": item["review_people"]})
        self.assertEqual(result["saved"], 0)
        self.assertEqual(self.rows(2)["total"], 0)
        self.assertEqual(self.history(1)["real_cost"], 0.003)

    def test_company_search_queues_only_the_shortfall_and_never_sends_known_rows(self) -> None:
        self.connect()
        self.add()
        params = {"table_id": 1, "description": "Clinics in Texas", "max_rows": 3, "try_treg": True}
        self.error(
            self.event("company_search_started", **params, expected_cost=0.01),
            "The cost changed. Check the confirmation again.",
        )
        run = self.event("company_search_started", **params, expected_cost=0.09)["run_id"]
        self.assertEqual(self.history(1)["reserved"], 0.09)
        self.claim(run)
        found = [{"name": "Pine", "domain": "pine.example", "source": "https://pine.example/"}]
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("app.notify_owner") as notify,
            patch(
                "mock_treg.reply",
                side_effect=[
                    (
                        {
                            "output": {
                                "companies": [{"name": "Atlas", "domain": "www.atlas.example"}],
                                "next_cursor": "two",
                            },
                            "_treg": {"charged_micro": 1200, "served_by": "Directory"},
                        },
                        {},
                    ),
                    (
                        {
                            "output": {
                                "companies": [
                                    {
                                        "name": "River",
                                        "domain": "river.example",
                                        "website": "https://river.example/",
                                    }
                                ]
                            },
                            "_treg": {"charged_micro": 1300, "served_by": "Directory"},
                        },
                        {},
                    ),
                ],
            ) as lookup,
        ):
            result = self.event(
                "companies_found", run_id=run, companies=json.dumps(found), done=True
            )
        self.assertFalse(result["finished"])
        self.assertEqual(result["left"], 2)
        self.assertEqual(
            [r.args[2] for r in lookup.call_args_list],
            [
                {"q": "Clinics in Texas", "limit": 10},
                {"q": "Clinics in Texas", "limit": 10, "cursor": "two"},
            ],
        )
        self.assertEqual(self.rows()["total"], 3)
        self.assertEqual(self.cell(1, 3)["provider"], "Directory")
        info = self.history(1)
        self.assertEqual(
            (info["state"], info["lookups"], info["done"], info["real_cost"], info["reserved"]),
            ("finished", 2, 2, 0.0025, 0),
        )
        notify.assert_called_once_with(
            "Pana Leads finished a company search. 1 of 3 confirmed. 1 candidate to review. "
            "1 company from treg was not saved: 1 already in the table. It cost $0.0025."
        )

    def test_no_extra_lookups_for_a_complete_or_free_search(self) -> None:
        self.connect()
        for paid in (True, False):
            run = self.event(
                "company_search_started",
                table_id=1,
                description="Clinics",
                max_rows=1,
                try_treg=paid,
                expected_cost=0.03 if paid else 0,
            )["run_id"]
            self.claim(run)
            found = (
                [{"name": "Pine", "domain": "pine.example", "source": "https://pine.example/"}]
                if paid
                else []
            )
            with patch("subprocess.Popen") as launch:
                result = self.event(
                    "companies_found", run_id=run, companies=json.dumps(found), done=True
                )
                self.assertTrue(result["finished"])
                launch.assert_not_called()
            self.assertEqual(self.history(1)["real_cost"], 0)
            self.assertEqual(self.query("treg_status")["reserved"], 0)


class InFlight(Paid):
    def two_checks(self) -> tuple[int, int]:
        col = self.people(2)
        self.connect()
        run = self.start(col)
        self.claim(run)
        return col, run

    def send(self, run: int) -> None:
        with patch("subprocess.Popen", side_effect=foreground):
            reply = self.save(
                run, *[{"work_id": i, "candidates": [candidate("valid")]} for i in (3, 4)]
            )
            self.assertTrue(reply["ok"], reply)

    def test_stop_then_edit_accounts_for_in_flight_charge_without_overwriting(self) -> None:
        col, run = self.two_checks()

        def stop(_key: str, job: treg.Call, *, mock: bool) -> treg.Receipt:
            self.assertTrue(self.event("run_stopped", id=run)["ok"])
            status = self.query("treg_status")
            self.assertEqual(status["left"], 19.995)
            self.assertTrue(
                self.event("cell_edited", row_id=3, column_id=col, value="manual@atlas.example")[
                    "ok"
                ]
            )
            return treg.Receipt(1000, "Test", "valid", {})

        with patch("treg.call", side_effect=stop) as calls, patch("app.notify_owner") as notify:
            self.send(run)
            calls.assert_called_once()
            notify.assert_not_called()
        self.assertEqual(self.cell(col, 3)["value"], "manual@atlas.example")
        self.assertEqual(self.cell(col, 3)["email_status"], "probable")
        self.assertEqual(self.history()["left"], 1)
        self.assertEqual(self.query("treg_status")["left"], 19.999)

    def test_disconnect_in_flight_saves_the_reply_and_resumes_only_remaining_rows(self) -> None:
        col, run = self.two_checks()

        def disconnect(_key: str, job: treg.Call, *, mock: bool) -> treg.Receipt:
            self.assertEqual(self.event("treg_disconnected")["paused"], 1)
            return treg.Receipt(1200, "Test", "valid", {})

        with (
            patch("treg.call", side_effect=disconnect) as calls,
            patch("app.notify_owner") as notify,
        ):
            self.send(run)
            calls.assert_called_once()
            notify.assert_not_called()
        self.assertEqual(self.cell(col, 3)["email_status"], "verified")
        self.assertEqual(self.cell(col, 3)["cost"], 0.0012)
        self.assertEqual(self.history()["paused_reason"], "token")
        self.assertEqual(self.query("treg_status")["spent"], 0.0012)
        self.connect()
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("app.notify_owner", side_effect=OSError) as notify,
        ):
            self.assertTrue(self.event("run_resumed", id=run)["ok"])
            notify.assert_called_once()
        self.assertEqual(self.history()["state"], "finished")
        self.assertEqual(self.history()["real_cost"], 0.0022)
        self.assertEqual(self.history()["checks"], 2)

    def test_removing_the_table_cannot_release_uncertain_spending(self) -> None:
        _, run = self.two_checks()

        def remove(_key: str, job: treg.Call, *, mock: bool) -> treg.Receipt:
            self.assertTrue(self.event("table_removed", id=2)["ok"])
            self.assertEqual(self.query("treg_status")["left"], 19.995)
            return treg.Receipt(1200, "Test", "valid", {})

        with patch("treg.call", side_effect=remove) as calls:
            self.send(run)
            calls.assert_called_once()
        self.assertEqual(self.query("treg_status")["spent"], 0.0012)


class Replays(Paid):
    def test_duplicate_candidate_and_lookup_of_same_invalid_address_are_checked_once(self) -> None:
        col = self.people()
        self.connect()
        self.change(col, "Work email", {"try_treg": True})
        run = self.start(col)
        self.claim(run)

        def respond(
            _token: str, kind: str, _payload: dict[str, Any], _maximum: int
        ) -> tuple[dict[str, Any], dict[str, str]]:
            self.assertLessEqual(calls.call_count, 2)
            output = (
                {"status": "invalid"} if kind == "check" else {"email": "INVALID@clinic0.example"}
            )
            return {"output": output, "_treg": {"served_by": "Mock", "charged_micro": 1000}}, {}

        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("mock_treg.reply", side_effect=respond) as calls,
        ):
            self.save(
                run, {"work_id": 2, "candidates": [candidate("invalid"), candidate("INVALID")]}
            )
        self.assertEqual([c.args[1] for c in calls.call_args_list], ["check", "email_lookup"])
        self.assertEqual(self.cell(col, 2)["email_status"], "not_found")
        self.assertEqual(self.history()["real_cost"], 0.002)

    def lookup_companies(self, *companies: dict[str, Any]) -> tuple[Any, str]:
        """One paid search that treg answers with a page for each company."""
        self.connect()
        params = {"table_id": 1, "description": "Databases", "max_rows": len(companies)}
        run = self.event(
            "company_search_started",
            **params,
            try_treg=True,
            expected_cost=round(0.03 * len(companies), 2),
        )["run_id"]
        self.claim(run)
        replies: list[tuple[dict[str, Any], dict[str, str]]] = [
            (
                {
                    "output": {"companies": [company], "next_cursor": f"page{i}"},
                    "_treg": {"charged_micro": 7000},
                },
                {},
            )
            for i, company in enumerate(companies)
        ]
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("mock_treg.reply", side_effect=replies),
            patch("app.notify_owner") as notify,
        ):
            self.event("companies_found", run_id=run, companies="[]", done=True)
        return self.history(1), notify.call_args.args[0]

    def test_company_lookup_reads_each_provider_format(self) -> None:
        # Shaped like treg's published examples for the providers that accept a description.
        exa = {
            "id": "https://exa.ai/library/organization/1",
            "title": "Pine | Vector database",
            "url": "https://www.pine.example/",
            "entities": [{"type": "company", "properties": {"name": "Pine"}}],
        }
        exa_title = {"title": "Oak", "url": "https://oak.example/", "entities": []}
        leadocean = {
            "company_data": {"company_name": "Elm", "company_domain": "elm.example"},
            "meta": {},
        }
        parallel = {"name": "Fir", "url": "https://fir.example/about", "description": "Search"}
        info, message = self.lookup_companies(exa, exa_title, leadocean, parallel)
        rows = [(self.cell(1, i), self.cell(2, i)) for i in range(1, 5)]
        self.assertEqual(
            [(name["value"], domain["value"], name["source"]) for name, domain in rows],
            [
                ("Pine", "pine.example", "https://www.pine.example/"),
                ("Oak", "oak.example", "https://oak.example/"),
                ("Elm", "elm.example", "https://elm.example"),
                ("Fir", "fir.example", "https://fir.example/about"),
            ],
        )
        self.assertNotIn("unsaved_note", info)
        self.assertNotIn("not saved", message)

    def test_paid_company_that_cannot_be_read_is_reported(self) -> None:
        profile = {"name": "Pine", "url": "https://uk.linkedin.com/company/pine"}
        info, message = self.lookup_companies(
            profile,
            {"url": "https://ash.example/"},
            {"title": "Oak", "url": "https://oak.example/"},
        )
        self.assertEqual(self.rows()["total"], 1)
        note = "2 companies from treg were not saved: 1 with only a profile link, 1 with no name."
        self.assertEqual((info["done"], info["unsaved_note"], info["real_cost"]), (1, note, 0.021))
        self.assertEqual(
            message,
            "Pana Leads finished a company search. 0 of 3 confirmed. 1 candidate to review. "
            f"{note} It cost $0.021.",
        )
        # The reason is kept without the company's name or link.
        with closing(sqlite3.connect(Path(self.data) / "data.db")) as conn:
            request = conn.execute("SELECT request FROM runs").fetchone()[0]
        self.assertNotIn("Pine", request)
        self.assertNotIn("linkedin", request)

    def one_lookup(self, max_rows: int, companies: list[dict[str, Any]]) -> tuple[Any, Any]:
        """One paid answer with several companies and no further page, like exa's."""
        self.connect()
        run = self.event(
            "company_search_started",
            table_id=1,
            description="Databases",
            max_rows=max_rows,
            try_treg=True,
            expected_cost=round(0.03 * max_rows, 2),
        )["run_id"]
        self.claim(run)
        answer = {"output": {"companies": companies}, "_treg": {"charged_micro": 7000}}
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("mock_treg.reply", return_value=(answer, {})) as calls,
        ):
            self.event("companies_found", run_id=run, companies="[]", done=True)
        calls.assert_called_once()
        return self.history(1), calls.call_args.args[2]

    def test_lookup_asks_for_fewer_companies_under_a_low_limit(self) -> None:
        limits = [500, 1000, 7000, 10_000, 500_000]
        self.assertEqual([app.lookup_size(limit) for limit in limits], [1, 1, 7, 10, 10])

    def test_one_lookup_skips_unusable_companies(self) -> None:
        info, sent = self.one_lookup(
            1,
            [
                {"title": "Pine", "url": "https://www.linkedin.com/company/pine"},
                {"title": "Oak", "url": "https://oak.example/"},
                {"title": "Elm", "url": "https://elm.example/"},
            ],
        )
        self.assertEqual(sent["limit"], 10)
        self.assertEqual(self.rows()["total"], 1)
        self.assertEqual(self.cell(1, 1)["value"], "Oak")
        self.assertEqual((info["state"], info["done"], info["lookups"]), ("finished", 1, 1))
        self.assertNotIn("unsaved_note", info)

    def test_one_lookup_fills_every_open_slot_and_counts_its_cost_once(self) -> None:
        self.add("pine.example", "Pine")
        info, _ = self.one_lookup(
            3,
            [{"title": n, "url": f"https://{n.lower()}.example/"} for n in ("Pine", "Oak", "Elm")],
        )
        self.assertEqual(self.rows()["total"], 3)
        self.assertEqual([self.cell(1, i).get("cost") or 0 for i in (2, 3)], [0.007, 0])
        self.assertEqual((info["done"], info["real_cost"], info["reserved"]), (2, 0.007, 0))
        self.assertEqual(
            info["unsaved_note"], "1 company from treg was not saved: 1 already in the table."
        )

    def test_cursor_cycle_ends_the_search_without_rebilling_a_page(self) -> None:
        self.connect()
        params = {"table_id": 1, "description": "Clinics", "max_rows": 5, "try_treg": True}
        run = self.event("company_search_started", **params, expected_cost=0.15)["run_id"]
        self.claim(run)
        replies: list[tuple[dict[str, Any], dict[str, str]]] = [
            (
                {
                    "output": {"companies": [], "next_cursor": cursor},
                    "_treg": {"charged_micro": 1000},
                },
                {},
            )
            for cursor in ("a", "b", "a")
        ]
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("mock_treg.reply", side_effect=replies) as calls,
        ):
            self.event("companies_found", run_id=run, companies="[]", done=True)
        self.assertEqual(calls.call_count, 3)
        self.assertEqual(self.history(1)["state"], "finished")
        self.assertEqual(self.history(1)["real_cost"], 0.003)

    def test_unavailable_answer_blocks_resume_before_any_new_call(self) -> None:
        col = self.people()
        self.connect()
        run = self.start(col)
        self.claim(run)
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", side_effect=treg.UnavailableError) as calls,
        ):
            self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertEqual(self.history()["paused_reason"], "treg")
            self.error(
                self.event("run_resumed", id=run),
                "treg could not return a result for this call. "
                "Check the charge in treg before starting another run.",
            )
            self.assertEqual(calls.call_count, 1)
            self.assertEqual(self.query("treg_status")["spent"], 0.005)


class Accounting(Paid):
    def test_monthly_history_reconciles_after_twenty_runs_and_a_month_change(self) -> None:
        col = self.people()
        self.connect()
        with patch("app.now") as clock, patch("subprocess.Popen", side_effect=foreground):
            clock.return_value = "2026-12-31T23:50:00.000Z"
            for index in range(22):
                run = self.start(col, redo=True)
                work = self.claim(run)["items"][0]
                self.save(run, {"work_id": work["work_id"], "candidates": [candidate("valid")]})
                if index == 20:
                    history = self.query("list_runs", table_id=2)
                    self.assertEqual(len(history["items"]), 20)
                    month = history["spending"]
                    self.assertEqual(month["spent"], self.query("treg_status")["spent"])
                    self.assertEqual(month["earlier"], 0.001)
                    self.assertEqual(month["month"], "2026-12")
                    clock.return_value = "2027-01-01T00:01:00.000Z"
            month = self.query("list_runs", table_id=2)["spending"]
            self.assertEqual(month["spent"], 0.001)
            self.assertEqual(month["earlier"], 0)
            self.assertEqual(month["month"], "2027-01")
            self.assertEqual(self.cell(col, 2)["cost"], 0.022)

    def test_simulated_balance_survives_refresh_and_reconnect(self) -> None:
        col = self.people()
        with patch("app.now", return_value="2026-12-31T23:59:01.000Z"):
            self.connect()
            run = self.start(col)
            self.claim(run)
            with patch("subprocess.Popen", side_effect=foreground):
                self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertEqual(self.query("treg_status")["balance"], 24.999)
        with patch("app.now", return_value="2027-01-01T00:00:04.000Z"):
            status = self.query("treg_status")
            self.assertEqual((status["balance"], status["spent"]), (24.999, 0))
            self.event("treg_disconnected")
            self.assertEqual(self.event("treg_connected", token=MOCK)["balance"], 24.999)

    def test_resume_rechecks_an_empty_balance_after_a_top_up(self) -> None:
        col = self.people()
        with patch("app.now", return_value="2026-12-01T01:00:00.000Z"):
            self.connect("mock-balance")
            run = self.start(col)
            self.claim(run)
            with patch("subprocess.Popen", side_effect=foreground):
                self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertEqual(self.history()["paused_reason"], "balance")
        with (
            patch("app.now", return_value="2026-12-01T01:01:30.000Z"),
            patch("subprocess.Popen", side_effect=foreground),
            patch(
                "treg.send",
                return_value=(
                    {"output": {"status": "valid"}, "_treg": {"charged_micro": 1000}},
                    {},
                ),
            ),
        ):
            self.assertTrue(self.event("run_resumed", id=run)["ok"])
            self.assertEqual(self.history()["state"], "finished")
            self.assertEqual(self.history()["real_cost"], 0.001)


class Restart(Paid):
    def test_unrelated_run_after_restart_does_not_authorize_stalled_checks(self) -> None:
        col = self.people()
        self.connect()
        waiting = self.start(col)
        self.claim(waiting)
        # Simulate the host stopping our worker after the queue commits.
        with patch("subprocess.Popen"):
            self.save(waiting, {"work_id": 2, "candidates": [candidate("valid")]})
        self.assertTrue(self.history()["stalled"])
        # A company search on another table has approval for its own lookup only.
        run = self.event(
            "company_search_started",
            table_id=1,
            description="Clinics",
            max_rows=1,
            try_treg=True,
            expected_cost=0.03,
        )["run_id"]
        self.claim(run)
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", wraps=treg.call) as calls,
        ):
            self.event("companies_found", run_id=run, companies="[]", done=True)
            self.assertEqual([c.args[1].kind for c in calls.call_args_list], ["company_lookup"])
            self.assertTrue(self.history()["stalled"])
            self.assertEqual(self.cell(col, 2)["state"], "checking")
            self.assertTrue(self.event("run_resumed", id=waiting)["ok"])
            self.assertEqual(self.history()["state"], "finished")
            self.assertEqual(self.cell(col, 2)["email_status"], "verified")
            self.assertEqual(calls.call_count, 2)

    def test_interrupt_between_two_checks_and_resume_the_same_intent_once(self) -> None:
        col = self.people(2)
        self.connect("mock-slow")
        run = self.start(col)
        items = self.claim(run)["items"]
        # Keep a handle only on the child that this test launched in its temporary directory.
        popen: Callable[..., subprocess.Popen[bytes]] = subprocess.Popen
        children: list[subprocess.Popen[bytes]] = []

        def launch(args: list[str], **options: object) -> None:
            children.append(popen(args, **options))

        with patch("subprocess.Popen", side_effect=launch):
            self.save(
                run, *[{"work_id": i["work_id"], "candidates": [candidate("valid")]} for i in items]
            )
        (child,) = children
        try:
            end = monotonic() + 10
            with closing(sqlite3.connect(Path(self.data) / "data.db")) as db:
                while monotonic() < end:
                    ledger = db.execute(
                        "SELECT state,idempotency_key FROM treg_calls ORDER BY id"
                    ).fetchall()
                    if [r[0] for r in ledger] == ["answered", "sent"]:
                        break
                    sleep(0.05)
                else:
                    self.fail("Worker did not commit the first answer and begin the second.")
        finally:
            child.terminate()
            child.wait(timeout=5)
        self.assertTrue(self.history()["stalled"])
        self.assertEqual((self.history()["done"], self.history()["left"]), (1, 1))
        self.assertEqual(self.cell(col, 3)["email_status"], "verified")
        self.assertEqual(self.cell(col, 4)["state"], "checking")
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("mock_treg.sleep"),
            patch("treg.call", wraps=treg.call) as calls,
        ):
            self.assertTrue(self.event("run_resumed", id=run)["ok"])
        calls.assert_called_once()
        self.assertEqual(calls.call_args.args[1].key, ledger[-1][1])
        self.assertEqual(self.history()["state"], "finished")
        self.assertEqual(self.history()["checks"], 2)
        self.assertEqual(self.query("treg_status")["spent"], 0.002)


class Notices(Paid):
    def test_long_column_and_failed_delivery_leave_one_private_final_result(self) -> None:
        col = self.people()
        title = "Q" * 200
        self.change(col, title, {})
        self.connect(PRIVATE)
        run = self.start(col)
        self.claim(run)
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("app.notify_owner", side_effect=OSError) as notify,
        ):
            answer = {"work_id": 2, "candidates": [candidate("valid")]}
            self.assertTrue(self.save(run, answer)["ok"])
            self.assertEqual(self.save(run, answer)["already_saved"], 1)
            self.assertEqual(self.history()["state"], "finished")
            self.assertEqual(self.cell(col, 2)["email_status"], "verified")
            notify.assert_called_once()
            body = notify.call_args.args[0]
            self.assertLessEqual(len(body), 500)
            self.assertIn(title, body)
            for private in ("Maya", "López", "@", PRIVATE):
                self.assertNotIn(private, body)

    def test_summary_excludes_a_person_named_in_a_column(self) -> None:
        col = self.people()
        self.change(col, "Email for Maya López", {})
        self.connect()
        run = self.start(col)
        self.claim(run)
        with patch("subprocess.Popen", side_effect=foreground), patch("app.notify_owner") as notify:
            self.save(run, {"work_id": 2, "candidates": [candidate("valid")]})
            self.assertNotIn("Maya", notify.call_args.args[0])

    def test_no_summary_when_the_last_answer_is_panas(self) -> None:
        col = self.people(2)
        self.connect()
        run = self.start(col)
        self.claim(run)
        with patch("subprocess.Popen", side_effect=foreground), patch("app.notify_owner") as notify:
            self.save(run, {"work_id": 3, "candidates": [candidate("valid")]})
            self.assertTrue(self.save(run, {"work_id": 4, "not_found": True})["finished"])
            notify.assert_not_called()
        self.assertEqual(self.history()["real_cost"], 0.001)


class RemovedCompanies(Paid):
    def test_unlinking_people_removes_their_pending_work_and_preserves_the_addresses(self) -> None:
        col = self.people(3)
        self.connect()
        self.change(col, "Work email", {"try_treg": True})
        run = self.start(col)
        items = self.claim(run)["items"]
        with patch("subprocess.Popen"):
            self.save(run, {"work_id": items[0]["work_id"], "not_found": True})
        self.assertTrue(self.event("run_stopped", id=run)["ok"])
        self.assertEqual(self.event("rows_removed", table_id=1, row_ids="[1,2]")["removed"], 2)
        with patch("subprocess.Popen", side_effect=foreground), patch("treg.call") as calls:
            self.assertEqual(self.event("run_resumed", id=run)["left"], 1)
            self.assertEqual([p["name"] for p in self.claim(run)["items"]], ["Maya López"])
            calls.assert_not_called()
        self.assertEqual(self.query("treg_status")["spent"], 0)
        first = self.query("get_row", id=4)["row"]
        self.assertEqual(first["company"], {"row_id": None, "name": "Clinic 0"})
