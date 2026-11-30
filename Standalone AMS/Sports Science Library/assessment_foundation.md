# Standalone AMS — Assessments and Benchmarks: Foundation (v0.1, 2026-11-29)

> Part of the **Sports Science Library**. Build requirements: `FRS_sports_science_library.md` (it wins where this file differs).

Status: **draft for PM discussion.** All design here is **[PROPOSED]**. Shrey's draft is research input, not the source of truth. This file defines what assessment data is, how benchmarks work, where data comes from and goes, and the outline flow. Screens, permissions and requirement IDs come after the PM agrees this base.

---

## 1. What the evidence shows
Three SAI/Khelo India discipline documents, taken from the Khelo India Standards & Protocols list [EXT-10 to EXT-12]. They are selection, retention and weed-out documents. **Only structure is relied on here:** text extraction scrambled many tables, so no benchmark value should be copied from this file or the extraction. Version and effective dates were not found in the extracted text.

| Finding | Boxing | Rowing | Shooting |
|---|---|---|---|
| Age bands | 13-14, 15-16, 17-18, 19-40 | 13-15, 16-18, 18+ (tables also use "16-18+") | Below 21, Above 21 |
| Other benchmark dimensions | Battery also differs by experience | Gender and lightweight/open | Event and gender |
| Benchmark form | A sparring cut-off and a physical test cut-off per age band (scale not explained) | 5-step points tables per test; the point scale differs between tests | One minimum qualifying score per event |
| What is benchmarked | A summary score | Single tests, plus a figure derived from arm span and height | Average of best 5 (rifle, pistol) or best 4 (shotgun) scores in a year |
| Combined score | Weights differ by age band | Medal points 60 + assessment points 40 | Merit list from competitions |
| Frequency | Twice a year | Twice a year | Annual review |

Other points:
- Boxing states that weights for its camp tests apply only **once norms are developed**. Many benchmarks do not exist yet.
- The Boxing appendix covers physical, physiological, blood, anthropometry, psychology, nutrition and biomechanics measures.
- Rowing changes the protocol by group (run distance by gender, ergometer distance by age) and has no bench pull standard for under-15s.
- Shooting says its scores are a reference, not the only selection rule, and may be revised yearly.
- Boxing and Rowing say assessments are uploaded to SAI's **NSRS** portal. The upload format was not found.
- "16-18" with "18+", and "Below 21" with "Above 21", leave boundary ages unclear. We must not import them without resolving this.

Research on interpretation:
- **Real change and noise differ.** The smallest worthwhile change depends on the sport (for individual sports, based on competition-to-competition variation; for team sports, a default of 0.2 of the spread between athletes). Test noise (typical error) comes from a reliability study. Noise is often larger than the worthwhile change [EXT-13].
- **Age groups can mislead in youth athletes.** One method compares by exact age and by maturity estimate, using the group mean and standard deviation. The estimate needs height, sitting height, body mass and date of birth. The paper demonstrates it on **made-up data**, needs a large dataset and lists limits of the maturity equation [EXT-14].

**Limits:** three sports only; no Athletics, Hockey or school battery (those links failed); no international norm set, vendor system or test-order guidance checked. No sports scientist has reviewed this.

## 2. Words (keep these separate)
| Word | Meaning | Example |
|---|---|---|
| **Measure** | One quantity with a unit | Time (s), mass (kg), VO2max (ml/kg/min) |
| **Test** (versioned protocol) | How measures are taken, under which conditions | 30 m sprint, standing start, timing gates |
| **Battery** | Ordered set of tests for a defined group | Boxing junior physical battery |
| **Testing round** | One assessment cycle for a group, with dates | First half-year assessment, juniors |
| **Session** | When and where testing happens (Flow 1) | Tuesday 07:00, track |
| **Result** | What one athlete did on one test on one date | Three trials and the counted values |
| **Benchmark set** | Versioned reference from a named source | A federation's under-16 girls table |
| **Evaluation** | A result compared with one reference | "Band 7 of 10 on set v2" |
| **Assessment** | An athlete's results across a round | Their half-year profile |

**Core rule:** a result is a fact. An evaluation is a reading of it. New benchmarks add or change readings and never change results.

## 3. Real cases the model must hold
"Draft" = Shrey's model: one template, one unit, one counted value, Met and Elite.

