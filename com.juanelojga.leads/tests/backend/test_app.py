"""Research tables through the public handlers, using a fresh install per test."""

import json
import tempfile
import unittest
from pathlib import Path
from typing import Any
from unittest.mock import patch

from app import trick
from pana_trick import Trick


class LeadsTest(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.data = tmp.name

    def query(self, action: str, **params: object) -> dict[str, Any]:
        return trick.call(
            action, app_support=self.data, env={"TRICK_CALLER_ROLE": "owner"}, params=params
        )

    def event(self, action: str, **fields: object) -> dict[str, Any]:
        return trick.call(
            action, app_support=self.data, env={"TRICK_CALLER_ROLE": "owner"}, payload=fields
        )

    def error(self, reply: dict[str, Any], message: str) -> None:
        self.assertEqual(reply, {"ok": False, "error": message})


class Tables(LeadsTest):
    def test_new_install_and_guest_access(self) -> None:
        self.assertEqual(
            self.query("list_tables"),
            {"ok": True, "items": [], "me": {"role": "owner", "email": ""}, "can_create": True},
        )
        self.assertEqual(self.query("overview"), {"ok": True, "count": 0, "tables": 0})
        for name in ("overview", "list_tables"):
            self.error(
                trick.call(name, app_support=self.data, env={"TRICK_CALLER_ROLE": "guest"}),
                "You don't have access to that table.",
            )

    def test_full_access_fails_closed(self) -> None:
        listed = {
            "TRICK_CALLER_ROLE": "guest",
            "TRICK_CALLER_EMAIL": "ana@example.com",
            "TRICK_CALLER_PERMISSION": "write",
        }
        file = Path(self.data) / "full_access.json"
        self.event("table_created", name="Private", kind="companies")

        def ask(env: dict[str, str]) -> dict[str, Any]:
            return trick.call("list_tables", app_support=self.data, env=env)

        self.assertEqual(ask(listed)["items"], [])
        for content in [
            b"",
            b"not json",
            bytes([255]),
            b'"ana@example.com"',
            b'{"ana@example.com":true}',
            b'["bob@example.com",null,3]',
            b"[]",
        ]:
            with self.subTest(content=content):
                file.write_bytes(content)
                self.assertEqual(ask(listed)["items"], [])
        file.write_text('[null,"","ana@example.com"]')
        self.assertEqual(ask(listed)["items"][0]["role"], "owner")
        self.assertEqual(
            ask({**listed, "TRICK_CALLER_EMAIL": "ana@example.com.evil.example"})["items"], []
        )
        for key in listed:
            self.error(ask({**listed, key: ""}), "You don't have access to that table.")
        file.write_text("[]")
        self.assertEqual(ask(listed)["items"], [])

    def test_migration_retries_as_a_unit(self) -> None:
        old = Trick(trick.migrations[:1], env={"TRICK_APP_SUPPORT": self.data})
        with old.db() as conn:
            conn.executemany(
                "INSERT INTO companies(name,domain) VALUES (?,?)",
                [("Atlas", "atlas.example"), ("Pine", "pine.example")],
            )
        # Install an intentionally broken upgrade, then retry it with the shipping migration.
        broken = Trick([*trick.migrations, "INVALID SQL"], env=old.env)
        with self.assertRaisesRegex(Exception, "syntax error"), broken.db():
            self.fail("Broken upgrade committed")
        result = self.query("list_tables")
        self.assertTrue(result["ok"])
        (table,) = result["items"]
        self.assertTrue(table.pop("created_at").endswith("Z"))
        self.assertEqual(
            table,
            {
                "id": 1,
                "name": "Companies",
                "kind": "companies",
                "created_by": "owner",
                "role": "owner",
                "rows": 2,
                "columns": 2,
                "last_run": None,
                "company_table_id": None,
                "people_table_id": None,
            },
        )
        self.assertEqual(self.query("overview"), {"ok": True, "count": 2, "tables": 1})

        page = self.query("list_rows", table_id=1)
        self.assertEqual(
            [(item["cells"]["1"]["value"], item["cells"]["2"]["value"]) for item in page["items"]],
            [("Pine", "pine.example"), ("Atlas", "atlas.example")],
        )

    def test_create_rename_remove_tables(self) -> None:
        a = self.event("table_created", name=" Hospitals ", kind="companies")
        self.assertEqual(a, {"ok": True, "id": 1})
        b = self.event("table_created", name="Buyers", kind="people")
        self.assertEqual(b["id"], 2)
        self.assertEqual(self.event("table_renamed", id=1, name="Clinics"), {"ok": True})
        self.assertEqual(
            [(item["name"], item["columns"]) for item in self.query("list_tables")["items"]],
            [("Buyers", 4), ("Clinics", 2)],
        )
        for table_id, names in [
            (1, ["Name", "Domain"]),
            (2, ["Name", "Role", "Company", "Profile link"]),
        ]:
            detail = self.query("get_table", id=table_id)
            self.assertEqual(detail["table"]["created_by"], "owner")
            self.assertEqual(detail["table"]["rows"], 0)
            self.assertEqual([c["name"] for c in detail["columns"]], names)
            self.assertEqual(
                [c["builtin"] for c in detail["columns"]],
                [n.lower().replace(" ", "_") for n in names],
            )
        self.assertEqual(self.event("table_removed", id=1), {"ok": True})
        self.assertEqual(self.query("overview")["tables"], 1)
        self.error(self.query("get_table", id=1), "That table no longer exists.")
        self.error(self.event("table_removed", id=1), "That table no longer exists.")
        self.error(self.event("table_renamed", id=1, name="Other"), "That table no longer exists.")
        self.assertGreater(self.event("table_created", name="New", kind="companies")["id"], 2)

    def test_table_names(self) -> None:
        self.error(
            self.event("table_created", name="Test", kind="bad"), "Choose companies or people."
        )
        self.event("table_created", name="Test", kind="companies")
        for name, message in [
            ("  ", "Enter a table name."),
            ("x" * 201, "Use 200 characters or fewer for the table name."),
        ]:
            self.error(self.event("table_created", name=name, kind="companies"), message)
            self.error(self.event("table_renamed", id=1, name=name), message)


class CompanyTable(LeadsTest):
    def setUp(self) -> None:
        super().setUp()
        self.event("table_created", name="Hospitals", kind="companies")

    def add_column(
        self,
        name: str = "Country",
        kind: str = "text",
        settings: object = None,
        condition: object = None,
        table_id: int = 1,
    ) -> dict[str, Any]:
        return self.event(
            "column_added",
            table_id=table_id,
            name=name,
            type=kind,
            settings=json.dumps(settings or {}),
            only_run_if=json.dumps(condition) if condition else "",
        )

    def cols(self, table_id: int = 1) -> list[dict[str, Any]]:
        cols: list[dict[str, Any]] = self.query("get_table", id=table_id)["columns"]
        return cols

    def add(
        self,
        domain: str = "atlas.example",
        name: str = "Atlas",
        **values: object,
    ) -> dict[str, Any]:
        return self.event(
            "row_added", table_id=1, values=json.dumps({"1": name, "2": domain, **values})
        )

    def rows(self, table_id: int = 1, **filters: object) -> dict[str, Any]:
        return self.query("list_rows", table_id=table_id, **filters)


class Columns(CompanyTable):
    def test_data_columns(self) -> None:
        for idx, kind in enumerate(
            ["text", "number", "link", "date", "email", "choice", "checkbox"], 3
        ):
            settings = {"choices": ["East", "West"]} if kind == "choice" else {}
            self.assertEqual(
                self.add_column(kind, kind, settings), {"ok": True, "id": idx, "draft": False}
            )
            col = self.cols()[-1]
            self.assertEqual((col["position"], col["settings"], col["type"]), (idx, settings, kind))
        self.error(self.add_column("TEXT"), "This table already has a column with that name.")
        self.error(self.add_column(""), "Enter a column name.")
        self.error(self.add_column("x" * 201), "Use 200 characters or fewer for the column name.")
        self.error(self.add_column("Bad", "other"), "That column type is not available.")
        self.error(self.add_column("Bad", "choice"), "Add at least one choice.")
        self.error(
            self.add_column("Bad", "choice", {"choices": ["x"] * 51}), "Use up to 50 choices."
        )
        self.error(
            self.add_column(condition={"column_id": 1}),
            "Only columns that run can have Only run if.",
        )
        for i in range(41):
            self.assertTrue(self.add_column(str(i))["ok"])
        self.error(self.add_column("Overflow"), "A table can have up to 50 columns.")

    def test_manage_columns_in_order(self) -> None:
        self.add_column()
        self.add_column("Notes")
        self.error(self.event("column_removed", id=1), "Name and Domain cannot be removed.")
        self.error(
            self.event("column_changed", id=2, name="Site", settings="{}", only_run_if=""),
            "Name and Domain cannot be changed.",
        )
        for position in [0, 5]:
            self.error(
                self.event("column_moved", id=2, position=position), "Use a position from 1 to 4."
            )
        self.assertTrue(self.event("column_moved", id=2, position=1)["ok"])
        self.assertTrue(
            self.event("column_changed", id=3, name="COUNTRY", settings="{}", only_run_if="")["ok"]
        )
        self.assertTrue(self.event("column_hidden", id=1, hidden=True)["ok"])
        self.assertEqual([c["id"] for c in self.cols()], [2, 1, 3, 4])
        self.assertTrue(self.cols()[1]["hidden"])
        self.assertTrue(self.event("column_removed", id=3)["ok"])
        self.assertEqual([c["position"] for c in self.cols()], [1, 2, 3])
        self.assertTrue(self.add_column()["ok"])
        for event in ("column_removed", "column_hidden", "column_moved", "column_changed"):
            self.error(
                self.event(
                    event,
                    id=3,
                    hidden=False,
                    position=2,
                    settings="{}",
                    only_run_if="",
                    name="Gone",
                ),
                "That column no longer exists.",
            )


class Rows(CompanyTable):
    def test_reviewed_removal_is_all_or_nothing_after_an_edit(self) -> None:
        self.add()
        self.add("north.example", "North")

        def selection() -> str:
            return json.dumps(
                [{"id": r["id"], "revision": r["revision"]} for r in self.rows()["items"]]
            )

        initial = selection()
        first = self.query("get_row", id=1)["row"]
        self.assertEqual(first["revision"], json.loads(initial)[0]["revision"])
        self.event("cell_edited", row_id=2, column_id=2, value="new.example")
        expected = "The selection changed. Review the rows and try again."
        self.error(self.event("rows_removed", table_id=1, row_ids=initial), expected)
        self.assertEqual(self.rows()["total"], 2)
        reviewed = selection()
        self.event("table_renamed", id=1, name="Renamed")
        self.error(self.event("rows_removed", table_id=1, row_ids=reviewed), expected)
        self.assertEqual(self.rows()["total"], 2)
        self.assertEqual(
            self.event("rows_removed", table_id=1, row_ids=selection()), {"ok": True, "removed": 2}
        )

    def test_identity_and_removal(self) -> None:
        self.assertEqual(self.add(" WWW.ATLAS.Example. "), {"ok": True, "id": 1})
        self.error(self.add(), "Domain: That domain is already in this table.")
        self.event("table_created", name="Others", kind="companies")
        self.assertTrue(
            self.event("row_added", table_id=2, values='{"3":"Atlas","4":"atlas.example"}')["ok"]
        )
        self.assertEqual(self.query("overview")["count"], 2)
        self.error(
            self.event("row_added", table_id=1, values='{"3":"Name"}'),
            "That column no longer exists.",
        )
        self.error(self.event("rows_removed", table_id=1, row_ids="[]"), "Choose at least one row.")
        self.error(
            self.event("rows_removed", table_id=1, row_ids=json.dumps(list(range(1, 502)))),
            "Remove up to 500 rows at a time.",
        )
        self.assertEqual(
            self.event("rows_removed", table_id=1, row_ids="[1,1,2,3]"), {"ok": True, "removed": 1}
        )
        self.assertEqual(self.add()["id"], 3)
        self.event("table_removed", id=1)
        self.assertEqual(self.query("overview")["count"], 1)

    def test_company_domain_from_website_and_trailing_slash(self) -> None:
        self.assertEqual(
            self.add(" HTTPS://WWW.Atlas.Example.:8443/team?office=north#people "),
            {"ok": True, "id": 1},
        )
        self.assertEqual(self.rows()["items"][0]["cells"]["2"]["value"], "atlas.example")
        for duplicate in ("atlas.example/", "http://atlas.example", "https://www.atlas.example/"):
            self.error(self.add(duplicate), "Domain: That domain is already in this table.")
        self.assertTrue(self.add("pine.example/")["ok"])
        self.error(
            self.event("cell_edited", row_id=1, column_id=2, value="https://pine.example/a"),
            "That domain is already in this table.",
        )
        edit = self.event("cell_edited", row_id=1, column_id=2, value="http://lab.atlas.example/a")
        self.assertTrue(edit["ok"], edit)
        self.assertEqual(self.rows()["items"][0]["cells"]["2"]["value"], "lab.atlas.example")

    def test_validation_on_add_and_edit(self) -> None:
        self.error(self.add(name=" "), "Name: Enter a name.")
        self.error(self.add(name="x" * 201), "Name: Use 200 characters or fewer for the name.")
        for domain in (
            "",
            "localhost",
            "a..com",
            "me@acme.com",
            "acme.com/a",
            "acme.com//",
            "https://acme.com@other.example/a",
            "https://user:secret@acme.com/",
            "https://acme.com:99999/a",
            "https://acme.com:0/",
            "https://acme.com:/",
            "https://acme.com/bad path",
            "https://acme.com/\\bad",
            "https://acme.com/\tbad",
            "ftp://acme.com/a",
            "//acme.com/",
            "https://1.2.3.4/",
            "https://localhost/path",
            "-a.com",
            "a-.com",
            "1.2.3.4",
            "a" * 64 + ".test",
        ):
            self.error(self.add(domain), "Domain: Enter a domain like example.com.")
        self.add("first.example")
        self.add("second.example")
        self.error(
            self.event("cell_edited", row_id=1, column_id=1, value=""), "Name cannot be empty."
        )
        self.error(
            self.event("cell_edited", row_id=1, column_id=2, value="WWW.second.example."),
            "That domain is already in this table.",
        )
        cases = [
            ("text", "a" * 5001, "Use 5,000 characters or fewer.", "Notes"),
            (
                "link",
                "javascript:alert(1)",
                "Enter a link like https://example.com.",
                "example.com",
            ),
            ("number", "inf", "Enter a number.", "-4.5"),
            ("date", "2024-02-30", "Enter a date as YYYY-MM-DD.", "2024-02-29"),
            ("choice", "No", "Choose one of: East, West.", "East"),
            (
                "email",
                "two@one@domain.com",
                "Enter an email like name@example.com.",
                "hi@atlas.example",
            ),
            ("checkbox", "1", "Use true or false.", "false"),
        ]
        for kind, bad, message, good in cases:
            with self.subTest(kind=kind):
                col = self.add_column(kind, kind, {"choices": ["East", "West"]})["id"]
                self.error(self.add(**{str(col): bad}), f"{kind}: {message}")
                self.error(self.event("cell_edited", row_id=1, column_id=col, value=bad), message)
                self.assertTrue(
                    self.event("cell_edited", row_id=1, column_id=col, value=good)["ok"]
                )
        self.assertEqual(self.query("overview")["count"], 2)

    def test_row_detail_hidden_and_cleared(self) -> None:
        self.add_column("Site", "link")
        self.add_column("Region", "choice", {"choices": ["East"]})
        self.add(**{"3": "atlas.example", "4": "East"})
        self.event("column_hidden", id=3, hidden=True)
        self.event(
            "column_changed", id=4, name="Zone", settings='{"choices":["West"]}', only_run_if=""
        )
        row = self.query("get_row", id=1)["row"]
        self.assertEqual(
            [c["value"] for c in row["cells"]],
            ["Atlas", "atlas.example", "https://atlas.example", "East"],
        )
        self.assertEqual(row["cells"][3]["name"], "Zone")
        self.assertTrue(row["cells"][1]["date"].endswith("Z"))
        self.assertFalse(row["cells"][1]["by_hand"])
        self.assertEqual(self.rows()["items"][0]["cells"]["4"]["value"], "East")
        self.event("cell_edited", row_id=1, column_id=3, value="")
        self.assertEqual(self.query("get_row", id=1)["row"]["cells"][2]["state"], "empty")
        self.event("column_removed", id=4)
        self.assertNotIn("4", self.rows()["items"][0]["cells"])
        self.assertEqual(len(self.query("get_row", id=1)["row"]["cells"]), 3)
        self.event("rows_removed", table_id=1, row_ids="[1]")
        self.error(self.query("get_row", id=1), "That row no longer exists.")
        self.error(
            self.event("cell_edited", row_id=1, column_id=1, value="Hi"),
            "That row no longer exists.",
        )

    def test_pages_and_search(self) -> None:
        self.add_column("Market")
        for i in range(103):
            self.add(f"{i}.example", **{"3": "México" if i < 102 else "Other"})
        page = self.rows(search="MÉXICO")
        self.assertEqual((page["matching"], page["total"], page["next"]), (102, 103, 100))
        self.assertEqual(len(page["items"]), 100)
        last = self.rows(search="México", offset=page["next"])
        self.assertEqual([r["id"] for r in last["items"]], [101, 102])
        self.assertNotIn("next", last)
        anchor = self.rows(offset="row:102", search="México")
        self.assertEqual(anchor["offset"], 100)
        self.assertEqual(anchor["items"], last["items"])
        for offset in [-1, "bad", "row:0", "row:oops", 2**70]:
            self.error(self.rows(offset=offset), "Use a valid offset for the next page.")
        self.error(self.rows(table_id=2), "That table no longer exists.")

    def test_search_ignores_accents(self) -> None:
        self.add("nandu.example", "Clínica Ñandú")
        self.add("cafe.example", "Cafe\u0301 Norte")
        self.add("sur.example", "Clinica Sur")
        for search, want in [
            ("clinica nandu", [1]),
            ("CLÍNICA", [1, 3]),
            ("clinica", [1, 3]),
            ("café", [2]),
            ("cafe", [2]),
            ("clínica sur", [3]),
        ]:
            found = [row["id"] for row in self.rows(search=search)["items"]]
            self.assertEqual(found, want, search)

    def test_sort_places_accented_names_with_their_letter(self) -> None:
        for i, name in enumerate(["Zeta", "Éter", "Delta", "Pasted Co", "eter", "Fuego"], 1):
            self.add(f"{i}.example", name)
        # Names that differ only by an accent keep their row order, like other ties.
        for direction, want in [("asc", [3, 2, 5, 6, 4, 1]), ("desc", [1, 4, 6, 2, 5, 3])]:
            found = [row["id"] for row in self.rows(sort=1, direction=direction)["items"]]
            self.assertEqual(found, want, direction)

    def test_number_spelling_works_in_filters_and_sort(self) -> None:
        self.add_column("Seats", "number")
        self.add("a.example", **{"3": "٢"})
        self.add("b.example", **{"3": "1"})
        self.add("c.example", **{"3": "2.0"})
        self.assertEqual([row["id"] for row in self.rows(sort=3)["items"]], [2, 1, 3])
        f = [{"column_id": 3, "op": "is", "value": "2"}]
        self.assertEqual(self.rows(filters=json.dumps(f))["matching"], 2)

    def test_malformed_host_in_data_value(self) -> None:
        self.add_column("Address", "email")
        self.error(
            self.add(**{"3": "not@email.example/path"}),
            "Address: Enter an email like name@example.com.",
        )
        self.add_column("Site", "link")
        self.error(
            self.add(**{"4": "https://999.999.999.999"}),
            "Site: Enter a link like https://example.com.",
        )

    def test_filters_and_sort(self) -> None:
        self.add_column("Size", "number")
        self.add_column("Opened", "date")
        self.add("a.example", "Élan", **{"3": 10, "4": "2025-02-04"})
        self.add("b.example", "Beta", **{"3": 2, "4": "2025-10-10"})
        self.add("c.example", "Case")
        for op, value, want in [
            ("is", "2", [2]),
            ("is_not", "10", [2, 3]),
            ("contains", "1", [1]),
            ("is_empty", "", [3]),
            ("is_not_empty", "", [1, 2]),
            ("state_is", "done", [1, 2]),
            ("state_is", "empty", [3]),
            ("greater_than", "3", [1]),
            ("less_than", "5", [2]),
        ]:
            reply = self.rows(filters=json.dumps([{"column_id": 3, "op": op, "value": value}]))
            self.assertEqual([r["id"] for r in reply["items"]], want, op)
        for sort, direction, want in [
            (3, "asc", [2, 1, 3]),
            (3, "desc", [1, 2, 3]),
            (4, "desc", [2, 1, 3]),
            (4, "asc", [1, 2, 3]),
        ]:
            page = self.rows(sort=sort, direction=direction)
            self.assertEqual([r["id"] for r in page["items"]], want)
        criteria = [
            {"column_id": 3, "op": "greater_than", "value": "1"},
            {"column_id": 1, "op": "contains", "value": "é"},
        ]
        self.assertEqual(self.rows(filters=json.dumps(criteria))["matching"], 1)
        self.event("table_created", name="People", kind="people")
        for invalid in [
            criteria * 6,
            [{"column_id": 3, "op": "oops"}],
            [{"column_id": 5, "op": "is_empty"}],
            ["x"],
            {},
        ]:
            self.error(self.rows(filters=json.dumps(invalid)), "That filter is not valid.")


class Imports(CompanyTable):
    def upload(self, text: str, table_id: int = 1) -> int:
        upload = int(self.event("import_started", table_id=table_id)["import_id"])
        for i in range(0, len(text), 20000):
            reply = self.event(
                "import_chunk_added",
                import_id=upload,
                position=i // 20000,
                text=text[i : i + 20000],
            )
            self.assertTrue(reply["ok"], reply)
        return upload

    def finish(
        self, upload: int, mapping: list[dict[str, Any]] | None = None, dedupe: str = ""
    ) -> dict[str, Any]:
        if mapping is None:
            mapping = self.query("import_preview", import_id=upload)["suggested"]
        return self.event(
            "import_finished", import_id=upload, mapping=json.dumps(mapping), dedupe_by=dedupe
        )

    def test_preview_and_replacement(self) -> None:
        for sep in [",", ";", "\t"]:
            upload = self.upload("Discard me")
            text = (
                f"\ufeffName{sep}domain{sep}Notes\r\n"
                + f'"Atlas, Ltd."{sep}atlas.example{sep}"two\nlines"\r\n' * 7
            )
            self.event("import_chunk_added", import_id=upload, position=0, text=text)
            r = self.query("import_preview", import_id=upload)
            self.assertEqual(
                r,
                {
                    "ok": True,
                    "headers": ["Name", "domain", "Notes"],
                    "rows": 7,
                    "separator": sep,
                    "sample": [["Atlas, Ltd.", "atlas.example", "two\nlines"]] * 5,
                    "suggested": [
                        {"column_id": 1},
                        {"column_id": 2},
                        {"new": {"name": "Notes", "type": "text"}},
                    ],
                },
            )
        self.assertEqual(self.cols()[-1]["name"], "Domain")
        self.assertEqual(self.rows()["total"], 0)
        self.event("table_removed", id=1)
        self.error(
            self.query("import_preview", import_id=1),
            "That import no longer exists. Start it again.",
        )

    def test_upload_limits_and_expiry(self) -> None:
        with patch("app.now", return_value="2020-01-01T00:00:00.000Z"):
            old = self.upload("Domain")
        new = self.upload("Name,Domain")
        self.error(
            self.event("import_chunk_added", import_id=old, position=0, text="Test"),
            "That import no longer exists. Start it again.",
        )
        self.error(
            self.event("import_chunk_added", import_id=new, position=0, text="x" * 20001),
            "Send at most 20,000 characters per chunk.",
        )
        for i in range(66):
            r = self.event("import_chunk_added", import_id=new, position=i, text="🚀" * 20000)
            if i < 65:
                self.assertTrue(r["ok"], r)
            else:
                self.error(r, "This file is too large to import.")
        self.assertTrue(self.event("import_chunk_added", import_id=new, position=0, text="x")["ok"])

    def test_broken_file(self) -> None:
        for text, message in [
            ("", "This file is empty."),
            ('Name,Domain\n"Bad,atlas.example', "Couldn't read this file as CSV. Check line 2."),
            ("a,b\n1,2\n3,4,5", "Line 3 has more values than the first row."),
            (
                "Name,Name",
                'Two columns in the file are both named "Name". Rename one and try again.',
            ),
        ]:
            upload = self.upload(text)
            self.error(self.query("import_preview", import_id=upload), message)

    def test_import_uses_the_mapped_domain_for_names_and_duplicates(self) -> None:
        self.add()
        longest = ".".join(["a" * 63] * 3 + ["b" * 61])
        upload = self.upload(
            "Name,Website\nAtlas,https://www.atlas.example/about\n"
            ",https://www.Pine.Example/team?lang=en#sales\nPine,pine.example/\n"
            "Other,https://other.example@pine.example\nLab,lab.pine.example/\n"
            f"Long,https://{longest}/about\nToo long,https://{longest}x/about"
        )
        result = self.finish(upload, [{"column_id": 1}, {"column_id": 2}], dedupe="Website")
        self.assertEqual(result["imported"], 3)
        self.assertEqual(
            {item["reason"]: item["count"] for item in result["skipped"]},
            {"Domain already in this table": 1, "Duplicate in the file": 1, "No valid domain": 2},
        )
        rows = [row["cells"] for row in self.rows()["items"]]
        self.assertEqual(rows[1]["1"]["value"], "pine.example")
        self.assertEqual(
            [row["2"]["value"] for row in rows],
            ["atlas.example", "pine.example", "lab.pine.example", longest],
        )

    def test_website_dedupe_compares_only_saved_hostnames(self) -> None:
        upload = self.upload(
            "Name,Domain\nA,https://www.www.atlas.example/team\nB,www.atlas.example"
        )
        self.assertEqual(self.finish(upload, dedupe="Domain")["imported"], 2)
        domains = [row["cells"]["2"]["value"] for row in self.rows()["items"]]
        self.assertEqual(domains, ["www.atlas.example", "atlas.example"])

    def test_import_and_skip_counts(self) -> None:
        self.add()
        self.add_column("Beds", "number")
        upload = self.upload(
            "Name,Domain,Beds,Market\nA,atlas.example,3,X\n,,,\nBad,not domain,5,India\n"
            ",www.pine.example.,?,USA\nSecond,other.example,5,USA\n"
            "Mesa,mesa.example,50,Mexico"
        )
        result = self.finish(upload, dedupe="Market")
        self.assertTrue(result["ok"], result)
        self.assertEqual((result["imported"], result["dropped_values"]), (2, 1))
        self.assertEqual(
            {item["reason"]: item["count"] for item in result["skipped"]},
            {
                "Domain already in this table": 1,
                "Empty row": 1,
                "No valid domain": 1,
                "Duplicate in the file": 1,
            },
        )
        self.assertEqual(self.rows()["items"][1]["cells"]["1"]["value"], "pine.example")
        self.assertEqual(self.rows()["items"][2]["cells"]["4"]["value"], "Mexico")
        self.assertNotIn("3", self.rows()["items"][1]["cells"])
        self.error(self.finish(upload, []), "That import no longer exists. Start it again.")
        self.assertIsNone(self.query("list_tables")["items"][0]["last_run"])
        self.event("table_created", name="Staff", kind="people")
        upload = self.upload("Name;Office\n;Dallas\nAlex;Austin", 2)
        self.assertEqual(self.finish(upload)["skipped"], [{"reason": "No name", "count": 1}])

    def test_failed_mapping_rolls_back(self) -> None:
        upload = self.upload("Name,Domain\nA,a.example")
        new = {"new": {"name": "Office", "type": "text"}}
        cases: list[tuple[list[dict[str, Any]], str]] = [
            ([new, {"skip": True}], "Map a file column to Domain."),
            ([{"column_id": 2}] * 2, "Map each table column once."),
            ([new], "The mapping does not match the file's columns."),
            ([new, {"column_id": 333}], "The mapping does not match the file's columns."),
            ([new, new], "This table already has a column with that name."),
        ]
        for mapping, message in cases:
            self.error(self.finish(upload, mapping), message)
            self.assertEqual((len(self.cols()), self.rows()["total"]), (2, 0))
        self.error(
            self.finish(upload, dedupe="Bad"),
            "Choose a file column to remove duplicates by, or none.",
        )
        self.assertEqual(self.finish(upload)["imported"], 1)

    def test_ragged_file_and_oversize_count(self) -> None:
        upload = self.upload("Domain,Name,Extra\nx.example\ny.example,Y\n")
        preview = self.query("import_preview", import_id=upload)
        self.assertEqual(preview["sample"], [["x.example", "", ""], ["y.example", "Y", ""]])
        self.assertEqual(self.finish(upload, dedupe="Extra")["imported"], 2)
        too_many = self.upload("Domain,Name\n" + "\n" * 10001)
        self.assertEqual(self.query("import_preview", import_id=too_many)["rows"], 10001)
        self.error(
            self.finish(too_many), "The file has 10001 rows and this table has room for 4998."
        )

    def test_table_capacity(self) -> None:
        text = "Domain\n" + "".join(f"{i}.example\n" for i in range(5000))
        self.assertEqual(self.finish(self.upload(text))["imported"], 5000)
        self.error(
            self.finish(self.upload("Domain\nnew.example")),
            "The file has 1 rows and this table has room for 0.",
        )
        self.error(self.add(), "This table is full. A table can hold 5,000 rows.")
        self.assertEqual(self.rows(search="4555.example")["matching"], 1)


class Research(CompanyTable):
    def setUp(self) -> None:
        super().setUp()
        wake = patch("app.notify_owner")
        self.notify = wake.start()
        self.addCleanup(wake.stop)
        clock = patch("app.now", return_value="2026-12-24T10:00:00.000Z")
        self.clock = clock.start()
        self.addCleanup(clock.stop)

    def search(self, **overrides: object) -> dict[str, Any]:
        start = {
            "table_id": 1,
            "description": "Hospital software",
            "max_rows": 5,
            "try_treg": False,
            "expected_cost": 0,
        }
        return self.event("company_search_started", **(start | overrides))

    def claim(self, run_id: int = 1, limit: int = 10) -> dict[str, Any]:
        return self.event("work_claimed", run_id=run_id, limit=limit)

    def found(
        self, companies: list[dict[str, str]], done: bool = False, run_id: int = 1
    ) -> dict[str, Any]:
        return self.event(
            "companies_found", run_id=run_id, companies=json.dumps(companies), done=done
        )

    def runs(self) -> list[dict[str, Any]]:
        result: list[dict[str, Any]] = self.query("list_runs", table_id=1)["items"]
        return result


class Searches(Research):
    def test_start_and_wake(self) -> None:
        self.assertEqual(self.query("pending_work"), {"ok": True, "items": [], "finished": []})
        self.notify.side_effect = OSError
        self.assertEqual(self.search(), {"ok": True, "run_id": 1})
        self.assertEqual(self.runs()[0]["description"], "Hospital software")
        self.notify.assert_called_once_with(
            "Pana Leads has research waiting. Call the pending_work query of "
            "com.juanelojga.leads and work through it."
        )
        self.assertEqual(
            self.query("pending_work")["items"],
            [
                {
                    "run_id": 1,
                    "table_id": 1,
                    "table_name": "Hospitals",
                    "kind": "company_search",
                    "column_name": "",
                    "left": 5,
                }
            ],
        )
        self.assertEqual(
            self.query("list_tables")["items"][0]["last_run"],
            {
                "id": 1,
                "kind": "company_search",
                "state": "running",
                "done": 0,
                "total": 5,
                "at": self.clock.return_value,
            },
        )
        self.error(
            self.search(),
            "This table already has a run in progress. Stop it or wait for it to finish.",
        )

    def test_start_errors(self) -> None:
        self.event("table_created", name="People", kind="people")
        errors: list[tuple[dict[str, object], str]] = [
            ({"description": "  "}, "Describe the companies to find."),
            ({"description": "x" * 1001}, "Use 1,000 characters or fewer for the description."),
            ({"max_rows": 0}, "Ask for 1 to 100 companies per run."),
            ({"max_rows": 101}, "Ask for 1 to 100 companies per run."),
            ({"try_treg": True}, "Connect treg before using it to fill gaps."),
            ({"expected_cost": 1.5}, "The cost changed. Check the confirmation again."),
            ({"table_id": 2}, "Company search works on company tables only."),
            ({"table_id": 3}, "That table no longer exists."),
        ]
        for fields, message in errors:
            self.error(self.search(**fields), message)
        self.notify.assert_not_called()

    def test_exclusive_claim_and_lease(self) -> None:
        self.add()
        self.search()
        for limit in [0, 11]:
            self.error(self.claim(limit=limit), "Claim 1 to 10 rows at a time.")
        claim = self.claim()
        self.assertTrue(claim["items"])
        self.assertEqual(claim["description"], "Hospital software")
        self.assertEqual(claim["wanted"], 5)
        self.assertEqual(claim["known_domains"], ["atlas.example"])
        self.assertEqual(self.claim()["items"], [])
        self.clock.return_value = "2026-12-24T10:10:00.000Z"
        self.assertTrue(self.claim()["items"])
        self.event("table_removed", id=1)
        self.error(self.claim(), "That run no longer exists.")
        self.assertEqual(self.query("pending_work")["items"], [])

    def test_malformed_source_host(self) -> None:
        self.search()
        self.claim()
        result = self.found(
            [{"name": "Atlas", "domain": "atlas.example", "source": "https://--/x"}]
        )
        self.assertEqual(result["added"], 0)
        self.assertEqual(
            result["rejected"][0]["error"],
            "Give a source link that starts with http:// or https://.",
        )

    def test_found_companies(self) -> None:
        self.search(max_rows=2)
        self.claim()
        good = {"name": "Atlas", "domain": "atlas.example", "source": "https://atlas.example/about"}
        bad = [
            {**good, "name": ""},
            {**good, "domain": "invalid"},
            {**good, "source": "javascript:bad"},
        ]
        result = self.found(
            [
                *bad,
                good,
                {**good, "domain": "WWW.ATLAS.EXAMPLE."},
                {**good, "domain": "b.example"},
                {**good, "domain": "c.example"},
            ]
        )
        self.assertEqual(
            (
                result["added"],
                result["duplicates"],
                result["not_needed"],
                result["left"],
                result["finished"],
            ),
            (2, 1, 1, 0, True),
        )
        self.assertEqual(
            [err["error"] for err in result["rejected"]],
            [
                "Enter a name.",
                "Enter a domain like example.com.",
                "Give a source link that starts with http:// or https://.",
            ],
        )
        for cell in self.query("get_row", id=1)["row"]["cells"]:
            self.assertEqual(cell["source"], good["source"])
            self.assertTrue(cell["date"].endswith("Z"))
        self.assertEqual(self.query("list_tables")["items"][0]["last_run"]["state"], "finished")
        self.error(self.claim(), "That run already finished.")
        self.assertEqual(self.found([good])["added"], 0)
        self.search()
        self.claim(run_id=2)
        self.error(self.found([good] * 21, run_id=2), "Send up to 20 companies at a time.")
        self.error(
            self.event("companies_found", run_id=2, companies="{}", done=False),
            "Couldn't read the companies. Send a JSON list.",
        )
        self.assertTrue(self.found([], True, run_id=2)["finished"])
        self.assertEqual(self.query("pending_work")["items"], [])

    def test_stop_resume_and_stall(self) -> None:
        self.search()
        self.claim()
        self.found([{"name": "Pine", "domain": "pine.example", "source": "https://pine.example"}])
        self.assertEqual(self.event("run_stopped", id=1), {"ok": True, "left": 4})
        self.assertEqual(self.runs()[0]["state"], "stopped")
        self.error(self.claim(), "That run is stopped.")
        self.assertEqual(self.query("pending_work")["items"], [])
        self.assertTrue(self.search()["ok"])
        self.error(
            self.event("run_resumed", id=1),
            "This table already has a run in progress. Stop it or wait for it to finish.",
        )
        self.found([], True, run_id=2)
        for event in ("run_stopped", "run_resumed"):
            self.error(self.event(event, id=2), "That run already finished.")
            self.error(self.event(event, id=20), "That run no longer exists.")
        self.assertEqual(self.event("run_resumed", id=1), {"ok": True, "left": 4})
        self.error(self.event("run_resumed", id=1), "That run is still going.")
        self.assertEqual(self.claim()["wanted"], 4)
        self.assertEqual(self.rows()["total"], 1)
        self.clock.return_value = "2026-12-24T10:11:00.000Z"
        self.assertTrue(self.runs()[0]["stalled"])
        self.assertFalse(self.runs()[1]["stalled"])
        self.notify.reset_mock()
        self.assertEqual(self.event("run_resumed", id=1)["left"], 4)
        self.notify.assert_called_once()
        self.assertTrue(self.claim()["items"])
        self.assertFalse(self.runs()[1]["stalled"])

    def test_final_slot_filled_outside_search(self) -> None:
        with patch("app.MAX_ROWS", 2):
            self.add()
            self.search(max_rows=1)
            self.assertTrue(self.add("pine.example", "Pine")["ok"])
            self.assertEqual(self.runs()[0]["state"], "finished")
            self.assertEqual(self.query("pending_work")["items"], [])
            self.error(self.claim(), "That run already finished.")

    def test_latest_twenty_runs(self) -> None:
        for i in range(21):
            self.search()
            self.event("run_stopped", id=i + 1)
        self.assertEqual([r["id"] for r in self.runs()], list(range(21, 1, -1)))
        self.error(self.query("list_runs", table_id=99), "That table no longer exists.")

        self.assertEqual(self.event("run_resumed", id=1)["left"], 5)
        self.assertEqual(self.runs()[0]["id"], 1)
        self.assertEqual(self.query("list_tables")["items"][0]["last_run"]["id"], 1)
