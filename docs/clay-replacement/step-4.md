# Pana Leads · Formulas, message drafts and sharing

[Step 4 of Phase 1](https://github.com/juanelojga/pana-clay-replacement/issues/13) is implemented for local testing. **Live delivery, design approval, installation on two Panas and Phase 1 acceptance remain open.** The owner requested local work only. No real invitation, chat, message, paid call, installation or rollout took place in this pass.

## Using the new features

- In **Add column**, choose **Formula**. Try `DOMAIN({Website})`, `IF({Employees} > 500, "Large", "Small")` or `JOIN({Name}, " · ", {Domain})`. Check the first five results and save. Change an input and the result updates, including in search, sort, filters, export and **Only run if**. A bad value affects that row alone. Edit the formula in **Columns**. There is no run or cost.
- In a people table, choose **Message draft**. Give instructions including the language and a maximum of 20–300 words. Choose the approval condition if needed. Test up to five eligible people, check each message against its sources, save the column, then confirm the remaining work separately. The handler verifies the cited facts. A person must still check that they support the wording.
- Open a person to review or edit the message alongside the email, status and decision. Changed text returns an Approved or Rejected person to Pending. A later run preserves manual wording. Approval is a human action. Both CSV scopes include saved messages and omit Do not contact matches. Pana Leads has no sending action.
- **Tables → Access** assigns roles after the owner shares the trick through Pana. A Viewer reads and exports. An Editor can change the table, run research against the owner's budget and make decisions. A Pana read share caps access at Viewer. Teammates with a write share can create their own tables. The owner can see them all. Sharing a people table does not grant access to its company table.
- **Runs** shows who started each run and who can work on it now. Stop retains completed work. Resume transfers remaining work to the confirming Editor. Removing a role stops that teammate's current work on the table. It leaves their Pana share and any separate full access in place. Inaccessible tables and missing tables give the same refusal. [PRD §2](prd.md#2-who-uses-it) still gives explicitly listed full-access write guests the owner's privileges and research identity. Human decisions retain the actual caller's email.

## Local evidence

All 295 backend tests passed on Python 3.12, along with 128 UI tests on Node 24. The repository checks, strict handler check and production build passed.

The [handler tests](../../com.juanelojga.leads/tests/backend/) use signed-caller environment fixtures, the Python standard library, disposable data and simulated treg. The [screen tests](../../com.juanelojga.leads/ui/src/) exercise the same interfaces through the mock SDK. The [preview harness](../../com.juanelojga.leads/tests/e2e/preview.mjs) starts the built trick in a temporary home and refuses outside browser requests. It passes synthetic guest calls through `scripts/run.sh` against that same database. The page never supplies its own identity.

| Tickets | What passed locally |
| --- | --- |
| #132–138 | `test_formulas.py` and `columns.test.ts` cover the expression grammar, per-row errors, dependencies, cycles, rename and removal, changes to inputs and conditions, stable paging at 5,000 rows and stale previews. |
| #139–144 | `test_messages.py` covers one column per people table, the brief, five free examples, skip reasons, linked and personal evidence, fact IDs scoped to the person and offered content, mixed answers and replay. Eligibility is checked again at claim and save. |
| #145–148 | Row and test results show citations. Refresh, a failed save and a late answer preserve edits. A strict CSV reader checked both downloads, including quotes, commas, a line break, a formula, the actor, blocked rows and the approval reset. |
| #149–156 | `test_access.py` and `access.test.ts` cover signed identity, visits, empty and restricted views, owner settings, grants, unknown and hidden IDs, private links, creation and copying without carrying grants over, and creator-only removal for ordinary Editors. |
| #157–162 | Staged uploads belong to the uploader. Chunk, preview and commit recheck the role. Block and deletion apply across tables while the caller sees only authorized counts. Reimport cannot revive a deleted address. |
| #163–166 | Review revisions, current access, address, message, selection and screening protect single and bulk decisions. History records the actual actor and time. Refusal and review cards are specified in [SKILL.md](../../com.juanelojga.leads/SKILL.md). Guest chat remains untested. |
| #167–176 | `test_shared_runs.py` and `test_handlers.py` cover shared reservations, owner and guest attribution, claim races, stale batches, paid recovery, handoff, stop, the one-hour completion window and isolation of private settings. The preview tests assignment with synthetic answers. |
| #177–178 | Cancel, lost replies, revocation, unrelated and handed-off work, late writes, duplicate and concurrent reports, and a dropped delivery were exercised locally. Only one report can claim the eligible starter as target. Host delivery is pending. |

A 5,000-company table had three formulas, including a calculated contact address. A read-only guest exported eight pages in order with one consistent revision. The 1,000 blocked addresses were excluded. Changing one input changed the revision and restored exactly one row. Revoking the role denied the next page request. See [the paging regression](../../com.juanelojga.leads/tests/backend/test_formulas.py).

Five additional runs of the shell-level concurrency tests each produced disjoint guest claims, one report for the starter and no double reservation of the same budget. The receiver was a loopback fixture.

An upgrade rehearsal created a schema 10 database using `release/next` at `dd3602b` and opened it twice with schema 11. The integrity and foreign key checks passed. Both tables, four rows, an approval, two runs including pending work, a staged upload, limits and a simulated $0.001 charge survived. Old runs retained the owner as worker and no teammate grants appeared.

## Guest delivery

[#131](https://github.com/juanelojga/pana-clay-replacement/issues/131) remains a rollout prerequisite. The [platform notes](../backend.md#who-an-event-wakes) describe inspected code. The following observations are local. Juan and an authorized guest still need to test the six questions on a throwaway trick before enabling real sharing.

| Question | Local observation or assumption | Real host check still needed |
| --- | --- | --- |
| Background event | A loopback listener accepted `POST http://localhost:<WEBHOOK_PORT>/tricks/<TRICK_ID>/_api/events/run_reported` with JSON `{"run_id":…}` and `Content-Type: application/json`. The client defaults to port 8443. The fixture required no credentials. | Verify the supported route, caller identity, required header names, stripping of `notify_targets` and actual delivery to just the starter. Never record secrets. |
| Recipients | The handler returns one target only while the starter has a table grant. The trick cannot infer whether a guest accepted Pana's share. | Compare controlled accepted, unaccepted and unknown addresses, including the host response when delivery is dropped. |
| Identity | Shell and UI fixtures supply guest role, email and permission externally. Absent or invalid guest identity fails closed. | Compare `TRICK_CALLER_EMAIL` and `TRICK_CALLER_PERMISSION` for the same person in chat and on screen. |
| Read share | The backend caps the role and rejects writes even when the grant says Editor. | Establish which events Pana rejects before calling a handler. |
| Who wakes | Only ordinary guest starts and resumes declare `self`. They generated no owner POST. Owner and full-access write calls declare `none` and use `/_api/notify` when research is ready. After a paid directory lookup a guest's pending source review can be resumed without waking the owner. A finished run stays visible even after a failed report. | Check actual taps and chat, worker handoff, paid-only and full-access cases, duplicate owner wakes, self drops at six per minute per share and targets throttling at one per minute per share and sender. Those rates come from code inspection. |
| Owner display | The stored owner is `owner`. The GUI says “the owner”. | Check whether Pana supplies a displayable name or email to a guest. |

[#180](https://github.com/juanelojga/pana-clay-replacement/issues/180) is pending. After #131, Juan and Tomás need authorized Development installs through Backstage. Record each build and repeat the isolated Viewer export, refused edit, private link and chat, Editor run, handoff, paid completion if authorized, five drafts, approval reset and CSV checks. Revoke while the guest has a row open. Confirm the next action returns to Tables. Remove only the new test fixtures and record the inventory. The local runs removed their temporary tables, restrictions, downloads and homes.

### Local regression checks

The [handoff rehearsal](../../com.juanelojga.leads/tests/e2e/handoff.e2e.mjs) passed in Chromium and Firefox. Owner Resume made one explicit POST with no automatic wake configured. Guest search and handoff selected the guest events. The preview cannot verify delivery to chat. Guests with an older screen must refresh before starting or resuming work.

In six Chromium layouts, adding, editing and importing a website saved its hostname. In the [five-row CSV preview](previews/step-4/domain-import-375-dark.png), two companies were added. One domain was already in the table, one was repeated in the file and one URL was invalid. Pasting the rows gave the same result. All 30 accessibility scans passed.

## Built preview and design review

[#179](https://github.com/juanelojga/pana-clay-replacement/issues/179) · Local review on 30 December 2026. The [Step 4 browser check](../../com.juanelojga.leads/tests/e2e/step4.e2e.mjs) started `npm run trick:preview -- com.juanelojga.leads`. Chromium 159 passed 321 axe-core 4.14.1 scans and inspected 532 GUI replies in six layouts. Firefox 159 and WebKit 27.2 each passed the 375 px light workflow without axe. The [people](../../com.juanelojga.leads/tests/e2e/people.e2e.mjs) and [approval](../../com.juanelojga.leads/tests/e2e/approval.e2e.mjs) regressions passed another 142 and 40 Chromium scans respectively.

| Screen | 320 px | 375 px | 1120 px |
| --- | --- | --- | --- |
| Access | [light](previews/step-4/access-320-light.png) · [dark](previews/step-4/access-320-dark.png) | [light](previews/step-4/access-375-light.png) · [dark](previews/step-4/access-375-dark.png) | [light](previews/step-4/access-1120-light.png) · [dark](previews/step-4/access-1120-dark.png) |
| Formula preview | [light](previews/step-4/formula-320-light.png) · [dark](previews/step-4/formula-320-dark.png) | [light](previews/step-4/formula-375-light.png) · [dark](previews/step-4/formula-375-dark.png) | [light](previews/step-4/formula-1120-light.png) · [dark](previews/step-4/formula-1120-dark.png) |
| Message and evidence | [light](previews/step-4/message-320-light.png) · [dark](previews/step-4/message-320-dark.png) | [light](previews/step-4/message-375-light.png) · [dark](previews/step-4/message-375-dark.png) | [light](previews/step-4/message-1120-light.png) · [dark](previews/step-4/message-1120-dark.png) |

Additional states include [a new teammate](previews/step-4/teammate-empty-320-light.png), [initial failure](previews/step-4/access-failure-375-light.png), [refresh failure](previews/step-4/access-refresh-320-dark.png), [grant](previews/step-4/confirm-grant-375-light.png), [downgrade](previews/step-4/confirm-downgrade-375-light.png), [cancel removal](previews/step-4/cancel-removal-375-light.png), [Viewer](previews/step-4/viewer-375-light.png), [revocation](previews/step-4/revoked-1120-dark.png), [invalid formula](previews/step-4/formula-error-320-dark.png), [test confirmation](previews/step-4/free-test-375-light.png), [five answers](previews/step-4/brief-375-light.png) and [worker history](previews/step-4/worker-1120-dark.png).

### UI checklist

| [Review area](../ui-ux-standards.md#review-checklist) | Evidence |
| --- | --- |
| TASK-1/2, LAYOUT-1/2 | The Access page uses Pana's list, selector, segmented control and form components. Column previews compare five named rows. The person, email, warning, draft, evidence and decision share one review area. Reviewed spacing, type, hierarchy and status labels in both themes. |
| PANA-1/2/3, NAV-1/2 | Pana owns trick sharing, Back and the composer. Exercised direct links, Back, role changes and data-change refreshes. Denial clears restricted content. Credential checks inspect browser requests, replies, markup, URLs, history, console and storage. A real guest opening a chat card remains pending. |
| OVERLAY-1–4 | The harness watches for stacked dialogs. Grant, role change and removal each name the table and email. The dialogs explain spending, exports and stopped work where applicable. Focus starts on Cancel. Escape leaves access unchanged. A downgrade closes stale confirmation controls. |
| FORM-1–3, ACTION-1–3 | Invalid email focuses the field. Column and message edits survive failures and refresh. Viewer controls have a reason. Quotes, pending actions, stale reviews, duplicate activation and lost replies have interaction tests. Approval stays separate from drafting. |
| STATE-1/2, DATA-1/2 | Delayed initial reads, HTTP 503 and retry, then failed refresh with earlier content and retry were exercised on Tables, Access, treg, Do not contact, New table, Table, Add row, Import, Column and Row. Checked empty states, role changes, filters, sorting, cross-page selection and CSV scope. |
| A11Y-1–4, COPY-1/2 | Keyboard checks cover segmented navigation, focus, cancellation and approval. Visible role words and live regions convey changes. Reduced motion was enabled. Automated checks include contrast, control names and targets. |
| SIZE-1–3 | Long addresses wrap. No page overflow in any capture. Wide data scrolls inside the table. **Pending SIZE-1** on the installed phone, with a real keyboard open and the last action above the composer. |
| PERF-1/2 | Delayed responses, refresh failures and late previews were exercised. Formula previews run one at a time. Current values drive paging and conditions. |

**Findings fixed locally.** Loading regions in `ui/src/App.svelte` needed an explicit region role for their accessible name (A11Y-2). Narrow review rows in `ui/src/screens/Row.svelte` placed Edit beside the entire message, leaving too little room for evidence (LAYOUT-2, SIZE-3). Moving Edit beside the title gave the text the full width. The retest included first loads and a 320 px sourced message in both themes.

**Verdict pending.** No additional SHOULD exception requested. Juan needs an installed host and phone pass including the composer and return from chat. Design approval remains with the product reviewers.

### Repeating the checks

Use Python 3.12, the repo's Node setup and installed Playwright browsers. Set `AXE_PATH` to a local `axe.min.js` for the accessibility scans. Set `PREVIEW_SHOTS` to a temporary directory for screenshots. Without these variables the scripts still check behavior and layout.

```sh
npm run check
npm run trick:test -- com.juanelojga.leads
npm run trick:check -- com.juanelojga.leads --strict
npm run trick:verify -- com.juanelojga.leads
cd com.juanelojga.leads
node tests/e2e/step4.e2e.mjs
node tests/e2e/handoff.e2e.mjs
node tests/e2e/approval.e2e.mjs
node tests/e2e/people.e2e.mjs
QUICK=1 AXE_PATH="" PREVIEW_BROWSER=firefox node tests/e2e/step4.e2e.mjs
QUICK=1 AXE_PATH="" PREVIEW_BROWSER=webkit node tests/e2e/step4.e2e.mjs
```

## Standards

**UI verdict remains Pending.** Independent review of `2514c86` against `dd3602b` found eight local MUST issues. The following retests cover the fixes. Frontend paths are relative to [ui/src](../../com.juanelojga.leads/ui/src/). Rule IDs refer to the [UI and UX standards](../ui-ux-standards.md).

| Rule | Finding and retest |
| --- | --- |
| ACTION-1, TASK-1 | In `screens/Access.svelte` a grant or role change took effect on activation. Linked work could stop without appearing in the count. The owner now reviews the recipient, table and consequences before each change. Cancel has focus. A concurrent rename or role change cancels the write. `backend/access.py` counts affected linked work. |
| ACTION-1 | Removing a Message draft or Work email in `screens/Column.svelte` did not explain the effect on decisions. Confirmations now cover approval resets and export impact. |
| ACTION-1 | Resume in `screens/Progress.svelte` did not explain transfer of remaining work, possible approval resets or who hears about paid completion. The handoff test now covers Cancel and confirmation with the starter and worker included in the review. |
| FORM-2, PANA-2 | Losing a role discarded unrelated edits. `lib/leads.svelte.ts` and `lib/drafts.ts` now retain edits and view state for accessible tables. The two-table test restores one formula and forgets the revoked one. |
| NAV-1/2, OVERLAY-3 | Going Back from New table lost focus on empty Access. A downgrade during Rename could also target a disabled button. Keyboard and role tests now return focus to an available control in Access and Tables. |
| STATE-1, A11Y-2 | A slow role change offered no per-person status. Empty Access, visits, Tables, Viewer and Formula states lacked sample requests. Tests now check the saving state, focus recovery and prompts for the caller. |
| LAYOUT-1 | Text fields lacked the disabled styling and behavior documented for [text input](../components/textinput.md) and [textarea](../components/textarea.md). `lib/Field.svelte` keeps the pending entry legible and prevents edits. |
| COPY-1 | An Editor with missing limits was directed to owner settings. `screens/NewTable.svelte` and the backend now offer an available next step. Tests cover disabling paid fallback and cancelling free search. |

One judgment call concerned duplicate checks for an unfinished message in `PersonReview.svelte` and `BulkApproval.svelte`. Both now use `messageInProgress` in `lib/values.ts`.

Three MUST checks need a real installation. For **PANA-2**, open a guest chat card, edit and return to the screen. For **PANA-3**, check the installed host, URLs, chat and logs for credential exposure with controlled data. For **SIZE-1**, check the final action above the composer with a phone keyboard open. The local results do not establish these behaviors.

## Spec

Review against [#13](https://github.com/juanelojga/pana-clay-replacement/issues/13) found four local defects. The [message tests](../../com.juanelojga.leads/tests/backend/test_messages.py) now exercise all four. No extra scope was identified.

| Requirement | Finding and retest |
| --- | --- |
| #148 “Neither scope includes Do not contact matches.” | A Formula could generate a blocked address while the Verified address was different. `backend/contacts.py` now screens calculated addresses and domains. Tests cover both exports, decisions and queued drafts when inputs change. |
| #141 “Exclude unsourced values and formulas.” | Changing a linked company name in `backend/app.py` retained the previous name’s source. Only changed values now lose that source. A new claim excludes the unsupported fact. |
| #135 “Keep existing Only run if protections.” | Editing the brief's condition let an input be removed while an unfinished run still used it. Column removal now preserves the original dependency through Stop and Resume. |
| #146 “Unchanged text does not reset approval.” | An expired claim or removal of an empty result could reset a decision. `backend/work.py` and `backend/app.py` now distinguish an empty result from replacement of saved wording. Tests cover both outcomes. |

**Review totals** · Standards had eight corrected MUST findings, one refactoring and three pending checks. The highest impact was granting access without confirmation. Spec had four corrected findings. The highest impact was exporting a blocked calculated address. Live gates are recorded separately below.

## Phase 1 acceptance

[#181](https://github.com/juanelojga/pana-clay-replacement/issues/181) · **Open.** This table follows [PRD §10](prd.md#10-phase-1-is-accepted-when) in order. “Local pass” covers the specified behavior in controlled data. Earlier Development observations refer to the linked records and predate Step 4.

| # | Criterion | Evidence and verdict |
| --- | --- | --- |
| 1 | Company search, uniqueness and source links | **Partial.** The [research trial](research-trial.md) found 50 distinct companies. A [later source](people-emails.md#installed-development-checks) returned 404. Controlled alternative and dead-end checks pass. Juan to recheck actual sources before directory use. |
| 2 | Mapped 1,000-row CSV and broken input | **Local pass.** `test_handlers.py` imports 1,000 through the shell. `test_app.py` and `test_access.py` verify skips, rejection without partial writes and caller isolation. |
| 3 | Open, search and filter 5,000 rows | **Local pass.** [Earlier preview](preview.md), full-table handler checks and current formula ordering and paging. |
| 4 | Add, test, save and run columns | **Local pass.** Research, people, email and message tests cover the run flow. Data and Formula save directly. Formula previews five rows and never runs, as specified in #13. |
| 5 | Conditions and confirmation counts | **Local pass.** Research and message tests recheck changed inputs, approval and order, including errors and skips. |
| 6 | Concurrent runs stay within confirmed and owner limits | **Partial.** Local reservation races pass. [Earlier paid samples](treg-check.md#live-development-results) stayed within recorded maxima. Juan and Tomás to verify real shared spending only with authorization. |
| 7 | Stop, restart and resume safely | **Local pass.** Recovery tests cover worker loss, stale claims, handoff and previously billed work. Completed results and paid work survive. |
| 8 | Wrong token, balance, budget and provider failures | **Local pass.** Simulated failures and recovery in the people preview and provider tests. |
| 9 | Verified requires a check | **Local pass.** Offline and manual entries remain Probable. A simulated check and [earlier real checks](treg-check.md) confirm the positive path. |
| 10 | Human decisions, history and Undo | **Partial.** Local revision and actor checks pass. Juan to repeat the [approval rehearsal](approval-pilots.md#isolated-development-check--125) on the new build, including first replies and guest cards. |
| 11 | No sending | **Pass by inspection.** No send event, provider or control. The instructions decline outreach and offer approved export. |
| 12 | Suppression and deletion | **Local pass.** Both CSV scopes, cross-table block and deletion, case-insensitive reimport and visibility of counts. |
| 13 | Private tables on screen and in chat | **Partial.** Local role, deep link and handler checks pass. Juan and an authorized guest to try both clients in #131 and #180. |
| 14 | Only the intended Pana wakes | **Pending.** Local dispatch and one-time reporting pass. Real delivery, drops and handoff remain open in #131 and #180. |
| 15 | Token privacy | **Partial.** Local fake credential checks pass. Juan to confirm installed request, reply, log and chat behavior with controlled credentials. |
| 16 | Responsive UI checklist | **Pending.** Six layouts passed locally. Installed guest navigation and keyboard checks remain with Juan. |
| 17 | Design System approval | **Pending.** Component and visual evidence above is ready for product review by Juan and Tomás. |
| 18 | Backstage on both Panas | **Pending.** Juan and Tomás to record both installed builds in #180. |
| 19 | Both pilots meet all measures | **Blocked.** Neither list has run. See the scorecard below. |

### Pilot scorecard

[#104](https://github.com/juanelojga/pana-clay-replacement/issues/104) is still open. Juan and Tomás need to confirm both inputs, roles and export permission. With owner authorization a team administrator must disable answer archiving, last recorded on. Tomás needs to confirm the account, payer, four spending limits, retention and recipients. [#126](https://github.com/juanelojga/pana-clay-replacement/issues/126) requires separate runs and the [pilot record](approval-pilots.md#two-independent-pilots--126). Closing another ticket cannot establish the results.

| [Fixed measure](prd.md#1-problem-and-goal) | Description, about 50 companies in the US and Latin America | Internal CSV, about 50 companies |
| --- | --- | --- |
| Accuracy ≥ 18/20 across 10 random fit decisions and 10 person matches, including negatives | Not run | Not run |
| Coverage ≥ 50% of Fit companies with an approved Verified or Risky person, reporting Verified separately | Not run | Not run |
| Effort ≤ 120 human minutes and ≤ $5.00 in treg spend within approved limits, recording Pana usage separately | Not run | Not run |

Record drop-offs at fit, person, address and check. Track the effects of #99, #100 and #101 separately per list. Keep all pilot data and files out of this record.
