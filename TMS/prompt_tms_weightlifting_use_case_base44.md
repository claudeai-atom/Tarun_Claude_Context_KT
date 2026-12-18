---
name: prompt-tms-weightlifting-use-case-base44
description: Base44 prompt Phase T6 (2026-12-17) - Weightlifting as the Mass (A4) use case end to end - two B3 leg templates, a narrow B6 raw-sum Total template, Leaderboard scoring with Snatch + Clean & Jerk, Total standings, tie handling, seeded sample data. B6 is NOT locked; this builds only what weightlifting needs.
metadata:
  type: project
---

# Base44 prompt - Phase T6: Weightlifting (A4 Mass) use case

Written 2026-12-17. Builds on [[prompt-tms-template-b3-best-of-attempts-base44]] (B3 locked) and [[prompt-tms-template-creation-stepper-base44-v4]]. Rule: [[feedback-lovable-prompt-credit-optimization]].

**Status flags:** B6 Aggregate legs is not locked (order B4, B6, B7). This prompt builds a deliberately narrow B6 (2 legs, raw sum, Leaderboard only). IWF TCRR 2026 is not read (source register WL-01 pending), so no IWF tie or bomb-out rule is claimed as sourced.

## Paste below this line

Add **Weightlifting** as the Mass use case, end to end: Sports Library seed, template creation, Leaderboard scoring, and Total standings. Nature = **A4 Mass x B6 Aggregate legs**; each leg is **A4 Mass x B3 Best of attempts** (already built). A4 x B6 is already legal in the legality matrix; do not change the matrix.

DO NOT TOUCH: B1, B2, B4, B5, B7 forms and scoring; the built B3 form and B3 Leaderboard scoring (reuse them per leg); Round Robin standings chain; Library list, autosave, unsaved-changes guard, stepper component. Never add an Axis A/B picker - Nature stays read-only. No rule-source block, no dry run (removed from all templates).

### Part A - Seed data
1. Sport **Weightlifting**, Individual. Event Disciplines (Category type Weight): **Men's -73 kg**, **Women's -59 kg**. Nature on both = A4 Mass x B6 Aggregate legs.
2. Two Active leg templates: **Snatch - 3 attempts** and **Clean & Jerk - 3 attempts**. Both A4 Mass x B3, unit kg, precision 1 kg, higher wins, attempts per athlete = 3, extra attempts Off.
3. One Active total template: **Weightlifting Total - Snatch + Clean & Jerk** (A4 Mass x B6) using the two leg templates above, in that order.
4. Seed tournament **State Weightlifting Championship 2026**, Event Discipline Men's -73 kg, one stage **Final**, format **Leaderboard**, template = the total template. Seed the 8 athletes below with all attempts entered but **not published**, so the user can open the screen and press Publish. Add a **Reset sample** button on the stage.

| Athlete | Snatch 1-2-3 | Clean & Jerk 1-2-3 | Expected |
|---|---|---|---|
| A. Rao | 130, 134, F | 160, 165, 168 | 134 + 168 = **302**, rank 1 |
| B. Khan | 128, 132, 135 | 162, F, F | 135 + 162 = **297**, tied 2 |
| C. Patil | 130, 133, F | 160, 164, F | 133 + 164 = **297**, tied 2 |
| G. Singh | 126, 130, F | 155, 160, F | **290**, rank 4 |
| E. Das | 120, 124, 127 | 150, 155, 158 | **285**, rank 5 |
| D. Nair | 125, F, F | F, F, F | no valid Clean & Jerk = **No total**, unranked |
| F. Iyer | - | - | **DNS**, unranked |
| H. Gill | 128, 131, F | - | **DQ**, unranked |

(F = Foul. Stage setting "Break ties by higher best leg" seeded as **No**, so the tie at 297 is visible.)

