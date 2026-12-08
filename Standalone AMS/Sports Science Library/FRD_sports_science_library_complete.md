# Feature Requirement Document: Sports Science Library (Standalone AMS)

| | |
|---|---|
| Version | 1.1 draft, 2026-12-04 (1.0 draft, 2026-12-01). 1.1 adds the **Ad hoc** result origin: an ad-hoc body measure recorded from the Nutrition check-up (2.3, 4.4, 12.5, 15.1 note, GAP-26) |
| Covers | Tests, assessments, batteries, benchmarks, testing rounds, sessions, result capture, publishing, import, athlete profile, anthropometry, rankings, athlete views, graphs, access, notices |
| Consolidates | `FRS_sports_science_library.md` v1.37, `handover_inputs_validations.md` v1.0, `screens_sports_science_library.md` v0.29, `assessment_default_library.md` |
| Audience | Product, Design, Development, QA |
| Status | **Draft.** Not tested with users. Open items are in section 21 |

## How to read this document
| Mark | Meaning |
|---|---|
| `[XXX-00]` | Requirement ID in the requirements document, without the `SSL-` prefix |
| **GAP-nn** | The source documents do **not** define this. Section 21 lists it with a recommendation. **A recommendation is not a requirement until accepted** |
| **HELD** | Specified earlier but **must not be released** |
| **OPEN** | Needs a decision or a specialist review |

- This document adds **no new requirements**. If it differs from the requirements document or the inputs document, report the difference. For field rules, the inputs document wins over the requirements document `[HND-01]`.
- The 190 acceptance tests stay in the requirements document, section 16. Tests that expect confirmed change labels or noise bars do not apply to this release.
- All sample values are made up.

## Contents
1. Scope and concepts
2. Roles, navigation and permissions
3. End-to-end flow and states
4. Dropdown values and their conditions
5. Athlete details and organisation settings
6. Tests
7. Built-in tests and templates
8. Test batteries
9. Benchmarks
10. Testing rounds and result linking
11. Conducting tests inside a session
12. Review, publishing, corrections and removal
13. Import past results
14. Formulas and calculation rules
15. Where captured data appears
16. Graph catalogue
17. Rankings
18. Screen-by-screen requirements
19. Edge cases
20. Export, notifications, audit and non-functional requirements
21. Gaps, held items and open reviews
22. Sources

---

## 1. Scope and concepts
### 1.1 Purpose
Staff choose or create tests, group them into batteries, test athletes in normal sessions, compare results with named references, and see each athlete's change over time.

### 1.2 In and out of scope
| In scope | Out of scope |
|---|---|
| Performance, sport skill and basic body measures | Medical, rehabilitation and psychological testing `[SEP-01..05]` |
| Built-in tests, templates, custom tests, batteries | Lab and blood tests, nutrition, biomechanics |
| Benchmarks, testing rounds, result entry, publishing, import | Training or drill library, review reports |
| Athlete Performance and Anthropometry, rankings, athlete views, My Rosters | Selection, retention or weed-out lists |
| CSV export | Competition results, devices, offline mode, NSRS upload, percentiles, z-scores, maturity estimates |

### 1.3 Terms
| Term | Meaning |
|---|---|
| Measure | One quantity with a unit |
| Test | A versioned protocol that produces one or more measures |
| Assessment | Testing athletes. It is carried out inside a normal session; it is not a separate record |
| Test battery | An ordered, saved set of tests |
| Testing round | Planned testing cycle: athletes, tests and dates. Optional. It books no sessions |
| Session test | A test placed in a session |
| Result | What one athlete did on one test on one date |
| Benchmark set | A versioned reference from a named source |
| Reading | A result compared with a benchmark |
| Published | Visible according to access rules |
| Baseline | The one result chosen as an athlete's starting point for a comparable test series |
| Comparable group | Results of the same test whose versions and methods can be compared |

**Core rule:** results are facts; readings interpret them. Changing a benchmark never changes a result.

