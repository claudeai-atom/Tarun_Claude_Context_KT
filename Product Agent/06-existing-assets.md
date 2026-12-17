# 06. Existing assets

What already exists and could become a stage of the pipeline. Verified against the workspace on 2026-12-17 unless marked otherwise.

## Agents the PM listed

| PM's name | Best match found | Confidence |
|---|---|---|
| UI/UX Promix | `ui-ux-pro-max` skill (UI/UX design intelligence) | Guess, PM to confirm |
| Winston | `winston-architect` agent: validates data structure, flows and inconsistencies across module specs. Read-only. | Likely |
| Ashwathama | `AshUIthama` agent: builds working UI in code at the design playground | Likely |
| Sports River | Not identified | Unknown |
| Superpower | The Superpowers skill plugin (brainstorming, plans, review) | Guess |

## Other agents in `.claude/agents/`

`sportstech-reviewer` (technical PM and architecture challenger for specs and workflows), `uiux-reviewer` (UX critique of Figma, wireframes and flows), `csc-steward` (Central Sports Cerebrum domain owner), `growth-marketing-advisor` (go-to-market and growth).

## Repos (same GitHub account)

- This context repo, with per-module folders, a graphify knowledge graph (`graphify-out/`) and the six agents above.
- The ATOM repo, owned by another PO (canonical ATOM context document).
- Module and prototype repos used elsewhere (AMS knowledge transfer, AMS prototype).
- The React component library repo (URL not yet provided, see Q4).

## Design assets

- Figma "Design System" file (see `04`).
- React Storybook, public: https://ktspl-library.khelo.tech/ (see `04`).
- A local design playground (React, Tailwind, Motion, React Bits) used by `AshUIthama`.

## Tools in the working environment

- **Figma tools** that can read a file (pages, components, variables, generated CSS), search the design system, work on branches, build screens from existing components, and read or write Code Connect mappings. Used read-only so far.
- **Skills for the stages:** Figma design-to-code and generate-design, `ui-ux-pro-max`, `graphify`, and the product-management skill sets (PRD, user stories, prioritization).

Sources: see `sources.md` (S1, S6).
