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
            **os.environ,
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

    def test_overview_counts(self) -> None:
        self.assertEqual(self.run_handler("QUERY", "overview"), {"ok": True, "count": 0})
        self.run_handler("EVENT", "company_added", name="Atlas", domain="atlas.example")
        self.assertEqual(self.run_handler("QUERY", "overview")["count"], 1)

    def test_uninstall_removes_the_data(self) -> None:
        self.run_handler("EVENT", "company_added", name="Atlas", domain="atlas.example")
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

    def test_company_lifecycle(self) -> None:
        added = self.run_handler("EVENT", "company_added", name="Atlas", domain="atlas.example")
        self.assertEqual(added, {"ok": True, "id": 1})
        self.assertEqual(
            self.run_handler("QUERY", "list_companies"),
            {"ok": True, "items": [{"id": 1, "name": "Atlas", "domain": "atlas.example"}]},
        )
        self.assertEqual(self.run_handler("EVENT", "company_removed", id=1), {"ok": True})
        self.assertEqual(self.run_handler("QUERY", "list_companies"), {"ok": True, "items": []})

    def test_list_companies_replies(self) -> None:
        self.run_handler("EVENT", "company_added", name="Atlas", domain="atlas.example")
        reply = self.run_handler("QUERY", "list_companies", search="WWW.Atlas.Example.", before=0)
        self.assertEqual(
            reply, {"ok": True, "items": [{"id": 1, "name": "Atlas", "domain": "atlas.example"}]}
        )
        self.assertEqual(
            self.run_handler("QUERY", "list_companies", search="other", before=0),
            {"ok": True, "items": []},
        )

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
