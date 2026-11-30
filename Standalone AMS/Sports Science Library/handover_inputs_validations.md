# Sports Science Library — Inputs, Validations and File Templates (v1.0, 2026-11-30)

> Handover companion to `FRS_sports_science_library.md` v1.36. The requirements win where they differ.
> Audience: Development, QA, Design, prototype.

**How to read**
| Mark | Meaning |
|---|---|
| **R** | Already in the requirements (IDs without the `SSL-` prefix) |
| **P** | Proposed in this document and **approved by PM-50** (limits, formats, columns, messages). The G1 gender rule is approved **for the prototype only** |
| Req | Y required; N optional; C required in some cases |

Text in quotes in the "Message" column is required wording only where marked **R**. All other messages are proposals.

---

## 1. Rules for every form and file
| # | Rule | Mark |
|---|---|---|
| C1 | Server checks everything the screen checks; hidden actions are refused | R ACC-01, NAV-03 |
| C2 | Errors show beside the field, say what to do and keep typed values | R (screen rules) |
| C3 | A stale second save is stopped; a failed save never looks saved | R REC-04 |
| C4 | Trim spaces. Names 2-100 characters (as athlete import) | P |
| C5 | Short text (reason, note, comment, source) up to 500 characters; instructions, safety note and level descriptions up to 4,000 | P |
| C6 | A reason is at least 5 characters | P |
| C7 | Test and battery names are unique among the organisation's non-inactive items of that kind; similar names are suggested while typing (R for the suggestion) | P |
| C8 | Dates show as DD MMM YYYY; typed dates use a date picker | P |
| C9 | Numbers: decimal point, no thousands separator; more decimals than the measure allows are rejected, not rounded | P |
| C10 | Missing is never zero | R REC-07, RAD-05 |
| C11 | Free-text fields near athletes warn: no medical or rehabilitation detail | R REC-14 screen, IMP-04; P for all comments |

**Common messages (P):** "Enter [field]." · "Use 2 to 100 characters." · "This name is already used." · "Give a reason." · "This changed since you opened it. Reload and compare." · "Not saved. Retry." · "You don't have access to this." (R screen rule)

---

## 2. Athlete details the library uses
Owned by athlete onboarding and import; shown here because the library depends on them.
| Field | Req | Type and rule | Editor | Mark |
|---|---|---|---|---|
| Athlete ID | Y | System-made, never edited; used for all matching | System | R IMP-05 |
| Date of birth | Y | Past date. Age 3-60 else warning (P, from import design). **Full date: Admin and the athlete only** | Athlete setup | R ASP-04 |
| Gender | Y | From the organisation's allowed list. **List not confirmed (O-I1)**; see G1 | Athlete setup | Open |
| Main sport | C | Required if the athlete plays a sport; one of their sports | Athlete setup; edit rights open | R ASP-05 |
| Event or position; weight class; level | N | Per sport, each with "from" date; history kept; from-date not in the future (P) | Admin, Coach, S&C | R ASP-01, 02 |

---

## 3. Settings (Admin)
### 3.1 Age groups
| Field | Req | Rule and message | Mark |
|---|---|---|---|
| List | Y | General, or one per sport (replaces general) | R AGE-03 |
| Group name | Y | Unique in its list (P) | R AGE-02 |
| Youngest, oldest age | N | Whole years, inclusive; blank = no limit; youngest not above oldest (P) | R AGE-02 |
| Age-on date | Y | Day and month; default 31 December | R AGE-05 |
Checks: overlap blocks saving, "These groups overlap: [A] and [B]." (P). Gap warns (R AGE-04). Before saving show how many athletes change group (R AGE-09).

### 3.2 Test settings (held per organisation)
| Field | Req | Rule | Mark |
|---|---|---|---|
| Built-in test on or off | Y | Turning off does not remove planned or past results (P) | R BIT-02 |
| Sports on a built-in test | N | Several; search only | R BIT-12 |
| Extra quality | N | Added inside a fixed group | R QUA-01 |
| Typical error | N | Number above 0, in the measure's unit (P); **source required**. Stored, **not used in this release** | R TST-07, PRF-14 |
| Unusual-result limit | N | Number above 0, as amount or percentage; optional "advised by". Without it the measure is not ranked | R UNU-01, 02, 09 |
| Chart gap length | Y | Whole days above 0; default 180 | P (default) |

