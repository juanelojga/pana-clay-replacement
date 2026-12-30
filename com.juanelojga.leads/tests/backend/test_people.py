"""Find people and Work email through the public Leads handlers."""

import json
from itertools import permutations
from typing import Any

from app import trick
from pana_trick import Trick
from test_app import LeadsTest
from test_research import ResearchTable

PEOPLE = {"titles": ["CTO", "Head of IT"], "max_people": 2, "try_treg": False}


class PeopleColumns(ResearchTable):
    def test_save_creates_one_linked_table_and_copies_start_fresh(self) -> None:
        self.assertEqual(
            self.add_column("Leaders", "find_people", PEOPLE),
            {"ok": True, "id": 3, "draft": True},
        )
        self.assertEqual(self.cols()[-1]["settings"], PEOPLE)
        self.assertEqual(len(self.query("list_tables")["items"]), 1)
        self.event("column_saved", id=3)
        second = self.add_column("Board", "find_people", PEOPLE)["id"]
        self.event("column_saved", id=second)
        people, companies = self.query("list_tables")["items"]
        self.assertEqual(people["name"], "Hospitals people")
        self.assertEqual((people["company_table_id"], companies["people_table_id"]), (1, 2))
        self.assertEqual(self.query("get_table", id=1)["table"]["people_table_id"], 2)
        self.assertEqual(self.query("get_table", id=2)["table"]["company_table_id"], 1)
        self.assertEqual(
            [c["name"] for c in self.cols(2)], ["Name", "Role", "Company", "Profile link"]
        )
        self.assertTrue(self.event("table_duplicated", id=1, name="Copy")["ok"])
        self.assertIsNone(self.query("get_table", id=3)["table"]["people_table_id"])
        self.assertTrue(all(c["draft"] for c in self.cols(3)[2:]))
        self.event("column_saved", id=self.cols(3)[-1]["id"])
        self.assertEqual(self.query("get_table", id=3)["table"]["people_table_id"], 4)
        self.error(self.event("table_removed", id=1), 'Remove "Hospitals people" first.')
        self.assertTrue(self.event("table_removed", id=2)["ok"])
        self.assertTrue(self.event("table_removed", id=1)["ok"])

    def test_settings_on_add_and_change_and_read_only_company(self) -> None:
        self.event("table_created", name="Staff", kind="people")
        self.error(
            self.add_column("People", "find_people", PEOPLE, table_id=2),
            "Find people works on company tables only.",
        )
        col = self.add_column(
            "IT", "find_people", PEOPLE, {"column_id": 1, "op": "is", "value": "A"}
        )["id"]
        cases: list[tuple[dict[str, Any], str]] = [
            ({"titles": []}, "Add at least one job title."),
            ({"titles": [" "]}, "Add at least one job title."),
            ({"titles": ["IT"] * 11}, "Use up to 10 job titles."),
            ({"max_people": True}, "Ask for 1 to 10 people per company."),
            ({"max_people": 11}, "Ask for 1 to 10 people per company."),
            ({"try_treg": True}, "Connect treg before using it to fill gaps."),
        ]
        for invalid, message in cases:
            self.error(self.add_column("Bad", "find_people", {**PEOPLE, **invalid}), message)
            self.error(self.change(col, "IT", {**PEOPLE, **invalid}), message)
        self.assertTrue(self.change(col, "New", {"titles": [" CFO "], "max_people": 1})["ok"])
        self.assertEqual(
            self.cols()[-1]["settings"], {"titles": ["CFO"], "max_people": 1, "try_treg": False}
        )
        self.event("row_added", table_id=2, values='{"3":"Alex"}')
        self.error(self.edit(5, "Other"), "Company cannot be edited.")
        self.error(self.edit(col, "3"), "That column no longer exists.")


PERSON = {
    "name": "Maya López",
    "role": "CTO",
    "profile_link": "https://atlas.example/maya",
    "source": "https://atlas.example/leadership",
}


