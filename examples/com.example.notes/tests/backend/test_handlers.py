"""Integration tests: run handlers exactly as the server does (bash, env vars, cwd,
30 s limit, one JSON document on stdout), plus the manifest checks the validator
and the server make."""

import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = json.loads((ROOT / "manifest.json").read_text())
TYPES = {"string", "integer", "number", "boolean"}


def call(kind: str, name: str, data: dict[str, object], app_support: str) -> dict[str, Any]:
    spec = MANIFEST["events" if kind == "event" else "queries"][name]
    env = {**os.environ, "TRICK_ID": MANIFEST["id"], "TRICK_APP_SUPPORT": app_support}
    if kind == "event":
        env["TRICK_EVENT"] = name
        env.update({f"TRICK_PAYLOAD_{k.upper()}": json.dumps(v) for k, v in data.items()})
    else:
        env["TRICK_QUERY"] = name
        env.update({f"TRICK_PARAM_{k.upper()}": str(v) for k, v in data.items()})
    p = subprocess.run(
        ["bash", spec["handler"]],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
        timeout=30,
        check=False,  # the exit code is asserted below, with stderr
    )
    assert p.returncode == 0, f"{name} exited {p.returncode}: {p.stderr}"
    reply: dict[str, Any] = json.loads(p.stdout)  # the server's "invalid JSON" check
    return reply


def install_name(root: Path) -> str:
    """The name of this install's data folder: the trick id, or <id>.beta for a Preview."""
    trick_id: str = MANIFEST["id"]
    return f"{trick_id}.beta" if root.name == f"{trick_id}.beta" else trick_id


class HandlersTest(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)
        # Named after the install, or install.sh and uninstall.sh ignore it.
        self.data = str(self.tmp / "data" / install_name(ROOT))
        # A temporary HOME: the scripts fall back to $HOME/app_support, never the real one here.
        self.env = {
            **os.environ,
            "HOME": str(self.tmp / "home"),
            "TRICK_APP_SUPPORT": self.data,
        }
        for _ in range(2):  # install.sh must be idempotent
            self.run_script(ROOT / "install.sh")

    def run_script(self, script: Path, **env: str) -> None:
        subprocess.run(["bash", script], cwd=ROOT, env={**self.env, **env}, check=True, timeout=30)

    def test_round_trip(self) -> None:
        self.assertTrue(call("event", "note_added", {"text": "Milk"}, self.data)["ok"])
        items = call("query", "list_notes", {}, self.data)["items"]
        self.assertEqual([n["text"] for n in items], ["Milk"])

    def test_bad_input_still_exits_zero(self) -> None:
        self.assertFalse(call("event", "note_added", {"text": ""}, self.data)["ok"])

    def test_uninstall_removes_the_data(self) -> None:
        self.assertTrue(Path(self.data).is_dir())
        self.run_script(ROOT / "uninstall.sh")
        self.assertFalse(Path(self.data).exists())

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


class ManifestTest(unittest.TestCase):
    def test_required_fields_and_folder_name(self) -> None:
        for key in ("id", "name", "version"):
            self.assertIn(key, MANIFEST)
        self.assertEqual(MANIFEST["id"], ROOT.name.removesuffix(".beta"))

    def test_scripts_exist_and_are_executable(self) -> None:
        scripts = [
            s["handler"] for k in ("events", "queries") for s in MANIFEST.get(k, {}).values()
        ]
        for path in [*scripts, "install.sh", "uninstall.sh"]:
            self.assertTrue(os.access(ROOT / path, os.X_OK), f"{path} missing or not executable")

    def test_schema_types(self) -> None:
        for name, ev in MANIFEST.get("events", {}).items():
            for field, t in ev.get("schema", {}).items():
                self.assertIn(t, TYPES, f"{name}.{field}")
        for name, q in MANIFEST.get("queries", {}).items():
            for field, t in q.get("params", {}).items():
                self.assertEqual(t, "string", f"query param {name}.{field} arrives as a string")


if __name__ == "__main__":
    unittest.main()
