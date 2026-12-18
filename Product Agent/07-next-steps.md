# 07. Next steps

## Where we stopped (2026-12-18)

The PM approved step 0 (D-012). The implementation plan is `plan-01-frd-scaffold-and-tms-pilot.md`. No code has been written. The build was held to discuss the flow (D-013 to D-015, P-023 to P-028 in `02-decisions.md`). Next: the PM names the common FRD repo (Q13) and supplies the GitHub username to use. Tasks 1 to 5 of the plan can be built locally before either exists.

## Build order (proposed, P-016 and P-018)

0. **Tagging and template.** Define the FRD template (phases, requirement IDs, source pointers) and the status vocabulary. Create `owners.yml`.
1. **Contract layer.** Registry of entities, fields, owner module and data flows. Winston becomes the gate that must pass before anything moves on.
2. **Spec accelerator.** An orchestrator drafts the FRD from a brief plus the registry, runs Winston and `sportstech-reviewer`, and returns a conflict list before a human reads it.
3. **Design generation.** FRD screens mapped to Figma components on a branch, requirement IDs on frames, `uiux-reviewer` check. Needs the library cleanup first (P-021).
4. **Handoff.** Packages that link each screen to requirement IDs, Figma components and React components, with the drift check.

Building the design agent first would be the most visible win, but it would generate screens faster than anyone can check them for duplicates, so the inconsistency problem would get worse.

## Ways to build it (P-016)

- **A. Claude Code native.** The FRD repo holds the agents, skills and a `CLAUDE.md`. Run from Claude Code. Fastest, reuses what exists. Needs Claude Code for each user and a person to trigger it. **Recommended now.**
- **B. Git-triggered checks.** A GitHub Action runs on each FRD pull request (mapping validity, roadmap and phase consistency, cross-module conflicts) and comments on the PR. Automatic and enforces the lock. More setup, per-run cost. **Add once the template settles.**
- **C. Standalone app.** For non-technical users. Heavy before the process is proven. **Later.**

## Pilot (P-018)

One module end to end through steps 0 to 4, to measure how long a phase takes from FRD to reviewed Figma branch against the manual process. TMS is suggested. The PM has not confirmed it (Q8).

## What would change the plan

- ATOM's PO declines to keep their FRD in the common repo (Q7): switch that module to the manifest fallback.
- The FRDs have no consistent shape (Q5): step 0 grows.
- The library cleanup is declined (P-021): design generation needs a hand-made "canonical component" list instead.
