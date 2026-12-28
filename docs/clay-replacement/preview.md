# Pana Leads preview

[Issue #49](https://github.com/juanelojga/pana-clay-replacement/issues/49) covers the five screens in [the research tables spec](https://github.com/juanelojga/pana-clay-replacement/issues/10). We tested the built GUI in Chrome at **320, 375 and 1120 CSS pixels**, each in light and dark. The screenshots below contain fictional names and `.example` domains.

## How to repeat the checks

1. Run `npm run setup` in a new checkout. Build with `npm run trick:build -- com.juanelojga.leads`.
2. Start a private local preview with a fresh data directory and outgoing notifications disabled.

   ```sh
   TMPDIR="$(mktemp -d)" WEBHOOK_PORT=1 npm run trick:preview -- com.juanelojga.leads
   ```

3. Open the printed address with `?theme=light` and `?theme=dark`. Start with no tables. Create one with a name and domain, one from a CSV and one for people. For the large table, import Clinic 1 through Clinic 5000 with domains `clinic1.example` through `clinic5000.example`. Alternate Canada and Mexico, starting with Canada.
4. Delay the first read, interrupt a read and then interrupt a refresh after a successful load. Retry each time. Use a second client against the local preview to change a row during confirmation. For research, the local client plays Pana's part by claiming work and saving synthetic answers through the real handlers. A failed wake lets you check the interrupted state.
5. Run `npm run trick:test -- com.juanelojga.leads` and `npm run trick:verify -- com.juanelojga.leads`. The [UI tests](../../com.juanelojga.leads/ui/src/App.test.ts), [refresh tests](../../com.juanelojga.leads/ui/src/lib/leads.svelte.test.ts) and [handler tests](../../com.juanelojga.leads/tests/backend/) cover the timing and recovery cases below.

## Screen results

| Screen | Checked states and interactions |
| --- | --- |
| [Tables](previews/tables-375-light.png) | The skeleton gave way to the empty explanation and New table. The populated list distinguished companies and people. A failed first read offered retry. A failed refresh kept the list. Rename, Duplicate and Delete each opened one dialog. |
| [New table](previews/new-table-375-dark.png) | Tested all four ways to start. Invalid UTF-8 gave a field error. A delayed upload showed progress. A [failed import](previews/import-retry-320-dark.png) retained the mapping and duplicate rule. Retrying four rows saved two and accounted for the duplicate and bad domain. |
| [Table](previews/table-1120-dark.png) | Tested skeleton, empty, initial and refresh failures, no matches, reset, active filters, sorting, pagination and page selection. Checked the [phone list](previews/row-focus-320-light.png) and desktop grid. Followed queued, working, failed, not found and completed cells. Interrupted and stopped runs offered Resume with the remaining count. |
| [Column](previews/column-320-light.png) | Reopened a draft from Columns. Missing questions and invalid choices focused the right field. Tested the condition, test progress, five answers with sources, Save, a fit score and edits from chat. |
| [Row](previews/row-375-light.png) | Checked loading, source links, dates, navigation, manual edits, duplicate domain errors and removal. A failed edit kept the input. A vanished row returned to the table with a notice. A missing deep link returned to Tables. |

## Findings and retests

Source paths below start in [the UI](../../com.juanelojga.leads/ui/src/) unless marked otherwise.

| Rule | Reproduction and impact | Fix and retest |
| --- | --- | --- |
| FORM-2, NAV-1 | In `screens/NewTable.svelte`, paste rows and go Back before preview. The next visit lost the name and rows. | Read the shared reactive draft after initialization. Reopening restored both fields and created no table. |
| FORM-2, PERF-1 | In `screens/Import.svelte`, change from pasted rows to a CSV or remove a file while it is being read. An old preview or late file could replace the chosen data. | `lib/drafts.ts` keeps the two mappings separate. Only changing the selection supersedes a read. The uploader stays locked during submission. Verified distinct mappings and the imported values. |
| FORM-2, STATE-1, COPY-1, A11Y-1 | In `screens/Import.svelte`, leave during a slow read. Returning showed a filename with empty content and no Remove control. Removing one of two files could lose focus. | `lib/drafts.ts` keeps files, pending reads and errors in memory. Reopening rebuilt the file controls without rereading. Enter focused the surviving Remove button. Removing the last file returned focus to the picker. |
| SIZE-2, A11Y-3 | In `app.css`, a long filename squeezed Remove below 9 px wide at 320 px. File size text reached only 4 to 1 on the dark chip. | Reserve space for the size and a 24 × 24 px button. Use Pana's primary text on the chip and explicit page theme colors. Retested both chips with a long filename, including removal of the wrong file. |
| ACTION-1, ACTION-2, NAV-2 | In `screens/Row.svelte` and `screens/Table.svelte`, edit a selected row from another client while [Remove](previews/remove-320-dark.png) is open or after the last read. Approval could delete changed data. A failed removal also lost keyboard focus. | `lib/remove.ts` names the targets. [The handler](../../com.juanelojga.leads/backend/app.py) checks every reviewed revision in one write transaction. A change preserved the full selection and required new approval. Focus returned to Remove or the heading if the opener disappeared. A fresh confirmation removed the intended rows once. |
| ACTION-1, FORM-2 | Start editing a row, go Back and choose Remove on that row while research is queued. The prompt mentioned only saved values. | `lib/remove.ts` now names pending research and counts only edits that differ from saved values. Opening an editor without changing its contents gave no warning about losing an edit. Escape on Row and Cancel on Table kept both the edit and the queue. Confirmation sent one event and left only the other row's work. |
| A11Y-1, DATA-2 | In `screens/Table.svelte`, the phone button included details outside its accessible name. Hiding Name on desktop put a different visible value under the old label. | The mobile title labels the button and the domain and results describe it. The whole row remains tappable. A desktop opener now includes the visible cell when Name is hidden. |
| LAYOUT-1, ACTION-2, COPY-1 | Non-submit buttons relied on implicit types. Questions ending in punctuation gained an extra period during approval or Resume. | Made button intent explicit throughout the screens. Tested Cancel during an edit and checked punctuation in `lib/run.ts` and `screens/Progress.svelte`. |

## UI and UX checklist

The [eight review areas](../ui-ux-standards.md#review-checklist) passed. The local run captured 438 screen states across the six layouts. Each of the five test databases ended with zero tables. No SHOULD exceptions were needed.

- **Task and layout** (TASK-1/2, LAYOUT-1/2). Screen headings identify the destination. Inputs precede their action. Compare records on the wide grid and edit in a single column. Switched themes on the open form without losing the draft. Checked Pana markup and tokens against the component docs.
- **Pana and navigation** (PANA-1/2/3, NAV-1/2). The host owns Back and the composer. The GUI and chat share the same handlers. Opened table and row links, followed missing targets and returned from row 100 to the opener on page two. Back restored search, page scroll and both grid offsets. Only local fixtures appear here. There is no credential entry.
- **Overlays** (OVERLAY-1/2/3/4). Monitored modal transitions, including Cancel and Escape. No overlapping dialogs or fields inside confirmations. Checked Tab and Shift+Tab wrapping, safe initial focus, return to the opener and a long explanation at 320 × 370. Rename and Duplicate use short forms. Column settings stay on a page.
- **Forms and actions** (FORM-1/2/3, ACTION-1/2/3). Checked persistent labels, error associations, first-error focus, failed saves, leaving a draft, cancelling and double activation. Reviewed the target, scope, skips and cost. Changing a run's rows, even at the same count, required approval again. Stop and Resume kept manual values.
- **Feedback and data** (STATE-1/2, DATA-1/2). A lost start reply triggered a status check. Three expired claims produced Failed and a retry. Page selection cleared on query changes. Sorting exposed the direction. The 5,000-row table opened in pages of 100. In the final local run the first row appeared in 316–385 ms across the six layouts. Search found Clinic 4999, adding Country equal to Mexico showed no match and Clear filters restored all rows.
- **Accessibility and writing** (A11Y-1/2/3/4, COPY-1/2). Completed New table, Add row, a fit column, test, Cancel, Stop, Resume, completion, Save and a manual edit by keyboard. With reduced motion the status stayed readable. On Column, Orca reported 0, 1 and 2 rows done, with no repetition on an unchanged refresh. On one pass, Orca also reported the finished count on entry to Table after Save. Orca read the answer and Not found as the two phone rows received focus. Controls describe the action and dates use the viewer's locale.
- **Responsive design** (SIZE-1/2/3). Only table regions needed horizontal scrolling. Tested 200-character names, a long question, touch, keyboard focus, and open-form resizing from 320 through 1440 px. The 1280 px display was also tested at 2× and 4× device scales with 640 and 320 CSS pixels. With the viewport reduced to simulate an open keyboard, Save remained reachable with at least 112 px below it. Tapping six places on a phone row opened it without selecting it. File and choice removal targets measured at least 24 × 24 px.
- **Performance** (PERF-1/2). Delayed and out-of-order replies could not replace a newer result. Checked the active page and run every five seconds while visible, with one request at a time. Unchanged data kept focus and scroll. Hiding paused polling and returning refreshed the screen.

Axe-core 4.14.1 reported no violations across 86 checks of the five screens and their error, confirmation and progress states. Across the tested Pana surfaces, the minimum secondary text contrast was 5.15 to 1 in light and 6.65 to 1 in dark. The corresponding focus ring minima were 6.33 and 7.01 to 1. The local keyboard and touch checks used Chrome emulation. They do not measure a physical phone's keyboard or the host's own controls.

## Development evidence

The real host journeys are recorded separately in [CSV import and Back](https://github.com/juanelojga/pana-clay-replacement/issues/32#issuecomment-8047910876), [chat search](https://github.com/juanelojga/pana-clay-replacement/issues/36#issuecomment-8048013218), the [50-company trial](research-trial.md), [five sourced answers and fit scores](https://github.com/juanelojga/pana-clay-replacement/issues/46#issuecomment-8050012627) and [Stop, edit and Resume](https://github.com/juanelojga/pana-clay-replacement/issues/47#issuecomment-8050103089). Those tests used the Development versions identified in the reports.
