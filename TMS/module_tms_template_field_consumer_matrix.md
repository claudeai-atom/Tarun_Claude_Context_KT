---
name: module-tms-template-field-consumer-matrix
description: v1 field-to-consumer matrix for TMS Scoring Templates, B1-B7 - every template field names the scoring behaviour it drives; fields with no v1 consumer are cut or deferred. Basis for T4 v2 (4-step stepper).
metadata:
  type: project
---

# Template field -> scoring consumer matrix (v1)
Written 2026-11-09. Rule: **every template field has a named consumer in scoring; every scoring behaviour has a template field.** v1 scoring records final results to define win/loss/rank; it does not record events live. Arity follows [[module-tms-scoring]] §2.4 **as corrected 2026-11-11**: B3, B4, B5 are N-participant (Field Result); B1, B2, B7 are two-sided (Pairwise Outcome); B6 per leg. (The 2026-11-09 version said only B5 was N-participant, which wrongly made high jump and weightlifting two-sided.) See [[module-tms-template-config-by-axis]] for the consolidated reading.

## Common to every Nature (Axis A, "Configure" Block A)
| Field | Consumer | Output affected | v1 |
|---|---|---|---|
| Metric label | Column/field label in entry + result views | Display | Keep |
| Direction (default from Axis A; Count has none) | Comparator, margin, rank order | Winner, margin sign, rank | Keep |
| Unit + precision + rounding | Entry input format and integer storage | Stored value, display | Keep |
| Plausible range (soft/hard) | Entry validation | Typo rejection | **Defer** (no v1 need for team points) |
| Judged panel (judges, drop rule, components) | Score composition | Computed total | **Defer**; keep only score scale (min, max, step) |

## Per Axis B
| B | Field | Consumer | Output affected | v1 |
|---|---|---|---|---|
| B1 | Timed? + periods (count, length) | Match card shows period info; no computation | Context only | Keep, optional |
| B1 | Scoring events table | - | - | **Cut** (decision 2026-11-09) |
| B1 | Match-ending events | - | - | **Cut** |
| B2 | Unit name (single field; exactly two tiers, level list removed 2026-11-21) | Entry rows (Set 1, Set 2...) | units_won, units_margin | Keep |
| B2 | Units to win N, per unit: target X, win-by Y, cap Z. **No Win type selector** (2026-11-12): race to target is the only V1 mechanism; best-of is derived from N | Illegal-score rejection (winner = min(max(X, l+Y), Z)), auto-advance, match end | Winner, units_won | Keep |
| B2 | Deciding-unit override (X', Y', Z'; N >= 2; derived, not scorer-marked) | Validation of the deciding unit (e.g. volleyball set 5) | Valid unit scores | Keep optional |
| B2 | ~~tiebreak-at~~ | - (cap covers tennis 7-6) | - | **Cut** (2026-11-21) |
| B2 | "Fixed count total" win type | - (no v1 sport requires it) | - | **Defer** |
| B2 | Deciding-unit variant | Last-unit validation | Valid last unit | **Defer** |
| B2 | Unit-result points (win/draw/loss) | RR standings points per unit | Standings | **Defer** pending where standings points are set |
| B3 | Attempts per athlete | Number of attempt rows | Entry body | Keep |
| B3 | Foul = no-mark | Superseded 2026-11-11 by Block C FOUL status (below) | - | **Moved to Block C** |
| B3 | Phases, passing allowed | - | - | **Cut** |
| B4 | Start height, single increment | Pre-fills declared heights list | Entry rows | Keep |
| B4 | Attempts per height, elimination rule (consecutive misses) | Pass/Fail/Skip entry, athlete elimination | Highest cleared height | Keep |
| B4 | Pass allowed | Enables Skip per height | Entry | Keep |
| B4 | Increment schedule rows, minimum entry height | - | - | **Cut** |
| B5 | None beyond Block A | Rank sort | Rank, tie_group_id | - |
| B5 | Finer precision for ties | - (Block A precision covers it) | - | **Cut** |
| B6 | Ordered legs (discipline -> Nature -> template) | One sub-block per leg | Leg results | Keep |
| B6 | Aggregation rule (raw / converted points / ranks) | Aggregate computation | Aggregate total | Keep |
| B6 | Points table | Raw -> points conversion | Total | Keep; **T-3 still open** |
| B7 | Allowed reason codes | Winner select + reason | Outcome | Keep |

## Ties ("Match Tiebreak" step)
| B | Field | Consumer | Output |
|---|---|---|---|
| B1/B2 | ~~Match-level decider list~~ **Cut 2026-11-21** (labels validated nothing). Replaced by scoring-screen free-text "Decided by" note + required Winner when a B1 score is level and draws are not allowed | - | Winner + optional note; standings use the final score |
| B1/B2 | ~~draw stands -> canKnockout~~ **Cut**. Replaced by Round Robin stage setting "Draws allowed" | - | - |
| B1/B2 | ~~Standings metric chain~~ **Moved to Format** as a fixed chain (score difference, score for; B2 units difference first) | RR standings tie cascade | Table order |
| B3/B4 | Countback order + decider; first place only / all places | Rank ties | Rank |
| B5 | Info only (dead heats stand) | - | tie_group_id |
| B6 | Aggregate tiebreak (required) | Aggregate ties | Rank |
| B7 | N/A | - | - |

## Non-played results
**Out of template scope (2026-11-21).** Walkover, retired and disqualification are handled one consistent way on the scoring screen for every template; no template fields.

## Fouls & statuses, Block C (B3/B4/B5 only) — added 2026-11-11
Toggle "Activate fouls and statuses", OFF by default. Catalog: FOUL (B3), FAIL (B4), DNS, DNF, DQ. Per active status: countsAsAttempt, countsTowardElimination (B4), result (unranked / ranked last / keep best so far), marks (keep / void), eligibleToAdvance. Consumers: result-drawer status buttons (only active ones), per-participant ranking value (excluded or ranked last), B4 elimination counter, Leaderboard pooled ranking and advancement ([[module-tms-format-field]] FF-9). "No mark" (B3) / "No height" (B4) are derived, not configurable. No defaults.

## Configure defined per axis value (2026-11-09)
**Axis A** - five slots (label, direction, unit, precision, rounding); only direction defaults.
A1 Points: higher, whole number. A2 Time: **lower**, s / min:s / h:min:s, whole-thousandths, rounding half-up|truncate. A3 Distance: higher, m/cm/mm, whole/0.1/0.01. A4 Mass: higher, kg, whole/0.5/0.1. A5 Count: **no default direction** (must choose), whole number. A6 Judged: higher, scale min/max/step. A7 None: no Block A. Direction override needs a confirm tick; rounding never pre-set; values stored as integers in the smallest unit.
**Axis B** - B1 Timed? (Points only) + periods; B2 unit name, units to win N, target, win-by, cap, optional deciding-unit override (two tiers, no tiebreak-at); B3 attempts + fouls-as-no-mark; B4 start height, single increment, attempts per height, elimination misses, pass allowed; B5 none; B6 ordered legs + aggregation rule + points table; B7 reason codes. Validation and consumers as in the tables above.

## Still open
- Where standings points per match/unit (e.g. 3 for a win) are declared - template or tournament format? Blocks B2 unit-result points.
- T-1, T-2, T-3 in [[module-tms-scoring-templates]].
- Rule versioning by effective date (BAD-08, [[source-register-scoring-rules]]) - proposed in T4 v2, not yet confirmed.
