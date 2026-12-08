---
name: module-tms-template-config-confirmed-axes-designer-handoff
description: Designer handoff, 2026-11-26. Requirement and configuration for the TMS Scoring Template axes confirmed so far - A1 Points, A2 Time, A3 Distance, A4 Mass, A5 Count, B1 Single value, B2 Nested units, B5 Whole field (added 2026-12-07) - plus the Format and scoring-screen behaviour that goes with them. Lists what is NOT confirmed so it is not designed by accident.
metadata:
  type: project
---

# TMS Scoring Template - confirmed axes (designer handoff)
Status date 2026-11-26. Supersedes the per-axis text in [[module-tms-template-config-by-axis]] where they differ. Consumer detail: [[module-tms-template-field-consumer-matrix]].

## 0. Standing rules (apply to every screen)
1. **TMS never shows an axis picker.** The admin picks Sport, then Event Discipline. The Nature (Axis A x Axis B) is read from the Sports Library and shown **read-only** as a human label with an icon, for example "Points - Single value". Axis codes appear only in tooltips.
2. **A Template's form is a pure function of its Nature.** One template has exactly one Nature; one Nature has many templates.
3. **No sport rule value is ever pre-filled.** Fields start empty (labels are free text; required choices start unselected).
4. **Every field has a named consumer.** If a field feeds nothing in the scoring screen or standings, it is not in V1.
5. **V1 records the FINAL score only.** No scoring events, no reduced points, no extra-time or shootout scores.
6. Values are stored as integers in the smallest unit.

## 1. Template stepper (B1, B2 and B5 templates)
Three steps: **1 Nature - 2 Configure - 3 Review**. Linear, completed steps clickable, Next disabled until the step is valid, inline errors (icon + text) with focus on the first error, autosave Draft on Next, unsaved-changes guard on Cancel/Back.
(B5 also uses these three steps - it has no tiebreak config. Templates for B3/B4/B6 have an extra Match Tiebreak step; those are not confirmed yet and are out of this handoff.)

### Step 1 - Nature
| Field | Rule |
|---|---|
| Template name | 3-60 characters, unique within the Nature |
| Sport | single-select |
| Event Discipline | single-select, disabled until Sport is chosen; choosing it reveals the read-only Nature label |
| Rule source (collapsible) | Federation, Document title, Edition, Effective from, Clause, URL (optional). Optional to save Draft, **required to Activate**. Library rows without it show a "No rule source" chip |

### Step 3 - Review
- Left: plain-English summary of every setting (direction printed in words, e.g. "Fewer wins"), rule source at top, missing items flagged.
- Right: **dry run** using the same entry body and compute path as the real scoring screen (section 5): a sample two-sided match, shows derived winner and margin. **B5:** a sample field of 4-6 participants with typed values, one tie and one DNF, shows the derived ranks (1, 1, 3 ...) and the unranked row. Buttons: Reset.
- Save as Draft always allowed. **Activate requires**: all steps valid, rule source complete, one dry run completed this session.
- Drafts do not appear in the Assign picker.

## 2. Step 2 - Configure, Block A (from Axis A: what is measured)
| Axis A | Admin fields | Fixed (not shown as fields) |
|---|---|---|
| **A1 Points** | **Metric label** (1-30 chars, required; e.g. Goals, Points, Games) | Higher wins; whole number |
| **A2 Time** | **Metric label** (required). **Format and precision**, one control, required: seconds, min:s or h:min:s, each at whole / hundredths / thousandths | **Lower wins**; stored in smallest unit; scorer types at the chosen precision (no rounding step) |
| **A3 Distance** | **Metric label** (required; e.g. Long jump distance, Throw distance). **Unit and precision**, one control, required: metres 2 decimals / metres 1 decimal / centimetres whole / millimetres whole | **Higher wins**; stored as an integer in the smallest unit; scorer types at the chosen precision (no rounding step) |
| **A4 Mass** | **Metric label** (required). **Precision**, required: whole / 0.5 / 0.1 kg | Unit is kg only; **higher wins** |
| **A5 Count** | **Metric label** (required). **Direction**, required, **no default**: "More is better" / "Fewer is better" | Whole number |

