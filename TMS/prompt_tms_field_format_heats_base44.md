---
name: prompt-tms-field-format-heats-base44
description: Copy-paste Base44 prompt (Phase F3) that builds multi-round Heats -> Semifinal -> Final progression on top of the existing Field Format prototype (Phase F1-F2) -- Heat Capacity as the round divisor, admin-defined round-by-round plan with system-suggested defaults, Top N + Best-Losers advancement reused from Round Robin, tie-at-cutoff expansion. B5 (Track) only, per module_tms_format_field.md.
metadata:
  type: project
---

# Base44 prompt — Field Format Heats (Phase F3)

**Why this is a new phase, not a rebuild.** [[prompt-tms-athletics-field-format-base44]] (Phase
F1-F2) already built Field Format, the Session object, per-Nature result entry, and — deliberately
— shipped it single-round-only, with a disabled "Heats → Final" toggle noting the gap. This phase
turns that toggle on and builds what's behind it, following the spec in
[[module-tms-format-field]]: Heat Capacity (an admin-set lane/venue number) replaces Elimination's
fixed power-of-two as the thing that makes round count derivable — a round with N entrants and
capacity C is the Final once N ≤ C, otherwise it splits into `ceil(N/C)` heats and repeats.

**Depends on Phase F1-F2 already being applied** — this phase needs the Field Format setup wizard,
the Session object, and the B5 result-entry screen to already exist.

**Scope, unchanged from the spec:** heats apply to B5 (Track, e.g. 100m) only. B3/B4/B6 (Long
Jump, High Jump, Decathlon) keep the existing single-round behavior from Phase F1-F2 untouched —
their disabled toggle note stays as-is.

Spec: [[module-tms-format-field]], [[module-tms-format-round-robin]] (Distribution
Method/Qualification Type reused directly), [[module-tms-format-elimination]] (round-naming and
auto-suggest-but-overridable pattern reused).

Paste as one phase.

---

## PHASE F3 — Heats → Final multi-round progression

