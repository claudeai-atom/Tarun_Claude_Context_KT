# 05. Open questions

In priority order. The first three block writing the full design document.

| # | Question | Why it matters | Asked | Status |
|---|---|---|---|---|
| Q1 | **Is the repo and data design approved?** Common FRD repo with PO-owned folders, `owners.yml`, Git as source of truth, generated SQLite index, merge-time stamps (P-012 to P-015). | Everything else builds on it. | 12-17 (three times) | Partly answered 12-18: common repo and module folders (D-015), build started (D-012). P-013 to P-015 not explicitly confirmed. |
| Q2 | **Who approves changes to `owners.yml`?** | Stops ownership being rewritten casually. | 12-17 | Open |
| Q3 | **Who owns the design system** (Figma library and React library)? | Approves missing-component requests and the cleanup pass. | 12-17 | Open |
| Q4 | **What is the React library's repo URL?** | Source paths for handoff and the drift check. | 12-17 | Open |
| Q5 | **Do the modules' FRDs already have a consistent shape** (phase sections, requirement IDs), or does the first job restructure them into a template? | Sets the size of step 0. | 12-16 | Answered 12-18: no. TMS has 56 files, no single FRD, no requirement IDs, axis codes and status words in the prose. |
| Q6 | **What is the real module list?** The Figma logos page shows 19, the PM said "about 18". | Seeds `owners.yml`. | 12-17 | Open |
| Q7 | **Will ATOM's PO agree to keep their FRD in the common repo?** | Without it, FRD dependencies on ATOM cannot be verified. | 12-16 | Open |
| Q8 | **Which module is the pilot?** TMS suggested. | Scope of the first proof. | 12-16 | Open |
| Q9 | **Do POs accept moving FRDs out of their own repos?** Fallback is a manifest that pins their FRD (see P-012). | Adoption. | 12-17 | Answered 12-18: FRDs are pushed to the common repo (D-015). |
| Q10 | **Which of the PM's listed agents are which?** UI/UX Promix (probably the `ui-ux-pro-max` skill), Winston, Ashwathama (probably `AshUIthama`), Sports River, Superpower (probably the Superpowers plugin). Sports River is unidentified. | Assigns stages to existing agents. | 12-17 | Open |
| Q11 | **What does "push the designs into development" mean?** Handoff specs and tickets for the dev team, or generated code in the frontend repo? | Defines the last stage. | 12-16 | Open |
| Q12 | **Does a Figma-to-code mapping (Code Connect) already exist?** | Decides whether handoff can cite React components from day one. | 12-17 | Open |
| Q13 | **Which repo is the common FRD repo?** A new private one is proposed (P-026). | Blocks pushing the build. | 12-18 | Open |

Sources: see `sources.md` (S1).
