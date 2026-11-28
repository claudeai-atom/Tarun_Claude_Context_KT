---
name: prompt-tms-template-creation-stepper-base44-v4
description: Base44 prompt Phase T4 v4 (2026-11-26) - consolidated update of the Create Template stepper for the CONFIRMED axes only (A1 Points, A2 Time, A3 Distance, A4 Mass, A5 Count, B1 Single value, B2 Nested units) plus the Format/scoring behaviour that goes with them. Supersedes v3 for those parts; leaves A6, B3-B7, Block C and the B3/B4/B6 tiebreak step exactly as already built.
metadata:
  type: project
---

# Base44 prompt - Phase T4 v4 (supersedes v3 for confirmed axes)

Written 2026-11-26. Spec: [[module-tms-template-config-confirmed-axes-designer-handoff]]. Not covered on purpose (leave as built): A6 Judged, A7, B3-B7, Block C statuses, Step 3 tiebreak for B3/B4/B6, heats, versioning. Standing rules: [[feedback-tms-never-authors-axes]], [[feedback-lovable-prompt-credit-optimization]] (one consolidated paste).

```
This UPDATES an existing React prototype (Create Template stepper, result drawer, Round Robin stage
config). First read the code and apply the spec below to what exists; where older behaviour conflicts
with this prompt, THIS PROMPT WINS. Front-end, React state only. DO NOT TOUCH: draw generation, match
cards, Library list layout, Assign picker, A6 Judged fields, Natures B3-B7, Block C (fouls/statuses),
Step 3 Match Tiebreak for B3/B4/B6, Leaderboard/Elimination screens. Reuse existing components.

HARD RULES
 - Never render an Axis A/B picker. Nature comes only from Sport -> Event Discipline, shown read-only as
   a label + icon ("Points - Single value"); codes only in tooltips.
 - Never pre-fill a sport rule value. Rule fields start EMPTY; required choices start unselected;
   placeholders describe the field, never a federation number. Existing seeded templates keep their
   values and show a "Rule source not recorded" badge.
 - Every field must feed something on the scoring screen or standings. V1 records the FINAL score only
   (no extra-time or shootout scores, no events). Store integers in the smallest unit.

1) STEPPER
 B1 and B2 templates: 3 steps - 1 Nature, 2 Configure, 3 Review. NO tiebreak step. (B3/B4/B6 keep their
 existing 4 steps.) Linear, completed steps clickable, Next disabled until valid, inline errors (icon +
 text) focusing the first error, autosave Draft on Next, unsaved-changes guard.
 Step 1: Template name (3-60 chars, unique within Nature), Sport, then Event Discipline (disabled until
 Sport chosen). Rule source (collapsible): Federation, Document title, Edition, Effective from, Clause,
 URL optional; optional for Draft, required to Activate.
 Step 3 Review: plain-English summary (direction printed in words, e.g. "Fewer wins"), rule source on
 top, dry run using the SAME entry body and compute path as the result drawer (section 4) with a sample
 two-sided match showing derived winner and margin; Reset button. Activate needs all steps valid, rule
 source complete, one dry run this session. Drafts hidden from the Assign picker.

2) STEP 2 CONFIGURE - BLOCK A (replace the old direction/unit/precision/rounding block for these types)
 Always: Metric label (required, 1-30 chars). Nothing else is asked except:
  Points: label only. Higher wins, whole number. No direction control.
  Time: Format+precision as ONE required dropdown: seconds | min:s | h:min:s, each at whole |
   hundredths | thousandths. Lower wins, fixed. No rounding field.
  Distance: Unit+precision as ONE required dropdown: metres 2 decimals | metres 1 decimal | centimetres
   whole | millimetres whole. Higher wins, fixed. No rounding field.
  Mass: Precision required: whole | 0.5 | 0.1 kg (unit is kg only). Higher wins, fixed.
  Count: Direction required, NO default: "More is better" | "Fewer is better"; Next blocked until
   chosen; whole number.
 Remove for these five: the "Confirm: <opposite> wins" override, rounding, unit/precision selectors not
 listed above, plausible range. Scorer types values at the chosen precision (input mask matches it).
 Leave Judged exactly as built.

3) STEP 2 CONFIGURE - BLOCK B
 B1 Single value (two-sided, one final score each):
  "Timed?" Yes/No, required, shown ONLY when the metric is Points (never for Time, Mass, Count).
  If Yes: Period name (text), Number of periods (>= 1), Period length (optional, > 0, display only).
  Timed Yes -> scorer enters a score per period per side and the final score is the computed sum.
  Timed No -> one score per side.
 B2 Nested units (two-sided, first to N units). Exactly TWO tiers, no level list, no win-type control,
  no tiebreak-at. The score name comes from the Block A label. Render as plain sentences:
   "The match is won by the first side to win [N] [Unit name]s."  (N >= 1; derived text "Best of 2N-1")
   "A [Unit name] is won by the first side to score [X] [label], winning by at least [Y]; if the score
    reaches [Z], that side wins."  (X >= 1; Y >= 1 REQUIRED, 1 = no lead needed; Z optional, Z >= X)
   Checkbox "The deciding [Unit name] is played differently" (only when N >= 2) reveals X', Y', Z' with the
   same rules. The deciding unit is DERIVED (next unit when both sides have N-1), never marked by the
   scorer. Unit name is a text field (Set, Game, Frame).
  Legal finished unit, loser on l: winner = min(max(X, l+Y), Z) (drop the min when no cap). Use it to
  reject illegal unit scores with the failing rule, auto-advance rows, and stop rows when a side has N
  units. Show a live preview under the sentences listing generated Valid / Invalid example scores.
 REMOVE from B1/B2 templates everywhere (UI, data, Review, Spec notes): walkover/retired/disqualification
  fields, tiebreak steps, extra time/shootout/sudden death/golden point/replay/draw-stands library,
  canKnockout and its Assign-picker filtering, per-template standings metric chain. B7 loses only
  "keep partial score on Retired". Migrate existing templates by dropping those fields.

4) RESULT DRAWER (two-sided B1/B2)
 Enter FINAL score for both sides (B1 Timed: per-period grid; B2: one row per unit, two score boxes,
 inline rejection of illegal scores, auto-advance, rows stop at N units). Winner derived: higher wins for
 Points/Distance/Mass; LOWER wins for Time; Count follows its chosen direction. A B2 match is never level.
 Level B1 score: if the stage has Draws allowed = Yes publish as a draw. If No, show a required
 "Winner" select plus an OPTIONAL free-text "Decided by" note (max 40 chars); no scores for the decider;
 no library; audit log records "winner set manually on a level score". Elimination never allows a draw.
 Cannot publish until a winner exists or a draw is legal. Non-played results are NOT template config;
 leave existing scoring-screen handling as is.

5) ROUND ROBIN STAGE CONFIG + STANDINGS
 Add "Draws allowed" Yes/No (required, starts empty; HIDDEN when the template is B2). Standings points:
 Win, Draw, Loss integers >= 0, required, start empty, Win > Draw >= Loss; Draw shown only when Draws
 allowed = Yes. Table columns: Played, Won, Drawn, Lost, Score for, Score against, Difference, Points
 (B2 adds Units won, Units difference). FIXED non-configurable order: Points -> head-to-head mini-table
 among tied teams -> score difference -> score for (B2: units difference -> score difference -> score
 for) -> fair play -> toss. Metric direction follows Block A (Time and Count "Fewer is better" invert
 it). Recompute on every publish or amendment. Teams still level share a rank with a "Level" badge and a
 "Record toss" action. A winner set via the Winner path counts as a normal win.

6) SPEC NOTES TOGGLE: keep it, and update every changed field's "Used for" and "Rule" popover text.

DATA: template { id, name, sportId, edId, status, ruleSource{}, dryRunPassedAt, measurement{label,
 direction (fixed or Count choice), format/unit/precision}, structure{B1: timed, periodName, periods,
 periodLength | B2: unitName, N, X, Y, Z, deciding{X,Y,Z}|null} }. result { finalScore (+ perPeriod[]
 or perUnit[]), winner, decidedNote|null, isDraw }. RR stage { drawsAllowed, pointsWin, pointsDraw,
 pointsLoss }.

CHECK: Points shows only a label; Time/Distance/Mass/Count show exactly the controls above and no
 override or rounding; B2 volleyball-style rule rejects a 25-24 unit and accepts a legal deciding unit;
 B1/B2 stepper has 3 steps and no tie or non-played fields; level B1 score with Draws allowed = No forces
 Winner; Draws allowed hidden for B2; Time template picks the lower value as winner.
```
