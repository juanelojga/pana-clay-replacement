"""Company list behaviour through the same handlers Pana calls."""

import tempfile
import unittest
from typing import Any

from app import trick


class CompanyTest(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.data = tmp.name

    def add(self, name: str = "Northstar", domain: str = "northstar.example") -> dict[str, Any]:
        return trick.call(
            "company_added", app_support=self.data, payload={"name": name, "domain": domain}
        )

    def test_add_then_list(self) -> None:
        self.assertEqual(
            self.add("  Northstar  ", " WWW.Northstar.Example. "), {"ok": True, "id": 1}
        )
        self.assertEqual(
            trick.call("list_companies", app_support=self.data),
            {"ok": True, "items": [{"id": 1, "name": "Northstar", "domain": "northstar.example"}]},
        )

    def test_duplicate_domain_keeps_original(self) -> None:
        self.add()
        self.assertEqual(
            self.add("Another name", "WWW.NORTHSTAR.EXAMPLE"),
            {"ok": False, "error": "That domain is already on the list."},
        )
        self.assertEqual(trick.call("overview", app_support=self.data), {"ok": True, "count": 1})
        self.assertEqual(self.add(domain="labs.northstar.example"), {"ok": True, "id": 2})

    def test_invalid_input_does_not_create_companies(self) -> None:
        self.assertEqual(self.add(name="  "), {"ok": False, "error": "Enter a company name."})
        self.assertFalse(self.add(name="a" * 201)["ok"])
        for value in (
            "",
            "localhost",
            "a..com",
            "me@acme.com",
            "https://acme.com/a",
            "-a.com",
            "a-.com",
            "1.2.3.4",
            "a" * 64 + ".test",
        ):
            with self.subTest(domain=value):
                self.assertEqual(
                    self.add(domain=value),
                    {"ok": False, "error": "Enter a domain like example.com."},
                )
        self.assertEqual(trick.call("overview", app_support=self.data)["count"], 0)

    def test_stale_removal_cannot_delete_another_company(self) -> None:
        self.add()
        self.assertEqual(
            trick.call("company_removed", app_support=self.data, payload={"id": 1}), {"ok": True}
        )
        self.add("Pine", "pine.example")
        self.assertEqual(
            trick.call("company_removed", app_support=self.data, payload={"id": 1}),
            {"ok": False, "error": "That company no longer exists."},
        )
        self.assertEqual(trick.call("overview", app_support=self.data)["count"], 1)

    def test_paging_and_search(self) -> None:
        for i in range(101):
            self.add("Élan " + str(i), str(i) + ".example")
        first = trick.call(
            "list_companies", app_support=self.data, params={"search": "ÉLAN", "before": "0"}
        )
        self.assertEqual(len(first["items"]), 100)
        self.assertEqual(first["next"], 2)
        second = trick.call(
            "list_companies",
            app_support=self.data,
            params={"search": "www.0.example.", "before": "2"},
        )
        self.assertEqual(
            second, {"ok": True, "items": [{"id": 1, "name": "Élan 0", "domain": "0.example"}]}
        )
        bad = trick.call("list_companies", app_support=self.data, params={"before": "-1"})
        self.assertFalse(bad["ok"])