class Linked(ResearchTable):
    def start(self, col: int = 3, **overrides: object) -> int:
        params = {
            "column_id": col,
            "scope": "test",
            "row_ids": '{"ids":[]}',
            "redo": False,
            **overrides,
        }
        preview = self.query("run_preview", **params)
        result = self.event(
            "run_started",
            **{
                **params,
                "row_ids": preview["reviewed_rows"],
                "expected_rows": preview["rows"],
                "expected_cost": preview["max_cost"],
            },
        )
        self.assertTrue(result["ok"], result)
        return int(result["run_id"])

    def claim(self, run: int) -> dict[str, Any]:
        return self.event("work_claimed", run_id=run, limit=10)

    def save(self, run: int, *answers: dict[str, Any]) -> dict[str, Any]:
        return self.event("answers_saved", run_id=run, answers=json.dumps(answers))

    def people(self, count: int = 1) -> int:
        col = self.add_column("Leaders", "find_people", PEOPLE)["id"]
        self.event("column_saved", id=col)
        for index in range(count):
            self.add(f"clinic{index}.example", f"Clinic {index}")
        run = self.start(col, scope="all")
        while items := self.claim(run).get("items"):
            result = self.save(run, *[{"work_id": i["work_id"], "people": [PERSON]} for i in items])
            self.assertFalse(result["rejected"])
            if result["finished"]:
                break
        return int(self.add_column("Work email", "work_email", table_id=2)["id"])


