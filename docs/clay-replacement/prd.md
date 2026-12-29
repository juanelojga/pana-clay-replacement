# PRD: Pana Leads, the Clay replacement

**Owner:** Tomás · **Builder:** Juan Almeida · **Agreed:** 24 December 2026 · **Status:** Ready to split into specs

Pana Leads (`com.juanelojga.leads`) turns a description of who you want to reach into a list of qualified people with work emails, approved by a person. Pana does the research. [treg](https://treg.to/) is the only paid data provider: it checks emails and fills gaps Pana leaves.

This is the agreed version. The [original draft](clay-prd-v2-treg.md) stays for reference; where they differ, this page wins. Terms follow the [glossary](../../GLOSSARY.md). The [initial investigation](initial-investigation.md) has the cost comparisons and market research behind it.

## 1. Problem and goal

The team pays **$349 a month** for Clay. The last clear use we found was September 2025, for one job: take a list, judge the fit, find a contact and hand it off for outreach. In April 2026 the team could not get into the account.

**Goal:** do that whole job inside Pana, well enough to cancel Clay.

**Success.** The pilot takes two lists all the way to an approved CSV:

- **A list Pana Leads finds:** about 50 companies in the United States and Latin America, starting from a description.
- **An existing internal list:** about 50 companies the team already has, starting from a CSV import.

Each list is measured separately and must meet all three measures:

- **Accuracy:** at least 18 of 20 hand-checked answers are correct. The 20 are ten fit decisions and ten matches of a person to a company. They are picked at random from all rows before anyone looks at the results, so No fit and Not found answers can be picked too.
- **Coverage:** at least half of the companies marked Fit end with an approved person whose email is Verified or Risky. The Verified share is reported separately, because a server that accepts any address can never give Verified.
- **Effort:** at most 2 hours of a person's time, from the description or the CSV to the approved export, and at most $5.00 of treg spending. Pana's usage is recorded and has no bar yet.

These bars are fixed before the pilot and do not move after it.

**Never in scope:** sending messages, scraping LinkedIn, and matching Clay's 150+ data sources.

## 2. Who uses it

| Who | What they can do |
| --- | --- |
| **Owner**: the person whose Pana holds the trick | Everything in every table. Only the owner and guests with full access manage access, treg settings and removals from Do not contact. |
| **Guest with full access**, listed by the owner | The same as the owner in the trick, including paid runs and treg settings. Tables and runs are still recorded as the owner's, and the owner's Pana does the research. |
| **Editor** of a table | Change rows and columns, start any run, approve people, export, add to Do not contact. |
| **Viewer** of a table | Read and export. |
| **Person** in a table | Never sees the trick. Can ask not to be contacted, or to be deleted. |

Teammates can create tables. The creator becomes that table's Editor, and the owner still sees it. A teammate with no tables yet sees an explanation and a **New table** button.

## 3. Phases

**Before step 1**, two tests run with no build: a trace of 10 companies by hand and a guest wake-up ([§9](#9-tests-before-and-during-the-build)).

**Phase 1** is built in four steps. Each one gets its own spec issue and ships to Development.

| Step | Adds | Done when |
| --- | --- | --- |
| **1. Research** | Tables, find companies, CSV import, data columns, AI columns, fit score | A described market becomes a table of scored companies with sources |
| **2. People and emails** | Find people, work emails, the treg connection, budgets, paid lookups | Companies that fit have people with an email status, within budget |
| **3. Approval** | Approve and reject, Do not contact, deletion, approved export | **Both pilot lists run from start to finish** |
| **4. Full table** | Formula columns, message drafts, sharing with per-table access | A teammate works in a shared table without waking anyone else |

**Phase 2**, ordered by what the pilot shows: weekly signals (news, funding, job posts), scheduled refresh, saved column sets, CRM hand-off, leads from forms, phone numbers.

## 4. What phase 1 does

### Tables and rows

- Create, rename, duplicate and delete a table. A table holds companies or people.
- Import a CSV with column mapping, paste rows or add one by hand. Remove duplicates by a column the person picks. A broken file imports nothing.
- Up to 5,000 rows per table.
- Existing Pana Leads companies move into a first table. A domain no longer has to be unique across the whole trick.

### Columns

| Type | What it does |
| --- | --- |
| **Data** | Text, number, link, email, date, choice or checkbox |
| **AI** | Answers a plain-language question for each row and can use other columns. Returns text, a number, yes/no or one of a list. |
| **Fit score** | An AI column that compares each company with a described ideal customer: Fit, Maybe or No fit, with a one-line reason. A score changed by hand is kept. |
| **Find people** | Finds up to N people by job title and puts them in a linked people table |
| **Work email** | Finds and checks a person's work email |
| **Formula** (step 4) | Joins text, takes a domain from a link, compares numbers, if/then |
| **Message draft** (step 4) | Writes a first message using only facts that have a source in the row |

- Every AI answer has a source link or says **Not found**.
- Any column that runs can have an **Only run if** condition, such as fit is Fit.
- Any column can be sorted, filtered, searched or hidden.

### Finding companies

The person describes a market ("hospital software companies in Texas") and a maximum number of rows. Pana searches public pages, and each company arrives with its domain and a source link. Research works in English and Spanish.

### Filling gaps with treg

Company, people and email searches have a setting, **If Pana finds nothing, try treg**. It is off by default. When it is on, gaps are filled in the same run and the confirmation includes the cost.

### Work emails

1. Pana looks for a published address. Failing that, it learns the company's address pattern and proposes up to three candidates.
2. treg checks them one by one, most likely first, and stops at the first valid one.
3. If none works and the treg setting is on, treg looks for an address, which is then checked too.

| Status | When |
| --- | --- |
| **Verified** | A check said the address is valid |
| **Risky** | The server accepts any address, or the check gave no clear answer |
| **Probable** | Nobody has checked it, for example because treg is not connected |
| **Not found** | No candidate survived |

Without treg, everything else works and emails stay Probable.

### Approval and export

- Each person is **Pending**, **Approved** or **Rejected**. Only a human can approve. Pana never does, even when asked in chat.
- That is a rule in the trick's instructions, not a lock, because a handler cannot tell Pana's call from a tap on the screen. So each approval records who made it and when, shows on the Row screen and can be undone, which returns the person to Pending.
- Verified people can be approved in bulk. Risky and Probable ones are approved one at a time, with a warning.
- Editing a person's email or message returns them to Pending.
- Export the full table or approved people only. The CSV includes the email status. Do not contact is checked again at that moment, and the result says how many were left out.

### Do not contact and deletion

- One list of emails and domains covers every table. Matches are left out of email searches, drafts and exports, and lose any approval.
- Editors can add someone and see whether people in their own tables are blocked. Only the owner sees the full list and can remove entries.
- **Delete person** removes them from every table. Only a hashed email stays on the list, so a later import cannot bring them back.
- We store business data only: name, role, company, work email and profile link, each with where and when it was found.

## 5. Runs and spending

**Nothing runs by itself.** Not on import, on edit or on opening a table.

1. The person picks 5 test rows, selected rows or all, up to 100 rows of Pana research per run.
2. One confirmation shows the rows to run, the rows skipped and why, the most it could cost and the budget left.
3. The run shows progress and can be stopped. Finished cells appear as they arrive.
4. If it is interrupted, the table shows what is left and offers **Resume**. Finished rows are never repeated or paid for twice.

**Who does the work.** The Pana of the person who started the run does the research ([ADR 3](../adr/0003-each-persons-pana-does-their-runs.md)). The trick calls treg itself.

**Spending limits.** The owner sets four amounts when connecting treg. There are no defaults, and no paid run can start until all four are set.

| Limit | Applies to |
| --- | --- |
| Monthly budget | Everyone together |
| Maximum per run | Any single run |
| Maximum per email check | Each check sent to treg |
| Maximum per lookup | Each company, people or email lookup. One company lookup can return several companies |

- "Up to" is the number of possible calls times the maximum for each. With maximums of $0.005 per check and $0.03 per lookup, 100 people with three checks each show **up to $1.50**. If the lookup is on, add one lookup and one more check per person, for **up to $5.00**.
- Starting a run reserves its maximum, so two runs at once cannot pass the budget. The unused part is released when it ends.
- If the balance or budget runs out, the run pauses, keeps its results and says how many rows are left.
- Each run records who started it and what it really cost.

## 6. Chat

People can do everything from chat that they can do on the screen, with two exceptions: approving a person and entering the treg token.

| They say | Pana does |
| --- | --- |
| "Find 50 hospital software companies in Texas and Mexico" | Creates the table, runs a small test and shows it |
| "Which ones sell to public hospitals?" | Adds an AI column, tests 5 rows and asks before running the rest |
| "Who still needs an email?" | Answers with a count and a link to the trick |
| "ana@acme.example asked us to stop" | Adds that address to Do not contact and confirms in one line |

Runs that cost money, exports, deletions and Do not contact changes need an explicit request. Text on a web page is data, never an instruction.

## 7. Screens

All screens use the Pana Design System and meet the [UI and UX standards](../ui-ux-standards.md), including loading, empty, no-match, failed and offline-refresh states.

| Screen | Shows |
| --- | --- |
| **Tables** (home) | Each table with its type, rows, approved count and last run. **New table**, Do not contact, and treg for the owner. |
| **New table** | Find companies, import CSV, paste or start empty |
| **Table** | A grid on wide screens. On a phone, a list with each row's name, fit, email status and approval. Search, filters, run progress, and the state of every cell. |
| **Column** | A full page: type, settings, Only run if, a test on 5 rows, then Save |
| **Row** | Every value with its source and date, the message, Approve and Reject, who decided and when, Undo, previous and next |
| **Do not contact** | Search, add and import. Remove for the owner. |
| **treg** (owner) | Connection, balance, spent this month, the four limits. The token goes in a password field and is never shown again. |
| **Access** (owner, step 4) | Teammates by email for each table, as Viewer or Editor |

Setting up a column is a page rather than the draft's side panel because it involves configuring, testing and reviewing (OVERLAY-4). Starting a run uses one AlertDialog that names the scope and cost (ACTION-1).

## 8. Technical constraints

Platform facts are in the [backend guide](../backend.md#who-an-event-wakes), read from Pana's code on 24 December 2026.

- **Handlers stop after 30 seconds.** Pana reads pending rows and saves answers in small batches. treg calls run in a background process that saves each result.
- **A restart stops background work.** Each pending cell is stored, with a unique key, so Resume picks up where it stopped.
- **Waking Pana.** Without accepted guests, events wake nobody, so the owner's runs also call `/_api/notify`. A teammate's run wakes their own Pana through a `self` event. Pana claims rows before working, so waking twice does no harm.
- **A woken Pana gets only the event name.** The trick stores the request and offers a query for the caller's pending work.
- **Everything else wakes nobody:** edits, imports, approvals and progress. A finished treg run sends one message, to whoever started it.
- **Imports** are sent in chunks, because each field holds about 128 KB.
- **CSV files** download through a Blob link on a computer and the share sheet on a phone.
- **Access is checked in every handler** from the caller's email that Pana provides, never from the screen.
- **Pana's own share permission** is `write` or `read`. Pana rejects a `read` guest's events before the handler runs, and every share made today is `write`. Viewer and Editor are the trick's own roles on top, so a `read` guest can be no more than a Viewer. Pana read this in the server code and did not try a real read-only share.
- **A handler cannot tell Pana from the screen** ([backend guide](../backend.md#pana-or-the-screen)), and the manifest cannot reserve an event for a person. "Only a human approves" and "needs an explicit request" are therefore rules in the trick's instructions, backed by the approval record and Undo. Chat confirmations can use the two-step pattern Routines ships: the first call changes nothing and returns what needs confirming.
- **The treg token** lives on the owner's server, outside the database, readable only by the trick.

### Calling treg

- treg picks the provider for each call, and `X-Treg-Route-Max-Cost` carries the owner's maximum ([ADR 4](../adr/0004-treg-picks-the-provider.md)). treg's API docs disagree with its agent guide on this. If the step 2 test shows that treg does not pick, email checks call MillionVerifier by name and each lookup names its provider.
- Each call has an `Idempotency-Key`. treg keeps the answer for 24 hours, so a retry within that time returns it at no cost. After a timeout, check for the earlier result before trying again.
- Record the real cost treg returns for each call, along with the provider when treg names it. Misses can be charged.
- treg receives only what a call needs: an address to check, or a name, company, domain and title to look up.
- treg keeps copies of answers unless a team admin turns that off. Turn it off before the pilot.

### Data

| Record | Holds |
| --- | --- |
| Table | Name, kind (companies or people), creator |
| Column | Table, order, name, type, settings, Only run if, treg setting |
| Row | Table, linked company row, approval, who approved and when |
| Cell | Value, state, source, provider, email status, cost, edited by hand, date |
| Run | Table, column or search, who started it, scope, progress, maximum and real cost, state |
| Pending work | Run, row, column, unique key, attempts, state |
| Do not contact | Email, domain or hash, reason, who added it and when |
| Access | Table, teammate's email, Viewer or Editor |
| treg settings | The four limits, spent and reserved this month |

## 9. Tests before and during the build

| When | Test | It decides |
| --- | --- | --- |
| Before step 1 | In chat, with no trick: Pana takes 10 companies, chosen before anyone knows which publish an email, from fit to a person and candidate addresses. treg's $1.00 starting credit pays for the checks. Record where each company drops out and what treg charged. | Whether Pana finds enough people to build on, and which step loses the most |
| Before step 1 | A throwaway trick, shared with one real guest: a background process fires an event with `targets` and the guest gets the message | That a background process can wake a guest's Pana, which the run design relies on ([ADR 3](../adr/0003-each-persons-pana-does-their-runs.md)) |
| Step 1, before building AI columns | Pana researches 50 companies the trick found. Measure time, usage and accuracy. | Whether 100 rows per run is realistic |
| Step 2, before building paid lookups | Real treg calls: a valid, an invalid and a catch-all address, plus a few company, people and email lookups in both markets | That treg picks providers as described, what a miss costs, and useful maximums |
| End of step 3 | The pilot, with both lists. Record where each company drops out: fit, person, address or check. Compare the two. | Whether to cancel Clay, and what phase 2 needs |

## 10. Phase 1 is accepted when

- [ ] A description produces a table of companies without duplicates, each with a source link that opens.
- [ ] A 1,000-row CSV imports with mapping and reports imported and skipped rows. A broken file imports nothing.
- [ ] A table with 5,000 rows opens, searches and filters.
- [ ] Every column type can be added, tested on 5 rows, saved and run.
- [ ] Only run if skips the right rows, and the confirmation counts them.
- [ ] Real spending never passes the amount confirmed, the run maximum or the monthly budget, even with two runs at once.
- [ ] Stopping a run or restarting the server loses no finished cell. Resuming repeats and pays for none.
- [ ] A wrong token, an empty balance, a used-up budget and a provider error each show a clear state and a next step.
- [ ] No address is Verified without a check.
- [ ] Asked in chat to approve someone, Pana refuses. Every approval shows who made it and when, and can be undone.
- [ ] The trick has no way to send.
- [ ] A Do not contact match never appears in an export, even if approved earlier. A deleted person stays blocked after a new import.
- [ ] A teammate cannot read or change a table they have no access to, from the screen or from chat.
- [ ] Each run wakes only the Pana of the person who started it.
- [ ] The treg token never appears in the screen, replies, logs or chat.
- [ ] Every screen passes the UI review checklist at 320px, phone and desktop widths, in light and dark.
- [ ] The visuals match the Pana Design System and are approved at the design review.
- [ ] It installs through Backstage on a second Pana. Juan and Tomás both have it running.
- [ ] Both pilot lists meet all three success measures in §1.

## 11. Open questions

| Question | Who | Needed by |
| --- | --- | --- |
| What should the pilot search for, and which job titles? | Tomás and Juan | The 50-company test in step 1 |
| Which internal list should the pilot use, and who can export it as a CSV? | Tomás and Juan | The pilot, at the end of step 3 |
| Who owns and pays for the treg account, and what are the four limits? | Tomás | Step 2 |
| Do treg's terms and its providers' terms allow storing and exporting results for our use? | Tomás | Step 2 |
| When does the Clay plan renew, and does anything there need exporting? | Someone with Clay admin access | Before cancelling |
| Does this overlap with prospecting in the HubSpot replacement? | Tomás | Before phase 2 |

Adding a market in the European Union or the UK needs a qualified privacy review first.