### 3.3 Ranking settings
| Field | Rule | Editor | Mark |
|---|---|---|---|
| Athlete rankings, organisation | On or off; default on for sessions | Admin | R ATV-06 |
| Athlete roster ranking, per roster | Default **off**; warn if no age groups | Admin | R ATV-06 |
| Roster ranking period | Default **12 months**; whole months 1-60 (P) | Admin, Coach | R ATV-08 |

---

## 4. Tests
**Editors:** Admin, Coach, S&C Coach, Biomechanist, Performance Analyst (R TST-01). **States:** Draft > Ready > Inactive.

### 4.1 Common fields
| Field | Req | Rule | Mark |
|---|---|---|---|
| Test type | Y | Time, Distance or height, Count, Load, Score, Rating, Body measure. Locked after first result | R TST-14 |
| Name | Y | C4, C7 | R |
| Domain | Y | Physical performance; Sport skill and technique; Body measures. Set automatically for Body measure | R TST-14 |
| Primary quality | Y | One of 16 groups or an added quality | R 4.1, QUA-01 |
| Other qualities | N | Several | R 4.1 |
| Sports (events) | N | Several; none = General; search only | R TST-15 |
| Instructions | Y to be Ready | C5 | R TST-03, 12 |
| Safety note, equipment, start rule, distance or duration | N | C5 | R TST-03 |
| Allowed methods | N; C for timed or estimated tests | List; one is picked at recording (P for "C") | R TST-03 |
| Conditions to record | N | Each: name, free text or list, required yes or no (P for shape) | R TST-03, REC-03 |
| Age limits | N | Whole years; outside = "Not expected" warning | R TST-03, SCH-03 |

### 4.2 Measure fields (one or more)
| Field | Req | Rule | Mark |
|---|---|---|---|
| Measure name | Y | Unique in the test (P) | R TST-04 |
| Unit | Y | From a unit list by type (P): s, min:sec, cm, m, mm, count, kg, points, rating, %, kg/m², ratio | R TST-04 |
| Decimals | Y | 0-3 (P); rating criteria 0 (P) | R TST-04 |
| Valid range | Y for custom test to be Ready | Minimum below maximum; values outside are blocked | R TST-04, PUB-01 |
| Direction | Y | Higher, lower, target range, none | R TST-04 |
| Main measure | C | Required with more than one measure | R TST-11 |
| Trials planned | Y | Whole number 1-20 (P) | R TST-05 |
| Counting rule | C | Best, last, mean, median, sum; required if trials above 1 | R TST-05 |
| Sides, stages, splits | N | Splits state best run or each split's best | R TST-05 |
| Stop rule; result cap | N | Shows "Ended early", "At maximum" | R TST-05, REC-06 |
| Calculation | N | Ratio, difference, per body mass, side difference, sum, average, fat mass, fat-free mass | R TST-06 |

### 4.3 Extra by type (starting values may be changed)
| Type | Starts as | Extra inputs and checks | Mark |
|---|---|---|---|
| Time | s, lower, best | Format s or min:sec; timing method; value above 0 (P) | R 4.5 |
| Distance or height | cm, higher, best | Unit; measuring method | R 4.5 |
| Count | whole, higher, last | What is counted; time limit; 0 or more (P) | R 4.5 |
| Load | kg, higher, best | Maximum or estimated; repetitions used; 0 or more (P) | R 4.5 |
| Score | points, higher, best | Minimum, maximum, how points are given | R 4.5 |
| Rating | 1-5, higher, last | See below | R RAT-01..05 |
| Body measure | none, last | Unit; measuring method | R 4.5 |

**Rating inputs:** scale lowest and highest (whole numbers, 3 to 10 levels, **P**); one or more criteria (up to 20, **P**), each with a name (Y) and descriptions for lowest, middle and highest (Y), others optional (R RAT-01). With an even number of levels, either central level counts (R). Scores are whole numbers (**P**). Average = simple, one decimal (R RAT-02). Message (P): "Add a description for level [n]."

**Body fat % (DT-50):** value 1-70 % (**P**, an input check, not a health range); **method required** (R BIT-11); body mass from the same measurement for fat mass (R ANT-06).

