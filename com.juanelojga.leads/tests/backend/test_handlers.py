"""Integration tests: install.sh, then the handlers the way Pana runs them
(bash scripts/run.sh, TRICK_* variables, 30 s, one JSON document on stdout),
plus the manifest checks the validator and the installer make."""

import csv
import io
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from queue import Queue
from threading import Thread
from time import monotonic
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
RUN = ROOT / "scripts" / "run.sh"
MANIFEST = json.loads((ROOT / "manifest.json").read_text())
MOCK = "mock"
PRIVATE = "mock-private"
SLOW = "mock-slow"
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
        if name == "treg_connected":
            self.assertNotIn(str(values.get("token", "mock-private")), out.stdout + out.stderr)
        reply: dict[str, Any] = json.loads(out.stdout)  # the server's "invalid JSON" check
        return reply

    def review(self, column_id: int, scope: str = "test") -> str:
        plan = self.run_handler(
            "QUERY", "run_preview", column_id=column_id, scope=scope, row_ids="[]", redo="false"
        )
        return str(plan["reviewed_rows"])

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
        self.assertEqual(
            self.run_handler("QUERY", "list_tables"),
            {"ok": True, "items": [], "me": {"role": "owner", "email": ""}, "can_create": True},
        )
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
            {"ok": False, "error": "You don't have access to that table."},
        )

    def test_unidentified_guest_is_denied_every_handler(self) -> None:
        self.env["TRICK_CALLER_ROLE"] = "guest"
        for section in ["queries", "events"]:
            for handler in MANIFEST[section]:
                with self.subTest(handler=handler):
                    self.assertEqual(
                        self.run_handler("QUERY" if section == "queries" else "EVENT", handler),
                        {"ok": False, "error": "You don't have access to that table."},
                    )

    def test_full_access_reaches_every_handler(self) -> None:
        # The owner writes this file by hand, so capitals and spaces must not lock anyone out.
        (self.data / "full_access.json").write_text('[" Ana@Example.com "]')
        self.run_script(ROOT / "install.sh")  # an update keeps the list
        refused = {"ok": False, "error": "You don't have access to that table."}
        for email in ["ana@example.com", "ANA@example.com"]:
            self.env.update(
                TRICK_CALLER_ROLE="guest", TRICK_CALLER_PERMISSION="write", TRICK_CALLER_EMAIL=email
            )
            for section, kind in [("queries", "QUERY"), ("events", "EVENT")]:
                for handler in MANIFEST[section]:
                    with self.subTest(handler=handler, email=email):
                        self.assertNotEqual(self.run_handler(kind, handler), refused)
        self.env["TRICK_CALLER_EMAIL"] = "bob@example.com"
        self.assertEqual(self.run_handler("QUERY", "list_tables")["items"], [])
        self.assertEqual(
            self.run_handler("QUERY", "treg_status"),
            {"ok": False, "error": "Only the owner can do that."},
        )

    def test_no_outreach_handler(self) -> None:
        for name in (*MANIFEST["events"], *MANIFEST["queries"]):
            self.assertNotRegex(name, r"send|sent|outreach|deliver")

    def test_notify(self) -> None:
        for name, entry in MANIFEST["events"].items():
            expected = (
                "self"
                if name
                in {"guest_company_search_started", "guest_run_started", "guest_run_resumed"}
                else "none"
            )
            if name == "run_reported":
                expected = "targets"
            self.assertEqual(entry["notify"], expected, name)

        for action in ("company_search_started", "run_started", "run_resumed"):
            self.assertEqual(
                MANIFEST["events"]["guest_" + action]["schema"],
                MANIFEST["events"][action]["schema"],
            )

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
            preview,
            {
                "ok": True,
                "rows": 1,
                "skipped": [],
                "max_cost": 0,
                "budget_left": None,
                "calls": {"checks": 0, "lookups": 0},
                "unpaid": "",
            },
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

    def test_treg_status_replies(self) -> None:
        reply = self.run_handler("QUERY", "treg_status")
        self.assertFalse(reply["connected"])
        self.assertIsNone(reply["limits"])
        self.assertTrue(reply["mock"])

    def test_treg_connected_replies(self) -> None:
        for token in ("mock-private", "mock-replacement"):
            self.assertEqual(
                self.run_handler("EVENT", "treg_connected", token=token),
                {"ok": True, "balance": 25},
            )
            self.assertEqual((self.data / "treg.token").stat().st_mode & 0o777, 0o600)
            self.assertEqual(self.data.stat().st_mode & 0o777, 0o700)
            self.run_script(ROOT / "install.sh")
            status = self.run_handler("QUERY", "treg_status")
            self.assertTrue(status["connected"])
            self.assertNotIn(token, json.dumps(status))
            self.assertNotIn(token.encode(), (self.data / "data.db").read_bytes())
        self.run_script(ROOT / "uninstall.sh")
        self.assertFalse((self.data / "treg.token").exists())

    def test_treg_limits_set_replies(self) -> None:
        limits = {
            "monthly_budget": 1.5,
            "max_per_run": 1.5,
            "max_per_check": 0.000001,
            "max_per_lookup": 0.03,
        }
        self.assertEqual(self.run_handler("EVENT", "treg_limits_set", **limits), {"ok": True})
        self.assertEqual(self.run_handler("QUERY", "treg_status")["limits"], limits)

    def test_treg_disconnected_replies(self) -> None:
        self.run_handler("EVENT", "treg_connected", token=PRIVATE)
        self.assertEqual(self.run_handler("EVENT", "treg_disconnected"), {"ok": True, "paused": 0})
        self.assertFalse((self.data / "treg.token").exists())

    def test_two_tables_cannot_reserve_the_same_money(self) -> None:
        self.run_handler("EVENT", "treg_connected", token=MOCK)
        self.run_handler(
            "EVENT",
            "treg_limits_set",
            monthly_budget=0.03,
            max_per_run=0.03,
            max_per_lookup=0.03,
            max_per_check=0.005,
        )
        ids = []
        for name in ("Clinics", "Hospitals"):
            table = self.run_handler("EVENT", "table_created", kind="companies", name=name)["id"]
            fields = self.run_handler("QUERY", "get_table", id=table)["columns"]
            self.run_handler(
                "EVENT",
                "row_added",
                table_id=table,
                values=json.dumps({fields[0]["id"]: name, fields[1]["id"]: "one.example"}),
            )
            ids.append(
                self.run_handler(
                    "EVENT",
                    "column_added",
                    table_id=table,
                    name="CTO",
                    type="find_people",
                    settings='{"titles":["CTO"],"max_people":1,"try_treg":true}',
                    only_run_if="",
                )["id"]
            )

        def begin(column_id: int) -> dict[str, Any]:
            return self.run_handler(
                "EVENT",
                "run_started",
                column_id=column_id,
                scope="test",
                row_ids=self.review(column_id),
                redo=False,
                expected_rows=1,
                expected_cost=0.03,
            )

        with ThreadPoolExecutor(max_workers=2) as pool:
            replies = list(pool.map(begin, ids))
        self.assertEqual(sum(reply["ok"] for reply in replies), 1)
        self.assertIn("$0.00 of this month", next(r["error"] for r in replies if not r["ok"]))
        self.assertEqual(self.run_handler("QUERY", "treg_status")["reserved"], 0.03)

    def test_detached_worker_drains_two_batches_and_posts_only_one_summary(self) -> None:
        notifications: Queue[tuple[str, dict[str, Any]]] = Queue()

        class Notify(BaseHTTPRequestHandler):
            def do_POST(self) -> None:
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                self.send_response(204)
                self.end_headers()
                notifications.put((self.path, body))

            def log_message(self, format: str, *args: object) -> None:
                pass

        self.create_table()
        self.run_handler(
            "EVENT",
            "column_added",
            table_id=1,
            name="IT",
            type="find_people",
            settings='{"titles":["CTO"],"max_people":10}',
            only_run_if="",
        )
        self.run_handler("EVENT", "column_saved", id=3)
        for index in range(2):
            self.run_handler(
                "EVENT",
                "row_added",
                table_id=1,
                values=json.dumps({"1": "Example", "2": f"c{index}.example"}),
            )
        self.run_handler(
            "EVENT",
            "run_started",
            column_id=3,
            scope="test",
            row_ids=self.review(3),
            redo=False,
            expected_rows=2,
            expected_cost=0,
        )
        items = self.run_handler("EVENT", "work_claimed", run_id=1, limit=2)["items"]
        # Opt into a >30s local proof with the same worker, without slowing every CI run.
        size = 8 if os.environ.get("LEADS_LONG_PROBE") == "1" else 1
        people = [
            {"name": f"Sample {i}", "role": "CTO", "source": "https://example.org"}
            for i in range(size)
        ]
        self.run_handler(
            "EVENT",
            "answers_saved",
            run_id=1,
            answers=json.dumps([{"work_id": i["work_id"], "people": people} for i in items]),
        )
        self.run_handler(
            "EVENT",
            "column_added",
            table_id=2,
            name="Work email",
            type="work_email",
            settings="{}",
            only_run_if="",
        )
        self.run_handler("EVENT", "column_saved", id=8)
        self.run_handler("EVENT", "treg_connected", token=SLOW)
        self.run_handler(
            "EVENT",
            "treg_limits_set",
            monthly_budget=1,
            max_per_run=1,
            max_per_check=0.005,
            max_per_lookup=0.03,
        )
        self.run_handler(
            "EVENT",
            "run_started",
            column_id=8,
            scope="all",
            row_ids=self.review(8, "all"),
            redo=False,
            expected_rows=size * 2,
            expected_cost=0.03 * size,
        )
        batches = [
            self.run_handler("EVENT", "work_claimed", run_id=2, limit=size)["items"]
            for _ in range(2)
        ]
        server = HTTPServer(("127.0.0.1", 0), Notify)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        Thread(target=server.serve_forever, daemon=True).start()
        self.env.update(
            TRICK_ID=MANIFEST["id"], WEBHOOK_PORT=str(server.server_port), PANA_TRICK_PREVIEW="1"
        )

        def submit(batch: list[dict[str, Any]]) -> dict[str, Any]:
            answers = [
                {
                    "work_id": i["work_id"],
                    "candidates": [
                        {
                            "email": "valid@c0.example",
                            "source": "https://example.org",
                            "published": True,
                        }
                    ],
                }
                for i in batch
            ]
            return self.run_handler("EVENT", "answers_saved", run_id=2, answers=json.dumps(answers))

        with ThreadPoolExecutor(max_workers=2) as pool:
            replies = list(pool.map(submit, batches))
        self.assertTrue(all(r["saved"] == size and not r["finished"] for r in replies))
        started = monotonic()
        self.assertEqual(
            self.run_handler("QUERY", "get_row", id=3)["row"]["cells"][-1]["state"], "checking"
        )
        path, body = notifications.get(timeout=45)
        if size == 8:
            self.assertGreater(monotonic() - started, 30)
        self.assertEqual(path, "/tricks/com.juanelojga.leads/_api/notify")
        self.assertEqual(
            body,
            {
                "msg": f'Pana Leads finished "Work email" on {size * 2} people: '
                f"{size * 2} Verified, 0 Risky, 0 Not found. It cost ${size * 2 / 1000:.3f}.",
                "spawn_session": True,
            },
        )
        info = self.run_handler("QUERY", "list_runs", table_id=2)["items"][0]
        self.assertEqual(
            (info["done"], info["checks"], info["real_cost"]), (size * 2, size * 2, size * 2 / 1000)
        )
        self.assertTrue(notifications.empty())

    def create_person(self) -> None:
        self.run_handler("EVENT", "table_created", name="Team", kind="people")
        self.run_handler("EVENT", "row_added", table_id=1, values='{"1":"Pat"}')

    def test_person_rejected_replies(self) -> None:
        self.create_person()
        (self.data / "full_access.json").write_text('["editor@team.example"]')
        self.env.update(
            TRICK_CALLER_ROLE="guest",
            TRICK_CALLER_PERMISSION="write",
            TRICK_CALLER_EMAIL="Editor@team.example",
        )
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "person_rejected",
                row_id=1,
                revision=self.run_handler("QUERY", "get_row", id=1)["row"]["revision"],
            ),
            {"ok": True},
        )
        person = self.run_handler("QUERY", "get_row", id=1)["row"]
        self.assertEqual(person["decided_by"], "editor@team.example")
        self.assertEqual(
            self.run_handler(
                "EVENT",
                "decision_undone",
                row_id=1,
                revision=self.run_handler("QUERY", "get_row", id=1)["row"]["revision"],
            ),
            {"ok": True},
        )
        self.assertEqual(self.run_handler("QUERY", "get_row", id=1)["row"]["approval"], "pending")

    def test_list_do_not_contact_replies(self) -> None:
        entries = json.dumps([f"person-{i}@department.unit-{i}.example" for i in range(1000)])
        self.assertLess(len(json.dumps(entries).encode()), 128 * 1024 - 100)
        reply = self.run_handler("EVENT", "do_not_contact_added", entries=entries, reason="Opt-out")
        self.assertEqual(
            reply, {"ok": True, "added": 1000, "already_listed": 0, "invalid": [], "unapproved": 0}
        )
        (self.data / "full_access.json").write_text('["editor@team.example"]')
        self.env.update(
            TRICK_CALLER_ROLE="guest",
            TRICK_CALLER_PERMISSION="write",
            TRICK_CALLER_EMAIL="editor@team.example",
        )
        page = self.run_handler("QUERY", "list_do_not_contact", search="unit-999.", before="")
        self.assertEqual(len(page["items"]), 1)
        self.assertEqual(page["items"][0]["id"], 1000)
        self.assertEqual(self.run_handler("EVENT", "do_not_contact_removed", id=1000), {"ok": True})

    def test_person_deleted_replies(self) -> None:
        self.create_person()
        self.run_handler(
            "EVENT",
            "column_added",
            table_id=1,
            name="Address",
            type="work_email",
            settings="{}",
            only_run_if="",
        )
        self.run_handler("EVENT", "cell_edited", row_id=1, column_id=5, value="One@team.example")
        result = self.run_handler(
            "EVENT",
            "person_deleted",
            row_id=1,
            revision=self.run_handler("QUERY", "get_row", id=1)["row"]["deletion"]["revision"],
        )
        self.assertEqual(result, {"ok": True, "removed": 1, "blocked": True})
        key = self.data / "deletions.key"
        self.assertEqual(key.stat().st_mode & 0o777, 0o600)
        self.run_script(ROOT / "install.sh")
        self.run_handler("EVENT", "row_added", table_id=1, values='{"1":"New"}')
        reply = self.run_handler(
            "EVENT", "cell_edited", row_id=2, column_id=5, value="one@TEAM.example"
        )
        self.assertEqual(reply, {"ok": False, "error": "That address belongs to a deleted person."})
        item = self.run_handler("QUERY", "list_do_not_contact", before="", search="")["items"][0]
        self.assertEqual(item["value"], "Deleted person")
        self.assertNotIn("team.example", json.dumps(item))

    def test_person_approved_replies(self) -> None:
        self.create_person()
        self.run_handler(
            "EVENT",
            "column_added",
            table_id=1,
            name="Address",
            type="work_email",
            settings="{}",
            only_run_if="",
        )
        self.run_handler("EVENT", "cell_edited", row_id=1, column_id=5, value="one@team.example")
        reply = self.run_handler(
            "EVENT",
            "person_approved",
            row_id=1,
            revision=self.run_handler("QUERY", "get_row", id=1)["row"]["revision"],
            accept_risk=True,
        )
        self.assertEqual(reply, {"ok": True})
        person = self.run_handler("QUERY", "get_row", id=1)["row"]
        self.assertEqual((person["approval"], person["decided_by"]), ("approved", "owner"))

    def test_people_approved_replies(self) -> None:
        self.create_person()
        reply = self.run_handler("EVENT", "people_approved", table_id=1, row_ids="[1]")
        self.assertEqual(
            reply,
            {
                "ok": True,
                "approved": 0,
                "left_out": [{"reason": "Email is not Verified", "count": 1}],
            },
        )

    def test_export_table_replies(self) -> None:
        self.create_table()
        self.run_handler("EVENT", "import_started", table_id=1)
        stream = io.StringIO(newline="")
        writer = csv.writer(stream)
        writer.writerow(["Name", "Domain", "Notes"])
        note = 'Clinica "Río", São Paulo\n' + "Longer text " * 360 + "end"
        expected = [[f"Clinic {i}", f"c{i}.example", note] for i in range(500)]
        writer.writerows(expected)
        text = stream.getvalue()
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
        mapping = [{"column_id": 1}, {"column_id": 2}, {"new": {"name": "Notes", "type": "text"}}]
        self.assertEqual(
            self.run_handler(
                "EVENT", "import_finished", import_id=1, mapping=json.dumps(mapping), dedupe_by=""
            )["imported"],
            500,
        )
        reply = self.run_handler("QUERY", "export_table", table_id="1", scope="all", offset="0")
        self.assertGreater(len(json.dumps(reply, ensure_ascii=False).encode()), 2 * 1024 * 1024)
        self.assertEqual(reply["columns"], ["Name", "Domain", "Notes"])
        self.assertEqual(reply["rows"], expected)
        self.assertEqual((reply["exported"], reply["left_out"]), (500, 0))
        self.assertNotIn("next", reply)

    def test_formula_preview_replies(self) -> None:
        self.create_table()
        self.run_handler(
            "EVENT", "row_added", table_id=1, values='{"1":"Atlas","2":"atlas.example"}'
        )
        reply = self.run_handler(
            "QUERY", "formula_preview", table_id="1", formula='JOIN({Name}, " · ", {Domain})'
        )
        self.assertEqual(
            reply,
            {
                "ok": True,
                "items": [
                    {"row_id": 1, "name": "Atlas", "result": "Atlas · atlas.example", "error": ""}
                ],
            },
        )

    def share(self, email: str = "ed@team.example") -> dict[str, Any]:
        return self.run_handler("EVENT", "access_granted", table_id=1, email=email, role="editor")

    def guest(self, email: str = "ed@team.example", permission: str = "write") -> None:
        self.env.update(
            TRICK_CALLER_ROLE="guest", TRICK_CALLER_EMAIL=email, TRICK_CALLER_PERMISSION=permission
        )

    def test_list_access_replies(self) -> None:
        self.create_table()
        self.share()
        self.guest(permission="read")
        self.assertEqual(self.run_handler("QUERY", "get_table", id=1)["table"]["role"], "viewer")
        self.env["TRICK_CALLER_ROLE"] = "owner"
        reply = self.run_handler("QUERY", "list_access")
        self.assertEqual(reply["teammates"][0]["permission"], "read")
        self.assertTrue(reply["tables"][0]["people"][0]["seen"])

    def test_access_granted_replies(self) -> None:
        self.create_table()
        self.assertEqual(self.share(" ED@Team.example "), {"ok": True, "seen": False})
        self.guest()
        self.assertEqual(self.run_handler("QUERY", "list_tables")["items"][0]["role"], "editor")
        self.env["TRICK_CALLER_ROLE"] = "owner"
        self.assertEqual(self.share(), {"ok": True, "seen": True})

    def test_access_removed_replies(self) -> None:
        self.create_table()
        self.share()
        result = self.run_handler("EVENT", "access_removed", table_id=1, email="ed@team.example")
        self.assertEqual(result, {"ok": True, "stopped": 0})
        self.guest()
        self.assertEqual(
            self.run_handler("QUERY", "get_table", id=1),
            {"ok": False, "error": "You don't have access to that table."},
        )

    def test_simultaneous_guest_claims_are_disjoint(self) -> None:
        self.create_table()
        self.share()
        self.guest()
        for i in range(4):
            self.run_handler(
                "EVENT",
                "row_added",
                table_id=1,
                values=json.dumps({"1": f"Company {i}", "2": f"clinic{i}.example"}),
            )
        col = self.run_handler(
            "EVENT",
            "column_added",
            table_id=1,
            name="Location",
            type="ai",
            settings='{"answer":"text","question":"Where?"}',
            only_run_if="",
        )["id"]
        run = self.run_handler(
            "EVENT",
            "guest_run_started",
            column_id=col,
            scope="test",
            redo=False,
            expected_cost=0,
            expected_rows=4,
            row_ids=self.review(col),
        )["run_id"]
        with ThreadPoolExecutor(3) as pool:
            batches = list(
                pool.map(
                    lambda _: self.run_handler("EVENT", "work_claimed", run_id=run, limit=2)[
                        "items"
                    ],
                    range(3),
                )
            )
        self.assertCountEqual([len(batch) for batch in batches], [2, 2, 0])
        self.assertEqual(len({item["work_id"] for batch in batches for item in batch}), 4)

    def test_run_reported_replies(self) -> None:
        # Model the host boundary with an isolated listener. No live Pana or real spend.
        posts: Queue[tuple[str, dict[str, Any]]] = Queue()

        class LocalHost(BaseHTTPRequestHandler):
            def do_POST(self) -> None:
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                posts.put((self.path, body))
                self.send_response(200)
                self.end_headers()

            def log_message(self, format: str, *args: object) -> None:
                pass

        server = HTTPServer(("127.0.0.1", 0), LocalHost)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        Thread(target=server.serve_forever, daemon=True).start()
        self.env.update(
            TRICK_ID=MANIFEST["id"], WEBHOOK_PORT=str(server.server_port), PANA_TRICK_PREVIEW="1"
        )
        self.create_table()
        self.share()
        self.share("peer@team.example")
        self.run_handler("EVENT", "treg_connected", token=MOCK)
        self.run_handler(
            "EVENT",
            "treg_limits_set",
            monthly_budget=20,
            max_per_run=1,
            max_per_check=0.005,
            max_per_lookup=0.03,
        )
        self.guest()
        run = self.run_handler(
            "EVENT",
            "guest_company_search_started",
            table_id=1,
            description="Clinics",
            max_rows=1,
            try_treg=True,
            expected_cost=0.03,
        )["run_id"]
        self.env["TRICK_CALLER_ROLE"] = "owner"
        self.assertEqual(
            self.run_handler("EVENT", "run_reported", run_id=run),
            {"ok": False, "error": "That run has not finished."},
        )
        self.guest("peer@team.example")
        self.run_handler("EVENT", "run_stopped", id=run)
        self.assertTrue(self.run_handler("EVENT", "guest_run_resumed", id=run)["ok"])
        self.run_handler("EVENT", "work_claimed", run_id=run, limit=1)
        self.run_handler("EVENT", "companies_found", run_id=run, companies="[]", done=True)
        path, payload = posts.get(timeout=10)
        self.assertEqual(path, "/tricks/com.juanelojga.leads/_api/events/run_reported")
        self.assertEqual(payload, {"run_id": run})
        self.assertEqual(self.run_handler("QUERY", "pending_work")["finished"], [])
        self.env["TRICK_CALLER_ROLE"] = "owner"
        with ThreadPoolExecutor(2) as pool:
            replies = list(
                pool.map(lambda _: self.run_handler("EVENT", "run_reported", **payload), range(2))
            )
        self.assertCountEqual(
            replies,
            [
                {"ok": True, "notify_targets": ["ed@team.example"]},
                {"ok": False, "error": "That run was already reported."},
            ],
        )
        self.guest()
        completed = self.run_handler("QUERY", "pending_work")["finished"]
        self.assertEqual((completed[0]["done"], completed[0]["real_cost"]), (1, 0.003))
        self.assertTrue(posts.empty())

    def test_guest_search_and_resume(self) -> None:
        self.create_table()
        self.share()
        self.guest()
        started = self.run_handler(
            "EVENT",
            "guest_company_search_started",
            table_id=1,
            description="Clinics",
            max_rows=2,
            try_treg=False,
            expected_cost=0,
        )
        self.assertEqual(started, {"ok": True, "run_id": 1})
        self.assertEqual(self.run_handler("EVENT", "run_stopped", id=1)["left"], 2)
        self.assertEqual(
            self.run_handler("EVENT", "guest_run_resumed", id=1), {"ok": True, "left": 2}
        )
        self.assertEqual(self.run_handler("QUERY", "pending_work")["items"][0]["run_id"], 1)
        self.env["TRICK_CALLER_ROLE"] = "owner"
        self.assertEqual(self.run_handler("QUERY", "pending_work")["items"], [])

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