class FindPeople(Linked):
    def test_name_and_profile_matches_are_transitive_in_any_order(self) -> None:
        col = self.add_column("People", "find_people", {**PEOPLE, "max_people": 3})["id"]
        self.event("column_saved", id=col)
        cases = list(
            permutations([PERSON, {**PERSON, "profile_link": ""}, {**PERSON, "name": "M. López"}])
        )
        for i in range(len(cases)):
            self.add(f"team{i}.example", f"Team {i}")
        run = self.start(col, scope="all")
        work = self.claim(run)["items"]
        result = self.save(
            run,
            *[
                {"work_id": row["work_id"], "people": group}
                for row, group in zip(work, cases, strict=True)
            ],
        )
        self.assertEqual(result["rejected"], [])
        self.assertEqual(
            [self.cell(col, row["row_id"])["value"] for row in work], ["1"] * len(cases)
        )
        self.assertEqual(self.rows(2)["total"], len(cases))
        for row in self.rows(2)["items"]:
            self.assertEqual(row["cells"]["7"]["value"], PERSON["profile_link"])

    def test_existing_person_gains_a_profile_which_prevents_a_spelling_duplicate(self) -> None:
        self.add()
        self.add_column("People", "find_people", PEOPLE)
        run = self.start()
        self.claim(run)
        self.save(run, {"work_id": 1, "people": [{**PERSON, "profile_link": ""}]})
        for work_id in (2, 3):
            run = self.start(redo=True)
            self.claim(run)
            variant = {**PERSON, "name": "M. López"}
            answer = [PERSON, variant] if work_id == 2 else [variant]
            self.save(run, {"work_id": work_id, "people": answer})
            self.assertEqual(self.rows(2)["total"], 1)
            self.assertEqual(self.cell(3)["value"], "1")
            self.assertEqual(self.cell(7, 2)["value"], PERSON["profile_link"])
            self.assertEqual(self.cell(4, 2)["value"], PERSON["name"])

    def test_test_then_save_linked_people_deduplicated_across_runs(self) -> None:
        self.add()
        self.add("pine.example", "Pine")
        self.add_column("Leaders", "find_people", PEOPLE)
        run = self.start()
        self.assertEqual(self.query("pending_work")["items"][0]["kind"], "find_people")
        work = self.claim(run)
        self.assertEqual(work["column"]["titles"], PEOPLE["titles"])
        self.assertEqual(work["column"]["max_people"], 2)
        self.assertEqual(
            work["items"][0],
            {
                "work_id": 1,
                "row_id": 1,
                "name": "Atlas",
                "domain": "atlas.example",
                "values": {"Name": "Atlas", "Domain": "atlas.example"},
            },
        )
        result = self.save(
            run,
            {"work_id": 1, "people": [PERSON, {**PERSON, "name": "Other"}]},
            {"work_id": 2, "not_found": True},
        )
        self.assertTrue(result["finished"], result)
        self.assertEqual((self.cell(3)["value"], self.cell(3, 2)["state"]), ("1", "not_found"))
        self.event("column_saved", id=3)
        linked = self.query("get_table", id=1)["table"]["people_table_id"]
        (person,) = self.rows(linked)["items"]
        detail = self.query("get_row", id=person["id"])["row"]
        self.assertEqual(detail["company"], {"row_id": 1, "name": "Atlas"})
        self.assertEqual(person["company"], detail["company"])
        self.assertEqual(
            [c["value"] for c in detail["cells"]],
            [PERSON["name"], "CTO", "Atlas", PERSON["profile_link"]],
        )
        self.assertEqual(detail["cells"][0]["source"], PERSON["source"])
        again = self.start(redo=True)
        self.claim(again)
        self.save(
            again, {"work_id": 3, "people": [{**PERSON, "name": "MAYA LÓPEZ", "profile_link": ""}]}
        )
        self.assertEqual(self.rows(linked)["total"], 1)
        self.event("run_stopped", id=again)
        self.error(self.save(again, {"work_id": 4, "people": [PERSON]}), "That run is stopped.")
        self.assertEqual(self.event("run_resumed", id=again)["left"], 1)
        self.assertEqual([r["row_id"] for r in self.claim(again)["items"]], [2])

    def test_bad_people_do_not_partly_save_or_block_other_companies(self) -> None:
        self.add()
        self.add("pine.example", "Pine")
        self.add_column("People", "find_people", PEOPLE)
        run = self.start()
        self.claim(run)
        for bad, message in [
            ([PERSON, {}], "Give each person a name."),
            (
                [{**PERSON, "source": "file:///foo"}],
                "Give each person a source link that starts with http:// or https://.",
            ),
            ([PERSON] * 3, "Send up to 2 people for this company."),
            ([{**PERSON, "profile_link": "bad"}], "Enter a link like https://example.com."),
        ]:
            result = self.save(
                run, {"work_id": 1, "people": bad}, {"work_id": 2, "people": [PERSON]}
            )
            self.assertEqual(result["rejected"], [{"work_id": 1, "error": message}])
            self.assertEqual(result["left"], 1)
            self.assertEqual(self.rows(2)["total"], 1)
        self.assertEqual(self.save(run, {"work_id": 1, "people": [PERSON]})["left"], 0)
        self.assertEqual(self.rows(2)["total"], 2)

    def test_company_name_is_live_then_remains_searchable_after_removal(self) -> None:
        self.add()
        self.add_column("People", "find_people", PEOPLE)
        run = self.start()
        self.claim(run)
        self.save(run, {"work_id": 1, "people": [PERSON]})
        self.assertTrue(self.edit(1, "Updated")["ok"])
        self.assertEqual(self.rows(2)["items"][0]["company"], {"row_id": 1, "name": "Updated"})
        self.event("rows_removed", table_id=1, row_ids="[1]")
        filters = json.dumps([{"column_id": 6, "op": "is", "value": "Updated"}])
        (kept,) = self.rows(2, filters=filters, sort="6", search="updated")["items"]
        self.assertEqual(kept["company"], {"row_id": None, "name": "Updated"})
        self.assertEqual(self.query("get_row", id=2)["row"]["company"], kept["company"])
        self.add()
        self.assertEqual(self.rows(2)["items"], [kept])
        self.event("rows_removed", table_id=2, row_ids="[2]")
        self.assertEqual(self.rows()["total"], 1)


