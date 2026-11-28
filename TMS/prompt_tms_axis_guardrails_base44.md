---
name: prompt-tms-axis-guardrails-base44
description: Copy-paste Base44 prompt that ADDS Phase T2 on top of the already-migrated Nature-first Scoring Template model (Phase T1) — removes TMS's own Axis A/Axis B picker entirely (Nature is only ever sourced by picking a Sport/Event Discipline, never authored inside TMS), extends the mocked Sport-to-Nature reference data to cover all seven Axis B shapes, and adds the B6 Aggregate Tiebreak Rule field plus a mandatory-before-save Match Tiebreak gate for B1/B6. Self-detects whether T1 has landed and stops if it hasn't. Independent of Phase S2 - does not require it.
metadata:
  type: project
---

# Base44 prompt — TMS Axes Sourced from Discipline, Adaptive Criteria Setup (Phase T2)

**Correction, 2026-09-17 — supersedes the first draft of this file.** The first version of this
phase added an Axis A x Axis B legality cross-filter *inside* TMS's Template Library picker. That
was the wrong place for it: **guardrails on which Axis A/Axis B combinations are legal belong to
the Sports Library (GMS), at the point a Sport or Event Discipline is given its Nature — not to
TMS.** [[module-tms-sports-library]]'s own governing principle (P1: "GMS masters the shape, TMS
configures the numbers") already says this; [[module-tms-scoring-axis-guardrails]] §2.3 already
said "never re-enforced at Template creation... guardrail enforcement belongs upstream, not
duplicated downstream" — the first draft of this prompt just didn't follow its own spec. Fixed in
both the spec doc (§4.1/FR-TPL-03, corrected 2026-09-17) and here.

**What TMS actually does, correctly scoped:** TMS never chooses an Axis A or Axis B value, ever.
It **reads** the Nature that is already resolved and validated (by GMS/Sports Library) for whatever
Sport or Event Discipline the admin picks, and — this is TMS's real job — **adapts the criteria-
setup form to whatever that Nature turns out to be**: a nested-units sport asks for N (levels/
sets, points-to-win per level), a field-rank sport asks for a metric/unit, a best-of-attempts sport
asks for attempt count, and so on. The admin never sees an axis, only the sport and the questions
that make sense for it. Once criteria are filled in, they move straight to scoring.

Spec: [[module-tms-scoring-axis-guardrails]] (corrected), [[module-tms-scoring-templates]],
[[module-tms-scoring]] §9. Related: [[module-tms-sports-library]].

**Scoping decision for this phase:** T1 seeded five sports covering only three of the seven Axis B
shapes (B1, B2, B7). To make the "TMS adapts to whatever axes it's given" behavior actually
demonstrable for the remaining four shapes (B3, B4, B5, B6) without inventing a free axis picker,
this phase **extends the mocked Sport/Event-Discipline reference data** with four more entries —
exactly as if GMS had already authored and validated them. This is a deliberate, explicit expansion
of T1's original "no new sports in this phase" scoping — the previous phase drew that line because
it had no legitimate way to add a Nature other than a raw picker; this phase removes that
justification by sourcing new Natures the correct way instead.

Paste the single phase below.

---

## PHASE T2 — Axes Sourced from Discipline, Adaptive Criteria Setup

