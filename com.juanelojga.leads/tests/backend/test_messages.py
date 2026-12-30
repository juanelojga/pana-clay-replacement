"""Grounded drafts, protecting decisions and evidence through the public handlers."""

import json
from typing import Any

from test_approval import on_person
from test_people import Linked

BRIEF = {"instructions": "Write a first message in Spanish.", "max_words": 20}
APPROVED = {"op": "approval_is", "value": "approved"}


class Messages(Linked):
    def draft(self, condition: object = None, **changes: object) -> dict[str, Any]:
        return self.add_column("Greeting", "message_draft", {**BRIEF, **changes}, condition, 2)

    def test_brief_and_approval_condition(self) -> None:
        self.error(
            self.add_column("Greeting", "message_draft", BRIEF),
            "Message draft works on people tables only.",
        )
        self.people()
        cases: list[tuple[dict[str, Any], str]] = [
            ({"instructions": "  "}, "Say what the message should do."),
            ({"instructions": "x" * 2001}, "Use 2,000 characters or fewer for the instructions."),
            ({"max_words": 19}, "Choose a length from 20 to 300 words."),
            ({"max_words": 301}, "Choose a length from 20 to 300 words."),
            ({"max_words": "100"}, "Choose a length from 20 to 300 words."),
        ]
        for invalid, error in cases:
            self.error(self.draft(**invalid), error)
        self.assertEqual(self.draft(APPROVED), {"ok": True, "id": 9, "draft": True})
        self.error(self.draft(), "A people table can have one Message draft column.")
        for invalid, error in cases:
            self.error(self.change(9, "Greeting", {**BRIEF, **invalid}), error)
        self.assertEqual(self.cols(2)[-1]["settings"], BRIEF)
        self.assertEqual(self.cols(2)[-1]["only_run_if"], APPROVED)
        self.assertTrue(
            self.change(9, "Short", {"instructions": "x" * 2000, "max_words": 300}, APPROVED)["ok"]
        )
        self.assertTrue(self.event("column_saved", id=9)["ok"])
        self.assertTrue(self.event("table_duplicated", id=2, name="Test")["ok"])
        copied = next(c for c in self.cols(3) if c["type"] == "message_draft")
        self.assertEqual(copied["only_run_if"], APPROVED)
        self.assertFalse(copied["draft"])

    def preview(self, col: int, scope: str = "test", *, redo: bool = False) -> dict[str, Any]:
        return self.query("run_preview", column_id=col, scope=scope, redo=redo, row_ids="[]")

    def approve(self, row_id: int) -> None:
        reply = on_person(self, "person_approved", row_id, accept_risk=True)
        self.assertTrue(reply["ok"], reply)

    def test_exclusions_and_free_test_of_five(self) -> None:
        email = self.people(10)
        self.event("column_saved", id=email)
        message = self.draft(APPROVED)["id"]
        self.add_column("Label", "formula", {"formula": 'JOIN("Dear ", {Name})'}, table_id=2)
        self.event("row_added", table_id=2, values='{"4":"No evidence"}')
        for i in range(11, 20):
            self.edit(email, f"maya{i}@clinic.example", i)
            self.approve(i)
        self.event("do_not_contact_added", entries='["maya11@clinic.example"]', reason="Request")
        on_person(self, "person_rejected", 12)
        self.edit(message, "Keep this", 13)
        test = self.preview(message)
        self.assertEqual(
            (test["rows"], test["max_cost"], test["calls"]), (5, 0, {"checks": 0, "lookups": 0})
        )
        self.event("column_saved", id=message)
        full = self.preview(message, "all")
        self.assertEqual(full["rows"], 6)
        self.assertEqual(
            {item["reason"]: item["count"] for item in full["skipped"]},
            {
                "Do not contact": 1,
                "Rejected": 1,
                "Changed by hand": 1,
                "Only run if not met": 1,
                "No sourced facts": 1,
            },
        )
        on_person(self, "person_rejected", 14)
        self.error(
            self.event(
                "run_started",
                column_id=message,
                scope="test",
                row_ids=test["reviewed_rows"],
                expected_rows=5,
                expected_cost=0,
                redo=False,
            ),
            "The rows to run changed. Check the confirmation again.",
        )
        run_id = self.start(message)
        run = self.query("list_runs", table_id=2)["items"][0]
        self.assertEqual(
            (run["kind"], run["reserved"], run["row_ids"]),
            ("message_draft", 0, [15, 16, 17, 18, 19]),
        )
        self.assertEqual(run["id"], run_id)

    def test_offers_only_sourced_facts_for_this_person_and_company(self) -> None:
        self.people(2)
        research = self.add_column("Region", "ai", {"question": "Region?", "answer": "text"})["id"]
        run = self.start(research)
        jobs = self.claim(run)["items"]
        self.save(
            run,
            *[
                {
                    "work_id": job["work_id"],
                    "value": value,
                    "source": "https://atlas.example/region",
                }
                for job, value in zip(jobs, ["South", "West"], strict=True)
            ],
        )
        self.edit(5, "Unsourced role", 3)
        self.add_column("Calculated", "formula", {"formula": "{Name}"}, table_id=2)
        message = self.draft()["id"]
        run = self.start(message)
        claim = self.claim(run)
        self.assertEqual(claim["column"]["instructions"], BRIEF["instructions"])
        a, b = claim["items"]
        self.assertNotIn("values", a)
        self.assertEqual(
            {f["column"] for f in a["facts"]}, {"Name", "Company", "Profile link", "Region"}
        )
        self.assertNotIn("West", json.dumps(a))
        self.assertNotIn("Unsourced", json.dumps(a))
        self.assertIn("South", json.dumps(a))
        self.assertIn("West", json.dumps(b))
        for fact in a["facts"]:
            self.assertEqual(set(fact), {"id", "column", "value", "source", "date"})
            self.assertTrue(fact["source"].startswith("https://") and fact["date"])
            self.assertNotIn(fact["id"], {f["id"] for f in b["facts"]})

    def test_mixed_batch_citations_replay_and_export(self) -> None:
        email = self.people(2)
        self.event("column_saved", id=email)
        self.edit(email, "maya@clinic.example", 3)
        self.approve(3)
        before = self.query("get_row", id=3)["row"]
        message = self.draft()["id"]
        run = self.start(message)
        a, b = self.claim(run)["items"]
        fact = a["facts"][0]
        text = 'Hello, "Maya".\nHow are you?'
        answer = {"work_id": a["work_id"], "value": text, "facts_used": [fact["id"]]}
        other = {**answer, "work_id": b["work_id"]}
        invalid: list[tuple[dict[str, Any], str]] = [
            ({"value": "  "}, "Write the message."),
            ({"facts_used": []}, "List the facts this message uses."),
            ({"facts_used": [234]}, "Use only facts from this row. Unknown fact: 234."),
            ({"value": "word " * 21}, "Use 20 words or fewer."),
        ]
        for change, error in invalid:
            reply = self.save(run, {**answer, **change})
            self.assertEqual(reply["rejected"], [{"work_id": a["work_id"], "error": error}])
        result = self.save(run, answer, other)
        self.assertEqual((result["saved"], result["left"]), (1, 1))
        self.assertEqual(
            result["rejected"][0]["error"],
            f"Use only facts from this row. Unknown fact: {fact['id']}.",
        )
        self.assertEqual(self.save(run, answer)["already_saved"], 1)
        self.assertTrue(self.save(run, {"work_id": b["work_id"], "not_found": True})["finished"])
        self.assertEqual(self.cell(message, 4)["state"], "not_found")
        self.event("column_saved", id=message)
        row = self.query("get_row", id=3)["row"]
        self.assertEqual(row["approval"], "pending")
        self.assertEqual([d["action"] for d in row["decisions"]], ["reset_by_edit", "approved"])
        self.assertEqual(self.cell(message, 3)["facts_used"], [fact])
        self.error(
            self.event("person_approved", row_id=3, revision=before["revision"], accept_risk=True),
            "This person changed. Review the row and try again.",
        )
        self.approve(3)
        self.assertTrue(self.change(message, "Greeting", {**BRIEF, "max_words": 25})["ok"])
        for scope in ("all", "approved"):
            export = self.query("export_table", table_id=2, scope=scope)
            self.assertEqual(export["rows"][0][export["columns"].index("Greeting")], text)
        self.assertTrue(self.edit(message, text, 3)["ok"])
        self.assertEqual(self.query("get_row", id=3)["row"]["approval"], "approved")
        self.assertTrue(self.edit(message, "Hello", 3)["ok"])
        self.error(
            self.query("export_table", table_id=2, scope="approved"),
            "Nobody in this table is approved yet.",
        )
        self.assertEqual(self.preview(message, redo=True)["rows"], 1)
        on_person(self, "person_rejected", 3)
        self.edit(message, "Edited again", 3)
        row = self.query("get_row", id=3)["row"]
        self.assertEqual(row["approval"], "pending")
        self.assertEqual(row["decisions"][0]["action"], "reset_by_edit")
        self.assertEqual(self.cell(message, 3)["facts_used"], [])

    def test_screen_at_claim_and_save_and_keep_a_late_manual_edit(self) -> None:
        email = self.people(5)
        message = self.draft()["id"]
        run = self.start(message)
        on_person(self, "person_rejected", 6)
        self.edit(email, "stop@example.com", 7)
        self.event("do_not_contact_added", entries='["stop@example.com"]', reason="")
        items = self.claim(run)["items"]
        self.assertEqual([i["row_id"] for i in items], [8, 9, 10])
        on_person(self, "person_rejected", 8)
        self.assertTrue(self.edit(message, "My words", 9)["ok"])
        self.edit(4, "Changed since research", 10)
        answers = [
            {"work_id": i["work_id"], "value": "Old answer", "facts_used": [i["facts"][0]["id"]]}
            for i in items
        ]
        reply = self.save(run, *answers)
        self.assertEqual(reply["saved"], 0)
        self.assertEqual(len(reply["rejected"]), 3)
        self.assertEqual(self.cell(message, 9)["value"], "My words")
        self.assertEqual(self.cell(message, 8)["value"], "")
        self.assertTrue(
            self.save(run, {"work_id": items[-1]["work_id"], "not_found": True})["finished"]
        )