Rules:
- Direction is not overridable for A1 (higher), A2 (lower), A3 (higher), A4 (higher).
- A3: the unit chosen here later also sets the unit of the B4 bar (start height, increment), once B4 is confirmed.
- A5: **Next stays blocked until Direction is chosen**; Review prints it in words.
- Rounding, unit choice (except A2 format and A3 unit), plausible range: not in V1.
- Out of this phase: attempt-order rule for weightlifting/powerlifting (next attempt not lighter); wind reading for long and triple jump (parked to the Athletics source work).

## 3. Step 2 - Configure, Block B (from Axis B: how values compose)

### B1 Single value (two-sided: Side A vs Side B, one final score each)
| Field | Rule |
|---|---|
| **Timed?** | Yes / No, required choice. **Shown only when Axis A = Points.** Never asked for Time, Mass or Count |
| If Yes - **Period name** | text, e.g. Half, Quarter, Period |
| If Yes - **Number of periods** | whole number >= 1 |
| If Yes - **Period length** | optional, > 0, **display only** (feeds nothing) |

Behaviour: Timed = Yes -> scorer enters a score per period for each side; the final score is the computed sum. Timed = No -> one score per side. Extra time stays outside the template.

### B2 Nested units (two-sided: first to N units; a unit is won by racing to a target)
Exactly **two tiers**: the match and its units. No level list, no Win type selector, no tiebreak-at. The score name (Points, Games) comes from the Block A label, not asked again. Render as plain sentences:

