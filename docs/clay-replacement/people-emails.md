# Pana Leads · People and emails

[Step 2, #11](https://github.com/juanelojga/pana-clay-replacement/issues/11) takes a company table from research to a linked people table with work email evidence and costs. This check used the built GUI, SQLite handlers, simulated research answers and an offline treg service. No real credential was supplied, no paid request was sent and no staging or Development installation was changed.

## Using the workflow

1. Add **Find people** to a company table. Enter 1–10 titles and a limit of 1–10 people per company. Optionally set **Only run if** to a fit score. Test on up to five qualifying companies. View the linked people and save the column when the answers look right.
2. The first successful draft result can create the linked table so that you can review the people before saving. Saving also creates the table if it does not exist yet. All Find people columns for the same company table share it. Repeated profile links or case-insensitive names at the same company are counted once.
3. Add **Work email** to the people table. Without treg, the best candidate is **Probable**. Open a row for its sources and other candidates. A manual email is Probable and runs skip it until it is cleared. People without a company link are skipped. Removing a company preserves its people and the company name as text.
4. Open **Tables → treg** to set the four limits. For local testing, enter `mock` or `mock-slow` in the password field. For an installed host, read the [connection and pilot notes](treg-check.md) first. Never put credentials in a chat.
5. Rerun Work email to check stored candidates without repeating the research. **Verified** requires an explicit positive check. **Risky** means accepts-any or an unclear verdict. **Not found** means no usable address remained. The missing-email filter combines Not found with never searched. Probable is a separate filter.
6. Optional lookups start off. Enable **If Pana finds nothing, try treg** for an individual column or company search. Check the number of calls, ceiling and budget left before approving. A miss can cost money. **Stop** releases unspent approval. **Resume** reuses pending work and checks the budget again.

## Development rehearsal

For [#85](https://github.com/juanelojga/pana-clay-replacement/issues/85) on 28 December 2026 the **local** browser run created an E2E table named with the UTC time. Each of three fictional companies gained a person, role and source. Profile and evidence links point to synthetic sites. The test checked their targets without accessing the outside network.

| Stage | Reviewed maximum | Recorded simulated cost | Result |
| --- | ---: | ---: | --- |
| Find people and research work emails offline | $0 | $0 | Three linked people, three Probable addresses |
| Recheck stored candidates | $0.015 | $0.003 | Three checks, one Verified, one Risky, one Not found |
| After completion | $0 reserved | $0.003 spent | $24.997 mock account balance and $0.097 left of the $0.10 test budget |

One completion message reached a local HTTP listener with counts and cost. No follow-up research was triggered for stored candidates. The browser checked requests, responses, the DOM, URL, history state, console and browser storage for test credentials. Only Connect submitted them. The test disconnected, removed the people and company tables and verified the empty install. The separate pause trials used synthetic failures and produced no extra completion messages.

**Still open on Development.** Confirm the installed version, source availability, Pana's real research and notification delivery, provider verdicts, account debits and the owner's decision on staying connected. The [pilot notes](treg-check.md#owner-handoff) list the approvals and remaining questions. There is no live price or Development result to report.

## Repeat the local check

From the repository root, run `npm run setup` in a new checkout. The browser test uses the Playwright Chromium binary. If missing locally, install it with `npx playwright install chromium`.

```sh
npm run trick:build -- com.juanelojga.leads
node com.juanelojga.leads/tests/e2e/people.e2e.mjs
npm run trick:test -- com.juanelojga.leads
npm run trick:check -- com.juanelojga.leads --strict
npm run trick:verify -- com.juanelojga.leads
npm run check
```

The [browser test](../../com.juanelojga.leads/tests/e2e/people.e2e.mjs) starts `npm run trick:preview` on a free loopback port with a private data folder and notification recorder. It checks mock mode first. Set `PREVIEW_SHOTS` to an empty directory for captures and `AXE_PATH` to a local `axe.min.js` for accessibility scans. `QUICK=1` runs just the keyboard rehearsal. No flags are needed for the full layout and pause checks.

For interactive inspection run `TMPDIR="$(mktemp -d)" npm run trick:preview -- com.juanelojga.leads`. The preview has no Pana agent. The browser test supplies the claims and answers through the same events as chat.

| Local fixture | Behavior |
| --- | --- |
| `mock`, `mock-slow` | Simulate normal replies or a two-second wait per call. |
| `mock-empty`, `mock-unreachable` | Connect to a zero balance or fail the connection attempt. An unrecognized test credential is refused. |
| `mock-token`, `mock-balance` | Accept the connection and simulate refusal or lack of credit during a run. |
| `mock-timeout`, `mock-error` | Simulate an uncertain or definitive failure. Three failed attempts pause the run. |
| Local parts `valid`, `risky`, `invalid`, `unknown` | Positive check, accepts-any, invalid, or unclear. Other addresses default to unclear. |

## Issue coverage

| Issues | Result and evidence |
| --- | --- |
| [#63](https://github.com/juanelojga/pana-clay-replacement/issues/63) | Staging Pana answered questions by inspecting code. A [local test](../backend.md#pana-leads-background-work-and-credentials) ran a detached worker past 30 seconds and observed one loopback summary. No staging installation or runtime probe. |
| [#64](https://github.com/juanelojga/pana-clay-replacement/issues/64) | [Seven answers and pilot gaps](treg-check.md) from public documentation and [simulated HTTP contracts](../../com.juanelojga.leads/tests/backend/test_treg_http.py). Live measurements and account decisions are open. |
| #65–67 | [People tests](../../com.juanelojga.leads/tests/backend/test_people.py) cover settings, draft results, deduplication, links, duplication, removal and upgrade from existing data. Compatible columns retain their ids. Colliding research or differently typed columns keep their settings and history under an unused name. The new built-ins receive copies of the values. |
| #68–70 | The same suite covers the single Work email column, manual edits, ordered evidence, per-answer errors and email status filters. The [screen tests](../../com.juanelojga.leads/ui/src/App.test.ts) exercise the deep link, filtering and navigation. |
| #71–73, #77 | [Owner and accounting tests](../../com.juanelojga.leads/tests/backend/test_treg.py) cover the balance cache, UTC month boundary, exact amounts and disconnect. [Host-style tests](../../com.juanelojga.leads/tests/backend/test_handlers.py) cover permissions, upgrades, deletion and privacy. |
| #74–76, #78–80 | The [run tests](../../com.juanelojga.leads/tests/backend/test_treg.py) cover reservations, checks, retries, pause reasons, restart, prior results, evidence, costs and one final message. Two processes compete for the same budget. A separate test interrupts a real local worker after one result and verifies that Resume sends only the remaining key. |
| #81–83 | The lookup tests cover missing data only, independent verification after lookup, paid misses, deduplication, bounded search and a repeated cursor. At the example rates, 100 new people reserve $1.50 for checks only or $5.00 with gap lookups. |
| [#84](https://github.com/juanelojga/pana-clay-replacement/issues/84) | The built preview, screen evidence and checklist follow. The [chat instructions](../../com.juanelojga.leads/SKILL.md) cover all nine examples, explicit approval, candidate order and provenance, no LinkedIn reading, and keeping credentials out of chat. |
| [#85](https://github.com/juanelojga/pana-clay-replacement/issues/85) | [Local rehearsal](#development-rehearsal) completed with the mock as requested. No real account or installed Development instance was used. |

These are repository notes for the issue and PR handoff. No comments, attachments or issue state changes were published.

## Built preview evidence

Chromium exercised Tables, the owner settings, both kinds of Table, Column, Row, filters, history and the company search form at **320, 375 and 1120 CSS pixels**, each in light and dark. Screenshots use fictional names, reserved domains and simulated prices. The password field contains no credential in any capture.

The full offline rehearsal passed 130 axe-core 4.14.1 scans and inspected 350 GUI API replies. The count of replies can vary with background polling. The test and verification commands passed, including a separate run of the backend suite under Python 3.12.

| Journey | Examples |
| --- | --- |
| Start from Tables | [Empty](previews/people-emails/empty.png) · [Linked tables](previews/people-emails/tables-375-dark.png) · [Company table](previews/people-emails/companies-1120-light.png) |
| Configure treg | [Disconnected](previews/people-emails/disconnected-320-light.png) · [Refused](previews/people-emails/refused.png) · [Limits missing](previews/people-emails/limits-missing-320-light.png) · [Balance and limits](previews/people-emails/treg-375-light.png) · [Outage](previews/people-emails/unreachable-320-dark.png) |
| Research | [Company search](previews/people-emails/search-375-dark.png) · [Find people](previews/people-emails/people-column.png) · [Test answers](previews/people-emails/column-320-dark.png) · [Work email](previews/people-emails/email-column.png) · [Probable](previews/people-emails/free-results.png) |
| Check addresses | [Approval](previews/people-emails/paid-confirmation.png) · [Checking](previews/people-emails/checking.png) · [Phone](previews/people-emails/people-320-light.png) · [Desktop](previews/people-emails/people-1120-dark.png) · [Row evidence](previews/people-emails/row-375-dark.png) · [History](previews/people-emails/history-375-light.png) |
| Recover a run | [Balance](previews/people-emails/pause-balance-320-dark.png) · [Budget](previews/people-emails/pause-budget-320-dark.png) · [Token](previews/people-emails/pause-token-320-dark.png) · [Service](previews/people-emails/pause-treg-320-dark.png) |

## UI and UX checklist

The [repository checklist](../ui-ux-standards.md#review-checklist) was applied to the changed flows.

- **Task and layout** (TASK-1/2, LAYOUT-1/2). The owner sees the table, column, scope, skipped counts and price before starting. Pana components group connection, spending and destructive actions separately. Both themes use the same markup.
- **Pana and navigation** (PANA-1/2/3, NAV-1/2). The preview used browser Back for host navigation. Deep links open settings, a filtered table or a row. Tested change messages, returning from chat, and Back with filtered selections and focus. Search text stays in memory. The password field is cleared on submission. The owner-only connection event is reserved for the screen by agent instruction, a [platform convention](../backend.md#pana-or-the-screen).
- **Overlays** (OVERLAY-1/2/3/4). Monitored open dialogs throughout the rehearsal. Checked Cancel, Escape, Tab and Shift+Tab, initial focus on Cancel and return to the opener. No stacked dialogs or configuration fields in confirmations.
- **Forms and actions** (FORM-1/2/3, ACTION-1/2/3). Checked field errors, failed saves, unavailable switches, retained drafts, double activation and changed prices. Changed rows or amounts require a fresh review. Connection feedback dismisses on entering the limits form.
- **Feedback and data** (STATE-1/2, DATA-1/2). Tested loading, empty, no matches, filters, selections, confirmed and uncertain starts, saved candidates, four pauses, Stop and Resume. The browser simulated a balance outage by changing only the problem flag in a local reply. Handler tests separately exercised a timed-out balance read, the cache and recovery.
- **Accessibility and writing** (A11Y-1/2/3/4, COPY-1/2). Used keyboard-only controls from draft setup through the paid confirmation, with reduced motion. Orca's recorded speech output included the token error, connection, saved limits, progress, completion and the company and Verified status on a focused phone row. Enlarged source targets and corrected dark warning contrast. Measured the switch track against its thumb and surrounding page in both states and themes. The lowest ratio after the fix was 5.52 to 1.
- **Responsive design** (SIZE-1/2/3). No horizontal page overflow in the matrix. A separate Chromium touch check used 200-character names, a long profile URL and 320, 375 and 640 CSS pixels at device scales 4, 3 and 2. With height reduced to 350 CSS pixels, the last row and limits actions each had 112 pixels of bottom clearance at the end of scrolling. This simulates reduced space. It cannot measure a physical keyboard or the installed host composer.
- **Performance** (PERF-1/2). The refresh tests cover delayed and out-of-order replies, unchanged data, hidden pages and restoring focus. Polling is limited to active runs on visible relevant screens. A late focus restoration can no longer consume the next screen's navigation state.

No SHOULD exceptions were needed in the local preview. Installed host behavior and live provider results remain outside these checks.
