# Standalone AMS — How Similar Products Handle Tests, Assessments and Benchmarks (v0.1, 2026-11-29)

> Part of the **Sports Science Library**. Build requirements: `FRS_sports_science_library.md` (it wins where this file differs).

Public web pages only. **No demo, trial or login.** "Not found" means not found in what was read; it does not mean the product lacks it. Vendor pages describe claims, not verified behaviour.

## 1. How much was seen
| Product | What was read | Confidence |
|---|---|---|
| AthleteMonitoring | 7 help articles and the testing page [EXT-16, EXT-17] | Best: setup fields visible |
| Kitman Labs | 3 vendor pages [EXT-18] | Features named; setup not shown |
| Teamworks AMS (Smartabase) | Search summaries only; help pages did not load [EXT-19] | Low |
| VALD (device maker with its own software) | 1 public article [EXT-20]; help centre blocked (403); groups from a search summary | Partial |
| ATIUM AssessPro | Product site [EXT-21]; the main ATIUM features page returned no content | Marketing level |
| Output Sports (sensor and software) | Home page [EXT-22] | Marketing level |
| TeamBuildr | 2 feature pages [EXT-23] | Marketing level |

Nothing useful found for EDGE10 or Kinduct beyond general descriptions. XPS, CoachMePlus, Hawkin and BridgeAthletic setup was not found. These products also differ in kind: full athlete management, strength software, and device or school testing.

## 2. How tests are organised
| Product | Grouping seen | Sport-wise? | Sensitive data |
|---|---|---|---|
| AthleteMonitoring | Test library; one **Component** per test (groups reports); **batteries** | No sport field listed on a test. Batteries and reports can be hidden per team | **Medical** switch moves a battery into the Health section; tests can be restricted to medical-access user types (account owners, administrators, medical, manager); a separate lock limits a test to administrators |
| Kitman Labs | Separate **Performance** and **Medicine** products in one environment. Medicine covers screenings, concussion tests, clinical evaluations | Positional benchmarks named | A status report for non-medical staff shows readiness and restrictions without sensitive health detail. Permission rules not shown. No separate psychology handling found |
| Teamworks AMS | Data is built as **forms** with an optional category | Not found | Role-based restriction policies on form sections and fields. A mental health screening tool (SMHAT-1) ships as forms, a clinician dashboard and an alert |
| VALD | Tests follow its devices. Groups (position, age, sport) segment reports | Through groups and sport-specific reports | Not found |
| ATIUM AssessPro | 8 physical tests grouped by quality; described as sport-agnostic | Reverse direction: suggests sports from results | Coach, medical, admin and parent views described; no permission model |
| Output Sports | 12 categories by measurement type (power, mobility, balance, strength, endurance, wellness and others) | Not found as a classification | Not found |
| TeamBuildr | Coach-built evaluations (strength, conditioning, movement screen) | Not found | Not found |

### What this says about your question
- **By type:** products group by physical quality or measurement type for reporting. The medical separation is an **access control or a separate product area**, not just another category.
- **By sport:** no sport-based test tree was found. Sport shows up in batteries, groups, benchmarks and reports.
- **Psychology:** little evidence. Only the Teamworks screening module and a self-reported wellbeing item (Output) were seen. This is a gap in the research, not proof of a gap in the market.

## 3. How benchmarking works
| Approach | Seen in | Detail |
|---|---|---|
| **Customer-entered standard zones** | AthleteMonitoring | 3 to 10 zones depending on standard type; each with name, award, points and colour. Can copy to all age groups; apply to a test in all batteries or only selected ones; Excel export and import. Gender, sport and position dimensions not stated |
| **Vendor population norms** | VALD | Percentiles by age, sex and test type, built from its own test data with cleaning; method named as LMS. The article says sets under about 100 samples are often unstable |
| | Output | Percentiles with level labels from its normative data; population not stated |
| | ATIUM | Claims age and gender norms, including Indian norms (a search summary); source not stated |
| **Cohort comparison** | Kitman | National, biological, chronological and positional benchmarks across clubs; filters include age group, testing window and maturity. Maturity method not shown |
| **Coach goals** | TeamBuildr | For individuals or groups; athletes see current value against goal |
| **Own history** | Output, AthleteMonitoring | Personal best; change from earlier results |
| **Smallest worthwhile change** | AthleteMonitoring | One value or formula per test, colouring change; the page suggests SD x 0.1 to SD x 2 |
| **Combined grade** | AthleteMonitoring | Best standard score in each component x weight, summed, looked up in a grade table; optional improvement points (article last modified January 2022) |
| **Pass, fail, or traffic-light on a form field** | Teamworks | Standards are conditional formatting on field values |

