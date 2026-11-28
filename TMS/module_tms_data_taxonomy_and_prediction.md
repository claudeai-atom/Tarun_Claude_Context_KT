---
name: module-tms-data-taxonomy-and-prediction
description: TMS data taxonomy, clean-dataset rules, and prediction/talent-identification vision. Defines the runtime data grain, master-data boundaries, feature/label examples, ML approach, and client operating musts needed for reliable analytics and supervised models.
metadata:
  type: project
---

# TMS Data Taxonomy and Prediction Vision

**Created:** 2026-09-04

This document captures the data strategy behind [[module-tms]]: TMS is not a generic tournament
builder. It is a **sport-aware competition data engine**. The product should constrain the user to
valid sports, categories, formats, scoring templates and result shapes so the data collected today
can support rankings, reporting, prediction models, and talent identification later.

The core thesis:

```
Clean sport taxonomy + constrained tournament execution + typed results
-> comparable athlete history
-> supervised prediction models
-> explainable talent identification
```

Related: [[module-tms]], [[module-tms-sports-library]], [[module-tms-sport-taxonomy-cascade]],
[[module-tms-scoring]], [[module-tms-scoring-templates]], [[module-tms-stage-architecture]],
[[module-tms-format-round-robin]], [[module-tms-format-elimination]], [[module-tms-format-field]].

---

## 1. Product Position

TMS should give admins a **limited but calculated ground**. Admins should not freely invent sport
structure inside TMS. They should select from valid combinations already authored in the Sports
Library/GMS layer and then configure only the tournament-specific numbers.

This means:

- TMS does not ask the admin to type "Men U17 Football 11v11" as a loose event name.
- TMS walks a valid taxonomy: Sport -> Gender -> Sport Category -> Age Group -> Event Discipline.
- TMS knows the participant shape: Single, Pair, Team, Participants per Side.
- TMS knows the scoring nature: Axis A and Axis B.
- TMS offers only valid formats for the resolved nature and use case.
- TMS validates score entry using the selected Template.
- TMS writes a normalized outcome that downstream systems can trust.

The product should always prefer **structured selection over free text** where the selected value
changes scoring, eligibility, registration, scheduling, rankings, or analytics.

---

## 2. Governing Principles

### P1. GMS masters the shape; TMS configures the numbers

Anything true about a sport independent of one tournament belongs in Sports Library/GMS:

- Sport
- Gender options
- Category Types and valid Category Values
- Age Groups
- Event Disciplines
- Participant Nature
- Participants per Side
- Scoring Nature: Axis A and Axis B
- Officiating Requirement
- Sport rules/reference

Anything that varies per tournament belongs in TMS:

- Draw format
- Stage plan
- Registration window
- Venue/schedule assignment
- Template choice and tournament rule parameters
- Points-to-win, match duration, best-of-N, deuce/cap, tiebreak configuration
- Qualification rule
- Round names

### P2. The Tournament Event snapshot is the runtime atom

The most important runtime object is not Tournament, Sport, or Match. It is the **Tournament Event
Discipline snapshot**: one Event Discipline inside one Tournament, with all sport truth and
tournament choices frozen together.

This snapshot is the unit that ML should learn from.

### P3. Preserve raw values; derive normalized features

Raw sport values must stay real:

- 12.82 seconds stays 12.82 seconds.
- 6.45 meters stays 6.45 meters.
- 21-18, 21-16 stays a set/game score.
- 2 goals stays 2 goals.

Do not overwrite raw values with normalized values. Derived fields like percentile, z-score,
improvement rate, opponent strength, or rank percentile should be computed separately.

### P4. Deterministic before probabilistic

Before ML predicts anything, the system must deterministically know:

- whether a participant is eligible
- whether a format is legal
- whether a score is valid
- whether a winner can be derived
- whether a draw is publishable
- whether standings can be finalized
- whether Stage 2 can be generated

ML should sit on top of a reliable deterministic system, not compensate for missing rules.

### P5. No sport-name logic in the scoring engine

The engine should not contain logic like:

```
if sport == "Football": use goal difference
if sport == "Badminton": use sets
```

The engine should read Scoring Nature and Template:

```
Axis A + Axis B + Template metrics + metric direction + tiebreak chain
```