```
This EXTENDS the existing prototype, which already has Phase F1 (Athletics sport, Field Format
setup, format-legality filter) and Phase F2 (Field Result entry per Axis B shape) applied. Before
writing anything, read the current code and find: the Field Format 3-step setup wizard
(Rules/Entry List/Review & Publish), the Session object, the Field Result entry drawer, the Session
card states, and the disabled "Heats -> Final" toggle from Phase F1 Step 1 (currently disabled with
note "Multi-round progression - not in this phase").

DO NOT touch Match, deriveOutcome, the result drawer for Football/Basketball/Cricket/Badminton/
Volleyball, the Round Robin or Elimination engines, or B3/B4/B6 Field Format behaviour (Long Jump,
High Jump, Decathlon stay single-round-only - heats are B5/Track-only in this phase). Still
front-end only: no backend, no database, no auth, all state in React, nothing persists on refresh.

=== SCOPE GATE ===

The "Heats -> Final" toggle in Field Format Step 1 becomes ENABLED, but only when the Event
Discipline's Nature is B5 (Track). For B3/B4/B6 Event Disciplines, leave the toggle disabled with
its existing note unchanged.

=== ROUND 1 SETUP (extends the existing 3-step wizard) ===

Step 1 - Rules:
  When "Heats -> Final" is toggled ON, reveal a "Round 1 (Heats)" config block below it:
    - Heat Capacity: number input, min 2 (e.g. "8" for an 8-lane track). Required.
    - Distribution Method: Random / Seeded / Manual - reuse the exact vocabulary, validation, and
      remainder-spread rule already built for Round Robin's Group Allocation Method, retargeted
      from "groups" to "heats". Do not reimplement the remainder math separately.
    - Seeding Method (shown only if Distribution Method = Seeded): Ranking Based / Serpentine
      (recommended, default) / Custom - reuse Round Robin's options exactly.
    - Qualification: "Advance Per Heat" (direct qualifiers per heat) + "Best-Losers Target" (total
      qualifiers advancing to the next round; must be >= heat count x Advance Per Heat - reject
      inline with the same message style as Round Robin's "Advance Per Group > Group Size" check).
  Show a live read-only line: "N entries / Heat Capacity C -> ceil(N/C) heats of ~size each" -
  reuse Round Robin's live group-size preview pattern, retargeted at heats.
  If the toggle is OFF: unchanged Phase F1 behaviour, single Session, no round config.

Step 2 - Entry List: unchanged from Phase F1.

Step 3 - Review & Publish: when Heats is ON, show the derived Round 1 heat count/sizes and config
  in the summary. Publish creates MULTIPLE Session objects (one per Round-1 heat), same "locks
  structure on publish" pattern as before.

=== EXTEND THE SESSION OBJECT ===

Add to the existing Session object (do not replace anything already there):

  roundIndex: integer, starts at 1
  roundLabel: string - 'Heat 1', 'Heat 2', ... for a non-terminal round with >1 heat; 'Semifinal'
    for the round immediately before a terminal round when at least one Heat round precedes it;
    'Final' for the terminal round (single heat, qualifierCount <= that round's Heat Capacity).
    Admin-editable text field - same "auto-generated but overridable, propagates system-wide"
    pattern as Elimination's round names.
  heatIndexInRound: integer (1-based, only meaningful when roundLabel starts with 'Heat')

Add to each entry row inside fieldResult (Phase F2's B5 `ranked` array):
  qualifiesToNextRound: boolean, null until the round's qualifier computation runs (below)
  qualifierType: 'direct' | 'best-loser' | null - set alongside qualifiesToNextRound

=== HEATS BOARD (new screen, shown instead of the single Session card view when Heats is ON) ===

Group Session cards by round (using roundLabel), each round its own collapsible section, heats
inside as a card grid - reuse the existing Session card states (Not Entered, Live, Published,
Blocked, Postponed/Cancelled/Abandoned) unchanged. Round section header shows: label, heat count,
status pill - 'In Progress' (any heat not yet Published) or 'Complete' (all heats Published).

=== QUALIFIER COMPUTATION (runs automatically when a round's LAST heat is Published) ===

When every heat in a round reaches resultStatus 'Published':
  1. Within each heat, take the top `Advance Per Heat` positions from fieldResult.ranked as direct
     qualifiers (qualifierType 'direct').
  2. Pool every remaining entry across ALL heats in the round, sort by metricValue respecting the
     Template's direction flag, take enough of the fastest to reach (Best-Losers Target minus
     already-direct-qualified count) (qualifierType 'best-loser').
  3. TIE HANDLING AT THE CUTOFF - do not skip this: if the entry at the last qualifying position
     (direct or best-loser) ties with one or more entries just outside it, per the Template's
     dead-heat setting from Phase F2, ALL tied entries qualify. The round's total qualifier count
     for the next round grows by the size of the tie - never force an arbitrary cut, never invent a
     countback the sport doesn't declare.
  4. Set qualifiesToNextRound + qualifierType on every entry row. Show a "Qualified" badge on the
     heat's result view, labeled 'Q' for direct and 'q' for best-loser (matching real athletics
     result-sheet convention) so the two qualification paths stay visually distinct.

=== ADD NEXT ROUND (new action, appears on the Heats Board once a round's status pill = 'Complete') ===

Appears at the bottom of a Complete round's section, never before (a round cannot be configured
before the previous one is fully published). Opens a config panel PRE-FILLED with system-suggested
defaults computed from this round's ACTUAL qualifier count (post tie-handling, not the original
entry count) and this round's own Heat Capacity:

  qualifierCount = count of entries with qualifiesToNextRound: true across the round's heats
  suggestedHeatCount = ceil(qualifierCount / Heat Capacity)
  IF suggestedHeatCount <= 1: suggest this next round AS 'Final' - single heat, no Qualification
    config needed, just Distribution Method for lane assignment.
  ELSE: suggest a Heat round, labeled 'Semifinal' if the round AFTER it would itself be terminal
    (apply the same suggestedHeatCount check one step further ahead), otherwise the next 'Heat N'.
    Pre-fill Advance Per Heat / Best-Losers Target with the previous round's values, editable.

The admin can override ANY suggested value, including deliberately keeping this round non-terminal
even though the qualifier count would already fit in one heat (an intentional extra round - rest
day, broadcast scheduling). Allow it; show a non-blocking warning "This round could go straight to
Final at current settings" rather than forcing the shortcut. Confirming generates that round's
heats (same Distribution/Seeding logic as Round 1, applied to the qualifier pool) as a new section
on the Heats Board.

=== FINAL ROUND BEHAVIOUR ===

A round auto-labeled 'Final' (qualifierCount <= its Heat Capacity) always generates exactly ONE
heat/Session, no Qualification config, no "Add Next Round" afterward - its Published
fieldResult.ranked IS the competition's final placings. Reuse Phase F2's B5 result screen unchanged.

=== EDGE CASES ===

  - Entrant withdraws before a round's heats are generated: removed from that round's entry pool,
    no special result, no Session created for them (Sessions carry no Walkover concept).
  - Entrant withdraws after heats are generated but before that heat is Published: heat proceeds
    with remaining entrants; if it drops below 2, render the heat card Blocked with reason "Fewer
    than 2 entries - admin review required."
  - Best-Losers Target < heat count x Advance Per Heat in ANY round's config (Round 1 or Add Next
    Round): reject inline, same validation style as Round Robin's equivalent check.

=== VERIFY ===
  1. Heats ON for a 100m Event Discipline, 20 entries, Heat Capacity 8: Step 3 Publish creates 3
     Sessions (heats split per the remainder rule) under roundIndex 1, labeled 'Heat 1'/'Heat
     2'/'Heat 3'.
  2. Publishing all 3 heats' results triggers qualifier computation automatically; "Add Next Round"
     appears only after the third heat publishes, not before.
  3. Two entries tied exactly at the Best-Losers cutoff both get qualifiesToNextRound: true, and the
     round's qualifier count reflects the +1 from the tie.
  4. "Add Next Round" pre-fills its suggestion using the ACTUAL qualifier count (including the tie
     expansion from #3), not the original 20.
  5. If the suggested next round's qualifier count fits in one heat, the panel pre-labels it 'Final'
     and hides Qualification config; the admin can still override to add another Heat round instead,
     with the non-blocking warning shown.
  6. The Final round always produces exactly one Session; no "Add Next Round" appears after it
     publishes.
  7. Toggling Heats OFF, or selecting a B3/B4/B6 Event Discipline, behaves exactly as Phase F1-F2
     already built - no regression.
  8. None of Match, deriveOutcome, Round Robin, or Elimination behaviour changed.
```

