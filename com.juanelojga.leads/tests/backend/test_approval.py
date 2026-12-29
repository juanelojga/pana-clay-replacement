"""Decisions, Do not contact and export through the public Leads handlers."""

import json
from pathlib import Path
from typing import Any
from unittest.mock import patch

import treg
from test_people import PEOPLE, PERSON, Linked
from test_research import IDEAL, QUESTION
from test_treg import Paid, candidate, foreground


def on_person(test: Linked, action: str, row_id: int, **params: object) -> dict[str, Any]:
    detail = test.query("get_row", id=row_id)
    target = detail.get("row", {})
    if action == "person_deleted":
        target = target.get("deletion", {})
    revision = target.get("revision", "")
    return test.event(action, row_id=row_id, revision=revision, **params)


class Review(Linked):
    def person(self, row: int = 2) -> dict[str, Any]:
        result: dict[str, Any] = self.query("get_row", id=row)["row"]
        return result

    def test_people_start_pending_and_companies_have_no_decision(self) -> None:
        self.people()
        row = self.person()
        self.assertEqual(row["approval"], "pending")
        self.assertEqual((row["decided_by"], row["decided_at"]), (None, None))
        self.assertFalse(row["blocked"])
        self.assertEqual(row["decisions"], [])
        self.assertNotIn("approval", self.person(1))
        self.assertNotIn("decisions", self.person(1))

    def test_filter_and_step_past_a_person_who_no_longer_matches(self) -> None:
        col = self.people(3)
        self.edit(col, "person@clinic1.example", 5)
        filters: list[dict[str, Any]] = [
            {"op": "approval_is", "value": "pending"},
            {"op": "blocked_is", "value": False},
            {"column_id": col, "op": "email_status_is", "value": "missing"},
        ]
        page = self.rows(
            2,
            search="clinic",
            filters=json.dumps(filters),
            sort=6,
            direction="desc",
            offset="row:5",
        )
        self.assertEqual((page["previous"], page["following"]), (6, 4))
        self.assertEqual((page["total"], page["matching"]), (3, 2))
        self.assertEqual([r["id"] for r in page["items"]], [6, 4])
        for r in page["items"]:
            for key in ("approval", "blocked", "decided_by", "decided_at", "revision"):
                self.assertEqual(r[key], self.person(r["id"])[key])
            self.assertNotIn("decisions", r)
        self.assertNotIn("approval", self.rows()["items"][0])
        for table, f in (
            (1, filters[0]),
            (2, {**filters[0], "value": "green"}),
            (2, {**filters[1], "value": "fake"}),
        ):
            self.error(self.rows(table, filters=json.dumps([f])), "That filter is not valid.")

    def test_tables_count_only_people_approvals(self) -> None:
        self.people()
        self.event("table_created", kind="people", name="Other")
        other, people, companies = self.query("list_tables")["items"]
        self.assertEqual((other["approved"], people["approved"]), (0, 0))
        self.assertNotIn("approved", companies)

    def test_reject_no_email_and_undo_keep_history_and_protect_removal(self) -> None:
        self.people(2)
        self.error(on_person(self, "person_rejected", row_id=1), "Only people can be rejected.")
        self.error(on_person(self, "decision_undone", row_id=3), "This person is already Pending.")
        initial = self.person(3)
        self.assertEqual(on_person(self, "person_rejected", row_id=3), {"ok": True})
        rejected = self.person(3)
        self.assertEqual(rejected["approval"], "rejected")
        self.assertEqual(rejected["decided_by"], "owner")
        self.assertTrue(rejected["decided_at"].endswith("Z"))
        self.assertEqual(
            rejected["decisions"],
            [{"action": "rejected", "by": "owner", "at": rejected["decided_at"]}],
        )
        self.error(
            self.event(
                "rows_removed",
                table_id=2,
                row_ids=json.dumps([{"id": 3, "revision": initial["revision"]}]),
            ),
            "The selection changed. Review the rows and try again.",
        )
        self.assertEqual(on_person(self, "decision_undone", row_id=3), {"ok": True})
        person = self.person(3)
        self.assertEqual(
            (person["approval"], person["decided_by"], person["decided_at"]),
            ("pending", None, None),
        )
        self.assertEqual([d["action"] for d in person["decisions"]], ["undone", "rejected"])
        self.assertEqual(self.person(4)["decisions"], [])


class Contacts(Linked):
    def block(self, *entries: object, reason: str = "Asked") -> dict[str, Any]:
        return self.event("do_not_contact_added", entries=json.dumps(entries), reason=reason)

    def test_list_paging_and_import_report_overlap(self) -> None:
        self.assertEqual(self.query("list_do_not_contact"), {"ok": True, "items": []})
        self.assertEqual(
            self.block(
                " Team@Atlas.Example ",
                "WWW.Atlas.Example.",
                "bad",
                "atlas.example",
                "bad email@example",
                "team@atlas.example",
            ),
            {
                "ok": True,
                "added": 2,
                "already_listed": 2,
                "invalid": ["bad", "bad email@example"],
                "unapproved": 0,
            },
        )
        self.assertEqual(self.block("ATLAS.EXAMPLE")["already_listed"], 1)
        self.assertEqual(self.block(*(f"unit{i}.example" for i in range(100)))["added"], 100)
        page = self.query("list_do_not_contact", search="EXAMPLE", before="")
        self.assertEqual(len(page["items"]), 100)
        self.assertEqual(page["items"][0]["value"], "unit99.example")
        tail = self.query("list_do_not_contact", search="example", before=page["next"])
        self.assertNotIn("next", tail)
        domain, address = tail["items"]
        self.assertEqual((domain["value"], domain["kind"]), ("atlas.example", "domain"))
        self.assertEqual((address["value"], address["kind"]), ("team@atlas.example", "email"))
        self.assertEqual((address["reason"], address["added_by"]), ("Asked", "owner"))
        self.assertTrue(address["added_at"].endswith("Z"))
        self.assertEqual(self.query("list_do_not_contact", search="TEAM@")["items"], [address])
        self.assertEqual(self.event("do_not_contact_removed", id=domain["id"]), {"ok": True})
        self.error(
            self.event("do_not_contact_removed", id=domain["id"]),
            "That entry is no longer on the list.",
        )

    def test_bad_imports_add_nothing(self) -> None:
        self.error(self.block(), "Add at least one email or domain.")
        self.error(self.block(*["atlas.example"] * 1001), "Add up to 1,000 entries at a time.")
        self.error(
            self.block("wrong", None, "bad@invalid"), "None of those is an email or a domain."
        )
        self.error(
            self.block("atlas.example", reason="a" * 201),
            "Use 200 characters or fewer for the reason.",
        )
        self.assertEqual(self.query("list_do_not_contact")["items"], [])

    def test_blocks_work_email_candidates_and_company_with_label_boundaries(self) -> None:
        col = self.people(4)
        self.edit(2, "support.company.example", 3)
        run = self.start(col)
        self.claim(run)
        self.save(
            run,
            *[
                {
                    "work_id": 5 + i,
                    "candidates": [
                        {"email": e, "source": "https://clinic.example"} for e in addresses
                    ],
                }
                for i, addresses in enumerate(
                    [
                        ["alex@a.example", "b@co.example"],
                        ["a@east.org.example"],
                        ["c@other.example"],
                        ["d@notorg.example"],
                    ]
                )
            ],
        )
        self.block("B@co.example", "ORG.EXAMPLE", "company.example", "c@other.example")

        def blocked() -> list[int]:
            result = self.rows(2, filters='[{"op":"blocked_is","value":"true"}]')
            return [r["id"] for r in result["items"]]

        self.assertEqual(blocked(), [5, 6, 7])
        for i in [5, 6, 7]:
            self.assertTrue(self.query("get_row", id=i)["row"]["blocked"])
        self.event("do_not_contact_removed", id=4)
        self.assertEqual(blocked(), [5, 6, 7])
        self.event("do_not_contact_removed", id=3)
        self.assertEqual(blocked(), [5, 6])

    def test_removal_drops_only_this_rows_decisions_and_does_not_block_return(self) -> None:
        col = self.people()
        self.edit(col, "name@a.example", 2)
        self.event("table_duplicated", id=2, name="Also here")
        on_person(self, "person_rejected", row_id=2)
        on_person(self, "person_rejected", row_id=3)
        self.assertEqual(self.event("rows_removed", table_id=2, row_ids="[2]")["removed"], 1)
        self.assertEqual(self.query("get_row", id=3)["row"]["approval"], "rejected")
        new = self.event("row_added", table_id=2, values='{"4":"Re-added"}')["id"]
        self.assertTrue(self.edit(col, "name@a.example", new)["ok"])
        self.assertEqual(self.query("get_row", id=new)["row"]["decisions"], [])
        self.assertEqual(self.query("list_do_not_contact")["items"], [])


