# Building a trick backend

The [getting-started guide](getting-started.md) covers a trick's GUI. This page covers its **backend**: the handlers that store data and do work, which both the GUI and the agent (Pana) call.

**Sources.** The trick platform docs (`tricks.md`, the Trick Builder guide) are private. Everything below comes from Pana's own reading of those docs, of the server code that runs handlers and of the trick validator (asked on staging, Dec 5 2026), plus a read-only command run on the staging host the same day. Each claim carries a tag:

| Tag | Meaning |
| --- | --- |
| **DOC** | Written in the Trick Builder guide |
| **CODE** | Read in the server code that runs tricks or in the validator |
| **HOST** | Observed on staging on Dec 5 2026 unless another date is given. Other Pana instances may differ. |
| **TEST** | Exercised locally with the shipped entry point and a simulated host. |
| **INF** | Inferred from code or from real installed tricks; not confirmed |

The [open questions](#open-questions) and the [Pana Leads check](#pana-leads-background-work-and-credentials) distinguish local tests from outstanding checks on a real host.

## How it fits together

```
 GUI (iframe)                          Pana (agent, from chat)
 trick.query('list_notes', {...})      reads SKILL.md, calls the same endpoints
 trick.sendEvent('note_added', {...})
        │                                     │
        ▼                                     ▼
 GET  /tricks/<id>/_api/queries/<name>?k=v    POST /tricks/<id>/_api/events/<name>  (JSON body)
        │
        ▼
 Pana server: validates params/payload against manifest.json,
 sets TRICK_* env vars, runs `bash <handler>` in the trick folder (30 s max)
        │
        ▼
 handler prints JSON on stdout, exits 0  ──►  returned verbatim as HTTP 200
```

- A **query** reads. Params come from the URL. [CODE]
- An **event** changes something. Its payload is a JSON body, checked against the event's schema. After a successful event, open GUIs are told to query again. [CODE]
- The GUI and chat use the same path, so they never disagree. The starter GUI makes every change through an event for this reason.

## 1. Manifest fields

`id` (equal to the folder name), `name` and `version` are required [CODE]. A backend adds:

| Field | Shape | Notes |
| --- | --- | --- |
| `events.<name>` | `{ "schema": { "<field>": "<type>" }, "handler": "<relative path>", "notify": "<who>" }` | Every schema key is required; extra keys are ignored. `notify` picks which Panas wake: see [Who an event wakes](#who-an-event-wakes). [CODE] |
| `queries.<name>` | `{ "params": { ... }, "handler": "<relative path>", "returns": "object" \| "array" }` | `returns` is descriptive only, not enforced. [CODE] |
| `app_support_dir` | string | Name of the data folder. Defaults to the trick id. [CODE] |
| `links` | `{ "<param>": "what it is, from <query>" }` | Deep-link params the GUI reads. The validator fails if the GUI reads one not declared here. [DOC + CODE] |

**Types:** `string`, `integer`, `number`, `boolean`. A boolean is not an integer. Unknown types are skipped without an error, so a typo silently turns validation off for that field. [CODE]

**Query params are always strings** because they come from the URL, so a param declared `integer` fails. Declare query params as `string` (or use `{}`) and convert in the handler. [INF from CODE]

```json
{
  "id": "com.example.notes",
  "name": "Notes",
  "version": "0.1.0",
  "icon": "hugeicons:note",
  "app_support_dir": "com.example.notes",
  "events": {
    "note_added":   { "schema": { "text": "string" }, "handler": "scripts/on_note_added.sh" },
    "note_removed": { "schema": { "id": "integer" },  "handler": "scripts/on_note_removed.sh" }
  },
  "queries": {
    "list_notes": { "params": {}, "handler": "scripts/query_list_notes.sh", "returns": "array" },
    "get_note":   { "params": { "id": "string" }, "handler": "scripts/query_get_note.sh", "returns": "object" }
  }
}
```

## 2. Handlers: the contract

| | |
| --- | --- |
| **Invocation** | `bash <handler>`. Always bash. [CODE] |
| **Working directory** | The trick folder. [CODE] |
| **Input** | No stdin, no arguments. Everything arrives as environment variables. [CODE] |
| **Event payload** | `TRICK_PAYLOAD_<KEY>` (key uppercased), **JSON-encoded**: a string keeps its quotes (`"hello"`), so parse it. [CODE] |
| **Query params** | `TRICK_PARAM_<KEY>`, raw strings. Declare them `string` in the schema: an `integer` param likely fails validation ([testing](testing.md#4-test-handlers-through-the-server)). [CODE + INF] |
| **Other env** | `TRICK_ID`, `TRICK_EVENT` or `TRICK_QUERY`, `TRICK_APP_SUPPORT` (data folder), `TRICK_CALLER_ROLE` (`owner` or `guest`). The full server environment is inherited too. [CODE] |
| **Guests of a shared trick** | Also `TRICK_CALLER_ID`, `TRICK_CALLER_EMAIL` and `TRICK_CALLER_PERMISSION` (`write` or `read`), set by the server from a signed token, so the guest cannot fake them. None of the three is set for the owner. Agent and GUI calls look the same: see [Pana or the screen](#pana-or-the-screen). [CODE] |
| **Output** | Valid JSON on stdout and exit 0, returned verbatim with HTTP 200. Non-zero exit or invalid JSON gives HTTP 500 with a generic error; stderr goes to the server log only. [CODE] |
| **Timeout** | 30 s, then the handler is killed and the caller gets 504. [CODE] |
| **Size** | About 128 KB per payload field (Linux caps each environment variable; checked locally by Pana) and about 2 MiB for the whole environment (not tested). Larger payloads get a 413, "payload too large". Send big imports in chunks across several events. [CODE] |
| **Permissions** | Every handler, `install.sh` and `uninstall.sh` must exist and be executable. [CODE] |

Return `{"ok": true, ...}` / `{"ok": false, "error": "..."}`: the starter GUI checks `r.ok` and shows `r.error`.

## 3. Languages: what you can use

### What is on the host

| | |
| --- | --- |
| **OS / CPU** | Ubuntu 24.04.4 LTS, `x86_64`, glibc 2.39, 2 cores, about 3.8 GB RAM [HOST] |
| **Installed** | `python3` 3.12.3 (its `sqlite3` module links SQLite 3.45.1), `node` (version not checked), `jq`, the `sqlite3` CLI [HOST] |
| **Missing** | `pip3`, `uv`, `cargo`, `rustc`, `go`, `bun`, `deno`, `wasmtime` [HOST] |

### Choosing a language

Because the server runs `bash <handler>`, **the handler file itself must be a bash script**. A Python file, a Node file or a compiled binary set directly as `handler` fails. Any language works behind a one-line bash wrapper that `exec`s it. [CODE + INF]

```bash
#!/bin/bash
DIR="$(cd "$(dirname "$0")" && pwd)"
exec "$DIR/../bin/notes" "$TRICK_EVENT$TRICK_QUERY"   # or: exec python3 "$DIR/app.py"
```

| Language | Works? | How | What to check |
| --- | --- | --- | --- |
| **Bash** | Yes [CODE] | The handler is the script. | `jq` and the `sqlite3` CLI are installed [HOST]. Fine for glue; building SQL strings from input in bash invites injection, so avoid it for real logic. |
| **Python 3** | Yes, the common choice [INF: real tricks such as meeting-todos and claude-login do this] | Wrapper `exec python3 app.py`, or a heredoc as in the example below. `sqlite3` and `json` are in the standard library. | Python 3.12 with SQLite 3.45 [HOST]. Standard library only: there is no `pip3` or `uv` on the host [HOST], so third-party packages are impractical. |
| **Node.js** | Yes [HOST: `node` is installed] | Wrapper `exec node app.mjs`. | Version not checked: built-in `node:sqlite` needs Node 22.5+. No npm packages unless you vendor them. |
| **Rust** | Yes, as a binary behind the wrapper [INF] | Commit a prebuilt binary: `cargo` is not on the host, so it cannot build in `install.sh` [HOST]. | No real trick does this yet. Build `x86_64-unknown-linux-musl` (static) so it does not depend on the host's glibc. |
| **Go, C, Zig, other compiled** | Same as Rust [INF] | Static `x86_64` binary behind the wrapper. | No `go` on the host either [HOST]: build on your machine (`CGO_ENABLED=0 GOOS=linux GOARCH=amd64`). |
| **WASM** | Only through a CLI runtime [INF] | Wrapper `exec wasmtime run app.wasm`. | `wasmtime` is not installed [HOST]; there is no built-in WASM runtime. Not practical. |

**No web framework.** Each call is a fresh process that reads env vars, prints JSON and exits, so FastAPI, Flask, Express, Axum and the like do not apply: Pana's server already does the routing, input validation and HTTP. What you choose is a language and how to organize handlers.

**Recommendation:** Python, standard library only, behind one dispatcher (next section). It is what working tricks use, needs nothing installed, and Python's start-up (tens of milliseconds) is fine for a handler. Use Node if you want one language with the GUI and the host's Node is 22.5+. Use Go or Rust only when a handler is CPU-heavy or close to the 30 s limit, and accept committing a prebuilt binary.

### The dispatcher pattern (recommended)

Point every event and query in `manifest.json` at the same wrapper, and route by name in one Python file built on **`backend/pana_trick.py`**, the small handler library every Python trick in this repo ships:

```bash
#!/bin/bash
# scripts/run.sh: the handler of every event and query
DIR="$(cd "$(dirname "$0")" && pwd)"
exec python3 "$DIR/../backend/app.py" "${TRICK_EVENT:-$TRICK_QUERY}"
```

```python
# backend/app.py
from pana_trick import Fail, Result, Trick

# The database schema, one step per entry. Only ever append: never edit a step that shipped.
MIGRATIONS = [
    # IF NOT EXISTS: installs from before migrations already have this table, at version 0.
    "CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, text TEXT NOT NULL)",
]

trick = Trick(MIGRATIONS)


@trick.handler("note_added")
def note_added() -> Result:
    text = trick.payload("text").strip()  # decoded from JSON, must be a string
    if not text:
        raise Fail("A note needs some text.")  # {"ok": false, "error": ...}
    with trick.db() as conn:  # migrated, one transaction, always closed
        note_id = conn.execute("INSERT INTO notes(text) VALUES (?)", (text,)).lastrowid
    return {"id": note_id}  # {"ok": true, "id": ...}


@trick.handler("list_notes")
def list_notes() -> Result:
    with trick.db() as conn:
        rows = conn.execute("SELECT id, text FROM notes ORDER BY id").fetchall()
    return {"items": [dict(r) for r in rows]}


if __name__ == "__main__":
    trick.run()
```

```bash
#!/bin/bash
# install.sh: the data folder and the schema, from MIGRATIONS. Safe to run again.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
# Backstage's own TRICK_APP_SUPPORT is inherited here: trust it only if it is this install's (§4).
NAME="com.example.notes"
if [ "$(basename "$DIR")" = "$NAME.beta" ]; then NAME="$NAME.beta"; fi
if [ "$(basename "${TRICK_APP_SUPPORT:-}")" != "$NAME" ]; then
  TRICK_APP_SUPPORT="$HOME/app_support/$NAME"
fi
export TRICK_APP_SUPPORT
python3 "$DIR/backend/app.py" --migrate
```

```json
"events":  { "note_added": { "schema": { "text": "string" }, "handler": "scripts/run.sh" } },
"queries": { "list_notes": { "params": {}, "handler": "scripts/run.sh", "returns": "array" } }
```

**What `pana_trick` does.** It is one standard-library file, about 250 lines, fully typed. Its source is [`templates/svelte-trick/backend/pana_trick.py`](../templates/svelte-trick/backend/pana_trick.py).

| API | What it does |
| --- | --- |
| `Trick(migrations)` | One trick's handlers, input and database. `migrations` are SQL scripts applied once each, in order, tracked by `PRAGMA user_version`, all in one transaction (a failing step changes nothing). |
| `@trick.handler(name)` | Registers the handler of an event or query. It returns a dict, sent as `{"ok": true, **result}`, or `None` for `{"ok": true}`. |
| `raise Fail(message)` | A business error the person sees: `{"ok": false, "error": message}`. |
| `trick.payload(key, kind=str, *, default=...)` | An event field (`TRICK_PAYLOAD_<KEY>`), JSON-decoded and checked: `str`, `int`, `float`, `bool`, `list`, `dict` (`True` is never an `int`). Missing or wrong becomes a `Fail` with a readable message. |
| `trick.param(key, kind=str, *, default=...)` | A query param (`TRICK_PARAM_<KEY>`, always a raw string) converted to `str`, `int`, `float` or `bool` (`1/true/yes/on`, `0/false/no/off`). |
| `trick.db()` | A connection to `$TRICK_APP_SUPPORT/data.db` with migrations applied: commits when the block ends, rolls back if it raises, always closes. Rows are `sqlite3.Row`, foreign keys are on. |
| `trick.data_dir`, `trick.env`, `trick.log(msg)` | The data folder (created if needed), the handler's environment, and a line in the server log (stderr). |
| `trick.run()` | The entry point. Prints exactly one JSON document and exits 0, whatever happens: an unknown handler or an exception becomes `{"ok": false}`, with the traceback in the log and "Something went wrong. Try again." for the person. `app.py --migrate` applies migrations, for `install.sh`. |
| `trick.call(name, app_support=..., payload=..., params=...)` | For tests: runs a handler in-process as Pana would (payload JSON-encoded, params as strings) and returns the parsed reply ([testing §10](testing.md#10-backend-unit-tests)). |

Why this shape:

- **One entry point.** Adding a handler is a decorated function plus a manifest line; no new script or `chmod`.
- **Errors stay readable.** Every failure returns `{"ok": false, "error": ...}` with exit 0, so the GUI can show it; details go to the server log.
- **Safe by default.** Payloads are decoded and type-checked, SQL uses `?` placeholders, connections never leak, and the schema lives in one place.
- **Testable without Pana:** `TRICK_APP_SUPPORT=/tmp/t TRICK_PAYLOAD_TEXT='"hi"' python3 backend/app.py note_added`.

**Why a copied file and not a package.** The host has no `pip3` or `uv` ([What is on the host](#what-is-on-the-host)), and nothing installs dependencies with a trick. So each trick carries its own copy of `backend/pana_trick.py`, with its tests in `tests/backend/test_pana_trick.py`. `npm run new-trick` copies both from the template. Never edit a copy: change the template's, then run `npm run trick:sync-py` to update every trick in this repo. `npm run check` (and CI) fails when a copy has drifted. A trick outside this repo updates by copying the two files over.

When `app.py` grows, create the `Trick` in its own module (say `backend/trick_app.py`), import it from `app.py` and from each handler module, and have `app.py` import the handler modules before `trick.run()`; the manifest does not change. Never import `trick` from `app` itself: Pana runs `app.py` as `__main__`, so `from app import trick` loads a second copy with its own `Trick`, and the handlers registered on it are unknown to the one that runs.

A trick that already shipped with a schema made by `install.sh` has `user_version` 0, so write its first migration with `IF NOT EXISTS`, as above.

### Reply size and paging

Pana checked the server code on 24 December 2026. The event and query runner reads all of stdout into memory and parses one JSON document. Neither the runner nor the trick route has a response byte cap. The field and request limits above apply to input. The 30-second deadline and available memory still apply. On 29 December 2026 staging Pana found no explicit response byte limit or abort timer in the v3 SDK query path. The hosted proxy remains unverified. See the [500-row runner and local browser checks](clay-replacement/approval-export.md#platform-checks).

Pana Leads keeps 100 rows per page. A page could carry 25 million value characters before JSON escaping, so fetch only the requested page. A claim may return 5,000 known domains. Long replies to the agent can arrive in a file.

### Add a query or event

With the Svelte template, run `npm run trick:add -- <folder> event|query <name> --field key:type`. For events, add `--notify who` to choose [who wakes](#who-an-event-wakes). It writes the manifest entry, a `@trick.handler` stub that reads each field with `trick.payload()` or `trick.param()`, a typed method in `ui/src/lib/api.ts`, a mock handler, a `SKILL.md` line and an integration test. Fill in each `TODO(trick:add)`; `npm run trick:check -- <folder>` fails while any file names a handler the manifest lacks, or the other way round. The whole flow: [Build a trick](build-a-trick.md#3-add-each-handler).

### Rust sketch

One binary serves every event and query; the wrapper passes the name.

```rust
// src/main.rs  (deps: serde_json, rusqlite with the "bundled" feature)
use std::env;
use serde_json::{json, Value};

fn main() {
    let name = env::args().nth(1).unwrap_or_default();
    let dir = env::var("TRICK_APP_SUPPORT").expect("TRICK_APP_SUPPORT");
    let db = rusqlite::Connection::open(format!("{dir}/n.db")).unwrap();

    let out = match name.as_str() {
        "note_added" => {
            // Event payload values are JSON-encoded, so parse them.
            let text: String = serde_json::from_str(&env::var("TRICK_PAYLOAD_TEXT").unwrap()).unwrap();
            db.execute("INSERT INTO n(text) VALUES (?1)", [&text]).unwrap();
            json!({ "ok": true })
        }
        "list_notes" => {
            let mut stmt = db.prepare("SELECT id, text FROM n").unwrap();
            let notes: Vec<Value> = stmt
                .query_map([], |r| Ok(json!({ "id": r.get::<_, i64>(0)?, "text": r.get::<_, String>(1)? })))
                .unwrap().filter_map(Result::ok).collect();
            json!({ "ok": true, "items": notes })
        }
        other => json!({ "ok": false, "error": format!("unknown {other}") }),
    };
    println!("{out}");
}
```

```bash
#!/bin/bash
# scripts/run.sh: set as the handler of every event and query
DIR="$(cd "$(dirname "$0")" && pwd)"
exec "$DIR/../bin/notes" "${TRICK_EVENT:-$TRICK_QUERY}"
```

Build the static binary on your laptop (`cargo build --release --target x86_64-unknown-linux-musl`), commit it as `bin/notes` with the executable bit, and let `install.sh` create the table. Real errors should still print `{"ok": false, ...}` and exit 0 rather than panic, so the GUI can show a retry.

## 4. Data, install and uninstall

- State lives in `$TRICK_APP_SUPPORT`; SQLite is the norm. [DOC + CODE]
- Use the platform's media helpers rather than writing to media storage directly. [DOC]
- `install.sh` must be **idempotent**: create the data folder, the schema, set script permissions. Backstage reruns it on every update, and updates keep the data. [DOC + CODE]
- `uninstall.sh` removes the data folder. The installer removes only the trick folder, so data you do not delete here stays on the host. `uninstall.sh` runs only on an explicit uninstall: Backstage updates back up the trick and its data, replace the folder and run only the new `install.sh`, so data survives updates. [CODE, confirmed by Pana Dec 2026]
- **Never trust an inherited `TRICK_APP_SUPPORT` in `install.sh` or `uninstall.sh`.** Backstage runs them with its own environment, so the variable can name Backstage's data folder: `install.sh` would create the database there and `uninstall.sh` would delete Backstage's install records and backups. Use the value only when its folder name is this install's (the trick id, or `<id>.beta` when the trick folder is `<id>.beta`), else `$HOME/app_support/<that name>`. Handlers are not affected: the server sets the variable for them. [Reported by Pana Dec 2026, not reproduced on a host]
- A compile step in `install.sh` is possible but no real trick does one. [INF]

## 5. How the GUI and the agent call it

- `trick.query('get_note', { id: '3' })` → `GET /tricks/<id>/_api/queries/get_note?id=3` [CODE routes; SDK mapping INF]
- `trick.sendEvent('note_added', { text })` → `POST /tricks/<id>/_api/events/note_added` with a JSON body [CODE routes; SDK mapping INF]
- **The agent** calls the same endpoints from chat, guided by `SKILL.md`. Document every event and query there (name, fields, what it does, when to use it): that is how Pana knows the trick exists and how to use it. [DOC]
- **Waking the owner.** From a handler, POST `{"msg":"...","spawn_session":true}` to `http://localhost:<port>/tricks/<TRICK_ID>/_api/notify`. Read `WEBHOOK_PORT` from the environment, defaulting to `8443`. No headers or token are required locally. Use `Content-Type: application/json`. The message is required, up to 500 characters. Expect 204 on success and 429 for a repeat within one second. Setting `spawn_session` to false only logs the message. [CODE, checked by Pana on 24 December 2026]
- **Delivery.** The full message queues behind the current chat turn or starts or resumes a session. A restart can lose the in-memory queue. Save work before posting. The session has 15 minutes from its start, including time already spent in chat. Silence can end it sooner (five minutes during the first turn, two after that). Pana found no fixed turn count or supported per-run usage query in the server. Work needs its own recovery path. [CODE, same check]
- **Shared tricks:** guests' calls (GUI or their Pana) run in the host's folder, against the host's data, with the `TRICK_CALLER_*` values above. Enforce per-guest limits yourself from `TRICK_CALLER_EMAIL` or `TRICK_CALLER_ID`. A revoked share fails with 410 on the next call. [CODE]

### Who an event wakes

Pana read this in the server code and the live SDK on Dec 24 2026. It fired no events to test it.

| `notify` | Wakes |
| --- | --- |
| `self` | The Pana of the person who tapped. If their Pana fired the event, nobody wakes. The default behaves like `self`, at most once a minute per person and event. [CODE] |
| `owner`, `others`, `self_and_owner` | As named. [CODE] |
| `targets` | The emails the handler returns in a top-level `notify_targets` list, which the server strips from the reply. Whoever fired the event is always skipped. An empty or missing list wakes nobody. [CODE] |
| `none` | Nobody. [CODE] |

- **Without an accepted guest, events wake nobody**, `self` included. To wake the owner, call `/_api/notify`. [CODE]
- A guest's `self` event wakes the guest's Pana, not the host's, at most 6 times a minute per share. [CODE; the central service between them was not read]
- A `targets` wake reaches a guest's Pana at most once a minute per share and sender. Extra wakes are dropped, so always show the status in the GUI too. [CODE]
- A woken Pana gets the event name, never the payload. Store the request and offer a query for it. [CODE]
- `/_api/notify` called on the host wakes only the owner's Pana and needs no token. [CODE]
- To wake one guest from a background process, fire one of the trick's own events locally with `targets`. No installed trick does this yet, so test it first. [INF from CODE]

### Pana or the screen

Pana read this in the server code, the live SDK and shipped tricks on Dec 24 2026. It fired no events to test it.

- **A handler cannot tell Pana's call from a tap in the GUI.** The SDK sends an `X-Trick-Interface: gui` header, and the server assumes the agent without it. The server uses the header for usage stats and to decide who to wake, and never passes it to the handler. Any caller can set it, so it would prove nothing anyway. [CODE]
- **The manifest cannot reserve an event for a person.** An event call uses only `handler`, `schema` and `notify`. Any other field is ignored. [CODE]
- **Owner calls:** the GUI sends the owner's session token and the agent calls locally with none. Both arrive as `TRICK_CALLER_ROLE=owner`, with no ID, email or permission. [CODE]
- **Guest calls:** the GUI and the guest's Pana both use a guest token for the same share, so their `TRICK_CALLER_*` values should match. [CODE on the host and guest side; the central service that issues the token was not read]
- **A `read` guest cannot fire events.** The event gets a 403 before the handler runs, and queries still work. The server checks the current share on every call. Every share a Pana creates today is `write`. [CODE; no real read-only share was tried]
- **To keep an action for a person, use a convention. It is not a lock.**
  - Tell Pana in `SKILL.md` never to fire the event. The browser access trick does this for three events. [CODE]
  - Or use two steps, as Routines does: the first call changes nothing and returns `needs_confirmation`, Pana asks in chat, then sends the event again with a `confirmed` field. The handler cannot check that the person said yes. [CODE; the flow was not run]
  - Either way, record who did it and when, and offer an undo.

### Work longer than 30 seconds

- A process a handler starts keeps running after the reply if it is detached and its output is redirected. Otherwise the call can hang until the 30 s limit. [CODE]
- A server restart stops it, detached or not. Save progress as it goes, and resume or mark stale jobs. [CODE; not tested]
- There is no documented way for a trick to list the people it is shared with. Record `TRICK_CALLER_EMAIL` when a guest first calls; it is empty for the owner. [CODE]

#### Pana Leads background work and credentials

For [#63](https://github.com/juanelojga/pana-clay-replacement/issues/63), staging Pana checked server and Backstage code on 28 December 2026. Two checks on 29 December covered different parts of the installed workflow.

- **Process lifetime** [CODE]. Use `subprocess.Popen` with `start_new_session=True` and all three of `stdin`, `stdout` and `stderr` set to `subprocess.DEVNULL`. The handler must still reply with one JSON document and exit successfully within 30 seconds. The child can continue after that deadline. A restart can stop it. Leads saves the pending step and the call identity before each request. Resume can recover from a lost worker.
- **Posting from the child** [CODE]. Pass `TRICK_ID` and `WEBHOOK_PORT` to the child. It can use the same local [owner notification](#5-how-the-gui-and-the-agent-call-it) endpoint as the handler. No session credential is needed. Post once after committing the last result. Delivery to chat can fail independently. An event with `notify: self` cannot suppress its wake for one reply. In [Pana Leads](clay-replacement/step-4.md#guest-delivery), only ordinary guest starts and resumes declare `self`. Owner and full-access write calls use `none` with an explicit owner notification when research is ready. Mixing the two paths on the same event can wake an owner twice. Guest delivery still needs a real host check.
- **Timed worker** [HOST, TEST]. Staging Pana ran the [isolated test](../com.juanelojga.leads/tests/backend/test_handlers.py) in the installed Development 0.1.12 directory (`c9226bb`). The test passed in 34.7 seconds. Two handler subprocesses each submitted eight synthetic checks and returned while work was pending. A row still showed Checking. More than 30 seconds after both submissions, the test listener received one POST to `/tricks/com.juanelojga.leads/_api/notify` and replied 204. The final read showed all 16 checks saved. The listener queue was empty at that point. The test used a temporary home and data folder, simulated treg and a loopback listener. It left no worker running and needed no new trick.
- **Delivery to chat** [HOST]. During the [live Development check](https://github.com/juanelojga/pana-clay-replacement/issues/85#issuecomment-8194054584), runs #26 and #27 each produced one completion message with counts, cost and a link. These calls were short. The timed test invoked subprocesses directly, so the live gateway's timeout and a server restart remain untested.

To repeat the isolated check from `com.juanelojga.leads/`, allow at least 90 seconds for the test runner. Each handler still has its own 30-second timeout.

```sh
LEADS_LONG_PROBE=1 PYTHONPATH=backend:tests/backend python3 -m unittest \
  test_handlers.Handlers.test_detached_worker_drains_two_batches_and_posts_only_one_summary
```

## 6. Secrets, scheduling, network, sandbox

| Topic | What is true |
| --- | --- |
| **Secrets** | No manifest field. Pasted in a password field of the GUI (rule in `docs/design.md`), verified on save, stored in a `0700` data folder with files at mode `600`, never returned or logged (claude-login does this). In chat only through Pana's `save-secret` masking. Reading Claude credentials or calling OAuth token endpoints is rejected by the validator. [DOC + CODE + INF] |
| **Scheduled work** | No manifest field. Product rule: scheduled work runs as a routine in Pana's Routines so the user can pause it; routines call your queries and events with the user offline. Backstage itself adds a tagged crontab line in its `install.sh`. [DOC + INF] |
| **Network** | Not restricted. [INF] |
| **Sandbox** | None. Handlers run as the instance user with the full environment. The only limits are the timeout, the payload size, no shell exposure to callers, and the validator. Treat handler code as fully trusted, and treat payloads and params as untrusted input (always use parameterized SQL). [CODE + DOC] |

### What happens to an owner token

Staging Pana checked the Backstage code and installed trick conventions for [#63](https://github.com/juanelojga/pana-clay-replacement/issues/63) on 28 December 2026 [CODE]. Leads uses `$TRICK_APP_SUPPORT/treg.token` at `0600` under a `0700` directory. Verify before replacing it. Keep it out of SQLite, responses, logs, chat and the child environment. These permissions protect against other operating-system users. Code running as the instance user can read the file.

| Action | Live data and backups |
| --- | --- |
| Update | Backstage backs up code and data, keeps live data and runs the new install script. Reinstallation preserves the token. |
| Revert | Backstage replaces data from the selected snapshot when present. This can restore an older token. A snapshot without data leaves the current data in place. There is no new backup immediately before Revert. |
| Disconnect | Leads deletes its live token and keeps limits and history. Old backups can still contain the token. |
| Uninstall | Backstage backs up the trick and its data. Leads deletes its live data directory. Earlier archives remain. |

**Backstage archives the file without encrypting it.** There is no supported per-file secret exclusion. The Backstage directory is private to the instance user. Backup retention is up to ten snapshots per trick, subject to an overall 200 MB limit with oldest backups evicted first. Use a revocable team credential only if the owner accepts that backup policy. Revoke obsolete tokens in treg, especially after a revert or uninstall. File modes, replacement, failed replacement, updates and deletion were tested locally. Backstage archive behavior was checked in code only.

## 7. Minimal example: `com.example.notes` (Python)

This shows the raw contract with one script per handler and no library, which is useful to see what the server really runs. The [`com.example.notes`](../examples/com.example.notes/) folder in this repo is the same trick written the recommended way, with [the dispatcher and `pana_trick`](#the-dispatcher-pattern-recommended).

```
com.example.notes/
  manifest.json          (the one in section 1, without note_removed/get_note)
  SKILL.md
  install.sh
  uninstall.sh
  scripts/
    on_note_added.sh
    query_list_notes.sh
  gui/ ...
```

`install.sh`

```bash
#!/bin/bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
# Backstage's own TRICK_APP_SUPPORT is inherited here: trust it only if it is this install's (§4).
NAME="com.example.notes"
if [ "$(basename "$DIR")" = "$NAME.beta" ]; then NAME="$NAME.beta"; fi
if [ "$(basename "${TRICK_APP_SUPPORT:-}")" != "$NAME" ]; then
  TRICK_APP_SUPPORT="$HOME/app_support/$NAME"
fi
mkdir -p "$TRICK_APP_SUPPORT"
chmod +x scripts/*.sh
python3 -c "import sqlite3,sys; sqlite3.connect(sys.argv[1]).execute('CREATE TABLE IF NOT EXISTS n(id INTEGER PRIMARY KEY, text TEXT)')" "$TRICK_APP_SUPPORT/n.db"
```

`uninstall.sh`

```bash
#!/bin/bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
# Backstage's own TRICK_APP_SUPPORT is inherited here: trust it only if it is this install's (§4).
NAME="com.example.notes"
if [ "$(basename "$DIR")" = "$NAME.beta" ]; then NAME="$NAME.beta"; fi
if [ "$(basename "${TRICK_APP_SUPPORT:-}")" != "$NAME" ]; then
  TRICK_APP_SUPPORT="$HOME/app_support/$NAME"
fi
rm -rf "$TRICK_APP_SUPPORT"
```

`scripts/on_note_added.sh`

```bash
#!/bin/bash
exec python3 - <<'PY'
import os, json, sqlite3
text = json.loads(os.environ["TRICK_PAYLOAD_TEXT"])   # JSON-encoded
db = sqlite3.connect(os.environ["TRICK_APP_SUPPORT"] + "/n.db")
db.execute("INSERT INTO n(text) VALUES (?)", (text,)); db.commit()
print(json.dumps({"ok": True}))
PY
```

`scripts/query_list_notes.sh`

```bash
#!/bin/bash
exec python3 - <<'PY'
import os, json, sqlite3
db = sqlite3.connect(os.environ["TRICK_APP_SUPPORT"] + "/n.db")
print(json.dumps({"ok": True, "items": [{"id": i, "text": t} for i, t in db.execute("SELECT id, text FROM n")]}))
PY
```

`SKILL.md`

```markdown
---
name: notes
description: Stores short notes the user asks Pana to keep.
---

# Notes

- Event `note_added` `{ text: string }`: save a note. Use when the user says "note that…" or "remember…".
- Query `list_notes`: every note as `{ id, text }`. Use before answering "what are my notes?".
```

GUI: `trick.sendEvent('note_added', { text })` and `trick.query('list_notes')`.

Test a handler locally without Pana by setting the env vars yourself:

```bash
TRICK_APP_SUPPORT=/tmp/notes TRICK_PAYLOAD_TEXT='"hello"' bash scripts/on_note_added.sh
```

## Open questions

Confirm these on a real Pana before building on them:

1. Does the installer ever set `TRICK_APP_SUPPORT` for `install.sh` and `uninstall.sh`? Pana reported that under Backstage they inherit Backstage's own value ([§4](#4-data-install-and-uninstall)). The examples above handle both. Also confirm that a side-by-side install keeps its data in `$HOME/app_support/<id>.beta`: the docs say only that the folder is its own.
2. ~~Host CPU architecture and libc, and which runtimes are installed.~~ Answered for staging in [What is on the host](#what-is-on-the-host). Still open: the `node` version, and whether other Pana instances match staging.
3. The GUI SDK internals (`trick.v3.js`): confirm the query/event URL mapping and the shape of the returned object.
4. OS-level network and sandbox limits were not tested.
5. ~~Whether a guest's event also wakes the host's Pana.~~ It depends on `notify`: see [Who an event wakes](#who-an-event-wakes). Still open: what happens when `notify_targets` names someone who is not a guest.
