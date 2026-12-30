"""Access through the same caller values Pana gives the screen and chat."""

import json
from pathlib import Path
from typing import Any
from unittest.mock import patch

from app import trick
from test_approval import on_person
from test_messages import BRIEF
from test_treg import Paid, candidate, foreground

EDITOR = "ed@team.example"
VIEWER = "reader@team.example"
ADMIN = "admin@team.example"
PRIVATE = "You don't have access to that table."
READ_ONLY = "You can view this table but not change it. Ask the owner for Editor access."
OWNER = "Only the owner can do that."
OTHER_WORKER = "That run belongs to someone else."


class Shared(Paid):
    def guest(
        self, name: str, /, *, who: str = EDITOR, permission: str = "write", **args: object
    ) -> dict[str, Any]:
        return trick.call(
            name,
            app_support=self.data,
            env={
                "TRICK_CALLER_ROLE": "guest",
                "TRICK_CALLER_EMAIL": who,
                "TRICK_CALLER_PERMISSION": permission,
            },
            payload=args,
            params=args,
        )

    def grant(self, role: str = "editor", who: str = EDITOR, table_id: int = 1) -> dict[str, Any]:
        return self.event("access_granted", table_id=table_id, email=who, role=role)

    def revoke(self, who: str = EDITOR, table_id: int = 1) -> dict[str, Any]:
        return self.event("access_removed", table_id=table_id, email=who)


class Roles(Shared):
    def test_table_visibility_visits_and_permissions(self) -> None:
        self.add()
        self.event("table_created", name="Private", kind="people")
        self.assertEqual(self.guest("overview"), {"ok": True, "count": 0, "tables": 0})
        self.assertEqual(self.grant(who="  ED@Team.example  "), {"ok": True, "seen": True})
        self.assertEqual(self.grant("viewer", VIEWER), {"ok": True, "seen": False})
        self.assertEqual(
            self.guest("overview", permission="read"), {"ok": True, "count": 1, "tables": 1}
        )
        access = self.query("list_access")
        self.assertEqual(len(access["tables"]), 2)
        first = next(t for t in access["tables"] if t["id"] == 1)
        self.assertEqual(
            first,
            {
                "id": 1,
                "name": "Hospitals",
                "created_by": "owner",
                "people": [
                    {"email": EDITOR, "role": "editor", "seen": True},
                    {"email": VIEWER, "role": "viewer", "seen": False},
                ],
            },
        )
        self.assertEqual(access["teammates"][0]["permission"], "read")
        self.assertTrue(access["teammates"][0]["last_seen"])
        mine = self.guest("list_tables", who=EDITOR.upper())
        self.assertEqual(mine["me"], {"role": "teammate", "email": EDITOR})
        self.assertEqual([t["role"] for t in mine["items"]], ["editor"])
        self.assertNotIn("Private", json.dumps(mine))
        self.assertEqual(
            self.guest("get_table", id=1, permission="read")["table"]["role"], "viewer"
        )
        self.assertEqual(self.grant("viewer"), {"ok": True, "seen": True})
        self.error(self.guest("table_renamed", id=1, name="No"), READ_ONLY)
        self.assertEqual(self.revoke(), {"ok": True, "stopped": 0})
        self.error(self.revoke(), "That person has no access to this table.")
        self.assertEqual(self.guest("list_tables")["items"], [])
        for key in (1, 2, 999):
            self.error(self.guest("get_table", id=key), PRIVATE)

    def test_only_owner_and_listed_write_guests_manage_the_trick(self) -> None:
        self.error(self.grant(who="Bad"), "Enter an email like name@example.com.")
        self.error(self.grant("guest"), "Choose Viewer or Editor.")
        Path(self.data, "full_access.json").write_text(json.dumps([ADMIN.upper()]))
        self.grant()
        self.grant("viewer", VIEWER)
        for name in (
            "list_access",
            "access_granted",
            "access_removed",
            "list_do_not_contact",
            "do_not_contact_removed",
            "treg_connected",
            "treg_status",
            "treg_disconnected",
            "treg_limits_set",
            "run_reported",
        ):
            for email, permission in [
                (EDITOR, "write"),
                (VIEWER, "write"),
                (ADMIN, "read"),
                ("other@team.example", "write"),
            ]:
                with self.subTest(name=name, email=email):
                    self.error(self.guest(name, who=email, permission=permission), OWNER)
        self.assertTrue(self.guest("list_access", who=ADMIN)["ok"])
        self.assertTrue(self.guest("treg_status", who=ADMIN)["ok"])
        self.assertEqual(self.guest("list_tables", who=ADMIN)["me"]["role"], "owner")
        self.error(
            self.guest("table_created", who=ADMIN, permission="read", name="No", kind="people"),
            READ_ONLY,
        )