| Case | What it needs | Draft holds it? |
|---|---|---|
| Sprint with 10, 20, 30 m times | Several measures from one run, or three separate tests | Only as three tests |
| Hand grip, left and right | A side on each trial; difference derived | No |
| Squat maximum, also per kg body weight | Derived measure using body mass from a stated date | No |
| Jump with and without arm swing | Two tests, not comparable | Yes |
| Sit-ups in 3 minutes; ergometer distance in 1 minute | Fixed duration in the protocol | Yes, as text only |
| Run: 1500 m women, 3000 m men | Battery item varying by group | No |
| Heart rate at 1 and 2 W/kg | Stages, each with values | No |
| VO2max in L/min and ml/kg/min | Two linked measures | No |
| Anaerobic test by "Wingate or RAST" | Alternative tests kept separate | Only if users know to |
| Body mass index, waist-hip ratio, arm span against height | Calculated measures; a target range or limit | No (calculations excluded) |
| Coach technique score | Rating or points with a described scale | Yes |
| Shooting average of best N in a year | Summary across competition results | No |
| Blood panel (many analytes) | Lab report with lab reference ranges | No; also medical data |
| Body composition report | File plus selected values | No |
| Five-band points table by age, gender, weight class | Any number of bands, points, extra dimensions | No |

Other sports may add cases (for example multi-level shuttle tests). Check each new sport against this table.

## 4. Test and result model
### 4.1 Test version
| Part | Content |
|---|---|
| Identity | Name, quality measured, sport (optional), data class (section 7) |
| Protocol | Instructions, start rule, distance or duration, equipment, conditions to record |
| Method | For example gates or stopwatch. **A change that makes numbers non-comparable creates a new test or version** |
| Trial structure | Number of trials; sides; stages or splits |
| Measures | One or more: name, unit, decimals, valid range, **direction** (higher, lower, target range, none) |
| Counting rule | Per measure: best, last, mean, median, sum. Splits must say whether they come from the best run or each split's best |
| Calculations | Fixed, supported formulas only (ratio, difference, per kg, asymmetry). State inputs and rounding. No free formula builder in release 1 |

Method matters: in one study of 59 players, hand-timed 40-yard times were about 0.31 s faster than electronic (search summary only) [EXT-15].

### 4.2 Result record
| Group | Stored |
|---|---|
| Links | Athlete, test version, session, testing round (optional) |
| When | **Date and time performed**, separate from time entered |
| Trials | Every raw value with trial, side, stage; valid or invalid with reason |
| Counted and calculated values | Per measure, with the rule and inputs used |
| Conditions | Method, equipment, surface, other fields the test requires |
| Athlete snapshot | Exact age, gender, sport, event or position, weight class, body mass and its date |
| Outcome | Completed, partial, or not tested with reason. Never zero |
| Provenance | Measured by, entered by, source (manual, CSV, file, device later), attachments |
| Lifecycle | Draft, checked, published; corrections supersede and never overwrite |

The snapshot matters because age, weight class and body mass change. Old evaluations must stay explainable.

## 5. Benchmarks
### 5.1 Reference types. Do not merge them
| Type | Question it answers | Shape | Release |
|---|---|---|---|
| **Own history** | Is the athlete changing? | Baseline, previous, personal best | 1 |
| **Cut-off** | Has a required level been reached? | One value with direction | 1 |
| **Bands** | Which level is this? | 2 or more ordered ranges, own labels, optional points | 1 |
| **Target range** | Is this within the desired range? | Lower and/or upper limit | 1 |
| **Individual target** | Is the athlete on their own goal? | Value and date for one athlete | 2 |
| **Group comparison** | Where among tested peers? | Calculated; show group size and who is in it | 2 |
| **Population norm** | Where against a studied population? | Percentile table, or mean and SD with sample size | Later |
| **Combined score** | What is the weighted total? | Points and weights | **Overall ranking within a scored battery is in scope (PM-09)**; see `assessment_flows.md` 9.4. Selection and retention use stays out |

Met and Elite become a two-boundary case of **Bands**. Labels come from the source.

