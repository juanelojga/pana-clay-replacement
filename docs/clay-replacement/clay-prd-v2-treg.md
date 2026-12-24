# PRD: Pana Leads (working title, Clay replacement)

**Owner:** Tomás · **Builder:** Juan Almeida (paired via Squad Match) · **Source:** Clay research, 22 Dec 2026 (`clay-research.md`)
**Status:** Draft for review. The name is a placeholder. No review or launch date is set.

## 1. Problem and goal
Turbo / Palo Alto Collaboration Company pays **$4,188/yr** ($349/mo) for Clay. In 2025 we used it for one job: take a list of leads, let AI judge the fit, find a contact, and hand it off for outreach. The last clear use we found is September 2025. In April 2026 Ethan could not get into Clay, and his agent used Hunter and Apollo instead. As part of **Unsaascribe**, we replace it with a Pana trick.

**Goal:** a trick that takes a list from "raw names" to "qualified, contactable and approved", built on our Design System and shipped through Backstage, good enough to cancel Clay.

**Non-goal:** matching Clay feature for feature, or its data coverage. Clay connects to [150+ data and AI providers](https://university.clay.com/docs/actions-data-credits). A trick cannot copy those databases, so Pana finds companies, people and likely emails on the public web, and one provider, [treg](https://treg.to/), verifies the emails (§6).

## 2. Users
- **List owner** (Turbo team member, on their own Pana): imports or builds lists, runs columns, approves contacts, exports.
- **Teammate** (another Pana user the trick is shared with): works on the same tables. The MVP has no roles: anyone with access can edit.
- **Lead** (external, never sees the trick): the person in the table. Has the right not to be contacted and to be deleted.

## 3. Reference: Clay core (public docs, summarized)
Clay is a **table where each column can do work**. Every table starts from a [source](https://university.clay.com/docs/sources): a CSV, a company or people search, a CRM or a webhook. [Columns](https://university.clay.com/docs/table-columns-overview) hold plain data or run something. A [work email waterfall](https://university.clay.com/docs/work-email-waterfall) tries providers in order and stops at the first valid result. [AI columns](https://university.clay.com/docs/ai-in-clay), including Claygent, research the web, classify and write. [Conditional runs](https://university.clay.com/docs/conditional-runs) skip rows that do not qualify. Clay also has [signals](https://university.clay.com/docs/signals), an email sequencer, CRM sync, [functions](https://university.clay.com/docs/functions), [workflows](https://university.clay.com/docs/workflows), [audiences](https://university.clay.com/docs/audiences) and ads.

[Current plans](https://www.clay.com/pricing), billed monthly: Free, Flex $50, Launch $185, Growth $495. Usage runs on [two meters](https://university.clay.com/docs/actions-data-credits), Data Credits and Actions. Our $349 matches none of these, so we are probably on a legacy plan, and [you cannot return to a legacy plan after leaving it](https://university.clay.com/docs/legacy-plans).

### How we picked the core
A feature is core when Clay's docs treat it as central **and** users say they use it, or when our team used it.

| Feature | In Clay's docs | Users | Our team | Decision |
|---|---|---|---|---|
| Table, CSV in and out, dedupe | [Yes](https://university.clay.com/docs/sources) | [The CSV is the whole workflow](https://www.reddit.com/r/Data_Enrichment/comments/1ye7li8/) | Yes, 2025 | **Core** |
| AI research and scoring | [Yes](https://university.clay.com/docs/ai-in-clay) | ["where Clay really pulls ahead"](https://www.reddit.com/r/buildinpublic/comments/1y9zfje/) | Yes, our main use | **Core** |
| Work email waterfall | [Yes](https://university.clay.com/docs/work-email-waterfall) | [Praised for coverage](https://news.ycombinator.com/item?id=45794597) | Yes, with weak results | **Core**: Pana guesses, treg verifies |
| Filter first, run only if | [Yes](https://university.clay.com/docs/conditional-runs) | [Filtering late burned credits](https://www.reddit.com/r/Data_Enrichment/comments/1ye7li8/) | Yes, fit before contact | **Core** |
| Find people at a company | [Yes](https://university.clay.com/docs/find-people-overview) | [One or two decision makers per company](https://www.reddit.com/r/Data_Enrichment/comments/1ye7li8/) | Yes, lists per customer profile | **Core**, small version |
| Run limits and cost preview | [Partly](https://university.clay.com/docs/clay-credit-conservation) | [Most repeated complaint we read](https://www.reddit.com/r/techsales/comments/1sahaaq/) | No evidence | **Core**: where we beat Clay |
| Email sequences | [Yes](https://www.clay.com/pricing) | Often done in another tool | Smartlead, inactive by Jan 2026 | Optional |
| Signals, CRM sync | [Yes](https://university.clay.com/docs/signals) | Mentioned less | One website-visitor test | Optional |
| Audiences, ads, workflows, phones | [Yes](https://university.clay.com/docs/audiences) | Mostly larger teams | No evidence | Out |

Team evidence, with dates and links, is in `clay-research.md` §5.

## 4. Scope
### Core (MVP, date not set)
1. **Tables** in the trick GUI: create, rename, duplicate and delete. A table holds companies or people.
2. **Import and add rows:** CSV upload with column mapping, paste, or add by hand. **Dedupe** on a chosen column (domain, email or profile URL).
3. **Data columns:** text, number, URL, email, date, select, checkbox. Sort, filter, search, hide.
4. **AI column:** a plain-language instruction that can use other columns, e.g. "Does {{company}} sell to hospitals?". Output: text, number, yes/no or one of a list. Every answer carries a **source link** and can be "Not found". Pana does the research.
5. **Fit score:** an AI column preset. The owner describes the ideal customer; each row gets Fit / Maybe / No fit and a one-line reason.
6. **Formula column:** simple rules without AI (join text, get domain from URL, if/then, compare numbers).
7. **Find companies and people:** Pana searches public pages and directories, with no fee per result. Companies: from a plain description ("hospital software companies in Texas"), up to N rows with a source link each. People: for a company row, up to N people by job title. Each person becomes a row in a people table, linked to its company.
8. **Work email column:** two steps, stops at the first verified result.
   - (a) **Pana, free:** looks for the person's published address, or for published addresses at the company to learn its real pattern, then builds up to 3 candidates.
   - (b) **treg, paid per check:** verifies the candidates one by one, most likely first.
   - Status: **Verified** (treg says valid), **Risky** (the company's server accepts any address, or the check gave no clear answer), **Probable** (not checked), **Not found**. Without treg connected, step (a) still runs and addresses stay Probable.
9. **Only run if:** any AI, people or email column can have a condition, e.g. fit = Fit.
10. **Run control:** nothing runs by itself. The owner picks 5 test rows, selected rows or all. Before running, the trick shows the row count, the most it could cost in dollars and the monthly budget left. Finished cells are never re-run unless asked. A run can be stopped.
11. **Message draft and approval:** an AI column preset that writes a first message. Each row is Draft, Approved or Rejected. Only a person can approve. **The MVP never sends.**
12. **Do not contact:** a shared list of emails and domains. Matches are excluded from email finding, drafts and exports. "Delete this person" removes their data from every table.
13. **CSV export:** full table, or "approved only" for outreach. Both leave out Do not contact matches.
14. **Agent access:** Pana can list tables, read rows, add columns and start runs through trick queries and events.
15. **Targeted notifications:** each event wakes only the Pana that has to act (§5.5).

### Optional (open questions / phase 2)
- **More from treg:** finding companies, people or emails when Pana finds nothing, plus funding, hiring signals or phones. Same account, priced per call. In the MVP treg only verifies.
- **Send by email:** from the owner's connected mailbox, small batches, each batch approved, with an opt-out in every message.
- **CRM hand-off:** push approved rows to our HubSpot replacement.
- **Signals:** watch companies weekly for news, funding or job posts.
- **Refresh on schedule:** re-run chosen columns weekly or monthly.
- **Webhook in:** receive leads from Panaforms or a website.
- **Saved recipes:** reuse a set of columns in another table.
- **Roles:** viewer and editor per table.
- Phone numbers, LinkedIn data, technology lookup.

## 5. UX: interface and user flows
Written instructions, no mockups. All UI uses the Design System (`com.turbo.paco-template`). Items marked *(Optional)* follow §4 Optional and are not in the MVP.

### 5.1 General UI rules
- Dense and compact: small buttons, tight rows, no oversized cards. Works at 390px wide and scales to desktop. On a phone the table scrolls sideways inside its own area with the first column fixed; the page never does.
- Prefer **segmented controls** over stacks of toggles (e.g. rows All | Fit | Approved; run on 5 test rows | Selected | All).
- **Back** always works and restores filters, scroll and selection. The Pana app already draws the header and the Back button, so the trick does not add its own. Every screen can reach the Tables list. No dead ends.
- Every data screen defines four states: **idle** (content), **loading** (skeleton rows), **error** (one line + Retry), **empty** (one line + one primary action).
- **Every cell shows its state:** empty, queued, running, done, not found, failed, skipped. Failed cells say why and offer Retry. An empty provider answer is "Not found", never a silent blank.
- Destructive actions (delete table, column or person) ask for a one-line confirmation. Edits save automatically with a small "Saved" indicator.
- The treg token goes in a password field and is never shown again.

### 5.2 Screen inventory
1. **Tables list (Home).** One compact row per table: name, type (Companies / People), row count, approved count, last run, updated date. Search by name. Primary action: **New table**. Row menu: Open, Duplicate, Export, Delete. Links to Do not contact and treg connection.
   - *Empty state:* "No tables yet. Import a CSV or ask Pana to build a list." Button: **New table**. One example chat prompt.
   - *Error:* "Couldn't load your tables." Retry.
2. **New table.** Segmented: **Import CSV | Paste | Find companies | Start empty**. Find companies: a description and a maximum number of rows, then the run confirmation. CSV: file picker, column mapping, "Remove duplicates by" selector, first 5 rows preview, **Import**.
   - *Loading:* progress with rows imported. *Error:* names the row and the problem; nothing is imported halfway.
3. **Table view.** The main screen.
   - *Toolbar:* search, filter, segmented view (All | Fit | Approved), **Add column**, **Run**, **Export**.
   - *Grid:* header shows column name, type icon and a small progress count (e.g. 42/50). Row checkboxes for bulk actions: Run, Approve, Reject, Delete, Do not contact.
   - *Run bar:* while running, shows done / total, failures and **Stop**.
   - *Empty state:* "This table has no rows." Buttons: **Import CSV**, **Add row**.
   - *Loading:* skeleton grid. *Error:* "Couldn't load this table." Retry.
4. **Add / edit column.** Side panel on desktop, full-screen sheet on mobile. Pick a type: Data | AI | Fit score | Formula | Find people | Work email | Message draft. Then its settings, output type, **Only run if**, and **Test on 5 rows**, which shows results in the panel before saving.
   - *Empty:* a new AI column shows two example instructions. *Loading:* the test rows show "Working". *Error:* a bad reference names the missing column; the panel stays open.
5. **Run confirmation.** Rows to run, rows skipped and why, the most it could cost in dollars, budget left. Runs done only by Pana say "No provider cost". Buttons: **Run**, Cancel.
   - *Loading:* "Counting rows". *Empty:* "Nothing to run: every row is done or skipped." *Error:* "Couldn't check the budget." Retry; Run stays disabled.
6. **Row detail.** Every field with its value, source link, provider and date. The message draft is editable, with **Approve** and **Reject**. Actions: Do not contact, Delete person. Prev / Next row.
   - *Empty:* "Nothing found for this row yet." Button: **Run**. *Loading:* skeleton fields. *Error:* one line + Retry.
7. **Do not contact.** Search, list of emails and domains with reason, who added it and when. Deleted people show as "Deleted person", without the address. **Add**, Import CSV, Remove (with confirmation).
   - *Empty state:* "Nobody here yet. Add anyone who asks not to be contacted." *Loading:* skeleton rows. *Error:* Retry; exports stay blocked until the list loads.
8. **treg connection.** Connected / Not connected, balance left, spent this month, monthly budget, link to its pricing. Actions: Add token, Replace, Remove, Edit budget, Top up (opens treg).
   - *Empty state:* "treg is not connected. Everything else works. Emails will show as Probable until you connect it." *Loading:* "Checking token". *Error:* "This token was rejected."
9. ***(Optional)* Signals.** Watched companies, what changed, date and source.

### 5.3 The lead's side
The lead never opens the trick, but the product has to treat them properly.
- **Only business data:** name, role, company, work email, public profile URL. No personal email, home address, personal mobile or sensitive data.
- **Origin is kept:** each value stores where it came from and when, so we can answer "where did you get my data?".
- **Opt-out:** one action adds the person to Do not contact, from the GUI or chat. It applies at once to every table.
- **Deletion:** removes the person everywhere. We keep only the scrambled (hashed) email in Do not contact, so a later import cannot bring them back.
- **Drafts:** a person approves each one. A draft may only use facts that have a source in the row.
- *(Optional, when sending exists)* Every email names the sender, includes a postal address and a working opt-out.

### 5.4 User flows
Each flow lists steps and the expected result.

**F1. Create the first table from a CSV**
1. Owner opens the trick, sees the empty Tables list, taps **New table** → Import CSV.
2. Maps columns, picks "Remove duplicates by: domain", checks the preview, taps **Import**.
→ Table opens with the rows. A line says "212 imported, 8 duplicates skipped". It persists after reload.

**F2. Build a table from chat**
1. Owner: "Make a table with these 30 companies and check which ones sell to hospitals."
2. Pana creates the table and the AI column, runs 5 test rows and replies with a one-line result and the trick card.
3. Owner: "Looks good, run the rest."
→ The remaining rows run. Pana does not start the full run without that yes.

**F3. Add an AI column**
1. **Add column** → AI → write the instruction, insert columns with "/", choose the output type.
2. **Test on 5 rows** → read answers and sources, adjust the instruction, save.
3. **Run** → All → confirm.
→ Each cell shows an answer with a source link, or "Not found".

**F4. Score fit**
1. **Add column** → Fit score → describe the ideal customer in two or three sentences.
2. Test, save, run on all rows.
→ Each row shows Fit / Maybe / No fit with a reason. The Fit view shows only those rows. Changing a score by hand is kept on later runs.

**F5. Find people at the companies that fit**
1. In the companies table: **Add column** → Find people. Titles: "Head of Operations, COO". Max 2 per company. Only run if: fit = Fit.
2. Run confirmation says "38 companies to run, 174 skipped (not Fit)". Confirm.
→ A linked people table is created or updated. No duplicates. Companies with nobody found say "Not found".

**F6. Find work emails**
1. In the people table: **Add column** → Work email.
2. The confirmation shows the most it could cost and the budget left, e.g. "100 people, up to 3 checks each: up to $0.60". Confirm.
3. Pana builds the candidates, then the trick sends them to treg.
→ Each row shows an email with its status, where the address came from and who checked it. The search stops at the first verified result. A guessed address is never marked Verified without a check.

**F7. Run out of budget or balance**
1. During a run, the monthly budget is reached, the treg balance runs out, or treg limits requests.
2. For a request limit, the trick waits and retries. For budget or balance, the run pauses.
→ Finished rows are kept. The run bar says "Paused: monthly budget reached. 61 rows left." Those rows keep their Probable address. Resuming does not repeat or re-charge finished rows.

**F8. Fix failed rows**
1. The run bar shows "3 failed" → tap to filter them.
2. Read the reason, then **Retry failed**.
→ Only those three rows run again.

**F9. Draft and approve messages**
1. **Add column** → Message draft → describe the tone and offer. Only run if: email status = Verified.
2. Open a row, check facts against their sources, edit, tap **Approve** or **Reject**. Bulk approve asks "Approve 12 messages?" and shows the list.
→ Status and who approved are stored. Editing an approved message returns it to Draft. Nothing is sent.

**F10. Export approved contacts**
1. **Export** → segmented: Full table | Approved only.
2. The trick checks Do not contact again at that moment.
→ Downloads `<table>-approved-<date>.csv`. A line says "24 exported, 2 excluded (do not contact)".

**F11. Someone asks not to be contacted**
1. Owner in chat: "ana@acme.com asked us to stop." Or row menu → **Do not contact**.
2. Pana confirms in one line.
→ The address is excluded from every table's future email runs, drafts and exports. Any approval for that person is withdrawn.

**F12. Delete a person's data**
1. Row detail → **Delete person** → the confirmation names the tables affected.
→ Their data is gone from every table. The scrambled email stays in Do not contact.

**F13. Work on a shared table**
1. A teammate opens the shared trick and runs an AI column.
2. Their own Pana does the work, not the owner's.
→ Both see the results. Nobody else's Pana wakes up.

**F14. Delete a table**
1. Row menu → **Delete** → the confirmation states the row count and suggests exporting first.
→ The table and its runs are removed. Do not contact is kept.

**F15. *(Optional)* Weekly signals** — choose companies and what to watch. Once a week, the person who set it up gets one summary, only if something changed.

### 5.5 Chat integration
- **Read (MVP):** "how many Fit companies do I have in Hospitals?", "who still needs an email?", "summarize the top 10". Pana answers with counts and links the trick card.
- **Write (MVP):** Pana can create tables, add rows and columns, and run test rows on request. Full runs that cost money, approvals, exports, deletions and Do not contact changes need the owner's explicit ask. Pana never approves a message on its own.
- **Targeted notifications (MVP, requirement from Adolfo):** every event in `manifest.json` declares `notify`, so only the Pana that has to act wakes up:

| Event | Who wakes | Why |
|---|---|---|
| Start an AI, fit, companies, people or draft run | `self` | The Pana of whoever tapped Run does the work |
| Start an email run | `self` | That Pana builds the candidates. The trick then calls treg by itself |
| Edit, sort, filter, approve, reject, import | `none` | Nothing for a Pana to do |
| AI run finished, paused or failed | `none` | The Pana doing the work already knows and tells its person once |
| Email run finished, paused or failed | Only whoever started it (`targets`) | One message per run, never per row |
| treg token rejected or balance empty | `owner` | Only the owner can fix it |

- **For Juan to check:** `targets` always skips whoever fired the event. Email runs finish in the background on the owner's server, so a run started by the owner needs another way to wake the owner. The same applies to a rejected token or an empty balance.
- A woken Pana learns only the event name. The trick stores the request with the caller's email and offers a query for "my pending work".
- *(Optional)* **Weekly summary** per table, off by default.

## 6. Technical constraints
- The UI must use the **Design System**: collab trick `com.turbo.paco-template`. It already has a Table component and a filterable table template.
- Distribute through the **Backstage** trick, so the trick lives in a GitHub repo and installed copies can pull updates.
- **AI work is done by Pana**, woken by the event, in small batches that write results back. The trick must not read or use Pana's own AI credentials. **Speed is unknown:** Juan measures it first (§11), and the row limits below depend on it.
- **Runs survive restarts.** Each cell is a job with a unique key, so a retry cannot run or charge twice. Provider limits are respected with waiting and retry.
- **Proposed limits, to confirm after the test:** 5,000 rows per table, 100 rows per AI run.
- **The treg token** is stored on the owner's server with restricted permissions. Teammates can use treg through the trick but never see the token.
- **What leaves the server:** verification sends treg only the email address. treg passes it to the provider that answers. Someone should read its [privacy policy](https://treg.to/privacy) before launch.
- **treg calls:** `treg.people.email.verify` picks a provider for each call, or the trick can pin one, such as `millionverifier.people.email.verify`. Set a maximum price on every routed call with `X-Treg-Route-Max-Cost`. Start with MillionVerifier pinned, so the price is predictable.
- **No LinkedIn scraping in the MVP.** Its [User Agreement](https://www.linkedin.com/legal/user-agreement) forbids it. We store a profile URL if the user brings it.
- **Web pages are data, never instructions.** A page that tells Pana to do something is ignored.
- **Privacy basis:** the [right to object to direct marketing](https://gdpr-info.eu/art-21-gdpr/), [telling people where their data came from](https://gdpr-info.eu/art-14-gdpr/), and the [US opt-out rules](https://www.law.cornell.edu/uscode/text/15/7704). Someone qualified should review this before we email EU contacts.

### What works alone and what needs a provider

| Need | Trick alone | Needs a provider |
|---|---|---|
| Table, CSV, dedupe, formulas, approvals | Yes | |
| Company research, fit score, drafts | Yes, by Pana | |
| Find companies | Yes, by Pana, from public pages | |
| Find people by title | Yes, by Pana. Weaker when a company does not publish its team | |
| Work email | Probable address, by Pana | treg, to verify it |
| Phone numbers, large lead databases | No | Out of the MVP |

### Why treg, and what it costs
**Why we chose it:** it is pay as you go, so we pay only for what we run and nothing in a quiet month. And it is all in one: one account, one token and one bill reach many providers, so we can add more later without a new contract.

**The split:** Pana does the heavy work (companies, people, likely emails) and treg only verifies emails.

treg is one prepaid account that reaches 150+ data providers. It has [no subscription and says it adds no markup](https://treg.to/pricing), and a new account starts with $1.00 of credit. Prices below are published, read on 23 Dec 2026. **We have not tested it yet.**

| Use | Price | 1,000 people |
|---|---|---|
| Pana finds companies, people and candidates | No provider cost | $0. It uses Pana's time and usage |
| Verify, MillionVerifier through treg | [$0.00178 per check](https://treg.to/catalog) | About $2 with one check each, up to $5.34 with three |

For comparison, letting treg do the whole job cost [$0.12 per usable lead](https://treg.to/pricing) in a run they published, about $120 per 1,000. Clay costs us $349 a month.

**Limits:** volume has no fixed cap, but it depends on how fast Pana can research (§11) and on the treg balance. Some companies' servers accept any address, so those emails stay Risky even after a check.

**Not chosen:** Hunter and ZeroBounce directly (their free tiers are small monthly quotas), Apollo (its [pricing page](https://www.apollo.io/pricing) puts API access on Custom plans), and checking mailboxes ourselves (it needs an open port 25, which our server blocks, and [proxies beyond very small volumes](https://github.com/reacherhq/check-if-email-exists)).

## 7. User stories
1. As a list owner, I import a CSV of companies and get a clean table without duplicates.
2. As a list owner, I ask a question about every company and see each answer with its source.
3. As a list owner, I see which companies fit before I spend anything on contacts.
4. As a list owner, I find the right person and a verified work email for the companies that fit.
5. As a list owner, I know what a run could cost before I start it.
6. As a list owner, I approve every message myself and export only what I approved.
7. As a list owner, I ask Pana "who still needs an email?" and get an answer.
8. As a teammate, I run a column without waking anyone else's Pana.
9. As a lead, I ask not to be contacted and it is respected everywhere.
10. *(Phase 2)* As a list owner, I send approved messages from my own mailbox.

## 8. Acceptance criteria (MVP)
- [ ] I can create, rename, duplicate and delete a table. Changes persist after reload.
- [ ] A 1,000-row CSV imports with mapping and dedupe, and reports imported and skipped counts. A broken file imports nothing.
- [ ] Every column type in §4 Core items 3 to 8 and 11 can be added, tested on 5 rows, saved and run.
- [ ] Every AI answer has a source link that opens, or says "Not found". On 20 rows checked by hand, at least 18 are right (proposed bar).
- [ ] "Only run if" skips the right rows, and the run confirmation counts them correctly.
- [ ] Nothing runs on import, on edit or on opening a table.
- [ ] The confirmation shows the maximum cost in dollars. Real spend never goes above it or above the monthly budget.
- [ ] Stopping a run, or restarting the server mid-run, loses no finished cells. Resuming repeats and re-charges none.
- [ ] A provider error, limit or empty answer shows a clear state in the cell. Tested with a wrong token, an empty treg balance and an exhausted budget.
- [ ] The email column stops at the first verified result and shows where the address came from and who checked it. A guess is never shown as Verified without a check.
- [ ] With treg not connected, companies, people and Probable emails still work and nothing is charged.
- [ ] Find companies returns rows with a source link that opens, without duplicates.
- [ ] No message can be approved by Pana. Editing an approved message returns it to Draft. The trick has no send action.
- [ ] A Do not contact address never appears in any export, even if it was approved earlier. Deleting a person removes them from every table, and re-importing them keeps them blocked.
- [ ] With two Panas sharing the trick, each event in §5.5 wakes only the Pana listed. Tested for every event.
- [ ] The treg token never appears in the GUI, queries, logs or chat.
- [ ] Every screen in §5.2 has idle, loading, error and empty states. Back restores filters and scroll. No dead ends.
- [ ] Usable at 390px wide with no sideways page scroll, in light and dark.
- [ ] The visuals match the Design System and are approved at the design review.
- [ ] Trick queries return tables and rows, documented in SKILL.md with what a woken Pana does for each event.
- [ ] Installable through Backstage on a second Pana. Juan and Tomás both have it running.
- [ ] One real internal list goes end to end: import, fit, people, email, draft, approval, export.

## 9. Data model sketch
```
Table      { id, name, kind: company|person, dedupe_column_id, created_by,
             created_at, updated_at }
Column     { id, table_id, order, name, type: data|ai|fit|formula|people|email|draft,
             output_type, config: {instruction, formula, titles, max_results},
             run_if, hidden }
Row        { id, table_id, parent_row_id?, person_key?, created_at }
Cell       { row_id, column_id, value,
             state: empty|queued|running|done|not_found|failed|skipped,
             email_status?: verified|risky|probable, source_url, provider,
             cost_usd, error, edited_by_hand, updated_at }
Run        { id, table_id, column_id?, kind: column|find_companies, requested_by, scope, total, done, failed,
             max_cost_usd, used_cost_usd,
             state: running|paused|stopped|done, started_at, ended_at }
Job        { id, run_id, row_id, column_id, unique_key, attempts, state }
Approval   { row_id, column_id, status: draft|approved|rejected, by, at }
Suppressed { id, kind: email|domain, value_or_hash, reason, added_by, added_at }
Provider   { id: treg, status, balance_usd, monthly_budget_usd,
             used_this_month_usd, resets_at }
```
Storage: SQLite in the trick's app_support directory. `person_key` is the lowercased email, or the profile URL if there is no email. It is how deletion finds the same person in every table. The treg token lives outside the database.

### Run history data
- Each Run keeps who started it, how many rows ran and the dollars spent, so we can compare the real cost with Clay.
- Deleting a person also removes their values from cells and jobs. Run totals stay, with no personal data.

## 10. Open questions
1. **Does anyone use Clay today, and for what?** The last clear use we found is September 2025. In April 2026 the team could not even get in. If nobody uses it, should we cancel now and build only what the next outreach needs? Jeremy is the best person to ask.
2. **What is in our Clay workspace?** Someone with admin access should check the plan, renewal date, credits used and tables worth exporting. Leaving a legacy plan is one-way.
3. **What did Juan find?** He told Tomás on 22 Dec that he had done his own research and had questions. This draft does not include it.
4. **Overlap with the HubSpot replacement:** it also covers sourcing prospects. Is this a separate trick, or the enrichment part of that one?
5. How many contacts a month do we need? It sets the treg budget: about $2 to $5 per 1,000 people.
6. Who owns and pays the treg account, and what is the monthly budget?
7. Which countries will we contact? It changes the privacy rules and the providers.
8. After export, where do messages go? Smartlead was inactive by January 2026.
9. Should teammates see all tables, or only the ones shared with them?
10. What is the name?

## 11. Timeline
No dates are agreed for this trick. The wider campaign aims to finish before year-end ([Granola, 4 Dec](https://notes.granola.ai/d/not_z3a5um905k3vgk)); whether that applies to Clay is not confirmed. The order below is a proposal.

| Date | Milestone |
|---|---|
| To set | Answer open questions 1 to 3. Merge Juan's research. Agree the scope. |
| To set | **Speed test:** Pana researches 50 real rows. Measure time, accuracy and usage, then fix the row limits. |
| To set | **treg test:** 10 real companies with the free $1.00. Measure people found, emails verified, risky and wrong, and real cost. |
| To set | First review: table, CSV, AI column, fit score, Design System look. |
| To set | Second review: companies, people, emails, run control, approvals, Do not contact, notifications. |
| To set | **Live internally** through Backstage, with one real list end to end. |
| After | Export what we need from Clay, then cancel it (Unsaascribe). Phase 2 prioritization. |