class SharedTables(Shared):
    def test_creator_gets_editor_on_fresh_table_and_private_copy(self) -> None:
        made = self.guest("table_created", name="Mine", kind="companies")["id"]
        mine = self.guest("get_table", id=made)["table"]
        self.assertEqual((mine["role"], mine["created_by"]), ("editor", EDITOR))
        self.assertTrue(self.guest("table_renamed", id=made, name="New")["ok"])
        self.assertEqual(self.guest("list_tables", who=VIEWER)["items"], [])
        self.grant()
        self.grant("viewer", VIEWER)
        self.add()
        link = self.add_column("Link", "formula", {"formula": 'JOIN("https://", {Domain})'})["id"]
        self.add_column(
            "Review",
            "ai",
            {"question": "Why?", "answer": "text"},
            {"column_id": link, "op": "is", "value": "https://atlas.example"},
        )
        self.error(self.guest("table_duplicated", who=VIEWER, id=1, name="No"), READ_ONLY)
        copy = self.guest("table_duplicated", id=1, name="Copy")["id"]
        tables = self.query("list_access")["tables"]
        self.assertEqual(len(tables), 3)
        self.assertEqual(tables[0]["people"], [{"email": EDITOR, "role": "editor", "seen": True}])
        self.assertEqual(tables[0]["created_by"], EDITOR)
        self.assertEqual(len(tables[-1]["people"]), 2)
        self.error(self.guest("get_table", who=VIEWER, id=copy), PRIVATE)
        columns = self.cols(copy)
        self.assertEqual(columns[-1]["only_run_if"]["column_id"], columns[-2]["id"])
        self.assertEqual(
            self.guest("list_rows", table_id=copy)["items"][0]["cells"][str(columns[-2]["id"])][
                "value"
            ],
            "https://atlas.example",
        )
        self.error(
            self.guest("table_removed", id=1),
            "Only the table's creator or the owner can remove it.",
        )
        self.error(self.guest("table_removed", id=made, permission="read"), READ_ONLY)
        self.grant("viewer", table_id=made)
        self.error(self.guest("table_removed", id=made), READ_ONLY)
        self.assertTrue(self.guest("table_removed", id=copy)["ok"])
        self.assertEqual({t["id"] for t in self.query("list_access")["tables"]}, {1, made})
        self.assertTrue(self.event("table_removed", id=made)["ok"])

    def test_linked_records_have_separate_roles(self) -> None:
        col = self.people()
        self.grant(table_id=2)
        table = self.guest("get_table", id=2)["table"]
        self.assertIsNone(table["company_table_id"])
        self.assertEqual(self.guest("overview"), {"ok": True, "tables": 1, "count": 1})
        self.assertIsNone(self.guest("get_row", id=2)["row"]["company"]["row_id"])
        self.assertIsNone(self.guest("list_rows", table_id=2)["items"][0]["company"]["row_id"])
        self.error(self.guest("get_row", id=1), PRIVATE)
        args: dict[str, Any] = {"column_id": col, "scope": "test", "row_ids": "[]"}
        self.assertEqual(self.guest("run_preview", **args)["rows"], 0)
        self.grant("viewer")
        self.assertEqual(self.guest("get_row", id=2)["row"]["company"]["row_id"], 1)
        self.assertEqual(self.guest("run_preview", **args)["rows"], 1)
        self.grant()
        self.revoke(table_id=2)
        self.assertIsNone(self.guest("list_tables")["items"][0]["people_table_id"])
        self.error(self.guest("column_saved", id=3), PRIVATE)
        self.grant("viewer", table_id=2)
        self.error(self.guest("column_saved", id=3), READ_ONLY)

    def test_import_ownership_and_rechecking_at_every_step(self) -> None:
        self.grant()
        self.grant("editor", VIEWER)
        with patch("app.now", return_value="2000-01-01T00:00:00Z"):
            upload = self.guest("import_started", table_id=1)["import_id"]
        other = self.guest("import_started", table_id=1, who=VIEWER)["import_id"]
        first = {"import_id": upload, "position": 0, "text": "Name,Domain\n"}
        last = {
            "import_id": upload,
            "position": 1,
            "text": "Mine,example.test\nMine,example.test\n",
        }
        self.assertNotEqual(other, upload)
        self.assertTrue(self.guest("import_chunk_added", **first)["ok"])
        self.error(self.guest("import_chunk_added", who=VIEWER, **last), PRIVATE)
        self.error(self.guest("import_preview", import_id=upload, who=VIEWER), PRIVATE)
        self.assertFalse(self.query("import_preview", import_id=upload)["ok"])
        self.grant("viewer")
        self.error(self.guest("import_chunk_added", **last), READ_ONLY)
        self.error(self.guest("import_preview", import_id=upload), READ_ONLY)
        self.grant()
        self.assertTrue(self.guest("import_chunk_added", **last)["ok"])
        preview = self.guest("import_preview", import_id=upload)
        self.assertEqual(preview["rows"], 2)
        finish = {"import_id": upload, "mapping": json.dumps(preview["suggested"]), "dedupe_by": ""}
        self.error(self.guest("import_finished", who=VIEWER, **finish), PRIVATE)
        self.revoke()
        self.error(self.guest("import_chunk_added", **first), PRIVATE)
        self.error(self.guest("import_finished", **finish), PRIVATE)
        self.assertEqual(self.rows()["total"], 0)
        self.grant()
        reply = self.guest("import_finished", **finish)
        self.assertEqual(reply["imported"], 1)
        self.assertEqual(reply["skipped"][0]["count"], 1)
        self.assertFalse(self.guest("import_finished", **finish)["ok"])
        self.assertTrue(
            self.guest(
                "import_chunk_added", who=VIEWER, import_id=other, position=0, text="Name\nOther"
            )["ok"]
        )