### 4.4 Template, collaborators, validation, versions
| Input or action | Rule | Mark |
|---|---|---|
| Use template | Makes a draft; template itself cannot be allocated, recorded or benchmarked | R TPL-01..03 |
| Collaborator | Any staff; added by creator or Admin; edit and comment only | R COL-01 |
| Validator | Any staff; chosen by creator or Admin | R VAL-02 |
| Validate | Date set by system; note optional; own test shows "Validated by creator" | R VAL-03 |
| Mark Ready | Lists every missing field with a link; template-based, copied and custom tests need validation | R VAL-01 |
| Edit validated, unused test | Key change returns to Draft after a warning; recording blocked until revalidated | R VAL-05 |
| New version | Asks "Are results comparable?" (default No; Yes needs a reason and unchanged measures and units); needs validation | R TST-09, VAL-04 |
| Delete | Only a never-used test | R TST-10 |
Messages (P): "Needs validation." · "Complete: [fields]." · "This change removes validation. The test can't be recorded until it is validated again."

---

## 5. Test batteries
| Field | Req | Rule | Mark |
|---|---|---|---|
| Name | Y | C4, C7 | R BAT-02 |
| Description; sports (several); intended group | N | Sports are for search | R BAT-02 |
| Tests, in order | Y, at least 1 (P) | Ready only; each once | R BAT-02, 11 |
| Station, note | N | | R BAT-05 |
| Variant by group | N | Rows: gender, youngest, oldest, test; overlaps block saving; must say what happens if none match: not expected or recorder chooses | R BAT-04, 10 |
| Either of these | N | Recorder picks one | R BAT-04 |
| Overall ranking | N | At least 2 counted tests; weight above 0, equal by default; measure or side (left, right, average). No ratings, body measures or no-direction measures; each ranked measure needs an unusual-result limit | R BAT-09, UNU-09 |
Changing scoring on a used battery creates a new version (R BAT-07). No separate validation (R BAT-11). Delete only if unused (R BAT-06).

---

## 6. Benchmarks
**Draft:** Admin, Coach, S&C Coach, Biomechanist, Performance Analyst. **Approve, reject, retire, main:** Admin.

### 6.1 Set details
| Field | Req | Rule | Mark |
|---|---|---|---|
| Name | Y | C4 | R BMK-02 |
| Type | Y | Cut-off, bands, target range; Rating: cut-off or bands; Body measure: bands or target range | R BMK-13 |
| Source | Y | Before rows can be added | R BMK-02 |
| Version | Y | System-numbered (P) | R BMK-02 |
| Test, measure, comparable versions | Y | | R BMK-02 |
| Effective from | Y | May be before approval, with a warning | R BMK-02, 16 |
| Effective to | N | After "from" (P) | R BMK-02 |
| Age rule | C | Date age is calculated on; required if rows use age. Choices (P): test date, or a fixed day and month in the test year | R BMK-03 |
| Purpose; evidence note | N | Label only | R BMK-02, 07 |
| Main or reference | Y at approval | One main per measure and population | R BMK-05, 07 |

### 6.2 Rows
| Field | Req | Rule | Mark |
|---|---|---|---|
| Sport, event, gender, age from, age to, weight class, level | N | Blank = any; ages whole and inclusive (P) | R BMK-03 |
| Cut-off: comparison and value | Y | At least, or at most (P) | P |
| Bands: label, order, from, to, which edge is included | Y | Order starts at 1 = lowest level; no gaps or overlaps; every edge has one owner; open ends allowed on the first and last band (P) | R BMK-04 |
| Target range: low, high | Y | Low below high; both included (P). Outside reads "Below" or "Above" | R BMK-01 |
Rating averages compare at one decimal (R BMK-14). Check results show row and reason; **Send for approval** is disabled while any problem exists (R BMK-04). Messages (P): "Row [n]: overlaps row [m]." · "Row [n]: gap between [a] and [b]." · "Row [n]: value [x] belongs to two bands." · "Row [n]: same athlete group as row [m]."
Approval shows changes from the previous version (R BMK-12); rejection needs a reason (R BMK-05). Wording never says AMS verified values (R BMK-18). **Re-check past results** (Admin): set > preview > confirm (R BMK-17).

