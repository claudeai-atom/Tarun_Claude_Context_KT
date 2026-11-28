---
name: prompt-tms-athletics-field-format-base44
description: Copy-paste Base44 prompt (Part 4, Phases F1-F2) that adds Athletics to the TMS prototype together with a new N-participant Field Format alongside the existing Round Robin/Elimination formats -- since Athletics events (Track B5, Field B3/B4, Combined B6) are structurally not 2-sided and cannot be forced through a bracket. Adds Event Disciplines (100m, Long Jump, High Jump, Decathlon), format-legality filtering by Nature, a Session object mirroring Match, and adaptive Field Result entry per Axis B shape.
metadata:
  type: project
---

# Base44 prompt — Athletics & the Field Format (Part 4)

**Why this is a new Part, not "add a sport."** Football, Basketball, Cricket, Badminton, and
Volleyball all fit the existing Round Robin/Elimination formats because every one of their
matches is 2-sided. Athletics events aren't: a 100m race is N runners ranked by time (B5, no
"versus"), a Long Jump is N competitors ranked by best attempt (B3), a High Jump is N competitors
against a rising bar (B4), and a Decathlon aggregates ten such legs (B6). Forcing any of these
through a bracket would misrepresent the sport. [[module-tms-scoring]] §2 anticipated exactly this:
*"If a sport's nature is B5, offering Round Robin at tournament creation offers something that can
never be scored... the format list should be filtered by scoring nature so the impossible
combination cannot be chosen at all."* This phase implements that filter for real, for the first
time.

**Depends on [[prompt-tms-scoring-templates-base44]] (Part 3, Phase T1) already being applied** —
this phase needs the Nature/Template model, the Template Library, and the "Assign Scoring
Template" wizard sub-step to already exist. Do not run this against a prototype still on the old
3-hardcoded-template model.

**Correction to the Template spec, applied here for the first time it's actually implemented:**
B3 (Best-of-attempts) tiebreak is **not** the same as B4's. B4 (High Jump/Pole Vault) has pass/fail
at each height, so its countback is about *fewer failures*. B3 events with no pass/fail concept
(Long Jump, Shot Put, Discus, Javelin — every attempt just produces a distance) tie-break by
comparing each competitor's **next-best valid attempt**, not failure counts. Build B3's countback
as an ordered comparison of 2nd-best, 3rd-best, etc. attempts; keep B4's countback as fewer
failures, unchanged.

Spec: [[module-tms-scoring-templates]], [[module-tms-scoring]], [[module-tms-sports-library]].

Paste Phase F1 first, verify it, then paste F2.

---

## PHASE F1 — Athletics sport, Event Disciplines, format-legality filter, Field Format setup

