---
name: prompt-tms-scoring-templates-base44
description: Copy-paste Base44 prompt that MIGRATES an already-built TMS prototype (full format flow — Round Robin + Elimination — plus Phase S1 scoring with 3 hardcoded templates) onto the nature-first Scoring Template Library. Replaces the single_value/set_based/winner_only model with Nature-keyed, Axis-B-adaptive templates, rebuilds deriveOutcome and the Match Outcome contract (fixes D1-D3), and rewires the result drawer's score entry — before S2/S3/S4 get built on top of the old contract.
metadata:
  type: project
---

# Base44 prompt — TMS Scoring Templates (Part 3, Phase T1 — migration)

**Starting state, confirmed 2026-08-25:** the full format flow (Competition Setup, Round Robin
5-step path, Elimination 4-step path) is built and working. **Phase S1 of scoring has also
landed** — extended match objects with two state machines, three hardcoded templates
(`single_value` / `set_based` / `winner_only`) mapped per sport (Cricket deliberately unmapped →
`winner_only` fallback), a single `deriveOutcome` function, a right-side result drawer, and match
card states (Not Entered / Live / Published / Blocked / Bye). **S2 (publish & advancement), S3
(amend & cascade), and S4 (burst entry) have NOT been built yet.**

This phase **replaces the S1 template model**, not the code around it. This is the right moment to
do it — before S2–S4 get built against a Match Outcome contract already known to be defective
([[module-tms-scoring]] §4, D1–D3).

Spec: [[module-tms-scoring-templates]], [[module-tms-scoring]]. Related:
[[module-tms-sports-library]], [[module-tms-sport-taxonomy-cascade]].