Other setup details: AthleteMonitoring tests have a unit, data type (decimal, min:sec, feet and inches), decimals, "higher is better" yes or no, and an optional formula using age, gender and other tests. Kitman uses a CSV template for benchmark test results. Kitman, ATIUM and Output promote benchmarking, but the pages read do not say how their comparison groups are built or validated, apart from what is in the table.

## 4. What it means for our design
### 4.1 Supported by what we saw
- Library, then battery, then team or session.
- Named zones with optional points, any number of levels.
- Standards entered by the customer, not only vendor norms.
- Calculated measures.
- Access restriction that can be set below the category level.

### 4.2 Changes to the foundation
| # | Change | Why |
|---|---|---|
| C1 | Benchmark sets gain a **purpose or scheme** (for example development, induction, retention) | AthleteMonitoring allows battery-specific standards. Shooting publishes different minimum scores for Khelo India and NCOE [EXT-12]. One "primary" set per population is not enough: it is one per population **and purpose** |
| C2 | **Spreadsheet template and import for benchmark tables** in release 1 | Rowing-style tables are large; typing them is slow and error-prone. Import must reject gaps, overlaps and unclear boundaries |
| C3 | Replace the single data-class list with **separate labels** (section 5) | One list mixed type, access and release |

### 4.3 Where we could be stronger
Not found in the pages read, so confirm by demo before using in sales: named source, version and effective date on every benchmark; the original reading kept when benchmarks change; weight class and scheme as benchmark dimensions; test method controlling which results may be compared.

### 4.4 Do not copy yet
- Combined grades: they support selection decisions (AF-7).
- Vendor-style percentiles: they need large, clean, comparable data we do not have.
- Sport suggestions from test results: no method or validation was shown.

## 5. Proposed classification [PROPOSED]
Label each test on separate lines. Do **not** build one Sport > Type > Test tree.

| Label | Answers | Values | Controls |
|---|---|---|---|
| **1. Domain** (fixed, one per test) | What kind of assessment? | See 5.1 | Owning roles, default access, module |
| **2. Quality** (managed list) | What does it measure? | Speed, strength, power, aerobic endurance, anaerobic endurance, agility, flexibility, balance, coordination, skill, others by domain | Profile and report grouping |
| **3. Sport relevance** (optional, many) | Where is it used? | General, or sport and event | Search and suggestions only; never access |
| **4. Result form** | What gets entered? | Measured values; rated score; questionnaire; lab report; device or file | Entry screen |
| **5. Access** | Who sees results? | From domain; may be tightened per test, never loosened | Permissions |

A test shared by sports exists once (pull-ups appear in both the Boxing and Rowing documents). Sport differences sit in **batteries** and **benchmark sets**. Sharing a test does not make results comparable unless the method matches.

### 5.1 Domains
| Domain | Examples | Likely lead | Access starting point | Release |
|---|---|---|---|---|
| Physical performance | Sprint, jump, strength, endurance | Coach, S&C Coach | All staff see published results (FR-ACC-03) | 1 |
| Sport skill and technique | Technique rating, skill score | Coach | Same | 1 |
| Body measures | Height, mass, girths, composition | To decide | **Decision needed**, especially minors | 1 basic |
| Physiological and lab | VO2max, lactate, blood, urine | To decide | Blood and urine as medical data; field measures to decide | Later |
| Biomechanics | Force plate, video analysis | Biomechanist | To decide | Later |
| Medical screening | Pre-participation, concussion, movement screen led by medical staff | Medic, Physio | Medic and care team for clinical content (FR-ACC-02c) | Medical module |
| Psychological | Screening questionnaires, psychology tests | Psychologist | Psychologists only (FR-ACC-02a, FR-ACC-04) | Psychology module |
| Nutrition | Intake, hydration | Nutritionist | To decide | Nutrition module |

Leads and releases are proposals. Domain follows the purpose and the data, not the test's name: a movement screen may be physical or medical, and a reaction test may be performance or psychology. Choose once, when the test is created.