```
This EXTENDS an existing React prototype. Before writing anything, confirm the Nature-first
Scoring Template model already exists (Phase T1: a Template Library, a sport-to-Nature reference
map, seven shape-specific params forms, a matchTiebreak field, a standingsMetricChain field). If
that model is NOT present, STOP and say so.

DO NOT rebuild the competition wizard, deriveOutcome, the result drawer, match card states, the
Assign Scoring Template wizard step's mechanics, or anything from Phase S2 if it exists (standings,
bracket slot-fill, competition lifecycle) — none of that changes in this phase. Still front-end
only: no backend, no persistence beyond React state.

=== 1. REMOVE THE AXIS PICKER — NATURE IS ALWAYS SOURCED FROM A DISCIPLINE ===

Find T1's Template Library Section 1 ("Nature"). It currently has a Sport dropdown that resolves a
Nature automatically, PLUS a collapsed "Advanced: pick Axis A/B directly" link that lets an admin
choose Axis A and Axis B freely.

DELETE the "Advanced: pick Axis A/B directly" link and whatever raw Axis A/Axis B dropdown UI it
revealed. TMS must never offer a control that lets anyone choose an axis value directly — Nature
selection is always "pick a Sport / Event Discipline," full stop, because the axes were already
decided and validated somewhere else (the Sports Library) before this discipline ever reached TMS.
If any existing template in the mock data was authored via the old Advanced picker, leave its
saved Nature as-is (it's still a legal combination, nothing to fix retroactively) but the picker
itself is gone.

=== 2. EXTEND THE SPORT-TO-NATURE REFERENCE DATA TO COVER ALL SEVEN SHAPES ===

This reference data represents what the Sports Library (GMS) has ALREADY validated and handed to
TMS — TMS treats it exactly like T1 already treats Football/Basketball/Badminton/Volleyball/
Cricket: read-only, consumed, never edited from within TMS. Add four more entries:

  Long Jump    -> A3 Distance x B3 Best-of-attempts   (attempts:6, allowPass:false)
  High Jump    -> A3 Distance x B4 Progressive bar     (startThreshold:'1.40m', incrementMode:'fixed',
                                                          incrementValue:'0.05m', attemptsPerThreshold:3,
                                                          eliminateAfterMisses:3)
  100m Sprint  -> A2 Time x B5 Field rank              (metricName:'Time', metricUnit:'seconds',
                                                          direction:'lower', precision:2,
                                                          deadHeat:'shareRank')
  Decathlon    -> B6 Aggregate legs, with two seeded legs for the mock (not all ten - this is
                  reference data, not a real combined-events implementation):
                    Leg 1: "100m"      -> A2 Time x B1 Single value
                    Leg 2: "Long Jump" -> A3 Distance x B3 Best-of-attempts
                  aggregation:'sumConvertedPoints', scoringTableName:'IAAF Combined Events Table'

These four join the existing five in whatever list/dropdown presents "pick a Sport / Event
Discipline" (Template Library's Nature step, and the wizard's Assign Scoring Template step). Each
must show its Nature as a read-only pill exactly like the existing five do — nothing about how a
sport's Nature is displayed or treated changes, there are just more of them now.

=== 3. B6'S LEG PICKER IS ALSO A DISCIPLINE PICKER, NOT AN AXIS PICKER ===

In the B6 editor (the repeatable leg list), each leg's "own Nature picker" must be the SAME
Sport/Event-Discipline picker as everywhere else in TMS — not a raw Axis A/Axis B chooser. A leg is
itself a real discipline with an already-resolved Nature (e.g. Decathlon's "100m" leg is the same
100m Time/Single-value Nature as the standalone 100m sprint would be, if this app modeled it as
B1 rather than B5 for an individual open event - use whichever of the two 100m readings already
exists in your reference data; do not maintain two different Natures for "100m" if one already
exists, reuse it). If no existing discipline fits a leg the admin wants, that is a Sports-Library
gap, not something TMS papers over with a free axis picker — leave a disabled "Request this
discipline be added to the Sports Library" affordance (label only, no functionality) rather than
building a workaround.

=== 4. B6 — ADD AGGREGATE TIEBREAK RULE ===

Add a new field to the B6 params shape:

  aggregateTiebreakRule: null | { metricName: string, source: 'bestSingleLegScore' | 'custom', direction: 'higher' | 'lower' }

In the B6 editor section, below the existing Aggregation Rule control, add:

  "If the aggregate totals are still level after every leg's own tie is resolved, what breaks it?"
  - A toggle: "Best single-leg score among the tied competitors" (source:'bestSingleLegScore') —
    OR "Custom metric" revealing a metricName text input + direction segmented control.

This field is REQUIRED before a B6 template (including the new Decathlon seed) can be saved — see
step 5.

=== 5. MATCH TIEBREAK BECOMES MANDATORY-BEFORE-SAVE FOR B1 AND B6 ===

T1 already built an editable Match Tiebreak panel for B1 and B6, read-only/greyed for B2/B3/B4/B5
(self-resolving), skipped entirely for B7. Add a save-time gate T1 didn't have:

  - Add one more selectable step type to the Match Tiebreak step list: "Draw Stands (no match-level
    mechanism — only usable in formats that permit a draw)" — so a sport that's genuinely fine with
    a result standing as a draw (Football) can satisfy the requirement honestly instead of being
    forced into a fake shootout rule.
  - On Review & Save, block the Save button with an inline message if a B1 or B6 template's Match
    Tiebreak list is empty. B2/B3/B4/B5/B7 are unaffected.
  - Backfill the existing seeded templates so this doesn't retroactively invalidate them: Football
    gets a "Draw Stands" step; Basketball gets a real step (e.g. "Sudden Death") if it doesn't
    already have one; the new Decathlon (B6) seed gets one too.

=== VERIFY ===
  1. The "Advanced: pick Axis A/B directly" link no longer exists anywhere in the Template Library.
     There is no control in the entire app where an admin selects an Axis A or Axis B value
     directly — every Nature always arrives via a Sport/Event Discipline selection.
  2. All nine disciplines (the original five plus Long Jump, High Jump, 100m Sprint, Decathlon)
     appear in the Sport/Event Discipline picker, each showing its correct, read-only Nature pill.
  3. Selecting Long Jump renders the B3 criteria form (attempts stepper, allow-pass toggle,
     countback checklist) — not the B1 or B2 form. Selecting High Jump renders the B4 form
     (threshold, increment, attempts-per-threshold, elimination, countback+jump-off). Selecting
     100m Sprint renders the B5 form (metric/unit/precision, dead-heat handling — no Match Tiebreak
     panel, since B5 has none). Selecting Decathlon renders the B6 leg-list editor with its two
     seeded legs already populated and each leg's own Nature shown read-only.
  4. A new B6 template (including re-saving the Decathlon seed) cannot reach Review & Save with
     Aggregate Tiebreak Rule unset.
  5. A new B1 template cannot reach Review & Save with an empty Match Tiebreak list; "Draw Stands"
     satisfies the gate without adding a fake shootout rule.
  6. The original five seeded templates still load, still show correctly in the list, and still
     work unchanged in the result drawer.
  7. Existing tournaments that already froze a snapshot of one of the original five templates are
     completely unaffected by this phase.
```

