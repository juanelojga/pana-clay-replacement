# Pana tricks

The words used to build **Tricks** for **Pana** in this repo. Seeded from the repo's docs; `domain-modeling` adds terms as grilling sessions resolve them.

## Language

### The platform

**Pana**:
The personal AI agent a **Trick** runs inside. It talks with the person in chat and shows a **Trick**'s **GUI** next to it.
_Avoid_: the bot, the assistant

**Trick**:
An app inside **Pana**: a folder holding a **Manifest**, a **Trick SKILL.md**, **Handlers** and a **GUI**.
_Avoid_: plugin, extension, app (on its own)

**Backstage**:
The service that installs **Tricks** from this repo onto a **Pana**, one **Channel** per branch.

**Channel**:
Which build of a **Trick** a **Pana** runs: Production (from `main`), Development (from `release/next`) or Preview (any other branch, installed as `<id>.beta`).

### Inside a trick

**Manifest**:
The `manifest.json` of a **Trick**, and the source of truth for its **Handlers**.

**Handler**:
A named entry point of a **Trick** that the agent and the **GUI** both call. Every **Handler** is an **Event** or a **Query**.

**Event**:
A **Handler** that changes data, with typed fields. After every **Event**, **Pana** tells the **GUI** that data changed.
_Avoid_: action, command, mutation

**Query**:
A **Handler** that reads data, with params that arrive as strings.
_Avoid_: getter, fetch

**Overview**:
The cheap row-count **Query** every **Trick** keeps, used as a smoke test.

**Trick SKILL.md**:
The instructions that tell **Pana** what each **Handler** does and when to use it, in the words a person would say.

**GUI**:
The screen **Pana** shows for a **Trick**, built from the Svelte source in `ui/` into `gui/`.
_Avoid_: frontend, UI (for the built screen)

**Mock SDK**:
The fake **Pana** the **GUI** runs on in development. It gives the same replies and errors as the real **Handlers**.

**Pana Design System**:
The components, tokens and templates every **GUI** is built from.

### The flow

**Spec**:
The GitHub issue that describes one **Trick**, or one change to it, after a grilling session.

**Ticket**:
One vertical slice of a **Spec**: a GitHub sub-issue that usually delivers one **Handler** end to end.

### Pana Leads

**Company**
An organization in a **Table**, identified there by its **Company domain**. The same **Company** can appear in several tables. Different companies can share a display name.

**Company domain**
The website hostname of a **Company**, entered directly or taken from a website URL. Capitalization, a leading `www.` and a final dot make no difference. Other subdomains stay distinct.

**Table**
A list of companies or of people that a person builds in Pana Leads, made of rows and **Columns**.
_Avoid_: list, sheet, workbook

**Column**
One typed attribute of every row in a **Table**. It either holds data or does work, such as research, to fill its cells.
_Avoid_: field, enrichment

**Formula**
A **Column** that calculates its value from the current row. It has no **Run** or source of its own.

**Message draft**
A **Column** on a people **Table** for a first message and the sourced facts behind it. Changing its text returns a decided **Person** to Pending. Pana Leads cannot send it.

**treg**
The only paid data provider Pana Leads uses, for checking emails and for lookups **Pana** could not answer.
_Avoid_: enrichment provider, waterfall

**Run**
One request to fill cells or find rows in a **Table**, started by a person and carried out by that person's **Pana**, by **treg** or by both.
_Avoid_: job, enrichment, workflow

**Starter**
The person who started a **Run**. The completion report goes to the starter even after someone else resumes the run.

**Worker**
The person whose **Pana** can claim and save the remaining work in a **Run**. The **Starter** is the first worker. An **Editor** who resumes the run takes over.

**Person**
Someone at a **Company** who may be contacted. Each **Person** is Pending, Approved or Rejected, and only a human decides.
_Avoid_: lead, prospect, contact

**Email status**
How sure we are of a **Person**'s work email. Verified: a check confirmed it. Risky: the check was unclear or the server accepts any address. Probable: nobody has checked it. Not found: there is no address.

**Do not contact**
The one list of emails and domains that no **Table** may research, draft for or export.
_Avoid_: blocklist, suppression list, unsubscribed

**Viewer**
A teammate who can read and export one **Table**.

**Editor**
A teammate who can also change one **Table**, start its **Runs** and approve its people. Whoever creates a **Table** is its **Editor**.