class Deletion(Paid):
    def test_delete_every_copy_and_candidates_keep_other_people_and_late_work_out(self) -> None:
        col = self.people(2)
        run = self.start(col)
        self.claim(run)
        candidates = [
            {"email": addr, "source": "https://clinic.example/team"}
            for addr in ["Sam@a.example", "alternate@b.example"]
        ]
        self.save(run, {"work_id": 3, "candidates": candidates}, {"work_id": 4, "not_found": True})
        on_person(self, "person_rejected", row_id=3)
        self.event("table_duplicated", id=2, name="Copy")
        self.edit(self.cols(3)[-1]["id"], "sam@A.example", 5)
        run = self.start(col, redo=True)
        self.claim(run)
        self.error(
            on_person(self, "person_deleted", row_id=1),
            "Only people can be deleted this way. Remove a company with Remove rows.",
        )
        self.assertEqual(
            on_person(self, "person_deleted", row_id=3), {"ok": True, "removed": 2, "blocked": True}
        )
        self.error(on_person(self, "person_deleted", row_id=3), "That row no longer exists.")
        for table, kept in [(2, 4), (3, 6)]:
            self.assertEqual([p["id"] for p in self.rows(table)["items"]], [kept])
        entries = self.query("list_do_not_contact")["items"]
        self.assertEqual([e["value"] for e in entries], ["Deleted person"] * 2)
        self.assertEqual([e["reason"] for e in entries], ["Deleted on request"] * 2)
        self.assertEqual(self.query("list_do_not_contact", search="sam")["items"], [])
        late = self.save(
            run, {"work_id": 5, "candidates": candidates}, {"work_id": 6, "not_found": True}
        )
        self.assertTrue(late["finished"])
        self.assertEqual(late["saved"], 1)
        self.assertEqual(self.rows(2)["total"], 1)

    def test_secondary_address_does_not_identify_another_person(self) -> None:
        col = self.people(2)
        shared = self.add_column("Manager email", "email", table_id=2)["id"]
        for row in (3, 4):
            self.edit(col, f"{row}@work.example", row)
            self.edit(shared, "shared@other.example", row)
        self.assertEqual(on_person(self, "person_deleted", row_id=3)["removed"], 1)
        self.assertFalse(self.query("get_row", id=4)["row"]["blocked"])
        self.assertEqual(self.cell(shared, 4)["value"], "shared@other.example")
        self.assertEqual(len(self.query("list_do_not_contact")["items"]), 1)

    def test_shared_mailbox_does_not_override_or_get_hashed_as_a_personal_address(self) -> None:
        for i, heading in enumerate(["Team email", "Custom field"]):
            table = self.event("table_created", name=f"Test {i}", kind="people")["id"]
            file = self.event("import_started", table_id=table)["import_id"]
            self.event(
                "import_chunk_added",
                import_id=file,
                position=0,
                text=(
                    f"Name,{heading},Work email\nA,team@site.example,a{i}@site.example\n"
                    f"B,team@site.example,b{i}@site.example\n"
                ),
            )
            mapping = self.query("import_preview", import_id=file)["suggested"]
            mapping[1]["new"]["type"] = "email"
            self.event("import_finished", import_id=file, mapping=json.dumps(mapping), dedupe_by="")
            first, second = self.rows(table)["items"]
            target = self.query("get_row", id=first["id"])["row"]
            self.assertEqual(target["deletion"]["rows"], 1)
            result = on_person(self, "person_deleted", row_id=first["id"])
            self.assertEqual(result["removed"], 1)
            self.assertFalse(self.query("get_row", id=second["id"])["row"]["blocked"])
            self.assertEqual(
                self.cell(self.cols(table)[-2]["id"], second["id"])["value"], "team@site.example"
            )
            self.assertEqual(len(self.query("list_do_not_contact")["items"]), i + 1)

    def test_changes_to_a_shared_reference_require_another_confirmation(self) -> None:
        col = self.people(2)
        manager = self.add_column("Manager email", "email", table_id=2)["id"]
        self.edit(col, "one@work.example", 3)
        self.edit(col, "two@work.example", 4)
        self.assertTrue(on_person(self, "person_approved", row_id=4, accept_risk=True)["ok"])
        old = self.query("get_row", id=3)["row"]["deletion"]
        self.edit(manager, "one@work.example", 4)
        self.error(
            self.event("person_deleted", row_id=3, revision=old["revision"]),
            "This person changed. Review the row and try again.",
        )
        new = self.query("get_row", id=3)["row"]["deletion"]
        self.assertEqual((new["rows"], new["shared_rows"], new["blocked_rows"]), (1, 1, 0))
        self.assertEqual(on_person(self, "person_deleted", row_id=3)["removed"], 1)
        other = self.query("get_row", id=4)["row"]
        self.assertFalse(other["blocked"])
        self.assertEqual(other["approval"], "approved")
        self.assertEqual(self.cell(manager, 4)["value"], "")
        export = self.query("export_table", table_id=2, scope="approved", offset=0)
        self.assertEqual(export["exported"], 1)
        self.assertNotIn("one@work", json.dumps(export))

    def test_explicit_aliases_survive_research_as_private_deletion_matches(self) -> None:
        col = self.people()
        for i, heading in enumerate(["Email alias", "Other contact field"]):
            alias = self.add_column(heading, "email", table_id=2)["id"]
            self.assertTrue(self.edit(alias, f"alias{i}@site.example", 2)["ok"])
        run = self.start(col)
        (item,) = self.claim(run)["items"]
        self.save(run, {"work_id": item["work_id"], "candidates": [candidate("primary")]})
        self.assertEqual(self.cell(col, 2)["value"], "primary@clinic0.example")
        self.assertEqual(on_person(self, "person_deleted", row_id=2)["removed"], 1)
        file = self.event("import_started", table_id=2)["import_id"]
        self.event(
            "import_chunk_added",
            import_id=file,
            position=0,
            text="Name,Email\nA,alias0@site.example\nB,Alias1@site.example\nC,primary@clinic0.example\n",
        )
        mapping = self.query("import_preview", import_id=file)["suggested"]
        result = self.event(
            "import_finished", import_id=file, mapping=json.dumps(mapping), dedupe_by=""
        )
        self.assertEqual(result["imported"], 0)
        self.assertEqual(len(self.query("list_do_not_contact")["items"]), 3)
        self.assertEqual(self.query("export_table", table_id=2, scope="all", offset=0)["rows"], [])

    def test_a_shared_candidate_blocks_mapped_work_addresses_after_a_rename(self) -> None:
        col = self.people()
        run = self.start(col)
        (item,) = self.claim(run)["items"]
        self.save(
            run,
            {
                "work_id": item["work_id"],
                "candidates": [candidate("primary"), candidate("alternative")],
            },
        )
        others = []
        for i, heading in enumerate(["Work email", "Business email", "Contact field"]):
            table = self.event("table_created", name=f"Other {i}", kind="people")["id"]
            file = self.event("import_started", table_id=table)["import_id"]
            self.event(
                "import_chunk_added",
                import_id=file,
                position=0,
                text=f"Name,{heading}\nOther,alternative@clinic0.example\n",
            )
            mapping = self.query("import_preview", import_id=file)["suggested"]
            mapping[1]["new"]["type"] = "text" if i == 1 else "email"
            self.event("import_finished", import_id=file, mapping=json.dumps(mapping), dedupe_by="")
            if i:
                self.assertTrue(self.change(self.cols(table)[-1]["id"], "Manager email", {})["ok"])
            others.append((table, self.rows(table)["items"][0]["id"]))
        review = self.query("get_row", id=2)["row"]["deletion"]
        self.assertEqual((review["rows"], review["shared_rows"], review["blocked_rows"]), (1, 3, 3))
        self.assertEqual(on_person(self, "person_deleted", row_id=2)["removed"], 1)
        for table, row in others:
            kept = self.query("get_row", id=row)["row"]
            self.assertTrue(kept["blocked"])
            self.assertNotIn("alternative@", json.dumps(kept))
            exported = self.query("export_table", table_id=table, scope="all", offset=0)
            self.assertEqual((exported["rows"], exported["left_out"]), ([], 1))

    def test_queued_suggestion_does_not_replace_the_only_mapped_address(self) -> None:
        col = self.people()
        original = self.add_column("Contact field", "email", table_id=2)["id"]
        self.edit(original, "original@site.example", 2)
        self.connect()
        run = self.start(col)
        (item,) = self.claim(run)["items"]
        with patch("subprocess.Popen"):
            self.save(
                run,
                {"work_id": item["work_id"], "candidates": [candidate("other", "site.example")]},
            )
        target = self.query("get_row", id=2)["row"]["deletion"]
        self.assertEqual(target["pending"], 1)
        self.assertEqual(on_person(self, "person_deleted", row_id=2)["removed"], 1)
        self.assertEqual(len(self.query("list_do_not_contact")["items"]), 2)
        self.assertEqual(self.history()["real_cost"], 0)

    def test_pending_candidate_on_a_different_person_cannot_expand_deletion(self) -> None:
        col = self.people(2)
        self.edit(col, "shared@site.example", 3)
        old = self.query("get_row", id=3)["row"]["deletion"]
        self.connect()
        run = self.start(col)
        (item,) = self.claim(run)["items"]
        with patch("subprocess.Popen"):
            self.save(
                run,
                {"work_id": item["work_id"], "candidates": [candidate("shared", "site.example")]},
            )
        self.error(
            self.event("person_deleted", row_id=3, revision=old["revision"]),
            "This person changed. Review the row and try again.",
        )
        target = self.query("get_row", id=3)["row"]["deletion"]
        self.assertEqual((target["rows"], target["shared_rows"], target["blocked_rows"]), (1, 1, 1))
        self.assertEqual(target["pending"], 1)
        self.assertEqual(on_person(self, "person_deleted", row_id=3)["removed"], 1)
        self.assertTrue(self.query("get_row", id=4)["row"]["blocked"])
        self.assertEqual(self.history()["state"], "finished")
        self.assertEqual(self.history()["real_cost"], 0)

    def test_delete_scope_survives_a_renamed_manager_column(self) -> None:
        self.people(2)
        shared = self.add_column("Manager email", "email", table_id=2)["id"]
        for row in (3, 4):
            self.edit(shared, "shared@other.example", row)
        old = self.query("get_row", id=3)["row"]
        self.assertFalse(old["has_address"])
        self.assertTrue(self.change(shared, "Email", {})["ok"])
        changed = self.query("get_row", id=3)["row"]
        self.assertFalse(changed["has_address"])
        self.assertEqual(changed["deletion"]["rows"], 1)
        self.error(
            self.event("person_deleted", row_id=3, revision=old["deletion"]["revision"]),
            "This person changed. Review the row and try again.",
        )
        self.assertEqual(
            on_person(self, "person_deleted", row_id=3),
            {"ok": True, "removed": 1, "blocked": False},
        )
        self.assertEqual(self.cell(shared, 4)["value"], "shared@other.example")

    def test_deletion_rechecks_copies_and_addresses_on_a_different_row(self) -> None:
        col = self.people()
        self.edit(col, "one@example.org", 2)
        before = self.query("get_row", id=2)["row"]
        self.event("table_duplicated", id=2, name="Another table")
        after = self.query("get_row", id=2)["row"]
        self.assertEqual(after["deletion"]["rows"], 2)
        alt = self.add_column("Secondary", "email", table_id=3)["id"]
        self.edit(alt, "alternate@other.example", 3)
        for target in [before, after]:
            self.error(
                self.event("person_deleted", row_id=2, revision=target["deletion"]["revision"]),
                "This person changed. Review the row and try again.",
            )
        self.assertEqual(self.rows(3)["total"], 1)
        self.assertEqual(on_person(self, "person_deleted", row_id=2)["removed"], 2)
        self.assertEqual(len(self.query("list_do_not_contact")["items"]), 2)

    def test_explicitly_mapped_address_survives_renaming_and_copy(self) -> None:
        def upload(table: int, heading: str, i: int) -> dict[str, Any]:
            file = self.event("import_started", table_id=table)["import_id"]
            self.event(
                "import_chunk_added",
                import_id=file,
                position=0,
                text=f"Name,{heading}\nSample,Person{i}@site.example\n",
            )
            mapping = self.query("import_preview", import_id=file)["suggested"]
            if "new" in mapping[1]:
                mapping[1]["new"]["type"] = "email"
            return self.event(
                "import_finished", import_id=file, mapping=json.dumps(mapping), dedupe_by=""
            )

        for i, heading in enumerate(["Correo electrónico", "Work address", "Contact field"]):
            table = self.event("table_created", kind="people", name="Import " + str(i))["id"]

            self.assertEqual(upload(table, heading, i)["imported"], 1)
            row = self.rows(table)["items"][0]["id"]
            self.assertTrue(self.query("get_row", id=row)["row"]["has_address"])
            self.change(self.cols(table)[-1]["id"], "Manager email", {})
            copy = self.event("table_duplicated", id=table, name="Copy " + str(i))["id"]
            self.assertEqual(
                on_person(self, "person_deleted", row_id=row),
                {"ok": True, "removed": 2, "blocked": True},
            )
            self.assertEqual(self.rows(copy)["total"], 0)
            self.assertEqual(upload(table, heading, i)["imported"], 0)

    def test_discarded_candidate_becomes_a_permanent_private_match_on_delete(self) -> None:
        col = self.people(2)
        run = self.start(col)
        first, second = self.claim(run)["items"]
        self.event(
            "do_not_contact_added", entries='["lost@site.example","other.example"]', reason=""
        )
        raw = self.query("list_do_not_contact")["items"]
        reply = self.save(
            run,
            {
                "work_id": first["work_id"],
                "candidates": [
                    candidate("lost", "site.example"),
                    candidate("hidden", "other.example"),
                ],
            },
            {"work_id": second["work_id"], "not_found": True},
        )
        self.assertTrue(reply["finished"])
        target = self.query("get_row", id=3)["row"]
        self.assertTrue(target["has_address"])
        self.assertNotIn("lost@", json.dumps(target))
        self.assertTrue(on_person(self, "person_deleted", row_id=3)["blocked"])
        entries = self.query("list_do_not_contact")["items"]
        self.assertEqual(
            [e["value"] for e in entries if e["kind"] == "hash"], ["Deleted person"] * 2
        )
        self.assertNotIn("lost@", json.dumps(entries))
        for entry in raw:
            self.event("do_not_contact_removed", id=entry["id"])
        for address in ("lost@site.example", "hidden@other.example"):
            self.error(self.edit(col, address, 4), "That address belongs to a deleted person.")

    def test_do_not_contact_applies_to_business_email_even_as_text(self) -> None:
        self.event("do_not_contact_added", entries='["stop.example"]', reason="")
        for table_id, kind in [(2, "email"), (3, "text")]:
            self.event("table_created", kind="people", name=f"Business {kind}")
            upload = self.event("import_started", table_id=table_id)["import_id"]
            self.event(
                "import_chunk_added",
                import_id=upload,
                position=0,
                text="Name,Business email\nExample,someone@sub.stop.example\n",
            )
            mapping = self.query("import_preview", import_id=upload)["suggested"]
            self.assertEqual(mapping[1]["new"]["type"], "email")
            mapping[1]["new"]["type"] = kind
            self.event(
                "import_finished", import_id=upload, mapping=json.dumps(mapping), dedupe_by=""
            )
            row = self.rows(table_id)["items"][0]
            self.assertTrue(row["blocked"])
            self.assertEqual(
                self.query("export_table", table_id=table_id, scope="all", offset=0)["rows"], []
            )
            addr = self.cols(table_id)[-1]["id"]
            self.edit(addr, "ok@company.example", row["id"])
            work = self.add_column("Work email", "work_email", table_id=table_id)["id"]
            self.edit(work, "allowed@company.example", row["id"])
            self.assertTrue(
                on_person(self, "person_approved", row_id=row["id"], accept_risk=True)["ok"]
            )
            self.edit(addr, "old@stop.example", row["id"])
            self.assertEqual(self.query("get_row", id=row["id"])["row"]["approval"], "pending")
            self.error(
                self.query("export_table", table_id=table_id, scope="approved", offset=0),
                "Nobody in this table is approved yet.",
            )

    def test_earlier_find_people_claim_cannot_restore_deleted_person(self) -> None:
        self.people(2)
        old = self.query("get_row", id=3)["row"]
        run = self.start(3, redo=True)
        first, second = self.claim(run)["items"]
        current = self.query("get_row", id=3)["row"]
        self.assertEqual(current["deletion"]["company_lookups"], 1)
        self.error(
            self.event("person_deleted", row_id=3, revision=old["deletion"]["revision"]),
            "This person changed. Review the row and try again.",
        )
        self.assertTrue(on_person(self, "person_deleted", row_id=3)["ok"])
        result = self.save(
            run,
            {"work_id": first["work_id"], "people": [PERSON]},
            {"work_id": second["work_id"], "people": [PERSON]},
        )
        self.assertEqual(result["saved"], 1)
        self.assertEqual(
            result["rejected"],
            [{"work_id": first["work_id"], "error": "This person was deleted on request."}],
        )
        self.assertTrue(result["finished"])
        self.assertEqual([r["id"] for r in self.rows(2)["items"]], [4])

    def test_redact_a_shared_candidate_without_erasing_an_unrelated_person(self) -> None:
        col = self.people(2)
        run = self.start(col)
        self.claim(run)
        private = {**candidate("alternate"), "source": "https://removed.example/alternate"}
        other = candidate("other", "clinic1.example")
        self.save(
            run,
            {"work_id": 3, "candidates": [candidate("first"), private]},
            {"work_id": 4, "candidates": [other, private]},
        )
        self.assertTrue(on_person(self, "person_approved", row_id=4, accept_risk=True)["ok"])
        target = self.query("get_row", id=3)["row"]["deletion"]
        self.assertEqual((target["shared_rows"], target["blocked_rows"]), (1, 1))
        self.assertEqual(on_person(self, "person_deleted", row_id=3)["removed"], 1)
        kept = self.query("get_row", id=4)["row"]
        self.assertEqual(kept["approval"], "pending")
        self.assertTrue(kept["blocked"])
        self.assertNotIn("alternate", json.dumps(kept))
        self.assertEqual(self.cell(col, 4)["candidates"], [other])
        self.assertEqual(self.cell(col, 4)["value"], other["email"])

    def test_fail_closed_if_key_permissions_change_or_key_is_unavailable(self) -> None:
        col = self.people(2)
        self.edit(col, "gone@company.example", 3)
        self.edit(col, "kept@company.example", 4)
        on_person(self, "person_deleted", row_id=3)
        key = Path(self.data) / "deletions.key"
        error = "Cannot check deleted people. Restore the private deletion key and try again."
        key.chmod(0o644)
        self.error(self.query("export_table", table_id=2, scope="all", offset=0), error)
        key.chmod(0o600)
        self.assertTrue(self.query("get_row", id=4)["ok"])
        key.unlink()
        self.error(on_person(self, "person_deleted", row_id=4), error)
        self.error(self.edit(col, "gone@company.example", 4), error)
        self.assertFalse(key.exists())

    def test_no_address_matches_only_the_selected_row(self) -> None:
        self.people(2)
        self.assertEqual(
            on_person(self, "person_deleted", row_id=3),
            {"ok": True, "removed": 1, "blocked": False},
        )
        self.assertEqual(self.rows(2)["items"][0]["id"], 4)
        self.assertEqual(self.query("list_do_not_contact")["items"], [])

    def test_reviewed_email_edits_and_failed_changes(self) -> None:
        col = self.people(2)
        self.edit(col, "original@ok.example", 3)
        self.edit(col, "gone@ok.example", 4)
        on_person(self, "person_deleted", row_id=4)
        self.event(
            "do_not_contact_added", entries='["a@example.org","WWW.Example.Com."]', reason=""
        )
        on_person(self, "person_rejected", row_id=3)
        self.edit(5, "Director", 3)
        for address in ["A@Example.ORG", "a@example.com", "a@sub.EXAMPLE.COM"]:
            self.error(self.edit(col, address, 3), "That address is on Do not contact.")
        self.error(
            self.edit(col, "GONE@OK.EXAMPLE", 3), "That address belongs to a deleted person."
        )
        self.assertEqual(self.cell(col, 3)["value"], "original@ok.example")
        self.assertEqual(self.query("get_row", id=3)["row"]["approval"], "rejected")
        self.assertTrue(self.edit(col, "second@ok.example", 3)["ok"])
        row = self.query("get_row", id=3)["row"]
        self.assertEqual(row["approval"], "pending")
        self.assertEqual(row["decisions"][0]["action"], "reset_by_edit")
        self.assertEqual(row["decisions"][0]["by"], "owner")
        self.assertEqual(self.cell(col, 3)["email_status"], "probable")
        on_person(self, "person_rejected", row_id=3)
        self.assertTrue(self.edit(col, "", 3)["ok"])
        self.assertEqual(self.query("get_row", id=3)["row"]["approval"], "pending")

    def test_import_checks_every_email_before_dedupe_or_storage(self) -> None:
        col = self.people()
        run = self.start(col)
        self.claim(run)
        self.save(
            run,
            {
                "work_id": 2,
                "candidates": [
                    {"email": "first@ok.example", "source": "https://clinic.example"},
                    {"email": "next@ok.example", "source": "https://clinic.example"},
                ],
            },
        )
        on_person(self, "person_deleted", row_id=2)
        self.event("do_not_contact_added", entries='["skip.example"]', reason="")
        self.event("table_created", kind="people", name="New")
        file_id = self.event("import_started", table_id=3)["import_id"]
        self.event(
            "import_chunk_added",
            import_id=file_id,
            position=0,
            text=(
                "Name,Email\nGone,FIRST@ok.example\nAlso gone,next@OK.EXAMPLE\n"
                "Kept,one@live.example\nBlocked,two@sub.skip.example\nTypo,invalid\n"
            ),
        )
        preview = self.query("import_preview", import_id=file_id)
        self.assertNotIn("first@ok.example", json.dumps(preview).lower())
        self.assertEqual(preview["suggested"][1], {"new": {"name": "Email", "type": "email"}})
        reply = self.event(
            "import_finished",
            import_id=file_id,
            mapping=json.dumps(preview["suggested"]),
            dedupe_by="",
        )
        self.assertEqual(reply["skipped"], [{"reason": "Deleted person", "count": 2}])
        self.assertEqual((reply["imported"], reply["dropped_values"]), (3, 1))
        self.assertEqual([r["blocked"] for r in self.rows(3)["items"]], [False, True, False])
        self.assertEqual(self.query("pending_work")["items"], [])
        file_id = self.event("import_started", table_id=3)["import_id"]
        self.event(
            "import_chunk_added",
            import_id=file_id,
            position=0,
            text="Name,Email\nGone,first@ok.example",
        )
        mapping = self.query("import_preview", import_id=file_id)["suggested"]
        self.assertIn("column_id", mapping[1])
        result = self.event(
            "import_finished", import_id=file_id, mapping=json.dumps(mapping), dedupe_by=""
        )
        self.assertEqual(result["skipped"], [{"reason": "Deleted person", "count": 1}])