This is what makes the system extensible across many sports.

### P6. Every random or admin override must be auditable

Any random draw, seed shuffle, tie resolution, toss, manual override, result amendment, or
qualification override must store:

- actor
- timestamp
- reason
- previous value
- new value
- RNG seed where applicable
- affected downstream entities

Dispute resolution and model trust both depend on this.

### P7. Never infer meaning from display text

Do not infer:

- Gender from "Men's 100m"
- Nature from "100m"
- Team size from "11v11"
- Unit from a score string
- Category type from a label

These must be structured fields. Display text is for humans, not computation.

---

## 3. Canonical Data Taxonomy

### 3.1 Master data layer: Sports Library / GMS

| Entity / Field | Purpose | ML relevance |
|---|---|---|
| Sport | Root sport identity, e.g. Football, Athletics, Badminton | Groups historical records at broad sport level |
| Sport Code | Stable integration/reporting key | Prevents name drift |
| Sport Type | Individual / Team / Mixed | Helps model participant structure |
| Gender | Men / Women / Mixed or configured equivalent | Core comparison cohort |
| Category Type | What category means for this sport: Match-format, Weight, Age, Belt/Rank, None | Prevents false cross-sport comparisons |
| Category Value | Singles, Doubles, -60kg, Track, Field, etc. | Defines valid competition sub-context |
| Age Group | U14, U17, Senior, etc. | Core talent-development cohort |
| Event Discipline | Leaf competable unit | Primary performance comparison unit |
| Participant Nature | Single / Pair / Team | Determines registration and result shape |
| Participants per Side | Number or range per side | Enables quota, roster validation, team-size logic |
| Officiating Requirement | Role types and min/max counts | Supports staffing quality and operations analytics |
| Axis A | What is measured: Points, Time, Distance, Mass, Count, Judged, None | Defines metric type and direction default |
| Axis B | How values compose: Single value, Nested units, Best-of-attempts, Progressive bar, Single metric, whole field, Aggregate legs, Direct outcome | Defines result shape and legal formats |
| Rules reference | Official rulebook/reference | Human governance and compliance |
| Active status | Whether selectable for new tournaments | Prevents stale entities entering new data |

### 3.2 Tournament runtime layer: TMS

| Entity / Field | Purpose | ML relevance |
|---|---|---|
| Project | Parent operating context from ATOM | Organization, geography, program context |
| Competition / Tournament | Administrative event container | Event-level metadata and lifecycle |
| Tournament Event snapshot | Frozen Sport + Gender + Category + Age + ED + Nature + Template context | Primary ML grain |
| Registration Entry | Approved athlete/team/participant entry | Participation and eligibility history |
| Stage | Stage 1 / Stage 2 with its own format | Competition pathway context |
| Draw | Generated/published participant structure | Seeding, group, bracket, heat context |
| Round | Round, Semi Final, Final, Heat Round, etc. | Pressure/progression context |
| Match | Two-sided contest | Pairwise performance history |
| Session / Heat | N-participant field-rank contest | Field performance history |
| Schedule Assignment | Venue, court/lane/facility, time, rest gaps | Load, fatigue, logistics, fairness |
| Score Payload | Sport/template-specific score details | Rich raw performance record |
| Normalized Outcome | Standard pairwise or field result contract | Downstream rankings and ML target source |
| Standings | Recomputed table with tiebreak reasons | Qualification and ranking labels |
| Qualification Output | Who progressed and why | Labels for progression models |
| Audit Log | Changes, overrides, random seeds, amendments | Trust, governance, data reliability |

### 3.3 External data sources consumed by TMS

| Source | Data consumed | Notes |
|---|---|---|
| ATOM | Projects, users, permissions, master config | TMS should not duplicate user/project masters |
| AMS | Athletes, teams, coaches, eligibility | Athlete identity must be stable across tournaments |
| FMS | Venues, facilities, courts, zones, infrastructure | Scheduling and venue context |
| BMS | Booking conflicts / facility reservation blocking | TMS schedule should block public bookings |
| GMS | Sports Library taxonomy and later medals/standings aggregation | GMS may be both upstream taxonomy source and downstream aggregator |

---