---

## Notes on choices made in Phase F3

- **Round 2+ config is deliberately just-in-time ("Add Next Round," gated on the previous round
  being Complete), not pre-planned entirely upfront at Round 1 setup.** The real qualifier count —
  including any tie expansion — isn't known until results are actually in; pre-planning it at
  Round 1 would just produce numbers the system has to silently override later. This is the direct
  build of [[module-tms-format-field]] FF-4/FF-5.
- **Ties at the qualifying cutoff always expand the field, never cut arbitrarily.** Mirrors real
  athletics practice (a dead heat for the last qualifying spot advances both) and is the only
  behavior consistent with never inventing a result that wasn't actually run — this is FF-6/FF-7,
  and the same move that resolved [[module-tms-scoring-templates]]'s T-4.
- **"Add Next Round" suggests the shortest path to Final but stays fully overridable** — this is
  the direct answer to "admin might want to run heats again": the system proposes, the admin
  decides, exactly the same relationship Elimination already has between its auto-suggested Draw
  Size and the admin's ability to override it.
- **Q / q qualifier badges, not one generic "Qualified" flag** — borrowed from real result-sheet
  convention (capital Q = automatic qualifier by heat placement, lowercase q = qualifier by time)
  so the two qualification paths stay visually distinct on the result screen itself, not just in
  underlying data the admin can't see.

**Related:** [[module-tms-format-field]] (the PRD this phase implements), [[prompt-tms-athletics-field-format-base44]] (Phase F1-F2 this extends), [[module-tms-format-round-robin]] (Distribution Method / Qualification Type / remainder-sizing reused directly), [[module-tms-format-elimination]] (round-naming and auto-suggest-but-overridable pattern reused).