```
This EXTENDS the existing prototype, which already has the format flow, Phase S1 scoring, and the
migrated Template Library (Part 3, Phase T1). Before writing anything, read the current code and
find: the Sport dropdown and Competition Setup step, the sport-to-Nature map, the Template Library
and the "Assign Scoring Template" wizard sub-step, and the format selector (Round Robin / Single
Elimination / Double Elimination).

DO NOT rebuild the existing Round Robin 5-step path, the Elimination 4-step path, the allocation
board, the bracket, the Berger schedule, the scheduling screen, deriveOutcome, the result drawer,
or any of the five existing sports' behaviour. This phase is ADDITIVE: a new sport, new Event
Disciplines, a new format option, and a filter on which formats a given Nature may use. Still
front-end only: no backend, no database, no auth, all state in React, nothing persists on refresh.

=== ADD ATHLETICS AS A SPORT, WITH EVENT DISCIPLINES ===

Add "Athletics" to the Sport dropdown. Unlike the other five sports, Athletics has more than one
Event Discipline with DIFFERENT Natures - so selecting it must reveal a new "Event Discipline"
sub-step before Format is chosen (the other five sports have exactly one implicit Event
Discipline and skip this sub-step entirely - auto-collapse, do not show a single-option picker for
them).

Athletics Event Disciplines, EXACTLY these four (do not add more - this is a deliberately
representative subset, not the full real-world Athletics programme):

  100m              -> A2 Time x B5 Field rank
  Long Jump         -> A3 Distance x B3 Best-of-attempts
  High Jump         -> A3 Distance x B4 Progressive bar
  Decathlon         -> A1 Points x B6 Aggregate legs
      (represent this with a 3-leg subset standing in for the real ten-event decathlon, to keep
       seed data tractable: Leg 1 "100m" (A2 Time x B1 Single value), Leg 2 "Long Jump" (A3
       Distance x B3 Best-of-attempts), Leg 3 "Shot Put" (A3 Distance x B3 Best-of-attempts).
       Note in a code comment that a real decathlon has ten legs and that High Jump/Pole Vault
       legs would themselves be B4 in full detail - simplified here on purpose.)

=== FORMAT LEGALITY FILTER ===

The format selector currently offers Round Robin / Single Elimination / Double Elimination
unconditionally. Add a fourth option, "Field Format" (built in this phase), and filter ALL FOUR by
the resolved Nature (from Sport directly for the five existing sports, from Sport + Event
Discipline for Athletics):

  Nature is B1, B2, or B7 (Football, Basketball, Cricket, Badminton, Volleyball) ->
    Round Robin, Single Elimination, Double Elimination are SELECTABLE.
    Field Format renders DISABLED with the reason: "Not applicable - this Event Discipline has no
    two-sided matches to pair."

  Nature is B3, B4, B5, or B6 (any Athletics Event Discipline) ->
    Field Format is SELECTABLE.
    Round Robin, Single Elimination, Double Elimination all render DISABLED with the reason:
    "Not applicable - this Event Discipline has no two-sided opponent to eliminate or pair."

Never hide a disabled format option - always render it with its reason, exactly like every other
disabled-with-reason control already built elsewhere in this prototype (e.g. Blocked match cards).

=== FIELD FORMAT SETUP PATH (3 steps, mirrors the existing paths' shape, much lighter) ===

Step 1 - Rules:
  Number of participants/entries (stepper or free entry list, reuse whatever participant/team
  registration mechanism already exists elsewhere in the wizard, applied as a flat entry list -
  there is no bracket seeding, no group allocation, just "who is entered").
  A read-only note showing the resolved Nature and its Template (from the already-completed
  "Assign Scoring Template" sub-step), e.g. "100m - A2 Time x B5 Field rank - World Athletics
  100m template."
  This phase supports a SINGLE round only (one Session, straight to final result) - no heats, no
  qualifying rounds. Add a disabled "Heats -> Final" toggle with the note "Multi-round progression
  - not in this phase" so the intent is visible without building it.

Step 2 - Entry List:
  A simple list of entered participants. Optional "Randomise Lane/Order" button that shuffles a
  display-only lane/order number next to each entry (cosmetic only for B5 track events, hidden
  entirely for B3/B4/B6 since lane order isn't meaningful for those).

Step 3 - Review & Publish:
  Summary of the Event Discipline, Nature, Template, and entry list. "Publish" locks the entry
  list and creates the Session (below) - matching the existing "locks structure on publish"
  pattern from Round Robin/Elimination Review steps exactly.

=== THE SESSION OBJECT (mirrors Match, does not replace it) ===

A Field Format publish creates ONE Session object per Event Discipline (not per pair - there is
only ever one Session, since there's no bracket to generate multiple matches from). Mirror the
existing Match object's two-state-machine pattern exactly, renamed for a Session:

  sessionStatus: 'Scheduled' | 'Live' | 'Completed' | 'Postponed' | 'Cancelled' | 'Abandoned'
  resultStatus:  'NotEntered' | 'Draft' | 'Published' | 'Amended'
  entries: [ { participantId, laneOrder (nullable) } ]
  fieldResult: null | Field Result (built in Phase F2)
  version: integer, starts at 0
  history: array, same shape as Match's history

Do not add resultType/reasonCode/declaredWinnerId to a Session - those are Match-specific concepts
(Walkover/Retired/etc. don't apply the same way to a field event with N participants; a no-show
entry is just absent from the ranked result, handled in Phase F2).

=== VERIFY ===
  1. Selecting Athletics in Competition Setup reveals an Event Discipline sub-step with exactly
     the four EDs listed above; selecting any other sport does not show this sub-step at all.
  2. Selecting "100m" resolves its Nature (A2 Time x B5 Field rank) and the Assign Scoring
     Template sub-step offers a matching template.
  3. With 100m selected, the format selector shows Field Format selectable and Round Robin/Single
     Elimination/Double Elimination all disabled with the stated reason.
  4. With Badminton selected (unchanged from before), the format selector shows Round Robin/Single
     Elimination/Double Elimination selectable and Field Format disabled with its reason.
  5. Completing the Field Format's 3-step setup for 100m with 6 entries publishes exactly one
     Session, locked, with sessionStatus 'Scheduled' and resultStatus 'NotEntered'.
  6. No existing Round Robin or Elimination behaviour changed for the five original sports.
```