class Screening(Paid):
    def block(self, *entries: str) -> None:
        result = self.event("do_not_contact_added", entries=json.dumps(entries), reason="")
        self.assertTrue(result["ok"], result)

    def test_quote_skips_contacts_once_before_limits_and_other_reasons(self) -> None:
        col = self.people(7)
        self.event("column_saved", id=col)
        self.edit(2, "east.clinic0.example", 1)
        self.edit(col, "other@team.north.example", 8)
        self.edit(col, "other@north.example", 9)
        self.connect()
        self.change(col, "Work email", {"try_treg": True})
        before = self.preview(col)
        self.block("CLINIC0.example", "other@team.north.example", "north.example")
        plan = self.preview(col)
        self.assertEqual(
            (plan["rows"], plan["skipped"]), (5, [{"reason": "Do not contact", "count": 2}])
        )
        self.assertEqual(plan["calls"], before["calls"])
        self.assertEqual(plan["max_cost"], before["max_cost"])
        none = self.query(
            "run_preview", column_id=col, scope="selected", row_ids="[8,9]", redo=True
        )
        self.assertEqual(
            (none["rows"], none["calls"], none["max_cost"]), (0, {"checks": 0, "lookups": 0}, 0)
        )
        self.assertEqual(none["skipped"], plan["skipped"])
        companies = self.query("run_preview", column_id=3, scope="all", row_ids="[]", redo=True)
        self.assertEqual(companies["rows"], 6)
        for name, kind, settings in (("Fit", "fit_score", IDEAL), ("Other", "ai", QUESTION)):
            extra = self.add_column(name, kind, settings)["id"]
            self.event("column_saved", id=extra)
            self.assertEqual(self.preview(extra, "all")["rows"], 7)

    def test_legacy_start_cannot_swap_who_is_eligible(self) -> None:
        col = self.people(2)
        self.block("clinic0.example")
        quote = self.query("run_preview", column_id=col, scope="test", row_ids="[]", redo=False)
        self.assertEqual(quote["rows"], 1)
        self.event("do_not_contact_removed", id=1)
        self.block("clinic1.example")
        for selection in ("[]", quote.get("reviewed_rows", "[]")):
            self.error(
                self.event(
                    "run_started",
                    column_id=col,
                    scope="test",
                    row_ids=selection,
                    redo=False,
                    expected_rows=1,
                    expected_cost=0,
                ),
                "The rows to run changed. Check the confirmation again.",
            )
        self.assertEqual(self.claim(self.start(col))["items"][0]["row_id"], 3)

    def test_recheck_before_start_claim_and_after_pause(self) -> None:
        col = self.people(3)
        before = self.preview(col)
        self.block("clinic0.example")
        stale = self.event(
            "run_started",
            column_id=col,
            scope="test",
            row_ids=before["reviewed_rows"],
            redo=False,
            expected_rows=3,
            expected_cost=0,
        )
        self.assertFalse(stale["ok"])
        run = self.start(col)
        self.block("clinic1.example")
        self.assertEqual([item["row_id"] for item in self.claim(run)["items"]], [6])
        self.event("run_stopped", id=run)
        self.block("clinic2.example")
        result = self.history()
        self.assertEqual((result["state"], result["left"]), ("finished", 0))
        self.assertFalse(self.event("run_resumed", id=run)["ok"])
        self.assertEqual(self.query("pending_work")["items"], [])

    def test_stored_alternate_excludes_row_before_quote(self) -> None:
        col = self.people()
        run = self.start(col)
        self.claim(run)
        self.save(run, {"work_id": 2, "candidates": [candidate("first"), candidate("alt")]})
        self.connect()
        self.assertEqual(self.preview(col)["stored"], 1)
        self.block("alt@clinic0.example")
        plan = self.preview(col)
        self.assertEqual((plan["rows"], plan["max_cost"], plan["calls"]["checks"]), (0, 0, 0))

    def test_save_only_allowed_candidates_and_never_retry_a_deleted_person(self) -> None:
        col = self.people(4)
        self.edit(col, "gone@clinic3.example", 8)
        on_person(self, "person_deleted", row_id=8)
        run = self.start(col)
        self.claim(run)
        self.block("never@clinic0.example", "no.example")
        denied = {**candidate("never"), "source": "https://discarded.example/no"}
        first = {**candidate("a"), "source": "https://ok.example/first"}
        other = candidate("b")
        batch = [
            {"work_id": 5, "candidates": [denied, first, other]},
            {"work_id": 6, "candidates": [denied, candidate("x", "sub.no.example")]},
            {"work_id": 7, "candidates": [other, candidate("Gone", "clinic3.EXAMPLE")]},
        ]
        result = self.save(run, *batch)
        rejected = [{"work_id": 7, "error": "This person was deleted on request."}]
        self.assertEqual(
            result,
            {
                "ok": True,
                "saved": 2,
                "already_saved": 0,
                "rejected": rejected,
                "left": 0,
                "finished": True,
            },
        )
        retry = self.save(run, *batch)
        self.assertEqual(
            (retry["saved"], retry["already_saved"], retry["rejected"]), (0, 2, rejected)
        )
        self.assertEqual(self.cell(col, 5)["candidates"], [first, other])
        empty = self.cell(col, 6)
        self.assertEqual((empty["value"], empty["state"], empty["candidates"]), ("", "done", []))
        rows = self.rows(2)["items"]
        self.assertEqual([row["blocked"] for row in rows], [False, True])
        self.assertNotIn("discarded.example", json.dumps(rows))
        self.assertNotIn("never@", json.dumps(rows))
        self.assertEqual(self.query("pending_work")["items"], [])
        for entry in self.query("list_do_not_contact")["items"]:
            if entry["kind"] != "hash":
                self.event("do_not_contact_removed", id=entry["id"])
        self.assertFalse(self.query("get_row", id=6)["row"]["blocked"])

    def test_discarded_address_retains_later_overlapping_rules(self) -> None:
        col = self.people(2)
        run = self.start(col)
        items = self.claim(run)["items"]
        self.block("test@sub.first.example", "second.example")
        self.save(
            run,
            {
                "work_id": items[0]["work_id"],
                "candidates": [candidate("test", "sub.first.example")],
            },
            {
                "work_id": items[1]["work_id"],
                "candidates": [candidate("test", "sub.second.example")],
            },
        )
        self.block("first.example", "test@sub.second.example")
        self.event("table_duplicated", id=2, name="Copy")
        self.event("do_not_contact_removed", id=1)
        self.event("do_not_contact_removed", id=2)
        for table in (2, 3):
            self.assertEqual([r["blocked"] for r in self.rows(table)["items"]], [True, True])
            self.assertEqual(
                self.query("export_table", table_id=table, scope="all", offset="0")["left_out"], 2
            )
        self.event("do_not_contact_removed", id=3)
        self.assertEqual([r["blocked"] for r in self.rows(2)["items"]], [False, True])
        self.event("do_not_contact_removed", id=4)
        self.assertFalse(any(r["blocked"] for r in self.rows(3)["items"]))
        self.assertNotIn("test@", json.dumps(self.query("get_row", id=3)))

    def test_discarded_address_stays_blocked_when_plain_entry_becomes_private(self) -> None:
        col = self.people(2)
        self.edit(col, "never@clinic0.example", 3)
        self.block("never@clinic0.example")
        entry = self.query("list_do_not_contact")["items"][0]
        run = self.start(col)
        work_id = self.claim(run)["items"][0]["work_id"]
        self.assertEqual(
            self.save(run, {"work_id": work_id, "candidates": [candidate("never")]})["saved"], 1
        )
        self.assertTrue(self.query("get_row", id=4)["row"]["blocked"])
        self.assertTrue(on_person(self, "person_deleted", row_id=3)["blocked"])
        self.error(
            self.event("do_not_contact_removed", id=entry["id"]),
            "That entry is no longer on the list.",
        )
        self.assertTrue(self.query("get_row", id=4)["row"]["blocked"])
        self.assertNotIn("never@", json.dumps(self.query("list_do_not_contact")))

    def test_new_company_block_withdraws_claim_without_saving_late_people(self) -> None:
        self.people()
        run = self.start(3, redo=True)
        self.claim(run)
        self.block("clinic0.example")
        late = self.save(run, {"work_id": 2, "not_found": True})
        self.assertEqual(
            late["rejected"], [{"work_id": 2, "error": "This row is on Do not contact."}]
        )
        self.assertEqual(self.cell(3)["value"], "1")
        self.assertTrue(late["finished"])

    def test_background_lookups_never_check_deleted_or_blocked_results(self) -> None:
        col = self.people(4)
        self.edit(col, "gone@there.example", 8)
        on_person(self, "person_deleted", row_id=8)
        self.connect()
        self.change(col, "Work email", {"try_treg": True})
        run = self.start(col)
        self.claim(run)
        found = iter(["skip@some.example", "GONE@there.example", "valid@here.example"])
        checks = []

        def lookup(_key: str, job: treg.Call, *, mock: bool) -> treg.Receipt:
            if job.kind == "email_lookup":
                email = next(found)
                if email.startswith("skip"):
                    self.block("some.example")
                return treg.Receipt(3000, "Directory", "found", {"email": email})
            checks.append(job.payload["email"])
            return treg.Receipt(1000, "Verifier", "valid", {})

        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", side_effect=lookup),
            patch("app.notify_owner") as notify,
        ):
            self.save(run, *[{"work_id": i, "not_found": True} for i in (5, 6, 7)])
        self.assertEqual(checks, ["valid@here.example"])
        self.assertEqual([r["id"] for r in self.rows(2)["items"]], [5, 7])
        self.assertTrue(self.query("get_row", id=5)["row"]["blocked"])
        self.assertEqual(self.cell(col, 5)["value"], "")
        self.assertEqual(self.cell(col, 7)["email_status"], "verified")
        history = self.history()
        self.assertEqual(
            (history["checks"], history["lookups"], history["real_cost"], history["reserved"]),
            (1, 3, 0.01, 0),
        )
        notify.assert_called_once()
        self.assertNotIn("@", str(notify.call_args))

    def test_list_change_during_paid_check_keeps_only_allowed_evidence_and_one_charge(self) -> None:
        col = self.people(2)
        self.connect()
        run = self.start(col)
        self.claim(run)
        calls = []

        def check(_key: str, job: treg.Call, *, mock: bool) -> treg.Receipt:
            calls.append(job.payload["email"])
            if len(calls) == 1:
                self.block("old@clinic0.example", "never@clinic0.example")
            return treg.Receipt(1000, "Verifier", "valid", {})

        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", side_effect=check),
        ):
            self.save(
                run,
                {
                    "work_id": 3,
                    "candidates": [candidate("old"), candidate("never"), candidate("ok")],
                },
                {"work_id": 4, "candidates": [candidate("never")]},
            )
        self.assertEqual(calls, ["old@clinic0.example", "ok@clinic0.example"])
        self.assertEqual(self.cell(col, 3)["candidates"], [candidate("ok")])
        self.assertEqual(self.cell(col, 3)["cost"], 0.002)
        self.assertEqual(self.cell(col, 4)["value"], "")
        self.assertTrue(self.query("get_row", id=4)["row"]["blocked"])
        self.assertEqual(self.history()["state"], "finished")

    def test_stored_checks_and_people_lookups_recheck_before_resume(self) -> None:
        col = self.people(2)
        run = self.start(col)
        self.claim(run)
        self.save(
            run,
            {"work_id": 3, "candidates": [candidate("old")]},
            {"work_id": 4, "candidates": [candidate("valid")]},
        )
        self.connect()
        with patch("subprocess.Popen"):
            run = self.start(col)
        self.assertTrue(self.event("treg_disconnected")["ok"])
        self.assertEqual(self.history()["state"], "paused")
        self.block("old@clinic0.example")
        self.connect()
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", wraps=treg.call) as calls,
        ):
            self.assertTrue(self.event("run_resumed", id=run)["ok"])
            calls.assert_called_once()
            self.assertEqual(calls.call_args.args[1].payload, {"email": "valid@clinic0.example"})
        self.assertEqual(self.history()["state"], "finished")

        self.change(3, "Leaders", {**PEOPLE, "try_treg": True})
        run = self.start(3, redo=True)
        claims = self.claim(run)["items"]
        with patch("subprocess.Popen"):
            self.save(run, *[{"work_id": c["work_id"], "not_found": True} for c in claims])
        self.event("treg_disconnected")
        self.block("clinic0.example", "clinic1.example")
        self.assertEqual(self.history(1)["state"], "finished")
        self.assertEqual(self.history(1)["lookups"], 0)


