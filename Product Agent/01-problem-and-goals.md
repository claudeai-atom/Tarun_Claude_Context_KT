# 01. Problem and goals

## The three bottlenecks (PM's words, condensed)

1. **Product strategy.** Modules have to be ideated and mapped as integrated systems. Data flow, UX, prototyping and feature requirement documents all have to be built and kept consistent.
2. **Design.** Requirements go to the design team, who design each module manually from the component library and design system. It is repetitive, long and hectic.
3. **Handover to development.** Inconsistencies in designs and data flow turn up late, along with duplicates caused by human error.

## Working diagnosis (Claude's reading, not yet confirmed as stated)

The three are one problem: specs, designs and code each hold their own copy of the truth (entities, fields, which module owns what), and nothing checks them against each other until handover. So the fix is a chain where each stage can only consume what the previous stage verified.

## What the agent should do

- Read the locked FRDs, the module roadmaps and the design assets.
- Speed up FRD and FRT drafting and catch conflicts before a human reads them.
- Generate screens from locked requirements using the existing component library and design system.
- Hand over to development with traceability, so duplicates and mismatches are caught before dev.
- Cut deployment time.

## Goals

- One verified source of truth per module, owned by a named PO.
- Design generated only for the roadmap's current phase.
- Every screen traceable to a requirement ID, and every requirement to a screen.
- No new component invented when one exists. A missing one is reported.

## Non-goals (for now)

- Replacing POs' or designers' judgment. People approve locks and design merges.
- A standalone app with its own interface (see approach C in `07-next-steps.md`).
- Cleaning up every historic source file. The agent tolerates clutter by reading only locked FRDs.

## Anti-goals (would make it a failure even if it works)

- Polished designs generated from undecided specs.
- One agent silently picking a winner when two POs' modules conflict.
- Faster output that increases inconsistency.

Sources: see `sources.md` (S1).
