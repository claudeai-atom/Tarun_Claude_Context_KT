# Functional Requirements Specification (PRD)
## Standalone AMS — Sports Science Library

| | |
|---|---|
| Version | 1.15 draft |
| Changes in 1.15 | PM-29: publishing reminders (SSL-PUB-13); Settings page, Overview content (SSL-NAV-05, 06); benchmark change comparison (SSL-BMK-12); unavailable move button (SSL-RHB-08); roster period and athlete states (SSL-ATV-08 to 10); S54-S56 confirmed |
| Changes in 1.14 | PM-28: pre-filled import template (SSL-IMP-21); correction requests (SSL-PUB-07, 10 to 12); result export rules (section 13A, SSL-EXP-01 to 06) |
| Changes in 1.13 | PM-26: centres set up their own benchmarks for built-in tests (SSL-BIT-07); typical error without copying a test; test version rules; one main benchmark (replaces "primary" per purpose); testing round controls; Admin set-up checklist; short test form; unshared visibility; built-in test content |
| Changes in 1.12 | PM-24: athlete roster rankings start off and compare within the athlete's own age group; athletes see positions, not points or overall scores; Latest or Best labels and athlete preview (SSL-ATV-02, 04, 06; SSL-OVR-04; SSL-RNK-11) |
| Changes in 1.11 | PM-23: age groups defined (section 3.2, SSL-AGE-01 to 09); rankings filter by age group instead of a typed age range (SSL-RNK-05, SSL-ATV-04) |
| Changes in 1.10 | PM-22: top three names and eight ranked for athletes; when athletes see a session ranking; one comparable group per ranking (SSL-ATV-03, 07; SSL-RNK-06, 09, 10). Date of birth required on the athlete record (SSL-ASP-04). **Age groups are not yet defined** |
| Changes in 1.9 | PM-20: graphs on the athlete performance screens (SSL-CHT-13, 14) and a quality radar chart (section 10.3, SSL-RAD-01 to 11). Replaces the earlier "no radar chart" rule |
| Changes in 1.8 | PM-19: simpler athlete results view, simpler phone chart, one shared baseline (SSL-PRF-11 to 13; SSL-CHT-05, 08, 12; SSL-IMP-15) |
| Changes in 1.7 | PM-18: every change names what it is compared with; unconfirmed changes show their direction; overview counting rules and a main measure (SSL-PRF-02, 04, 07 to 10; SSL-TST-11) |
| Changes in 1.6 | PM-16: result entry on a phone, bulk marking of absent athletes, minute and second entry, unsaved values, Submit and review (SSL-REC-16 to 21) |
| Changes in 1.5 | PM-15: unusual-result warning, and a measure is ranked only once its unusual-result limit is set (section 8A) |
| Changes in 1.4 | PM-14: Rehab is its own session type (Flow 1 v1.4). The Physio and Medic confirmation is removed (SSL-RHB-03). The rehab reminder shows only when tests are added (SSL-RHB-04) |
| Changes in 1.3 | PM-13: **Remove and restrict** protects a wrongly placed rehabilitation result when it cannot be moved yet (SSL-RHB-09 to 15) |
| Changes in 1.2 | PM-12: medical tests deprioritised; only the Medic or Physio of the athlete's case may move a wrongly placed rehabilitation result (SSL-RHB-06, 08). Screens: `screens_sports_science_library.md` |
| Changes in 1.1 | PM-11: performance, medical and psychology testing kept separate on a shared test engine (section 2A); rehabilitation test rule (section 2B); past results import (section 9A) |
| Date | 2026-11-29 |
| Product name | **Sports Science Library** (sidebar label, PM-10) |
| Audience | Development, QA, Design |
| Status | **Draft.** PM decisions are in section 2.3. Items tagged **[S#]** are proposed defaults awaiting confirmation (section 17) |

"Shall" is a requirement. Every requirement has an ID for tickets and tests.
This document is the build requirement for the module. Background and reasoning are in the other files in this folder; where they differ from this document, this document wins. Flow 1 means `../FRS_flow1_training_and_attendance.md`.

---

## 1. Overview
**Purpose:** let staff choose or create tests, group them into batteries, test athletes in normal sessions, compare results with named references, and show each athlete's change over time.

**In scope:** performance, sport skill and basic body measures; built-in tests; test and battery creation; benchmark sets; testing rounds; result entry and publishing; **import of past results**; athlete Performance tab; rankings; athlete views including My Rosters.

**Out of scope**
| Item | Note |
|---|---|
| Medical, rehabilitation and psychological testing | Medical and Psychology modules (PM-07, PM-11; sections 2A and 2B) |
| Lab and blood tests, nutrition, biomechanics | Later |
| Training or drill library, review reports | Later, not designed |
| Selection, retention or weed-out lists | Not built |
| Competition results, devices, offline mode, NSRS upload | Not built |
| Population percentiles, z-scores, maturity estimates | Not built |

---

## 2. Structure and decisions
### 2.1 Sidebar
**Sports Science Library** is one sidebar parent. The module's own pages sit under it (PM-10).
```text
Sports Science Library
├── Overview
├── Tests
│     Built-in tests | Organisation tests | My drafts
├── Test Batteries
├── Benchmarks
├── Testing Rounds
├── Results
│     To record | To publish | Requests | All results | Import past results (Admin)
├── Rankings
│     By roster | By session | By round
└── Settings (Admin)
      Tests | Benchmarks and limits | Age groups | Rankings | Restricted records
```
| Page | Admin | Coach, S&C Coach, Performance Analyst, Biomechanist | Physio | Nutritionist, Medic | Team Manager, Psychologist |
|---|---|---|---|---|---|
| Overview | ✔ | ✔ | ✔ | ✔ | ✔ |
| Tests, Test Batteries | Manage | Create and use | View | View | View |
| Benchmarks | Manage and approve | Draft | View approved | View approved | View approved |
| Testing Rounds | ✔ | Create (not Biomechanist) | View | View | View |
| Results: record and publish | ✔ | When assigned | When assigned | Body measures, when assigned | — |
| Results: requests (late entry, corrections) | Decide | Own requests | Own requests | Own requests | — |
| Results: import past results | ✔ | — | — | — | — |
| Results: all published; Rankings | ✔ | ✔ | ✔ | ✔ | ✔ |
| Settings | ✔ | — | — | — | — |

**[S1]** Item names, order and this role visibility are proposed.

**Athlete portal**
```text
Sports Science Library
├── My Tests      upcoming tests, how to do them
└── My Results    own results and progress
My Rosters        teammates and rankings (PM-09)
```
**[S2]** Athletes see the Sports Science Library parent with two pages; My Rosters stays a separate sidebar item.

### 2.2 Screens that live elsewhere
These stay where users already work. They are **powered by this module and open into it**; they are not duplicated under the sidebar. **[S3]**
| Place | What appears |
|---|---|
| Athlete profile (Athletes page) | **Performance** tab |
| Session (Flow 1) | **Tests** section when planning; **Results** when run |
| Programme and calendar | "Tests: n" label on sessions |
| Roster page (staff) | Link to that roster's rankings |
| My Rosters (athlete) | Roster rankings |

| ID | Requirement |
|---|---|
| SSL-NAV-01 | The sidebar shall show "Sports Science Library" with the pages above, showing each role only what it may open. |
| SSL-NAV-02 | Every linked screen in 2.2 shall use the same data, rules and permissions as the module pages. |
| SSL-NAV-03 | Hidden pages shall also be refused by the server. |
| SSL-NAV-04 | Admin's Overview shall show a **set-up checklist**: built-in tests turned on, age groups, unusual-result limits, typical error (optional), main benchmarks, athletes missing date of birth, and athlete roster rankings. Each item shows its status, **what stays unavailable without it**, and a link. It blocks nothing. |
| SSL-NAV-05 | An Admin-only **Settings** page in the sidebar holds, in sections: **Tests** (built-in tests and updates, added qualities, chart gap length), **Benchmarks and limits** (unusual-result limits, and where typical error is missing), **Age groups**, **Rankings** (athlete ranking switches) and **Restricted records** (restore). |
| SSL-NAV-06 | **Overview** shows outstanding work (to record, entry closing, to publish, requests, benchmarks awaiting approval), open testing rounds, the user's upcoming sessions with tests and shortcuts to create a test, battery or round. Each person sees **only what their role allows**. |

### 2.3 PM decisions
| Ref | Decision |
|---|---|
| PM-07 | Five labels classify tests; medical and psychological stay separate; wide quality list; default tests |
| PM-08 | Tests may be added after a session starts; 7-day entry window with Admin-approved late entry; lower-is-better charts flipped; athletes see benchmark levels; rankings by roster, session and assessment; all test data on the athlete profile; a session shows only its own data |
| PM-09 | Athletes see top athletes' names and positions plus their own, for their sessions and rosters; My Rosters; overall ranking; create test batteries; built-in tests |
| PM-10 | The module is named Sports Science Library, shown in the sidebar, with everything nested under it |
| PM-11 | Performance, medical and psychology tests are kept separate, with shared test technology and separate homes and access; rehabilitation test rule; import of past results |
| PM-12 | Medical tests deprioritised for now; only a Medic or Physio, for their own case, may move a wrongly placed result; proceed with Sports Science Library |
| PM-13 | The voided record of a wrongly placed result is restricted |
| PM-14 | Add Rehab as a session type; remove the Physio and Medic confirmation; show the rehab reminder at test setup only |
| PM-15 | Warn on an unusual result without showing earlier values; a test is ranked only once its limit is set |
| PM-16 | Accept the six result entry improvements for phone use and speed |
| PM-18 | Agree the three athlete performance fixes: clear comparison, unconfirmed change wording, overview counting rules |
| PM-19 | Agree the athlete view, phone chart and baseline proposals |
| PM-20 | Agree the athlete results list, History views and baseline rules; show this data as graphs; add a radar chart of assessments by quality |
| PM-21 | Radar uses benchmark levels and averages several tests in a quality |
| PM-22 | Agree the three ranking fixes; capture athlete age with the athlete's other information; age groups need defining |
| PM-23 | Agree the age group proposal |
| PM-26 | Organisations set up benchmarks for built-in tests themselves; agree the other set-up proposals |
| PM-27 | Agree the set-up details (S51-S53) and new layouts |
| PM-28 | Agree the pre-filled import template, correction requests and export rules |
| PM-29 | Agree S54-S56, publishing reminders, the Settings page and the remaining screen proposals |
| PM-24 | Agree the three remaining ranking proposals: age group and default-off roster rankings, positions instead of points for athletes, Latest and Best labels with preview |

---

## 2A. Three separate testing areas (PM-11)
| Area | Home | Shares the test engine | Specified in |
|---|---|---|---|
| **Performance**, sport skill, basic body measures | Sports Science Library | Yes | This document |
| **Medical**, including rehabilitation and return to play | Medical module | Yes, for measured tests | **Deprioritised (PM-12).** Test requirements not written |
| **Psychology** | Psychology module | Only where safe; needs questionnaires, scoring and its own follow-up | Psychology module requirements (**not yet written**) |

"Shared engine" means the same way of defining a test and recording a result. It never means shared lists, screens or access.

| ID | Requirement |
|---|---|
| SSL-SEP-01 | Every test definition and result shall belong to exactly one area, set at creation. Neither can be moved to another area, except by the correction in SSL-RHB-06. |
| SSL-SEP-02 | Medical and psychology tests and results shall never appear in any library page, battery, benchmark list, round, session Tests or Results, Performance tab, My Tests, My Results, My Rosters, ranking, overall score, search, count, export, notification or audit view of this module. |
| SSL-SEP-03 | A battery, round or ranking shall not mix areas. |
| SSL-SEP-04 | Access to medical and psychology data is set by those modules. It shall be no wider than Flow 1 allows: medical clinical content to the Medic and care team; psychology tests to Psychologists (FR-ACC-02, FR-ACC-04). |
| SSL-SEP-05 | Separation shall be enforced on the server. If shared storage cannot guarantee it, medical and psychology data and workflows shall be stored and run separately. |

## 2B. Rehabilitation test rule (PM-11)
**The purpose of a test decides where it belongs, not who records it or which test it is.**
| Purpose | Home |
|---|---|
| General performance testing, including when a Physio records it | Sports Science Library |
| Treatment, rehabilitation or return-to-play assessment, **even if it is the same test** | The injury case in the Medical module |

| ID | Requirement |
|---|---|
| SSL-RHB-01 | A test done for treatment, rehabilitation or return to play shall be recorded only against the injury case. SSL-SEP-02 and SSL-SEP-04 apply. |
| SSL-RHB-02 | A **Rehab** session (Flow 1 session type) shall not offer library tests, whoever supervises it, and the server shall reject them. Rehab sessions stay visible to staff under Flow 1, so no test result may be attached to them. |
| ~~SSL-RHB-03~~ | **Removed by PM-14.** No role is asked to confirm the purpose when recording results. |
| SSL-RHB-04 | Where tests are added to a session or testing round, the screen shall show: "For performance assessment only, not rehab or return-to-play testing." Result entry does not repeat it. |
| SSL-RHB-05 | The care team may view an athlete's published performance results inside the injury case, for example to compare with pre-injury levels. Nothing from the case shall flow back to the library: no copy, baseline, personal best, trend point or ranking value. |
| SSL-RHB-06 | If a rehabilitation result was recorded in the library, **only a Medic or Physio on the care team of that athlete's injury case** shall be able to move it to **that case** (PM-12). No one else may, including Admin, the recorder and any Medic or Physio not on the case. The result leaves every library view, trend, count and ranking at once and is kept with its history as a restricted record on the case. The library audit shall not expose its value or reason to others. The screen shall warn that anyone who saw it earlier cannot be made to unsee it, and Admin is told that an item was withdrawn, without its content. |
| SSL-RHB-08 | The move needs an injury case that can hold the record. It does **not** need medical test features. Where no case of the user's is available, the move is unavailable; **Remove and restrict** (SSL-RHB-09) still protects the result. For a Medic or Physio the button is shown disabled, saying no case of theirs is available, **without revealing whether any other case exists**. |
| SSL-RHB-07 | Until the Medical module can record tests, rehabilitation tests **shall not be recorded in this module** as a substitute. |

### Remove and restrict (PM-13)
This is a stronger form of voiding. It protects a result immediately, with or without an injury case.
| ID | Requirement |
|---|---|
| SSL-RHB-09 | Anyone who may void the result (SSL-PUB-02) shall be able to choose **Remove and restrict**, whether the result is draft, submitted, published or already voided. A confirmation explains the effect. No medical explanation is asked for or stored in the library. **[S28]** |
| SSL-RHB-10 | At once, the value, trials, calculations, conditions, comments, attachments, readings, correction history, recorder details and related late-entry evidence shall be hidden from **every product user**, including Admin, the person who restricted it and the athlete. It leaves trends, summaries, personal best, baseline, rankings, overall scores, search, exports and audit views. Earlier versions of a corrected result are included. **[S29]** |
| SSL-RHB-11 | The athlete's All results, History and counts show no entry. The session row and round pair show only **Removed**, so totals stay consistent; no one can enter that result again there. The athlete gets the standard neutral "result removed" notice only if the result had been published. |
| SSL-RHB-12 | Any upload or import file containing the value shall no longer be downloadable by anyone in the product, including its rows for other athletes. Their results are unaffected. Error files and previews containing the row are restricted too. |
| SSL-RHB-13 | The record is retained, never deleted. The audit records who restricted it and when, without content. Admin is told that an item was restricted and by whom, without athlete, test or value. |
| SSL-RHB-14 | When an athlete has an injury case that can hold records, a Medic or Physio on its care team sees "a restricted result is waiting" with the test and date but no value, and may move it to the case (SSL-RHB-06). The value becomes visible only on the case. **[S30]** |
| SSL-RHB-15 | To correct a mistaken restriction, only Admin may restore a record that has not been moved, with a reason and a confirmation that it is not rehabilitation, medical or psychological data. Admin cannot view it before restoring. It returns to its earlier state, and the audit records the restore. **[S31]** |

**What restriction cannot do:** remove what someone already saw, or recall files already downloaded or notes copied elsewhere. Access outside the product, such as by system operators or in backups, needs a technical and legal policy.

**Limit:** the system cannot know a tester's purpose. Someone could use an Assessment session or testing round for rehab testing, by mistake or on purpose. Blocking Rehab sessions and the reminder reduce this but cannot prevent it; moving and Remove and restrict reduce the harm afterwards.

## 3. Users and concepts
Roles are the fixed AMS roles; this module adds none. A person acts in one role at a time (FR-ROL-01). **Round lead** is a staff member named on a round, not a role. There is no Guardian role.

| Term | Meaning |
|---|---|
| Measure | One quantity with a unit |
| Test | A versioned protocol that produces one or more measures |
| Test battery | An ordered set of tests |
| Testing round | One assessment cycle: athletes, tests and dates |
| Session test | A test placed in a Flow 1 session |
| Result | What one athlete did on one test on one date: from a session test, or imported from past records |
| Import batch | One upload of past results |
| Benchmark set | A versioned reference from a named source |
| Reading | A result compared with a reference |
| Published | Visible according to access rules |

**Core rule:** results are facts; readings interpret them. Changing a benchmark never changes a result.

```mermaid
erDiagram
  TEST ||--|{ TEST_VERSION : has
  TEST_VERSION ||--|{ MEASURE : defines
  BATTERY ||--|{ BATTERY_ITEM : orders
  BATTERY_ITEM }o--|{ TEST : uses
  ROUND }o--o{ BATTERY : uses
  ROUND ||--o{ ROUND_PAIR : expects
  SESSION ||--o{ SESSION_TEST : hosts
  SESSION_TEST }o--|| TEST_VERSION : runs
  SESSION_TEST |o--o{ RESULT : has
  IMPORT_BATCH |o--o{ RESULT : brings
  TEST_VERSION ||--o{ RESULT : defines
  RESULT ||--o{ TRIAL_VALUE : contains
  RESULT ||--o{ READING : gets
  BENCHMARK_SET ||--|{ BENCHMARK_ROW : holds
  READING }o--o| BENCHMARK_ROW : uses
```

### 3.1 Prerequisite: athlete sport profile
| ID | Requirement |
|---|---|
| SSL-ASP-01 | Per athlete and sport, store optional event or position, weight class, level and training start date, each with a start date and history. |
| SSL-ASP-02 | Admin, Coach and S&C Coach may edit it. **[S4]** |
| SSL-ASP-03 | A missing detail shall never block testing; where a benchmark or ranking filter needs it, the screen shall name the missing detail. |
| SSL-ASP-04 | Every athlete record shall hold **date of birth**, captured with the athlete's other basic details at onboarding or athlete import. **Age is calculated from it** for the date in question, never typed or stored as a fixed number. Staff see date of birth and age on the athlete profile; athletes see their own. Corrections are audited (SSL-PUB-08). Where an existing record lacks it, testing is not blocked, and the athlete is left out of anything needing age and named to staff. **[S45]** |

### 3.2 Age groups (PM-23)
| ID | Requirement |
|---|---|
| SSL-AGE-01 | Admin creates and edits age groups in Settings. AMS preloads none. |
| SSL-AGE-02 | Each group has a name and a youngest and oldest age in completed years, both inclusive; either may be blank for no limit. |
| SSL-AGE-03 | There is one **general list**. A sport may have its own list, which **replaces** the general list for that sport. |
| SSL-AGE-04 | Groups in one list shall not overlap, so an athlete fits **no more than one** group per list. Gaps are allowed; saving warns of them, and an athlete in a gap shows **"No age group"**. **[S47]** |
| SSL-AGE-05 | Each list has a yearly **age-on date**, 31 December by default, which Admin may change. An athlete's group is based on their age on that date in the year concerned: the year of the test for a result. |
| SSL-AGE-06 | The group is calculated from date of birth and the list. It is never typed or assigned to a person. Without date of birth it shows as missing. |
| SSL-AGE-07 | Groups appear on the athlete profile, for each of the athlete's sports, and filter rankings. A roster ranking uses its sport's list; session and round rankings use the general list unless staff filter to one sport. **[S48]** A roster ranking uses groups for the current year, even where its period includes last year's results. **[S49]** |
| SSL-AGE-08 | Benchmarks keep their own age ranges and age rules (SSL-BMK-03). Age groups never change a benchmark reading or the radar. They do not decide competition eligibility, and rosters have no age group. |
| SSL-AGE-09 | Changes are audited, and show before saving how many athletes change group. They apply to rankings calculated afterwards. **[S50]** |

---

## 4. Tests
### 4.1 Labels
| Label | Values | Controls |
|---|---|---|
| Domain (one) | Physical performance; Sport skill and technique; Body measures | Owners and default access |
| Quality (one primary, optional others) | Section 4.2 | Report grouping |
| Sport relevance | General, or sports and events | Search only |
| Result form | Measured values; rated score | Entry screen |
| Access | From domain; may only be made stricter | Visibility |

Medical, rehabilitation, psychological, nutrition, lab and biomechanics domains shall not be offered in this module.

### 4.2 Quality groups **[S5]**
Speed · Agility and change of direction · Power · Strength · Muscular endurance · Aerobic endurance · Anaerobic fitness · Mobility · Flexibility · Stability and control · Balance · Coordination · Reaction · Movement skill · Body size and composition · Sport skill.
The qualities inside each group are in `assessment_default_library.md` section 1.

| ID | Requirement |
|---|---|
| SSL-QUA-01 | Groups are fixed. Admin may add a quality inside a group. A quality shall not control access. |

### 4.3 Built-in tests
Release 1 builds in these 15 tests, based on the Fit India protocols. Methods, gaps and settings: `assessment_default_library.md` sections 3 and 3A.

| ID | Test | ID | Test | ID | Test |
|---|---|---|---|---|---|
| DT-01 | Height | DT-06 | Partial curl-up, 30 s | DT-11 | 50 m dash |
| DT-02 | Body mass | DT-07 | Push-up (full) | DT-12 | 600 m run or walk |
| DT-03 | Body mass index | DT-08 | Push-up (knees down) | DT-13 | 2 km run or walk |
| DT-04 | Plate tapping | DT-09 | Sit and reach (box) | DT-14 | Boat pose hold |
| DT-05 | Flamingo balance | DT-10 | V sit and reach | DT-15 | Tree pose hold, each side |

| ID | Requirement |
|---|---|
| SSL-BIT-01 | Built-in tests shall be read-only, show their source, and label product-chosen settings "System default". |
| SSL-BIT-02 | Admin shall turn each built-in test on or off for the organisation. **[S6]** |
| SSL-BIT-03 | Changing a built-in test shall create an organisation copy, treated as a different, non-comparable test. |
| SSL-BIT-04 | A system update shall create a new version, notify Admin and affect only later allocations once adopted. |
| SSL-BIT-05 | Instructions shall be written in our own words. |
| SSL-BIT-06 | Built-in tests shall ship without benchmarks. |
| SSL-BIT-07 | **The organisation sets up its own benchmarks for built-in tests**, by form or spreadsheet, **without copying the test**, under section 6 (source, approval, main benchmark). The source may be the centre's own standard, named as such. A set applies to the built-in versions it lists. AMS does not check that its values are suitable. |
| SSL-BIT-08 | Before release, every built-in test shall have instructions, a safety note and display decimals, each reviewed. This content is **not yet written**. |

Athlete field tests DT-20 to DT-46 are **not** in this release; their methods are unverified.

### 4.4 Create and manage tests
| ID | Requirement |
|---|---|
| SSL-TST-01 | Admin, Coach, S&C Coach, Biomechanist and Performance Analyst may create or copy tests. Admin makes a test organisation-wide. **[S7]** A draft is visible to its creator and Admin. |
| SSL-TST-02 | Creation steps: identity and labels; protocol; measures; trials; calculations; preview; save as Draft or Ready. |
| SSL-TST-03 | Protocol: instructions, start rule, distance or duration, equipment, allowed methods, conditions to record, safety note, age limits. |
| SSL-TST-04 | Each measure: name, unit, decimals, valid range, direction (higher, lower, target range, none). A custom test needs a range to be Ready; built-in checks follow library 3A. |
| SSL-TST-05 | Support several measures, trials, sides, stages or splits; counting rules best, last, mean, median, sum; stop rule; result cap. Splits state whether they come from the best run or each split's best. |
| SSL-TST-06 | Calculations come from a fixed list (ratio, difference, per body mass, side difference). Free formulas are not offered. A missing input shows "Cannot calculate". **[S8]** |
| SSL-TST-07 | A measure may hold **typical error** and **smallest worthwhile change**. For built-in and custom tests alike, these are **organisation settings** that Admin adds or changes with a **required source**: no copy or new version is created. Changes are audited. Change labels, including those for earlier results, use the current value; results, benchmark readings and rankings never change. **[S51]** |
| SSL-TST-08 | States: Draft, Ready, Inactive. Only Ready tests can be allocated. |
| SSL-TST-09 | After the first result, method, units, direction, trials and counting rule lock. A change creates a new version, not comparable by default; marking it comparable needs a reason and unchanged measures and units. |
| SSL-TST-10 | A used test shall not be deleted. |
| SSL-TST-11 | A test with more than one measure shall have one **main measure**, chosen before it is Ready, and used for its overview row and status. A single measure is the main one. Changing it is audited and changes summaries only, never results. Built-in tests with several measures shall ship with one set. |
| SSL-TST-12 | A test with one measure shall be creatable from **one short form** (name, quality, unit, better direction, valid range, trials and counting rule, instructions); other settings sit under **More**, with defaults shown. Every Ready rule still applies. |
| SSL-TST-13 | A Ready test or battery that is not shared can be **chosen for new use only by its creator and Admin**. Sessions already holding it stay visible and recordable under their normal rules, and published results follow normal access. |

---

## 5. Test batteries
| ID | Requirement |
|---|---|
| SSL-BAT-01 | Users in SSL-TST-01 shall create batteries from **Create battery**, by copying one, or by saving a session's tests as a battery. |
| SSL-BAT-02 | Fields: name; description, sport and intended group (optional); ordered Ready tests; each test once. |
| SSL-BAT-03 | The builder shall allow creating a new test and return with it added once Ready. |
| SSL-BAT-04 | An item may be a **variant by group** (each athlete gets one) or **either of these** (recorder picks one). Variant rules shall state what happens to an athlete matching none. |
| SSL-BAT-10 | A variant rule uses **gender and age in completed years on the session date**, not organisation age groups. A testing round shows the **expected** variant, worked out on the round's start date; the session confirms it and flags any change. Where date of birth or gender is missing, the recorder chooses with a reason. Once a value exists, the variant never changes by itself; a later correction only flags it. **[S52]** |
| SSL-BAT-05 | Items may be grouped into stations and carry notes. No automatic test-order advice is given. |
| SSL-BAT-06 | States: Draft, Ready, Inactive. Admin makes a battery organisation-wide. A battery containing an Inactive test cannot be newly allocated. Unused batteries may be deleted. |
| SSL-BAT-07 | Edits affect only later allocations. A scoring change after use creates a new battery version. |
| SSL-BAT-08 | Built-in batteries (Fit India ages 5-8, 9-18, adults) are read-only and may be copied; overall ranking is off on them. The organisation chooses the battery for an 18-year-old. |
| SSL-BAT-09 | **Use for overall ranking** sets counted tests, weights (equal by default) and the measure or side used (left, right or average). It needs at least two counted tests. Measures without direction and body measures cannot count. The builder shows counted tests by quality. |

---

## 6. Benchmarks
| ID | Requirement |
|---|---|
| SSL-BMK-01 | Types: cut-off; bands (any number, own labels, optional points); target range. Own history (baseline, previous, personal best) needs no setup. |
| SSL-BMK-02 | A set requires name, type, **source**, version, effective from, measure and comparable test versions; optional effective to, purpose or scheme, evidence note. |
| SSL-BMK-03 | Rows may be limited by sport, event or position, gender, age range, weight class and level; blank means any. The age rule states the date age is calculated on. |
| SSL-BMK-04 | Entry by form or by spreadsheet template. The system shall reject gaps, overlaps, unclear boundaries, duplicate population rows and wrong band order, showing the row and reason. Nothing activates until all are fixed. |
| SSL-BMK-05 | States: Draft, In review, Approved, Retired. Only Admin approves, rejects with reason, retires or marks a set as **main**. Approval shows whether the set will be main. **[S9]** |
| SSL-BMK-06 | A published set is never edited; a revision is a new version. |
| SSL-BMK-07 | There is **one main benchmark per test measure and population**, whatever its purpose; overlapping main sets are blocked at approval, naming the conflict. Purpose is a label. |
| SSL-BMK-08 | Saved readings, athlete benchmark levels and the radar come **only from the main set** effective on the test date, using the row matching the athlete's stored details. None gives "No benchmark", with any missing detail. Other approved sets are **references**: staff may view results against one, labelled **"Reference, not saved"**. Athletes do not see references. |
| SSL-BMK-09 | At publish, store set version, row, level and points. A new version never changes stored readings. Re-evaluation is explicit, previewed and labelled, and keeps the original. |
| SSL-BMK-10 | A private reference is visible only to its creator, is labelled with its source and is never main. |
| SSL-BMK-11 | Testing and publishing shall work with no benchmark. |
| SSL-BMK-12 | When approving a new version, Admin is shown what changed from the previous version: details, population rows and boundaries. |

---

## 7. Rounds and scheduling
| ID | Requirement |
|---|---|
| SSL-RND-01 | Admin, Coach, S&C Coach and Performance Analyst may create a round: name, purpose, date window, round lead, rosters and athletes, batteries or tests, baseline flag. |
| SSL-RND-02 | A round creates expected athlete-and-test pairs and books no sessions. Variants are resolved per athlete; unresolved athletes are listed. |
| SSL-RND-03 | Progress shows each pair as Not scheduled, Scheduled, Submitted, Published, Not tested or Excused (with reason), with filters and a missing list. |
| SSL-RND-04 | States Planned, Open, Closed. Closing lists open pairs and changes no result. A round can be copied. Rounds are optional. |
| SSL-RND-05 | The round's creator, its round lead and Admin edit and close it. It becomes Open automatically on its start date. Closing is manual, with a reminder to the lead and creator after the end date. A Closed round is not edited or reopened. **[S53]** |
| SSL-RND-06 | The athlete list is saved when the round is created. Later roster changes are **flagged for review and never applied automatically**. |
| SSL-RND-07 | Once Open, every change to athletes, tests, dates or lead needs a reason and is audited. Removing an athlete or test removes what is still expected; **published results are never removed**, and nothing recorded in a session is deleted by a round change. |
| SSL-SCH-01 | Whoever may edit an Upcoming session under Flow 1 may add tests or a battery, or fill missing round pairs. All sessions are allowed **except Psychology sessions and Rehab sessions** (SSL-RHB-02); the server rejects both. |
| SSL-SCH-02 | Each test once per session. Draft or Inactive tests are blocked. |
| SSL-SCH-03 | One summary warns of: athletes outside age limits (marked Not expected), required equipment, pairs already scheduled, and no assigned supervisor able to record. |
| SSL-SCH-04 | Every session belongs to a programme (Flow 1). Series use "This session only" or "This and following". Athletes see tests and how-to text. |
| SSL-SCH-05 | Tests move with an edited session. Once a value exists, a test cannot be removed or reordered. |
| SSL-SCH-06 | After start, a supervisor allowed to record, or Admin, may add a test with a reason; it is labelled **Added after start**. |
| SSL-SCH-07 | An athlete added after start gets result rows. Marking an athlete Added in error sets their results aside, reversibly, with history; published results need confirmation. |
| SSL-SCH-08 | On cancel or allowed delete, pairs return to Not scheduled. A session with results cannot be deleted. |
| SSL-SCH-09 | On Not Conducted with results, the user shall keep them with a reason or void them. |
| SSL-SCH-10 | Adding tests shall not change Flow 1 load settings. |

---

## 8. Recording
| ID | Requirement |
|---|---|
| SSL-REC-01 | Performance and skill results are recorded by assigned supervisors in Coach, S&C Coach, Biomechanist, Performance Analyst or Physio role, and Admin. Body measures also by assigned Nutritionist or Medic. **[S10]** |
| SSL-REC-02 | The screen shows test order, method, conditions, athletes, attendance and other active recorders. Entry works by test or by athlete, on a phone. |
| SSL-REC-03 | Required conditions are recorded once per station and may be changed per athlete. A different method needs the matching test or version. |
| SSL-REC-04 | Values save as entered; a failed save is visible and never looks saved. A stale second save is stopped. |
| SSL-REC-05 | Every trial is kept, with side and stage. A trial may be invalidated with a reason. Fewer trials than planned is allowed and shown. |
| SSL-REC-06 | Stop rule and cap show "Ended early" and "At maximum". |
| SSL-REC-07 | Not tested needs a reason: Absent, Not available to test, Declined, Pain or discomfort, Equipment, Time, Other. It is never zero. No medical detail is collected. |
| SSL-REC-08 | Attendance is shown and never creates a result. A value for an athlete marked missed is flagged. |
| SSL-REC-09 | Each result stores the **time performed**, entry time, recorder and role, source, and an athlete snapshot: age, gender, sport, event, weight class, level, and body mass with its date when known. |
| SSL-REC-10 | Until availability exists (Flow 2), the screen states **"Availability is not checked"**. After it exists, status **at the time performed** applies: Restricted needs test-or-skip with reason; Unfit blocks values performed after the status began, not earlier ones. **[S11]** |
| SSL-REC-11 | Upload: session template, athlete ID match only, preview as Ready, Needs attention or Will replace, confirmation before replacing, never create athletes, keep the file. |
| SSL-REC-12 | Entry opens at session start and closes 7 days after session end, enforced by the server, with a reminder before close. |
| SSL-REC-13 | At close, valid drafts remain submittable; empty and flagged rows become "Not entered, window closed", with raw flagged values kept in history. |
| SSL-REC-14 | A recorder may request late entry with reason and evidence. Admin approves or rejects; approval opens only that row. |
| SSL-REC-15 | Valid and Not tested rows may be submitted while flagged rows remain behind. |
| SSL-REC-16 | On a phone, notices and test details before the first input shall be combined into one short strip. The closing date and, while SSL-REC-10 requires it, "Availability is not checked" stay visible; other details may open on demand. A missing required condition is shown open. |
| SSL-REC-17 | On a phone, entry shall show one athlete and one trial at a time, naming the side or stage where used. Trials already entered **in this session** stay visible in a compact row and can be reopened. |
| SSL-REC-18 | For the test on screen, one action shall mark athletes whose attendance is Absent and who have no value as **Not tested: Absent**, after a confirmation naming them. It is never automatic, changes no existing value or reason, leaves attendance unchanged, and each row can be changed before submission. |
| SSL-REC-19 | Minutes and seconds shall be entered in separate boxes, with decimals allowed in seconds. |
| SSL-REC-20 | A value that failed to save shall be kept on the device until saved or discarded, and the screen shall warn before the user leaves where the device allows. It is shown only to the user who entered it. Signing out warns, then clears it. When retried, every server rule applies again; a rejected value is shown with the reason and is never silently dropped or overwritten. This is not offline mode. |
| SSL-REC-21 | A recorder who may publish shall have **Submit and review**, which submits the ready rows and opens publish review for them. Publishing stays a separate action. |

---

## 8A. Unusual-result check (PM-15)
An **unusual-result limit** is how big a difference from the athlete's earlier result must be before AMS asks for a check. It is not a benchmark, says nothing about performance and never changes a value.

| ID | Requirement |
|---|---|
| SSL-UNU-01 | Each measure may have one limit, as an amount in its unit or as a percentage. It applies to differences in both directions, and to each side or stage separately. |
| SSL-UNU-02 | Admin sets and changes limits, including for built-in tests, with an optional "advised by" note. Setting one is an organisation setting: it creates no copy or new test version. Changes are audited. **[S32]** |
| SSL-UNU-03 | AMS ships **no limits**. A sports scientist should advise the values; AMS cannot check that this happened or that a value is sensible. |
| SSL-UNU-04 | Each entered trial is compared with the athlete's latest earlier **published, comparable** result, by date performed. Imported results count. Voided and restricted results never do. A calculated measure with a limit is checked once it can be calculated. **[S33]** |
| SSL-UNU-05 | A difference larger than the limit shows, at entry and in the upload preview: **"This result is unusual for this athlete. Please check it."** The earlier value, the size and direction of the difference and the limit are not shown. |
| SSL-UNU-06 | The recorder corrects the value or chooses **Keep value**. Keeping is recorded with who and when. The warning never blocks saving or submitting, and a changed value is checked again. |
| SSL-UNU-07 | The result stays flagged for the publisher, who confirms it or returns it. Publish-time review may show the earlier value (SSL-SES-03). The check is run again at publishing and after a correction, so the person correcting also confirms. |
| SSL-UNU-08 | With no earlier comparable result there is no check. The result may still be ranked. |
| SSL-UNU-09 | A measure without a limit is recorded and published as usual and appears on profiles and session results, but is **not ranked**. A test cannot be a counted test in an overall score until its ranked measure has a limit. |
| SSL-UNU-10 | When a limit is first set, published results that were never checked are checked. Those flagged are **left out of rankings** until someone allowed to publish them confirms or corrects them. Their publication and the athlete's view do not change. **[S34]** |
| SSL-UNU-11 | A later change of limit applies to checks made from then on and does not re-flag published results. A limit may be removed, which stops that measure being ranked. **[S35]** |
| SSL-UNU-12 | Where a measure is unranked for this reason, staff see **"Not ranked: no unusual-result limit set"**, and Admin gets a link to set it and a list of measures needing one. Athletes are shown no ranking for it. |

**Limits of the check:** it misses errors smaller than the limit, an athlete's first result, and an error close to an earlier wrong result. A real large improvement is also flagged.

## 9. Publishing and corrections
```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> NeedsAttention: check fails
  NeedsAttention --> Draft: fixed
  Draft --> Submitted
  Submitted --> Draft: returned with reason
  Submitted --> Published
  Published --> Superseded: corrected
  Published --> Voided: voided with reason
```
| ID | Requirement |
|---|---|
| SSL-PUB-01 | Blocking flags: invalid format or range; missing required condition; value while Unfit. Warnings needing review: unusual result (section 8A), athlete marked missed, fewer trials, no benchmark. |
| SSL-PUB-02 | A supervisor allowed to record, the round lead or Admin may publish. The recorder may publish. **[S12]** |
| SSL-PUB-03 | Publish one or all tests with submitted rows. Preview ready and held rows, the benchmark to apply and the athlete view. Held rows can be published later. |
| SSL-PUB-04 | Publishing stores readings (SSL-BMK-09) and own-history comparisons, and sends one neutral notice per athlete with no values. |
| SSL-PUB-05 | A correction creates a new record with reason, keeps the original and shows "Corrected". |
| SSL-PUB-06 | A result may be voided with reason; it leaves trends, summaries and rankings and shows "Removed". |
| SSL-PUB-07 | After the entry window, a correction to a published session result needs Admin approval. Imported results are corrected by Admin only (SSL-IMP-18). **[S13]** |
| SSL-PUB-08 | Fixing an athlete's date of birth or weight class offers re-evaluation; it is never automatic. |
| SSL-PUB-09 | Unpublished results are visible only to the session's recorders, the round lead and Admin. |
| SSL-PUB-10 | The **Requests** page has **Late entry** and **Corrections**. Whoever may correct the result (SSL-PUB-02) may request a correction, showing current and proposed values and a reason. The published result stays unchanged until Admin approves; a rejection needs a reason. The requester sees the status, and only the requester and Admin see the proposed value. One request per result may wait at a time; it closes if the result is voided or restricted. The approver confirms any unusual-result flag (SSL-UNU-07). **[S54]** |
| SSL-PUB-11 | Admin's own correction needs no second approval. The reason is still required and audited. |
| SSL-PUB-12 | Void and Remove and restrict **never wait for approval**, before or after the window. |
| SSL-PUB-13 | While a session test has valid drafts or submitted rows, those who may publish (SSL-PUB-02) are reminded **3 days after the entry window closes, then weekly** until none remain. Reminders carry no values. Queues show how long rows have waited. |

---

## 9A. Import past results (PM-11)
**Purpose:** bring a centre's earlier testing records into athlete history, so that change over time does not start empty. Imported results have no session.

```mermaid
flowchart LR
  A[Download template] --> B[Map old tests to library tests]
  B --> C[Upload]
  C --> D[Check and preview]
  D -->|fix rows| C
  D --> E[Admin confirms and publishes batch]
  E --> F[Athlete history, marked Imported]
```

### Setting up
| ID | Requirement |
|---|---|
| SSL-IMP-01 | Only Admin may import, publish, correct or undo past results. **[S25]** |
| SSL-IMP-02 | Only performance, sport skill and basic body measures may be imported. Before upload, Admin shall declare that the file holds **no rehabilitation, medical or psychological results**. The system cannot verify this, and the screen shall say so. |
| SSL-IMP-03 | Every old test shall be mapped to a Ready library test and version. Where the old method differs or is unknown, Admin shall create an organisation test for it (for example "30 m sprint, old records, timing unknown"). It is not comparable with other tests unless declared under SSL-TST-09. |
| SSL-IMP-04 | The template has one row per athlete, test and date: athlete ID, test, date performed, value per measure (counted value, or each trial), side where needed, unit, method; optional conditions, body mass, weight class, event, level, round or event label, tested by (text), source note and comment (no medical or rehabilitation detail). Files may be CSV or XLSX. |

### Checking
| ID | Requirement |
|---|---|
| SSL-IMP-05 | Athletes are matched on athlete ID only. Import shall never create an athlete. Deactivated athletes may receive history. |
| SSL-IMP-06 | Block a row with: unknown athlete or unmapped test; missing or future date, or a date before birth; unsupported unit; wrong format or value outside the test's range; missing required measure. |
| SSL-IMP-07 | Only listed unit conversions are applied; the entered value and unit are kept. Dates must use the template's one format, and an ambiguous date is blocked. |
| SSL-IMP-08 | Flag a row matching an existing result or another row (same athlete, test and date). Admin skips it or imports it as a separate result with a reason. Import shall **never overwrite** an existing result. |
| SSL-IMP-09 | Warn on an athlete younger than the test's age limit, a difference from neighbouring results larger than the unusual-result limit (section 8A), or an unknown method. |
| SSL-IMP-10 | The preview shows counts and rows as Ready, Needs attention, Possible duplicate or Skipped, with reasons and a downloadable error file. Ready rows may be published while others remain. |

### What an imported result is
| ID | Requirement |
|---|---|
| SSL-IMP-11 | Each is stored with source **Imported**, batch, file, row, importer and import time. If only a counted value is given, show "Individual trials not available". Never invent trials, conditions or zeros. |
| SSL-IMP-12 | Age is calculated from date of birth on the test date. Weight class, event, level and body mass come from the file, or from sport profile history that covers that date. **Current values shall never be applied to old results.** |
| SSL-IMP-13 | A benchmark reading is made only with a set that was effective on the test date; otherwise "No benchmark". Later re-evaluation follows SSL-BMK-09. |
| SSL-IMP-14 | Nothing is visible until Admin publishes the batch. Each athlete gets at most one neutral notice per batch. |
| SSL-IMP-15 | Imported results appear in All results, History, charts and personal best for comparable series, marked **Imported** with a distinct point shape. A user in SSL-PRF-12 may set one as the athlete's baseline. |
| SSL-IMP-16 | Imported results are **excluded from all rankings and overall scores**, because their method and accuracy were not checked in the system. **[S26]** |
| SSL-IMP-17 | Imported results do not create sessions, attendance, load or testing rounds, and do not appear in Session Results. A round label is shown as text. The 7-day entry window does not apply. |
| SSL-IMP-18 | Admin may correct or void a single imported result with a reason (SSL-PUB-05, 06), or **undo a whole batch**, which voids its results and keeps history. Undo lists any corrections and baselines affected before confirmation. |
| SSL-IMP-19 | Imported results found to be rehabilitation results follow SSL-RHB-06. |
| SSL-IMP-20 | Retrying an upload or publish shall not create duplicate results. |
| SSL-IMP-21 | Admin shall be able to download an **import template pre-filled** with AMS athlete ID, name and date of birth for chosen rosters or athletes, including deactivated ones if chosen, to match old records by hand. **Matching remains on athlete ID only**; AMS never matches by name. Name and date of birth are never used to match or to update an athlete. Where a row's name or date of birth differs from that ID's athlete, the preview warns, so a wrongly pasted ID can be caught. The download is Admin only, audited, and warns that it holds personal data. **[S55]** |

Legal review is needed before importing past data about minors: whether the centre may reuse it, and under what consent.

## 10. Athlete Performance tab and results
### 10.1 Tab
| ID | Requirement |
|---|---|
| SSL-PRF-01 | The athlete profile's **Performance** tab contains Overview, Test detail, History and All results, with filters for period, sport, quality and comparison (baseline or previous). Athletes see the same under My Results, limited by section 13. |
| SSL-PRF-02 | The overall summary gives **each test with a published result in the selected period exactly one status**, taken from its latest result in the period (SSL-PRF-04), and counts tests by status. Each count opens its tests. It also shows rounds attended and last tested. Missing tests are counted separately (SSL-PRF-09). |
| SSL-PRF-03 | Overview groups tests by quality: latest value and date, change, dated trend, main benchmark with source and version, or reason for none. No combined overall ability score. The quality radar chart follows section 10.3. |
| SSL-PRF-04 | Statuses for a measure with a direction: where typical error exists, **Better by x** or **Worse by x** (change larger than it) or **Within test noise**. Without it, the row shows the change in plain words, such as "0.09 s faster", with **"We can't yet tell if this is a real change."**, counted as **Better direction** or **Worse direction**, both labelled **not confirmed**, with no good or bad colour; an equal value is **Same value**. Measures without a direction, or with a target range, show **Up**, **Down** or Same value, counted as **No direction**. Also **First result** and **Not comparable**. Symbol and words, never colour alone. **[S14, S36]** |
| SSL-PRF-05 | All results lists every published record, plus not tested and removed entries, and opens all trials, calculations, conditions, snapshot, reading, comment, attachment and history. Athlete visibility of staff names and correction reasons is open **[S15]**. |
| SSL-PRF-06 | History shows tests against rounds or dates as a table. |
| SSL-PRF-07 | The comparison is **previous** by default: the latest earlier comparable published result, even if before the selected period. **Baseline** may be chosen. |
| SSL-PRF-08 | Wherever a change is shown, the earlier value and its date shall be shown with it, saying when it is the baseline, such as "4.53 s, 0.09 s faster than 4.62 s on 12 Jan". With Baseline chosen and none set, show **"No baseline set"** and never substitute another comparison. A latest result that is the baseline shows **"This is the baseline"**. Both are statuses in SSL-PRF-02. |
| SSL-PRF-09 | **Last testing round** for a test is the latest Closed round that expected this athlete to do it. The test is **Missing** if that round has no published value for the athlete; excused pairs are not Missing, and a recorded not-tested reason is shown. Missing is listed and counted separately, including for tests with no result in the period. **[S37]** |
| SSL-PRF-10 | The overview row and status use the main measure (SSL-TST-11). A two-sided measure shows both sides. If they move in opposite directions, confirmed or not, the status is **Mixed**. If only one side changes, the status is that side's, with both shown. A side within test noise or with the same value counts as unchanged. **[S38]** |
| SSL-PRF-11 | The athlete's My Results shows each test's latest result and date, changes in plain words with the earlier value and date, and the benchmark level where there is one. It shows **no totals of better or worse results** and **no body mass or training load panels** with performance charts. Recorded body measures still appear as the athlete's own results, within SSL-ACC rules and section 13. This replaces "the same" view in SSL-PRF-01 and limits SSL-PRF-02 to staff. |
| SSL-PRF-12 | Only Admin, Coach and S&C Coach shall set, change or clear a baseline. Each athlete has at most **one current baseline per comparable test series**, the same for everyone. Changes are audited and earlier baselines kept. Anyone viewing may compare with an earlier baseline without changing the current one; the screen names it as earlier. |
| SSL-PRF-13 | Publishing results of a round marked as a baseline sets the baseline where the athlete has none. An existing one is replaced only when a user in SSL-PRF-12 confirms. Only those users may mark a round as a baseline. A corrected baseline result stays the baseline with its new value; a voided or restricted one leaves **No baseline set**, with no automatic replacement. **[S39, S40]** |

### 10.2 Time chart
| ID | Requirement |
|---|---|
| SSL-CHT-01 | The date axis is proportional to real time. One chart has one unit and one value axis; limits are labelled and need not start at zero. |
| SSL-CHT-02 | For lower-is-better, the axis is flipped so up means better, and the header says so. |
| SSL-CHT-03 | One point per testing date using the counting rule; selecting shows details. Several same-day results are all available. |
| SSL-CHT-04 | Lines join comparable results only. A method or version break splits the line with a label, and no change is calculated across it. Long gaps are dashed; the gap length is a setting. |
| SSL-CHT-05 | The current baseline, personal best (per comparable series), corrections and not-tested dates are marked. Earlier baselines are available on demand (SSL-PRF-12). Voided points are not drawn. |
| SSL-CHT-06 | Benchmark bands are labelled and step according to the reading stored with each result; each step states why. One set is shown at a time. |
| SSL-CHT-07 | Noise bars appear only when typical error exists, with value and source. |
| SSL-CHT-08 | **For staff only**, body mass and training load may appear in separate date-aligned panels with the Flow 1 load caveats, following access rules; no cause is implied. Athlete charts do not have these panels (SSL-PRF-11). |
| SSL-CHT-09 | Sides show as two labelled lines with different markers and their difference. Other measures show one at a time or as stacked charts. |
| SSL-CHT-10 | 0 results: empty state and next scheduled date. 1: value only. 2: two points and difference. 3 or more: full chart. No forecast or fitted line. |
| SSL-CHT-11 | Every chart has a table view and works by tap on a phone. |
| SSL-CHT-12 | On a phone, a chart first shows the results line, the latest, current baseline and best results, the direction statement (SSL-CHT-02) and any method or version breaks with their reason. Imported points stay distinct. Benchmark bands, noise bars, corrections, not-tested dates and (staff) panels are shown on demand. |
| SSL-CHT-13 | On staff Performance Overview and My Results, each test with a result shall show a small **trend graph**, marking the latest result and current baseline, that opens the test chart. With one result it shows one point. |
| SSL-CHT-14 | History shall open as **graphs**, one per test, with a **Graph / Table** switch. Both Dates and Rounds use the real date axis; Rounds shows the points SSL-PRF-06 selects, labelled by round. A phone shows the chosen test's graph above its dated list. Baselines are marked. All results stays a list, because it includes not-tested and removed records, with **View graph** on each result. All graphs follow SSL-CHT-01 to 04 and 11. |

### 10.3 Quality radar chart (PM-20)
A radar chart puts one **spoke** per quality, such as speed or strength. Seconds, centimetres and counts cannot share a scale, so spokes use **benchmark levels**.

| ID | Requirement |
|---|---|
| SSL-RAD-01 | Staff Performance Overview and My Results shall show a quality radar chart for one athlete. |
| SSL-RAD-02 | One spoke per quality group (4.2), in the fixed order of 4.2. A test counts only under its primary quality. Body size and composition is never plotted. |
| SSL-RAD-03 | A test is plotted when its latest result in the period has a stored reading from a **main band benchmark** (SSL-BMK-08). Its position is the level reached divided by the number of levels, where level 1 is lowest; the centre is not a level. Cut-off and target-range readings are not plotted. **[S41]** |
| SSL-RAD-04 | With several plotted tests in a quality, the spoke is the simple average of their positions, labelled with the number of tests. Selecting it lists each test, result, date, level and benchmark source and version. **[S42]** |
| SSL-RAD-05 | **Missing is never zero.** A quality without a plotted test has no spoke. Under the chart, **Not on this chart** lists each tested quality or test left out, with the reason. |
| SSL-RAD-06 | The radar needs at least 3 spokes. With fewer, or with more than 8 on a phone, show one horizontal bar per available quality on the same scale. **[S43]** |
| SSL-RAD-07 | The athlete's current shape may be compared with **one** other: previous or baseline. A spoke is compared only when both use the same tests, benchmark set version and population row; otherwise it shows no comparison and says why. The two differ by line and marker style, not colour alone. **[S44]** |
| SSL-RAD-08 | The chart states: "Shows benchmark levels reached, not overall ability. The size of the shape has no meaning, and levels from different benchmarks may not be equally hard." It shows no area, total or overall value, and result dates for every spoke. |
| SSL-RAD-09 | It shall not rank, select or compare athletes. No other athlete's or group's shape is drawn. |
| SSL-RAD-10 | A table view shows the same spokes, values, tests and dates. It works by tap on a phone. |
| SSL-RAD-11 | Athletes see only their own chart, from their own published results. Voided and restricted results are never used. |

Illustrative layout, made-up values:
```text
30 m sprint | seconds | LOWER IS BETTER (higher on chart = faster)
 4.50 |----------------------------------------  Level 4 boundary
      |                              ●4.55    ★4.53
 4.60 | ⚑4.62 ───────────────────────┴──────────┘  Level 3
      +--Jan------Mar------May------Jul------Sep------Nov--
vs previous 0.02 s faster = Within test noise (±0.05 s)
vs baseline 0.09 s faster ▲ Better by 0.09 s
```

---

## 11. Session results
| ID | Requirement |
|---|---|
| SSL-SES-01 | Session Results shows **only that session's** tests, conditions, results, readings and rankings: no earlier values, personal best, trends, wider round progress or other rankings. **[S16]** |
| SSL-SES-02 | An athlete may open only sessions they are listed in, sees only their own result values, and the ranking view in 12.4. |
| SSL-SES-03 | Staff access follows Flow 1; drafts follow SSL-PUB-09. An unusual-result check during review may show the earlier value to reviewers. |

---

## 12. Rankings
### 12.1 Scope
| ID | Requirement |
|---|---|
| SSL-RNK-01 | Rankings exist per session, round and roster. Session uses that session's value; round uses the latest published value in the round; roster uses each current member's latest value in the period, with a staff switch to best. |
| SSL-RNK-02 | Never rank body measures, composition, measures without direction or with target ranges, load, attendance, wellness, medical or psychology data. |
| SSL-RNK-03 | A ranking shall change nothing: no selection, availability or membership change. Wording names the test and group, never "best athlete". The Athletes page shows no ranking. |

### 12.2 Per test
| ID | Requirement |
|---|---|
| SSL-RNK-04 | Only published, comparable results recorded in sessions, on measures that have an unusual-result limit (SSL-UNU-09, 10). Imported (SSL-IMP-16) and voided results are excluded; stop-rule endings and missing results are not ranked or placed last. Show "n of m ranked". |
| SSL-RNK-05 | Genders are never mixed. Staff may filter by **age group** (section 3.2), weight class and event; the title states the group, with its ages and age-on date, or "All ages". Athletes lacking a needed detail, or with no age group, are shown to staff as not in the group. |
| SSL-RNK-06 | Equal values at stored precision share a rank and the next is skipped. Staff rankings need at least 5 ranked athletes; rankings shown to athletes need at least 8 (SSL-ATV-03). **[S17]** |
| SSL-RNK-07 | Staff see the top 10 including ties, with the full list on request, values, dates and benchmark level. Benchmarks do not affect order. |
| SSL-RNK-08 | Rankings are calculated from current results with an "as of" time. Past rankings are not stored. Deactivated athletes leave roster rankings and stay in session and round rankings. |
| SSL-RNK-09 | A session ranking that athletes cannot yet see (SSL-ATV-07) is labelled for staff **"Provisional: n waiting"**. |
| SSL-RNK-10 | One ranking covers **one comparable group** of results (same test, with versions and methods that are comparable), and its title names it, such as "30 m sprint, timing gates". Groups are never mixed. Staff choose the group, starting with the one holding most results, and can see who is outside it. An athlete sees the group of their own latest result in that session or roster period. An overall ranking uses one named group for each counted test, the same for everyone ranked. **[S46]** |
| SSL-RNK-11 | Every ranking says whether it uses the **Latest result** or **Best result**. Athlete views use the latest. Staff who view a roster ranking shall have **Preview athlete view**: choosing an athlete shows exactly what that athlete would see, including no ranking and why it is unavailable to them. A preview changes nothing. |

### 12.3 Overall **[S18]**
An overall ranking belongs to **one scored battery version**.
- Among ranked athletes, per counted test: `points = (number beaten + 0.5 × number tied with) ÷ (athletes ranked − 1) × 100`, applying direction.
- **Overall score** = weighted average of test points. Round only the final score, to one decimal; equal shown scores share a rank.

| ID | Requirement |
|---|---|
| SSL-OVR-01 | Available for a round or session using the battery, and for a roster by choosing a battery and period. A session shows it only if it ran all counted tests. |
| SSL-OVR-02 | Only athletes with a comparable result on **every** counted test are ranked and used in the calculation. Others show "Incomplete: x of y" to staff and are never scored zero. Minimum 5. |
| SSL-OVR-03 | For "either of these", all ranked athletes use the same, named alternative. A variant item can count only if all in the group have the same variant. |
| SSL-OVR-04 | Show weights and the label **"Position within this group on these tests"**. Points per test and the overall score are shown to **staff only**. |
| SSL-OVR-05 | The overall score shall not be charted as progress or stored as an athlete attribute. |

**Worked example** (made-up values, equal weights)
| Athlete | Sprint (points) | Broad jump (points) | Pull-ups (points) | Overall | Rank |
|---|---|---|---|---|---|
| A | 4.53 s (37.5) | 230 cm (100) | 9 (75) | 70.8 | 1 |
| C | 4.41 s (100) | 210 cm (25) | 8 (50) | 58.3 | 2 |
| D | 4.47 s (75) | 225 cm (75) | 6 (25) | 58.3 | 2 |
| E | 4.53 s (37.5) | 205 cm (0) | 12 (100) | 45.8 | 4 |
| F | 4.60 s (0) | 215 cm (50) | 5 (0) | 16.7 | 5 |

Known limits: it shows order, not size of difference; scores change when the group changes; it is not a measure of overall ability.

### 12.4 Athlete view and My Rosters
| ID | Requirement |
|---|---|
| SSL-ATV-01 | For sessions they are listed in and rosters they currently belong to, athletes see **names and positions** of top athletes, per test and overall, plus their own position even outside the top. |
| SSL-ATV-02 | Athletes see their own value, benchmark level (with the level scale and source) and position, and in an overall ranking their **position on each counted test** within the ranked group, such as "6th of 9". They never see **any test points or overall score**, including their own, nor others' values, levels, trials or profiles, the full list, or who is missing and why. The server shall not send hidden data. |
| SSL-ATV-03 | Athlete rankings need **at least 8 ranked athletes** and name **only the top 3 places**. If a tie would take the named athletes above 3, that tied group is not named. The athlete's own row is always shown. |
| SSL-ATV-04 | Athletes cannot change filters. They see their own gender group. In a **roster** ranking they are ranked **only within their own age group** (section 3.2) among that roster's members, using the latest value over a staff-set period. Age groups are never combined to reach 8, and an athlete without an age group sees no roster ranking. |
| SSL-ATV-05 | Athletes do not see round rankings. **[S20]** |
| SSL-ATV-06 | Admin can switch athlete rankings off for the organisation or a roster. **Athlete roster rankings start off** and only Admin switches them on for each roster; the switch warns if no age groups exist. Session rankings are on unless the organisation switch is off. |
| SSL-ATV-07 | Athletes see a session ranking only once no listed athlete's result for that test is waiting (not yet entered, draft, submitted or held), or the entry window has closed. An overall session ranking waits for every counted test. Late entries and corrections may still change positions, and every ranking shows "as of". |
| SSL-ATV-08 | Admin and Coach set how far back a roster ranking looks (its period). |
| SSL-ATV-09 | An athlete who is not ranked is told which of **their own** results are missing, naming the counted tests in an overall ranking. Nothing is said about others. |
| SSL-ATV-10 | Where athlete rankings are switched off, the athlete's Rankings tab is hidden and the server refuses the data. |
| SSL-MYR-01 | **My Rosters** lists the athlete's current rosters with name and sport. Each shows About (coaches and Team Manager names), Teammates and Rankings. |
| SSL-MYR-02 | Teammates shows names only. **[S21]** |
| SSL-MYR-03 | Leaving or deletion of a roster ends access at once, including direct links; past session pages remain. All views are read-only and phone first, with states for no roster, too few results and rankings off. |
| SSL-MYT-01 | **My Tests** shows upcoming tests with session, date, order and how-to text. |

---

## 13. Permissions and access
| Action or data | Who |
|---|---|
| Built-in tests on or off; share tests and batteries organisation-wide | Admin |
| Create tests, batteries, draft benchmarks | Admin, Coach, S&C Coach, Biomechanist, Performance Analyst |
| Approve, retire, set main benchmark | Admin |
| Add typical error and smallest worthwhile change | Admin |
| Edit athlete sport profile | Admin, Coach, S&C Coach |
| Set, change or clear a baseline; mark a round as baseline | Admin, Coach, S&C Coach |
| Create and edit age groups | Admin |
| Create rounds | Admin, Coach, S&C Coach, Performance Analyst |
| Plan tests in a session | Whoever may edit it (Flow 1) |
| Record, submit | SSL-REC-01 |
| Publish, correct, void | SSL-PUB-02; Admin approval after the window |
| Approve late entry and correction requests | Admin |
| Export results (CSV) | Admin, Coach, S&C Coach, Performance Analyst |
| Download the pre-filled import template | Admin |
| Import past results, publish or undo a batch | Admin |
| Move a wrongly placed rehabilitation result to a case | **Only** a Medic or Physio on that case's care team (PM-12) |
| Remove and restrict | Whoever may void the result |
| Restore a restricted record | Admin only |
| Set up battery scoring | Whoever may edit the battery |
| Published performance and skill results; staff rankings | All staff (FR-ACC-03) |
| Body mass and height | **[S22]** Recorders, Admin and the athlete, until decided |
| Body mass index | **[S22]** Same; no rating shown |
| Athlete | Own published results; limited rankings (12.4) |

| ID | Requirement |
|---|---|
| SSL-ACC-01 | All rules are enforced on the server for screens, APIs, search, export, counts, notices and links, and data is separated by organisation. |
| SSL-ACC-02 | Private sessions have no tests, rankings or teammate data. |

### 13A. Export results (PM-28)
| ID | Requirement |
|---|---|
| SSL-EXP-01 | Only Admin, Coach, S&C Coach and Performance Analyst may export results, as CSV, enforced on the server. This is stricter than Flow 1 report exports (FR-RPT-06), which are unchanged. |
| SSL-EXP-02 | The one results export is from **All results**, following its filters. Rankings and athlete screens have no export. **[S56]** |
| SSL-EXP-03 | It holds only **current published results**, with imported ones marked. Drafts, submitted, replaced and voided records are excluded. |
| SSL-EXP-04 | It shows **age on the test date, never date of birth**. Body measures appear only for users allowed to see them (section 13). |
| SSL-EXP-05 | It never holds restricted, medical or psychology data. |
| SSL-EXP-06 | Before download, a notice says the file leaves AMS control and cannot be recalled. Each export is audited with who, when, filters and number of records. |

---

## 14. Notifications and audit
| Event | Recipients |
|---|---|
| Tests added or changed in a published session | Athletes and supervisors (one summary per series action) |
| Entry closing soon | Session recorders |
| Results still unpublished: 3 days after the window closes, then weekly | Those who may publish |
| Late-entry request; decision | Admin; requester |
| Results published, corrected or removed | The athlete |
| Benchmark set sent; approved or rejected | Admin; creator |
| Built-in test update | Admin |
| Imported batch published | Athletes in the batch (one notice each) |
| Result withdrawn to another area | Admin, with no content |

| ID | Requirement |
|---|---|
| SSL-AUD-01 | Notices contain no result values. A failed notice does not undo the action. |
| SSL-AUD-02 | Audit actor, active role, time, old, new and reason for tests, batteries, sets, rounds, results, readings, scoring and access settings. Audit is append-only. |

---

## 15. Data and non-functional requirements
| Entity | Key fields |
|---|---|
| Athlete sport profile | athlete, sport, event, weight class, level, training start, from date |
| Test; version | labels, owner, state, built-in source; protocol, method, counting, locks, comparability |
| Measure | version, unit, decimals, range, direction, noise values and sources |
| Battery; item | version, state; order, station, test choices, group rules, counts, weight, measure |
| Benchmark set; row | source, version, dates, purpose, state, main; population, boundaries, level, points |
| Round; pair | purpose, window, lead, baseline; athlete, test, state, excuse reason |
| Session test | session, version, order, added after start and reason |
| Result; values; trials | time performed (date only for imports), session test (empty for imports), state, source, snapshot, not-tested reason, supersedes; counted values; trial, side, stage, valid |
| Reading | result value, set version, row, level, points, time, re-evaluation link |
| Late-entry and correction requests | reason, evidence, decision, decider |
| Import batch; row | file, uploader, declaration, counts, state; original values, outcome, error, created result |
| Area | on every test and result: performance, medical or psychology |
| Ranking settings | roster period, age group, athlete rankings on or off |
| Age group list; group | general or sport, age-on date; name, youngest age, oldest age |

| ID | Requirement |
|---|---|
| SSL-NFR-01 | Recording and athlete views work on phones; all screens on desktop. Every screen has loading, empty, error and permission-denied states. |
| SSL-NFR-02 | Aim for WCAG 2.1 AA; meaning never depends on colour alone. |
| SSL-NFR-03 | Minors' data is encrypted in transit and at rest. Results are never hard-deleted. |
| SSL-NFR-04 | Performance, volume and retention targets are **to be agreed** with development. |

---

## 16. Acceptance tests
| ID | Given / When | Then | Covers |
|---|---|---|---|
| AT-SSL-01 | An athlete and a Coach open the sidebar | Each sees only their permitted pages under Sports Science Library | NAV-01 |
| AT-SSL-02 | A user requests a hidden page by link | Denied | NAV-03 |
| AT-SSL-03 | A built-in test is edited | Not allowed; copy offered, non-comparable | BIT-01, 03 |
| AT-SSL-04 | A custom test lacks a range | Stays Draft | TST-04 |
| AT-SSL-05 | Method changed after first result | New version; not comparable by default | TST-09 |
| AT-SSL-06 | New test created inside the battery builder | Returns with test added | BAT-03 |
| AT-SSL-07 | Body mass marked as counted in scoring | Rejected | BAT-09 |
| AT-SSL-08 | Weights changed after use | New battery version; earlier round unchanged | BAT-07 |
| AT-SSL-09 | Benchmark import has overlapping ages | Rejected with row and reason | BMK-04 |
| AT-SSL-10 | New benchmark version approved | Old readings unchanged | BMK-09 |
| AT-SSL-11 | Weight class missing | "No benchmark: weight class missing"; publish works | ASP-03, BMK-08 |
| AT-SSL-12 | Test added to a Psychology session by API | Rejected | SCH-01 |
| AT-SSL-13 | Test added after start without a reason, then with one | Rejected, then saved and labelled | SCH-06 |
| AT-SSL-14 | A session with results is deleted | Blocked | SCH-08 |
| AT-SSL-15 | One of 24 rows is flagged | 23 can be submitted and published | REC-15, PUB-03 |
| AT-SSL-16 | Window closes with a flagged row | Not entered; raw value kept; late entry possible | REC-13, 14 |
| AT-SSL-17 | Entry after 7 days without approval, by API | Rejected | REC-12 |
| AT-SSL-18 | Upload has an unknown athlete ID | Flagged; no athlete created | REC-11 |
| AT-SSL-19 | Athlete requests an unpublished result | Not returned | PUB-09 |
| AT-SSL-20 | A published result is voided | Gone from trends, counts and rankings; history kept | PUB-06 |
| AT-SSL-21 | Results six months and one month apart | Spacing is proportional | CHT-01 |
| AT-SSL-22 | Faster sprint result | Plotted higher; header explains | CHT-02 |
| AT-SSL-23 | Stopwatch changes to gates | Line breaks; no change across | CHT-04 |
| AT-SSL-24 | No typical error set; a lower-is-better result is lower than before | Plain words with "We can't yet tell if this is a real change."; counted as Better direction, not confirmed; no good or bad colour; never "Better by" | PRF-04 |
| AT-SSL-25 | Session Results for an athlete with history | No earlier data | SES-01 |
| AT-SSL-26 | Athlete opens a session they are not in | Denied | SES-02 |
| AT-SSL-27 | Two tie for first | Both 1; next 3 | RNK-06 |
| AT-SSL-28 | Four ranked athletes | "Too few results to rank" | RNK-06 |
| AT-SSL-29 | Request ranks body mass or mixes genders | Rejected | RNK-02, 05 |
| AT-SSL-30 | Worked example in 12.3 | 70.8, 58.3, 58.3, 45.8, 16.7; ranks 1, 2, 2, 4, 5 | 12.3 |
| AT-SSL-31 | One counted test is missing | Incomplete; not zero; excluded from calculation | OVR-02 |
| AT-SSL-32 | Athlete views 8 ranked with no ties | 3 names plus own row | ATV-03 |
| AT-SSL-33 | Athlete requests another athlete's value by API | Not returned | ATV-02 |
| AT-SSL-34 | Athlete removed from roster opens old link | Denied | MYR-03 |
| AT-SSL-35 | Teammates response inspected | Names only | MYR-02 |
| AT-SSL-36 | Athlete rankings switched off | Rankings hidden and refused; About and Teammates remain | ATV-06 |
| AT-SSL-37 | A medical or psychology test is searched, exported or requested through a library page or API | Not returned | SEP-02 |
| AT-SSL-38 | A battery mixes performance and medical tests | Rejected | SEP-03 |
| AT-SSL-39 | A library test is added to a Rehab session, by screen or API | Not offered; rejected | RHB-02 |
| AT-SSL-40 | A Physio assigned to supervise an assessment session records results | Saved with no extra confirmation | REC-01, PM-14 |
| AT-SSL-41 | A rehabilitation result is recorded in the injury case | Absent from Performance tab, counts and rankings; a non-care-team user cannot read it | RHB-01, SEP-04 |
| AT-SSL-42 | A Medic or Physio on the athlete's case moves a library result to that case | Leaves all library views and rankings; value not readable by others; Admin told without content | RHB-06 |
| AT-SSL-43 | Past result file has an unknown athlete ID | Row blocked; no athlete created | IMP-05 |
| AT-SSL-44 | A row matches an existing result | Flagged; existing result unchanged | IMP-08 |
| AT-SSL-45 | A row has a counted value only | Imported; "Individual trials not available" | IMP-11 |
| AT-SSL-46 | Old result lacks weight class and profile history for that date | Today's weight class not used; "No benchmark" where needed | IMP-12, 13 |
| AT-SSL-47 | Batch not yet published | Athlete and other staff see nothing | IMP-14 |
| AT-SSL-48 | Imported value is faster than all session results | On profile marked Imported; not in any ranking | IMP-15, 16 |
| AT-SSL-49 | Admin undoes a batch | All its results voided; history kept | IMP-18 |
| AT-SSL-50 | The same publish is retried | No duplicates | IMP-20 |
| AT-SSL-51 | A Coach tries to import, by screen or API | Denied | IMP-01 |
| AT-SSL-52 | Admin, the recorder, or a Medic or Physio not on the case tries the move, by screen or API | Denied | RHB-06 |
| AT-SSL-53 | The athlete has no injury case | Move unavailable, with the reason | RHB-08 |
| AT-SSL-54 | A publisher uses Remove and restrict on a published result | Value and all details unavailable to every user, including Admin and athlete, by screen, API and export | RHB-09, 10 |
| AT-SSL-55 | The restricted result had a better value than others | Gone from trends, personal best and every ranking | RHB-10 |
| AT-SSL-56 | Session and round are opened afterwards, and re-entry is tried | Only "Removed"; re-entry rejected; no entry on the profile | RHB-11 |
| AT-SSL-57 | Someone downloads the upload file that held the value | Refused; other athletes' results unchanged | RHB-12 |
| AT-SSL-58 | No injury case exists, then one is created | Restriction holds; the case team then sees test and date only and can move it | RHB-14 |
| AT-SSL-59 | A non-Admin tries to restore; then Admin restores | Denied; then restored with reason and confirmation, and audited | RHB-15 |
| AT-SSL-60 | Admin opens the restriction notice and audit | Who and when only; no athlete, test or value | RHB-13 |
| AT-SSL-61 | A limit is set and an entered value differs by more, by screen or upload | Exact warning; no earlier value, difference or limit in the screen or response | UNU-04, 05 |
| AT-SSL-62 | The recorder keeps the value; it is then submitted and published | Saved and submitted; publisher must confirm; both actions recorded | UNU-06, 07 |
| AT-SSL-63 | A measure has no limit and has at least five published results | On profiles and session results; no ranking; staff see the reason; refused as an overall counted test | UNU-09, 12 |
| AT-SSL-64 | A first limit is set over published results, one of which differs by more | That result leaves rankings until confirmed or corrected; profile unchanged | UNU-10 |
| AT-SSL-65 | The earlier results are only voided or restricted, or there are none | No warning; nothing about them is revealed | UNU-04, 08 |
| AT-SSL-66 | A non-Admin sets a limit; Admin sets one on a built-in test | Rejected; saved and audited with no new test or version | UNU-02 |
| AT-SSL-67 | A phone user enters a two-sided test with several trials | One athlete and trial at a time with side named; entered trials visible; availability notice visible | REC-16, 17 |
| AT-SSL-68 | The absent action is used where one absent athlete already has a value, then cancelled once and confirmed once | Cancel changes nothing; confirm marks only absent athletes without a value; attendance unchanged | REC-18 |
| AT-SSL-69 | 1 minute 25.4 seconds is entered | Stored as 85.4 seconds | REC-19 |
| AT-SSL-70 | A save fails; the page is reopened; another user signs in; the window closes before retry | Value kept for its author only; hidden from the other user; retry rejected with the reason; sign-out clears it | REC-20 |
| AT-SSL-71 | Users who may and may not publish open result entry | Only the first has Submit and review; nothing is published until confirmed | REC-21 |
| AT-SSL-72 | Previous is selected and the previous result is older than the period | Compared, with its value and date | PRF-07, 08 |
| AT-SSL-73 | Baseline is selected and none exists | "No baseline set"; no other comparison substituted | PRF-08 |
| AT-SSL-74 | A test has a result in the period and is missing from its last round | One status, plus listed under Missing; status counts add up to the tests with results | PRF-02, 09 |
| AT-SSL-75 | Left side improves and right side gets worse | Mixed, with both sides | PRF-10 |
| AT-SSL-76 | A test with two measures has no main measure | Cannot be made Ready | TST-11 |
| AT-SSL-77 | An athlete with declines and body mass records opens My Results and a chart, by screen or API | No better or worse totals; no body mass or load panel or panel data; own body measure results still available | PRF-11, CHT-08 |
| AT-SSL-78 | A chart with a method break is opened on a phone | Line, latest, baseline, best, direction and labelled break shown; other layers only on demand | CHT-12 |
| AT-SSL-79 | A Performance Analyst tries to set a baseline or mark a baseline round; a Coach changes one | First rejected; second becomes current for every viewer, with the earlier one kept | PRF-12, 13 |
| AT-SSL-80 | A baseline round is published for athletes with and without a baseline | Set only where none; the others wait for confirmation | PRF-13 |
| AT-SSL-81 | The current baseline result is corrected, then voided | New value stays baseline; then No baseline set with no automatic replacement | PRF-13 |
| AT-SSL-82 | Overview, My Results and History open for a test with several results, including a method change | Trend and history graphs shown with the break; table available | CHT-13, 14 |
| AT-SSL-83 | Speed has two tests at level 3 of 5 and 2 of 4 | Spoke at 55%, labelled 2 tests; both listed | RAD-03, 04 |
| AT-SSL-84 | One quality has results but no benchmark | No spoke and no zero; listed with the reason | RAD-05 |
| AT-SSL-85 | 2 plottable qualities; then 10 on a phone | Bars in both cases, not a radar | RAD-06 |
| AT-SSL-86 | The athlete's benchmark age group changed between baseline and latest | Latest shown; that spoke has no comparison, with the reason | RAD-07 |
| AT-SSL-87 | A user looks for a total, or tries to overlay another athlete, by screen or API | Neither exists | RAD-08, 09 |
| AT-SSL-88 | An athlete requests another athlete's radar data | Denied | RAD-11 |
| AT-SSL-89 | Staff and an athlete view a ranking of 7; then two athletes tie for third among 9 | Staff see 7, athlete sees too few; then only the first two places are named, plus own row | RNK-06, ATV-03 |
| AT-SSL-90 | One result is still held while the window is open; then the window closes | Athlete sees no session ranking, by screen or API, and staff see Provisional; then the athlete sees it | ATV-07, RNK-09 |
| AT-SSL-91 | A roster holds stopwatch and timing gate results | Never mixed; title names the group; athlete sees the group of their latest result | RNK-10 |
| AT-SSL-92 | An athlete record without date of birth is tested and ranked by age group | Testing and publishing work; left out of the group and named to staff | ASP-04, RNK-05, AGE-06 |
| AT-SSL-93 | Date of birth is corrected | Age recalculated for each test date, change audited, re-evaluation offered, stored readings unchanged until then | ASP-04, PUB-08 |
| AT-SSL-94 | Admin saves overlapping groups, then groups with a gap; a non-Admin tries to edit | Overlap rejected; gap saved with a warning and athletes in it show No age group; non-Admin denied | AGE-01, 04 |
| AT-SSL-95 | Groups Under 17 (14-16) and Under 19 (17-18), age-on 31 December; an athlete aged 16 on the test date turns 17 later that year | Under 19 | AGE-02, 05 |
| AT-SSL-96 | A sport has its own list; an athlete plays it and another sport | Own list for that sport, general list for the other; the sport list replaces, not adds | AGE-03, 07 |
| AT-SSL-97 | Age groups are changed after results are published | Count of athletes changing shown; later rankings use new groups; benchmark readings and radar unchanged | AGE-08, 09 |
| AT-SSL-98 | No age groups exist | Rankings show All ages; testing and benchmarks work | AGE-01, RNK-05 |
| AT-SSL-99 | A new roster; then Admin switches rankings on; a non-Admin tries to | Athletes see no roster ranking until switched on; non-Admin denied | ATV-06 |
| AT-SSL-100 | A switched-on roster has 9 athletes in one age group, 5 in another and 1 without a group | First group ranked within itself; others see no ranking; no groups combined | ATV-04 |
| AT-SSL-101 | An athlete requests an overall ranking, by screen or API | Overall and per-test positions only; no points or overall score in the response | ATV-02, OVR-04 |
| AT-SSL-102 | Staff view Best, then preview as an athlete | Labelled Best; preview shows Latest and exactly the athlete's response; nothing changes | RNK-11 |
| AT-SSL-103 | A centre creates and approves a main band benchmark for a built-in test | No copy of the test; later results get readings and can appear on the radar; earlier stored readings unchanged | BIT-07, BMK-08 |
| AT-SSL-104 | Admin adds typical error to a built-in test; a non-Admin tries; Admin omits the source | Labels update for past and new changes with no new version; others rejected; results and readings unchanged | TST-07 |
| AT-SSL-105 | A second main set overlapping the same measure and population is approved, with another purpose | Blocked, naming the conflict; can be approved as a reference | BMK-07 |
| AT-SSL-106 | Staff view a reference; an athlete requests it | Staff see it labelled not saved and stored data unchanged; athlete gets nothing | BMK-08 |
| AT-SSL-107 | An athlete has a birthday between round start and session | Round shows the expected variant; session applies age on its date and flags the change | BAT-10 |
| AT-SSL-108 | A roster gains a member after round creation; a Coach who is not creator or lead edits it | Flagged, not added; edit denied | RND-05, 06 |
| AT-SSL-109 | A test with published results is removed from an open round without, then with, a reason | First rejected; then no longer expected, results remain | RND-07 |
| AT-SSL-110 | A new centre's Admin opens Overview | Checklist shows each missing item and its effect; testing still works | NAV-04 |
| AT-SSL-111 | A one-measure test is made with the short form, missing a range | Cannot be Ready until given | TST-12, 04 |
| AT-SSL-112 | Another coach searches for an unshared Ready test, by screen or API, and opens a session holding it | Not offered for new use; session works as normal | TST-13 |
| AT-SSL-113 | Admin downloads a pre-filled template; a non-Admin tries; a row's ID is changed to another athlete's | Download audited with warning; others denied; preview warns of the name or birth date mismatch | IMP-21 |
| AT-SSL-114 | A row has a correct name but no athlete ID | Blocked; not matched by name | IMP-05, 21 |
| AT-SSL-115 | A publisher corrects after the window; Admin rejects, then approves a new request | Published value unchanged until approval; proposed value hidden from others; reason on rejection | PUB-07, 10 |
| AT-SSL-116 | Admin corrects directly; a publisher voids a result with a request waiting | Admin's applies at once with reason; void is immediate and the request closes | PUB-11, 12 |
| AT-SSL-117 | A Physio tries to export by screen or API; a Coach exports | Denied; file holds only current published results with age, no date of birth, no restricted data, body measures only if allowed | EXP-01, 03 to 05 |
| AT-SSL-118 | An export is confirmed; rankings and athlete screens are inspected | Notice shown and audit has filters and count; no other results export exists | EXP-02, 06 |
| AT-SSL-119 | Submitted rows remain after the window closes; they are then published | Reminder on day 3 and weekly to publishers only, without values; stops once none remain | PUB-13 |
| AT-SSL-120 | A non-Admin opens Settings; two roles open Overview | Settings hidden and refused; Overview shows only permitted items | NAV-05, 06 |
| AT-SSL-121 | Admin opens a new benchmark version for approval | Changes from the previous version shown | BMK-12 |
| AT-SSL-122 | A Physio with no case views a result of an athlete who has another team's case, and of one with no case | Same disabled button and message for both | RHB-08 |
| AT-SSL-123 | An athlete is missing one counted test; rankings are then switched off | Told only their own missing test; then tab hidden and data refused | ATV-09, 10 |

**Further tests to write before build:** sport profile history; calculations; stop rules and caps; concurrent saves; round progress and series; Added in error; Not Conducted with results; notifications and audit; organisation isolation.

---

## 17. Defaults awaiting confirmation
| ID | Default |
|---|---|
| S1 | Sidebar items, order and role visibility |
| S2 | Athlete sidebar: My Tests and My Results under the module; My Rosters separate |
| S3 | Profile, session and roster screens stay in place and link to the module |
| S4 | Sport profile editors: Admin, Coach, S&C Coach |
| S5 | Quality groups |
| S6 | Admin turns built-in tests on or off |
| S7 | Who creates and shares tests |
| S8 | Fixed calculation list |
| S9 | Admin approves benchmarks |
| S10 | Recording roles |
| S11 | Testing may run before availability exists, with a notice |
| S12 | Recorder may publish |
| S13 | Late corrections need Admin approval |
| S14 | Change-versus-noise rule: **placeholder for a sports scientist** |
| S15 | Athlete visibility of staff names and correction reasons: undecided; hidden until decided |
| S16 | Meaning of "session shows only its data" |
| S17 | Minimum 5; ties; genders separate |
| S18 | Overall scoring method: group-position points, equal weights, complete athletes only |
| ~~S19~~ | **Replaced by PM-22:** top 3 names, at least 8 ranked |
| S20 | No round rankings for athletes |
| S21 | Teammate names shown, names only |
| S22 | Body measure visibility: restrictive until decided |
| ~~S23~~ | **Removed by PM-14:** no Physio or Medic confirmation |
| ~~S24~~ | **Resolved by PM-12:** only the Medic or Physio of the case |
| S25 | Only Admin imports past results |
| S26 | Imported results are not ranked |
| ~~S27~~ | **Replaced by PM-13:** Remove and restrict |
| S28 | Whoever may void a result may remove and restrict it, with or without an injury case |
| S29 | No product user can view a restricted record |
| S30 | The case team sees that a restricted result is waiting (test and date, no value) |
| S31 | Only Admin restores a mistaken restriction, without viewing it first |
| S32 | Only Admin sets unusual-result limits, as an organisation setting |
| S33 | Compare with the latest earlier published comparable result, including imported ones |
| S34 | When a first limit is set, flagged past results leave rankings until confirmed or corrected |
| S35 | Later limit changes do not re-flag published results |
| S36 | Equal values show Same value; target-range measures are counted as No direction |
| S37 | Excused pairs are not Missing |
| S38 | When only one side changes, the test takes that side's status |
| ~~S39~~ | **Confirmed by PM-20:** baseline rounds fill only missing baselines |
| ~~S40~~ | **Confirmed by PM-20:** corrected, voided and restricted baselines |
| ~~S41~~ | **Confirmed by PM-21:** radar spokes use main band benchmark levels |
| ~~S42~~ | **Confirmed by PM-21:** several tests in one quality are averaged equally |
| S43 | Bars replace the radar below 3 spokes, or above 8 on a phone |
| S44 | Radar comparison needs the same tests, benchmark version and population row |
| S45 | Date of birth is required for athletes; staff see it with age, athletes see their own |
| S46 | Staff ranking starts with the comparable group holding most results |
| S47 | Gaps between age groups are allowed, with a warning |
| S48 | Roster rankings use the sport's list; session and round rankings use the general list unless filtered to a sport |
| S49 | Roster rankings use current-year groups |
| S50 | Age group changes apply to rankings calculated afterwards |
| ~~S51~~ | **Confirmed by PM-27:** normal-variation values apply to comparable versions only |
| ~~S52~~ | **Confirmed by PM-27:** expected versions on round start date; recorder chooses if details are missing |
| ~~S53~~ | **Confirmed by PM-27:** closed rounds are not reopened |
| ~~S54~~ | **Confirmed by PM-29:** only the requester and Admin see a proposed correction; one waiting request per result |
| ~~S55~~ | **Confirmed by PM-29:** import preview warns when name or birth date differs from the athlete ID |
| ~~S56~~ | **Confirmed by PM-29:** no export from rankings or athlete screens |

---

## 18. Dependencies, changes to Flow 1 and risks
**Needs first:** Flow 1 sessions and rosters; athlete sport profile; athlete portal.
**Flow 1 changes.** Only the Rehab session type is made (Flow 1 v1.4, PM-14). Those below are **not yet made**:
| Flow 1 item | Change |
|---|---|
| Section 3.2 | Allow adding a test after start, with reason |
| FR-ATH-03 | Allow the limited ranking and teammate names (12.4); all else stays blocked |
| Section 12.1 | Add My Rosters and the module's athlete pages |
| Section 12B | Performance tab points to this document |
| FR-ACC-03 | Body-measure exception, if S22 stays. State that rehabilitation and return-to-play **test results** are not "performance results" visible to all staff |
| FR-ACC-02 (c) | Add rehabilitation and return-to-play test results to restricted medical content |
| FR-PVT-02 and FR-ATT-14 | State that Rehab sessions carry no tests, and that their notes must hold no test results or medical detail |

| Risk | Action |
|---|---|
| Minors see each other's names and positions | **Legal and safeguarding review before use with minors** |
| Rankings may discourage athletes or be used for selection | Fixed wording, switch off, no automatic action |
| Built-in tests are for school children and general adults, with gaps filled by our defaults; no sports scientist has reviewed them | Review recommended before launch |
| Reuse of Fit India material not confirmed | Legal check before release |
| Overall score read as ability | Fixed label; never charted as progress |
| No availability check before Flow 2 | Visible notice; centre accepts the risk |
| Few useful tests for high-performance sport | Verify athlete field tests next, by centre priority |
| Consent for minors' test data | Legal review (no Guardian role) |
| Wrong but possible values pass where no range exists | Unusual-result check (8A) reduces this but misses first results and small errors; add ranges after sports science input |
| **No rankings at launch:** built-in tests ship with no unusual-result limits | Plan who advises the values and have Admin set them before promising rankings |
| **No radar until benchmarks exist:** built-in tests ship without them | Each centre sets up and approves its own (SSL-BIT-07); the set-up checklist shows the gap |
| Export files and pre-filled templates put minors' data outside AMS | Limited roles, audit, notices; legal review; centre rules on storing and deleting files |
| Athletes may have a legal right to a copy of their data, which this export does not provide | Legal review |
| Centres enter benchmarks or typical error without sound evidence, and athletes may read levels and "Better by" as established | Required source shown with the value; sports science advice; AMS does not verify |
| Built-in test instructions, safety notes and decimals are not written | Blocks release until written and reviewed (SSL-BIT-08) |
| Age groups may not match a sport federation's rules or cut-off dates, which have not been checked; staff may read them as competition eligibility | Centre confirms its groups and dates; label that they do not decide eligibility |
| Fewer athlete rankings: roster groups under 8 per gender and age group show none, and one missing result delays a session ranking until the window closes | Tell centres small or mixed-age rosters will often show none; review how often |
| Session rankings can still place different ages together | Safeguarding review before use with children |
| Radar read as an overall ability profile; averaging mixes benchmarks of different difficulty and number of levels, which assumes equal steps | Fixed wording, test list, no totals; sports science review of S41 and S42 before release |
| Built-in tests have no typical error, so their changes stay unconfirmed; people may still read "Better direction" as progress | Fixed caveat wording; sports science advice on typical error and wording; check understanding with coaches and athletes |
| Limits set too tight or too loose | Too many warnings get ignored, or errors pass; review how often kept values are later corrected |
| Unsaved values left on a shared or lost phone | Shown only to their author and cleared on sign-out; a signed-in or unprotected phone still exposes them. Privacy and security review; test the leave warning, which some phones do not show |
| Medical tests are deprioritised (PM-12) and psychology test requirements are not written | Rehabilitation, medical and psychology testing has **no home in the product**; tell centres, and do not use the library as a substitute |
| No injury case available when a rehabilitation result is entered by mistake | Remove and restrict protects it; it waits until a case exists |
| Remove and restrict used to hide a poor performance result | Only those who may void; audited; Admin told who used it; review use |
| A mistaken restriction cannot be checked before restoring | Restorer confirms from outside knowledge; review S29 and S31 |
| Rehabilitation results entered in the library by mistake, including through an assessment session or round | Rehab sessions block tests; reminder when adding tests; move; Remove and restrict; train staff |
| Inaccurate or restricted data enters through import | Declaration, mapping, preview, no ranking, batch undo; check a sample before publishing |

## 19. Naming note
The older roadmap lists "Assessments and Benchmarking", "Sports Science" and "Training Library" as separate items. In this document, **Sports Science Library** covers testing and benchmarking. Training or drill content, strength and conditioning planning, biomechanics and performance analysis tools are not specified here.

## Sources
See `../sources_register.md`. PM-05, PM-07 to PM-29; INT-03 (Flow 1); EXT-24, EXT-25 (built-in tests); EXT-10 to EXT-15 (model background); EXT-16 to EXT-23 (similar products); V6 (quality list); EXT-28 to EXT-31 (separation of medical and psychology data). Files in this folder: `assessment_foundation.md`, `assessment_flows.md`, `assessment_default_library.md`, `assessment_competitor_review.md`, `review_test_assessment_flow.md`.
