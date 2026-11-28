---
name: module-tms-draws-flow-clarifications
description: TMS Draws/Stage/Elimination flow clarifications — six developer-raised questions and proposed solutions, following up on the module-tms-figma-ui-review findings.
metadata:
  type: project
---

**Context:** these six question/solution pairs were raised by the user while ideating the TMS Draws flow, as direct follow-ups to [[module-tms-figma-ui-review]]. Goal: resolve inconsistencies and reach a final product optimizing usability, reliability, and scalability. Related: [[module-tms]], [[module-tms-stage-architecture]], [[module-tms-format-elimination]], [[module-tms-format-round-robin]], [[module-tms-bronze-medal-match]].

## 1. Missing screen: admin jumps to Stage 2 before Stage 1 is published

**Question:** No screen exists for when an admin jumps to configure Stage 2 before Stage 1 is published/finalized.

**Solution:** Add a blocking guidance screen at the Stage 2 entry point when Stage 1 status != "Finalized" (see [[module-tms-stage-architecture]]'s stage lifecycle: Draft → Active → Completed → Results Published → Finalized). Show: icon, headline "Stage 1 isn't finalized yet", body text stating Stage 1's current lifecycle status, and a CTA "Go to Stage 1" that deep-links back to Stage 1's current state. Also add a proactive lock badge + tooltip on the Stage 2 entry point before the admin even clicks in, so the constraint is visible before they hit the wall. This implements VAL-CF-3 ("Stage 2 bracket generation disabled until Stage 1 Status = Finalized") as an actual UI state — no frame in the Figma file currently shows it.

## 2. Double Elimination losers-bracket position allocation

**Question:** When a team/individual loses and drops to the losers bracket, how is their position there allocated — does admin decide it, or is it automatic?

**Solution:** Fully automatic/deterministic, not admin-decided. Once Draw Size (power of two) and Seeding are set, the entire losers-bracket slot structure is pre-computed at the same time as the winners bracket, using a standard double-elimination template — every "Loser of WB-Round-Match" placeholder slot is fixed mechanically, not chosen per-loss. Admin's only lever is initial seeding; everything downstream is templated. This resolves part of the "Double Elimination is severely underspecified" gap already flagged in [[module-tms-format-elimination]].

**Important flag:** without a bracket-reset Grand Final (a second game if the losers-bracket finalist beats the winners-bracket finalist in game one), the winners-bracket finalist could be eliminated with only one loss — contradicting the stated definition "Double Elimination = 2 losses to be eliminated" (Field 1 in [[module-tms-format-elimination]]). Bracket-reset should therefore be treated as required, not optional, for internal consistency — this directly addresses the "Grand Final 2 / bracket-reset" open question already flagged as unresolved in [[module-tms]] and [[module-tms-stage-architecture]].

## 3. Placement Matches — exact logic, options, and relation to Bronze Medal Match

**Question:** Need clarification on Placement Matches — exact logic, options/cases, and how Bronze Medal Match differs from generic Placement Matches.

**Solution:** Bronze Medal Match is one option WITHIN Placement Matches (existing spec Field 5 in [[module-tms-format-elimination]]), not a separate concept. Options:
- **None** — no extra matches, only Gold/Silver decided via the Final.
- **Bronze Medal Match** — the two Semifinal losers play each other; single auto-generated match; determines 3rd/4th only. See [[module-tms-bronze-medal-match]] for full detail.
- **Top 8 Classification** — the four Quarterfinal losers play a mini-bracket to sort 5th–8th.
- **Full Classification** — every eliminated participant at every round continues in a parallel consolation ladder to rank everyone from 1st to last.

All four are the same underlying mechanism ("play the losers of round X against each other for placement, not advancement") at increasing scope. This confirms and extends [[module-tms-bronze-medal-match]]'s existing "Future-extensible design" recommendation to model Bronze internally as a general Placement Matches concept even though V1 UI only exposes a checkbox.

## 4. Bronze Medal Match vs. Double Elimination

**Question:** How is Bronze Medal Match different from Double Elimination? How do their flows differ, what happens in each?

**Solution:** They solve entirely different problems:
- **Double Elimination** is a parallel bracket running the ENTIRE tournament from Round 1 onward. Losing once does not eliminate you — it determines who can still win the WHOLE event.
- **Bronze Medal Match / Placement Matches** only ever run at the very end, among participants already eliminated from 1st/2nd contention. They can never change who wins — only how lower placements (3rd, 4th, etc.) are assigned.

This is also why [[module-tms-bronze-medal-match]]'s applicability table marks Bronze Medal Match "supported but not recommended" for Double Elimination: the losers bracket already naturally produces a 3rd-place finisher (the LB finalist who loses the Grand Final), making an explicit Bronze Match usually redundant on top of it.

## 5. Partial seeding + auto-shuffle for randomly-placed participants

**Question:** Need a case for partial seeding — admin seeds N teams manually, rest placed randomly — plus an option to auto-shuffle the randomly-placed teams.

**Solution:** This is a new case not covered by the existing Seeding Method options (No Seeding / Random / Ranking Based / Serpentine / Custom — see [[module-tms-format-elimination]] Field 3). Proposed addition:
- A **"Partial Seeding"** mode (or modifier on the existing "Custom" method): admin manually assigns seeds to the top N participants; system randomly fills the remaining slots.
- A **"Shuffle"** button on the seed list, enabled only in this mode, which re-randomizes ONLY the unseeded participants' slots and never touches the N seeded ones. Available pre-publish only, consistent with "published draws are immutable."
- Seed list should visually distinguish seeded (locked icon) vs. randomly-placed (shuffle icon) rows so admins can see at a glance which are fixed.

## 6. Architecture gap: system doesn't know Single-Stage vs. Two-Stage intent upfront

**Question:** System has no way of knowing whether an admin intends to run only Stage 1, or also plans Stage 2, until they actually add a Stage 2 draw — what should the architecture be?

**Solution:** Make stage count an explicit, upfront, stored decision at Draw-creation time rather than an inferred/reactive one. A "Single Stage Tournament / Two Stage Tournament" radio choice, asked before format selection, already exists in one of the two competing Figma "Select Draw Format" screens (frame `819:12963`, flagged in [[module-tms-figma-ui-review]]) — this should become the single authoritative entry point, replacing the simpler 3-card version that lacks this toggle and lacks Double Elimination as an option. This directly resolves the ambiguity: the system always knows from the start whether to expect Stage 2, because the admin declared it upfront, rather than the intent being inferred from whether a second draw eventually gets added.

**Follow-on open question:** if an admin picks "Two Stage" upfront but later abandons Stage 2, should there be an explicit "Convert to Single Stage" action with an impact warning, rather than leaving Stage 2 permanently unconfigured?

Related: [[module-tms]], [[module-tms-stage-architecture]], [[module-tms-format-elimination]], [[module-tms-format-round-robin]], [[module-tms-bronze-medal-match]], [[module-tms-figma-ui-review]].