---

## 7. Rounds, sessions and links
| Field | Req | Rule | Mark |
|---|---|---|---|
| Round name | Y | C4 | R RND-01 |
| Purpose | Y | List: Baseline, Periodic, Other (**P**) | R RND-01 |
| From, to | Y | To not before from (P) | R RND-01 |
| Round lead | Y | A staff member | R RND-01 |
| Athletes | Y, at least 1 | From rosters or individually; list saved at creation | R RND-06 |
| Tests or batteries | Y, at least 1 | Ready; variants worked out per athlete; unresolved listed | R RND-02 |
| Baseline round | N | Admin, Coach, S&C only | R PRF-13 |
| Change once Open | | Reason required | R RND-07 |
| Excuse a pair | | Reason required | R RND-03 |
| **Add tests to session** | | Upcoming session the user may edit; not Psychology or Rehab; each test once; Ready only | R SCH-01, 02 |
| Warnings | | Age limit, equipment, already scheduled, nobody can record | R SCH-03 |
| Add after start | | Reason required; labelled | R SCH-06 |
| Round link | | Automatic for one match; staff choose if several; change or remove needs a reason | R RLK-01..09 |
Required text when adding tests: "For performance assessment only, not rehab or return-to-play testing." (R RHB-04). Label: "Counts towards: [round]" (R).

---

## 8. Recording, publishing and corrections
### 8.1 Result entry
**Window:** session start to 7 days after session end (R REC-12).
| Field | Req | Rule and message | Mark |
|---|---|---|---|
| Conditions | C | Required ones per station, changeable per athlete. Missing blocks publishing | R REC-03, PUB-01 |
| Method | C | From allowed list; another method needs the matching test | R REC-03 |
| Trial value, side, stage | Y or Not tested | Format and range: "Must be [min]-[max] [unit]" | R REC-05, PUB-01 |
| Minutes and seconds | C | Separate boxes; seconds 0 to below 60 (P), decimals allowed | R REC-19 |
| Rating score per criterion | Y | Whole number on the scale (P) | P |
| Time performed | Y | Defaults to session start; only within session start and end | R REC-22 |
| Invalid trial | N | Reason required | R REC-05 |
| Ended early; At maximum | N | Where the test has a stop rule or cap | R REC-06 |
| Not tested reason | C | Absent, Not available to test, Declined, Pain or discomfort, Equipment, Time, Other | R REC-07 |
| Comment | N | C5, C11 | R screen |
| Body mass | System | Latest published, 30 days or less; else "Cannot calculate" (temporary) | R REC-23 |

| Check | Effect | Message |
|---|---|---|
| Outside range or wrong format | Needs attention; blocks publish | "Must be [min]-[max] [unit]" (R pattern) |
| Unusual result | Warning; Correct or Keep value | "This result is unusual for this athlete. Please check it." (R UNU-05) |
| Value for athlete marked missed | Flag for review | "Marked absent. Check." (P) |
| Fewer trials | Flag, allowed | "[n] of [m] trials" (P) |
| Entry closed | Read-only; **Request late entry** | R REC-13, 14 |
| Always, until availability exists | Notice | "Availability is not checked" (R REC-10) |

### 8.2 Review, requests and removal
| Action | Who | Inputs and checks | Mark |
|---|---|---|---|
| Submit | Recorder | Valid and Not tested rows; flagged rows may stay | R REC-15 |
| Return | Publisher | Reason required | R PUB state |
| Change sport on a row | Publisher | Only the athlete's sports, before publish | R ASP-07 |
| Publish | Recorder, round lead, Admin | Preview of benchmark and athlete view; unusual flags confirmed | R PUB-02, 03 |
| Late-entry request | Recorder | Reason and evidence required; evidence JPG, PNG or PDF up to 10 MB (**P**); no medical detail | R REC-14 |
| Correct | Publisher in window | New value, reason | R PUB-05 |
| Correction request | Publisher after window | Current, proposed, reason; Admin approves or rejects with reason; one waiting | R PUB-07, 10 |
| Void | Publisher | Reason | R PUB-06, 12 |
| Remove and restrict | Whoever may void | Confirmation; no medical explanation stored | R RHB-09 |
| Restore | Admin | Reason and confirmation it is not rehab, medical or psychology data | R RHB-15 |
| Set, change, clear baseline | Admin, Coach, S&C | One current per comparable series; audited | R PRF-12 |