class WorkEmail(Linked):
    def test_one_column_manual_status_validation_and_copy(self) -> None:
        self.error(
            self.add_column("Email", "work_email"), "Work email works on people tables only."
        )
        self.event("table_created", name="Staff", kind="people")
        self.error(
            self.add_column("Email", "work_email", {"try_treg": True}, table_id=2),
            "Connect treg before using it to fill gaps.",
        )
        result = self.add_column("Work", "work_email", table_id=2)
        self.assertEqual(result, {"ok": True, "draft": True, "id": 7})
        self.error(
            self.add_column("Work", "work_email", table_id=2),
            "A people table can have one Work email column.",
        )
        self.error(
            self.add_column("Second", "work_email", table_id=2),
            "A people table can have one Work email column.",
        )
        self.assertEqual(self.cols(2)[-1]["settings"], {"try_treg": False})
        self.event("row_added", table_id=2, values='{"3":"Sam"}')
        self.error(self.edit(7, "bad"), "Enter an email like name@example.com.")
        self.assertTrue(self.edit(7, "sam@atlas.example")["ok"])
        cell = self.cell(7)
        self.assertEqual(
            (cell["email_status"], cell["by_hand"], cell["candidates"]), ("probable", True, [])
        )
        self.assertEqual(self.rows(2)["items"][0]["cells"]["7"]["email_status"], "probable")
        self.event("column_saved", id=7)
        self.event("table_duplicated", id=2, name="Staff copy")
        copy = self.cell(self.cols(3)[-1]["id"], 2)
        self.assertEqual((copy["email_status"], copy["value"]), ("probable", "sam@atlas.example"))
        self.assertTrue(self.edit(7, "")["ok"])
        self.assertIsNone(self.cell(7)["email_status"])

    def test_candidates_are_ordered_sourced_and_never_verified_by_research(self) -> None:
        col = self.people(3)
        self.event("row_added", table_id=2, values='{"4":"No company"}')
        self.assertTrue(self.edit(col, "manual@clinic2.example", 6)["ok"])
        preview = self.query("run_preview", column_id=col, scope="test")
        self.assertEqual((preview["rows"], preview["max_cost"]), (2, 0))
        self.assertEqual(preview["unpaid"], "treg is not connected, so emails will stay Probable.")
        self.assertEqual(
            preview["skipped"],
            [
                {"reason": "Changed by hand", "count": 1},
                {"reason": "No company linked", "count": 1},
            ],
        )
        run = self.start(col)
        first, second = self.claim(run)["items"]
        self.assertEqual(
            [first[k] for k in ("name", "role", "company", "domain")],
            [PERSON["name"], "CTO", "Clinic 0", "clinic0.example"],
        )
        candidates = [
            {
                "email": "maya@clinic0.example",
                "source": "https://clinic0.example/team",
                "published": True,
            },
            {"email": "m@clinic0.example", "source": "https://clinic0.example", "published": False},
        ]
        for bad, msg in [
            (candidates * 2, "Send up to three candidate addresses."),
            ([{**candidates[0], "email": "bad"}], "Enter an email like name@example.com."),
            (
                [{**candidates[0], "source": "bogus"}],
                "Give each candidate a source link that starts with http:// or https://.",
            ),
        ]:
            reply = self.save(
                run,
                {"work_id": first["work_id"], "candidates": bad},
                {"work_id": second["work_id"], "not_found": True},
            )
            self.assertEqual(reply["rejected"], [{"work_id": first["work_id"], "error": msg}])
            self.assertEqual(self.cell(col, 5)["email_status"], "not_found")
        self.assertTrue(
            self.save(
                run,
                {"work_id": first["work_id"], "candidates": candidates, "email_status": "verified"},
            )["finished"]
        )
        result = self.cell(col, 4)
        self.assertEqual(result["candidates"], candidates)
        self.assertEqual(
            (result["state"], result["value"], result["email_status"], result["source"]),
            ("done", "maya@clinic0.example", "probable", candidates[0]["source"]),
        )
        self.assertEqual(self.query("run_preview", column_id=col, scope="test")["rows"], 0)
        self.assertTrue(self.edit(col, "another@clinic0.example", 4)["ok"])
        self.assertEqual(self.cell(col, 4)["candidates"], [])

    def test_never_searched_not_found_and_combined_status_with_search_and_sort(self) -> None:
        col = self.people(3)
        run = self.start(col)
        self.claim(run)
        self.save(
            run,
            {"work_id": 4, "not_found": True},
            {
                "work_id": 5,
                "candidates": [{"email": "a@clinic1.example", "source": PERSON["source"]}],
            },
        )
        self.event("run_stopped", id=run)

        def filtered(status: str, column_id: int = col) -> dict[str, Any]:
            return self.rows(
                2,
                search="clinic",
                sort="6",
                direction="desc",
                filters=json.dumps(
                    [{"column_id": column_id, "op": "email_status_is", "value": status}]
                ),
            )

        for status, ids in [
            ("never", [6]),
            ("not_found", [4]),
            ("probable", [5]),
            ("missing", [6, 4]),
            ("verified", []),
            ("risky", []),
        ]:
            result = filtered(status)
            self.assertEqual([i["id"] for i in result["items"]], ids)
            self.assertEqual((result["matching"], result["total"]), (len(ids), 3))
        self.error(filtered("wrong"), "That filter is not valid.")
        self.error(filtered("verified", 4), "That filter is not valid.")


