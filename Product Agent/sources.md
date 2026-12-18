# Sources

How each claim in this folder was obtained, labelled honestly.
`Read` = the file or page was opened in full. `Snippet` = only an index, listing or excerpt was seen. `PM` = stated by the PM in conversation. `Model` = Claude's own reasoning or suggestion.

| ID | Source | Label | Used in |
|---|---|---|---|
| S1 | PM's messages in the ideation session, 2026-12-16 to 2026-12-17 (bottlenecks, data sources, agents list, FRD and roadmap rules, repo and ownership requirements, component library locations) | PM | 01, 02, 05, 06, 07 |
| S2 | Claude's recommendations in the same session (pipeline order, repo structure, data model, approaches A/B/C, pilot) | Model | 02 (Proposed rows), 03, 07 |
| S3 | Git behaviour (history, pull-request approval, code-owners file) and SQLite as a generated index | Model | 03 |
| S4 | React Storybook `index.json` at https://ktspl-library.khelo.tech/ (32 components, 256 entries, story titles and source paths). Not opened story by story. | Snippet | 04 |
| S5 | Figma "Design System" file: page list, structure of 12 pages, token definitions on colour, button and input nodes, search results for button and select. The Icons page and the inside of "Atom Components" on Dashboard Components were not examined. Component-by-component comparison with Storybook was by name only. | Snippet | 04 |
| S6 | Workspace listing on 2026-12-17: `.claude/agents` (6 agents), `graphify-out/`, local design playground folder, the git remote. | Read (directory listings) | 06 |
| S7 | PM's messages on 2026-12-18 (Claude Code for all POs, own Git IDs, own branches, common repo, module folders, native build) | PM | 02 (D-012 to D-015), 03, 05, 07 |
| S8 | Claude's flow proposals on 2026-12-18 | Model | 02 (P-023 to P-028), 03 |
| S9 | GitHub rules: authors cannot approve their own pull request; branch protection on private repos needs a paid plan. Not checked against current GitHub docs. | Model | 02 (P-024, P-026) |