## 4. Tournament Event Snapshot

When an admin adds an Event Discipline to a tournament, TMS should create a snapshot like:

```json
{
  "project_id": "PRJ-001",
  "tournament_id": "TMS-2026-001",
  "sport_id": "SPT-ATHLETICS",
  "sport_name": "Athletics",
  "gender_id": "FEMALE",
  "category_type": "Event Group",
  "category_value": "Track",
  "age_group_id": "U17",
  "event_discipline_id": "ED-100M",
  "event_discipline_name": "100m",
  "participant_nature": "Single",
  "participants_per_side": 1,
  "axis_a": "Time",
  "axis_b": "Field Rank",
  "template_snapshot_id": "TPL-SNAP-001",
  "allowed_formats": ["Leaderboard"],
  "selected_format": "Leaderboard",
  "unit": "seconds",
  "precision": 2,
  "direction": "lower_is_better",
  "created_at": "2026-09-04T10:00:00Z"
}
```

The snapshot must not silently change if Sports Library or Template defaults change later. If a
wrong nature/template was selected and scoring has already started, the correction must be an
explicit permission-gated re-freeze/amendment workflow.

---

## 5. Scoring Nature Taxonomy

### 5.1 Axis A: what raw quantity is recorded

| Axis | Meaning | Default direction | Examples |
|---|---|---|---|
| A1 Points | Points/goals/runs/etc. | Higher is better | Football, Basketball, Tennis leaf points |
| A2 Time | Time duration | Lower is better | Athletics track, Swimming |
| A3 Distance | Distance/length | Higher is better | Long Jump, Javelin |
| A4 Mass | Weight/mass lifted | Higher is better | Weightlifting |
| A5 Count | Counted events | Declared per metric | Archery hits higher, faults lower |
| A6 Judged | Judge score/rubric | Usually higher is better | Gymnastics, Diving |
| A7 None | No measured metric | Not applicable | Outcome-only events |

Direction must be stored explicitly per metric. Time, faults, penalties and strokes cannot be
ranked with a hardcoded higher-is-better comparator.

### 5.2 Axis B: how raw values compose

| Axis | Meaning | Result shape |
|---|---|---|
| B1 Single value | One final number per participant/side | Pairwise or field depending on format |
| B2 Nested units | Sets/games/points or equivalent hierarchy | Pairwise |
| B3 Best-of-attempts | N attempts, best valid attempt counts | Usually field-like, but not V1 heats |
| B4 Progressive bar | Rising threshold with misses/countback | Field-like |
| B5 Single metric, whole field | N participants ranked in one event/session | Field Result |
| B6 Aggregate legs | Ordered legs with their own natures/templates | Composite |
| B7 Direct outcome | Winner declared without measurement | Pairwise outcome-only |

Only Axis A and Axis B are selected at the nature level. Metric names, units, precision, win
conditions and tiebreak rules come from Templates.

---

## 6. Format Eligibility

The format picker should be filtered by the Tournament Event snapshot. The admin should not be
allowed to create a structure that cannot be scored.

| Nature / condition | Formats normally allowed | Formats normally blocked / caveat |
|---|---|---|
| Pairwise B1/B2/B7 | Round Robin, League, Single Elimination, Double Elimination, Group + Knockout | Leaderboard only as Generic Ranking mode if explicitly intended as display ranking |
| B5 Single metric, whole field | Leaderboard / Field Format | Normal Round Robin and Elimination pairings |
| B3/B4 attempts/bar | Leaderboard-style qualification may be needed later, but V1 field-heats logic does not fully cover it | Pairwise formats unless the sport explicitly has pairwise contest rules |
| B6 Aggregate legs | Template-driven aggregate competition | Pairwise formats unless a valid pairwise aggregate template exists |
| Elimination format | Requires a definitive winner per match | Raw draw result cannot stand unless template resolves it |
| Round Robin / League | Draws may stand if format permits | Tiebreaker chain required before final standings/qualification |

Leaderboard Mode 2 can be useful for generic display rankings, but it should be clearly separated
from scored competition outcomes. It should not write a normal Match Outcome / Field Result unless
it is using a valid Template-driven result contract.

---

## 7. Result Data Contract

