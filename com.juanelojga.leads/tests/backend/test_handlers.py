"""Integration tests: install.sh, then the handlers the way Pana runs them
(bash scripts/run.sh, TRICK_* variables, 30 s, one JSON document on stdout),
plus the manifest checks the validator and the installer make."""

import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
RUN = ROOT / "scripts" / "run.sh"
MANIFEST = json.loads((ROOT / "manifest.json").read_text())
TYPES = {"string", "integer", "number", "boolean"}


def install_name(root: Path) -> str:
    """The name of this install's data folder: the trick id, or <id>.beta for a Preview."""
    trick_id: str = MANIFEST["id"]
    return f"{trick_id}.beta" if root.name == f"{trick_id}.beta" else trick_id


class Handlers(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)
        # Named after the install, or install.sh and uninstall.sh ignore it. install.sh creates it.
        self.data = self.tmp / "data" / install_name(ROOT)
        # A temporary HOME: the scripts fall back to $HOME/app_support, never the real one here.
        self.env = {
            "PATH": os.environ["PATH"],
            "TRICK_CALLER_ROLE": "owner",
            "HOME": str(self.tmp / "home"),
            "TRICK_APP_SUPPORT": str(self.data),
        }
        for _ in range(2):  # install.sh must be safe to run again
            self.run_script(ROOT / "install.sh")

    def run_script(self, script: Path, **env: str) -> None:
        subprocess.run(["bash", script], env={**self.env, **env}, check=True, timeout=30)

    def run_handler(self, kind: str, name: str, /, **values: object) -> dict[str, Any]:
        env = {**self.env, f"TRICK_{kind}": name}
        for key, value in values.items():
            if kind == "EVENT":
                env[f"TRICK_PAYLOAD_{key.upper()}"] = json.dumps(value)
            else:
                env[f"TRICK_PARAM_{key.upper()}"] = str(value)
        out = subprocess.run(
            ["bash", RUN],
            env=env,
            capture_output=True,
            text=True,
            check=True,
            timeout=30,
        )
        reply: dict[str, Any] = json.loads(out.stdout)  # the server's "invalid JSON" check
        return reply

    def test_uninstall_removes_the_data(self) -> None:
        self.create_table()
        self.assertTrue(self.data.is_dir())
        self.run_script(ROOT / "uninstall.sh")
        self.assertFalse(self.data.exists())

    def test_install_and_uninstall_leave_another_tricks_data_alone(self) -> None:
        # Backstage runs both scripts with its own TRICK_APP_SUPPORT in the environment.
        other = self.tmp / "home" / "app_support" / "com.pana.backstage"
        other.mkdir(parents=True)
        (other / "installs.json").write_text("{}")
        own = other.parent / install_name(ROOT)

        self.run_script(ROOT / "install.sh", TRICK_APP_SUPPORT=str(other))
        self.assertTrue((own / "data.db").is_file())
        self.assertEqual([p.name for p in other.iterdir()], ["installs.json"])

        self.run_script(ROOT / "uninstall.sh", TRICK_APP_SUPPORT=str(other))
        self.assertFalse(own.exists())
        self.assertEqual([p.name for p in other.iterdir()], ["installs.json"])

    def test_beta_uninstall_leaves_the_live_data_alone(self) -> None:
        # Backstage installs a Preview build as <id>.beta, next to the live trick.
        trick_id = MANIFEST["id"]
        beta = self.tmp / "tricks" / f"{trick_id}.beta"
        shutil.copytree(ROOT / "backend", beta / "backend")
        for script in ("install.sh", "uninstall.sh"):
            shutil.copy(ROOT / script, beta)
        support = self.tmp / "home" / "app_support"
        live = support / trick_id
        live.mkdir(parents=True)

        for inherited in (support / "com.pana.backstage", live, support / f"{trick_id}.beta"):
            with self.subTest(inherited=inherited.name):
                self.run_script(beta / "install.sh", TRICK_APP_SUPPORT=str(inherited))
                self.assertTrue((support / f"{trick_id}.beta" / "data.db").is_file())
                self.run_script(beta / "uninstall.sh", TRICK_APP_SUPPORT=str(inherited))
                self.assertFalse((support / f"{trick_id}.beta").exists())
                self.assertTrue(live.is_dir())

    def create_table(self) -> None:
        self.assertEqual(
            self.run_handler("EVENT", "table_created", name="Clinics", kind="companies"),
            {"ok": True, "id": 1},
        )

    def test_tables_and_rows(self) -> None:
        self.assertEqual(self.run_handler("QUERY", "list_tables"), {"ok": True, "items": []})
        self.create_table()
        ok = {"ok": True}
        self.assertEqual(self.run_handler("EVENT", "table_renamed", id=1, name="Texas"), ok)
        self.assertEqual(self.run_handler("QUERY", "get_table", id=1)["table"]["name"], "Texas")
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "column_added",
                table_id=1,
                name="Notes",
                type="text",
                settings="{}",
                only_run_if="",
            ),
            {**ok, "id": 3, "draft": False},
        )
        self.assertEqual(
            self.run_handler(
                "EVENT", "column_changed", id=3, name="Country", settings="{}", only_run_if=""
            ),
            ok,
        )
        self.assertEqual(self.run_handler("EVENT", "column_hidden", id=3, hidden=True), ok)
        self.assertEqual(self.run_handler("EVENT", "column_moved", id=3, position=1), ok)
        self.assertEqual(
            self.run_handler(
                "EVENT", "row_added", table_id=1, values='{"1":"Atlas","2":"atlas.example"}'
            ),
            {**ok, "id": 1},
        )
        self.assertEqual(
            self.run_handler("EVENT", "cell_edited", row_id=1, column_id=3, value="México"), ok
        )
        self.assertEqual(
            self.run_handler("QUERY", "get_row", id=1)["row"]["cells"][0]["value"], "México"
        )
        self.assertEqual(
            self.run_handler(
                "QUERY",
                "list_rows",
                table_id=1,
                search="México",
                filters="[]",
                sort="",
                direction="asc",
                offset=0,
            )["matching"],
            1,
        )
        self.assertEqual(
            self.run_handler("EVENT", "rows_removed", table_id=1, row_ids="[1]"),
            {**ok, "removed": 1},
        )
        self.assertEqual(self.run_handler("EVENT", "column_removed", id=3), ok)
        self.assertEqual(self.run_handler("EVENT", "table_removed", id=1), ok)
        self.assertEqual(self.run_handler("QUERY", "overview"), {**ok, "count": 0, "tables": 0})

    def test_import_on_host(self) -> None:
        self.create_table()
        self.assertEqual(
            self.run_handler("EVENT", "import_started", table_id=1), {"ok": True, "import_id": 1}
        )
        self.assertEqual(
            self.run_handler(
                "EVENT", "import_chunk_added", import_id=1, position=0, text="é" * 20000
            ),
            {"ok": True},
        )
        text = "Name,Domain\n" + "".join(f"Clínica {i},c{i}.example\n" for i in range(1000))
        for i in range(0, len(text), 20000):
            self.assertEqual(
                self.run_handler(
                    "EVENT",
                    "import_chunk_added",
                    import_id=1,
                    position=i // 20000,
                    text=text[i : i + 20000],
                ),
                {"ok": True},
            )
        preview = self.run_handler("QUERY", "import_preview", import_id=1)
        self.assertEqual(preview["rows"], 1000)
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "import_finished",
                import_id=1,
                mapping=json.dumps(preview["suggested"]),
                dedupe_by="Domain",
            ),
            {"ok": True, "imported": 1000, "skipped": [], "dropped_values": 0},
        )

    def test_missing_role_is_not_the_owner(self) -> None:
        del self.env["TRICK_CALLER_ROLE"]
        self.assertEqual(
            self.run_handler("QUERY", "list_tables"),
            {"ok": False, "error": "Only the owner can use Pana Leads for now."},
        )

    def test_owner_only_except_overview(self) -> None:
        self.env["TRICK_CALLER_ROLE"] = "guest"
        for section in ["queries", "events"]:
            for handler in MANIFEST[section]:
                if handler != "overview":
                    with self.subTest(handler=handler):
                        self.assertEqual(
                            self.run_handler("QUERY" if section == "queries" else "EVENT", handler),
                            {"ok": False, "error": "Only the owner can use Pana Leads for now."},
                        )
        self.assertEqual(
            self.run_handler("QUERY", "overview"), {"ok": True, "count": 0, "tables": 0}
        )

    def test_notify(self) -> None:
        for name, entry in MANIFEST["events"].items():
            expected = (
                "self"
                if name in {"run_started", "company_search_started", "run_resumed"}
                else "none"
            )
            self.assertEqual(entry["notify"], expected, name)

    def test_search_on_host(self) -> None:
        self.create_table()
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "company_search_started",
                table_id=1,
                description="Health",
                max_rows=5,
                try_treg=False,
                expected_cost=0,
            ),
            {"ok": True, "run_id": 1},
        )
        self.assertEqual(self.run_handler("QUERY", "pending_work")["items"][0]["left"], 5)
        self.assertEqual(self.run_handler("EVENT", "work_claimed", run_id=1, limit=5)["wanted"], 5)
        self.assertEqual(self.run_handler("EVENT", "run_stopped", id=1), {"ok": True, "left": 5})
        self.assertEqual(self.run_handler("EVENT", "run_resumed", id=1), {"ok": True, "left": 5})
        self.assertEqual(self.run_handler("EVENT", "work_claimed", run_id=1, limit=1)["wanted"], 5)
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "companies_found",
                run_id=1,
                companies='[{"name":"Atlas","domain":"atlas.example","source":"https://atlas.example"}]',
                done=True,
            ),
            {
                "ok": True,
                "added": 1,
                "duplicates": 0,
                "rejected": [],
                "not_needed": 0,
                "finished": True,
                "left": 0,
            },
        )
        self.assertEqual(
            self.run_handler("QUERY", "list_runs", table_id=1)["items"][0]["state"], "finished"
        )

    def draft_column(self) -> None:
        self.create_table()
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "column_added",
                table_id=1,
                name="Fit",
                type="fit_score",
                settings='{"ideal_customer":"Clinics"}',
                only_run_if="",
            ),
            {"ok": True, "id": 3, "draft": True},
        )

    def test_save_research_column(self) -> None:
        self.draft_column()
        self.assertEqual(self.run_handler("EVENT", "column_saved", id=3), {"ok": True})
        self.assertFalse(self.run_handler("QUERY", "get_table", id=1)["columns"][2]["draft"])

    def start_test_run(self) -> None:
        self.draft_column()
        self.assertTrue(
            self.run_handler(
                "EVENT", "row_added", table_id=1, values='{"1":"Atlas","2":"atlas.example"}'
            )["ok"]
        )
        preview = self.run_handler(
            "QUERY", "run_preview", column_id=3, scope="test", row_ids="[]", redo="false"
        )
        self.assertEqual(
            preview, {"ok": True, "rows": 1, "skipped": [], "max_cost": 0, "budget_left": None}
        )
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "run_started",
                column_id=3,
                scope="test",
                row_ids="[]",
                redo=False,
                expected_rows=preview["rows"],
                expected_cost=preview["max_cost"],
            ),
            {"ok": True, "run_id": 1, "rows": 1},
        )

    def test_start_column_run(self) -> None:
        self.start_test_run()
        self.assertEqual(
            self.run_handler("QUERY", "pending_work")["items"][0]["column_name"], "Fit"
        )

    def test_save_a_claimed_answer(self) -> None:
        self.start_test_run()
        claim = self.run_handler("EVENT", "work_claimed", run_id=1, limit=10)
        self.assertEqual(claim["column"]["ideal_customer"], "Clinics")
        answer = {
            "work_id": claim["items"][0]["work_id"],
            "value": "Fit",
            "note": "A clinic",
            "source": "https://atlas.example",
            "not_found": False,
        }
        self.assertEqual(
            self.run_handler("EVENT", "answers_saved", run_id=1, answers=json.dumps([answer])),
            {
                "ok": True,
                "saved": 1,
                "already_saved": 0,
                "rejected": [],
                "left": 0,
                "finished": True,
            },
        )

    def test_duplicate_full_table_on_host(self) -> None:
        self.create_table()
        self.run_handler("EVENT", "import_started", table_id=1)
        text = "Domain\n" + "".join(f"c{i}.example\n" for i in range(5000))
        for i in range(0, len(text), 20000):
            self.assertTrue(
                self.run_handler(
                    "EVENT",
                    "import_chunk_added",
                    import_id=1,
                    position=i // 20000,
                    text=text[i : i + 20000],
                )["ok"]
            )
        self.assertEqual(
            self.run_handler(
                "EVENT", "import_finished", import_id=1, mapping='[{"column_id":2}]', dedupe_by=""
            )["imported"],
            5000,
        )
        self.assertEqual(
            self.run_handler("EVENT", "table_duplicated", id=1, name="Copy"), {"ok": True, "id": 2}
        )
        last = self.run_handler("QUERY", "list_rows", table_id=2, offset=4900)
        self.assertEqual(last["total"], 5000)
        self.assertEqual(last["items"][-1]["cells"]["4"]["value"], "c4999.example")

    # pana:tests (npm run trick:add inserts handler tests above this line)