> The match is won by the first side to win **[N]** [Unit name]s.   *(derived text beside it: "Best of 2N-1")*
> A [Unit name] is won by the first side to score **[X]** [Block A label], winning by at least **[Y]**; if the score reaches **[Z]**, that side wins.
> ☐ The deciding [Unit name] is played differently *(shown only when N >= 2)* -> first to **[X']**, winning by **[Y']**, cap **[Z']**.

| Field | Rule |
|---|---|
| Unit name | text, e.g. Set, Game, Frame |
| N units to win | whole number >= 1 |
| Target X | >= 1 |
| Win by Y | **>= 1, required**; 1 means no lead needed; never pre-filled |
| Cap Z | optional, **Z >= X** |
| Deciding unit differs | checkbox, only when N >= 2; reveals X', Y', Z' with the same rules |

Validation logic (drives entry and the live preview):
- A finished unit with the loser on **l** is legal only if the winner scores exactly **min( max(X, l+Y), Z )** (drop the min when there is no cap). A unit stops the moment it is won.
- The **deciding unit** is derived, never marked by the scorer: it is the next unit when both sides have won N-1; it uses X', Y', Z'.
- Show a **live preview** under the sentences listing generated Valid / Invalid example scores so the admin can check the rule before saving.
- A B2 match can never end level.
- Out of V1: units not won by racing to a target (snooker frames, boxing rounds); tennis 10-point deciding tiebreak; recording points inside games.

### B5 Whole field (N participants, one final value each) - confirmed 2026-12-07
Every participant in the event gets **one final value**; the field is ranked by Block A's direction. Examples: track races, swimming races, time trials, road race, archery ranking round (typed total), judged events once A6 is confirmed.

**Block B adds no fields.** The template is Block A only. Show one line of read-only text in its place: "Each participant gets one final [Block A label]. [Higher/Lower] ranks first. Equal values share a place."

Fixed behaviour (not fields):
- **One typed final value.** The scorer types the total however the sport builds it (golf rounds, diving dives, archery arrows). Recording the parts is out of V1 (gap: "sum of parts").
- **Ties share a place**, standard competition ranking: 1, 1, 3. No tiebreak field, no secondary metric in V1 (archery 10s/Xs, show-jumping time: gap).
- **Manual order only at a cut.** If a tie falls across a **medal place** or the **last qualifying place** of the stage, the scoring screen asks for an order plus an optional "Decided by" note (max 40 characters, e.g. "Swim-off"). Same pattern as a level B1 score. Ties elsewhere stand.
- **DNS / DNF / DQ** are always available on the scoring screen, never template config. Those participants are unranked and listed below the ranked ones. There is no fouls/statuses block (Block C) for B5.
- Runs in **Leaderboard** format only, never Elimination or Round Robin. Heats are Format config.

## 4. Legal pairings for the confirmed axes
| Axis A | B1 | B2 |
|---|---|---|
| A1 Points | common (football, basketball) | common (volleyball, tennis) |
| A2 Time | rare (corrected 2026-12-07: track and swimming races are whole-field, B5, not B1) | rare |
| A3 Distance | rare (single-throw contests) | not legal |
| A4 Mass | rare (single lift) | not legal |
| A5 Count | common (total hits) | rare |

Uncommon pairings still generate the form, with a one-line "Uncommon combination" note. Illegal pairings never appear: the legality matrix is enforced only in the Sports Library. Note: A2, A3, A4 and A5 appear mostly with B3/B4/B5/B6, which are not confirmed yet, so only their B1 (and rare B2) forms can be designed now. For A3 Distance this means almost nothing beyond Block A can be designed yet: its real uses (long jump, high jump, throws) are all B3/B4/B5/B6.

## 5. Scoring screen for B1 and B2 (consumer of the template)
- Enter the **final score** for both sides. B1 Timed = Yes shows a per-period grid. B2 shows **one row per unit** (Set 1, Set 2, ...) with two score boxes; illegal unit scores are rejected inline with the rule that failed; a row that is a legal finished unit auto-advances to the next; rows stop when a side has N units.
- **Winner** is derived: higher wins for A1/A4; **lower wins for A2**; A5 follows the chosen direction.
- **Level B1 score**: if the stage has "Draws allowed" = Yes it publishes as a draw. If No, a required **Winner** select appears plus an **optional free-text "Decided by" note** (max 40 characters, e.g. "Penalties"); no scores for the decider; no library. The audit log records "winner set manually on a level score". Cannot publish until a winner exists (or a draw is legal). Elimination never allows a draw.
- **Non-played results** (walkover, retired, disqualification) are **not template config**: one consistent handling on this screen for every template. Not designed here.

## 5a. Scoring screen for B5 (confirmed 2026-12-07)
- One row per participant in the heat/event: name, **one value box** at Block A's format and precision, and a status menu (DNS / DNF / DQ). A status clears and disables the value.
- **Rank updates live** as values are typed, marked "Preview". It becomes official only on **Publish**.
- Ranking: Block A direction (A2 lower first; A5 as chosen); equal values share a place (1, 1, 3); status rows unranked at the bottom.
- **Tie at a cut:** if tied participants straddle a medal place or the stage's last qualifying place, Publish is blocked until the scorer sets their order (drag or select) and optionally a "Decided by" note. Audit log records "order set manually on a tie". All other ties stand.
- Publish requires every participant to have a value or a status.

## 6. Round Robin stage config and standings (Format level, not template)
| Field | Rule |
|---|---|
| **Draws allowed** | Yes / No, required, starts empty. **Hidden when the template is B2** |
| **Standings points** Win / Draw / Loss | integers >= 0, required, start empty; Win > Draw >= Loss; **Draw shown only when Draws allowed = Yes** |

Standings table columns: Played, Won, Drawn, Lost, Score for, Score against, Difference, Points (B2 adds Units won, Units difference).
**Fixed order, not configurable:** Points -> head-to-head mini-table among tied teams -> **score difference -> score for** (B2: **units difference -> score difference -> score for**) -> fair play -> toss. Metric direction follows Block A (A2 lower-is-better and A5 "Fewer is better" invert it) *- direction rule agreed in principle, to be written into the build prompt*. Recompute on every publish or amendment. Teams still level after the cascade share a rank with a **"Level"** badge and a **"Record toss"** action.

## 7. NOT confirmed - do not design yet
| Item | Status |
|---|---|
| A6 Judged | proposed (label, decimal places, optional range), awaiting confirmation |
| A7 None / B7 Direct outcome | not reviewed (only change: "keep partial score on Retired" removed) |
| B3 Best of attempts, B4 Progressive bar, B6 Aggregate legs | not reviewed in detail. Settled only: these run in **Leaderboard** format, never Elimination or Round Robin. Open: countback order fixed vs configurable, first place / all places. (Live rank closed by B5: live preview, final on Publish.) |
| Fouls and statuses (Block C) | removed from B5 (2026-12-07); for B3/B4 still to review - proposed fixed Foul/Pass with no settings |
| Template versioning by effective date | proposed only |
| Heats, groups, advancement | Format config, spec exists, not part of this handoff |