### Part B - Create Template (B6 for this use case)
Steps: **1 Nature, 2 Configure, 3 Review** (no Match Tiebreak step; tie rules live on the stage). Pick Sport, then Event Discipline; Nature is read-only ("Mass - Aggregate legs").
- **Block A:** read-only text "Defined per leg".
- **Block B Legs:** ordered list, **exactly 2 in V1**. Each row: **Leg name** (required, text) and **Leg template** (required, picker listing only Active templates with Nature A4 x B3). Reorder with up/down. Adding a third leg is not offered.
- **Aggregation:** one locked option, "Sum of best marks (raw)". No points table, no sum of ranks.
- Info box: "Total = best valid mark in each leg, added. An athlete with no valid mark in any leg has no Total and is unranked. Tie-breaks are set on the stage."
- **Validation** (icon + text, focus first error, Next disabled): both legs set with unique leg names; both leg templates must share the same unit, else block naming the two legs ("Snatch is kg, Clean & Jerk is lb").
- **Review:** summary "**{name}** - Mass x Aggregate legs. {Leg 1} ({A1} attempts) + {Leg 2} ({A2} attempts). Total = best valid {Leg 1} + best valid {Leg 2}; higher ranks first." Below it an **Example match summary**: one editable row, one cell per attempt, live best per leg and Total, plus "No total" if a leg has no valid mark. Save Draft needs nothing; Activate needs both legs valid.
- Template data: `legs[{leg_no, name, leg_template_id}]`, `aggregation = "sum_raw"`.

### Part C - Stage (Format)
- B6 is legal only in **Leaderboard**; hide Elimination and Round Robin for it.
- Stage field **Break Total ties by higher best leg** - Yes / No, required, starts empty. Yes = on equal Total, the athlete with the higher single-leg mark ranks first.
- Existing **Tied qualifying cut** shows only if the stage advances athletes (not in the seed).
- Template per stage and the lock after first published result behave as already built.

### Part D - Scoring screen
- One row per athlete. Two column groups, **{Leg 1}** then **{Leg 2}**: attempt cells (value / Foul), **Best** per leg, then **Total**, **Rank**. Show a small per-leg rank under each Best (information only; equal bests share a place, no tie tools on legs).
- Status menu per athlete: **DNS, DQ** (whole-event; row becomes unranked with the status shown).
- Total and Rank update live, marked **Preview**, official on **Publish**. No valid mark in any leg = "No total", unranked, listed after ranked athletes in entry order.
- **Equal Totals** share a place (1, 2, 2, 4). If "Break ties by higher best leg" = Yes, apply it first. A place still shared shows **Resolve tie**: **Tie stands** (default), **Set order** (drag + "Decided by" note, 40 chars, placeholder "e.g. Lighter bodyweight"), **Create play-off** (existing play-off panel; a one-attempt lift-off template of the same Nature may be chosen).
- The stage cannot be Finalized while a play-off is unfinished.
- Store every attempt: `leg_attempt {stage_id, athlete_id, leg_no, attempt_no, value | mark}`.

### Part E - Standings
- On Publish, open a **Standings** tab for the Event Discipline: Rank, Athlete, Club, **{Leg 1} best**, **{Leg 2} best**, **Total (kg)**, **Decided by** (blank, Break ties by higher best leg, Set order note, or Play-off). Unranked athletes in a separate "Not ranked" group with the reason: No total / DNS / DQ.
- Save a **standings snapshot** at Publish: `{ranks, totals, legs per athlete, template id, stage settings used, tie records (who decided, when, note)}`. Later template or setting edits never change a published snapshot.
- Do not add club or team standings, medals per leg, or bodyweight capture in this phase.

### Acceptance check (run with the seed)
1. Open the seeded stage: 8 rows, 2 tied at 297 sharing place 2, three unranked rows with reasons.
2. Set "Break ties by higher best leg" = Yes: C. Patil (164) ranks 2, B. Khan 3, no Resolve tie shown.
3. Set it back to No, Resolve tie > Set order, drag, add note "Lighter bodyweight": Decided by shows the note.
4. Publish: Standings tab matches the Expected column; snapshot saved.
5. Create a new total template from scratch; picking an A2 Time leg template is not offered; Activate works with two valid legs.