@unittest.skipIf(ROOT.name == "svelte-trick", "the unscaffolded template")
class Manifest(unittest.TestCase):
    """What validate_trick and the installer check (docs/testing.md §2)."""

    def test_required_fields_and_folder_name(self) -> None:
        for key in ("id", "name", "version", "entrypoint"):
            self.assertIn(key, MANIFEST)
        self.assertEqual(MANIFEST["id"], ROOT.name.removesuffix(".beta"))
        self.assertTrue((ROOT / MANIFEST["entrypoint"]).is_file(), "run npm run trick:build")

    def test_scripts_exist_and_are_executable(self) -> None:
        handlers = [
            s["handler"] for k in ("events", "queries") for s in MANIFEST.get(k, {}).values()
        ]
        for path in [*handlers, "install.sh", "uninstall.sh"]:
            self.assertTrue(os.access(ROOT / path, os.X_OK), f"{path} missing or not executable")

    def test_schema_types(self) -> None:
        for name, ev in MANIFEST.get("events", {}).items():
            for field, kind in ev.get("schema", {}).items():
                self.assertIn(kind, TYPES, f"{name}.{field}")
        for name, q in MANIFEST.get("queries", {}).items():
            for field, kind in q.get("params", {}).items():
                self.assertEqual(kind, "string", f"query param {name}.{field} arrives as a string")


if __name__ == "__main__":
    unittest.main()
