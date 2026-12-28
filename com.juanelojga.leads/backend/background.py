"""One detached worker per data folder, with its lifetime tied to an OS file lock."""

import fcntl
import sqlite3
import subprocess
import sys
from pathlib import Path

from pana_trick import Trick


def waiting(conn: sqlite3.Connection, run_id: int) -> bool:
    return bool(
        conn.execute(
            """SELECT 1 FROM work WHERE run_id=? AND step<>'pana'
        AND state='pending' LIMIT 1""",
            (run_id,),
        ).fetchone()
    )


def _take(fd: int) -> bool:
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        return False
    return True


def running(trick: Trick) -> bool:
    with (trick.data_dir / ".treg-worker").open("a") as lock:
        return not _take(lock.fileno())


def start(trick: Trick, run_id: int) -> None:
    # The child inherits the locked file description, never a handler's payload or its pipes.
    env = {
        k: v
        for k, v in trick.env.items()
        if k in {"PATH", "TRICK_ID", "TRICK_APP_SUPPORT", "WEBHOOK_PORT", "PANA_TRICK_PREVIEW"}
    }
    try:
        with (trick.data_dir / ".treg-worker").open("a") as lock:
            fd = lock.fileno()
            # Status probes borrow this lock under a database transaction. Serialize only
            # acquisition with them, or a probe could make the sole producer skip a launch.
            with trick.db() as conn:
                acquired = _take(fd)
                if acquired:
                    # A previous child could have died. Unrelated work needs its own Resume.
                    conn.execute("UPDATE runs SET dispatched=0 WHERE dispatched=1")
                conn.execute("UPDATE runs SET dispatched=1 WHERE id=?", (run_id,))
            if acquired:
                subprocess.Popen(  # noqa: S603 - fixed interpreter and local entrypoint
                    [sys.executable, str(Path(__file__).with_name("worker.py")), str(fd)],
                    env=env,
                    start_new_session=True,
                    pass_fds=(fd,),
                    stdin=subprocess.DEVNULL,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
    except OSError:
        # The durable queue remains available for Resume, which can observe the missing lock.
        return