class Upgrade(LeadsTest):
    def test_existing_people_keep_custom_fields_answers_and_history(self) -> None:
        old = Trick(trick.migrations[:3], env={"TRICK_APP_SUPPORT": self.data})
        question = {"question": "Their current title?", "answer": "text", "choices": []}
        with old.db() as conn:
            conn.execute("INSERT INTO lead_tables(name,kind) VALUES('Prior staff','people')")
            conn.executemany(
                """INSERT INTO columns(table_id,position,name,type,builtin,settings)
                VALUES(1,?,?,?,?,?)""",
                [
                    (1, "Name", "text", "name", "{}"),
                    (2, "company", "text", "", "{}"),
                    (3, "Role", "ai", "", json.dumps(question)),
                    (4, "Role (previous 1)", "text", "", "{}"),
                ],
            )
            conn.execute("INSERT INTO lead_rows(table_id) VALUES(1)")
            conn.executemany(
                "INSERT INTO cells(row_id,column_id,value,source) VALUES(1,?,?,?)",
                [(1, "Taylor", ""), (2, "Example", ""), (3, "Director", "https://example.org/bio")],
            )
            conn.execute(
                """INSERT INTO runs(table_id,column_id,kind,scope,request,
                total,done,state,created_at,activity)
                VALUES(1,3,'column','all',?,1,1,'finished',?,?)""",
                (json.dumps({"column": {"name": "Role", **question}}), "2026-01-01", "2026-01-01"),
            )
            conn.execute(
                "INSERT INTO work(run_id,row_id,column_id,work_key,state) "
                "VALUES(1,1,3,'old','done')"
            )
        cols = self.query("get_table", id=1)["columns"]
        self.assertEqual([c["name"] for c in cols[:4]], ["Name", "Role", "Company", "Profile link"])
        self.assertEqual(cols[2]["id"], 2)
        saved = next(c for c in cols if c["id"] == 3)
        self.assertEqual((saved["type"], saved["settings"]), ("ai", question))
        self.assertEqual(len({c["name"].casefold() for c in cols}), len(cols))
        row = self.query("get_row", id=1)["row"]
        self.assertEqual((row["approval"], row["decisions"]), ("pending", []))
        self.assertEqual(row["company"], {"name": "Example", "row_id": None})
        self.assertEqual(row["cells"][1]["value"], "Director")
        self.assertEqual(row["cells"][1]["source"], "https://example.org/bio")
        run = self.query("list_runs", table_id=1)["items"][0]
        self.assertEqual((run["done"], run["started_by"], run["worker"]), (1, "owner", "owner"))
        self.error(self.event("run_reported", run_id=run["id"]), "That run was already reported.")
        self.assertEqual(self.query("list_access")["tables"][0]["people"], [])
        self.assertEqual(self.query("get_table", id=1)["columns"], cols)
