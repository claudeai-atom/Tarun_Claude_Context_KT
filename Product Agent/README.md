# Product Agent: knowledge folder

Context for the company-level product agent: why it exists, what we decided, what is still open, and what we found in the existing assets. Started 2026-12-17 from the ideation session. Read this first, then follow the index.

**Status of everything here:** ideation stage. Nothing is built. Each decision in `02-decisions.md` is tagged `Decided` (the PM said so), `Proposed` (Claude suggested it, not yet confirmed) or `Open`. Do not treat `Proposed` or `Open` items as requirements. The same rule is built into the agent's design.

## Index

| File | What it holds |
|---|---|
| `01-problem-and-goals.md` | The three bottlenecks, what the agent should do, goals and non-goals |
| `02-decisions.md` | Decision log with status, date and who decided |
| `03-architecture.md` | Pipeline, repo structure, ownership file, requirement data model, timestamps |
| `04-design-system-findings.md` | Audit of the React Storybook and the Figma Design System file |
| `05-open-questions.md` | What blocks the next step, in priority order |
| `06-existing-assets.md` | Agents, skills, repos and tools that already exist |
| `07-next-steps.md` | Build order and pilot plan |
| `plan-01-frd-scaffold-and-tms-pilot.md` | Implementation plan for step 0 (not yet executed) |
| `sources.md` | Where each claim came from, labelled honestly |

## How to keep this folder alive

- Add new decisions to `02-decisions.md` as a new row. Never edit an old row. Mark it `Superseded by D-0xx` and add the new one. This mirrors how the agent will treat requirements.
- Change an `Open` or `Proposed` item only when the PM confirms it, and record the date.
- This folder holds no private names, emails or file links. Private links (the Figma file, repo URLs) stay in the future `governance/design-sources.yml` of the FRD repo.