class Approvals(Paid):
    def approve(self, row: int, accept: bool = False) -> dict[str, Any]:
        return on_person(self, "person_approved", row_id=row, accept_risk=accept)

    def bulk(self, ids: list[Any], table: int = 2) -> dict[str, Any]:
        return self.event("people_approved", table_id=table, row_ids=json.dumps(ids))

    def checked_people(self, *outcomes: str) -> int:
        n = len(outcomes)
        col = self.people(n)
        self.event("column_saved", id=col)
        self.connect()
        run = self.start(col, scope="all")
        self.claim(run)
        with patch("subprocess.Popen", side_effect=foreground):
            self.save(
                run,
                *[
                    {"work_id": n + i + 1, "candidates": [candidate(status, f"clinic{i}.example")]}
                    for i, status in enumerate(outcomes)
                ],
            )
        return col

    def test_single_writes_recheck_revision_under_the_write_lock(self) -> None:
        col = self.people()
        self.edit(col, "old@company.example", 2)
        original = self.query("get_row", id=2)["row"]
        stale = original["revision"]
        self.edit(col, "new@company.example", 2)
        message = "This person changed. Review the row and try again."
        for action in ["person_approved", "person_rejected", "person_deleted"]:
            extra = {"accept_risk": True} if action == "person_approved" else {}
            token = original["deletion"]["revision"] if action == "person_deleted" else stale
            self.error(self.event(action, row_id=2, revision=token, **extra), message)
        self.assertEqual(self.cell(col, 2)["value"], "new@company.example")
        self.assertEqual(self.query("list_do_not_contact")["items"], [])
        self.assertTrue(self.approve(2, True)["ok"])
        self.error(self.event("decision_undone", row_id=2, revision=stale), message)
        self.assertEqual(self.query("get_row", id=2)["row"]["approval"], "approved")

    def test_redo_expiry_revokes_approval_in_reads_and_on_next_event(self) -> None:
        col = self.people()
        run = self.start(col)
        self.claim(run)
        self.save(run, {"work_id": 2, "candidates": [candidate("first")]})
        self.assertTrue(self.approve(2, True)["ok"])
        with patch("app.now") as clock:
            clock.return_value = "2026-12-31T00:00:00.000Z"
            redo = self.start(col, redo=True)
            for minute in ["00", "10", "20"]:
                clock.return_value = f"2026-12-31T00:{minute}:00.000Z"
                self.assertTrue(self.claim(redo)["items"])
            clock.return_value = "2026-12-31T00:31:00.000Z"
            row = self.query("get_row", id=2)["row"]
            self.assertEqual(row["approval"], "pending")
            self.assertEqual(row["decisions"][0]["action"], "reset_by_edit")
            self.assertEqual(row["decisions"][0]["at"], "2026-12-31T00:30:00.000Z")
            self.assertEqual(self.query("list_tables")["items"][0]["approved"], 0)
            self.error(
                self.query("export_table", table_id=2, scope="approved", offset=0),
                "Nobody in this table is approved yet.",
            )
            self.assertTrue(on_person(self, "person_rejected", row_id=2)["ok"])
            after = self.query("get_row", id=2)["row"]
            self.assertEqual(after["approval"], "rejected")
            self.assertEqual(after["decisions"][1:], row["decisions"])

    def test_approve_only_after_the_right_warning_and_once(self) -> None:
        col = self.checked_people("valid", "catchall", "invalid", "invalid")
        self.error(self.approve(1), "Only people can be approved.")
        self.error(self.approve(7, True), "Find a work email before approving this person.")
        self.error(
            self.approve(6),
            (
                "This email is Risky: the check was unclear or the server accepts any address. "
                "Confirm the warning to approve."
            ),
        )
        self.edit(col, "manual@place.example", 8)
        self.error(
            self.approve(8),
            "This email is Probable: nobody has checked it. Confirm the warning to approve.",
        )
        for row in (5, 6, 8):
            self.assertEqual(self.approve(row, row != 5), {"ok": True})
            self.assertEqual(self.approve(row), {"ok": True})
            detail = self.query("get_row", id=row)["row"]
            self.assertEqual(detail["approval"], "approved")
            self.assertEqual(
                detail["decisions"],
                [{"action": "approved", "by": "owner", "at": detail["decided_at"]}],
            )
        self.assertEqual(self.query("list_tables")["items"][0]["approved"], 3)
        self.assertEqual(self.edit(col, "new@place.example", 8), {"ok": True})
        self.assertEqual(self.query("get_row", id=8)["row"]["approval"], "pending")
        added = self.event(
            "do_not_contact_added",
            entries='["clinic0.example","valid@clinic0.example"]',
            reason="No",
        )
        self.assertEqual(added["unapproved"], 1)
        self.error(self.approve(5, True), "This person is on Do not contact.")
        for entry in self.query("list_do_not_contact")["items"]:
            self.event("do_not_contact_removed", id=entry["id"])
        detail = self.query("get_row", id=5)["row"]
        self.assertEqual(detail["approval"], "pending")
        self.assertEqual(detail["decisions"][0]["action"], "reset_by_do_not_contact")
        self.assertEqual(self.query("list_tables")["items"][0]["approved"], 1)
        self.event("column_removed", id=col)
        self.assertEqual(self.query("list_tables")["items"][0]["approved"], 0)

    def test_bulk_uses_five_pages_of_distinct_reviewed_people(self) -> None:
        self.event("table_created", kind="people", name="Pagination")
        text = "Name\n" + "".join(f"Row {n}\n" for n in range(501))
        upload = self.event("import_started", table_id=2)["import_id"]
        self.event("import_chunk_added", import_id=upload, position=0, text=text)
        result = self.event(
            "import_finished",
            import_id=upload,
            mapping='[{"column_id":3}]',
            dedupe_by="",
        )
        self.assertEqual(result["imported"], 501)
        selection = [
            {"id": row["id"], "revision": row["revision"]}
            for offset in range(0, 501, 100)
            for row in self.query("list_rows", table_id=2, offset=offset)["items"]
        ]
        self.assertEqual(len(selection), 501)
        self.error(self.bulk(selection), "Approve up to 500 people at a time.")
        self.assertEqual(
            self.bulk(selection[:500]),
            {
                "ok": True,
                "approved": 0,
                "left_out": [{"reason": "Email is not Verified", "count": 500}],
            },
        )

    def test_bulk_mixed_rechecks_table_membership_and_guarded_selection(self) -> None:
        self.checked_people("valid", "valid", "valid", "catchall", "invalid", "valid")
        self.error(self.bulk([1], 1), "Only people can be approved.")
        self.error(self.bulk([]), "Choose at least one person.")
        self.error(self.bulk([True]), "Choose at least one person.")
        self.error(self.bulk(list(range(1, 502))), "Approve up to 500 people at a time.")
        rows = self.rows(2)["items"]
        selection = [{"id": r["id"], "revision": r["revision"]} for r in rows]
        self.approve(8)
        self.event("do_not_contact_added", entries='["clinic2.example"]', reason="")
        self.error(self.bulk(selection), "The selection changed. Review the rows and try again.")
        self.assertEqual(self.query("get_row", id=7)["row"]["approval"], "pending")
        self.event("table_duplicated", id=2, name="Other people")
        result = self.bulk([7, 8, 9, 10, 11, 12, 13, 1, 7, 99])
        self.assertEqual(result["approved"], 2)
        self.assertEqual(
            {r["reason"]: r["count"] for r in result["left_out"]},
            {
                "Email is not Verified": 2,
                "Do not contact": 1,
                "Already approved": 1,
                "No longer exists": 3,
            },
        )
        self.assertEqual(self.bulk([8, 9, 10])["approved"], 0)
        self.assertEqual(self.bulk(list(range(1, 501)))["approved"], 0)
        self.assertEqual(self.query("get_row", id=13)["row"]["approval"], "pending")
        self.assertEqual(self.query("get_row", id=7)["row"]["decisions"][0]["action"], "approved")
        self.assertTrue(on_person(self, "decision_undone", row_id=7)["ok"])
        self.assertEqual(self.query("get_row", id=7)["row"]["approval"], "pending")


