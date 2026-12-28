# Unsaascribe — Replacing Clay with Pana

[Pana Leads](com.juanelojga.leads/SKILL.md) builds searchable tables of companies and people. Start with a search, CSV, pasted rows or manual entries. Score companies, find people in specific roles and research their work emails. Pana and the screen use the same tables and handlers.

A domain can appear only once per company table. For example, `WWW.Atlas.Example` and `atlas.example` identify the same company. Enter a hostname such as `atlas.example`, without a protocol or path.

Without treg, researched addresses stay **Probable**. A connected owner can check them and opt into paid lookups for missing results. Each paid run needs approval for its maximum. See [People and emails](docs/clay-replacement/people-emails.md), the [connection and pilot notes](docs/clay-replacement/treg-check.md) and the [product requirements](docs/clay-replacement/prd.md). The trick sends no outreach.

## Setup

Use Node 22 or later, Python 3.12 and [uv](https://docs.astral.sh/uv/). In a new clone or worktree, run this from the repository root to fetch the pinned design system and install the locked dependencies.

```bash
npm run setup
```

## Run locally

Each command prints a local URL.

```bash
npm run trick:dev -- com.juanelojga.leads      # live UI and temporary mock host
npm run trick:preview -- com.juanelojga.leads  # built UI and real SQLite handlers
```

Both modes use temporary local data and an offline treg fixture. Under **Tables → treg**, use `mock` to connect locally or `mock-slow` to see checks in progress. Never enter a real credential in a local build. To exercise the full research flow with synthetic Pana answers, run the [browser rehearsal](docs/clay-replacement/people-emails.md#repeat-the-local-check).

## Build and verify

```bash
npm run trick:build -- com.juanelojga.leads
npm run trick:test -- com.juanelojga.leads
npm run trick:verify -- com.juanelojga.leads
```

Pana Leads includes the built `gui/` for Backstage. Edit `ui/`, then rebuild and commit both directories together. The shared tooling comes from [pana-system-design](https://github.com/juanelojga/pana-system-design) at `c7f4e4a`.

[Build a trick, start to finish](docs/build-a-trick.md) has the full workflow.

## What's here

| Path | What it is |
| --- | --- |
| [`com.juanelojga.leads/`](com.juanelojga.leads/) | Company and people tables, Python handlers and tests |
| [`AGENTS.md`](AGENTS.md) | Repository rules for coding assistants; `CLAUDE.md` imports it |
| [`GLOSSARY.md`](GLOSSARY.md) | The words used to talk about tricks |
| [`.agents/skills/`](.agents/skills/) | Shared skills, symlinked from `.claude/skills/` |
| [`templates/svelte-trick/`](templates/svelte-trick/) | What `new-trick` scaffolds: Svelte 5, Vite and TypeScript GUI, Python backend |
| [`scripts/`](scripts/) | The `trick:*` commands and the docs generators |
| [`examples/`](examples/) | Two complete tricks, one plain JS and one Svelte |
| [`docs/`](docs/README.md) | Platform guides and one page per design component |
| `vendor/pana-design-system` | The Pana Design System, a submodule pinned at v0.1.0 |

`docs/README.md`, `docs/components/`, `docs/templates/` and `docs/tokens.md` are generated: `npm run docs` rewrites them. After moving the submodule to a new version, run `npx playwright install chromium` once, then `npm run all`.

## Checks

```bash
npm run format
npm run check     # Prettier, ESLint, Ruff, mypy --strict
```

## Branches

Pull requests go to `release/next` (Development); `main` (Production) changes only through a release pull request. See [AGENTS.md](AGENTS.md#rules).