Every result should produce two layers.

### 7.1 Score Payload

The score payload is sport/template-specific and used by the result-entry UI and match/session
display.

Examples:

- Football: goals, extra-time goals, penalty shootout score
- Badminton: set scores
- 100m: time in seconds
- Long Jump: all attempts with foul flags
- High Jump: thresholds, pass/fail/miss history
- Decathlon: leg results and converted points

### 7.2 Normalized Outcome

The normalized outcome is consumed by standings, progression, reporting, medals and ML features.
Downstream systems should not parse the raw score payload.

| Outcome shape | Used for | Required data |
|---|---|---|
| Pairwise Outcome | Two-sided matches | participant_id, outcome, winner flag, metric values, units won where applicable, direction-aware margin, result type, reason code |
| Field Result | N-participant sessions/events | participant_id, metric value, rank, tie_group_id, result type, reason code |

### 7.3 Result types

Result type and reason must be explicit. Do not fake special cases as normal scores.

Examples:

- Played
- Walkover
- Forfeit
- Retired
- Disqualified
- No Result
- Admin Decision
- Absent / DNS for field events where applicable

---

## 8. Prediction Vision

The long-term goal is to use structured competition data to identify talent, explain performance,
and help organizations make better sports decisions.

### 8.1 Questions for athletes

TMS data should eventually answer:

- How is this athlete progressing over time in this Event Discipline?
- What is their percentile among athletes of the same age group, gender, category and region?
- Are they improving faster than peers?
- What is their probability of qualifying for district/state/national level?
- What is their probability of medaling in the next competition?
- Are they consistent or volatile?
- Do they perform better in qualifiers, finals, knockout matches, or league matches?
- Do they perform better against stronger opponents or only weaker fields?
- What is their best-fit Event Discipline based on observed performance?
- What is their gap to state/national benchmarks?
- Is match load, travel, or rest gap affecting performance?

### 8.2 Questions for academies, clubs and schools

TMS data should eventually answer:

- Which athletes are high-potential but under-selected?
- Which athletes are improving fastest?
- Which teams or academies produce the highest improvement rate?
- Which coaches are associated with consistent athlete development?
- Which athletes should be shortlisted for trials/camps?
- Which athlete pairs or team compositions perform best?
- Which age groups need more development support?
- Which training centers are producing better outcomes by sport and category?

### 8.3 Questions for federations, organizers and government bodies

TMS data should eventually answer:

- Which districts/regions produce talent in each sport?
- Which sports have depth and which have thin participation?
- Which tournaments are reliable talent indicators?
- Which athletes should be tracked for long-term development?
- Are qualification paths fair across groups, regions and formats?
- Where should facilities, coaching resources and camps be allocated?
- Which categories have low participation or weak competition quality?
- Which athletes are ready for the next level?
- Which selection decisions are explainable from data?

---

## 9. ML Approach

### 9.1 Recommended path

The recommended ML path is:

```
Phase 1: Structured data + deterministic rules
Phase 2: Analytics, rankings, benchmarks and percentiles
Phase 3: Supervised learning
Phase 4: Explainability and recommendation layer
Phase 5: Agentic interface for querying, reporting and workflow assistance
```

### 9.2 Supervised learning is the main prediction approach

Supervised learning fits because TMS can collect examples like:

```
athlete history + event context + competition context -> future outcome
```

Good supervised prediction tasks:

- qualification probability
- medal probability
- expected next score/time/distance/rank
- selected for camp yes/no
- reached state/national level within 12 months yes/no
- improvement over next 3/6/12 months
- dropout/no-show risk
- injury/fatigue risk if AMS/training-load data exists later

Likely model families:

- logistic regression for interpretable yes/no outcomes
- gradient boosting / random forest for tabular structured data
- regression models for expected performance
- learning-to-rank models for talent shortlists
- time-aware / longitudinal models after enough athlete history exists
- clustering for athlete profile discovery, not primary prediction

### 9.3 Reinforcement learning is not the core fit now

Reinforcement learning is for repeated action -> reward -> policy learning loops. It is not the
right first approach for talent identification because:

- athlete outcomes are slow feedback loops
- experimentation can be high-stakes
- rewards are noisy and delayed
- historical labeled outcomes are more directly available