class Export(Linked):
    def export(self, table: int = 1, scope: str = "all", offset: str = "0") -> dict[str, Any]:
        return self.query("export_table", table_id=table, scope=scope, offset=offset)

    def test_export_companies_in_saved_column_order_with_escaping(self) -> None:
        self.error(self.export(scope="approved"), "Only people tables have approvals.")
        self.error(self.export(scope="secret"), "Choose all or approved.")
        for offset in ("-1", "banana", "1", "500", "500.0", "1" * 200):
            self.error(self.export(offset=offset), "Use a valid offset for the next page.")
        self.add_column("=Formula")
        self.add_column("Note")
        self.add_column("Draft", "ai", QUESTION)
        self.event("column_hidden", id=3, hidden=True)
        self.event("column_moved", id=4, position=3)
        note = 'São Paulo, "Centro"\n二'
        for i, name in enumerate(["=1", "+1", "-1", "@1"]):
            self.add(f"company{i}.example", name, **{"3": "=1+2", "4": note})
        self.add("sub.private.example", "Excluded")
        self.event("do_not_contact_added", entries='["private.example"]', reason="")
        result = self.export()
        self.assertEqual(result["columns"], ["Name", "Domain", "Note", "'=Formula"])
        self.assertEqual((result["exported"], result["left_out"]), (4, 1))
        self.assertNotIn("next", result)
        self.assertEqual([r[0] for r in result["rows"]], ["'=1", "'+1", "'-1", "'@1"])
        self.assertEqual(result["rows"][0][2:], [note, "'=1+2"])

    def test_draft_column_is_omitted_but_its_email_status_is_accurate(self) -> None:
        col = self.people()
        self.edit(col, "draft@place.example", 2)
        self.assertTrue(on_person(self, "person_approved", row_id=2, accept_risk=True)["ok"])
        result = self.export(2, "approved")
        self.assertNotIn("Work email", result["columns"])
        self.assertNotIn("draft@place.example", json.dumps(result))
        self.assertEqual(result["rows"][0][-4:-2], ["Probable", "Approved"])
        self.event("column_saved", id=col)
        self.assertEqual(self.export(2, "approved")["rows"][0][-5], "draft@place.example")

    def test_person_metadata_and_latest_restrictions_in_both_scopes(self) -> None:
        col = self.people(3)
        self.event("column_saved", id=col)
        self.edit(col, "via@place.example", 4)
        self.edit(col, "other@place.example", 5)
        self.error(self.export(2, "approved"), "Nobody in this table is approved yet.")
        for row in (4, 5):
            on_person(self, "person_approved", row_id=row, accept_risk=True)
        on_person(self, "person_rejected", row_id=6)
        self.event("do_not_contact_added", entries='["clinic0.example"]', reason="")
        for scope, count in (("all", 2), ("approved", 1)):
            result = self.export(2, scope)
            self.assertEqual((result["exported"], result["left_out"]), (count, 1))
            self.assertEqual(
                result["columns"][-5:],
                ["Work email", "Email status", "Approval", "Decided by", "Decided at"],
            )
            self.assertEqual(
                result["rows"][0][-5:-1], ["other@place.example", "Probable", "Approved", "owner"]
            )
            self.assertTrue(result["rows"][0][-1].endswith("Z"))
            self.assertNotIn("via@place", json.dumps(result))
            self.assertNotIn("leadership", json.dumps(result))
        self.event("do_not_contact_added", entries='["other@place.example"]', reason="")
        self.error(self.export(2, "approved"), "Nobody in this table is approved yet.")
        self.assertEqual(self.export(2)["rows"][0][-3], "Rejected")

    def test_same_size_changes_between_pages_are_detectable(self) -> None:
        text = "Name,Domain\n" + "".join(f"Row {n},row{n}.example\n" for n in range(502))
        upload = self.event("import_started", table_id=1)["import_id"]
        self.event("import_chunk_added", import_id=upload, position=0, text=text)
        result = self.event(
            "import_finished",
            import_id=upload,
            mapping='[{"column_id":1},{"column_id":2}]',
            dedupe_by="",
        )
        self.assertEqual(result["imported"], 502)
        first = self.export()
        self.assertEqual(
            (len(first["rows"]), first["next"], first["left_out"], first["exported"]),
            (500, 500, 0, 502),
        )
        last = self.export(offset=str(first["next"]))
        self.assertEqual(last["revision"], first["revision"])
        self.assertNotIn("next", last)
        self.assertEqual(
            last["rows"], [["Row 500", "row500.example"], ["Row 501", "row501.example"]]
        )
        self.edit(1, "Another", 1)
        self.assertNotEqual(self.export(offset="500")["revision"], first["revision"])
        self.event("do_not_contact_added", entries='["row501.example"]', reason="")
        last = self.export(offset="500")
        self.assertEqual((last["exported"], last["left_out"], len(last["rows"])), (501, 1, 1))

    def test_restricted_people_stay_out_of_copies_and_after_company_removal(self) -> None:
        self.people(2)
        run = self.start(8)
        self.claim(run)
        self.event(
            "do_not_contact_added", entries='["team@there.example","clinic0.example"]', reason=""
        )
        self.save(run, {"work_id": 4, "candidates": [candidate("team", "there.example")]})
        self.event("table_duplicated", id=2, name="People copy")
        self.event("rows_removed", table_id=1, row_ids="[1]")
        for table in (2, 3):
            self.assertEqual(self.export(table)["left_out"], 2)
            self.assertEqual(self.export(table)["rows"], [])