---

## 9. File templates
### 9.1 Rules for all files (P unless marked)
| Rule | Detail |
|---|---|
| Formats | XLSX, or CSV (UTF-8). XLSX: one sheet per test. CSV: one test per file |
| Size | Up to 5 MB and 5,000 data rows; one past-results batch up to 10,000 rows |
| Header | Row 1 holds fixed column codes; do not rename, add or remove. A hidden template version, session and test version are checked on upload |
| Shape | **One row per athlete per test** (past results: per athlete, test and date, R IMP-04) |
| Repeated values | One column per measure, side, stage and trial: `m1_t1`, `m1_t2`, `m1_left_t1`, `m2_stage1_t1`. A "Guide" sheet (XLSX) or guide file (CSV) names each code and unit |
| Calculated values | Never uploaded; AMS calculates them |
| Time | min:sec measures as `m:ss.ss` (text); seconds as a number |
| Spreadsheet safety | Cells starting with = + - @ in text columns are treated as plain text; downloads escape them |
| File errors | Wrong type, too big, old template, changed headers or wrong session: whole file refused with the reason |

### 9.2 T1 Session results (download from the session)
| Column | Filled by | Req | Rule |
|---|---|---|---|
| athlete_id | System | Y | Match key (R REC-11) |
| athlete_name | System | | For reading only; never used to match |
| attendance | System | | Read only |
| method | User | C | Allowed list |
| cond_[code] | User | C | One per required or optional condition |
| m…_t… (value columns) | User | C | As 8.1 |
| not_tested_reason | User | C | From the list; not together with values |
| invalid_trials | User | N | `t2: reason; t3: reason` |
| ended_early, at_maximum | User | N | Y or blank |
| performed_time | User | N | HH:MM within the session; blank = session start |
| comment | User | N | C5, C11 |

Made-up sample (30 m sprint, 2 trials):
```csv
athlete_id,athlete_name,attendance,method,cond_surface,m1_t1,m1_t2,not_tested_reason,invalid_trials,ended_early,at_maximum,performed_time,comment
ATH-0001,A. Sample,Present,Timing gates,Indoor,4.58,4.53,,,,,07:20,
ATH-0002,B. Sample,Absent,,,,,Absent,,,,,
ATH-0003,C. Sample,Present,Timing gates,Indoor,45.9,,,,,,,
```
**Preview results:** Ready · Needs attention (with reason) · Will replace (unticked by default). A published result is never replaced (R REC-11). An empty row is ignored. Saving creates **drafts only**. Row messages: "Needs attention: must be 3.00-9.00 s" · "athlete not in this session" · "use Correct" (R screen) · "Enter a value or a not-tested reason, not both." (P)

### 9.3 T2 Past results (Admin)
Flow: download pre-filled template > map old test to a Ready test > declare no rehab, medical or psychology results > upload > preview > publish batch (R IMP-02, 03, 10, 14, 21).
| Column | Req | Rule |
|---|---|---|
| athlete_id | Y | R IMP-05 |
| athlete_name, date_of_birth | N | Pre-filled; only to warn of a mismatch (R IMP-21) |
| date_performed | Y | `YYYY-MM-DD` (P); not future or before birth (R IMP-06, 07) |
| unit_[measure] | Y | Test unit or a listed conversion (R IMP-07) |
| method | Y | As mapped |
| m…_t… or m…_counted | Y | Trials or counted value; required measures (R IMP-04, 06) |
| cond_[code], body_mass_kg, weight_class, event, level | N | R IMP-04, 12 |
| round_label, tested_by, source_note, comment | N | Text only |
| duplicate_action, duplicate_reason | C | Chosen in preview: skip, or import separately with reason (R IMP-08) |