### 1.4 Relationships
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
  RESULT ||--o{ TRIAL_VALUE : contains
  RESULT ||--o{ READING : gets
  BENCHMARK_SET ||--|{ BENCHMARK_ROW : holds
  READING }o--o| BENCHMARK_ROW : uses
```

### 1.5 Three separate testing areas
| Area | Home | In this module |
|---|---|---|
| Performance, sport skill, basic body measures | Sports Science Library | Yes |
| Medical, including rehabilitation and return to play | Medical module (requirements not written) | Never |
| Psychology | Psychology module (requirements not written) | Never |

- Every test and result belongs to exactly one area and cannot move, except by the rehabilitation correction `[SEP-01]`.
- Medical and psychology data never appear in any library list, session test section, profile tab, ranking, search, count, export, notice or audit view `[SEP-02]`. Batteries, rounds and rankings never mix areas `[SEP-03]`.
- **The purpose of a test decides where it belongs.** A test for treatment, rehabilitation or return to play belongs to the injury case, even if the same test exists here `[RHB-01]`. Until the Medical module can record it, **do not record it here** `[RHB-07]`.

---

## 2. Roles, navigation and permissions
Roles are the fixed AMS roles. A person acts in one role at a time. **Round lead** is a staff member named on a round. There is no Guardian role.

### 2.1 Sidebar `[NAV-01..03]`
```text
Staff                                        Athlete
Sports Science Library                       Sports Science Library
├── Overview                                 ├── My Tests
├── Tests                                    └── My Results
│     Built-in | Templates | Organisation | My drafts
├── Test Batteries                           My Rosters (separate item)
├── Benchmarks
├── Testing Rounds
├── Results: To record | To publish | Requests | All results | Import past results (Admin)
├── Rankings: Roster | Session | Round | Centre
└── Settings (Admin): Tests | Benchmarks and limits | Age groups | Rankings | Restricted records
```
The Templates tab and the Centre ranking were added after the original sidebar tree (GAP-01).

### 2.2 Page access
| Page | Admin | Coach, S&C Coach, Performance Analyst, Biomechanist | Physio | Nutritionist, Medic | Team Manager, Psychologist |
|---|---|---|---|---|---|
| Overview | Yes | Yes | Yes | Yes | Yes |
| Tests, Test Batteries | Manage | Create and use | View | View | View |
| Benchmarks | Manage, approve | Draft | View approved | View approved | View approved |
| Testing Rounds | Yes | Create (not Biomechanist) | View | View | View |
| Record and publish | Yes | When assigned | When assigned | Body measures, when assigned | No |
| Requests | Decide | Own | Own | Own | No |
| Import past results | Yes | No | No | No | No |
| All published results; Rankings | Yes | Yes | Yes | Yes | Yes |
| Settings | Yes | No | No | No | No |

### 2.3 Action permissions
| Action | Who |
|---|---|
| Turn built-in tests on or off; link sports to them; share tests and batteries with the organisation | Admin |
| Create or copy tests and batteries; draft benchmarks | Admin, Coach, S&C Coach, Biomechanist, Performance Analyst |
| Add test collaborators; choose validator | Test creator or Admin |
| Approve, reject, retire benchmark; set as main; re-check past results | Admin |
| Add typical error; set unusual-result limits; manage age groups | Admin |
| Edit athlete sport profile | Admin, Coach, S&C Coach |
| Set, change, clear baseline; mark a round as baseline | Admin, Coach, S&C Coach |
| Create testing rounds | Admin, Coach, S&C Coach, Performance Analyst |
| Edit or close a round | Its creator, round lead, Admin |
| Add tests to a session | Whoever may edit that upcoming session |
| Record and submit | Assigned supervisor in Coach, S&C Coach, Biomechanist, Performance Analyst or Physio role; Admin. Body measures also assigned Nutritionist or Medic `[REC-01]` |
| Record an ad-hoc body measure (outside a round) | Admin; Nutritionist for athletes in their active nutrition assignment. Extends `[REC-01]` (PM, 2026-12-04). Medic: not yet decided (GAP-26). See 12.5 |
| Publish, correct, void | A supervisor allowed to record, the round lead or Admin. The recorder may publish `[PUB-02]` |
| Approve late entry and correction requests | Admin |
| Import past results; publish or undo a batch; download pre-filled template | Admin |
| Export results (CSV) | Admin, Coach, S&C Coach, Performance Analyst |
| Remove and restrict | Whoever may void |
| Restore a restricted record | Admin |
| Move a wrongly placed rehabilitation result to a case | **Only** a Medic or Physio on that injury case's care team |

### 2.4 Data visibility
| Data | Staff | Athlete |
|---|---|---|
| Published performance and skill results | All staff | Own only |
| Anthropometry including height and body mass | All staff `[BIT-10]` | Own only |
| Unpublished results | Session recorders, round lead, Admin `[PUB-09]` | Never |
| Names of who recorded, rated, published, corrected or set a benchmark; correction reasons | Yes | **Never**; shows "Corrected" `[PRF-05]` |
| Reference (not main) benchmarks | Yes | Never `[BMK-08]` |
| Body-measure benchmarks and readings | Staff allowed to see the measurement | Never in this release `[BMK-15]` |
| Rankings | All staff | Limited: own sessions and rosters (section 17.5) |
| Full date of birth | **Admin only**; others see age | Own `[ASP-04]` |
| Restricted records | Nobody in the product | Nobody |

All rules are enforced **on the server** for screens, APIs, search, export, counts, notices and links. Data is separated by organisation `[ACC-01]`. Private sessions have no tests, rankings or teammate data `[ACC-02]`.

---

## 3. End-to-end flow and states
### 3.1 Flow
```mermaid
flowchart TD
  A[Athlete details] --> REC
  S[Settings: built-in tests, age groups, limits] --> T[Tests]
  T --> BA[Batteries - optional]
  T --> BM[Benchmarks - optional]
  BA --> RO[Testing round - optional]
  T --> ST[Tests added to a session]
  BA --> ST
  RO -. link .-> ST
  ST --> REC[Record on screen or by session file]
  REC --> DR[Draft] --> SU[Submitted] --> PU[Published]
  BM --> PU
  PU --> OUT[Profile, Anthropometry, Session Results, Rankings, Round, Roster, Athlete views, Export]
  IM[Past results import - Admin] --> OUT
```
**Setting up** happens in the library. **Assigning and recording** happen in a session. A **round** only tracks completion. A **benchmark** and a **round** are never needed to test or publish `[BMK-11, RND-04]`.

### 3.2 States
| Object | States | Transitions |
|---|---|---|
| Test | Template (not usable), Draft, Ready, Inactive | Only Ready can be allocated `[TST-08]`. A used test cannot be deleted `[TST-10]` |
| Test validation | Needs validation, Validated, Validated by creator | Required for Ready on template-based, copied and custom tests `[VAL-01]` |
| Battery | Draft, Ready, Inactive | A battery holding an Inactive test cannot be newly allocated. Unused batteries may be deleted `[BAT-06]` |
| Benchmark set | Draft, In review, Approved, Retired | Draft > In review (send) > Approved or rejected with reason (GAP-02). Approved sets are never edited; revision = new version `[BMK-05, 06]` |
| Testing round | Planned, Open, Closed | Opens on its start date; closed manually; never reopened `[RND-05]` |
| Round pair | Not scheduled, Scheduled, Submitted, Published, Not tested, Excused (reason) | Cancelled or deleted session returns pairs to Not scheduled `[SCH-08]` |
| Result | Draft, Needs attention, Submitted, Published, Superseded, Voided | Below |
| Result row markers | Not tested (reason), Not entered (window closed), Removed | |
| Request | Waiting, Approved, Rejected (reason), Closed | A correction request closes if the result is voided or restricted |

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> NeedsAttention: blocking check fails
  NeedsAttention --> Draft: fixed
  Draft --> Submitted
  Submitted --> Draft: returned with reason
  Submitted --> Published
  Published --> Superseded: corrected
  Published --> Voided: voided with reason
```

---

## 4. Dropdown values and their conditions
### 4.1 Test set-up
| Field | Values | Conditions |
|---|---|---|
| Test type (chosen first) | Time; Distance or height; Count; Load; Score; Rating; Body measure | Sets fields and starting values. Cannot change after the first result `[TST-14]` |
| Domain | Physical performance; Sport skill and technique; Body measures | Body measure type sets "Body measures" automatically |
| Primary quality (one) | The 16 groups in 4.2, or an Admin-added quality | Required. Never controls access |
| Other qualities | Same list, several | Optional |
| Sports (events) | Organisation sports list, several | Optional; none shows as "General". Search and filter only `[TST-15]` |
| Result form | Measured values; Rated score | Rating gives Rated score; no manual choice |
| Unit | s, min:sec, cm, m, mm, count, kg, points, rating, %, kg/m², ratio | The list is "by type", but the type-to-unit mapping is not written (GAP-03). See 4.1.1 |
| Decimals | 0, 1, 2, 3 | Rating criteria: 0 |
| Better direction | Higher; Lower; Target range; None | Body measure: None. None and Target range are never ranked |
| Counting rule | Best; Last; Mean; Median; Sum | Required when attempts are above 1 (GAP-04) |
| Attempts (trials planned) | Whole number 1-20 | |
| Sides, stages, splits | Optional | Splits state "best run" or "each split's best" |
| Calculation | Ratio; Difference; Per body mass; Side difference; Sum; Average; Fat mass; Fat-free mass | Fixed list; no free formulas `[TST-06]` |
| Main measure | One of the test's measures | Required with 2 or more measures. With several rating criteria it is the average |
| Allowed methods | List typed by the creator | One is picked at recording. Required for timed or estimated tests |
| Condition to record | Name; free text or list; required Yes/No | |
| Time format | Seconds; min:sec | Time type only |
| Load kind | Maximum; Estimated | Load type only; repetitions used is also captured |
| Rating scale | Whole numbers, 3 to 10 levels | Rating only |
| "Are results comparable?" (new version) | No (default); Yes | Yes needs a reason and unchanged measures and units `[TST-09]` |

#### 4.1.1 Starting values and fields by type
| Type | Unit; direction; counted | Also filled in | Natural units (inferred, GAP-03) | Benchmark forms allowed | Rankable |
|---|---|---|---|---|---|
| Time | s; Lower; Best | Format, timing method, valid range; value above 0 | s, min:sec | Cut-off, Bands, Target range | Yes* |
| Distance or height | cm; Higher; Best | Unit, measuring method, valid range | cm, m, mm | Cut-off, Bands, Target range | Yes* |
| Count | Whole; Higher; Last | What is counted, time limit, valid range; 0 or more | count | Cut-off, Bands, Target range | Yes* |
| Load | kg; Higher; Best | Maximum or estimated, repetitions, valid range; 0 or more | kg | Cut-off, Bands, Target range | Yes* |
| Score | points; Higher; Best | Minimum, maximum, how points are given | points | Cut-off, Bands, Target range | Yes* |
| Rating | 1-5; Higher; Last | Scale, criteria, level descriptions | rating | Cut-off, Bands | **No** `[RAT-03]` |
| Body measure | None; Last | Unit, measuring method, valid range | cm, mm, kg, % | Bands, Target range (staff only) | **No** |

\* Only with a Higher or Lower direction and an unusual-result limit (section 17).

### 4.2 Quality groups and qualities `[QUA-01]`
Groups are fixed. Admin may add a quality inside a group. The grouping is a proposal that needs sports science review. Radar spoke order follows this list.
| # | Group | Qualities |
|---|---|---|
| 1 | Speed | Acceleration; Maximum speed; Speed endurance |
| 2 | Agility and change of direction | Change of direction (planned); Reactive agility |
| 3 | Power | Jump power; Throwing or upper-body power; Reactive strength |
| 4 | Strength | Maximal; Relative; Isometric; Grip |
| 5 | Muscular endurance | Upper body; Lower body; Trunk |
| 6 | Aerobic endurance | Continuous; Intermittent |
| 7 | Anaerobic fitness | Short-effort power and capacity; Repeated sprint ability |
| 8 | Mobility | Joint range with control (ankle, hip, shoulder, spine) |
| 9 | Flexibility | Muscle and soft-tissue length |
| 10 | Stability and control | Trunk stability; Joint stability and control |
| 11 | Balance | Static; Dynamic |
| 12 | Coordination | Limb; Hand-eye and foot-eye; Rhythm and timing |
| 13 | Reaction | Reaction time; Decision and anticipation |
| 14 | Movement skill | Fundamental movement; Landing and running mechanics |
| 15 | Body size and composition | Size and proportions; Body mass; Composition (**never on the radar**) |
| 16 | Sport skill | Technique; Accuracy; Game or tactical skill |

### 4.3 Batteries, benchmarks and rounds
| Field | Values | Conditions |
|---|---|---|
| Battery item rule | Plain test; Variant by group; Either of these | |
| Variant row | Gender, youngest age, oldest age, test | Age in completed years on the session date |
| "If an athlete matches none" | Not expected; Recorder chooses | Must be chosen for a variant item |
| Counted in overall | Yes; No | Yes only for Higher or Lower measures with an unusual-result limit; never ratings or body measures |
| Weight | Number above 0 | Equal by default |
| Measure or side used | A measure; Left; Right; Average | |
| Benchmark type | Cut-off; Bands; Target range | Limited by test type (4.1.1) |
| Cut-off comparison | At least; At most | |
| Band edge included | Yes/No for each of "from" and "to" | Every edge value has exactly one owner |
| Row filters | Sport; event or position; gender; age from; age to; weight class; level | Blank = any |
| Age rule | Test date; fixed day and month in the test year | Required when any row uses age |
| Use as | Main; Reference | Chosen at approval. One main per measure and athlete group |
| Purpose | Free label | Does not affect which set is main |
| Round purpose | Baseline; Periodic; Other | Separate from the "Baseline round" tick box (GAP-05) |
| Baseline round | Yes; No | Admin, Coach, S&C Coach only |
| Round link choice | A matching round; None | Shown when several rounds match |

### 4.4 Recording, review and import
| Field | Values | Conditions |
|---|---|---|
| Not-tested reason | Absent; Not available to test; Declined; Pain or discomfort; Equipment; Time; Other | Required when no value. Never counted as zero. No medical detail |
| Trial marker | Valid; Invalid (reason) | |
| Result marker | Ended early; At maximum | Only where the test has a stop rule or cap |
| Unusual result action | Correct; Keep value | Shown only after a warning |
| Upload preview status | Ready; Needs attention; Will replace | "Will replace" is unticked by default; never for a published result |
| Import preview status | Ready; Needs attention; Possible duplicate; Skipped | |
| Duplicate action | Skip; Import as separate (reason) | No overwrite option |
| Unit conversions (complete list) | m↔cm, cm↔mm, kg↔g, lb→kg, inch→cm, min:sec↔s | Entered value and unit are kept |
| Result source | Session; Imported; Ad hoc | Ad hoc = body measure recorded outside a round, source "Nutrition check-up" (12.5); shown as "Ad hoc · Nutrition" |
| Request type | Late entry; Correction | |

### 4.5 Views and filters
| Control | Values | Default and conditions |
|---|---|---|
| Compare with | Previous; Baseline | Previous |
| Radar compare | None; Previous; Baseline | One at most |
| Performance filters | Period; Sport; Quality | |
| View | Chart/Graph; Table | Every chart has a table |
| History grouping | Dates; Rounds | |
| Ranking scope | Roster; Session; Round; Centre | Centre is staff only |
| Ranking kind | Per test; Overall | Overall needs a scored battery |
| Gender (rankings) | One value | Required; **no "All"** |
| Result choice | Latest result; Best result | Staff switch for roster and centre; athletes always Latest |
| Ranking filters | Age group; weight class; event; sport (centre only) | Optional |
| All results filters | Athlete; test; session; round; date; status; source | |
| Benchmark list filters | Test; measure; type; purpose; state; source | |
| Tests list filters | Test type; domain; quality; sport; result form; state | |

---

## 5. Athlete details and organisation settings
### 5.1 Athlete fields the library needs
| Field | Required | Rule | Used for |
|---|---|---|---|
| Athlete ID | Yes, system | Never edited; the only match key for files | Upload, import, export |
| Date of birth | Yes | Past date; warn outside age 3-60. Age is always calculated, never typed | Age, groups, variants, age limits, benchmark rows |
| Gender | Yes | Allowed list **OPEN** (G1, 5.2) | Variants, benchmark rows, ranking separation |
| Main sport | If the athlete plays a sport | One of their sports; with one sport it is the main one. Audited with dates. Who may edit is OPEN | Sport applied to results |
| Event or position, weight class, level | No | Per sport, each with a "from" date not in the future; history kept | Benchmark rows, filters |

A missing detail **never blocks testing**. Where a benchmark or filter needs it, the screen names it `[ASP-03]`.

### 5.2 Gender rule (G1)
**Prototype only, not a release decision:** sample athletes are Male or Female. An athlete with another or no value matches only "any gender" benchmark rows, is left out of rankings and is named to staff. The release rule needs its own decision with safeguarding and legal input.

### 5.3 Sport applied to a result `[ASP-06, 07]`
1. If **exactly one** of the session rosters' sports is among the athlete's sports, apply it.
2. Otherwise apply the **main sport**.
3. Event, weight class and level come from that sport's profile.
4. A publisher may change it before publishing, only to another of the athlete's sports (audited). After publishing, only by correction.
5. Imported results use the main sport recorded for the test date; none where history does not cover it.
6. A test's sport links never decide it. With no main sport, testing continues and only "any sport" benchmark rows can match.

### 5.4 Age groups (Admin) `[AGE-01..09]`
| Field | Required | Validation |
|---|---|---|
| List | Yes | General, or one per sport. A sport list **replaces** the general list |
| Group name | Yes | Unique in its list |
| Youngest, oldest age | No | Whole completed years, inclusive; blank = no limit; youngest not above oldest |
| Age-on date | Yes | Day and month; default 31 December; applied in the test year |

- None are preloaded. Overlap **blocks** saving: "These groups overlap: [A] and [B]."
- Gaps are allowed with a warning; an athlete in a gap shows **"No age group"**.
- Before saving, show how many athletes change group. Changes apply to later ranking calculations.
- Age groups filter rankings and show on the profile. They **never** change benchmark readings or the radar, and do not decide competition eligibility.
- Roster rankings use current-year groups and say so. Session and round rankings use the general list unless filtered to one sport. Centre rankings use the sport's list when one sport is chosen, otherwise the general list, for the current year.

### 5.5 Test settings (held per organisation)
| Setting | Validation | Effect |
|---|---|---|
| Built-in test on or off | Admin | Off does not remove planned or past results |
| Sports on a built-in test | Several | Search only; no new version |
| Extra quality | Inside a fixed group | Labels |
| Typical error | Above 0, in the measure's unit; **source required** | **Stored, not used in this release** `[PRF-14]` |
| Unusual-result limit | Above 0, amount or percentage; optional "advised by" | Without it the measure is **not ranked** and has no unusual check |
| Chart gap length | Whole days above 0; default 180 | Longer gaps are drawn dashed |

### 5.6 Ranking settings
| Setting | Default | Who |
|---|---|---|
| Athlete rankings for the organisation | On for sessions | Admin |
| Athlete roster ranking, per roster | **Off**; warns if no age groups exist | Admin |
| Roster ranking period | 12 months; whole months 1-60 | Admin, Coach |

### 5.7 Admin set-up checklist `[NAV-04]`
| Item | Unavailable until done |
|---|---|
| Built-in tests turned on | Those tests cannot be planned |
| Age groups | Age-group filter; athlete roster rankings |
| Unusual-result limits | Ranking of those measures; unusual warning |
| Typical error (optional) | Nothing in this release |
| Main benchmarks | Benchmark levels and radar |
| Athletes without date of birth | Anything using age, for those athletes |
| Athlete roster rankings | Athletes see no roster ranking |

The checklist blocks nothing.

---

## 6. Tests
### 6.1 Rules for every form and file
| Rule | Requirement |
|---|---|
| Server check | The server checks everything the screen checks |
| Errors | Beside the field, say what to do, keep typed values |
| Concurrency | A stale second save is stopped; a failed save never looks saved |
| Names | Trimmed, 2-100 characters; unique among non-inactive tests (or batteries); similar names suggested while typing |
| Text length | Reason, note, comment, source: up to 500. Instructions, safety note, level descriptions: up to 4,000 |
| Reason | At least 5 characters |
| Dates | Shown DD MMM YYYY; entered with a date picker |
| Numbers | Decimal point, no thousands separator; extra decimals are **rejected, not rounded** |
| Free text near athletes | Warn: no medical or rehabilitation detail |
| Missing | Never zero |

Common messages: "Enter [field]." · "Use 2 to 100 characters." · "This name is already used." · "Give a reason." · "This changed since you opened it. Reload and compare." · "Not saved. Retry." · "You don't have access to this."

### 6.2 Creation flow
```text
Choose type > short form (one measure)  or  Identity > Protocol > Measures > Trials > Calculations > Preview
> Save draft > Collaborators (optional) > Choose validator > Validate > Mark Ready
```
The short form has: type, name, quality, sports, unit, better direction, valid range, attempts, counting rule and instructions. Other settings sit under **More settings**, with typed values carried over `[TST-12]`. **Preview** shows the real entry row and accepts a sample value. **Mark Ready** lists every missing item with a link to it.

### 6.3 Test fields
| Field | Required | Validation |
|---|---|---|
| Type, name, domain, primary quality | Yes | Section 4.1 |
| Instructions | To be Ready | Up to 4,000 |
| Safety note, equipment, start rule, distance or duration | No | |
| Allowed methods | For timed or estimated tests | |
| Conditions to record | No | Name, text or list, required flag |
| Age limits | No | Whole years; outside gives a "Not expected" warning |
| Other qualities, sports | No | |

### 6.4 Measure fields
| Field | Required | Validation |
|---|---|---|
| Measure name | Yes | Unique in the test |
| Unit, decimals, direction | Yes | Section 4.1 |
| Valid range | For a custom test to be Ready | Minimum below maximum; values outside are blocked |
| Main measure | With 2 or more measures | |
| Attempts | Yes | 1-20 |
| Counting rule | If attempts above 1 | |
| Sides, stages, splits, stop rule, result cap, calculation | No | |
| Typical error, unusual-result limit | No | Admin settings, added after creation |

### 6.5 Rating tests `[RAT-01..05]`
- One or more criteria (up to 20) on one scale of 3-10 whole levels.
- Each criterion: name, plus descriptions for the **lowest, middle and highest** level. Others optional. With an even number of levels, either central level counts as the middle.
- Each criterion is a measure. Result = each score and their simple average (1 decimal).
- Message: "Add a description for level [n]."
- Never ranked; cannot count in an overall score. Change shows **Up, Down or Same value**.
- Changing criteria or descriptions after a result creates a new version.

### 6.6 Validation, collaborators and versions `[ORG-01, COL-01, VAL-01..05]`
| Rule | Detail |
|---|---|
| Responsibility | The organisation is responsible for supervision and validation. AMS never states or implies that it checked a test |
| Who must be validated | Template-based, custom and copied tests. Built-in tests need none |
| Collaborator | Any staff member; sees, edits and comments on that draft; gets no recording or publishing right |
| Validator | Any staff member chosen by creator or Admin; records date and optional note |
| Self-validation | Allowed; shows "Validated by creator" |
| Editing a validated, unused test | Changing method, safety instructions, measures, units, valid range, attempts, counting rule or calculations warns, removes validation and returns it to Draft. Sessions holding it are listed; recording is blocked until revalidated |
| After the first result | Method, units, direction, attempts and counting rule **lock**. A change creates a new version, not comparable by default, which needs validation again |
| Deletion | Only a never-used test |
| Draft visibility | A draft is visible to its creator and Admin; collaborators and the validator also see it. Admin makes a test organisation-wide `[TST-01]` |
| Sharing | An unshared Ready test or battery can be chosen for new use only by its creator and Admin. Sessions already holding it work normally `[TST-13]` |

Messages: "Needs validation." · "Complete: [fields]." · "This change removes validation. The test can't be recorded until it is validated again." · "Locked after first result. Create a new version to change."

---

## 7. Built-in tests and templates
### 7.1 Built-in tests `[BIT-01..12]`
Fifteen tests based on Fit India protocols. **No sports scientist has reviewed them.** They are read-only, show their source and label product choices **"System default"**. They ship **without benchmarks or unusual-result limits**, so at launch there is no radar and no ranking until the centre sets these up. **Instructions, safety notes and display decimals are not yet written, which blocks release** `[BIT-08]`.

| ID | Test | Primary quality | Result; better | Method in brief | Attempts; counted | Input check; ranking |
|---|---|---|---|---|---|---|
| DT-01 | Height | Size and proportions | cm 0.1; none | Shoes off, back to wall, flat headpiece | 1; latest | Above 0; never ranked |
| DT-02 | Body mass | Body mass | kg 0.1; none | Digital scale on hard floor; shoes and heavy clothing off | 1; latest | Above 0; never |
| DT-03 | Body mass index | Composition | kg/m²; none | Calculated, same-date height and mass | Calculated | Both inputs; never |
| DT-04 | Plate tapping | Limb coordination | s; lower | Two 20 cm discs 60 cm apart (centres); preferred hand does 25 full cycles over the other | 1, up to 5; best | Above 0; ranked |
| DT-05 | Flamingo balance | Static balance | Falls in 60 s; lower | Preferred leg on a beam, other foot held; clock stops at each loss. Ends if over 15 falls in first 30 s | 1; latest | Whole, 0+; "Ended early" not ranked |
| DT-06 | Partial curl-up, 30 s | Trunk muscular endurance | Count; higher | Knees bent, arms by sides, curl to a second strip 6 inches away | 1; latest | Whole, 0+; ranked |
| DT-07 | Push-up (full) | Upper-body muscular endurance | Count; higher | Straight body; to 90° at elbows or a marker; until rhythm lost | 1; latest | Whole, 0+; ranked |
| DT-08 | Push-up (knees down) | Upper-body muscular endurance | Count; higher | As DT-07, knees on floor. **Not comparable with DT-07** | 1; latest | Whole, 0+; ranked |
| DT-09 | Sit and reach (box) | Flexibility | cm; higher | Shoes off, foot plate at 23 cm, knees straight, hold 1-2 s | 1, up to 5; best | Number; ranked |
| DT-10 | V sit and reach | Flexibility | cm, negatives allowed; higher | Floor tape lines, heels 8-12 inches apart | 3 practice, **fourth recorded** | Number; ranked |
| DT-11 | 50 m dash | Maximum speed | s; lower | Standing start, one foot forward | 1, up to 5; best | Above 0; **timing method required**; same method only |
| DT-12 | 600 m run or walk | Continuous aerobic endurance | min:sec; lower | Fastest pace; walking allowed | 1; latest | Above 0; ranked |
| DT-13 | 2 km run or walk | Continuous aerobic endurance | min:sec; lower | As DT-12 | 1; latest | Above 0; ranked |
| DT-14 | Boat pose hold | Trunk muscular endurance | s; higher | Hold the pose | 1; latest | 0-60; 60 = "At maximum"; ties share rank |
| DT-15 | Tree pose hold, each side | Static balance | s per side; higher | Single-leg pose, both sides | 1 per side; latest | As DT-14 |

"Ranked" means rankable once Admin sets an unusual-result limit.

### 7.2 Built-in batteries `[BAT-08, 12]`
| Battery | Tests |
|---|---|
| Fit India, ages 5-8 | Height, body mass, BMI, plate tapping, flamingo balance |
| Fit India, ages 9-18 | Height, body mass, BMI, curl-up, push-up (full or knees down; the source fixes this by gender), sit and reach, 600 m, 50 m dash |
| Adults | **Held:** the source gives the partial curl-up as 1 minute in one place and 30 seconds in another |
| Anthropometry | None built in; centres create their own |

Built-in batteries are read-only, copyable, with overall ranking off. Age 18 appears in both school and adult sources; the organisation chooses.

### 7.3 Templates `[TPL-01..03]`
- DT-20 to DT-50 are shown as **"Template, not validated"**. A template cannot be allocated, recorded or benchmarked.
- A template gives name, type, measures, units and calculations. The organisation supplies method, equipment, safety instructions and valid ranges, reviews every setting and validates.
- "Use template" creates an organisation draft. Two organisations' copies are not comparable.
- Names, audio and protocols that others may own need a **legal check** before appearing in a template.

| IDs | Templates (methods unverified) |
|---|---|
| DT-20-24 | Sprint 10/20/30 m splits; flying sprint; 5-10-5 shuttle; 505; T-test |
| DT-25-30 | Countermovement jump (no arm swing; with arm swing); squat jump; standing broad jump; medicine ball throw; drop jump reactive strength |
| DT-31-35 | Hand grip; pull-ups; 3-min sit-ups; front plank; repetition-max squat and bench (higher risk) |
| DT-36-39 | Multistage 20 m shuttle; Yo-Yo intermittent recovery; running anaerobic sprint; repeated sprint |
| DT-40-44 | Knee-to-wall lunge; shoulder mobility reach; single-leg stance eyes closed; dynamic single-leg reach; ruler drop |

### 7.4 Anthropometric tests (required for release) `[BIT-09..11]`
| ID | Test | Measures | Calculated |
|---|---|---|---|
| DT-01-03 | Height, body mass, BMI (built in) | | BMI |
| DT-45 | Sitting height | Sitting height | None |
| DT-46 | Arm span | Arm span | None |
| DT-47 | Skinfolds | Triceps, subscapular, biceps, iliac crest, supraspinale, abdominal, front thigh, medial calf | Sum of all eight |
| DT-48 | Girths | Relaxed arm, flexed and tensed arm, chest, waist, hip, thigh, calf | Waist-to-hip ratio |
| DT-49 | Bone breadths | Humerus, femur | None |
| DT-50 | Body composition | Body fat %, body mass at that measurement, **method (required)** | Fat mass, fat-free mass |

- DT-45 to DT-50 are templates. Site lists are unverified.
- Body fat % is **obtained outside AMS** and entered with its method. AMS does not estimate it. Input check 1-70% (not a health range).
- No weight, BMI or body-fat rating. Body type scoring is excluded.
- Consent, privacy and who may measure, especially for minors, need **safeguarding and legal review before release**.

---

## 8. Test batteries
### 8.1 Create
Ways to create: **Create battery**; copy one; **Save as battery** from a session's tests `[BAT-01]`. The builder can create a new test and returns with it added once Ready.

| Field | Required | Validation |
|---|---|---|
| Name | Yes | 2-100, unique |
| Description, sports (several), intended group | No | Sports are search only |
| Tests in order | At least 1 | **Ready tests only**; each test once |
| Station, note | No | No automatic test-order advice |
| Variant by group | No | Overlapping rows block saving; the "matches none" choice is required |
| Either of these | No | Recorder picks one |
| Use for overall ranking | No | At least 2 counted tests; weights; measure or side |

No separate battery validation `[BAT-11]`. Edits affect only later allocations. Changing scoring on a used battery creates a new version: "This creates version 2. Earlier rankings keep version 1."

### 8.2 Variant resolution `[BAT-10]`
1. Match gender and **age in completed years on the session date** (not age groups).
2. A round shows the **expected** variant using the round's start date. The session confirms it and flags any change.
3. Missing date of birth or gender: the recorder chooses, with a reason.
4. No row matches: "Not expected" or "Recorder chooses", as set.
5. Once a value exists, the variant never changes by itself; a later detail correction only flags it.

---

## 9. Benchmarks
### 9.1 Types and readings
| Type | Meaning | Reading shown | On radar |
|---|---|---|---|
| Cut-off | One value to meet, "at least" or "at most" | "Meets" or "Below" (GAP-06) | No |
| Bands | Any number of ordered levels with own labels; **level 1 is lowest** | Level label, e.g. "Level 3 of 5" | **Yes**, if main |
| Target range | Low and high, both included | "Below" or "Above" when outside; inside wording not defined (GAP-07) | No |
| Own history | Previous, baseline, personal best | No set-up needed | No |

There are no band points. No percentiles.

### 9.2 Fields
| Field | Required | Validation |
|---|---|---|
| Name | Yes | 2-100 |
| Type | Yes | Allowed for the test type |
| **Source** | Yes, before rows can be added | May be "the centre's own standard", named |
| Version | System | |
| Test, measure, comparable test versions | Yes | Load per body mass uses the calculated value |
| Effective from | Yes | May be before approval, with a warning |
| Effective to | No | After "from" |
| Age rule | If rows use age | |
| Purpose, evidence note | No | |
| Rows | At least one | Section 4.3 filters; ages whole and inclusive |

Row values: **cut-off** = comparison and value; **bands** = order, label, from, from included, to, to included (open ends only on first and last band); **target** = low below high. Rating may be set on each criterion and on the average (compared at 1 decimal). A value falling outside every band of a set with closed ends is not defined (GAP-08).

### 9.3 Row checks (all block activation) `[BMK-04]`
| Check | Message |
|---|---|
| Overlap | "Row [n]: overlaps row [m]." |
| Gap | "Row [n]: gap between [a] and [b]." |
| Edge with two owners | "Row [n]: value [x] belongs to two bands." |
| Duplicate athlete group | "Row [n]: same athlete group as row [m]." |
| Wrong band order | Row and reason |

**Send for approval** stays disabled while any problem exists. The editor can preview the matching row and reading for a chosen gender, age, weight class and value.

### 9.4 Approval and use
| Rule | Detail |
|---|---|
| Approval | Admin only; one step. Shows changes from the previous version. Rejection needs a reason. Wording never says AMS checked the values `[BMK-18]` |
| Main | **One main set per test measure and athlete group.** An overlapping main set is blocked, naming the conflict; it may be approved as a reference |
| Which set gives a reading | Only the **main** set effective on the **test date**, with the row matching the athlete's stored details. Otherwise "No benchmark", naming any missing detail |
| References | Staff may view against one: **"Reference, not saved"**. Athletes see none |
| Private reference | Visible only to its creator, labelled with source, never main |
| Stored at publish | Set version, row, level. A new version never changes stored readings |
| Built-in tests | The organisation adds benchmarks without copying the test `[BIT-07]` |
| Earlier start date | "This can be applied to earlier results. Nothing changes until Admin re-checks them." Audited |
| Re-check | Admin only: choose set > preview added or changed readings > confirm. Uses the set effective on each test date and athlete details for that date as corrected. Labelled as re-evaluation; originals kept; values unchanged `[BMK-17]` |

---

## 10. Testing rounds and result linking
### 10.1 Round fields
| Field | Required | Validation |
|---|---|---|
| Name | Yes | 2-100 |
| Purpose | Yes | Baseline, Periodic, Other |
| From, to | Yes | To not before from |
| Round lead | Yes | A staff member |
| Athletes | At least 1 | From rosters or individually; **list saved at creation** |
| Tests or batteries | At least 1 | Ready; variants resolved; unresolved athletes listed with the missing detail |
| Baseline round | No | Admin, Coach, S&C Coach only |

Steps: **Details > Athletes > Tests or batteries > Review**. The tests step shows: "For performance assessment only, not rehab or return-to-play testing." Review shows expected pair count, variants chosen and unresolved athletes.

### 10.2 Rules `[RND-01..07]`
- Creates expected **athlete-and-test pairs**; books no sessions; takes no result entry.
- Opens on its start date. Closing is manual, with a reminder after the end date: "This round has ended. Close it when ready." Closing lists open pairs and changes no result. Closed rounds can only be viewed or copied.
- Roster changes are **flagged, never applied automatically**.
- Once Open, changes to athletes, tests, dates or lead need a reason. Removing an athlete or test removes only what is still expected; published results and session records stay.
- Excusing a pair needs a reason.

### 10.3 Linking `[RLK-01..09]`
| Case | Result |
|---|---|
| Exactly one non-Closed round matches athlete, expected test version and session date in window | Linked automatically, including rounds not yet started |
| Several match | Staff choose one or **None** |
| None matches | Normal session result |
| **Fill from round** used | Linked to that round where athlete, version and date match |
| Same pair run in several sessions | All stay in history; the **latest published by time performed** counts. A result counts toward at most one round |
| Date outside window | Not linked; creator, lead or Admin may change dates with a reason, then staff link |
| Athlete not listed | Not linked; add them first |
| Imported result | Never linked |
| Different but comparable version | Never automatic; staff may link with a reason |
| Change or remove link | Anyone who may edit the session or round, with reason; a removed link is not remade automatically |
| Round Closed | No new or changed links; voided and restricted results still stop counting |
| Session moved or round dates changed | Links that no longer match are removed; staff told |
| Round created or changed after matching session tests exist | Listed for staff to confirm; never linked silently |

Planning and entry screens show **Counts towards: [round]**, per athlete where athletes differ.

### 10.4 Progress and baselines
- Only linked results count for progress, round rankings, Missing, rounds attended and round baselines.
- Publishing a baseline round sets a baseline **only where the athlete has none**. Replacing one needs confirmation by Admin, Coach or S&C Coach.

---

## 11. Conducting tests inside a session
### 11.1 Sequence
```mermaid
flowchart LR
  P[Plan: add tests or battery] --> N[Athletes and supervisors notified]
  N --> S[Session starts: entry opens]
  S --> R[Record by screen or file]
  R --> SB[Submit] --> RV[Review] --> PB[Publish]
  S --> W[Entry closes 7 days after session end]
```

### 11.2 Planning `[SCH-01..10, RHB-02, RHB-04]`
| Rule | Detail |
|---|---|
| Where | Tests section of the session form and page. Actions: **Add tests**, **Add battery**, **Fill from round**, **Save as battery** |
| Excluded | **Psychology and Rehab sessions** (no Tests section; server rejects). Private sessions have no tests |
| Who | Whoever may edit the Upcoming session. Every session belongs to a programme |
| Allowed tests | Ready only; **each test once per session** |
| Order | Drag to reorder |
| Series | "This session only" or "This and following" |
| Required text | "For performance assessment only, not rehab or return-to-play testing." |
| Warning summary | Athletes outside age limits (marked Not expected, GAP-09); required equipment; pairs already scheduled; no assigned supervisor able to record |
| Edit session | Tests move with it |
| After a value exists | That test cannot be removed or reordered |
| Add after start | Supervisor allowed to record, or Admin; reason required; labelled **Added after start** |
| Athlete added after start | Gets result rows |
| Athlete marked Added in error | Results set aside, reversibly, with history; published ones need confirmation |
| Cancel or allowed delete | Round pairs return to Not scheduled |
| Delete with results | Blocked |
| Not Conducted with results | Keep (reason) or Void |
| Load | Adding tests changes no load setting |

Calendar and programme views label the session **"Tests: n"**.

### 11.3 Result entry fields `[REC-01..23]`
| Field | Required | Rule |
|---|---|---|
| Conditions | If the test requires | Once per station, changeable per athlete. Missing blocks publishing |
| Method | If the test lists methods | From allowed list. A different method needs the matching test or version |
| Trial value (with side and stage) | A value, or Not tested | Within range: "Must be [min]-[max] [unit]". All trials kept |
| Minutes and seconds | Time in min:sec | Separate boxes; seconds from 0 to below 60, decimals allowed. 1 min 25.4 s stores 85.4 s |
| Rating score per criterion | Yes | Whole number on the scale |
| Body fat method | For body fat % | Required |
| Time performed | Yes | Defaults to session start; only within session start and end; per result or station; audited. Entry time stored separately |
| Invalid trial | No | Reason required |
| Ended early; At maximum | No | Where stop rule or cap exists |
| Not-tested reason | If no value | List in 4.4 |
| Comment | No | Up to 500; no medical detail |

**Captured automatically:** entry time, recorder and role, source, athlete snapshot (age, gender, sport, event, weight class, level, body mass and its date).

### 11.4 Entry behaviour
| Topic | Rule |
|---|---|
| Modes | **By test** or **By athlete** |
| Phone | One athlete and one trial at a time, side or stage named ("Trial 2 of 3, Left"). Entered trials stay visible and reopenable. **Save and next** moves to next trial, then athlete. One short info strip: closing date and "Availability is not checked" stay visible; a missing required condition shows open |
| Desktop | Grid: athlete, attendance, trials, counted value, status |
| Previous values | **Not shown** during entry |
| Saving | Row state: Saving, Saved, **Not saved (retry)**. A stale second save: "This result changed. Reload and compare." |
| Unsaved values | Kept on the device for their author only until saved or discarded; warn on leaving or sign-out; sign-out clears. Retry re-applies every server rule and shows any rejection. This is not offline mode |
| Attendance | Shown, never creates a result. A value for a missed athlete is flagged: "Marked absent. Check." |
| Mark absent athletes | One confirmed action marks Absent athletes **without a value** as Not tested: Absent. Names them; changes nothing else |
| Availability | Until Flow 2: **"Availability is not checked"** always. Later, status at time performed: Restricted needs test-or-skip with reason; Unfit blocks values performed after the status began |
| Fewer trials | Allowed, flagged "[n] of [m] trials" |
| Add test after start | Reason required |
| Window | Opens at session start, closes **7 days after session end**, server enforced, with a reminder (GAP-10) |
| At close | Valid drafts remain submittable. Empty and flagged rows become "Not entered, window closed"; raw flagged values kept in history |

### 11.5 Unusual-result check `[UNU-01..12]`
| Topic | Rule |
|---|---|
| Limit | Per measure, amount or percentage (percentage base not defined, GAP-11); both directions; each side or stage separately. Admin only; AMS ships none |
| Compared with | Latest earlier **published, comparable** result by date performed, including imports; never voided or restricted |
| Trigger | Difference **larger than** the limit, for each trial; calculated measures once calculable |
| Message | **"This result is unusual for this athlete. Please check it."** Never shows the earlier value, difference or limit |
| Actions | Correct, or **Keep value** (who and when recorded). Never blocks save or submit. A changed value is rechecked |
| Publishing | Publisher confirms or returns; the earlier value may be shown at this step only. Rechecked at publish and after correction |
| No earlier result | No check; can still be ranked |
| First limit set | Published results are checked; flagged ones leave rankings until confirmed or corrected. Profile unchanged |
| Later change or removal | No re-flagging. Removal stops ranking that measure |
| Does not catch | Small errors, first results, or errors close to an earlier wrong value. Real large improvements are flagged too |

### 11.6 Session file upload `[REC-11]`
1. Download the session template. 2. Fill it. 3. Upload. 4. Preview. 5. **Save ready rows as drafts.** Nothing is submitted or published.

| File rule | Detail |
|---|---|
| Format | XLSX (one sheet per test) or CSV UTF-8 (one test per file) |
| Limit | 5 MB and 5,000 data rows |
| Shape | One row per athlete per test; row 1 fixed column codes; hidden template, session and test version checked |
| Value columns | `m1_t1`, `m1_t2`, `m1_left_t1`, `m2_stage1_t1`; a Guide sheet or file explains codes |
| Calculated values | Never uploaded |
| min:sec | Text `m:ss.ss` |
| Safety | Text cells starting = + - @ are treated as plain text; downloads escape them |
| Whole file refused | Wrong type, too big, old template, changed headers, wrong session |

| Column | Filled by | Rule |
|---|---|---|
| athlete_id | System | Match key |
| athlete_name, attendance | System | Read only; never used to match |
| method, cond_[code] | User | As required |
| m…_t… | User | As 11.3 |
| not_tested_reason | User | From list; not together with values: "Enter a value or a not-tested reason, not both." |
| invalid_trials | User | `t2: reason; t3: reason` |
| ended_early, at_maximum | User | Y or blank |
| performed_time | User | HH:MM within session; blank = session start |
| comment | User | Up to 500 |

```csv
athlete_id,athlete_name,attendance,method,cond_surface,m1_t1,m1_t2,not_tested_reason,invalid_trials,ended_early,at_maximum,performed_time,comment
ATH-0001,A. Sample,Present,Timing gates,Indoor,4.58,4.53,,,,,07:20,
ATH-0002,B. Sample,Absent,,,,,Absent,,,,,
ATH-0003,C. Sample,Present,Timing gates,Indoor,45.9,,,,,,,
```
Preview rows: **Ready**; **Needs attention** ("must be 3.00-9.00 s", "athlete not in this session", "use Correct" for a published result); **Will replace** (unticked). Empty rows are ignored. Athletes are never created. The file is kept.

---

## 12. Review, publishing, corrections and removal
### 12.1 Submit and publish
| Rule | Detail |
|---|---|
| Submit | Valid and Not tested rows; flagged rows may stay behind |
| Submit and review | For recorders who may publish; submits and opens review. Publishing stays separate |
| Return | Publisher, with reason |
| **Blocking** | Invalid format or range; missing required condition; value while Unfit |
| **Warnings** | Unusual result; athlete marked missed; fewer trials; no benchmark |
| Review shows | Flags; held rows; sport applied (changeable); benchmark set to be applied; athlete preview |
| Publish | One or all tests with submitted rows; held rows later. Confirm count and benchmark; there is no unpublish |
| Reminder | Waiting drafts or submitted rows: 3 days after window close, then weekly, to publishers, without values |

### 12.2 What publishing does `[PUB-04]`
1. Result becomes visible under access rules.
2. Main benchmark reading stored (set version, row, level), or "No benchmark".
3. Own-history comparison becomes available.
4. Body mass and calculations used are stored.
5. Baseline round: baselines set where missing.
6. Linked round pair shows Published.
7. Athlete receives **one neutral notice without values**.
8. Profile, anthropometry, session results, rankings and athlete views update.

### 12.3 Changes after publishing
| Action | Who and when | Effect |
|---|---|---|
| Correct | Publisher within window; Admin any time | New record with reason; original kept; "Corrected". Unusual check and body mass rule applied again |
| Correction request | Publisher after window | Current and proposed values, reason. Published value unchanged until Admin approves; only requester and Admin see the proposal; one waiting per result |
| Late entry | Recorder after close | Reason **and evidence** (JPG, PNG or PDF, up to 10 MB; no medical detail). Admin approves, opening **only that row**, or rejects with reason. Results themselves take no attachments |
| Void | Publisher; **never waits for approval** | Reason. Leaves trends, summaries, rankings; shows "Removed"; closes waiting request |
| Athlete detail correction (DOB, gender, sport, event, weight class, level) | Per athlete edit rights | Offers re-evaluation; never automatic. A real later change (new weight class) leaves earlier results alone |
| Correct or void an **Ad hoc** result | Its recorder within 7 days of recording; Admin any time | As Correct and Void above (12.5) |

### 12.4 Rehabilitation protection `[RHB-05..15]`
| Action | Rule |
|---|---|
| View inside injury case | The care team may view published performance results; nothing flows back |
| Move to injury case | Only a Medic or Physio on that athlete's case team; reason required; warns that earlier viewers cannot unsee it. Admin is told without content. Button shown to Medic or Physio roles but disabled with the same message whether or not another case exists: "Only the care team of this athlete's injury case can move this result. No case of yours is available." |
| Remove and restrict | Whoever may void, for draft, submitted, published or voided results. Hides value, trials, calculations, conditions, comments, readings, history, recorder and evidence from **every user including Admin and athlete**; removes it from trends, personal best, baseline, rankings, search, export, audit views. Session row and pair show only **Removed**; no re-entry there; no profile entry. Files holding the value can no longer be downloaded. Record retained; audit has who and when only |
| Athlete notice | Neutral "result removed", only if it had been published |
| Waiting case | When a case exists, its team sees test and date, no value, and may move it |
| Restore | Admin only, unmoved records, reason plus confirmation it is not rehab, medical or psychology data; Admin cannot view it first |
| Limit | Cannot undo what was seen or downloaded; backups and operators need a policy. The system cannot know a tester's purpose |

### 12.5 Ad-hoc body measures (result origin **Ad hoc**)
Added 2026-12-04 (PM decision, Option A). A body measure recorded outside any round or session, from the Nutrition check-up.

| Rule | Detail |
|---|---|
| Who | Admin; a Nutritionist for athletes in their active nutrition assignment (2.3). Medic not yet decided (GAP-26) |
| Tests | Body-measure (anthropometric) tests only (7.4) |
| Origin | **Ad hoc**, source **Nutrition check-up**; no session and no round; one trial; recorder is also the publisher |
| Inputs | Test, value (unit from the test), date performed, time performed, method (from the test's methods where defined), optional comment |
| Validation | Value inside the test's allowed range where defined; date not in the future and **not more than 30 days back**; the unusual-result check (11.5) applies, with "Keep value" recorded as for session results |
| Publishing | **Published on save**; benchmark reading as for any published result (12.2); athlete gets the usual neutral notice |
| Changes | The recorder may correct within **7 days** of recording, or void; Admin any time (12.3) |
| Appears in | All results, trends and charts, athlete profile and Anthropometry, and the athlete's own results, like any published body measure. Never in rankings, rounds or Session Results (body measures are never ranked, 15.1) |

---

## 13. Import past results (Admin) `[IMP-01..21]`
```mermaid
flowchart LR
  A[Declare] --> B[Download pre-filled template] --> C[Map old tests] --> D[Upload] --> E[Check and preview]
  E -->|fix| D
  E --> F[Publish batch] --> G[History, marked Imported]
```
| Step | Rule |
|---|---|
| Declare | Admin confirms no rehab, medical or psychology results; screen says the system cannot check |
| Pre-filled template | Athlete ID, name, date of birth for chosen rosters or athletes (optionally deactivated). Audited; warns it holds personal data |
| Map | Each old test to a Ready test and version; a different or unknown method needs a new organisation test, not comparable unless declared |
| File | CSV or XLSX; file rules as 11.6, up to 10,000 rows per batch |
| Match | **Athlete ID only.** Never by name; never creates athletes. Name or birth date mismatch warns |

| Column | Required | Rule |
|---|---|---|
| athlete_id | Yes | |
| athlete_name, date_of_birth | No | Mismatch warning only |
| date_performed | Yes | YYYY-MM-DD; not future or before birth |
| unit_[measure] | Yes | Test unit or listed conversion |
| method | Yes | As mapped |
| m…_t… or m…_counted | Yes | Trials or counted value |
| cond_[code], body_mass_kg, weight_class, event, level | No | |
| round_label, tested_by, source_note, comment | No | Text only |
| duplicate_action, duplicate_reason | In preview | |

Rating: one column per criterion. Skinfolds: `m1`-`m8` in guide order; missing site gives "Cannot calculate". Body fat: method required.

| Blocks a row | Warns | Duplicate |
|---|---|---|
| Unknown athlete or unmapped test; bad date; unsupported unit; wrong format or out of range; missing required measure; ambiguous date | Younger than age limit; difference beyond unusual limit; unknown method; name or birth date mismatch | Same athlete, test and date as an existing result or row: Skip or import separately with reason. **Never overwrite** |

**Imported results:** marked **Imported** with batch, file, row, importer and time; "Individual trials not available" if only a counted value; never invented trials or zeros. Age from date of birth on the test date; other details from the file or profile history for that date, **never current values**. Benchmark reading only if a set was effective then. Nothing visible until the batch is published; one notice per athlete per batch. Retry never duplicates. Admin may correct or void one, or **undo a batch** (lists affected corrections and baselines; needs reason).

| Imported results appear in | Never in |
|---|---|
| All results, History, charts (distinct point), personal best, baseline if chosen, unusual-check comparison, roster progress and latest results, export | Rankings, overall scores, roster top athletes, rounds, sessions, attendance, load, Session Results |

---

## 14. Formulas and calculation rules
Units in formulas are base units after conversion.

### 14.1 People
| ID | Rule |
|---|---|
| F-01 Age | Completed years from date of birth to the date in question |
| F-02 Age group | Group containing age on [age-on day and month] of the test year (current year for roster and centre rankings) |

### 14.2 Counted value (per athlete, test, measure, side)
Only **valid** trials are used.
| ID | Rule | Calculation |
|---|---|---|
| F-03 | Best | Maximum when higher is better; minimum when lower is better. Undefined for None or Target range (GAP-04) |
| F-04 | Last | Last valid trial entered in order |
| F-05 | Mean | Sum of valid trials ÷ number of valid trials (rounding: GAP-12) |
| F-06 | Median | Middle valid trial. The even-count case is not defined (GAP-12) |
| F-07 | Sum | Total of valid trials |

"Latest" for single-attempt built-in tests is that attempt. DT-10 records the fourth reach after three practice reaches.

### 14.3 Test calculations
| ID | Calculation | Formula | Notes |
|---|---|---|---|
| F-08 | BMI | body mass (kg) ÷ [height (m)]² | Height and mass of the **same date** |
| F-09 | Fat mass | body mass × body fat % ÷ 100 | **Same measurement** |
| F-10 | Fat-free mass | body mass − fat mass | Same measurement |
| F-11 | Sum of skinfolds | Sum of all eight sites | Any missing: "Cannot calculate" |
| F-12 | Waist-to-hip ratio | waist ÷ hip | Same unit |
| F-13 | Per body mass | value ÷ body mass (kg) | Body mass by F-18 |
| F-14 | Ratio / Difference | A ÷ B / A − B | Between measures of one test. Divide by zero: GAP-13 |
| F-15 | Side difference | Left against right | Sign, absolute or percentage not defined (GAP-14) |
| F-16 | Sum / Average of measures | Σ / Σ ÷ n | Within one test |
| F-17 | Rating average | Σ criterion scores ÷ number of criteria | 1 decimal; compared with benchmarks at 1 decimal |

Any missing input gives **"Cannot calculate"**, never zero and never a partial sum.

| ID | Rule |
|---|---|
| F-18 Body mass used | Latest **published** body mass on or before the test date, **no more than 30 days old** (30 days included; 31 excluded), shown with its date. Otherwise none. Stored at publish; a newer mass does not change it; correcting the result reapplies the rule. **Temporary: the 30-day limit has no source** |

Worked example: body mass 60.0 kg, body fat 15% → fat mass 9.0 kg, fat-free mass 51.0 kg.

### 14.4 Change and comparison
| ID | Rule |
|---|---|
| F-19 Change | Latest value − comparison value, in the measure's unit, between **comparable** results only |
| F-20 Previous | Latest earlier comparable published result, even if before the selected period |
| F-21 Baseline | The one current baseline per athlete and comparable series. None: "No baseline set", never substituted. Latest is baseline: "This is the baseline" |
| F-22 Personal best | Best counted value per comparable series by direction, including imports; excludes voided and restricted. For no-direction, target-range and rating measures it is not defined (GAP-15) |

**Change wording and status (this release)**
| Case | Wording | Overview status |
|---|---|---|
| Directional, improved | e.g. "0.09 s faster than 4.62 s on 12 Jan" + "We can't yet tell if this is a real change." | Better direction (not confirmed) |
| Directional, declined | "slower" / "lower" etc. + caveat | Worse direction (not confirmed) |
| Equal | Same value | Same value |
| No direction or target range | Up / Down / Same value | No direction (equal: Same value) |
| Rating | Up / Down / Same value | Which count it joins is not defined (GAP-16) |
| Percentage measure (body fat) | "Down 1 percentage point" | Anthropometry only |
| No earlier result | | First result |
| Method or version break | | Not comparable |
| Baseline chosen, none set | | No baseline set |
| Latest is baseline | | This is the baseline |
| Two sides, opposite directions | Both sides shown | Mixed |
| Two sides, one changed | Both shown | The changed side's status |

Every change names the earlier value and date. Symbols and words, never colour alone. Unconfirmed changes use no good or bad colour.

**HELD (PM-44):** "Better by", "Worse by", "Within test noise", "within normal test variation" and noise bars must not appear anywhere, even when typical error is stored `[PRF-14]`. For the reviewer (model analysis assuming normal, independent, equal errors): a 1× typical error limit would label about 48% of unchanged comparisons as changed; 2× about 16%; 2.8× about 5%.

### 14.5 Overview counts and Missing
| ID | Rule |
|---|---|
| F-23 | Each test with a published result in the period gets **exactly one** status from its latest result (main measure). Status counts add up to the tests with results. Whether body measure tests are counted is not defined (GAP-17) |
| F-24 Last testing round | Latest **Closed** round that expected this athlete to do the test |
| F-25 Missing | That round has no published value for the athlete. Excused is not Missing. Listed and counted separately, with any not-tested reason |

### 14.6 Quality radar
| ID | Rule |
|---|---|
| F-26 Test position | Level reached ÷ number of levels, from the **main band** reading of the latest result in the period (level 1 lowest; centre is not a level) |
| F-27 Spoke | Simple average of test positions in that **primary** quality, labelled with the test count |
| F-28 Comparison | A spoke compares with previous or baseline only with the same tests, set version and population row |

Example: level 3 of 5 (60%) and level 2 of 4 (50%) give a spoke of **55%**.

### 14.7 Ranking maths
| ID | Rule |
|---|---|
| F-29 Order | By value in the better direction |
| F-30 Ties | Equal at stored precision share a rank; the next rank is skipped (1, 1, 3) |
| F-31 Test points | (athletes beaten + 0.5 × athletes tied with) ÷ (athletes ranked − 1) × 100 |
| F-32 Overall score | Σ(weight × points) ÷ Σ weights. Round **only the final score** to 1 decimal; equal shown scores share a rank |

Only athletes with a comparable result on **every** counted test are ranked **and** used in the calculation.

**Worked example** (equal weights, made-up values)
| Athlete | Sprint (points) | Broad jump | Pull-ups | Overall | Rank |
|---|---|---|---|---|---|
| A | 4.53 s (37.5) | 230 cm (100) | 9 (75) | 70.8 | 1 |
| C | 4.41 s (100) | 210 cm (25) | 8 (50) | 58.3 | 2 |
| D | 4.47 s (75) | 225 cm (75) | 6 (25) | 58.3 | 2 |
| E | 4.53 s (37.5) | 205 cm (0) | 12 (100) | 45.8 | 4 |
| F | 4.60 s (0) | 215 cm (50) | 5 (0) | 16.7 | 5 |

A's sprint: beat F (1), tied E (1) → (1 + 0.5) ÷ 4 × 100 = 37.5.

---

## 15. Where captured data appears
### 15.1 Data by surface
✔ shown · — not shown. Access rules in 2.4 always apply.

| Surface | Published session result | Draft or submitted | Imported | Not tested | Voided | Restricted | Rating | Body measure |
|---|---|---|---|---|---|---|---|---|
| Result entry, review | ✔ (this session) | ✔ | — | ✔ | marker | "Removed" | ✔ | ✔ if allowed to record |
| Session Results | ✔ | per PUB-09 | — | ✔ | marker | "Removed" | ✔ | ✔ |
| Performance Overview | ✔ | — | ✔ (see note) | Missing list | — | — | ✔ | — (charted in Anthropometry) |
| Test chart, History | ✔ | — | ✔ marked | marked date | — | — | ✔ | via Anthropometry |
| All results | ✔ | — | ✔ | ✔ | "Removed" | no entry | ✔ | ✔ |
| Anthropometry | — | — | ✔ | — | — | — | — | ✔ |
| Quality radar | ✔ with main band | — | ✔ if it has a reading (GAP-18) | — | — | — | only via main band on main measure | **never** |
| Round progress | ✔ linked only | Submitted status | — | ✔ | not counted | "Removed" | ✔ | ✔ |
| Rankings | ✔ rankable only | — (counted as waiting) | **—** | — | — | — | **—** | **—** |
| Roster Performance: progress, latest | ✔ | — | ✔ labelled | not "tested" | — | — | ✔ (no dot plot) | **—** |
| Roster Performance: top 5 | ✔ rankable | — | — | — | — | — | — | — |
| My Results | own ✔ | — | own ✔ | ✔ in All results | "Removed" | — | own ✔ | own ✔ |
| CSV export | current only | — | ✔ marked | — (GAP-19) | — | — | ✔ | if allowed |

Note: imported results appear in history, charts and personal best; Overview rules do not exclude them.

Note: an **Ad hoc** body measure (12.5) follows the "Body measure" column as a published result: All results, Anthropometry, history and charts, and My Results; labelled "Ad hoc · Nutrition"; never in Session Results, round progress or rankings.

### 15.2 What each event changes
| Event | Updates | Does not change |
|---|---|---|
| Publish | Everything in 12.2 | Earlier stored readings |
| Correct | All views use the new record; "Corrected"; baseline keeps pointing to it with the new value | Original kept in history |
| Void | Leaves trends, summaries, personal best, rankings, round counting; baseline becomes "No baseline set" | History |
| Remove and restrict | Content disappears everywhere | Other athletes' results |
| Import publish | History, charts, personal best | Rankings, rounds, sessions |
| New or earlier-dated benchmark | Later publications | Stored readings, until Admin re-check |
| Athlete detail correction | Age recalculated; re-evaluation offered | Stored readings and variants with values |
| Typical error added | Stored only in this release | Everything visible |
| First unusual limit | Measure rankable; flagged past results leave rankings | Profile and athlete view |
| Age group change | Later ranking groups, profile label | Benchmarks, radar |
| Baseline change | Comparisons and flags for all viewers; earlier baselines kept | Results |
| Roster membership change | Roster rankings and tab use current members; round list flagged only | Past session pages |
| Athlete deactivated | Leaves roster and centre rankings | Session and round rankings; history |

Live values (changes, personal best, radar, rankings) are calculated from current published data. Rankings are not stored and show "as of". Stored: results, trials, snapshot, readings, baselines.

---

## 16. Graph catalogue
### 16.1 Rules for every graph
- Published results only (plus imports where stated); voided points are not drawn; restricted never.
- Dates sit on a **real, proportional time axis**.
- One unit and one value axis per chart; line and dot plots **need not start at zero** and label limits. **Column and bar charts of values start at zero.**
- Meaning never depends on colour alone (WCAG 2.1 AA aim). Every chart has a **table view** and works by tap.
- No forecast, fitted line, combined ability score, or another athlete's shape.

### 16.2 Catalogue
| ID | Graph | Type | Where | Who | Axes and series | Minimum data and states |
|---|---|---|---|---|---|---|
| GR-01 | Trend graph | Small line with points | Performance Overview; My Results | Staff; athlete own | Date × value; latest and current baseline marked | 1 result: one point |
| GR-02 | Test time chart | Line with points | Test detail chart | Staff; athlete own | Date × value | 0: empty + next scheduled date; 1: value only; 2: two points + difference; 3+: full |
| GR-03 | Benchmark bands on GR-02 | Labelled stepped bands | Test chart (on demand on phone) | Staff; athlete (main readings; no references) | Follows each result's stored reading; each step says why; one set at a time | Needs readings |
| GR-04 | Two-sided chart | Two lines, different markers | Test chart | Staff; athlete own | Left and right, with difference | As GR-02 |
| GR-05 | Context panels | Separate date-aligned panels | Test chart | **Staff only** | Body mass; training load (excluding private sessions), with load caveats | On demand; implies no cause |
| GR-06 | History graphs | One small line chart per test | History (Dates or Rounds) | Staff; athlete own | Real date axis; Rounds labels points by round | Table switch; phone: one chosen test above its list |
| GR-07 | Quality radar | Radar, one spoke per quality group | Overview; My Results | Staff; athlete own | 0 at centre to top level at edge; compare one other shape | 3+ spokes; fewer → GR-08; more than 8 on phone → GR-08 |
| GR-08 | Quality bars | Horizontal bars | Same place as GR-07 | Same | Same 0-100% scale | Fewer than 3 spokes or over 8 on phone |
| GR-09 | Body composition | **Stacked columns**, flat with rounded tops (cylinder look, **no 3D**) | Anthropometry | All staff; athlete own | Date × kg, **from zero**; fat-free bottom, fat top; total = body mass | 1: one column |
| GR-10 | Body fat % | Line with points | Anthropometry | Same | Date × % | 1: value only |
| GR-11 | Body mass; height | Line, **one chart each** | Anthropometry | Same | Date × kg; date × cm | 1: value only |
| GR-12 | Sum of skinfolds; waist-to-hip | Line, one chart each | Anthropometry | Same | Date × mm; date × ratio | 1: value only |
| GR-13 | Skinfold sites; girth sites | **Small multiples** (8 and 7 line charts) | Anthropometry | Same | Skinfolds share one scale | 1: value only |
| GR-14 | Sitting height, arm span, bone breadths | Latest value + small trend line | Anthropometry | Same | Date × cm | 1: value only |
| GR-15 | Body-measure benchmark range | Labelled shaded range on a line chart | Anthropometry | **Permitted staff only** | | Never athletes |
| GR-16 | Session composition | One stacked column per athlete (as GR-09 style) | Session Results | Staff; athlete own | This session only | **View trend** opens profile |
| GR-17 | Session site chart | "Chart of skinfold and girth sites"; **type not defined** (GAP-20) | Session Results | Staff; athlete own | This session only | |
| GR-18 | Session dot plot | Dot plot, one row per athlete | Session Results | **Staff only** | One value axis, better direction labelled | No minimum, **no positions**, one comparable group, genders separate; none for ratings or body measures |
| GR-19 | Ranking dot plot | Dot plot, one row per athlete **in rank order** | Rankings: session, round, roster, centre (per test) | **Staff only** | As GR-18 | Same athletes as table (5+); none for overall |
| GR-20 | Roster latest results | Dot plot | Roster > Performance | **Staff only** | As GR-18; separated by gender and comparable group | No positions; none for ratings or body measures |

**Not graphs:** round progress (status grid), overall ranking (table), roster testing progress (counts and lists), roster top 5 (ranked list), History table view.
**No graphs at all:** athlete ranking views, overall scores, whole-roster trends, athlete-to-athlete overlays.

### 16.3 Time chart rules `[CHT-01..12]`
| Topic | Rule |
|---|---|
| Lower is better | Axis **flipped** so up means better; header: "LOWER IS BETTER (higher on chart = faster)" (wording to match the unit) |
| Points | One per testing date using the counting rule; select for trials, conditions, session, reading, history. Several same-day results all accessible (GAP-21) |
| Lines | Join comparable results only. Method or version change **breaks** the line with a label; no change calculated across |
| Long gaps | Dashed beyond the chart gap length (default 180 days) |
| Markers | Current baseline, personal best (per comparable series), corrections, not-tested dates, imported (distinct shape). Earlier baselines on demand, labelled "Earlier baseline" |
| Phone first view | Results line; latest, current baseline, best; direction statement; method or version breaks. Bands, corrections, not-tested dates and staff panels on demand |
| Set as baseline | Admin, Coach, S&C on a result; confirmation names the baseline being replaced |
| Noise bars | **HELD** |

Sample marker use: ● result, ⚑ baseline, ★ best, ◇ imported.

### 16.4 Radar rules `[RAD-01..11]`
- A test counts only under its primary quality. **Body size and composition is never plotted.** Spoke order follows 4.2.
- Plotted only with a stored reading from a **main band** benchmark. Cut-off and target range are not plotted.
- **Missing is never zero:** no data means no spoke. **"Not on this chart"** lists each tested quality or test left out, with the reason.
- Selecting a spoke lists tests, results, dates, levels, benchmark source and version. Every spoke shows result dates.
- Comparison differs by line and marker style.
- Required text: **"Shows benchmark levels reached, not overall ability. The size of the shape has no meaning, and levels from different benchmarks may not be equally hard."**
- No area, total or overall value; no ranking or comparing athletes.
- Empty: "A quality profile needs level benchmarks. None apply to these results yet." Admin gets a link to Benchmarks.

### 16.5 Anthropometry rules `[ANT-01..08]`
- A profile section **separate from Performance**; monitors one athlete over time; never compares athletes.
- Header: latest value, date and change from previous comparable measurement for height, body mass, body fat %, sum of skinfolds, waist-to-hip.
- **Different methods are never joined** and no change is calculated between them; the method is named on the graph.
- Changes show **Up, Down or Same value** with amount, in neutral styling: no good or bad colour, rating, score or forecast.
- Selecting a point or column shows values, date and method. "Who measured" is staff only.
- Empty: "No anthropometric results yet."

---

## 17. Rankings
### 17.1 Scopes
| Scope | Value used | Population | Who sees |
|---|---|---|---|
| Session | That session's value | Listed athletes | Staff; athletes (limited) |
| Round | Latest published linked value in the round | Round athletes | **Staff only** |
| Roster | Latest (staff may switch to Best) in the period | Current members | Staff; athletes (limited, own age group) |
| Centre | Latest or Best in period (starts 12 months) | All active athletes | **Staff only** |

### 17.2 What can be ranked
| Included | Excluded |
|---|---|
| Published, comparable **session** results on Higher or Lower measures **with an unusual-result limit** | Ratings, body measures, composition, no-direction, target-range, load, attendance, wellness, medical, psychology; imported; voided; restricted; flagged-unchecked; stop-rule endings; missing (never placed last) |

Show **"n of m ranked"** (definition of m: GAP-22). A ranking changes nothing: no selection, availability or membership change. Wording names test and group, never "best athlete". The Athletes page has no ranking.

### 17.3 Grouping and filters
- **Gender is required** and never mixed.
- Filters: age group, weight class, event; sport on Centre (athletes who play it; results from any session). No separate sport ranking.
- Title states the group, ages and age-on date, or "All ages", ending "Latest result" or "Best result".
- Athletes missing a needed detail or without an age group are listed to staff as not in the group.
- **One comparable group** per ranking (e.g. "30 m sprint, timing gates"). Staff default: the group with most results; others are listed. Athlete: group of their own latest result.
- Deactivated athletes: out of roster and centre; stay in session and round.

### 17.4 Staff view
| Item | Rule |
|---|---|
| Minimum | **5 ranked**; else "Too few results to rank" |
| List | Top 10 including ties; full list on request |
| Columns | Rank, athlete, value, date tested, benchmark level (does not affect order) |
| Links | **Who is missing** (including outside the group) |
| Graph | Table or dot plot (per test only) |
| Messages | "Not ranked: no unusual-result limit set" (Admin: Set limit); "n results waiting to be checked"; "Provisional: n waiting" |
| Preview athlete view | Choose an athlete; shows exactly what they would see, including why nothing is available. Changes nothing |
| Phone | Filters behind one button; one card per athlete |

### 17.5 Athlete view `[ATV-01..10]`
| Rule | Detail |
|---|---|
| Which | Sessions they are listed in; current rosters. No round or centre rankings |
| Minimum | **8 ranked** |
| Names shown | **Top 3 places only.** If a tie would exceed 3 names, that tied group is not named. Own row always shown |
| Own data | Own value, level with scale and source, position |
| Never shown | Other athletes' values, levels, trials, profiles; full list; missing athletes; **any points or overall score, including own** |
| Overall | Overall position, plus own position on each counted test ("6th of 9") |
| Filters | None; own gender only; Latest result |
| Roster | **Own age group only**, never combined to reach 8; no age group: "A ranking isn't available for you." |
| Switches | Session on unless organisation switch off; roster **off** until Admin enables per roster. Off: tab hidden and server refuses |
| Session timing | Visible when no listed athlete's result for that test is waiting (not entered, draft, submitted, held), or the window closed. Overall waits for all counted tests. Before then: "The ranking will show when all results are in, or on [date] when entry closes." |
| Not ranked | "You don't have a result for this yet"; overall names only their own missing tests |
| Graphs | None |

### 17.6 Overall ranking
- Belongs to **one scored battery version**; available for a round or session using it, and for a roster by battery and period (and Centre for a scored battery).
- A session shows it only if it ran **all** counted tests. Minimum 5 complete athletes (athletes: 8).
- Incomplete athletes: staff see "Incomplete: x of y"; never scored zero.
- "Either of these": all ranked athletes use the same named alternative. A variant item counts only if all share the variant.
- Shows weights and **"Position within this group on these tests"**. Points and score: **staff only**.
- Never charted as progress or stored on the athlete. It shows order, not size of difference, and changes when the group changes.

### 17.7 Roster Performance tab (staff only) `[RPF-01..06]`
| Section | Content | Rules |
|---|---|---|
| Header | Test selector; **Open rankings** link for this roster; period 12 months | Athletes get nothing, by screen or API |
| Testing progress | "n of m tested" per selected test, with who has and has not | Published, including imported; missing is never zero |
| Latest results | One test; each current member's latest value and date; Table or dot plot (GR-20) | Separated by gender and comparable group; no positions |
| Top athletes | Top 5 with ties per gender | All roster ranking rules (minimum 5, limit, no imports, never ratings); otherwise state why |
| Never | Body measures, combined or "best athlete" score, group trend or overall chart | Changes nothing |

The 12-month period, imports in progress and latest results, and no body measures are **not yet confirmed (S78)**.

---

## 18. Screen-by-screen requirements
**Every screen:** loading skeleton; empty state with next action; error with Retry that keeps typed values; no access: "You don't have access to this." with no hint of hidden content; warn on unsaved changes; search, filters, count and paging on lists; status by text or shape as well as colour. Unusable actions are hidden, or disabled with a reason where helpful. Void, undo batch, retire and move need a reason and a confirmation naming what is affected.
**Phone first:** result entry, Session Results, test chart and all athlete screens. Others are desktop first and usable on phone.

### 18.1 Library set-up
| Screen | Shows | Actions | Empty or special states |
|---|---|---|---|
| SC-01 Overview | Tiles by role (To record, Entry closing, To publish, Requests, Benchmarks to approve); open rounds with published and unscheduled counts; own upcoming sessions with tests; Admin checklist (5.7) and built-in updates | Create test, battery, round; tile opens filtered list | View-only roles see open rounds |
| SC-02 Tests list | Tabs Built-in, Templates, Organisation, My drafts (includes drafts shared with a collaborator or validator). Row: name, domain, quality, unit, state, source or creator, used-in count | Create test; Copy; Use template; Admin: On/Off, Share | "You have no drafts." |
| SC-03 Test detail | Labels, method, equipment, conditions, measures, attempts, stop rule, cap, versions and comparability, batteries using it; source and "System default" on built-ins; Benchmarks panel (main per group, references); "How much results normally vary" panel (typical error and source) | Copy; New version; Make inactive; Add benchmark; Admin: sports on built-ins, typical error | Locked fields show a lock. No Delete when used |
| SC-04 Test builder (with N-01, N-02, N-04) | Type chooser; short or full form; rating scale and criteria grid; collaborators and validator | Save draft; Preview; Validate; Mark Ready | Missing items listed with links; similar names |
| SC-05 Batteries list | Tabs Built-in, Organisation, Mine. Row: name, sports, test count, overall on/off, state, version | Create; Copy; Share; Make inactive; Delete unused | Flag when holding an inactive test |
| SC-06 Battery builder | Details; ordered tests with station, rule, counted, weight, measure; counted tests by quality; variant panel with "Check an athlete" | Add test; Create new test; Save; Mark Ready | Reason why a row cannot count |
| SC-07 Benchmarks list | Name, type, measure, **source**, version, dates, state, Main or Reference; Private marker | New set; New version | |
| SC-08 Benchmark editor (with N-05) | Details > Rows > Check > Preview > Send; problems with row numbers | Add row; download template; upload | Source before rows; Send disabled with problems; earlier-date warning |
| SC-09 Benchmark review | All fields, rows, creator, changes from previous version; main conflict | Admin: approve as main or reference, reject, retire, re-check | Approved sets read-only |

**Benchmark row file (T3):** one file per set; set details typed on screen. Leading columns `sport,event,gender,age_from,age_to,weight_class,level`, then cut-off `comparison,value`; bands `band_order,band_label,from_value,from_included,to_value,to_included` (one row per athlete group per band); target `low,high`. Any error blocks the whole set.

### 18.2 Rounds, sessions, results
| Screen | Shows | Actions | Empty or special states |
|---|---|---|---|
| SC-10 Rounds list and create | Name, purpose, dates, lead, progress, state; four-step create | New; Copy; Edit (reason once Open) | Unresolved athletes with link to profile |
| SC-11 Round progress | Totals by pair status; athlete × test grid with legend; missing count; cell shows session, reason, excuse | Only missing; Add to session; Excuse; Close | Roster-change banner; ended-round reminder; existing matches to confirm |
| SC-12 Queues | To record: session, tests, done/total, closes in. To publish: ready, held, waiting days; unsubmitted drafts flagged after close | Record; Review | "Nothing waiting."; sorted by closing soonest |
| SC-13 Entry (with N-03, N-06, N-07) | As 11.3-11.5; Counts towards; Performed time | Save and next; Not tested; invalidate; comment; bulk absent; upload; add test; Submit; Submit and review | Availability banner; closed window: read-only + Request late entry |
| SC-14 Upload | Steps, preview table with file value, value saved in this session, status; error file | Keep value; Replace tick; Save n ready rows | Published rows: use Correct |
| SC-15 Review and publish | Flags, values, benchmark set and version, sport per row, held rows | Return; change sport; Preview as athlete; Publish n | Confirmation: count, benchmark, no unpublish |
| SC-16 Requests | Late entry and Corrections tabs; own status or Admin queue | Send; Approve; Reject | Unusual flag confirmation |
| SC-17 All results and detail | Filters; detail with values, trials, calculations, conditions, snapshot, body mass used, reading, recorder, publisher, source file, history; **View graph** | Correct or Request correction; Void; Re-evaluate; Remove and restrict; Move; Export CSV | Removed rows open nothing |
| SC-18 Import | Declare > Map > Upload > Check > Publish > Batches | Download template; error file; publish; undo batch | Section 13 |
| SC-19 Rankings (with N-08) | Section 17 | Filters; Latest/Best; Table/Dot plot; Show all; Who is missing; Preview athlete view | 17.4 messages |
| SC-20 Settings | Five tabs: tests; benchmarks and limits; age groups; ranking switches; restricted records | Section 5; restore | First-limit save shows how many past results are held. No suggested limit values |
| SC-21 Session Tests | Ordered tests, warnings, round labels | Add tests, Add battery, Fill from round, Save as battery, link changes | **No Tests section** on Psychology and Rehab sessions |
| SC-22 Session Results (with N-09) | Per test: conditions, athletes, values, trials, not-tested, status, level; tabs Results and Ranking; GR-16 to GR-18 | Profile link (staff); View trend | **Only this session:** no earlier values, best, trends or other rankings. Staff access follows Flow 1 and drafts follow 2.4. An athlete may open only sessions they are listed in, and sees own values and the athlete ranking only |

### 18.3 Athlete profile (staff, and athlete where stated)
| Screen | Shows | Notes |
|---|---|---|
| SC-23 Sport profile (with N-10) | Age; full date of birth (Admin and athlete only); age group per sport; main sport; event, weight class, level with from dates and history | "Date of birth missing: age groups and age-based benchmarks leave this athlete out." |
| SC-24 Performance Overview | Filters; status counts (select to filter); Missing; tests grouped by quality: latest value and date, change with earlier value and date, caveat, GR-01, level and benchmark source and version or "No benchmark"; position where rankings apply (battery or test, group, as of); radar GR-07/08; rounds attended; last tested | No combined score. No body measures. Empty: "No results yet" + next scheduled test |
| SC-25 Test detail chart | GR-02 to GR-05, table | Set as baseline (permitted roles). Anyone viewing may compare with an earlier baseline; this changes nothing |
| SC-26 History and All results | GR-06; table of tests × dates or rounds with markers; All results list with labels and source | Rounds view shows latest published per round; non-round results only under Dates, and the screen says so. All results includes Not tested and Removed; Removed has no value; restricted has no entry. All results stays a list, with **View graph** on each result |
| SC-31 Anthropometry | GR-09 to GR-15, header values, period filter, table view | All staff; athlete own without benchmarks or staff names. Phone: stacked in one column |
| Roster > Performance (N-11) | 17.7, GR-20 | Staff only |

Example History table:
```text
Test                    12 Jan     10 Jul        08 Nov
30 m sprint (s)         ⚑ 4.62     4.55 ↑*       4.53 ↑*
CMJ (cm)                ⚑ 31.0     Not tested    33.5 ↑*
* better direction, not confirmed   ◇ imported   — nothing recorded
```

### 18.4 Athlete screens (phone first, plain words)
| Screen | Shows | Never shows |
|---|---|---|
| SC-27 My Tests | Upcoming sessions soonest first; tests in order with own version and "How to do it" (instructions, safety note). Unsettled version: test name + "Your version will be confirmed at the session". Cancelled sessions drop off. Empty: "No tests scheduled." | Results, other athletes, staff notes |
| SC-28 My Results | Test list: latest value and date, change in plain words with earlier value, date and caveat, level with **What this means** (scale and source), GR-01; **Quality profile** (own radar); test chart; History; All results; "Compared with your previous result"; recorded body measures as own results, with no weight or BMI rating | Status totals, Missing list, body mass or load panels, drafts, staff names, correction reasons, references, baseline controls |
| Athlete anthropometry | Own SC-31 charts. The navigation path for athletes is not defined (GAP-23) | Benchmarks, others' data |
| SC-29 My Rosters | Current rosters with name and sport. Empty: "You aren't in a roster yet." | Past rosters |
| SC-30 My roster | **About** (coach and Team Manager names); **Teammates** (names only); **Rankings** (17.5) | Contacts, birth date, age group, attendance, results, profile links |
| Athlete Session Results | Own values, session anthropometry graphs, athlete ranking | Others' values, dot plots |

Leaving or deletion of a roster ends access at once, including old links; past session pages remain.

---

## 19. Edge cases
| # | Situation | Required behaviour | Ref |
|---|---|---|---|
| **People** | | | |
| E01 | No date of birth | Testing and publishing work; left out of age-based items; named to staff; recorder chooses variants with a reason | ASP-04, BAT-10 |
| E02 | Birthday between round start and session | Round shows expected variant; session applies its date and flags change | BAT-10 |
| E03 | Age 16 on test date, turns 17 before 31 Dec; groups 14-16 and 17-18 | Under-19 group (17-18) | AGE-05 |
| E04 | Age falls in a gap | "No age group"; no athlete roster ranking | AGE-04 |
| E05 | Two-sport athlete, roster sports match both or neither | Main sport; publisher may switch before publishing | ASP-06, 07 |
| E06 | Weight class missing | "No benchmark: weight class missing"; publish works | ASP-03 |
| E07 | Gender other than Male or Female, or missing | Prototype rule only (5.2); release OPEN | G1 |
| E08 | Date of birth or gender corrected | Age recalculated; re-evaluation offered; nothing changes until confirmed | PUB-08 |
| E09 | Athlete deactivated | Out of roster and centre rankings; stays in session and round; may receive imports | RNK-08, IMP-05 |
| **Tests and batteries** | | | |
| E10 | Custom test without range or instructions | Stays Draft | TST-04 |
| E11 | Two measures, no main measure | Cannot be Ready | TST-11 |
| E12 | Method changed after results | New non-comparable version; chart line breaks | TST-09, CHT-04 |
| E13 | Validated unused test edited while in a session | Back to Draft; recording blocked until revalidated | VAL-05 |
| E14 | Copy of a built-in test | Different, non-comparable; needs validation | BIT-03, VAL-01 |
| E15 | Battery holds an inactive test | Cannot be newly allocated | BAT-06 |
| E16 | Variant rows overlap, or athlete matches none | Save blocked / not expected or recorder chooses | BAT-04 |
| E17 | Test linked to football added to athletics session | Allowed | TST-15 |
| **Benchmarks** | | | |
| E18 | Second main set overlaps the same group | Blocked, naming conflict; may be a reference | BMK-07 |
| E19 | No matching row or no set effective on the date | "No benchmark"; publish works | BMK-08 |
| E20 | Set starts before approval | Warned; no change until Admin re-check | BMK-16, 17 |
| E21 | New version approved | Old readings unchanged | BMK-09 |
| E22 | Birthday changes benchmark age row between baseline and latest | Radar spoke shows no comparison, with reason | RAD-07 |
| **Sessions and entry** | | | |
| E23 | Add test to Rehab or Psychology session by API | Rejected | SCH-01, RHB-02 |
| E24 | Same test added twice | Blocked | SCH-02 |
| E25 | Remove test after a value exists | Blocked | SCH-05 |
| E26 | Session moved | Tests move; unmatched round links removed, staff told | SCH-05, RLK-09 |
| E27 | Session with results deleted | Blocked | SCH-08 |
| E28 | Session cancelled | Pairs return to Not scheduled | SCH-08 |
| E29 | Not Conducted but results exist | Keep with reason or void | SCH-09 |
| E30 | No supervisor can record | Warning at planning | SCH-03 |
| E31 | Two recorders edit the same row | Second stale save stopped; compare | REC-04 |
| E32 | Save fails, then another user signs in | Value hidden from them; sign-out clears | REC-20 |
| E33 | Value marked absent athlete | Flag for review; attendance unchanged | REC-08 |
| E34 | Value out of range, other rows valid | Other rows submit and publish | REC-15 |
| E35 | Window closes with flagged or empty rows | "Not entered, window closed"; raw value kept; late entry possible | REC-13 |
| E36 | All trials invalid or none valid | No counted value; record Not tested or correct (GAP-24) | REC-05 |
| E37 | Stop rule reached (flamingo) | "Ended early"; not ranked | REC-06 |
| E38 | Pose held 60 s | "At maximum"; ties share rank | 3A |
| E39 | V sit and reach negative value | Allowed | 3A |
| E40 | One of eight skinfolds missing | "Cannot calculate" | BIT-09 |
| E41 | Body mass 31 days old | Not used; "Cannot calculate" | REC-23 |
| E42 | Body fat without method | Not accepted | BIT-11 |
| E43 | First ever result | No unusual check; "First result"; can be ranked | UNU-08 |
| E44 | Real big improvement | Flagged; Keep value then publisher confirms | UNU-06, 07 |
| **Publishing and changes** | | | |
| E45 | Publish retried or double-clicked on import | No duplicates | IMP-20 |
| E46 | Upload targets a published result | Needs attention; use Correct | REC-11 |
| E47 | Void with a correction request waiting | Void immediate; request closes | PUB-12 |
| E48 | Current baseline voided | "No baseline set"; no auto replacement | PRF-13 |
| E49 | Baseline round for an athlete who already has one | Unchanged until confirmed | PRF-13 |
| E50 | Rehab result recorded by mistake, no injury case | Move unavailable; Remove and restrict | RHB-08 |
| **Rounds** | | | |
| E51 | Athlete joins roster after round created | Flagged, not added | RND-06 |
| E52 | Remove test with published results from open round | Reason; no longer expected; results stay | RND-07 |
| E53 | Same pair tested twice | Latest by time performed counts | RLK-04 |
| E54 | Two rounds match | Staff choose or None | RLK-02 |
| E55 | Link change on Closed round | Refused | RLK-08 |
| **Views and rankings** | | | |
| E56 | No benchmarks at all | No radar; trend graphs still work | RAD-03 |
| E57 | Only 2 radar qualities | Bars | RAD-06 |
| E58 | Previous result is older than the period filter | Still compared, with date | PRF-07 |
| E59 | Stopwatch and timing gate results in one roster | Never mixed | RNK-10 |
| E60 | 4 ranked (staff) / 7 ranked (athlete) | "Too few results to rank" | RNK-06, ATV-03 |
| E61 | Tie for 3rd among 9 (athlete) | Only first two places named + own row | ATV-03 |
| E62 | One result still held, window open | Staff "Provisional"; athlete sees nothing | ATV-07 |
| E63 | Roster has 9 in one age group, 5 in another | Only the 9 see a ranking; never combined | ATV-04 |
| E64 | Athlete removed from roster opens old link | Denied | MYR-03 |
| E65 | Imported value faster than all session values | On profile; not ranked | IMP-16 |
| E66 | Measure with no limit | Recorded and shown; not ranked, with reason to staff | UNU-09 |
| E67 | Rating 3.0 to 3.5 | "Up", never "Better by" | RAT-04 |
| E68 | Body fat by scan then by bioimpedance | Not joined; no change | ANT-05 |
| E69 | One anthropometric measurement | Values and one column; no trend | ANT-03 |
| E70 | Left improves, right declines | "Mixed" | PRF-10 |

---

## 20. Export, notifications, audit and non-functional
### 20.1 Results export `[EXP-01..06]`
- Roles: Admin, Coach, S&C Coach, Performance Analyst. Only from **All results**, following filters; no export from rankings or athlete screens. CSV.
- Current published only; imports marked. No drafts, submitted, replaced, voided, restricted, medical or psychology data. Body measures only if the user may see them.
- Columns: athlete_id, athlete_name, age_on_test_date, gender, sport, event, weight_class, level, test_name, test_version, method, measure, side, stage, counted_value, unit, date_performed, source, benchmark_set, benchmark_version, benchmark_level, round_name. One row per measure value.
- **Never** date of birth, staff names or trials.
- Before download: "Age on the test date is included, not date of birth. Once downloaded, the file is outside AMS control and can't be recalled." Audit: who, when, filters, record count.

### 20.2 Notifications (no result values)
| Event | Recipients |
|---|---|
| Tests added or changed in a published session | Athletes and supervisors (one summary per series action) |
| Entry closing soon | Session recorders |
| Unpublished after window: day 3, then weekly | Publishers |
| Late-entry request; decision | Admin; requester |
| Result published, corrected or removed | The athlete |
| Benchmark sent; approved or rejected | Admin; creator |
| Built-in test update | Admin |
| Imported batch published | Athletes in batch, one each |
| Result withdrawn to another area | Admin, without content |

A failed notice does not undo the action. Correction-request notices are not listed (GAP-25).

### 20.3 Audit
Actor, active role, time, old, new and reason for tests, batteries, benchmark sets, rounds, results, readings, scoring and access settings. **Append-only.** Restricted content is never exposed.

### 20.4 Stored data
| Entity | Key fields |
|---|---|
| Athlete sport profile | athlete, sport, event, weight class, level, from date; main sport and history |
| Test and version | labels, owner, state, source, protocol, counting, locks, comparability |
| Measure | version, unit, decimals, range, direction |
| Organisation test settings | on or off, sports, typical error and source, limit and advice note, history |
| Collaborator, validation, template origin | version, people, date, note, by creator |
| Battery and item | version, state, order, station, choices, group rules, counted, weight, measure |
| Benchmark set and row | source, version, dates, purpose, state, main; population, boundaries, level |
| Round, pair, link | purpose, window, lead, baseline; athlete, test, state, excuse; link method, who, when, reason, removed |
| Session test | session, version, order, added-after-start reason |
| Result, values, trials | time performed (date only for imports), session test, state, source, snapshot, not-tested reason, supersedes; counted values; trial, side, stage, valid; area |
| Reading | value, set version, row, level, time, re-evaluation link |
| Baseline | athlete, series, result, set by, time, current or earlier |
| Unusual check | result, trial, limit used, kept by and when, confirmed or returned |
| Requests; import batch and row | reason, evidence, decision; file, uploader, declaration, outcomes |
| Ranking settings; age lists and groups | period, switches; list, age-on date, name, ages |

No smallest worthwhile change, training start date or result attachments.

### 20.5 Non-functional
Phone support for recording and athlete views; desktop for all screens; loading, empty, error and denied states everywhere; WCAG 2.1 AA aim; minors' data encrypted in transit and at rest; results never hard-deleted. **Performance, volume and retention targets are not yet agreed.**

---

## 21. Gaps, held items and open reviews
### 21.1 Gaps found while consolidating
**Priority:** A = needed before build of that feature; B = can be settled during design. **Recommendations are proposals, not requirements.**

| ID | P | Gap | Recommendation |
|---|---|---|---|
| GAP-01 | B | The original sidebar tree omits Templates and Centre | Add both, as the screens do |
| GAP-02 | A | State after a benchmark is rejected | Return to Draft with the reason shown |
| GAP-03 | A | Which units each test type offers; no unit for calculated "per body mass" or for index or level results in some templates | Use the "natural units" column in 4.1.1; calculated units set by the system; confirm level and index when those templates are verified |
| GAP-04 | A | "Best" for no-direction or target-range measures; built-in "Latest" and DT-10 "fourth attempt" are not in the counting dropdown | Hide Best unless Higher or Lower; treat Latest as Last; treat DT-10 as one scored attempt with practice reaches in instructions |
| GAP-05 | A | Round purpose "Baseline" overlaps the "Baseline round" tick box | Remove "Baseline" from purpose; keep the tick box |
| GAP-06 | A | "Meets / Below" reads wrongly for "at most" cut-offs | Use "Meets" / "Does not meet" |
| GAP-07 | B | Wording for inside a target range | "Within range" |
| GAP-08 | A | Value outside every band when end bands are closed | Require open first and last bands |
| GAP-09 | A | Whether an athlete marked "Not expected" for age can still be recorded | Allow with a reason, flagged for review; centre safety rules apply |
| GAP-10 | B | When the "entry closing soon" reminder is sent | 2 days before close |
| GAP-11 | A | Base of a percentage unusual limit; behaviour when it is zero or negative | Percentage of the earlier value's absolute size; amount-only for measures that can be zero or negative |
| GAP-12 | A | Rounding and stored precision for mean, median and calculations (affects ties and benchmark edges) | Store at the measure's decimals, round half up, and use the stored value everywhere. For an even-count median, use the mean of the two middle values |
| GAP-13 | A | Ratio when the divisor is zero | "Cannot calculate" |
| GAP-14 | A | Side difference definition | Show left minus right with the sign and unit; no percentage in this release |
| GAP-15 | A | Personal best for no-direction, target-range and rating measures | None for no-direction and target range; for ratings use highest value, pending sports science view |
| GAP-16 | A | How a rating Up or Down counts in the Overview statuses | Count under "No direction", keeping Up/Down wording |
| GAP-17 | A | Whether body measure tests count in the Performance Overview totals | Exclude them, as they are charted only in Anthropometry |
| GAP-18 | B | Whether an imported result with a reading can plot on the radar | Include, labelled Imported in the spoke detail; confirm with sports science |
| GAP-19 | B | Whether Not tested records are exported | Exclude (export holds results) |
| GAP-20 | B | Chart type for the session skinfold and girth sites | Two horizontal bar charts per athlete (skinfolds mm, girths cm), from zero |
| GAP-21 | B | Which of several same-day results is the single chart point | The latest by time performed; others in point detail |
| GAP-22 | B | Meaning of m in "n of m ranked" | Athletes in the selected group, ranked or not |
| GAP-23 | A | How an athlete reaches their own Anthropometry (requirements say "their profile"; the athlete sidebar has no profile page) | An Anthropometry link inside My Results (as in prototype prompt 07d); no staff profile access |
| GAP-24 | A | Row with all trials invalid | Require a not-tested reason before submit |
| GAP-25 | B | Notices for correction requests and decisions | As late entry: Admin on request, requester on decision |
| GAP-26 | B | Medic ad-hoc body measure — not yet decided | No recommendation yet; Medic keeps session recording of body measures under `[REC-01]` meanwhile |

### 21.2 Held or unconfirmed
| Item | Status |
|---|---|
| S14: confirmed change labels and noise bars | **HELD** until sports science review and PM release |
| S78: roster Performance tab period, imports, no body measures | Not yet confirmed |
| G1: gender values | Open for release |
| S75: 30-day body mass limit | Accepted temporarily; needs sports science review |
| Name "Testing round" | Rename to "Testing Cycle" proposed, not decided |

### 21.3 Needed before release
| Review or work | Covers |
|---|---|
| Sports science | S14, body mass limit, built-in settings, quality groups, radar averaging, calculations, unusual limits, anthropometry methods |
| Content | Instructions, safety notes and decimals for built-in tests (**blocks release**) |
| Safeguarding | Minors in rankings and teammate names; body composition visibility to athletes and all staff; measuring consent |
| Privacy and legal | Minors' data, consent, export and templates, imports, athlete right to a copy, restricted records and backups |
| Rights | Fit India material; template names, audio and protocols; ISAK standard for anthropometry |
| Product decisions | Main sport edit rights; adult curl-up source; medical and psychology test homes |
| Dependencies | Flow 1 sessions and rosters, athlete sport profile, athlete portal. **Flow 1 changes still to make:** add test after start; allow limited rankings and teammate names; athlete pages in navigation; profile Performance reference; anthropometry visible to all staff and date of birth limits; rehab results restricted; no tests in Rehab sessions. Onboarding and athlete import need main sport and date-of-birth visibility |
| Quality | User testing (none yet); extra acceptance tests for sport profile history, calculations, stop rules, concurrent saves, round series, Added in error, Not Conducted, notices, audit and organisation isolation; performance targets |

### 21.4 Key risks
| Risk | Effect |
|---|---|
| No rankings or radar at launch | Built-in tests ship without limits or benchmarks |
| No availability check before Flow 2 | Staff must check availability outside AMS |
| Overall score or radar read as ability | Fixed wording; review needed |
| Rankings discourage athletes or are used for selection | Safeguarding review, switch off, no automatic action |
| Rehab or medical data entered by mistake | Session block, reminder, move, Remove and restrict, training |
| Unverified built-in settings and benchmarks | The organisation is responsible; sports science review recommended |

---

## 22. Sources
See `../sources_register.md`. PM-05, PM-07 to PM-51; INT-03 (Flow 1); EXT-24, EXT-25 (built-in test methods); EXT-10, EXT-11 (template names); EXT-22, EXT-26, EXT-27; EXT-28 to EXT-31 (area separation); EXT-32 (anthropometry standard search, snippet only).
Internal: `FRS_sports_science_library.md` v1.37, `handover_inputs_validations.md` v1.0, `screens_sports_science_library.md` v0.29, `assessment_default_library.md`.
**Model content in this document:** the gap list and its recommendations (21.1); the "natural units" column (4.1.1); the formula notation for counted values; the even-count median suggestion in GAP-12; and the change-labelling percentages in 14.4. Quality groups, built-in settings and template methods remain unverified proposals. All sample data is made up. Nothing has been tested with users.
- **PM** (2026-12-04, Option A): the Nutritionist records a body measure from the Nutrition check-up and it publishes into the Sports Science Library as an ad-hoc result; Admin may also record (2.3, 12.5). Source: `../prototype/prototype_update_prompt_08f_nutrition_round2_squad_plans_metric.md`, decision 7 and Part C.
- **Model** (2026-12-04): validation rules for ad-hoc body measures — the 30-day back-date limit and the 7-day correction window (12.5, 12.3) — and the GAP-26 interim note. Proposals; not reviewed by sports science, not tested with users.