### 5.2 One system or separate ones?
Recommended: **share** the basic test, version and result structure; keep **separate** access rules and workflows. Restricted domains must be enforced on the server, including search, reports, counts and notifications. Multi-question screening with its own scoring and follow-up alerts is a different shape from a measured test; design it with the medical and psychology modules and the forms decision. If shared storage cannot meet the privacy rules, separate it.

## 6. Open items
| # | Item |
|---|---|
| AC-1 | **RESOLVED (PM-07, 2026-11-29):** five labels accepted. Quality list widened in `assessment_default_library.md` section 1 |
| AC-2 | Who may see body measures and composition, especially for minors? |
| AC-3 | **RESOLVED (PM-07):** medical and psychological screening stay separate, in their own modules |
| AC-4 | Demo AthleteMonitoring and Teamworks. Ask each to: set up a Rowing-style points table; show weight class and scheme standards; change a standard and show old results; show who can see a restricted test |
| AC-5 | PM's 2022 ATIUM experience (PM-06): how were tests grouped and benchmarks loaded? Recall only, not current product facts |

## 7. Medical and psychological testing: separate or not? (added 2026-11-29)
Public pages only, no demos. Separating **data access** and separating **products or menus** are different questions.

| Source | Where medical sits | Who is kept out | Psychology | Rehab testing |
|---|---|---|---|---|
| AthleteMonitoring [EXT-16, EXT-28] | One product with a **medical module and Health section**. A Medical switch moves a test battery into Health; single tests can also be restricted | Coach and "No Medical" user types cannot access health data. Medical and Physio types reach only the medical module; the 2024 article says they cannot access assessment data. Restricted tests are open to account owner, administrator, medical and manager types | No psychologist user type or psychology data category in the pages read | Not stated |
| Kitman Labs [EXT-18, EXT-29] | **Performance Medicine is a separate selectable solution** on the same platform and athlete profile as performance | Role-based access, note permissions, audit. Coaches see availability and status "based on permissions"; clinical notes can stay private | Not addressed in pages read | Rehab progress and return-to-play workflows sit in the medicine solution. Whether coaches see rehab test values is not stated |
| Teamworks [EXT-19, EXT-30] | AMS and EMR presented together; medical screening and concussion listed under EMR | Role-based permissions. Search summaries mention restriction policies on form sections and fields; those summaries describe **editing** control, so view hiding is not confirmed | A mental health screening tool (SMHAT-1) as forms, clinician dashboard and alert (search summary) | Not stated on the EMR page |
| Published framework, US college sport [EXT-31] | Not a product. Proposes clinical mental health and non-clinical mental performance "lanes" in an athlete management platform | Coaches have no access to clinical mental health data; role-based outputs, audit, emergency override only for imminent safety concerns | Screening results go to licensed clinicians. Cites an NCAA principle that screening data should not affect selection, playing time or standing | Not covered |

The framework is a **proposal in a perspective article, not a validated study**. It does not say whether the two lanes are stored in one system or two. The two AthleteMonitoring role articles date from 2022 and 2024 and differ on some roles, so current behaviour may differ.

### Findings
1. **Restricted access appears in every source.** None showed medical or clinical psychology data as open to everyone.
2. **Separate home, often shared platform.** AthleteMonitoring uses a medical area in one product; Kitman a separate solution on one platform; Teamworks presents AMS and EMR together. No source showed medical or psychology as ordinary categories in one open test library.
3. **Shared test tools can still be restricted.** In AthleteMonitoring, a battery or test built in assessment settings can be marked medical.
4. **Psychology evidence is thin.** It does not show how most competitors handle it.
5. **Rehab test visibility is unanswered** by what was read.

Not read: Australian Institute of Sport AMS support pages (403); Teamworks help pages (did not load earlier); AthleteMonitoring concussion test article (404).

### Decision (ADOPTED, PM-11, 2026-11-29)
Keep PM-07, and state it precisely: **one shared test engine; separate homes and access.** Medical measured tests could use the same test and result structure, but appear only in the Medical module. Psychology screening appears only in the Psychology module and needs questionnaire support. Neither appears in Sports Science Library pages, general profiles or rankings.

## Sources
See `sources_register.md`. EXT-16 to EXT-23, EXT-28 to EXT-31, EXT-12 (Shooting), INT-03 (Flow 1 access rules), PM-06.