**Conversions (P, the whole list):** m↔cm, cm↔mm, kg↔g, lb→kg, inch→cm, min:sec↔s.
**Rating:** one column per criterion; average calculated. **Skinfolds:** `m1`…`m8` in the order of the guide; sum calculated; a missing site gives "Cannot calculate". **Body fat:** method column required.
Made-up sample:
```csv
athlete_id,athlete_name,date_of_birth,date_performed,unit_m1,method,m1_counted,weight_class,event,source_note
ATH-0001,A. Sample,2010-03-14,2026-01-12,s,Timing gates,4.62,,Sprint,Old register
```
**Preview:** Ready · Needs attention · Possible duplicate · Skipped, with error file (R IMP-10). Retrying never duplicates (R IMP-20).

### 9.4 T3 Benchmark rows
Set details are typed on screen; the file holds rows only. One file per set.
| Type | Columns (after sport, event, gender, age_from, age_to, weight_class, level) |
|---|---|
| Cut-off | comparison (`at_least` or `at_most`), value |
| Bands | band_order, band_label, from_value, from_included (Y/N), to_value, to_included (Y/N): **one row per athlete group per band** |
| Target range | low, high |
Made-up sample (lower time is better, so level 1 is the slowest):
```csv
sport,event,gender,age_from,age_to,weight_class,level,band_order,band_label,from_value,from_included,to_value,to_included
Athletics,,Female,15,16,,,1,Level 1,4.90,N,,
Athletics,,Female,15,16,,,2,Level 2,4.50,N,4.90,Y
Athletics,,Female,15,16,,,3,Level 3,,,4.50,Y
```
Any error blocks activation of the whole set (R BMK-04). The editor shows one line per athlete group (screen SC-08); the file uses one line per band so every edge is explicit.

### 9.5 T4 Results export (CSV, from All results)
**Who:** Admin, Coach, S&C Coach, Performance Analyst (R EXP-01). Current published results only, following filters (R EXP-02, 03).
**Columns (P):** athlete_id, athlete_name, age_on_test_date, gender, sport, event, weight_class, level, test_name, test_version, method, measure, side, stage, counted_value, unit, date_performed, source (Session or Imported), benchmark_set, benchmark_version, benchmark_level, round_name. One row per measure value.
**Never:** date of birth, restricted, medical or psychology data (R EXP-04, 05). No staff names or trials (P). Notice before download and audit (R EXP-06).

---

## 10. Rankings and display filters
| Input | Rule | Mark |
|---|---|---|
| Scope | Roster, session, round, centre (staff) | R RNK-01, 12 |
| Gender | Required; no "All" | R RNK-05, 13 |
| Test or scored battery; comparable group | One group per ranking | R RNK-10, OVR-01 |
| Age group, weight class, event; sport (centre) | Optional filters | R RNK-05, 13 |
| Latest or best | Staff only switch; shown in title | R RNK-11 |
| Period (roster, centre) | Starts 12 months | R ATV-08, RNK-14 |
| View | Table; dot plot for staff per-test | R RNK-15 |
Minimums: staff 5, athletes 8 with only top 3 named (R RNK-06, ATV-03). Messages: "Too few results to rank" · "Not ranked: no unusual-result limit set" · "Provisional: n waiting" (R).

Performance filters: period, sport, quality, compare with Previous (default) or Baseline (R PRF-01, 07). Required wording: "We can't yet tell if this is a real change." · "No baseline set" · "This is the baseline" · "No benchmark" · "Cannot calculate" (R). **Do not show** "Better by", "Worse by", "Within test noise" or noise bars (R PRF-14).

---

## 11. Decisions and open items
| ID | Outcome |
|---|---|
| G1 Gender values | **Open for release.** Prototype only: sample athletes are Male or Female; an athlete with another or no value matches only "any gender" benchmark rows, is left out of rankings and is named to staff. Needs its own decision with safeguarding and legal input |
| G2-G8 | Approved (PM-50): rating scale and whole-number scores; cut-off direction; round purpose list; file rules and columns; text and number rules; 180-day chart gap; export columns |
| S76, S77 | Confirmed (PM-50) |
| Main sport edit rights | Open; belongs to athlete setup |

## Sources
See `../sources_register.md`. PM-07 to PM-50; INT-03 (Flow 1). Internal files: `FRS_sports_science_library.md` v1.35, `screens_sports_science_library.md`, `../import_design.md` v0.1 (name length, age range, gender proposal). Items marked **P** began as model proposals with no external source; PM-50 approved them. All sample data is made up.