RL or bandit methods may fit later for narrow problems:

- adaptive training recommendations with coach approval
- schedule/resource optimization under constraints
- trial/camp allocation simulations
- personalized practice-plan exploration

But for the core product, supervised learning plus deterministic rules is better.

### 9.4 Agentic AI is an interface layer, not the decision engine

Agentic AI should help users ask questions and generate explanations:

- "Show U17 girls in 100m who improved more than 5% this season."
- "Why was this athlete flagged as high potential?"
- "Generate a scouting report for this academy."
- "Find underrated athletes in districts with low exposure."
- "Compare two athletes across their event history."

The agent should call trusted analytics/model services. It should not invent scores, labels,
rankings or selection decisions.

---

## 10. Feature Examples

Features are values known before the prediction point. Labels are outcomes observed later.

### 10.1 Athlete and organization features

| Feature | Example |
|---|---|
| age | 15 |
| gender | Female |
| district / state / region | Pune / Maharashtra |
| academy_id | ACD-001 |
| coach_id | COA-009 |
| training_center_id | CTR-002 |
| years_active | 3 |
| previous_competition_count | 8 |
| tournaments_last_12_months | 5 |

### 10.2 Sport taxonomy features

| Feature | Example |
|---|---|
| sport | Athletics |
| sport_category | Track |
| age_group | U17 |
| event_discipline | 100m |
| participant_nature | Single |
| participants_per_side | 1 |
| axis_a | Time |
| axis_b | Field Rank |
| unit | seconds |
| direction | lower_is_better |

### 10.3 Performance features

| Feature | Example |
|---|---|
| best_result_last_6_months | 12.82 seconds |
| average_result_last_6_months | 13.05 seconds |
| median_result_last_6_months | 13.01 seconds |
| improvement_rate_6_months | 4.8% |
| consistency_score | 0.86 |
| same_event_percentile | 91 |
| same_age_gender_event_percentile | 94 |
| gap_to_state_benchmark | 0.32 seconds |
| gap_to_national_benchmark | 0.71 seconds |
| personal_best_delta_latest | -0.08 seconds |

### 10.4 Competition context features

| Feature | Example |
|---|---|
| competition_level | District |
| format | Leaderboard |
| stage_count | 1 |
| round_reached | Final |
| field_size | 42 |
| field_strength_percentile | 77 |
| seed_number | 4 |
| final_rank | 3 |
| direct_qualifier | true |
| qualified_as_best_loser | false |

### 10.5 Pairwise match features

| Feature | Example |
|---|---|
| matches_played_last_90_days | 12 |
| win_rate_last_12_months | 0.68 |
| opponent_strength_avg | 72nd percentile |
| score_margin_avg | +1.4 |
| knockout_win_rate | 0.61 |
| final_match_win_rate | 0.50 |
| head_to_head_vs_top_quartile | 3 wins, 4 losses |

### 10.6 Scheduling and load features

| Feature | Example |
|---|---|
| rest_days_between_matches | 2 |
| matches_in_last_30_days | 7 |
| heats_or_sessions_in_day | 3 |
| travel_distance_estimate | 180 km |
| venue_change_before_match | true |
| minimum_rest_violation_count | 1 |
| tournaments_last_90_days | 4 |

### 10.7 Governance and reliability features

| Feature | Example |
|---|---|
| result_type_distribution | 95% Played, 5% Walkover |
| disqualification_count | 0 |
| no_show_count | 1 |
| result_amendment_count | 2 |
| manual_override_count | 1 |
| fair_play_points | 3 |
| data_completeness_score | 0.97 |

---

## 11. Label Examples

Labels are what the model learns to predict. "Talent" should not be the direct label. It is too
vague. Use measurable proxy labels.

### 11.1 Classification labels

| Label | Meaning |
|---|---|
| qualified_to_next_round | Yes/no |
| qualified_to_state_within_12_months | Yes/no |
| reached_national_level_within_24_months | Yes/no |
| selected_for_camp | Yes/no |
| selected_for_team | Yes/no |
| won_medal_next_event | Yes/no |
| reached_semifinal_or_better | Yes/no |
| improved_by_5_percent_next_6_months | Yes/no |
| retained_in_program_next_season | Yes/no |