### 5.2 A benchmark set
| Field | Rule |
|---|---|
| Name, type, **source** | Source required: organisation, document, link or file. "Coach's own" is a valid source and is shown as such |
| Version, effective from and to | A published set is never edited; revise by new version |
| Status | Draft, approved, retired; approver and date |
| Applies to | One measure of a named test version or comparable method |
| Population | Any of: sport, event or position, gender, age range, weight class, level. Blank means "any" |
| Purpose or scheme | For example development, induction or retention; "primary" is set per population **and** purpose [PROPOSED, competitor review C1] |
| Bulk setup | Spreadsheet template and import that rejects gaps, overlaps and unclear boundaries [PROPOSED, C2] |
| Age rule | Exact limits, and the date age is calculated on (test date, or the source's cut-off date) |
| Boundaries | Which side each edge value belongs to; no gaps, no overlaps |
| Evidence note | Sample size and population when known; "not stated" otherwise |

### 5.3 Choosing and storing a comparison
1. Take approved sets for that measure and comparable method, in effect **on the test date**.
2. Keep rows matching the athlete snapshot.
3. The organisation marks one set as **primary** for a population. Others (for example national and centre) can be shown beside it, each named.
4. If two rows still match, flag a setup error. Do not guess.
5. No match shows **No benchmark**.
6. At publish, store the set version, row, band and points.
7. Applying a newer set to old results is allowed only as an explicit, labelled re-evaluation. The original reading is kept.

This replaces per-session benchmark overrides and copy-on-allocation. A coach who needs a different goal uses an individual target.

### 5.4 Reading change
Store two optional values, with source and population:
- **Typical error:** noise for this test in this setting.
- **Smallest worthwhile change:** size that matters for this sport or purpose.

With neither, show the plain difference and make **no** judgement. How to combine them needs a sports scientist; do not invent a rule. Compare only comparable results (same version or declared comparable method).

### 5.5 Not in release 1
Z-scores, percentiles from our own data, maturity estimates and bio-banding. Collecting height, sitting height, body mass and date of birth now keeps the option open. Maturity estimates for minors need legal and clinical review.

## 6. Data map
### 6.1 Inputs from the rest of AMS
| Data | Source | Used for | Available today? |
|---|---|---|---|
| Date of birth, gender, sport | Onboarding | Benchmark match | Yes |
| **Event, position or discipline** | Athlete sport profile | Battery and benchmarks | **No** |
| **Weight class** | Athlete sport profile, with history | Benchmarks | **No** |
| **Level or experience, training start date** | Athlete sport profile | Battery choice; Rowing review lists training age | **No** |
| Per-sport details for multi-sport athletes | Same | Match by the test's sport | **Not defined** |
| Height, sitting height, body mass | Measured as tests | Calculations, snapshot | Through assessments |
| Rosters, programmes | Flow 1 | Choose the group | Yes. Rosters have no age group |
| Session, supervisors, athlete list | Flow 1 | Where testing happens, who may record | Yes |
| Attendance | Flow 1 | Context for missing results; never creates a result | Yes |
| Availability | Flow 2 | Safety check at time of test | **Not yet** |

### 6.2 What assessments create
| Data | Created by | Read by | Feeds |
|---|---|---|---|
| Tests, batteries | Authorised staff | Staff; athletes see how-to | Rounds, sessions |
| Benchmark sets | Authorised staff; approval to decide | Staff; athletes see readings of own results | Evaluations |
| Rounds and expected athletes | Admin or testing lead | Staff | Completion and missing list |
| Results | Recorder | By data class | Profile Performance tab |
| Evaluations | System at publish | Same as the result | Gaps, trends |
| Review pack (later) | Staff | Athlete when shared | Programme planning, retention (stages 8 and 3) |
| Export | Authorised staff | Outside AMS | Federation reports; NSRS if format is obtained |

### 6.3 Entities
```mermaid
erDiagram
  TEST ||--|{ TEST_VERSION : has
  TEST_VERSION ||--|{ MEASURE : defines
  BATTERY ||--|{ BATTERY_ITEM : orders
  BATTERY_ITEM }o--|| TEST : uses
  TESTING_ROUND }o--o{ BATTERY : uses
  TESTING_ROUND ||--o{ ROUND_ATHLETE : expects
  SESSION ||--o{ SESSION_TEST : hosts
  SESSION_TEST }o--|| TEST_VERSION : runs
  SESSION_TEST ||--o{ RESULT : produces
  RESULT ||--o{ TRIAL_VALUE : contains
  RESULT ||--|{ RESULT_VALUE : counts
  RESULT_VALUE }o--|| MEASURE : of
  BENCHMARK_SET ||--|{ BENCHMARK_ROW : holds
  BENCHMARK_SET }o--|| MEASURE : applies_to
  RESULT_VALUE ||--o{ EVALUATION : read_by
  EVALUATION }o--o| BENCHMARK_ROW : uses
```
A benchmark row holds population criteria and its band boundaries. Round links are optional so that a one-off test needs no round. Own-history readings need no benchmark row.

## 7. Data classes: not every "assessment" is the same
**Update (PM-07, accepted):** this single list is replaced by five labels (domain, quality, sport relevance, result form, access); see `assessment_competitor_review.md` section 5. Medical and psychological screening stay in their own modules. Quality list, default tests and extra model needs (stop rule, cap, group variants, battery alternatives) are in `assessment_default_library.md`.

| Class | Examples | Handling |
|---|---|---|
| A. Performance | Sprint, jump, strength, endurance, skill | Release 1 |
| B. Body measures | Height, mass, girths, body composition | Release 1 for basic values. Visibility needs a decision, especially for minors. FR-ACC-03 does not name them |
| C. Lab and physiological | Blood, urine, lactate, lab VO2max | Later. Blood and urine need medical access rules. Field lactate and heart rate need a class decision |
| D. Psychology | Reaction and other psychology tests | Not in release 1. FR-ACC-04 limits psychology tests to Psychologists |
| E. Nutrition | Intake, hydration, energy | With the Nutrition module |
| F. Biomechanics | Force plate, video | Later: files and many metrics |
| G. Competition results | Medals, qualifying scores | Outside this module (Flow 1 excludes competition handling) |

Where a reaction test is listed (Boxing puts one under Psychology), the test's class is set deliberately, not by its name.

## 8. Streamlined flow
```mermaid
flowchart LR
  A["1 Set up<br/>tests, batteries, benchmarks"] --> B["2 Plan<br/>round: group, battery, dates"]
  B --> C["3 Schedule<br/>add tests to sessions"]
  C --> D["4 Record<br/>trials by station or athlete, CSV"]
  D --> E["5 Check and publish<br/>flags, readings"]
  E --> F["6 Use<br/>profile, trend, gaps, next plan"]
  F --> B
```
| Step | Notes |
|---|---|
| 1 Set up | Occasional work by a few people. Testing works **without** benchmarks |
| 2 Plan | Optional for one-off tests. A round can span many days and sessions |
| 3 Schedule | Tests run in ordinary sessions; any date change uses Flow 1 session editing |
| 4 Record | Safety check uses status at test time. Records trials and conditions |
| 5 Check and publish | Range checks and unusual-change flags; readings stored |
| 6 Use | Humans decide training changes. Nothing automatic |

**Why a round (a change from Shrey's draft, which dropped a separate assessment object):** the Boxing and Rowing documents assess groups twice a year. A round answers "who is still missing what?" from expected athletes minus results. It can mark the **baseline**, and it is the unit for reports. It **may replace** the separate Due items and testing plan; repeat scheduling can then be "copy this round". Tests still run inside sessions.

## 9. Ideas from Shrey's draft
| Verdict | Ideas |
|---|---|
| **Keep** | Tests hosted by sessions; test versions; not tested is never zero; publish step; corrections supersede; no shipped norms presented as official. ("No athlete rankings" is **reversed by PM-08**: per-test rankings, see `assessment_flows.md` section 9) |
| **Change** | One value becomes several measures; Met/Elite becomes typed benchmark sets; benchmark rows gain sport, event and weight class; "smallest change" splits into two values; due list and plans become rounds; calculated measures allowed from a fixed list |
| **Drop** | Per-session benchmark override and copy-on-allocation; batch-based assumptions |
| **Not yet validated** | Effort order, 7-day result window, group minimum of 5, sharing approval, biomechanics flow, training library, review reports, role table |

The 7-day window may be too short for results that arrive later, such as lab reports. Confirm with a testing lead. Faults found earlier (AR-B7 stuck results, AR-B8 timing) still need rules; see `review_test_assessment_flow.md`.

## 10. Decisions needed
| # | Decision | Recommendation |
|---|---|---|
| AF-1 | Several measures and trials per test? | Yes. This is hard to add later |
| AF-2 | Benchmark types in release 1 | Own history, cut-off, bands, target range |
| AF-3 | Who creates and who **approves** benchmark sets? | Named sports science lead or Admin approves organisation sets; coaches may keep labelled private references |
| AF-4 | Add testing rounds? | Yes, optional per session |
| AF-5 | Release 1 data classes | A and basic B |
| AF-6 | Add athlete sport profile (event, position, weight class, level)? | Yes; it is a prerequisite |
| AF-7 | Does AMS only record and compare, or also compute combined scores and retention lists? | Record and compare first. Selection and retention carry higher risk and need their own design |
| AF-8 | Is NSRS upload or export required by target centres? | Find out before fixing export formats |

**Update (PM-09):** AF-7 is partly decided: an overall ranking across tests is in scope. Selection and retention lists are not.

## 11. Validation still needed
1. A sports scientist or testing lead: sections 3, 4, 5.4, test order and the entry window.
2. A target centre: its current batteries, score sheets, benchmark files and one real filled sheet. This is the best test of the model.
3. Current, dated versions of discipline protocols, including an athletics-type, a team sport and a school battery.
4. NSRS format and access.
5. Legal: minors' test, body and maturity data.

## 12. Next
After AF-1 to AF-7: (a) walk one real battery and benchmark table through the model; (b) detailed flows with exceptions and permissions; (c) requirements with IDs and acceptance tests; (d) screens.

## Sources
See `sources_register.md`. EXT-10 (Boxing), EXT-11 (Rowing), EXT-12 (Shooting), EXT-13 (change interpretation), EXT-14 (youth z-scores), EXT-15 (timing method), INT-12 (Shrey's draft, research input), INT-03 (Flow 1 requirements), INT-05 (athlete fields).
