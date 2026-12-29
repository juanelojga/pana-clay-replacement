# Pana Leads · Approval and export

[Step 3](https://github.com/juanelojga/pana-clay-replacement/issues/12) of the [agreed product plan](prd.md#approval-and-export) adds human decisions, one Do not contact list, deletion across tables and a complete CSV. **Local verification only.** See the [Development procedure, pilot prerequisites and scorecards](approval-pilots.md). Neither pilot has run.

## How to use it

1. Open a people table and filter by Pending and email status. Open a row to compare the work address with the company, evidence and date. Previous and Next follow the filtered order. Reject works without an address. Undo returns a decision to Pending.
2. Approve Verified rows individually or select up to 500 across pages and review **Approve Verified**. A Risky or Probable address needs an individual warning. Use **Decision history** to check who acted and when.
3. From Tables open **Do not contact**. Add addresses or domains one per line by text or file. Review the counts and correct invalid entries. A domain covers subdomains. Removing a restriction never restores an approval.
4. Use **Remove row** for this table only. **Delete person** shows how many rows match across tables. It also explains when pending Find people work for a company must stop to prevent a late answer from recreating the person. Known addresses, including candidates, are blocked from future imports. With no known address, reimport is possible. Removing the corresponding Deleted person entry lifts that protection.
5. Choose **Export** and a scope. A full export includes hidden saved columns. Approved people includes only approved rows. Neither includes Do not contact matches. The result counts exclusions for Do not contact separately from the scope. Use the completed download or share the prepared file on a capable device. No message is sent.

**Matching copies.** Leads first compares the researched Work email. If empty, it looks for an imported work address, then a recognized personal address, then an explicitly mapped Email field with a custom or localized heading. The earliest column created breaks ties. Recognized email headings work even when imported as text. Renaming, moving or copying a column keeps its original meaning. Fields such as Team email and Manager email do not identify a person. An Email field with a custom heading remains an alias even after research finds a work address. If the same custom value is secondary to two distinct primary addresses, Leads treats it as a shared mailbox. Map shared mailboxes as ordinary text with descriptive headings to avoid ambiguity.

**Shared addresses.** Check how many rows will be deleted and how many others will have an address cleared. A reference to the deleted person in a Manager email field is cleared without withdrawing the colleague's approval. A shared personal address, including an imported Work email or a queued suggestion, leaves the other person's row in place but excludes it from people and email research and both exports. Any approval is reset. Changes to the affected references or pending work require a new confirmation.

**Access decision.** The owner and guests explicitly listed in `full_access.json` may read and remove restrictions. This resolves the owner-only wording in #111 and #113 per Juan's decision and [PRD §2](prd.md#2-who-uses-it). The handler checks the caller. There are no new table roles in this step.

**Human approval.** [Pana's instructions](../../com.juanelojga.leads/SKILL.md) require refusal and a link for both approval requests. A handler cannot distinguish chat from a tap. Actor, time, history and Undo make the decision traceable. Single-row controls re-read the target before sending. The four single-person events require an additional `revision` string from the reviewed row. The server checks it inside the write transaction so an intervening edit cannot switch the target. Delete person uses `get_row`’s `deletion.revision` because the confirmation covers other tables and unfinished work. The bulk screen sends each reviewed revision. Approval also rechecks eligibility.

## Issue coverage

| Issues | Local evidence |
| --- | --- |
| #105–107 | One migration creates decisions and restrictions. Existing people start Pending. Companies have no approval. Row history is newest first. Filters, search, sorting, paging, navigation outside a changed filter, Back and approved counts are covered in handlers and the GUI. |
| #108–110 | Reject, Undo and ordinary removal handle missing addresses, changed targets, repeated activation, failures and row-local history. A re-added row starts clean. |
| #111–113 | Search uses 100-entry pages and keeps addresses and reasons out of GET URLs. Access tests cover unlisted and explicitly authorized guests. Paste and file checks include duplicate, invalid, overlapping and normalized entries. A 1,000-address request passed through the shell runner. The GUI accounts for JSON escaping and asks for a split above a conservative 120 KiB per field. |
| #114–116 | Delete clears matching records, decisions and queued inputs. A per-install 32-byte key in `deletions.key` (mode 0600) protects normalized email matches. Keep that key together with its database when restoring an install. Missing or unsafe keys stop matching operations. Raw hashes never appear in list replies. Discarded candidates retain only private comparison tokens until the last applicable restriction disappears, including restrictions added after discard. Work email edits reset decisions. Deleted addresses are skipped before mapping or deduplication, including mixed reimports. |
| #117–120 | Preview, start, claim, resume, save and simulated background dispatch recheck eligibility. Find people and Work email starts require the reviewed rows returned by preview even when the counts and cost stay the same. Domain labels, candidate order, blocked-only answers, mixed deletion hits, late results and charge accounting have regression tests. Ordinary AI and fit scoring remain available. |
| #121–122 | Both warnings, cancellation, stale decisions, manual edits, confirmation scope, five pages of reviewed people, 500 and 501 selections, and the four exclusion reasons have tests. The card and selection explain unavailable approval. |
| #123–124 | Both export scopes, hidden columns, decision metadata, sheet-safe headers and values, repeated taps, equal-size changes, failed second pages, retry and the built preview are covered below. No export history or outreach handler was added. All seven new events use `notify: none`. |
| #103, #104, #125–126 | Hosted checks remain open. The separate [checklist](approval-pilots.md) records what to do on Development and what blocks the live pilots. |

### Related issues

- **#99** · The local browser opened controlled pages for both direct research and simulated directory results. A 404 with supporting evidence elsewhere saved the working replacement. A dead end gave Not found. A provider suggestion now creates a fresh research item. Only after Pana opens and checks the page may it submit the person. The provider result alone creates no person, a miss buys no further lookup and a new restriction withdraws the review. Two simulated lookups cost $0.006 in total. The trick itself does not fetch external pages. The browser supplied Pana’s answers in this rehearsal. Live source judgment remains unverified.
- **#100** · A simulated provider lookup returns candidates. A conflicting founding date keeps a candidate unconfirmed. Evidence for every criterion permits confirmation without repurchasing the lookup. Table evidence and progress separate confirmed matches from candidates. Pana evaluates the meaning and completeness of the evidence.
- **#101** · One-company Find people with fallback recovers from a failed preview or preflight without losing the selection. No run or reservation is created until the successful start. Stale selections require fresh review. An uncertain start requires checking the run. The original intermittent Development failure has no confirmed root cause.

## Platform checks

On 29 December 2026, with permission, a fresh staging Pana conversation answered platform questions only. These observations are code and configuration findings. The local preview uses its own bridge.

| Question | Evidence | Still open for #103 |
| --- | --- | --- |
| Response size and time | The [earlier runner and route review](../backend.md#reply-size-and-paging) found no reply byte check. Staging Pana reported the v3 GUI uses `fetch` and JSON parsing without a byte limit or abort timer. Authentication recovery may wait 10 seconds before a retry. The runner has 30 seconds. Guest chat has a separate 35-second path. | Inspect the deployed proxy configuration or time a real hosted 500-row synthetic reply. Record browser, build, payload size, elapsed time and all rows and fields received. A local result cannot rule out a proxy cap. |
| Desktop | Staging Pana reported no sandbox or header restriction on the same-frame Blob download, and a shipped trick uses that pattern. Local Chromium, Firefox and WebKit each downloaded and parsed the two scopes and a separate approved file in a same-origin test iframe. | Verify opening the complete file inside the installed Pana frame. |
| Phone | The staging frame allows `web-share`. A local browser stub verified that a tapped share action received the same prepared `text/csv` File with active user activation. Download remains available. No SDK file fallback was identified. | Open the actual share sheet and read the saved CSV on supported iOS and Android hosts, especially Android WebView. Check cancellation and the browser or computer fallback. |

The [runner case](../../com.juanelojga.leads/tests/backend/test_handlers.py) used Python 3.12 and 500 company rows with long quoted, multiline and Unicode values. One local `scripts/run.sh` query returned **2,198,375 bytes in 0.077 seconds**, including process startup and excluding fixture preparation. Every field matched. A separate Chromium rehearsal received **2,199,130 bytes in 216 ms** for 500 people over the loopback preview bridge on retry. It used a 501-person file, forced a failure at offset 500, offered no partial file, then requested offsets 0 and 500 again. Python's strict CSV reader checked all 501 long rows.

An additional handler check filled a temporary people table with 5,000 numbered rows and a Business email column. The full export returned ten pages in order. Blocking every fifth address excluded 1,000 rows, leaving eight full pages. Removing one restriction restored exactly one row for a total of 4,001. After copying this table, deleting a person removed precisely two records across 10,000 rows. Each table excluded the same 999 restricted rows and exported 4,000 people.

A separate import check permuted Work email, Team email, Manager email and a mapped Email field with a custom heading. In all 24 orders, deletion removed the two matching copies, cleared the manager references, preserved the shared mailbox and excluded both personal addresses on reimport.

The selection probe approved 500 Verified rows in one 47,504-byte payload, checked all actor records, then cleared all 500 approvals with a single list change.

## Repeat the local checks

Use Node from `.nvmrc`, Python 3.12 and the Playwright browser binaries. Run `npm run setup` once in a new checkout. The [browser rehearsal](../../com.juanelojga.leads/tests/e2e/approval.e2e.mjs) starts `npm run trick:preview` at a loopback address with a fresh install, an offline provider and a notification recorder. It rejects unexpected requests outside the preview. The 404 and working-page responses are local fixtures.

```sh
npm run trick:build -- com.juanelojga.leads
node com.juanelojga.leads/tests/e2e/approval.e2e.mjs
node com.juanelojga.leads/tests/e2e/people.e2e.mjs
LEADS_LONG_PROBE=1 npm run trick:test -- com.juanelojga.leads
npm run trick:check -- com.juanelojga.leads --strict
npm run trick:verify -- com.juanelojga.leads
npm run check
```

For screenshots set `PREVIEW_SHOTS` to a temporary directory. For scans set `AXE_PATH` to a local copy of `axe.min.js`. Chromium is the default. The supplementary runs used `QUICK=1 PREVIEW_BROWSER=firefox` and `QUICK=1 PREVIEW_BROWSER=webkit` on the approval rehearsal. Quick mode skips the full theme and width matrix.

The upgrade check installed the backend from `4e3eedd` in a temporary data folder. It created two tables, four rows, two completed runs and a simulated connection with spending limits. Applying the new install twice took the schema from 9 to 10 once. Handler replies retained cells, run counts, amounts, limits and connection state. SQLite integrity and foreign-key checks passed before and after.

## Preview evidence

All records are synthetic. The [people and email rehearsal](people-emails.md) also passed with 142 axe-core scans. The approval rehearsal checked the built GUI against the real local handlers in 40 accessibility scans. The full suite passed 105 UI tests and 234 backend tests with the extended background-worker check. Chromium ran with reduced motion and axe-core 4.14.1.

| Width | Row | Do not contact | Queue |
| --- | --- | --- | --- |
| 320 px | [light](previews/approval-export/row-320-light.png) / [dark](previews/approval-export/row-320-dark.png) | [light](previews/approval-export/contacts-320-light.png) / [dark](previews/approval-export/contacts-320-dark.png) | [light](previews/approval-export/people-320-light.png) / [dark](previews/approval-export/people-320-dark.png) |
| 375 px | [light](previews/approval-export/row-375-light.png) / [dark](previews/approval-export/row-375-dark.png) | [light](previews/approval-export/contacts-375-light.png) / [dark](previews/approval-export/contacts-375-dark.png) | [light](previews/approval-export/people-375-light.png) / [dark](previews/approval-export/people-375-dark.png) |
| 1120 px | [light](previews/approval-export/row-1120-light.png) / [dark](previews/approval-export/row-1120-dark.png) | [light](previews/approval-export/contacts-1120-light.png) / [dark](previews/approval-export/contacts-1120-dark.png) | [light](previews/approval-export/people-1120-light.png) / [dark](previews/approval-export/people-1120-dark.png) |

- [Home counts](previews/approval-export/tables-375-dark.png), [blocked row](previews/approval-export/blocked-row.png), [Risky](previews/approval-export/risky-warning.png), [Probable](previews/approval-export/probable-warning.png) and [bulk confirmation](previews/approval-export/bulk-review.png).
- [Empty list](previews/approval-export/empty.png), [add entries](previews/approval-export/add-320-light.png), [no match](previews/approval-export/no-match.png), [failure](previews/approval-export/load-failed.png), [delete](previews/approval-export/delete.png) and [reimport](previews/approval-export/reimport.png).
- [Progress](previews/approval-export/export-progress.png), [retry](previews/approval-export/export-failure.png), [full table](previews/approval-export/full-export.png), [approved people](previews/approval-export/approved-export.png) and [share available](previews/approval-export/share-ready.png).

## UI and UX checklist

| Journey | Checks and outcomes |
| --- | --- |
| TASK, LAYOUT, PANA | Row links retain name, company, address, status, sources and decision. The Pana components and tokens are checked in both themes. Back and chat remain host controls. Fixture credentials stay out of browser storage, history and replies. Human approval follows the explicit exception in the product plan. |
| NAV, OVERLAY | Back restores the queue and search. Confirmations are single decisions. Cancel and Escape submit nothing. Delete and Remove start on Cancel, contain keyboard focus and restore an appropriate target. |
| FORM, ACTION | A cancelled add, ambiguous response and refused email edit preserve the inputs. Approvals recheck targets. Disabled controls explain the reason. Repeated taps, cancelled warnings and stale removals are covered by interaction tests. |
| STATE, DATA | Loading, empty, no matches, retry and success were exercised. Filters clear the selection. Counts distinguish this page and multiple pages. The queue crosses the 100-row boundary in both directions. Failed exports have no link. |
| A11Y, COPY | Labels and text convey status. Decision results are polite and errors use alerts. Keyboard activation, focus return, reduced motion, target size and contrast were checked through the preview and accessibility scans. |
| SIZE, PERF | No page overflow at the six layouts. A long restriction at 200% CSS zoom and a final keyboard action at 320 × 300 were exercised. Delayed search responses, a failed refresh and a simulated change from chat preserve current state or show a recovery action. A second test shrinks the available space above a simulated composer from a 375 px layout to 320 × 300. The draft, confirmation and last action stay reachable. The keyboard and composer on an installed phone remain untested. |

### Findings corrected during the rehearsal

- **DATA-1, SIZE-1** · In `ui/src/screens/Table.svelte`, a multiline role could fill many screen heights. The grid previews four lines of long text. The Row view and CSV retain the entire value.
- **STATE-1, PERF-1** · In `ui/src/lib/Export.svelte`, a refresh after a change in chat could leave an earlier download available. The link now expires as soon as refresh starts, even on failure. The test also interrupts a later export page and retries from zero.
- **NAV-2** · In `ui/src/screens/Contacts.svelte`, an entry removed and re-added during confirmation could send focus to the heading. A failed removal returns to the same entry when present or to Search entries when it has disappeared.
- **ACTION-1, FORM-2** · In `PersonReview.svelte` and `BulkApproval.svelte`, editing an address and going Back could allow approval of the saved address while an unsaved change was pending. Save or cancel the edit first. Tests cover the row and the selection.

**PERF-2 trade-off.** The SDK puts query parameters in GET URLs. The screen reads authorized pages of 100 entries and matches the search locally so an address or private reason never enters a URL. A rare term can require a scan of the list. It stops at the first match beyond the visible page, on exhaustion or when another request supersedes it. The screen holds search terms and results in memory.

## Standards

**UI verdict — Pending.** The local preview models the space above the composer. The keyboard and composer check on an installed phone is still due on [Development](approval-pilots.md). The first review of `9c08b0d` against `4e3eedd` found seven MUST violations. All seven were reproduced or confirmed in the implementation and corrected.

| Rule | Reproduction, impact and correction |
| --- | --- |
| ACTION-1 | Change an email after the last read and before approval or deletion. A replacement address could be affected. `backend/app.py` now checks the original revision while holding the write lock for all four single-person actions. |
| PANA-3 | Search Do not contact by email. The query URL could expose it to request logs. `lib/api.ts` sends a blank search and matches locally, including across sparse pages. |
| DATA-2 | After selecting five pages, row 501 appeared checked while the selection stayed at 500. `screens/Table.svelte` restores the row or page checkbox and its mixed state. The built preview compares both with the selected count and row semantics. |
| FORM-2 | A mixed import followed by Back lost the invalid entries and their reason. `lib/AddContacts.svelte` retains those fields in memory until correction or discard. |
| PERF-1 | Refresh while Download CSV has focus. Revocation dropped focus to the document. `lib/Export.svelte` returns it to Export or the heading if refresh fails. |
| STATE-1 | Remove the last item on page two in chat. The empty state masked 100 entries. `lib/leads.svelte.ts` now finds the previous populated page before showing the result. |
| A11Y-3 | Tab to Export. The soft focus ring had contrast of 1.54 in light and 1.89 in dark. `app.css` uses the solid focus token. The browser measured 6.79 and 8.15 respectively against the page. |

The review also flagged possible duplicated selection parsing. Removal and bulk approval now share `row_selection`.

The follow-up review of `a803d5f` confirmed these corrections and found three additional MUST violations.

- **ACTION-1** · Adding a duplicate, changing an identity field or adding a candidate while Delete was open could expand the scope. The confirmation now covers the exact matching row IDs, fields, addresses, discarded candidate matches and job IDs. The browser adds a second copy during confirmation, verifies the first attempt is refused and confirms the new two-row count.
- **TASK-1, ACTION-1** · `lib/remove.ts` now warns when deleting a person also stops pending Find people work for the affected companies, including other roles and any charges for calls already made. Cancel preserves the run.
- **LAYOUT-1** · A direct style change could suppress an error indicator. The focus fix now sets the supported `--pana-focus-ring-soft` token and leaves component error styling intact. The contrast check reads the resulting keyboard halo in both themes.

Review of `770e801` confirmed the three corrections above and found one further **ACTION-1, TASK-1** MUST violation. Adding an address to another person's Manager email after opening Delete left the confirmation valid. Deleting could silently remove a reference, block the other person and withdraw approval. The confirmation now covers affected fields, approvals and pending checks on surviving rows. A changed reference invalidates it. Tests distinguish a reference from a shared Work email suggestion and verify Cancel preserves both people.

## Spec

| First review finding | Resolution and regression case |
| --- | --- |
| #114 · “Preserve unrelated people.” | Two people with different work addresses could be deleted together because of a shared Manager email. `contacts.py` uses Work email or a recognized personal email column for identity. |
| #116 · “A row that matches an email or domain entry is imported and shows as blocked.” | A Business email imported as text could escape screening. Both export scopes check address values in ordinary text and email cells too. |
| #114 · “Prevent late work from restoring the removed records.” | A company lookup already claimed could save the name again. Deletion now withdraws those Find people claims and the person’s pending work. |
| #113 · “A second matching entry still blocks the person.” | Adding a domain after rejecting a candidate and then removing the exact address used to unblock the row. The comparison tokens cover both orders. |
| #121 · “Guard double activation and changed targets.” | An edit between preflight and approval could authorize an unseen address. The handler rejects a changed revision inside the write transaction. |
| #118 · “Require a fresh review if the reviewed selection changes.” | Swapping eligible companies while retaining the count and price could start unreviewed work. A screened start now requires the preview revision. |
| #99 · “Confirm the saved source opens and supports the role.” | Directory results previously passed on URL syntax alone. Source review now precedes saving, with controlled alternatives, misses, replay and interruption covered. |

The follow-up review confirmed the first seven cases and found three more under #114.

- **“Preserve unrelated people.”** Renaming Manager email to Email during a confirmation could delete another person. The address field retains its original role. A changed scope invalidates the confirmation.
- **“Remove the person from every table.”** An explicitly mapped address with a Spanish or custom heading could stay in a copied table. Tests now cover those mappings, duplicate deletion and blocked reimport.
- **“Add a hash entry for each of their addresses, candidates included.”** A previously discarded candidate could lose protection after the original restriction was removed. Deletion promotes the private match and retires any plain email entry. A stale entry ID cannot remove the new restriction.

Review of `770e801` confirmed these three corrections and found one more case under #114, “Preserve unrelated people.” A shared Team email imported before a distinct Work email could delete both people. The handler now prioritizes work addresses and excludes shared mailboxes from deletion matches and private hashes. The regression also covers an ambiguously named Email column before Work email. When a custom mapping is the only known address, a queued suggestion preserves both addresses for future import checks.

The recheck of `f5b32e7` confirmed the Team email fix and identified two additional #114 cases.

- **“Add a hash entry for each of their addresses.”** Research could displace an earlier Email alias from the set of private matches. The regression reimports two custom aliases and a researched address and verifies all three stay out of the full CSV.
- **“Preserve unrelated people.”** A shared suggestion could be cleared from another person's imported Work email while the person remained eligible for export. Imported and researched personal addresses now use the same rule. The person stays in the table and is blocked. Tests include a renamed column, an address imported as text and an explicitly mapped Email field.

The final recheck passed all 23 focused deletion and screening tests. Both independent reviews confirmed the corrections. The installed-phone check remains open under #125.

**Review totals.** Standards found eleven MUST violations and one possible duplication, all addressed, with one separate evidence gap. The highest impact was a change in deletion scope after confirmation. Spec found thirteen issues, all addressed locally, including deletion of unrelated people and export of blocked addresses.