class Evidence(Paid):
    def test_company_lookup_needs_every_requirement_supported_and_keeps_cost(self) -> None:
        self.connect()
        brief = "Hospital software companies headquartered in Example City, founded before 1980"
        run = self.event(
            "company_search_started",
            table_id=1,
            description=brief,
            max_rows=2,
            try_treg=True,
            expected_cost=0.06,
        )["run_id"]
        self.claim(run)
        companies = [
            {
                "name": "Late",
                "domain": "late.example",
                "founded": 1982,
                "industry": "hospital software",
            },
            {
                "name": "Early",
                "domain": "early.example",
                "founded": 1970,
                "industry": "hospital software",
                "headquarters": "Example City",
            },
        ]
        receipt = treg.Receipt(3000, "Directory", "found", {"companies": companies})
        with (
            patch("subprocess.Popen", side_effect=foreground),
            patch("treg.call", return_value=receipt) as calls,
            patch("app.notify_owner") as notify,
        ):
            self.event("companies_found", run_id=run, companies="[]", done=True)
            summary = self.history(1)
            self.assertEqual(
                (summary["confirmed"], summary["candidates"], summary["real_cost"]), (0, 2, 0.003)
            )
            self.assertIn("0 of 2 confirmed", notify.call_args.args[0])
            self.assertEqual(self.cell(1, 1)["company_match"], "candidate")

            def review(row: int, year: int) -> dict[str, Any]:
                company = companies[row - 1]
                source = "https://" + str(company["domain"]) + "/about"
                return {
                    "row_id": row,
                    "domain": company["domain"],
                    "brief": brief,
                    "checked_all": True,
                    "checks": [
                        {"criterion": criterion, "met": met, "evidence": value, "source": source}
                        for criterion, met, value in (
                            ("Industry", True, "Hospital software"),
                            (
                                "Headquarters",
                                row == 2,
                                "Example City" if row == 2 else "Contact office only",
                            ),
                            ("Founded before 1980", year < 1980, str(year)),
                        )
                    ],
                }

            checks = [review(1, 1982), review(2, 1970)]
            for _ in range(2):
                result = self.event(
                    "companies_found", run_id=run, companies=json.dumps(checks), done=True
                )
                self.assertTrue(result["finished"])
            calls.assert_called_once()
        history = self.history(1)
        self.assertEqual(
            (
                history["confirmed"],
                history["candidates"],
                history["real_cost"],
                history["reserved"],
            ),
            (1, 1, 0.003, 0),
        )
        self.assertEqual(self.query("list_tables")["items"][0]["last_run"]["confirmed"], 1)
        self.assertEqual(self.cell(1, 1)["company_match"], "candidate")
        self.assertEqual(self.cell(1, 2)["company_match"], "confirmed")
        self.assertEqual(self.cell(1, 1)["checks"][2]["evidence"], "1982")
        self.assertEqual(self.rows()["total"], 2)

    def test_profile_alone_is_not_support_for_a_role(self) -> None:

        self.add()
        self.add_column("Leaders", "find_people", PEOPLE)
        run = self.start()
        self.claim(run)
        for source in (PERSON["profile_link"], "https://www.linkedin.com/in/example"):
            answer = self.save(run, {"work_id": 1, "people": [{**PERSON, "source": source}]})
            self.assertEqual(answer["saved"], 0)
            self.assertIn("supporting page", answer["rejected"][0]["error"])
        self.assertEqual(self.save(run, {"work_id": 1, "people": [PERSON]})["saved"], 1)
        self.assertEqual(self.cell(4, 2)["source"], PERSON["source"])