class SharedPeople(Shared):
    def person(self) -> dict[str, Any]:
        item: dict[str, Any] = self.guest("get_row", id=2)["row"]
        return item

    def act(self, name: str, *, accept_risk: bool = False) -> dict[str, Any]:
        fields: dict[str, Any] = {"accept_risk": accept_risk} if name == "person_approved" else {}
        return self.guest(name, row_id=2, revision=self.person()["revision"], **fields)

    def test_staged_guest_import_rescreens_global_deletion_and_blocks_at_commit(self) -> None:
        email = self.people()
        self.edit(email, "gone@clinic.example", 2)
        target = self.guest("table_created", kind="people", name="Upload")["id"]
        upload = self.guest("import_started", table_id=target)["import_id"]
        self.guest(
            "import_chunk_added",
            import_id=upload,
            position=0,
            text="Name,Email\nFirst,GONE@clinic.example\nSecond,two@sub.skip.example\nThird,third@ok.example",
        )
        preview = self.guest("import_preview", import_id=upload)
        self.assertTrue(on_person(self, "person_deleted", row_id=2)["ok"])
        self.event("do_not_contact_added", entries='["skip.example"]', reason="Private reason")
        params = {"import_id": upload, "mapping": json.dumps(preview["suggested"]), "dedupe_by": ""}
        self.grant("viewer", table_id=target)
        self.error(self.guest("import_finished", **params), READ_ONLY)
        self.assertEqual(len(self.cols(target)), 4)
        self.assertEqual(self.rows(target)["total"], 0)
        self.grant(table_id=target)
        result = self.guest("import_finished", **params)
        self.assertEqual(result["imported"], 2)
        self.assertEqual(result["skipped"], [{"reason": "Deleted person", "count": 1}])
        self.error(self.guest("import_finished", **params), PRIVATE)
        exported = self.guest("export_table", table_id=target, scope="all")
        self.assertEqual((exported["exported"], exported["left_out"]), (1, 1))
        self.assertIn("Third", json.dumps(exported))
        self.assertNotIn("Private reason", json.dumps(self.guest("list_rows", table_id=target)))

    def test_global_blocks_return_only_visible_counts(self) -> None:
        email = self.people()
        self.edit(email, "one@clinic.example", 2)
        self.event("table_duplicated", id=2, name="Hidden")
        for i in (2, 3):
            self.assertTrue(on_person(self, "person_approved", i, accept_risk=True)["ok"])
        args = {"entries": '["one@clinic.example"]', "reason": "Asked"}
        self.error(self.guest("do_not_contact_added", **args), READ_ONLY)
        self.grant("viewer", table_id=2)
        self.error(self.guest("do_not_contact_added", **args), READ_ONLY)
        self.grant()
        self.error(self.guest("do_not_contact_added", permission="read", **args), READ_ONLY)
        self.assertEqual(self.guest("do_not_contact_added", **args)["unapproved"], 1)
        for i in (2, 3):
            detail = self.query("get_row", id=i)["row"]
            self.assertEqual(detail["approval"], "pending")
            self.assertTrue(detail["blocked"])
            self.assertEqual(detail["decisions"][0]["by"], EDITOR)

    def test_global_deletion_uses_the_whole_revision_but_visible_counts(self) -> None:
        email = self.people()
        self.edit(email, "one@clinic.example", 2)
        self.grant(table_id=2)
        old = self.person()["deletion"]["revision"]
        self.event("table_duplicated", id=2, name="Private")
        self.event("row_added", table_id=3, values='{"9":"Another"}')
        self.error(
            self.guest("person_deleted", row_id=2, revision=old),
            "This person changed. Review the row and try again.",
        )
        scope = self.person()["deletion"]
        self.assertEqual(scope["rows"], 1)
        self.assertEqual(self.query("get_row", id=2)["row"]["deletion"]["rows"], 2)
        self.grant("viewer", table_id=3)
        self.error(
            self.guest("person_deleted", row_id=2, revision=scope["revision"]),
            "This person changed. Review the row and try again.",
        )
        self.revoke(table_id=3)
        self.assertEqual(
            self.guest("person_deleted", row_id=2, revision=self.person()["deletion"]["revision"]),
            {"ok": True, "removed": 1, "blocked": True},
        )
        self.assertEqual(self.rows(2)["total"], 0)
        self.assertEqual(self.rows(3)["total"], 1)
        self.assertIn("Another", json.dumps(self.rows(3)))
        address = self.add_column("Email", "email", table_id=2)["id"]
        self.error(
            self.event(
                "row_added",
                table_id=2,
                values=json.dumps({"4": "Return", str(address): "one@clinic.example"}),
            ),
            "That address belongs to a deleted person.",
        )

    def test_decisions_are_attributed_and_need_the_reviewed_message(self) -> None:
        email = self.people()
        self.edit(email, "one@clinic.example", 2)
        draft = self.add_column("Greeting", "message_draft", BRIEF, table_id=2)["id"]
        self.grant(table_id=2)
        run = self.start(draft)
        self.error(
            self.act("person_approved", accept_risk=True),
            "Wait for the message to finish before approving.",
        )
        self.event("run_stopped", id=run)
        before = self.person()["revision"]
        self.edit(draft, "Ready for review", 2)
        self.error(
            self.guest("person_approved", row_id=2, revision=before, accept_risk=True),
            "This person changed. Review the row and try again.",
        )
        self.assertTrue(self.act("person_approved", accept_risk=True)["ok"])
        self.assertEqual(self.person()["decided_by"], EDITOR)
        self.assertTrue(self.act("person_rejected")["ok"])
        self.assertEqual(self.guest("list_tables")["items"][0]["approved"], 0)
        self.assertTrue(self.act("decision_undone")["ok"])
        history = self.person()["decisions"]
        self.assertEqual([d["action"] for d in history], ["undone", "rejected", "approved"])
        self.assertTrue(all(d["by"] == EDITOR and d["at"] for d in history))
        self.assertEqual(self.person()["approval"], "pending")

    def test_bulk_approval_excludes_a_message_in_progress(self) -> None:
        email = self.people(2)
        self.connect()
        run = self.start(email)
        jobs = self.claim(run)["items"]
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(
                run,
                *[
                    {
                        "work_id": j["work_id"],
                        "candidates": [candidate("valid", f"clinic{i}.example")],
                    }
                    for i, j in enumerate(jobs)
                ],
            )
        draft = self.add_column("Greeting", "message_draft", BRIEF, table_id=2)["id"]
        self.edit(draft, "Already reviewed", 3)
        self.start(draft)
        self.grant(table_id=2)
        selection = json.dumps(
            [
                {"id": r["id"], "revision": r["revision"]}
                for r in self.guest("list_rows", table_id=2)["items"]
            ]
        )
        self.assertEqual(
            self.guest("people_approved", table_id=2, row_ids=selection),
            {
                "ok": True,
                "approved": 1,
                "left_out": [{"reason": "Message in progress", "count": 1}],
            },
        )
        self.assertEqual(self.query("get_row", id=3)["row"]["decided_by"], EDITOR)
        self.assertEqual(self.query("get_row", id=4)["row"]["approval"], "pending")

    def test_bulk_approvals_require_a_reviewed_selection(self) -> None:
        email = self.people()
        self.connect()
        run = self.start(email)
        work = self.claim(run)["items"][0]
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(
                run,
                {"work_id": work["work_id"], "candidates": [candidate("valid", "clinic0.example")]},
            )
        message = self.add_column("Greeting", "message_draft", BRIEF, table_id=2)["id"]
        self.grant(table_id=2)
        failure = "The selection changed. Review the rows and try again."
        self.error(self.guest("people_approved", table_id=2, row_ids="[2]"), failure)
        previous = json.dumps([{"id": 2, "revision": self.person()["revision"]}])
        self.edit(message, "Edited", 2)
        self.error(self.guest("people_approved", table_id=2, row_ids=previous), failure)
        fresh = json.dumps([{"id": 2, "revision": self.person()["revision"]}])
        self.assertEqual(self.guest("people_approved", table_id=2, row_ids=fresh)["approved"], 1)
        self.assertEqual(self.person()["decided_by"], EDITOR)