---

## PHASE F2 — Field Result entry, adaptive per Axis B shape

```
This EXTENDS Phase F1. Before writing anything, find the Session object, the existing result
drawer's shell (header, participants/entries, outcome strip, Save draft / Publish buttons) so you
can reuse its visual pattern, and the existing match card states.

DO NOT touch Match, deriveOutcome, or the result drawer used for Football/Basketball/Cricket/
Badminton/Volleyball - Sessions get their OWN result entry surface, parallel to matches, not a
retrofit of the match drawer.

=== SESSION CARD STATES (mirrors match card states) ===

Render Session cards with the same visual language as match cards: Not Entered, Live (amber
provisional), Published (final), Blocked (disabled action + reason - e.g. fewer than 2 entries),
Postponed/Cancelled/Abandoned (no action). There is no Bye state for a Session (byes are a
2-sided-bracket concept).

=== FIELD RESULT CONTRACT ===

  {
    sessionId,
    ranked: [ { participantId, metricValue, rank, tieGroupId } ],   // B5, B3
    heightResult: [ { participantId, bestHeight, failuresAtBestHeight, failuresOverall, rank,
                       tieGroupId } ],                              // B4 only
    legResults: [ { participantId, legs: [ {legName, rawValue, convertedPoints} ],
                     totalPoints, rank, tieGroupId } ],             // B6 only
  }
  Use exactly one of `ranked` / `heightResult` / `legResults` depending on the Session's Nature -
  the other two stay null. This is deliberately three shapes, not one generic row, because a
  height-ladder result and a summed-legs result carry genuinely different fields.

=== RESULT ENTRY, ONE SCREEN PER SHAPE ===

A "Enter Result" action on a Session card opens a right-side drawer (same visual chrome as the
match drawer: header with Session name + status pill, Save draft / Publish at the bottom) whose
BODY is one of these three, chosen by the Session's Nature:

  B5 (100m): a table, one row per entry - Name, one number input (Time, seconds, matching the
    template's precision). Live-updating Rank column recomputed on every keystroke, ascending by
    time (direction from the template). Equal times get the same rank and a visual tie-group
    indicator (matching border colour or a small linked icon) per the template's deadHeat setting.

  B3 (Long Jump): a table, one row per entry, N columns (one per attempt, N = template.params.
    attempts) plus a "Foul" toggle per attempt cell. Live-updating Best column (highest valid,
    non-foul attempt) and Rank column, descending by Best. TIE HANDLING (the corrected rule): if
    two entries share the same Best value, compare their next-best valid attempt, then the next,
    until the tie breaks or all attempts are exhausted (in which case they share the rank).

  B4 (High Jump): the most complex screen - build it as a HEIGHT LADDER, not a flat table.
    Columns are HEIGHTS (starting at template.params.startThreshold, incrementing per
    template.params.incrementMode/incrementValue), rows are entries. Each cell is a 3-state
    control (Clear / Fail / Pass) for that entry at that height, up to template.params.
    attemptsPerThreshold attempts per height (show attempt count used, e.g. "O-X" style: clear on
    first = "O", clear on second = "XO", etc.) An entry is eliminated (greyed, no further cells
    editable) after template.params.eliminateAfterMisses CONSECUTIVE fails at any height, unless
    they Passed that attempt (Pass doesn't count as a miss). Live-updating Rank column: highest
    height cleared wins; ties break by fewer failures AT that height, then fewer failures overall,
    then a "Jump-off required" flag if template.params.jumpOffFallback is true and the tie
    persists (render this as a visible badge, no need to actually resolve a jump-off in this
    prototype).

  B6 (Decathlon): a grid, one row per entry, one column PER LEG (3 legs per the F1 seed). Each
    cell takes the raw value for that leg (a time or a distance, labelled per leg). A "Points"
    sub-row/column per leg shows a MOCK converted points value - implement any simple monotonic
    mock formula (e.g. points = round(rawValue * a per-leg multiplier constant) is fine, it does
    not need real IAAF accuracy) and label it clearly "(mock conversion)". A Total column sums
    converted points across the three legs. Live-updating Rank column, descending by Total.

Below the shape-specific body, an OUTCOME STRIP (same pattern as the match drawer) rendering the
current top-3 in plain text, e.g. "1. Amara Singh - 11.42s   2. ...", updating live as values are
entered.

=== PUBLISH ===

Publish sets resultStatus 'Published', sessionStatus 'Completed', writes the appropriate Field
Result shape, increments version, appends to history. There is no advancement to wire (a Session
has no bracket downstream of it in this phase) - Publish simply finalises the ranked result.
Publishing is blocked (with reasons shown, never silently disabled) if any entry has no result at
all - a Session cannot publish with someone entirely unmarked, unlike a match which can have
Blocked/TBD participants.

=== VERIFY ===
  1. Entering times for a published-ready 100m Session live-updates rank on every keystroke, and
     two identical times share a rank with a visible tie indicator.
  2. A Long Jump entry whose best attempt ties another entry's best is broken by comparing their
     respective next-best attempts, not by failure count.
  3. A High Jump ladder correctly eliminates an entry after the configured consecutive misses,
     greys out its later height columns, and still lets it retain its rank from the last height it
     cleared.
  4. A High Jump tie at the same best height with equal failures at that height shows the "Jump-
     off required" badge.
  5. The Decathlon grid sums three mock-converted leg scores into a Total that drives Rank, and
     the mock conversion is visibly labelled as mock, not presented as real IAAF scoring.
  6. Publishing a Session with one entry still unmarked is blocked with a stated reason, not
     silently disabled.
  7. None of the five original sports' match cards, drawer, or deriveOutcome changed.
```

---

## Notes on choices made in Part 4

- **A new Session object, not a repurposed Match, is the load-bearing decision.** Match's
  resultType/reasonCode/declaredWinnerId vocabulary (Walkover, Retired, Disqualified...) is built
  for a 2-sided contest and doesn't translate cleanly to "one runner didn't show up to a 6-person
  race" - that's just an absent entry, not a special result type. Keeping Session separate avoids
  bending Match's contract to cover a shape it was never designed for.
- **Single round only, no Heats -> Final, is a deliberate cut**, left visible as a disabled toggle
  rather than silently absent, so the gap is legible rather than looking finished.
- **The Decathlon leg conversion is explicitly mocked and labelled as such.** Building real IAAF
  scoring tables would be a research task, not a UI task, and would suggest a precision this
  prototype doesn't actually have.
- **The B3/B4 tiebreak correction (next-best-attempt vs. fewer-failures) is applied here because
  this is the first time either is actually implemented**, not just described - worth getting
  right now rather than carrying the earlier spec's conflation into working code.

**Related:** [[prompt-tms-scoring-templates-base44]] (Part 3 - the Template model this phase
depends on), [[module-tms-scoring-templates]], [[module-tms-scoring]] §2 (the B5-breaks-the-model
observation this Part directly answers).
