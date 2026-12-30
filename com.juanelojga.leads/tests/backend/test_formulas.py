"""Calculated values are consistent across the public Leads handlers."""

import json
from typing import Any

from app import trick
from test_app import LeadsTest


class Formulas(LeadsTest):
    def setUp(self) -> None:
        super().setUp()
        self.event("table_created", name="Clinics", kind="companies")
        self.add("Site", "text")
        self.add("Employees", "text")
        self.row("Atlas", "https://WWW.Atlas.Example.:443/team", "600")
        self.row("Birch", "mail@Sub.Birch.Example", "lots")

    def add(self, name: str, kind: str, condition: str = "", **settings: object) -> dict[str, Any]:
        return self.event(
            "column_added",
            table_id=1,
            name=name,
            type=kind,
            settings=json.dumps(settings),
            only_run_if=condition,
        )

    def row(self, name: str, site: str, employees: str) -> None:
        result = self.event(
            "row_added",
            table_id=1,
            values=json.dumps(
                {
                    1: name,
                    2: name.lower() + ".example",
                    3: site,
                    4: employees,
                }
            ),
        )
        self.assertTrue(result["ok"], result)

    def preview(self, text: str) -> dict[str, Any]:
        return self.query("formula_preview", table_id="1", formula=text)

    def test_five_rows_with_lazy_branches_and_local_errors(self) -> None:
        for i in range(4):
            self.row(f"Small{i}", "bad link", "1")
        before = self.query("list_rows", table_id=1)
        preview = self.preview('IF({Employees} > 500, JOIN("Large ", DOMAIN({Site})), "Small")')
        self.assertTrue(preview["ok"], preview)
        self.assertEqual(
            [i["result"] for i in preview["items"]],
            ["Large atlas.example", "", "Small", "Small", "Small"],
        )
        self.assertEqual(preview["items"][1]["error"], 'Not a number: "lots"')
        domains = self.preview("DOMAIN({Site})")["items"]
        self.assertEqual(domains[1]["result"], "sub.birch.example")
        self.assertEqual(domains[2]["error"], 'Not a link or an email: "bad link"')
        self.assertEqual(self.query("list_rows", table_id=1), before)

    def test_comparisons_and_literals(self) -> None:
        for condition, value in [
            ("2 >= 2", "Yes"),
            ("10 > 2", "Yes"),
            ("-3.5 < -4", "No"),
            ("2 <= 2", "Yes"),
            ('{name} = "Atlas"', "Yes"),
            ('"a" != "a"', "No"),
            ('"a" = "b"', "No"),
            ('JOIN("He said \\"hi\\"", ", ", 5)', 'He said "hi", 5'),
        ]:
            with self.subTest(condition=condition):
                self.assertEqual(self.preview(condition)["items"][0]["result"], value)

    def test_expression_errors(self) -> None:
        for formula, message in [
            (" ", "Write a formula."),
            ('"' + "x" * 999 + '"', "Use 1,000 characters or fewer for the formula."),
            ("{Employee}", "Unknown column {Employee}."),
            ("UPPER({Name})", "Unknown function UPPER. Use JOIN, DOMAIN or IF."),
            ("IF(1, 2)", "IF needs a condition, a value if true and a value if false."),
            ("DOMAIN()", "DOMAIN needs one link or email."),
            ("DOMAIN(1, 2)", "DOMAIN needs one link or email."),
            ("{Name} + 3", 'Check the formula near "+ 3".'),
            ("{Name} = ", 'Check the formula near "{Name} = ".'),
        ]:
            with self.subTest(formula=formula):
                self.error(self.preview(formula), message)
        self.assertTrue(self.preview('"' + "x" * 998 + '"')["ok"])

    def change(self, col: int, name: str, **settings: object) -> dict[str, Any]:
        return self.event(
            "column_changed", id=col, name=name, settings=json.dumps(settings), only_run_if=""
        )

    def test_saved_chain_and_row_failures(self) -> None:
        self.assertEqual(
            self.add("Host", "formula", formula="DOMAIN({Site})"),
            {"ok": True, "id": 5, "draft": False},
        )
        self.add("Label", "formula", formula='JOIN("{Site}: ", {Host})')
        first = self.query("get_row", id=1)["row"]["cells"][-1]
        self.assertEqual(
            (first["value"], first["source"], first["by_hand"]),
            ("{Site}: atlas.example", "", False),
        )
        self.assertEqual(self.preview("{Label}")["items"][0]["result"], first["value"])
        self.error(
            self.event("cell_edited", row_id=1, column_id=5, value="other"),
            "A formula works this value out. Change the formula instead.",
        )
        for raw, value, state, note in [
            ("bad", "", "failed", 'Not a link or an email: "bad"'),
            ("https://www.fix.example", "{Site}: fix.example", "done", ""),
        ]:
            self.assertTrue(self.event("cell_edited", row_id=1, column_id=3, value=raw)["ok"])
            listed = self.query("list_rows", table_id=1)["items"][0]["cells"]["6"]
            detail = self.query("get_row", id=1)["row"]["cells"][-1]
            for cell in (listed, detail):
                self.assertEqual((cell["value"], cell["state"], cell["note"]), (value, state, note))
        self.assertEqual(self.query("list_runs", table_id=1)["items"], [])
        self.error(
            self.event(
                "run_started",
                column_id=5,
                scope="all",
                row_ids="[]",
                expected_rows=2,
                expected_cost=0,
                redo=False,
            ),
            "Formula columns update by themselves.",
        )

    def test_rename_rewrites_only_references_and_invalid_changes_roll_back(self) -> None:
        self.error(
            self.add("Self", "formula", formula="{self}"), "A formula cannot use its own column."
        )
        self.error(
            self.add("Bad", "formula", "{}", formula="1"), "Formula columns have no Only run if."
        )
        self.add("Host", "formula", formula="DOMAIN({Site})")
        self.add("Hosts", "formula", formula='JOIN("{Host} ", {host})')
        self.error(
            self.change(5, "Host", formula="{Hosts}"), "These formulas use each other: Host, Hosts."
        )
        self.error(self.change(5, "Host", formula="{Host}"), "A formula cannot use its own column.")
        self.error(self.change(5, "Host", formula="{Missing}"), "Unknown column {Missing}.")
        self.assertTrue(self.change(3, "Website")["ok"])
        self.assertTrue(self.change(5, "Hostname", formula="DOMAIN({Website})")["ok"])
        col = self.query("get_table", id=1)["columns"][-1]
        self.assertEqual(col["settings"]["formula"], 'JOIN("{Host} ", {Hostname})')
        self.assertEqual(self.preview("{Hosts}")["items"][0]["result"], "{Host} atlas.example")
        self.add("Another", "formula", formula="{Hostname}")
        self.error(
            self.event("column_removed", id=5),
            'The formula in "Hosts" uses this column. Change that first.',
        )
        self.change(6, "Hosts", formula='"{Hostname}"')
        self.error(
            self.event("column_removed", id=5),
            'The formula in "Another" uses this column. Change that first.',
        )
        self.change(7, "Another", formula="{Hosts}")
        self.assertTrue(self.event("column_removed", id=5)["ok"])

    def test_search_filter_sort_before_paging_and_export_after_import(self) -> None:
        self.add("Size", "formula", formula="{Employees}")
        self.add("Label", "formula", formula='IF({Size} >= 100, JOIN("Big ", {Name}), "Small")')
        upload = self.event("import_started", table_id=1)["import_id"]
        text = "Name,Domain,Employees\n" + "".join(
            f"Row{i},row{i}.example,{i}\n" for i in range(125)
        )
        self.event("import_chunk_added", import_id=upload, position=0, text=text)
        reply = self.event(
            "import_finished",
            import_id=upload,
            mapping='[{"column_id":1},{"column_id":2},{"column_id":4}]',
            dedupe_by="",
        )
        self.assertEqual(reply["imported"], 125)
        page = self.query("list_rows", table_id=1, search="big row", sort="5", direction="desc")
        self.assertEqual(page["matching"], 25)
        self.assertEqual(page["items"][0]["cells"]["6"]["value"], "Big Row124")
        page = self.query("list_rows", table_id=1, sort="5", direction="asc", offset=100)
        self.assertEqual(page["items"][0]["cells"]["5"]["value"], "100")
        for condition, count in [
            ({"column_id": 6, "op": "state_is", "value": "failed"}, 1),
            ({"column_id": 6, "op": "is", "value": "small"}, 100),
            ({"column_id": 5, "op": "greater_than", "value": "120"}, 5),
        ]:
            page = self.query("list_rows", table_id=1, filters=json.dumps([condition]))
            self.assertEqual(page["matching"], count)
        exported = self.query("export_table", table_id=1, scope="all", offset="0")
        self.assertEqual(exported["rows"][-1][-2:], ["124", "Big Row124"])

    def test_condition_skips_errors_and_rechecks_same_size_changes(self) -> None:
        self.add("Size", "formula", formula='IF({Employees} >= 500, "Large", "Small")')
        self.add(
            "Product",
            "ai",
            '{"column_id":5,"op":"is_not","value":"Small"}',
            question="Products?",
            answer="text",
        )
        args = {"column_id": 6, "scope": "all", "row_ids": "[]", "redo": False}
        self.event("column_saved", id=6)
        before = self.query("run_preview", **args)
        self.assertEqual(before["rows"], 1)
        self.assertEqual(before["skipped"], [{"reason": "Only run if not met", "count": 1}])
        self.event("cell_edited", row_id=1, column_id=4, value="10")
        self.assertEqual(self.query("run_preview", **args)["rows"], 0)
        self.event("cell_edited", row_id=2, column_id=4, value="900")
        args["row_ids"] = before["reviewed_rows"]
        self.error(
            self.event("run_started", **args, expected_rows=1, expected_cost=0),
            "The rows to run changed. Check the confirmation again.",
        )

    def test_column_claim_reads_the_current_formula_but_never_stores_it(self) -> None:
        self.add("Host", "formula", formula="DOMAIN({Site})")
        col = self.add("Explain", "ai", question="What is {Host}?", answer="text")["id"]
        preview = self.query("run_preview", column_id=col, row_ids='{"ids":[]}', scope="test")
        run = self.event(
            "run_started",
            column_id=col,
            scope="test",
            row_ids=preview["reviewed_rows"],
            redo=False,
            expected_rows=2,
            expected_cost=0,
        )["run_id"]
        self.event("cell_edited", row_id=2, column_id=3, value="bad")
        jobs = self.event("work_claimed", run_id=run, limit=2)["items"]
        self.assertEqual(jobs[0]["values"]["Host"], "atlas.example")
        self.assertNotIn("Host", jobs[1]["values"])

    def test_changed_formula_input_invalidates_a_research_confirmation(self) -> None:
        self.add("Greeting", "formula", formula='JOIN("Hello ", {Name})')
        self.add("Response", "ai", question="What is {Greeting}?", answer="text")
        args = {"column_id": 6, "scope": "test", "row_ids": '{"ids":[]}', "redo": False}
        reply = self.query("run_preview", **args)
        self.change(5, "Greeting", formula='JOIN("Hola ", {Name})')
        self.error(
            self.event(
                "run_started",
                **{**args, "row_ids": reply["reviewed_rows"]},
                expected_rows=2,
                expected_cost=0,
            ),
            "The rows to run changed. Check the confirmation again.",
        )

    def fill_table(self) -> None:
        self.add("Size", "formula", formula='IF({Employees} >= 4990, "Large", "Small")')
        self.add("Group", "formula", formula='JOIN({Size}, " group")')
        upload = self.event("import_started", table_id=1)["import_id"]
        raw = "Name,Domain,Employees\n" + "".join(
            f"Row{i},clinic{i}.example,{i}\n" for i in range(4998)
        )
        for i in range(0, len(raw), 20000):
            self.assertTrue(
                self.event(
                    "import_chunk_added",
                    import_id=upload,
                    position=i // 20000,
                    text=raw[i : i + 20000],
                )["ok"]
            )
        self.assertEqual(
            self.event(
                "import_finished",
                import_id=upload,
                mapping='[{"column_id":1},{"column_id":2},{"column_id":4}]',
                dedupe_by="",
            )["imported"],
            4998,
        )

    def test_full_table_paging_and_stable_ties(self) -> None:
        self.fill_table()
        page = self.query("list_rows", table_id=1, search="large group", sort=6, direction="desc")
        self.assertEqual(page["total"], 5000)
        self.assertEqual([row["id"] for row in page["items"]], list(range(4993, 5001)))
        first = self.query("list_rows", table_id=1, sort=6, direction="asc")
        self.assertEqual(first["items"][:8], page["items"])
        last = self.query("list_rows", table_id=1, sort=6, direction="asc", offset=4900)
        self.assertEqual(last["items"][-1]["cells"]["5"]["state"], "failed")
        self.assertEqual(
            self.query("export_table", table_id=1, scope="all", offset=4500)["rows"][-1][-1],
            "Large group",
        )

    def test_viewer_export_rescreens_calculated_addresses_across_all_pages(self) -> None:
        self.fill_table()
        self.add("Contact", "formula", formula='JOIN({Name}, "@contact.example")')
        email = "reader@team.example"
        self.event("access_granted", table_id=1, email=email, role="editor")
        entries = json.dumps([f"row{i}@contact.example" for i in range(0, 4998, 5)])
        self.event("do_not_contact_added", entries=entries, reason="Requests")

        def page(offset: int) -> dict[str, Any]:
            return trick.call(
                "export_table",
                app_support=self.data,
                env={
                    "TRICK_CALLER_ROLE": "guest",
                    "TRICK_CALLER_EMAIL": email,
                    "TRICK_CALLER_PERMISSION": "read",
                },
                params={"table_id": "1", "scope": "all", "offset": str(offset)},
            )

        pages = [page(offset) for offset in range(0, 4000, 500)]
        self.assertEqual({(p["exported"], p["left_out"]) for p in pages}, {(4000, 1000)})
        self.assertEqual(len({p["revision"] for p in pages}), 1)
        self.assertEqual(
            [row[0] for p in pages for row in p["rows"]],
            ["Atlas", "Birch"] + [f"Row{i}" for i in range(4998) if i % 5],
        )
        self.event("cell_edited", row_id=3, column_id=1, value="Released")
        after = page(4000)
        self.assertEqual((after["exported"], after["left_out"]), (4001, 999))
        self.assertNotEqual(after["revision"], pages[0]["revision"])
        self.event("access_removed", table_id=1, email=email)
        self.error(page(0), "You don't have access to that table.")

    def test_escaped_names_and_bounded_results(self) -> None:
        self.assertTrue(self.change(3, "Company } site")["ok"])
        self.assertTrue(self.add("Host", "formula", formula="DOMAIN({Company }} site})")["ok"])
        self.assertTrue(self.change(3, "Site }")["ok"])
        self.assertEqual(self.preview("{Host}")["items"][0]["result"], "atlas.example")
        self.event("cell_edited", row_id=1, column_id=3, value="x" * 5000)
        result = self.preview("JOIN({Site }}}, {Site }}})")["items"]
        self.assertEqual(result[0]["error"], "Use 5,000 characters or fewer.")
        self.assertEqual(result[1]["error"], "")