class AccessMatrix(Shared):
    """Use real IDs and valid inputs to reach the permission check on every table path."""

    def setUp(self) -> None:
        super().setUp()
        self.add()
        self.ai = self.add_column("Region", "ai", {"question": "Where?", "answer": "text"})["id"]
        self.run_id = self.start(self.ai)
        self.grant()
        self.grant("viewer", VIEWER)
        Path(self.data, "full_access.json").write_text(json.dumps([ADMIN]))

    def test_table_paths_recheck_their_actual_object(self) -> None:
        # An extra table_id on indirect calls must never grant access.
        stranger = "other@team.example"
        shared = self.guest("table_created", who=stranger, kind="companies", name="Mine")["id"]
        readable: dict[str, dict[str, Any]] = {
            "get_table": {"id": 1},
            "get_row": {"id": 1},
            "list_rows": {"table_id": 1},
            "list_runs": {"table_id": 1},
            "formula_preview": {"table_id": 1, "formula": "{Name}"},
            "run_preview": {"column_id": self.ai, "scope": "test", "row_ids": "[]"},
            "export_table": {"table_id": 1, "scope": "all"},
        }
        changes: dict[str, dict[str, Any]] = {
            "table_renamed": {"id": 1, "name": "Hidden"},
            "table_duplicated": {"id": 1, "name": "Hidden"},
            "table_removed": {"id": 1},
            "column_added": {"table_id": 1},
            "column_saved": {"id": self.ai},
            "column_changed": {"id": self.ai},
            "column_hidden": {"id": self.ai, "hidden": True},
            "column_moved": {"id": self.ai, "position": 1},
            "column_removed": {"id": self.ai},
            "row_added": {"table_id": 1},
            "cell_edited": {"row_id": 1, "column_id": 1, "value": "Hidden"},
            "rows_removed": {"table_id": 1, "row_ids": "[1]"},
            "import_started": {"table_id": 1},
            "guest_company_search_started": {
                "table_id": 1,
                "description": "Test",
                "max_rows": 1,
                "try_treg": False,
            },
            "guest_run_started": {**readable["run_preview"], "expected_cost": 0, "redo": False},
            "run_stopped": {"id": self.run_id},
            "guest_run_resumed": {"id": self.run_id},
            "person_approved": {"row_id": 1, "accept_risk": True},
            "people_approved": {"table_id": 1, "row_ids": "[1]"},
            "person_rejected": {"row_id": 1},
            "decision_undone": {"row_id": 1},
            "person_deleted": {"row_id": 1},
        }
        assigned: dict[str, dict[str, Any]] = {
            "work_claimed": {"run_id": self.run_id, "limit": 1},
            "answers_saved": {"run_id": self.run_id, "answers": "[{}]"},
            "companies_found": {"run_id": self.run_id, "companies": "[]", "done": True},
        }
        for name, fields in {**readable, **changes, **assigned}.items():
            with self.subTest(name=name):
                params = {"table_id": shared, **fields}
                self.error(self.guest(name, who=stranger, **params), PRIVATE)
                self.error(
                    self.guest(name, who=stranger, **{**params, next(iter(fields)): 999}), PRIVATE
                )
                for who, permission in ((VIEWER, "write"), (EDITOR, "read"), (ADMIN, "read")):
                    reply = self.guest(name, who=who, permission=permission, **params)
                    if name in readable:
                        self.assertTrue(reply["ok"], reply)
                    else:
                        self.error(reply, OTHER_WORKER if name in assigned else READ_ONLY)
                if name in readable:
                    for who in (EDITOR, ADMIN):
                        self.assertTrue(self.guest(name, who=who, **params)["ok"])
        self.assertEqual(self.history(1)["state"], "running")

    def test_nested_resumption_cannot_be_used_to_check_for_private_runs(self) -> None:
        self.revoke()
        self.guest("table_created", kind="companies", name="My table")
        other = self.add_column("Label", "ai", {"question": "Why?", "answer": "text"}, table_id=2)[
            "id"
        ]
        for i in (self.run_id, 999, 0, 2**65):
            self.error(
                self.guest(
                    "guest_run_started",
                    column_id=other,
                    scope="test",
                    row_ids=json.dumps({"resume": i}),
                ),
                PRIVATE,
            )

    def test_ids_outside_the_sqlite_range_are_still_private(self) -> None:
        for name, key in (
            ("get_table", "id"),
            ("get_row", "id"),
            ("column_saved", "id"),
            ("work_claimed", "run_id"),
        ):
            with self.subTest(name=name):
                fields: dict[str, Any] = {key: 2**70, "limit": 1}
                self.error(self.guest(name, **fields), PRIVATE)

    def test_editor_must_echo_the_review_even_for_free_research(self) -> None:
        self.event("run_stopped", id=self.run_id)
        args = {"column_id": self.ai, "scope": "test", "row_ids": "[]", "redo": False}
        plan = self.guest("run_preview", **args)
        self.assertIn("reviewed_rows", plan)
        self.error(
            self.guest("guest_run_started", **args, expected_rows=1, expected_cost=0),
            "The rows to run changed. Check the confirmation again.",
        )