### 11.2 Regression labels

| Label | Meaning |
|---|---|
| next_100m_time_seconds | Future time |
| next_long_jump_distance_meters | Future distance |
| next_match_score_margin | Future expected margin |
| next_event_rank_percentile | Future percentile |
| improvement_percentage_next_6_months | Future improvement |
| expected_points_next_match | Future points |
| expected_rank_in_next_event | Future rank |

### 11.3 Ranking labels

| Label | Meaning |
|---|---|
| final_rank_in_event | Actual event rank |
| shortlist_order | Ordered talent shortlist |
| selection_priority_rank | Ranking used for selection recommendation |
| academy_prospect_rank | Internal development priority |

---

## 12. Concrete Example: Athletics 100m

Prediction question:

```
Will this U17 female 100m athlete qualify for the State Championship within 12 months?
```

Features:

```json
{
  "age": 15,
  "gender": "Female",
  "sport": "Athletics",
  "sport_category": "Track",
  "age_group": "U17",
  "event_discipline": "100m",
  "axis_a": "Time",
  "axis_b": "Field Rank",
  "unit": "seconds",
  "direction": "lower_is_better",
  "best_time_last_6_months": 12.82,
  "average_time_last_6_months": 13.05,
  "improvement_rate_6_months": 0.048,
  "same_age_event_percentile": 91,
  "district_rank": 3,
  "gap_to_state_qualifying_time_seconds": 0.32,
  "starts_last_6_months": 6,
  "final_round_delta_seconds": -0.08
}
```

Label after 12 months:

```json
{
  "qualified_to_state_within_12_months": 1
}
```

---

## 13. Concrete Example: Football

Prediction question:

```
Will this U17 football player be selected for the district squad?
```

Features:

```json
{
  "age": 16,
  "gender": "Male",
  "sport": "Football",
  "age_group": "U17",
  "format_category": "11v11",
  "participant_nature": "Team",
  "participants_per_side": 11,
  "axis_a": "Points",
  "axis_b": "Single value",
  "matches_played": 14,
  "team_win_rate": 0.64,
  "goals": 8,
  "assists": 5,
  "minutes_played": 910,
  "yellow_cards": 2,
  "red_cards": 0,
  "opponent_strength_avg_percentile": 72,
  "knockout_match_performance_score": 0.78,
  "coach_rating": 4
}
```

Label:

```json
{
  "selected_for_district_squad": 1
}
```

Note: player-level features for team sports may require AMS/statistics integration beyond core TMS
match results. TMS can still provide match context, team outcome, opponent strength, selection
history, schedule load and tournament progression.

---

## 14. Dataset Layers

The dataset should be stored and analyzed in layers.

### Layer 1: Raw sport-specific data

Preserved exactly as captured:

- score payloads
- attempt lists
- set/game breakdowns
- timing values
- distance/mass/count values
- judge scores
- result type and reason

### Layer 2: Normalized sport-context features

Computed within comparable cohorts:

- percentile within same sport + gender + category + age group + ED
- gap to benchmark
- improvement rate
- consistency score
- field/opponent strength
- qualification rate
- pressure-stage performance
- rest/load indicators

### Layer 3: Cross-sport talent indicators

Derived carefully from Layer 2:

- improvement percentile
- consistency percentile
- benchmark gap percentile
- competition strength adjusted rank
- progression probability
- high-potential flag
- readiness score

Do not compare raw football goals against raw 100m seconds. Compare normalized features produced
within the correct sport context.

---

## 15. Clean Dataset Musts

These are operating rules for product, implementation and client training.

### M1. Every tournament must be linked to a Project

No orphan tournaments. Project context is needed for permissions, reporting, geography, program
identity and downstream aggregation.

### M2. Every Event Discipline must come from the cascade

No free-text Event Discipline creation inside TMS unless a formal fallback workflow is explicitly
approved. Free text breaks model comparability.

### M3. TMS must store IDs, not only names

Store stable IDs for:

- sport_id
- gender_id
- category_type_id
- category_value_id
- age_group_id
- event_discipline_id
- athlete_id
- team_id
- academy_id
- venue_id
- facility_id
- template_snapshot_id

