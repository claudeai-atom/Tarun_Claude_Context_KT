---
name: prompt-tms-template-creation-stepper-base44-v3
description: Base44 prompt Phase T4 v3 - consolidated, supersedes v2. 4-step Create Template stepper with per-Axis config and validations, B3/B4/B5 fouls and statuses, V1 final-score-only tie-break (winner + decided-by label), result drawer V1 behaviour, Round Robin points table with auto standings, and a Spec notes toggle for designer/dev review. Depends on T1 and T3.
metadata:
  type: project
---

# Base44 prompt - Phase T4 v3 (supersedes v2)

Written 2026-11-11. Basis: [[module-tms-template-config-by-axis]], [[module-tms-tiebreak-config-by-axis]], [[module-tms-template-field-consumer-matrix]], [[module-tms-scoring-axis-guardrails]], [[source-register-scoring-rules]]. Standing rule: [[feedback-tms-never-authors-axes]]. Not included on purpose: Leaderboard heats for B3/B4 (Format spec section 10, not built), qualifying standards (FF-O9), reduced points for extra-time results and extra-time/shootout score capture (post-V1, in memory).

```
This EXTENDS an existing React prototype. First read the code and confirm Phase T1 (Template Library +
editor) and T3 (Nature-keyed library, Assign picker) exist. If not, STOP and say so. Front-end, React
state only. DO NOT touch draw generation, match cards, the Library list layout, or the Assign Scoring
Template picker (except where stated). Reuse existing components; no new design system.

GOAL (4 parts): A) 4-step Create Template stepper. B) Result drawer V1 behaviour. C) Round Robin
points table + auto standings. D) "Spec notes" toggle so designer and dev can read every rule.

HARD RULES
 - Never render an Axis A/B picker. Nature comes only from Sport -> Event Discipline.
 - Never pre-fill a sport rule value (points, sets, attempts, durations, heights). Rule fields start
   EMPTY; placeholders describe the field, never a federation number. Seeded templates keep values and
   show a "Rule source not recorded" badge.
 - Operator labels use result-type language ("Distance - Best of attempts"); codes only in tooltips.
 - V1 SCOPE: a result records the FINAL score only. That score defines win / loss / draw. No extra-time
   period rows, no shootout scores, no reduced points for extra-time results.
 - Nature labels: B1 Single value, B2 Nested units, B3 Best of attempts, B4 Progressive bar,
   B5 Single metric whole field, B6 Aggregate legs, B7 Direct outcome.
   Participants: B1/B2/B7 two-sided; B3/B4/B5 whole field (N participants, ranked); B6 per leg.

PART A - STEPPER (Template Library > Create Template)
Steps: 1 Nature - 2 Configure - 3 Match Tiebreak - 4 Review. Step 3 appears ONLY for B3, B4 and B6;
for B1, B2, B5 and B7 the stepper has 3 steps (Nature - Configure - Review) and no tiebreak step (tie
rules for B1/B2 live in the Round Robin stage config and the scoring screen, never in the template). Linear, completed steps clickable, Next
disabled until the step is valid, inline errors (icon + text) with focus on the first error, autosave
Draft on Next, unsaved-changes guard on Cancel/Back. Existing templates open with all steps complete.

STEP 1 NATURE: Template Name (3-60 chars, unique within Nature). Sport, then Event Discipline
 (single-select, disabled until Sport chosen). Choosing the ED shows the Nature read-only as a human
 label + icon. Rule source block (collapsible): Federation, Document title, Edition, Effective from,
 Clause, URL optional. Optional for Draft, required to Activate. Library rows without it show
 "No rule source".

STEP 2 CONFIGURE (generated from Nature)
 Block A - what is measured (all Natures except B7; B6 shows "Defined per leg"):
  Metric label (required, 1-30 chars). Direction defaulted from result type: Time lower wins; Points,
  Distance, Mass, Judged higher wins; Count has NO default and blocks Next until chosen. Overriding a
  default needs a "Confirm: <opposite> wins" tick; Review prints direction in words. Unit, precision,
  rounding (half-up / truncate, never pre-set): Points integer; Time s, min:s, h:min:s, hundredths or
  thousandths; Distance m, cm, mm with whole/0.1/0.01; Mass kg with whole/0.5/0.1; Count integer;
  Judged scale min, max, step (min < max, step > 0, range divisible by step). Store integers in the
  smallest unit.
 Block B - how it composes (show ONLY this Nature's fields):
  B1 Single value: "Timed?" (only when result type is Points) -> periods count (>=1) and length (>0),
     informational only.
  B2 Nested units: exactly TWO tiers, no level list. The match is won by winning N units; a unit is won
     by racing to a score target. No win-type dropdown. The score name ("Points", "Games") is the Block A
     label, not asked again. Render as plain sentences:
       "The match is won by the first side to win [N] [Unit name]s."   (N >= 1; UI shows derived text
        "Best of 2N-1", never a separate field)
       "A [Unit name] is won by the first side to score [X] [Block A label], winning by at least [Y];
        if the score reaches [Z], that side wins."   (X >= 1; Y >= 1 required, never pre-filled, 1 = no
        lead needed; Z optional, Z >= X)
     Fields: Unit name (text, e.g. Set, Game, Frame), N, X, Y, Z. NO tiebreak-at field (cap covers it).
     Checkbox "The deciding [Unit name] is played differently", shown only when N >= 2: reveals X', Y',
     Z' with the same validations. The deciding unit is derived, never marked by the scorer: it is the
     next unit when both sides have won N-1.
     Legal finished unit score, loser on l: winner = min(max(X, l+Y), Z); drop the min when no cap.
     Use it to reject illegal unit scores, to auto-advance a row to the next unit, and to stop entry
     rows when a side reaches N units. Show a live preview under the sentences listing generated valid
     and invalid example scores. Never pre-fill any value.
  B3 Best of attempts: attempts per athlete (>= 1). Fouls are set in Block C, not here.
  B4 Progressive bar: metric locked to height (Distance), direction locked higher-wins and not
     overridable; start height (>0), single increment (>0), attempts per height (>=1), elimination
     after consecutive misses (>=1), pass allowed (yes/no).
  B5 Single metric whole field: nothing beyond Block A.
  B6 Aggregate legs: ordered legs (>= 2), each = discipline -> leg Nature -> library template (not
     B6/B7) or inline mini-form, and each leg template must itself be valid. Aggregation: sum of raw /
     sum of converted points / sum of ranks. Raw sum needs legs sharing result type and unit, else
     block naming the mismatching legs. Converted points needs a points table (rows: leg, formula or
     lookup, source note); Next blocked with "Table source required".
  B7 Direct outcome: allowed reason codes (multi-select, >= 1).
  Combination notes: B3 with Time = best is lowest; B3 with Judged = scale applies per attempt; A7 with
  B7 = no Block A. Uncommon pairings still generate the form with a one-line "Uncommon combination" note.
 Non-played results (walkover, retired, disqualification) are NOT template config. Remove any such
  fields: they are handled one consistent way on the scoring screen for every template.
 Block C - FOULS AND STATUSES (B3/B4/B5 only): toggle "Activate fouls and statuses", OFF and empty by
  default. OFF: the entry body offers no status buttons; a participant with no valid result is simply
  unranked ("No mark" B3, "No height" B4, blank B5 - derived, not configurable). ON: show catalog
  FOUL (B3 only), FAIL (B4 only), DNS, DNF, DQ (all three Natures). The admin switches on the ones the
  sport uses and MUST define each one's effect, else Next is blocked ("Define what <status> does").
   Attempt-level (FOUL, FAIL): "Counts as a used attempt" yes/no; B4 also "Counts toward
    consecutive-miss elimination" yes/no.
   Participant-level (DNS, DNF, DQ): Result = Unranked / Ranked last / Keep best valid result so far
    (DNF only). Marks = Keep / Void. "Eligible to advance" locked No for DNS and DQ.
   Each active status shows a one-line plain-English consequence generated from the selectors.
  Result drawer shows status buttons only for active statuses.

STEP 3 MATCH TIEBREAK (B3, B4, B6 ONLY; never pre-select; ordered list builder from a named library, drag to reorder)
 V1: steps are NAMED LABELS ONLY, no parameters and no scores. Library: next-best attempt countback,
 fewest attempts at final height, fewest total failures, jump-off, best single-event score, admin
 decision. Each Nature only lists legal steps (countback and jump-off: B3/B4; best single-event score:
 B6). Duplicates blocked.
  B1/B2 have NO tiebreak step and no template tie config of any kind (no extra time / shootout /
   sudden death / golden point / replay / draw stands library, no canKnockout, no metric chain).
  B3/B4: countback order list (B3 next-best attempt; B4 fewest attempts at final height, fewest total
   failures) + final decider; "Applies to": first place only / all places (required). With first
   place only, lower places share a rank.
  B5: info only (dead heats stand, tied athletes share a rank). B6: required "Aggregate tiebreak" list
   (best single-event score, leg wins, rank in a named leg); each leg keeps its own ties. B7: none.
 Required non-empty list for B3, B4 and B6.

STEP 4 REVIEW + DRY RUN
 Left: plain-English summary of every setting (direction in words, statuses with consequences, tie
 steps), rule source at top, missing recommended items flagged. Right: dry run with the SAME entry body
 and compute path as the result drawer: B1 two sides with a final score (per-period grid when Timed);
 B2 unit rows with auto-advance and illegal-unit-score rejection; B3 attempt rows
 for a sample field of >= 3; B4 height rows Pass/Fail/Skip for a sample field of >= 3; B5 sample field of
 >= 3; B6 one sub-block per leg using that leg's arity; B7 winner select. For B3/B4/B5 one button per
 ACTIVE status; inactive statuses cannot be entered. Show derived winner/rank, margin, and for B3/B4/B6
 which tie step applied. Buttons: Reset, Load tie example (B3/B4/B6 only). Save as Draft always; Activate
 needs all steps valid, rule source complete, and one dry run completed this session. Drafts hidden
 from the Assign picker. No template is ever filtered out of Elimination (canKnockout is removed).

VERSIONING (proposed, flag as proposed in Spec notes): editing an Active template creates a new version
 with a required "Effective from" date; prior versions read-only. The Assign picker uses the latest
 version effective on or before the tournament start; the event snapshots that version when the Event
 Discipline is created (existing freeze rule). Library shows version chip and history.

PART B - RESULT DRAWER V1 (two-sided templates B1/B2)
 Enter FINAL score for both sides (B2: unit rows). Derived: higher wins; a B2 match can never be
 level. B1 level score = draw ONLY when the stage allows draws (Round Robin stage setting "Draws
 allowed" = Yes; Elimination never). Otherwise, when level, show a required "Winner" select + an
 OPTIONAL free-text "Decided by" note (max 40 chars, e.g. "Penalties"); no library, no configuration, no
 scores for the decider. Audit log records "winner set manually on a level score". Cannot publish
 until a winner exists (or a draw is legal). B3/B4/B5 keep their existing entry bodies plus
 status buttons from Block C; ranking uses the best valid value, then the template's countback.

PART C - ROUND ROBIN POINTS + AUTO STANDINGS (stage config for Round Robin only)
 Add "Draws allowed" (Yes/No, required, start empty; hidden when the template is B2 because a B2
 match can never be level). Add "Standings points": Win, Draw, Loss integers >= 0, required, start
 empty; Win > Draw >= Loss; Draw shown only when Draws allowed = Yes. Standings table generated from
 the Nature: Played, Won, Drawn, Lost, Score for, Score against, Difference, Points (B2 adds Units
 won, Units difference). Order by the locked cascade with a FIXED, non-configurable metric chain:
 Points -> head-to-head mini-table among tied teams -> score difference -> score for (B2: units
 difference -> score difference -> score for) -> fair play -> toss. Direction is higher-is-better.
 Recompute on every publish or amendment. Teams still level after the cascade share a rank with a
 "Level" badge and a "Record toss" action. A win set via the Winner path counts as a normal win. Do not change Elimination or Leaderboard.

PART D - SPEC NOTES (designer + dev review)
 A "Spec notes" toggle in the stepper header. When on, every field shows an (i) popover: "Used for:
 <consumer>" and "Rule: <validation>", and Review shows a Rules list for the chosen Nature (fields,
 validations, and tie logic for B3/B4/B6). Static text from a single data object, no new logic.

DATA MODEL: template { id, name, sportId, edId, status Draft|Active|Archived, ruleSource{},
 dryRunPassedAt, versions[{version, effectiveFrom, measurement{label, direction, directionOverridden,
 unit, precision, rounding, scale}, structure{by Nature}, statusesEnabled, statuses[{code, active,
 countsAsAttempt, countsTowardElimination, result, marks, eligibleToAdvance}], ties{steps[],
 appliesTo} (B3/B4/B6 only)}] }. match result { finalScore, winner, decidedNote|null, isDraw }. RR stage
 { drawsAllowed, pointsWin, pointsDraw, pointsLoss }. Migrate existing templates as version 1, ruleSource
 empty, status Active; drop nonPlayed, canKnockout and B1/B2 ties from migrated data.

VERIFY
 1 3 steps for B1/B2/B5/B7, 4 steps for B3/B4/B6; no axis control anywhere. Choosing Long Jump shows read-only "Distance - Best of
   attempts"; ED disabled until Sport chosen.
 2 Time defaults lower wins; Count blocks Next until chosen; no rule field is pre-filled.
 3 B2 cap < target blocked; no Win type control exists; B6 raw sum across Time and Distance legs blocked
   naming legs; converted points without a table blocked; B4 direction cannot be overridden.
 4 Block C: toggle starts OFF; DNF switched on with no Result blocks Next; FOUL only for B3, FAIL only
   for B4; DNS/DQ cannot be eligible to advance; inactive statuses never appear as buttons.
 5 Tiebreak: B1/B2 templates show no tiebreak step and no walkover/retired/DQ fields; B3/B4 require
   first place / all places; no template is ever hidden from Elimination.
 6 Result drawer: B1 level score with Draws allowed = No forces Winner (required) + optional free-text
   note and no scores; with Draws allowed = Yes it publishes as a draw; a B2 match can never be level.
 7 Standings: Draws allowed + Win/Draw/Loss required, Draw shown only when Draws allowed = Yes; table
   order is points, head-to-head, then the fixed chain; fully level teams show "Level" until a toss is
   recorded.
 8 Activate disabled until a dry run succeeds and a rule source exists. Editing an Active template asks
   for an effective date and creates version 2; earlier events keep their snapshot.
 9 Spec notes toggle shows consumer + rule on every field.
```
