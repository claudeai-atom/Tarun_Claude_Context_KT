---
name: prompt-tms-publish-and-advancement-base44
description: Copy-paste Base44 prompt that ADDS Phase S2 (publish & advancement) on top of the already-migrated Nature-first Scoring Template model (Phase T1) — Round Robin standings cascade, Elimination bracket slot-fill, and competition-level lifecycle (Active/Completed/Results Published/Finalized). Self-detects whether T1 has actually landed and stops if it hasn't.
metadata:
  type: project
---

# Base44 prompt — TMS Publish & Advancement (Phase S2)

**Why this phase, now:** `prompt_tms_scoring_templates_base44.md` (Phase T1) fixed the Match Outcome
contract but explicitly deferred "S2 (publish & advancement)". Review of that prompt plus
[[module-tms-scoring]] §9–§10, [[module-tms-stage-architecture]] "Lifecycle transitions — driven by
scoring", and [[module-tms-format-elimination]]'s new "Round advancement" subsection (all written
2026-09-14) found the actual missing piece is exactly S2: nothing in the prototype currently
*consumes* a Published match result. This prompt builds that consumer layer.

**What's deliberately NOT in this phase** (matches T1's own scoping discipline):
- **The format-legality-by-axis gate** ([[module-tms-stage-architecture]]'s new "Format list is
  filtered by the ED's Scoring Nature") — irrelevant until a B5/Field Format sport exists in the
  app, which T1 explicitly declined to fabricate. Same call here.
- **Full amend-with-cascade** (elevated permission tier, audit trail, blast-radius diffing) — S3
  proper. This phase's step 4 only adds the minimum confirmation-dialog behavior needed so
  Finalize isn't a dead end; it is not the full S3 spec.
- **Burst entry** (S4) — untouched.
- **The 7-body adaptive score-entry table** ([[module-tms-scoring]] §9) — B1/B2/B7 entry bodies
  already exist from T1; B3/B4/B5/B6 stay intentionally unbuilt for the same reason the format
  gate is out of scope.

Spec: [[module-tms-scoring]] §9–§10, [[module-tms-stage-architecture]], [[module-tms-format-round-robin]]
§3 (tiebreaker cascade), [[module-tms-format-elimination]]. Related: [[module-tms-scoring-templates]].

Paste the single phase below.

---

## PHASE S2 — Publish & Advancement

```
This EXTENDS an existing React prototype. Before writing anything, read the current code and
confirm the Nature-first Scoring Template model already exists (Phase T1: a Template Library,
Nature-keyed templates, a deriveOutcome that produces {winnerId, isDraw, countsAsPlayed,
resultType, sides:{outcome, metricValue, unitsWon, margin, unitsMargin}}, and frozen template
snapshots on competitions). If that model is NOT present and the app is still on the old three
hardcoded templates (single_value/set_based/winner_only), STOP and say so — this phase depends on
a correct, direction-aware Match Outcome contract and will silently produce wrong standings and
wrong advancement if built on the old one. Run Phase T1 first.

Also read and note before writing anything:
- The exact top-level entity that owns a Round Robin or Elimination draw (Competition? Event
  Discipline?) and its current status field and values, if any.
- Whether Elimination already has a "Re-seeding Between Rounds" toggle, or only ever produces a
  fixed bracket.
- The existing match card states, and whether anything currently reads the event of a match's
  Result Status becoming Published (besides the drawer closing).

DO NOT rebuild the competition wizard, Template Library, Assign Scoring Template step,
deriveOutcome, the result drawer, match card visual states, bracket generation, or the
Berger/round-robin schedule generation — all of that carries forward completely unchanged. This
phase adds what CONSUMES a Published result: standings computation, bracket slot-fill, and
competition-level lifecycle. Still front-end only: no backend, no persistence beyond React state.

=== 1. MATCH STATUS AS A DERIVED READOUT, NOT AN INDEPENDENT FIELD ===

If Match Status is currently tracked as a value independent of Result Status, correct this: Match
Status has exactly two values, Scheduled and Completed, and Completed is set automatically and
ONLY the instant Result Status becomes Published — for every Result Type (Played, Walkover,
Retired, Disqualified, No Result, Admin Decision), not just Played. Do not add a third value;
there is no tracked "In Progress" state — a scheduled time in the past is display treatment, not a
stored transition.

=== 2. ROUND ROBIN — STANDINGS ===

Build a Standings tab/screen for any Round Robin competition. Recompute it IN FULL (never an
incremental patch) every time a match Publishes or an already-published result is amended.

Tiebreaker cascade, applied only among participants tied after the previous step:
  Step 1: Points, from the format's configured win/draw/loss values.
  Step 2: Head-to-head mini-table — rebuild a table using ONLY matches already played among the
    currently-tied set, ranked by the same points rule. If this fully separates the tie, stop.
  Step 3: the frozen template's Standings Metric Chain (captured but inert since T1) — walk it in
    order, each metric compared in ITS OWN declared direction (do not assume higher-is-better),
    stop at the first metric that fully separates the remaining tied set.
  Step 4: Fair Play points, lower is better.
  Step 5: Toss — do NOT auto-resolve. Render an explicit "Resolve tiebreak" action requiring the
    admin to record a toss outcome; until they do, show that position as "Tied — awaiting toss".

Re-run the full cascade from step 1 on every recompute — never cache an intermediate step's
result, since amending one match can change who's even in the tied set at step 2.

Standings columns: Position, Participant, Played, Won, Drawn/Tied (if the format permits draws),
Lost, one column per metric in the template's Standings Metric Chain (direction shown as an arrow
or +/- indicator), Points. A participant who hasn't played yet still appears at 0 Played.

=== 3. ELIMINATION — BRACKET SLOT-FILL ===

The instant a match's Result Status becomes Published, write its winnerId into the corresponding
slot of the next round's match.

If a Re-seeding toggle already exists in the code:
  - OFF: this slot-fill is all that's needed — next-round match shells already exist.
  - ON: next-round match records do not exist until every match in the CURRENT round has
    published. At that point, generate that round's pairings by sorting remaining participants by
    their original seed and pairing highest-remaining vs lowest-remaining, then create those match
    records the same way Round 1's were created (same schedule/venue fields, left
    empty/"Unscheduled" until the admin sets them).
If no Re-seeding toggle exists in the code, build only the fixed-bracket slot-fill and do not
introduce a re-seeding option in this phase.

A round is only ready to display/schedule once every slot in it is resolved to either a real
participant or a bye — never render a match card for an unresolved "Winner of Match X" slot as
though it were schedulable.

=== 4. COMPETITION-LEVEL LIFECYCLE ===

Find (or, only if genuinely absent, add) a status field on the top-level competition/event-
discipline entity. Wire these transitions:

  Active -> Completed: SYSTEM-COMPUTED, no admin action. Fires the moment every required match in
    the competition has Match Status = Completed. A bye slot is never a "required match" for this
    count.
  Completed -> Results Published: admin action, a "Publish Results" button that only appears once
    Completed. For Round Robin, HARD-BLOCK this action (disabled + tooltip) if any standings
    position still reads "Tied — awaiting toss". For Elimination, no block condition exists (a
    bracket has no ambiguous ties) — enabled as soon as Completed.
  Results Published -> Finalized: admin action, a visually distinct "Finalize" button (different
    weight/color from Publish Results — the more consequential of the two). If the app already has
    any concept of a second stage/phase consuming this competition's output, wire this as its
    unlock gate. If it doesn't, Finalized is simply a terminal read-only state — do not invent a
    Stage 2 concept in this phase.

  Amending an already-Published match after Results Published or Finalized: allow it, but require
  a confirmation dialog naming the consequence in plain language ("This match has already
  contributed to [published standings / the bracket]. Changing its result will recompute
  [standings / who advances]. Continue?") before applying it, then re-run the relevant recompute
  (the standings cascade, or bracket slot-fill from that point forward) exactly as a fresh Publish
  would. Do not build a deeper audit trail or elevated-permission tier here — the confirmation
  dialog is the whole of this phase's amend behavior; full amend-with-cascade stays future work.

=== VERIFY ===
  1. Publishing every match in a Round Robin group produces a stable, correctly-ranked standings
     table; forcing a Points tie exercises the head-to-head mini-table; forcing a further tie
     exercises the template's metric chain in its own declared direction.
  2. Publishing an Elimination match writes the winner into the next round's slot immediately, and
     that next-round match becomes schedulable only once BOTH its slots are resolved.
  3. A competition flips to Completed automatically the instant its last match publishes, with no
     admin action taken.
  4. Publish Results is disabled with an explanatory tooltip on a Round Robin competition that has
     an unresolved toss tiebreak, and enables the instant that toss is recorded.
  5. Amending a Published match after Finalize triggers the confirmation dialog, and the
     standings/bracket visibly update afterward to reflect the new result.
```

---

## Notes on choices made in this phase

- **Self-detecting T1 rather than assuming it landed.** The last confirmed check-in
  ([[module-tms-scoring-templates-prd]]) only verified T1 was *written* as a prompt, not that it
  was actually run against the live prototype. Having S2 check for the Nature/Template model on
  its own avoids building standings/advancement against a Match Outcome contract that might still
  be the old, defective one.
- **Match Status correction is folded into this phase rather than split out**, because the
  Completed rollup in step 4 depends on it existing correctly first — same dependency ordering
  logic T1 used for sequencing itself before S2/S3/S4.
- **The confirmation-dialog amend behavior is intentionally thin.** [[module-tms-scoring]] §8
  describes full amend-with-cascade as an elevated-permission, mandatory-reason, audited action —
  building that properly needs its own phase (S3) once this prototype actually has more than one
  admin role to elevate from. Doing the bare minimum here (a warning, then a recompute) keeps
  Finalize from being a dead end without front-running S3's real design.