Names can change. IDs preserve history.

### M4. No invalid cross-products

GMS must author only valid combinations. TMS must never assume all genders, categories, age groups
and Event Disciplines combine freely.

Examples of invalid combinations:

- Mixed + Singles if the sport does not allow it
- Women + Greco-Roman if not valid for that sport/category
- Weight class category under a sport where category means Match Format

### M5. Units and precision are mandatory

Every metric must declare:

- unit
- precision
- direction
- allowed range where possible

Examples:

- seconds, 2 decimals, lower is better
- meters, 2 decimals, higher is better
- goals, integer, higher is better
- faults, integer, lower is better

### M6. Direction must never be assumed

The system must not assume higher is better. Lower-is-better sports and metrics are common.

### M7. Template must match Nature

A Template created for A1 Points x B2 Nested Units cannot be used for A2 Time x B5 Field Rank.
Mismatched templates should be disabled with a clear reason.

### M8. Nature and Template must freeze at event creation

Existing scored data must not change when a master admin edits Sports Library or a saved Template.

### M9. Result Type must be explicit

Walkover, forfeit, retired, disqualified, no result and admin decision must never be entered as
fake played scores.

### M10. Published draws are immutable

After publication:

- no participant insertion into the structure
- no bracket reshuffle
- no group membership edits
- no heat membership edits
- no seed relocation

Changes must flow through results, walkovers, amendments or explicit invalidation workflows.

### M11. Randomness must be reproducible

Store RNG seeds for:

- random group allocation
- remainder/larger-group allocation by lot
- position order inside Round Robin groups
- random seeding / partial seeding shuffles
- tie-break toss/manual lottery where applicable

### M12. Result amendments must be versioned

Every amendment must store:

- old result
- new result
- reason
- actor
- timestamp
- affected standings/brackets/qualifiers
- whether downstream structures were invalidated

### M13. Stage progression must be generated, not typed

Stage 2 participants should be derived from Stage 1 qualification rules in V1. Manual Stage 2
participants are a separate product decision, not a default workaround.

### M14. Standings must be recomputed, not patched

On result publish or amendment, recompute standings from all valid source results. Incremental
patching creates silent drift.

### M15. Cohorts must be explicit for analytics

Every benchmark or percentile must state the cohort:

```
sport + gender + category + age group + event discipline + competition level + time window
```

Without the cohort, a percentile is meaningless.

### M16. Missing data must be marked as missing, not guessed

Do not fill missing age, gender, unit, score or result reason with inferred values unless the
imputation method is explicitly marked in derived analytics. Raw records should show what was
actually captured.

### M17. Client admins must not bypass required fields

Fields that protect data quality should be hard-required:

- Sport
- Gender
- Age Group
- Event Discipline
- Participant identity
- Format
- Template where needed
- Result Type
- Metric units
- Final result status

### M18. Display labels must be generated from structured fields

The row label can read:

```
Female - Track - U17 - 100m
```

But the database must store each part independently.

### M19. Model training data must exclude unresolved records

Do not train prediction models on:

- draft results
- unresolved ties
- abandoned matches without final status
- invalidated Stage 2 brackets
- unpublished draws
- duplicate athlete identities
- records missing core taxonomy fields

### M20. Data quality should be measured

Each tournament/event should have a data quality score using:

- required field completeness
- result completeness
- amendment rate
- manual override rate
- identity match confidence
- duplicate count
- invalid/missing unit count
- unresolved result count

Low-quality records may still be shown in the product, but should be excluded or down-weighted in
model training.

---

## 16. Client Training Musts

Clients must be trained that they are not only "running tournaments"; they are creating long-term
sports data. The following behaviors should be part of onboarding and SOPs.

### C1. Use the Sports Library correctly before tournament creation

Before creating tournaments, clients should confirm:

- sports assigned to the Project
- valid genders
- valid categories
- valid age groups
- valid Event Disciplines
- participants-per-side
- scoring nature
- template availability

### C2. Do not use free-text workarounds

If an Event Discipline, category or age group is missing, the client should request/add it through
the proper master-data workflow. They should not type variants like:

- "Boys 100 M"
- "U-17 100m boys"
- "100m junior male"

