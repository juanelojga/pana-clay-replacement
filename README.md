# Unsaascribe — Replacing Clay with Pana

**Pana Leads** is the working name for the Unsaascribe project to replace Clay in our outreach workflow. The goal is a Pana trick that helps the team qualify leads, find the right contacts and verify work emails before approving a list for outreach.

**Status** — We’re still researching the workflow and haven’t started implementation. See the [initial investigation](docs/clay-replacement/initial-investigation.md) and [draft product requirements](docs/clay-replacement/clay-prd-v2-treg.md).

## Setup

The development tools and templates come from [pana-system-design](https://github.com/juanelojga/pana-system-design) at commit `c7f4e4a`.

```bash
git clone --recurse-submodules git@github.com:juanelojga/pana-clay-replacement.git
cd pana-clay-replacement
npm install
```

You need Node 22 or later (`.nvmrc`), Python 3.12 and [uv](https://docs.astral.sh/uv/), which runs Ruff and mypy.

## Start the implementation

Agree on the design first with the [build-trick skill](.agents/skills/build-trick/SKILL.md): data, events, queries and screen. Then scaffold the trick at the repo root and fill it in:

```bash
npm run new-trick -- com.juanelojga.<thing> "<Name>" --description "..."
npm run trick:add -- com.juanelojga.<thing> event thing_added --field text:string
npm run trick:check -- com.juanelojga.<thing>     # what is left to fill in, and any drift
npm run trick:dev -- com.juanelojga.<thing>       # the GUI on a mock SDK, hot reload
npm run trick:test -- com.juanelojga.<thing>
npm run trick:verify -- com.juanelojga.<thing>    # before every commit
```

[Build a trick, start to finish](docs/build-a-trick.md) has the full workflow.

## What's here

| Path | What it is |
| --- | --- |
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