---

## Notes on choices made in Phase T2 (corrected)

- **The correction is the point of this phase, not a footnote.** The first draft's mistake — adding
  an axis cross-filter inside TMS — was a real modeling error, not a stylistic one: it would have
  let TMS's Template Library become a second place a Nature could be authored, exactly the
  "master data coupling" [[module-tms-master-data-consumption]] and [[module-tms-sports-library]]'s
  P1 already warn against. Removing the Advanced picker entirely, rather than just guarding it
  better, is the correct fix — there is no legitimate reason for TMS to ever offer one.
- **New mock disciplines, not a fabricated picker, is how B3/B4/B5/B6 get exercised.** T1
  deliberately declined to build a fake High Jump sport to exercise B4 because doing so with only
  an axis picker available would have been indistinguishable from authoring a Nature inside TMS.
  Once Nature is correctly modeled as "read from a Sport/ED that GMS already validated," adding
  more of those entries is just extending reference data — the same kind of addition T1 already
  made for its original five sports, not a new category of risk.
- **B6's leg picker reusing the same discipline picker (§3) matters more than it looks.** It closes
  a second copy of the same mistake: an admin building a combined-event template must not get a
  "pick axes for this leg" shortcut just because it's nested one level deeper in the form.
- **The B6 Aggregate Tiebreak Rule field and the B1/B6 mandatory-tiebreak gate are unrelated to the
  correction above and are kept from the original draft** — they're genuine Template *schema*
  completeness fixes (what parameters a Template needs), not Nature-*authorship* questions, so
  they don't raise the same ownership issue.
- **No change needed for the A7xB7 standings-cascade behavior (N-2).** Unchanged from the original
  draft's reasoning: the existing/planned Round Robin standings cascade already degrades correctly
  with an empty metric chain, by construction. Nothing to patch here.