as separate uncontrolled records.

### C3. Publish only after reviewing structure

Before publishing a draw, admins must review:

- participants
- seed/order
- group/heat/bracket distribution
- byes
- larger group reason
- match/session count
- qualification rules
- tiebreak rules
- schedule capacity

### C4. Record special outcomes honestly

Admins must select Walkover, Forfeit, Retired, Disqualified, No Result or Admin Decision when that
is what happened. They should not enter a fake score to force progression.

### C5. Amendments require real reasons

Result changes must not be casual edits. They change rankings, qualification, reporting and future
model training data.

### C6. Keep athlete identity clean

Duplicate athletes destroy longitudinal prediction. Clients need a clear process for:

- athlete registration
- identity verification
- duplicate merge requests
- team membership changes
- academy/coach association updates

### C7. Respect units and precision

Timing and measurement precision must match the real event. A 100m time entered to whole seconds is
not useful for talent identification.

### C8. Do not compare outside the correct cohort

Clients should understand that raw results are sport-specific. Comparisons should be made within
the correct sport/category/age/gender/event context unless using normalized indicators.

### C9. Treat leaderboard/generic ranking as display unless template-driven

If a client uses Generic Leaderboard mode for a match-based sport, it should be understood as a
display ranking, not a fully scored competition result for progression/prediction unless the
product explicitly supports that contract.

### C10. Understand that prediction is probabilistic

ML output should be explained as probability and support for decision-making, not a final verdict
on an athlete. Human review remains necessary for selection and development decisions.

---

## 17. Build Priorities Before ML

The prediction vision depends on a few product/data foundations being finished first.

| Priority | Why it matters |
|---|---|
| Canonical Tournament Event snapshot | Defines the ML grain and prevents retroactive drift |
| Format Eligibility Matrix | Prevents unscorable tournament structures |
| Template Library ownership and snapshotting | Makes score payloads valid and repeatable |
| Result contract implementation | Gives downstream systems clean labels and features |
| Stage progression/invalidation rules | Keeps qualification labels trustworthy |
| Quota and roster constraints | Makes participant/team data structurally valid |
| Clean athlete identity from AMS | Enables longitudinal talent tracking |
| Data quality scoring | Prevents bad records polluting models |
| Benchmark/cohort system | Enables fair comparison and percentile features |

---

## 18. Recommended MVP Analytics Before ML

Before training supervised models, ship deterministic analytics that will later become features:

- event-specific rankings
- same-cohort percentile
- best/average/median performance
- improvement rate over time
- consistency score
- benchmark gap
- opponent/field strength
- qualification rate
- medal rate
- pressure-stage performance
- rest/load summaries
- data quality score

These are useful to users immediately and become the feature base for ML later.

---

## 19. Open Decisions

| ID | Decision | Recommended direction |
|---|---|---|
| DTP-1 | Exact Tournament Event snapshot schema | Create as a formal shared contract before build |
| DTP-2 | Template Library visibility scope | Decide org-level vs project-level ownership |
| DTP-3 | Quota Allocation from Participants per Side | Design registration and roster validations |
| DTP-4 | Officiating requirement enforcement | Decide whether missing officials block publish or warn |
| DTP-5 | Generic Leaderboard Mode 2 training use | Exclude from scored-model training unless contract is formalized |
| DTP-6 | Data quality score thresholds | Define what is trainable, report-only, or blocked |
| DTP-7 | Talent proxy labels | Pick first labels: qualification, selection, medal, improvement, next-level progression |
| DTP-8 | Human review policy for model outputs | Define how recommendations are shown and who can act on them |

---

## 20. Bottom Line

The dataset can be diverse and valuable, but only if diversity is structured. TMS should collect
raw sport-specific data, derive normalized sport-context features, and use those features for
cross-sport talent indicators.

The correct first ML path is **supervised learning on clean, labeled, sport-aware data**. Agentic AI
can come later as a query/reporting layer. Reinforcement learning is not the core fit for talent
identification in the early product.

The product's data advantage will come from enforcing this chain:

```
valid taxonomy
-> valid format
-> valid template
-> valid result
-> normalized outcome
-> explainable features
-> supervised labels
-> trustworthy predictions
```