**Scoping decision for this migration:** the existing sports (Football, Basketball, Cricket,
Badminton, Volleyball) only ever produce 2-sided matches, and only ever need **B1, B2, and B7**
(Cricket's fallback). Build the Template Library editor to support **all seven** Axis B shapes —
it needs to be complete and reusable — but only wire `deriveOutcome` and the result drawer's
adaptive score entry for the three shapes this app's real matches can actually exercise. B3/B4/B5/
B6 are implemented correctly in the Template object model and the editor, but stay unexercised
until a future sport or format needs them — do not fabricate a fake High Jump/Weightlifting sport
just to exercise them, and do not build a new "Field" format to accommodate B5. That's future
work, not this phase.

Paste the single phase below.

---

## PHASE T1 — Migrate to Nature-First Scoring Templates

```
This EXTENDS an existing React prototype that already has a full format flow and a working Phase
S1 scoring system. Before writing anything, read the current code and find: the extended match
object shape (matchStatus, resultStatus, resultType, reasonCode, scorePayload, declaredWinnerId,
outcome, version, history), the sport-to-template map, the three template definitions
(single_value/set_based/winner_only), the deriveOutcome function, the result drawer component, and
the match card state rendering.

DO NOT rebuild the competition wizard, the allocation board, the bracket, the Berger schedule, the
scheduling screen, the two independent state machines, the Result Type x Reason Code taxonomy, or
the match card visual states (Not Entered / Live / Published / Blocked / Bye) - all of that carries
forward completely unchanged. Do not rename matchStatus, resultStatus, resultType, reasonCode,
version, or history. Still front-end only: no backend, no database, no auth, all state in React,
nothing persists on refresh.

WHAT CHANGES: the sport-to-template hardcode, the three template shapes, deriveOutcome's internals,
and the result drawer's score-entry body (the area between the result-type segmented control and
the outcome strip). WHAT STAYS: everything else about the drawer (header, participants, result-type
control, outcome strip, Save draft/Publish buttons - Publish stays disabled with its existing "next
phase" note), and every match card state.

=== ADD A NAV ITEM ===

Add "Template Library" to the existing navigation, alongside wherever Tournaments/Draws already
live. Do not alter any existing nav item.

=== SCORING NATURE (READ-ONLY REFERENCE DATA) ===

Hardcode this as static reference data - it is consumed here, never edited:

  AXIS A (what's measured), each with a direction:
    A1 Points    - higher wins   - football, basketball, tennis, volleyball
    A2 Time      - LOWER wins    - athletics track, swimming, cycling TT
    A3 Distance  - higher wins   - long jump, javelin, shot put
    A4 Mass      - higher wins   - weightlifting, powerlifting
    A5 Count     - direction per metric - archery hits (higher), faults/strokes (lower)
    A6 Judged    - higher wins, rubric-scored - gymnastics, diving, figure skating
    A7 None      - n/a - outcome-only, nothing measured

  AXIS B (how values compose), each with a one-line shape description:
    B1 Single value      - one number per participant/side (a live-accumulating scoreboard is
                            STILL just one final number - do not treat it as B4)
    B2 Nested units       - a hierarchy that bubbles up (sets -> games -> points); win the units,
                            not the raw total
    B3 Best-of-attempts    - N independent attempts, best valid one counts
    B4 Progressive bar     - success/failure against a RISING THRESHOLD, plus countback (high
                            jump / pole vault) - NOT a live scoreboard
    B5 Field rank           - a whole field of N participants ranked in one event, no "versus" -
                            structurally incompatible with this app's 2-sided bracket/RR matches;
                            implement its contract shape for correctness but do not attempt to
                            generate a real B5 match in this phase
    B6 Aggregate legs       - result composes across stages, which may each carry a DIFFERENT
                            leaf nature
    B7 Direct outcome       - no measurement, winner declared by rule

=== MIGRATE THE SPORT-TO-TEMPLATE MAP ===

Replace the existing hardcoded sport -> templateType map with sport -> nature, then a default
Template assigned per sport (these become the seeded Templates in the new library):

  Football    -> A1 Points x B1 Single value   (was single_value, drawPermitted: true)
  Basketball  -> A1 Points x B1 Single value   (was single_value, drawPermitted: false)
  Badminton   -> A1 Points x B2 Nested units   (was set_based, bestOf:3 pointsToWin:21 winBy:2 cap:30)
  Volleyball  -> A1 Points x B2 Nested units   (was set_based, bestOf:5 pointsToWin:25 winBy:2)
  Cricket     -> A7 None x B7 Direct outcome   (was the winner_only fallback - this is now a
                                                 CLEAN semantic fallback, not a special case: an
                                                 unmapped sport gets no measurement and a directly
                                                 declared winner, which is exactly what
                                                 winner_only meant all along)

Preserve the exact behavioural intent each old template carried (Football allows a draw at
match-level per the old drawPermitted flag; Basketball does not; Cricket falls back cleanly with
no error) - re-express it in the new shape, do not change what actually happens for these five
sports' match cards and drawer behaviour.

=== TEMPLATE OBJECT SHAPE (replaces the 3 old template definitions) ===

A Template is a saved, reusable, Nature-keyed set of win-condition parameters. Implement all seven
shape-specific `params` variants (only B1/B2/B7 will have real matches to exercise in this app -
build all seven anyway, in the Template Library editor):

  base fields (every template):
    id, name, natureAxisA, natureAxisB, sportId, status ('Active'|'Archived'),
    usedInCount (mock integer), updatedAt

  shape-specific `params`, one of:

    B1 Single value:
      { metricName, metricUnit, direction:'higher'|'lower', precision,
        isTimed: bool, durationMinutes, overtimePeriods: [{count, minutes}] }

    B2 Nested units:
      { levels: [ { name, mode:'pointsToWin'|'bestOfN',
                     pointsToWin, winByMargin, cap,      // if mode is pointsToWin
                     bestOfN,                            // if mode is bestOfN
                     decidingOverride: null | {same shape as a pointsToWin level} } ] }
      -- levels ordered innermost (leaf) first. For Badminton/Volleyball this app needs exactly
         two levels: a leaf "Point" (pointsToWin mode) and an outer "Game"/"Set" (bestOfN mode).
         Build the level editor generically (supports N levels) even though these two seeded
         templates only use two.

    B3 Best-of-attempts:
      { attempts, allowPass: bool, countbackOrder: ['fewerFailuresAtMark','fewerFailuresOverall'] }

    B4 Progressive bar:
      { startThreshold, thresholdUnit, incrementMode:'fixed'|'list',
        incrementValue, incrementList: [values...],
        attemptsPerThreshold, eliminateAfterMisses, allowPassToLater: bool,
        countbackOrder: [...], jumpOffFallback: bool }

    B5 Field rank:
      { metricName, metricUnit, direction:'higher'|'lower', precision,
        deadHeat:'shareRank'|'requireRemeasurement' }

    B6 Aggregate legs:
      { legs: [ { name, natureAxisA, natureAxisB, params: <recursively one of these shapes> } ],
        aggregation:'sumRaw'|'sumConvertedPoints'|'sumRanks',
        scoringTableName: null | string }

    B7 Direct outcome:
      { reasonCodes: ['Submission','Forfeit','Disqualified','Retired'] (multi-select subset),
        retainPartialScoreOnRetired: bool }

  every template ALSO carries, independent of shape:
    matchTiebreak: null | { steps: [ {type:'ExtraTime'|'GoldenPoint'|'PenaltyShootout'|
                                       'SuddenDeath'|'JumpOff'|'Toss', params:{...} } ] }
      -- null for B2, B3, B4, B5, B7 (self-resolving or, for B7, never tied). Populated for B1
         (Football/Basketball) and B6.
    standingsMetricChain: [ { metricName, direction:'higher'|'lower' } ]
      -- ordered list, used ONLY by Round Robin standings (S2, not built yet) - NEVER read when
         resolving a single match

=== FREEZE POINT: SNAPSHOT, DON'T REFERENCE ===

When a Template is assigned to a sport/Event Discipline in the wizard's new "Assign Scoring
Template" sub-step (below), COPY the template's full params object onto the competition/event-
discipline state at that moment - do not store a live templateId that re-reads the library on
every render. Editing a template in the Library afterward must never retro-change a competition
that already froze its own copy. This mirrors how matchStatus/resultStatus already never
retroactively change once written - same discipline, same reasoning.

=== REBUILD deriveOutcome ===

Replace deriveOutcome(match, template) -> outcome entirely. It remains the ONLY function that
reads scorePayload - keep and reinforce that architectural rule, including whatever code comment
already states it.

For a PAIRWISE match (every nature this app currently produces - B1, B2, B7):

  1. Compute each side's metricValue from scorePayload per the template's shape:
       B1: the entered number directly.
       B2: sum of leaf-level points across all played outer-level units on that side (e.g. total
           points across all games played) - used for display only, NOT for determining the
           winner.
       B7: not applicable - metricValue is null for both sides.

  2. Compute unitsWon per side (B2 only): count of outer-level units won by that side (e.g. games
     won). Zero for B1 and B7.

  3. Determine the winner:
       B1: higher/lower metricValue per template.params.direction wins. Equal values -> isDraw
           true ONLY if the template's match-level draw behaviour permits it (Football: yes:
           Basketball: no - equal scores with drawPermitted false must be treated as unresolved,
           not silently drawn - surface this as a validation block on Publish rather than
           guessing, matching how G3 already blocks eliminations on a tie in the existing S1 spec
           if it exists, or simply blocking Save with a message if it doesn't yet).
       B2: side with more unitsWon (games) wins. A tie in unitsWon is not a legal final state -
           the template's bestOfN majority rule already prevents this if entry is validated
           correctly.
       B7: winner = declaredWinnerId directly, exactly as the old winner_only template worked.

  4. margin - DIRECTION-AWARE, this is the fix for the old contract's D1 defect. Given side A's
     value vA and side B's value vB and the template's direction d:
       if d === 'higher': marginA = vA - vB,  marginB = vB - vA
       if d === 'lower' : marginA = vB - vA,  marginB = vA - vB
     Either way, margin is POSITIVE for whoever is actually winning and negative for whoever is
     losing, in the metric's own natural units - never a raw subtraction that goes backwards for
     a lower-is-better metric. B7 has no margin field at all (not zero - absent).

  5. unitsMargin - NEW field, B2 only, this is the fix for D3. Compute per level in the
     template's hierarchy as an object, e.g. { Game: unitsWonA - unitsWonB, Point: totalPointsA -
     totalPointsB }. Absent entirely for B1 and B7 - not zero, absent, since the concept of a
     "unit" doesn't exist for those shapes.

  Return:
    {
      winnerId, isDraw, countsAsPlayed, resultType,
      sides: {
        [participantId]: {
          outcome: 'Win'|'Loss'|'Draw'|'NoResult',
          metricValue,      // null for B7
          unitsWon,         // 0 for B1/B7
          margin,           // absent for B7
          unitsMargin,      // present only for B2, an object keyed by level name
        }
      }
    }

Non-Played result types (Walkover, Retired, Disqualified, AdminDecision) and NoResult keep exactly
the derivation rules already built in S1 - do not change that branch, only the Played branch
above.

=== ADD A NAV ITEM ===

(already covered above - do not duplicate the Template Library nav item)

=== SCREEN - TEMPLATE LIBRARY LIST ===

A table of every saved template. Columns: Template name (+ sport name/icon beneath it), Nature
(pill combining both axes + a small shape icon - use a distinct icon per Axis B value, reuse the
SAME icon on the editor and the wizard's picker), Match Tiebreak (short summary or "-"), Standings
Metric Chain (count, hover shows the list), Used in (usedInCount), Status, Updated.

Top bar: "+ New Template" button, search (name/sport), filter dropdowns for Sport and for Axis B
shape (as icon chips). Row click opens the editor in edit mode. A saved/edited template updates
this list immediately, no reload.

=== SCREEN - CREATE / EDIT TEMPLATE (ADAPTIVE EDITOR) ===

This is the screen where navigation clarity matters most. Get this right over anything else in
this phase.

PERSISTENT CONTEXT HEADER, pinned, never scrolls away:
  "Template Library  >  New Template  >  [Sport icon] <Sport name> - <Axis A> x <Axis B>"
The Nature portion is not free text - it is set once in the Nature section below, then locked and
shown as a coloured pill for the rest of the flow.

LEFT RAIL (sections may be revisited in any order once Nature is set), completion dot per section:
  1. Nature
  2. <shape-specific label - e.g. "Set & Game Rules" for B2, "Attempts" for B3 - NEVER a generic
     "Parameters" label>
  3. Match Tiebreak
  4. Standings Metric Chain
  5. Review & Save
Sections 2-5 disabled with tooltip "Set a Nature first" until section 1 is complete.

SECTION 1 - NATURE: Sport dropdown, reusing the existing wizard's five sports plus whatever this
  migration adds none of (do not add new sports in this phase). Selecting a sport resolves its
  Nature per the migration mapping above, shown read-only as a pill plus a one-line plain-English
  sentence, e.g. "This sport's result is a Points total that composes as Nested units - points
  build into games, games into sets, sets decide the match." A collapsed "Advanced: pick Axis A/B
  directly" link underneath for building a template against a Nature with no sport yet mapped to
  it (this is how B3/B4/B5/B6 templates get authored in this phase, for completeness, even though
  no real match will use them yet).

SECTION 2 - render EXACTLY ONE of the seven shape forms below, matching the locked Nature's Axis
B. Never show fields from another shape. Never show all seven at once.

  B1: Metric name + unit input, Direction segmented control (defaulted from Axis A), Precision
      stepper, "Is this a timed match?" toggle revealing Duration (minutes) + Overtime periods
      (count x length) fields.
  B2: A visual hierarchy builder. Start with one level ("Point"). "+ Add level above" stacks more
      (Game, Set...). Each level: name, and a mode toggle between "Points to win" (points-to-win,
      win-by-margin, cap inputs) for a leaf level, and "Best of N sub-units" (odd-number stepper)
      for a level containing others. A "Deciding-unit override" toggle on the outermost level
      reveals an alternate rule set for the final decider.
  B3: Attempts stepper, "Allow passing an attempt" toggle, Countback rule as a draggable ordered
      checklist ("Fewer failures at winning mark", "Fewer failures overall").
  B4: Starting threshold (value+unit), Increment schedule (fixed step value OR a repeatable list
      of explicit values - toggle between the two modes), Attempts per threshold stepper,
      Eliminate-after-N-consecutive-misses stepper, "Allow passing to a later threshold" toggle,
      Countback (same draggable list pattern as B3) plus a final "Jump-off fallback" toggle.
  B5: Metric name + unit + precision (visually match B1's metric fields), Dead-heat handling
      segmented control ("Share the rank" / "Decimal tiebreak requires re-measurement").
  B6: A repeatable, reorderable list of legs. Each leg row expands into its OWN mini version of
      this entire editor - its own Nature picker, its own shape-specific form - nested one level,
      visually indented in a muted panel. Below the leg list: Aggregation Rule segmented control
      ("Sum of raw values" / "Sum of converted points" / "Sum of ranks"); selecting "Sum of
      converted points" reveals a Scoring Table dropdown (mock options incl. "IAAF Combined
      Events Table") plus a no-op "+ Custom table" option.
  B7: No numeric fields. A multi-select of Reason Codes (Submission, Forfeit, Disqualified,
      Retired). Selecting Retired reveals a "Retain partial score if available" toggle.

SECTION 3 - MATCH TIEBREAK, in a distinctly bordered panel with a one-line explainer: "How does
  ONE match end if the score is level? This is separate from standings tiebreakers below." For
  B2/B3/B4/B5: READ-ONLY and greyed, "This composition always produces a result on its own - no
  separate tiebreak needed." For B1 and B6: an editable, ordered, addable list of steps (Extra
  Time, Golden Point, Penalty Shootout, Sudden Death, Jump-off, Toss), each with its own small
  parameter. For B7: skipped from the rail entirely.

SECTION 4 - STANDINGS METRIC CHAIN, a SEPARATE, distinctly labelled panel with its own one-line
  explainer: "Which metrics break a tie in a league/group table - used only when Round Robin
  standings need separating, never for a single match." Ordered, draggable list of (metric,
  direction) pairs built from whatever metrics this template's shape produces. Note in the UI that
  this chain isn't consumed yet in this prototype ("Feeds Round Robin standings - coming in a
  later phase") since S2 doesn't exist yet - still fully editable and saveable, just visibly
  inert.

SECTION 5 - REVIEW & SAVE: read-only summary of every section, each with a jump-back link. A live
  plain-English paragraph assembled from the ACTUAL entered values. Template Name input (required)
  and "Save to Library" button.

=== WIRE THE PICKER INTO THE EXISTING WIZARD ===

Insert a new sub-step "Assign Scoring Template" into Competition Setup, immediately after Sport is
chosen and before the format-specific path (Round Robin / Elimination) begins. Header states the
resolved Nature as a pill, same style as the editor's context header. List of existing saved
templates FILTERED to only those matching this Nature, each a compact card (name, one-line
plain-English summary, "Used in N tournaments"), radio-selectable - for these five sports there
will always be exactly one seeded match, but still build the picker as a real list, not a single
locked card, since more templates per nature will exist once an admin saves variants. "Configure
New Template" is always available, opening the editor pre-filled with this Nature locked; on save
it returns to the wizard with the new template selected. On completing this sub-step, SNAPSHOT the
chosen template's full params (per the freeze-point rule above) onto the competition state before
continuing to the existing Round Robin/Elimination path - do not touch anything in those paths
themselves.

=== REWIRE THE RESULT DRAWER'S SCORE-ENTRY BODY ===

Keep the drawer's header, participants, result-type segmented control, live outcome strip, and
Save draft / Publish buttons exactly as they are. Replace only the score-input area between the
result-type control and the outcome strip, driven by the match's frozen template:

  B1: two labelled number inputs side by side, label = template.params.metricName (e.g. "Goals").
      This replaces the old single_value input 1:1.
  B2: a grid, one row per outer-level unit (e.g. "Game 1", "Game 2", "Game 3"), two number inputs
      per row, an "Add Game" button capped at the outer level's bestOfN, validating each row
      against the LEAF level's pointsToWin/winByMargin/cap read from the template (not hardcoded
      per sport as before). Stop accepting new rows once one side has won a majority of bestOfN.
      This replaces the old set_based input, now reading its numbers from the template instead of
      a hardcoded per-sport config.
  B7: two large selectable cards, one per participant - unchanged from the old winner_only input.

Do not build score-entry bodies for B3/B4/B5/B6 in this phase - no match in this app will ever
reach them yet. If the drawer somehow receives a template of one of those shapes (it shouldn't,
given the migration mapping above), render a plain placeholder: "Score entry for this composition
isn't built yet."

=== VERIFY ===
  1. Every existing S1 behaviour still works exactly as before: a Badminton match still accepts
     21-19, 18-21, 21-15 with the outcome strip reading correctly; a Cricket match still falls
     back cleanly with no error; Football still accepts a 2-2 draw and Basketball still rejects
     one; Walkover/Retired/Disqualified/AdminDecision/NoResult all still behave identically to
     before.
  2. The outcome strip and saved outcome object now show margin computed direction-aware (verify
     by temporarily testing a mock lower-is-better B1 template and confirming margin reads
     correctly - even though none of the five real seeded sports are lower-is-better, the
     computation must be provably correct, not just untested-but-assumed-fine).
  3. A Badminton match's saved outcome includes a `unitsMargin.Game` value (e.g. 2 games to 1 ->
     unitsMargin.Game = 1 for the winner, -1 for the loser); a Football match's saved outcome has
     no unitsMargin field at all (absent, not zero).
  4. A Cricket match's outcome has metricValue null and margin absent for both sides, winner
     resolved purely from declaredWinnerId - structurally identical in effect to the old
     winner_only behaviour, just now sourced from an A7xB7 template instead of a special case.
  5. Opening the Template Library shows five seeded templates (one per sport) plus any created via
     the "Advanced" Nature picker, with correct shape icons.
  6. Creating a new tournament and selecting Badminton now shows an "Assign Scoring Template" sub-
     step offering the seeded "Badminton" template before the Round Robin/Elimination path begins.
  7. The B2 editor for the Badminton template shows a two-level hierarchy (Point, Game) and no
     fields from any other shape; the Match Tiebreak panel for that same template is read-only and
     greyed with the "always produces a result on its own" explanation.
  8. The Standings Metric Chain panel is visually and physically separate from the Match Tiebreak
     panel on every template, each with its own explainer line.
  9. Editing a saved template's points-to-win value afterward does NOT change the score-entry
     validation on a tournament that already froze its own copy of that template at Assign-
     Template time.
  10. Searching the codebase for scorePayload returns hits only inside deriveOutcome and the
      drawer's score inputs - nowhere else, exactly as the original S1 architectural rule required.
```

---

## Notes on choices made in Part 3, Phase T1

- **Doing this before S2/S3/S4 is deliberate sequencing, not scope creep.** Standings recompute
  (S2) reads metric names and directions from a template's declared chain; amend/cascade (S3)
  needs a stable, correct Match Outcome contract to diff against for blast-radius calculation.
  Building either against the old three-hardcoded-template contract would mean redoing them anyway
  once this migration eventually happened - better to absorb that cost now, before anything is
  built on top of it.
- **Cricket's fallback becomes semantically clean rather than staying a special case.** The old
  model needed an explicit "unmapped -> winner_only" carve-out. In the new model, an unmapped sport
  simply defaults to A7 None x B7 Direct outcome, which *is* winner_only's actual meaning - no
  carve-out required, the fallback is just an ordinary Nature like any other.
- **B3/B4/B5/B6 are built into the Template Library but deliberately left unexercised.** Faking a
  High Jump or Weightlifting sport into this app's inherently 2-sided bracket/RR format flow would
  either misrepresent how those sports actually work or require resolving a genuine open question
  in the underlying model (whether B4's per-attempt "match" is really 2-sided the way
  [[module-tms-scoring]] §2.4 currently asserts, given real high jump competitions have many
  competitors) - not a call to make silently inside a UI prompt.
- **The freeze-point snapshot is implemented now, not deferred**, because it's far cheaper to build
  correctly from the start than to retrofit once tournaments already hold live template references
  that need migrating to snapshots later.
