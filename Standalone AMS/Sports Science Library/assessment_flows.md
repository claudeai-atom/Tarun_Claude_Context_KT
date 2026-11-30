# Standalone AMS — Assessment Flows and Athlete Performance Profile (v0.3, 2026-11-29)

> Part of the **Sports Science Library**. Build requirements: `FRS_sports_science_library.md` (it wins where this file differs).

Status: **draft for PM review.** Builds on `assessment_foundation.md`, `assessment_default_library.md` and `FRS_flow1_training_and_attendance.md` (Flow 1).
**Confirmed (PM-07):** five labels; medical and psychology separate; default tests wanted.
**Confirmed (PM-08):** tests may be added after a session starts, with reason and label; 7-day entry window with Admin-approved late entry (period to be reviewed in use); flipped axis for lower-is-better (still to be checked with coaches); athletes see benchmark levels; rankings of top athletes by roster, session and assessment; all test data on the athlete profile with overall tests and changes; a session shows only that session's data.
**Confirmed (PM-09):** athletes see top athletes' names and positions plus their own position, for the sessions and rosters they are involved in; athletes get a **My Rosters** page; an **overall ranking across several tests** is needed; staff can **create test batteries**; ready-made tests are built into the system, based on the research.
**Everything else here is [PROPOSED]**, including ranking rules, the overall scoring method and page contents. Open decisions are used as assumptions (section 2) so the flows can be complete. Scope: performance, sport skill and basic body measures.

---

## 1. The whole flow
```mermaid
flowchart TD
  subgraph SETUP["A. Set up (occasional)"]
    A1[Athlete sport profile] 
    A2[Tests] --> A3[Batteries]
    A2 --> A4[Benchmark sets, optional]
  end
  subgraph SCHED["B. Schedule"]
    B1[Testing round, optional] --> B2[Add tests to sessions]
  end
  subgraph REC["C. Record"]
    C1[Enter trials or CSV] --> C2[Submit]
  end
  subgraph PUB["D. Check and publish"]
    D1[Review flags] --> D2[Publish ready rows]
  end
  A1 --> B1
  A3 --> B1
  A2 --> B2
  B2 --> C1
  C2 --> D1
  A4 --> D2
  D2 --> E[E. Athlete profile: results and change over time]
```

## 2. Assumptions to confirm
| ID | Assumption | From |
|---|---|---|
| AS-1 | A test can hold several measures and trials | AF-1 |
| AS-2 | Benchmark types: cut-off, bands, target range, plus own history | AF-2 |
| AS-3 | Admin approves organisation benchmark sets | AF-3 |
| AS-4 | Testing rounds exist and are optional | AF-4 |
| AS-5 | Athlete sport profile exists | AF-6 |
| AS-6 | Rankings are per test and **overall within a scored battery** (section 9). The overall score ranks a group; it is not an ability score. No selection or retention list | PM-08, PM-09 |
| AS-7 | All staff see published performance results (FR-ACC-03); roles limit actions | AR-B2 |
| AS-8 | No Guardian role; athlete sees own published results | PM-05 |
| AS-9 | Testing may run before Flow 2, with a visible "availability not checked" notice | AR-B8 |

## 3. Who can do what
Roles are fixed; nothing here creates a new role. "Round lead" is a staff member named on a round.

| Action | Who |
|---|---|
| Turn on default tests; edit athlete-wide settings | Admin |
| Create or copy a test, build a battery (draft) | Admin, Coach, S&C Coach, Biomechanist, Performance Analyst |
| Make a test available to the whole organisation | Admin |
| Create a benchmark set (draft) | Same as creating tests |
| Approve, set primary, retire a benchmark set | Admin |
| Edit athlete sport profile | Admin, Coach, S&C Coach |
| Create a round | Admin, Coach, S&C Coach, Performance Analyst |
| Add or remove tests in a session | Whoever may edit that session under Flow 1 |
| Record and submit performance and skill results | Assigned supervisors in Coach, S&C Coach, Biomechanist, Performance Analyst or Physio role; Admin |
| Record body measures | The above, plus Nutritionist and Medic **if assigned as supervisor** |
| Publish | A supervisor allowed to record, the round lead, or Admin |
| Correct a published result | Same as publish, with reason |
| See unpublished results | Recorders for that session, round lead, Admin |
| See published results | All staff; the athlete (own). Body composition: **open, AC-2** |
| See rankings | Staff: roster, session and round. Athletes: session and roster they are involved in, limited view (9.5) |
| Set up battery scoring | Whoever may edit the battery; Admin makes it organisation-wide |

Open: whether the person who records may also publish (assumed yes), and who may record maximal strength tests.

---

## 4. Flow A: Set up

### A0. Athlete sport profile (prerequisite)
Per athlete and sport: event or position, weight class, level, training start date. Each has a start date, so history is kept. All optional.
**Effect of a missing value:** a benchmark row that needs it does not match; the result shows "No benchmark: weight class missing". Testing is never blocked.

### A1. Enable a default test
1. Admin opens **Test library > Default tests**; filters by domain, quality, sport.
2. Opens a test: method, measures, trials, status.
3. **Enable.** Only signed-off tests can be enabled.
4. To change the method, **Copy**. The copy is a new test, not comparable by default.

| Case | Behaviour |
|---|---|
| Default not signed off | Not offered |
| Trials or counting rule left to the organisation | Must be set before the test is Ready |
| System releases a new version | Notify Admin. Adopt applies to future sessions only |

### A2. Create a test
| Step | User enters | Check |
|---|---|---|
| 1 Identity | Name; the five labels | Warn on similar names; medical and psychology domains not offered |
| 2 Protocol | How to do it; start rule; distance or duration; equipment; allowed methods; **conditions to record**; safety note; age limits | |
| 3 Measures | One or more: name, unit, decimals, valid range, better = higher, lower, target range or none | Range required |
| 4 Trials | Number; sides; stages or splits; counting rule per measure; stop rule; cap | Split rule: from best run or best of each split |
| 5 Calculations | From the fixed list, with inputs | Missing input shows "Cannot calculate" |
| 6 Preview | The entry row as a recorder sees it, with a sample value | |
| 7 Save | Draft or Ready | Ready needs all required fields |

Optional on any measure: typical error and smallest worthwhile change, each with source.

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Ready: required fields complete
  Ready --> Draft: unused only
  Ready --> Inactive: hidden from new use
  Inactive --> Ready
```
**After the first result:** method, units, direction, trials and counting rule are locked. A change creates **New version** and asks: "Are results from the old and new versions comparable?" Default **No**. "Yes" needs a reason and is limited to changes that do not alter measures or units. Wording and picture edits do not create a version. A used test is never deleted.

### A3. Build a test battery
**Entry points:** Test library > **Batteries > Create battery**; **Copy** on a built-in battery; or **Save these tests as a battery** from a session.

| Step | User does | System checks |
|---|---|---|
| 1 Details | Name; description; sport (optional); who it is for (age range, gender, level; all optional guidance) | Warn on a similar name |
| 2 Add tests | Search and filter by the five labels; add built-in or organisation tests; **Create new test** opens flow A2 and returns here | Only Ready tests; same test once |
| 3 Arrange | Drag to order; group into stations (optional); add a note per item | No automatic order advice until test order is validated |
| 4 Group rules | Per item, optional **variant by group** (each athlete gets one) or **either of these** (recorder picks one) | Every variant rule must say what happens to an athlete matching none |
| 5 Overall ranking (optional) | Switch on **Use for overall ranking**; choose which tests count, weights, and the measure or side used | Section 9.4 checks |
| 6 Preview | See the entry sheet, equipment list and how it resolves for a sample athlete | |
| 7 Save | Draft, or **Ready**. Share with organisation (Admin) | Ready needs at least one test; scored batteries need at least two counted tests |

```text
Create battery: Sprint and jump screen                        [Draft] [Mark Ready]
Order  Test                 Counts overall?  Weight  Measure used
 1     50 m dash            Yes              1       Time
 2     Sit and reach        No               -       -
 3     Push-up (variant)    Yes              1       Count
 [+ Add test]  [+ Create new test]
Overall ranking: ON   Counted tests: 2   Equal weights
```
| Rule | Behaviour |
|---|---|
| Built-in battery | Read-only; **Copy** to change |
| Editing a battery | Affects only later rounds and sessions. Existing ones keep what they had |
| Scoring changes after use | Make a **new battery version**; earlier overall rankings keep the old tests and weights |
| A test becomes Inactive | Battery is flagged; it cannot be newly allocated until fixed |
| Delete | Only if never used; otherwise Inactive |
| States | Draft > Ready > Inactive |

### A4. Set up a benchmark set
1. Choose type, measure, test version (and any comparable versions).
2. Enter **name, source** (required), purpose or scheme, effective from and to, age rule.
3. Add rows by hand, or **download template > fill > upload**.
4. System checks: units and range; direction; **gaps, overlaps, unclear edges**; duplicate population rows; band order.
5. Preview: "For a 15-year-old female, a value of X reads as ...".
6. Send for approval. Admin approves or rejects with reason.
7. Admin may mark it **primary** for a population and purpose.

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> InReview: send
  InReview --> Draft: rejected with reason
  InReview --> Approved: Admin
  Approved --> Retired: end date or replaced
```
| Case | Behaviour |
|---|---|
| Import has errors | Show row and reason; nothing is activated until all are fixed |
| Revision | **New version** from a copy. Published set is never edited |
| Two primaries would match one athlete | Blocked at approval |
| Coach's own reference | Saved as private, labelled with its source; not primary; shown only to its creator |
| No set exists | Testing and publishing work; reading shows "No benchmark" |

---

## 5. Flow B: Schedule

### B1. Create a testing round (optional)
1. Name; purpose (baseline, periodic, return check by performance staff, other); date window; round lead.
2. Athletes: rosters and individuals.
3. Batteries or tests. The system resolves group variants per athlete and lists anyone it cannot resolve.
4. Mark **This is a baseline** if so.
5. Save. The round shows **expected athlete x test** pairs, all "Not scheduled".

A round creates no sessions and books nothing.

### B2. Put tests into sessions
Every session belongs to a programme (Flow 1). A centre-wide testing day therefore needs a programme that includes those athletes; the person arranging it can create one.

1. Create or edit an **Upcoming** session (any type except Psychology). "Assessment/Testing" is available but not required.
2. **Tests > Add** tests or a battery; or **Fill from round** (shows pairs still missing for this session's athletes).
3. Set order. No automatic order warning until test order is validated.
4. System checks and shows one summary:

| Check | Result |
|---|---|
| Same test twice in one session | Block |
| Test not Ready or Inactive | Block |
| Psychology session | Tests section not offered; server rejects |
| Athlete outside the test's age limit | Warn; that athlete is marked "Not expected" |
| Required equipment or conditions | Show list |
| Athlete already has this test scheduled in the round | Warn |
| Supervisors who cannot record these tests | Warn: "No one assigned can record results" |

5. Save. Athletes see the tests on the session with how-to text. Flow 1 clash checks and notifications apply; a series sends one summary.

Series: "This session only" or "This and following" (FR-REC-04). Load collection stays as Flow 1 defines it; adding tests does not change it.

### B3. Changes
| Event | Behaviour |
|---|---|
| Edit time, venue or date before start | Tests move with the session |
| Session starts | Planned tests stay on the list; they cannot be removed or reordered once a value exists |
| Unplanned test is done after start | **Confirmed (PM-08):** a supervisor allowed to record, or Admin, may add it with a reason, labelled **Added after start**. Needs a Flow 1 change (section 13) |
| Athlete added after start | Gets rows for the session's tests |
| Athlete marked Added in error | Their results are set aside from views, history kept, reversible. If published, ask for confirmation |
| Cancelled, or deleted while Upcoming | Round pairs return to Not scheduled. Existing results cannot be lost, so a session with results cannot be deleted |
| Not Conducted, no results | Pairs return to Not scheduled |
| Not Conducted while results exist | Ask: keep results (reason required) or void them. No silent choice |

### B4. Round progress
```text
Round: Half-year testing, juniors      Window 05-16 Jan      Baseline: No
Athletes 24   Tests 8   Pairs 192
Published 121 | Awaiting publish 20 | Scheduled 31 | Not tested 9 | Not scheduled 11

Athlete        Sprint  CMJ   Broad   Grip   ...   Missing
A. Sample       Pub    Pub    Sub     Sch              2
B. Sample       NT     Pub    Pub      -               1
Pub published  Sub submitted  Sch scheduled  NT not tested (reason)  - not scheduled
```
Actions: filter missing; add missing pairs to a session; excuse a pair with a reason; close round (open pairs are listed first); copy round for the next cycle.
Round states: Planned > Open > Closed. Closing never deletes or edits results.

---

## 6. Flow C: Record

### C1. Open the session
Show: tests in order, method and conditions for each, athlete list, attendance beside each name, availability (or the notice **"Availability is not checked"** until Flow 2), and who else is recording.

### C2. Record conditions once
Per test: method, device, surface and other required conditions, once for the station, changeable per athlete. If the method differs from the test's allowed list, the recorder picks the matching test or version; values are not silently mixed.

### C3. Enter results
Two views: **By test** (station queue) and **By athlete**.
```text
30 m sprint | Timing gates | Indoor track            14 of 24 done
Athlete      Att.     Trial 1  Trial 2  Trial 3   Counted   Row
A. Sample    Present   4.58     4.53      -        4.53     Saved
B. Sample    Absent     -        -        -        Not tested: Absent
C. Sample    Present   45.9     [!] Out of range (3.00-9.00 s)
[Save and next]
```
| Rule | Behaviour |
|---|---|
| Save | Each value saves as entered. A failed save is shown and never looks saved |
| Invalid trial | Mark invalid with reason; kept, not counted |
| Sides and stages | Entered separately; calculations run automatically |
| Stop rule or cap | Choose "Ended early" (record what the test says) or "At maximum" |
| Fewer trials than planned | Allowed; counted value uses valid trials; row shows "2 of 3" |
| Not tested | Reason: Absent, Not available to test, Declined, Pain or discomfort (no details here), Equipment, Time, Other. Never zero |
| Attendance | Shown for context. Never creates or blocks a result by itself. A value for an athlete marked missed raises a flag |
| Two recorders | A second save on a changed row is stopped: reload and compare |
| Pain or injury | Send the user to the medical reporting route when it exists. No medical detail in assessment fields |
| Comment | Optional per row, visible on publish; the field warns against medical details |

### C4. Safety check
Judge availability **at the time the test was performed**, not at the time of entry.
| Status then | Behaviour |
|---|---|
| Fit | Normal |
| Restricted | Show permitted activity; recorder chooses test or skip, with reason |
| Unfit | Not expected; no value for a test performed after the status began. A value performed earlier can still be entered |

### C5. CSV or file upload
1. Download the session's template (athlete ID, name, one column per trial and condition).
2. Upload; preview every row as **Ready, Needs attention, or Will replace**.
3. Match on athlete ID only; never create athletes.
4. Replacing needs explicit confirmation. Ready rows save as drafts.
5. Source file is kept with the results.

### C6. Entry window
- Opens at session start. Default close: **7 days after session end** (setting; **confirmed PM-08**, to be reviewed after first use).
- Reminder before close. Server enforces it.
- **At close:** valid drafts stay and can still be submitted. Empty and flagged rows become "Not entered, window closed"; a flagged raw value is kept in history.
- **Late entry:** a recorder requests it with reason and evidence; Admin approves; the row opens for that entry only.

### C7. Submit
Submit rows that are valid or Not tested. **Flagged rows stay behind and do not hold up the others.** Submitted rows can be edited until published, then rechecked.

## 7. Flow D: Check and publish

### D1. Review
| Flag | Blocks that row? |
|---|---|
| Outside valid range or wrong format | Yes |
| Required condition missing | Yes |
| Value while athlete was Unfit | Yes |
| Large change from previous (threshold per measure, if set) | No; confirm as correct |
| Athlete marked missed but has a value | No; confirm |
| Fewer trials than planned | No |
| No matching benchmark (shows why) | No |

### D2. Publish
1. Choose one test or all with submitted rows.
2. Preview: rows ready and held; benchmark that will be applied; **view as athlete**.
3. Confirm. For each published value the system stores the reading: benchmark set version, row, band, or "No benchmark"; own-history comparisons.
4. Rows still held are listed and can be published later.
5. Athlete gets one neutral notice per publish action, with no values.

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> NeedsAttention: check fails
  NeedsAttention --> Draft: fixed
  Draft --> Submitted: valid or not tested
  Submitted --> Draft: returned with reason
  Submitted --> Published
  Published --> Superseded: corrected
  Published --> Voided: voided with reason
```

### D3. After publishing
| Need | Behaviour |
|---|---|
| Wrong value | **Correct:** new record, reason, original kept, marked "Corrected" |
| Wrong athlete or test | **Void** with reason; excluded from trends; athlete sees "Removed"; enter correctly as a new record |
| After entry window | Admin approval required |
| New benchmark version | Old readings unchanged. Optional **re-evaluate** with a preview, labelled, original kept |
| Athlete's date of birth or weight class fixed | Offer re-evaluation of affected results; never automatic |

---

## 8. Flow E: Athlete profile

### 8.1 Where
Profile > **Performance** tab (reserved in Flow 1, 12B). It stays hidden until assessments ship. It contains: **Overview**, **Test detail**, **History**, **All results**.
Filters in one row, applying to the whole tab: period (6 months, 1 year, 2 years, all), sport, quality, **compare against** (baseline or previous).

### 8.2 What "change in ability" means here
- Change is shown **per test**, grouped by quality.
- **No overall ability score.** *Changed by PM-20:* a radar chart by quality is added, using benchmark levels; see the requirements, section 10.3.
- A quality card may count its tests ("2 better, 1 within noise") and always lists them.
- The **overall summary** (8.4) counts tests; it is not a score.

### 8.3 Change labels
Direction-adjusted: "better" follows the test's direction.
| Situation | Label |
|---|---|
| Change no larger than typical error | **Within test noise** |
| Change larger than typical error | **Better by x** or **Worse by x** (add "above worthwhile change" if that value is met) |
| No typical error set | **x faster / higher / more** and "Noise not known". No colour judgement |
| Measure with no direction (height, mass) | **Up x** or **Down x** |
| Test method or version not comparable | **Not comparable** |
| Only one result | **First result** |

The rule comparing change with noise is a **placeholder for a sports scientist to confirm**.

### 8.4 Overview
All values below are **made up**.

**Overall summary** sits at the top and follows the filters:
```text
OVERALL (compared with baseline)
Tests with results 4 | Better 1 | Worse 0 | Within noise 0 | Noise not known 2
No direction 1 | Missing from last round 1 | Rounds attended 3 | Last tested 08 Nov 2026
```
Each test counts once, using its latest comparable result against the chosen comparison. "Not comparable" and "First result" are counted separately when present. Every count opens the tests behind it.

```text
PERFORMANCE - A. Sample                 Period [1 year]  Compare with [Baseline]
Last tested 08 Nov 2026 | Baseline 12 Jan 2026 | 3 of 4 tests in last round

SPEED                                                1 better
 Test         Latest    Since baseline        Trend (dated)    Benchmark (primary)
 30 m sprint  4.53 s    ▲ Better by 0.09 s    ·    ·   ·       Level 3 of 5
 lower=better 08 Nov    12 Jan: 4.62 s                          Sample Centre U17 F v2

POWER                                                noise not known
 CMJ, no arms 33.5 cm   2.5 cm higher         ·    ·   ·       No benchmark
              08 Nov    Noise not known

AEROBIC                                              not tested in last round
 Yo-Yo        Level --  Last: 10 Jul 2026     ·    ·   ○       --
              ○ Not tested: Equipment

BODY MEASURES (access per AC-2)
 Body mass    58.4 kg   Up 1.1 kg             ·    ·   ·       Not rated
```
- Every row shows date, value, unit, change and source of comparison.
- ▲ better, ▼ worse, ＝ within noise. **Symbol and words always; never colour alone.**
- A quality with no results is not shown. A test missing from the last round says so.
- Selecting a row opens Test detail.

### 8.5 Test detail: the main time chart
```text
30 m sprint | seconds | LOWER IS BETTER (axis flipped: higher on chart = faster)
Method: timing gates, standing start                 [Chart] [Table]

 4.40 |░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  Level 4 and above
 4.50 |------------------------------------------------   boundary 4.50
      |                                  ●4.55       ★4.53
 4.60 |   ⚑4.62 ─────────────────────────┴─────────────┘  Level 3
      |
 4.70 |------------------------------------------------   boundary 4.70
      +----+---------+---------+---------+---------+-----> real date scale
       Jan 26     Mar       May       Jul       Sep    Nov 26
       12 Jan                          10 Jul           08 Nov
 ⚑ baseline  ★ personal best (this comparable series)   │ point noise bar: ±0.05 s

 Context (same date axis, separate panels)
 Body mass kg     57.3 ........................ 57.9 .......... 58.4
 Weekly load      ▂▃▅▅▆▄▃▅▆▇▅▃   (Flow 1 staff-rated load; excludes private sessions)

 Latest: 4.53 s on 08 Nov
 vs previous (10 Jul)  0.02 s faster   = Within test noise (±0.05 s)
 vs baseline (12 Jan)  0.09 s faster   ▲ Better by 0.09 s
```
(The sketch shows layout, not exact point positions.)

| Element | Rule |
|---|---|
| Time axis | **True date spacing**, so a six-month gap looks like six months |
| Value axis | One unit only. Does not have to start at zero; limits labelled |
| Lower is better | Axis flipped so **up always means better**, stated in the header every time. Test with users (FL-Q4) |
| Points | One per testing date, the counted value. Selecting shows all trials, conditions, session, recorder, reading |
| Several results one day | All shown; the line uses the counting rule |
| Line | Joins comparable results only. Long gaps are dashed (gap length setting) |
| **Method or version change** | Line **breaks**, with a labelled marker "Method changed". Change is not calculated across it. Both stay visible |
| Not tested | Hollow marker on the date axis with reason |
| Corrected | Marked; history on selection. Voided points are not plotted |
| Benchmark bands | Faint labelled bands behind the line. **They step** when the applicable row changes (age band, weight class or set version), using the reading stored with each result. A step is labelled with the reason |
| Several benchmarks | One shown at a time, picker for others |
| No benchmark | No bands; the history still works |
| Noise | Vertical bar on points when typical error exists; legend states value and source |
| Baseline | Flagged. A newer baseline keeps the older flag and the user picks which to compare with |
| Personal best | Per comparable series only |
| Context panels | Separate small panels, **never a second value axis**. They show what happened, and claim no cause |
| Sides | Left and right as two labelled lines with different marker shapes, plus the difference below. No built-in asymmetry limit |
| Several measures or splits | One measure at a time, or stacked small charts with the same dates |
| Colour | Series colour is separate from status; shapes and labels repeat the meaning |

**By number of results**
| Results | Show |
|---|---|
| 0 | "No results yet" and the next scheduled date |
| 1 | Value, reading and date. No trend line |
| 2 | Two points and the difference. No "trend" wording |
| 3 or more | Full chart. No forecast and no fitted trend line in this version |

### 8.6 History (rounds side by side)
```text
Test (unit)          Jan 26 ⚑      Jul 26           Nov 26
30 m sprint (s)      4.62          4.55 ▲           4.53 ＝
CMJ (cm)             31.0          32.2 +1.2        33.5 +1.3
Yo-Yo (level)        14.2          14.6             Not tested
Body mass (kg)       57.3          57.9 +0.6        58.4 +0.5
Symbols compare with the previous comparable result.
```
This is the **table view** of the charts and the base for a later export. (The Yo-Yo level format is illustrative and needs verification.)

### 8.7 All results
**Every published test record of the athlete is available here** (PM-08).
| Part | Content |
|---|---|
| List | One line per result: date, test and version, session, round, counted value, unit, benchmark reading, change, status |
| Open a line | All trials including invalid ones, sides and stages, calculated values and inputs, conditions, athlete snapshot, who recorded and published, comment, correction history, attached file |
| Also listed | Not tested with reason; voided results shown as "Removed" (value not counted) |
| Filters and sort | Date, test, quality, round, session, status |

Drafts and held rows appear only after publishing. Psychology and medical assessments are not part of this tab (separate modules). Access rules still apply (body composition: AC-2). Where rankings are allowed, the rank position is shown beside the test (section 9).

### 8.8 Who sees what
| | Staff | Athlete |
|---|---|---|
| Published results, charts, history | Yes (AS-7) | Own |
| Drafts and held rows | Recorders, round lead, Admin | No |
| Benchmark levels, bands and source | Yes | **Yes (PM-08):** own reading, the levels and the source name |
| All results, trials and conditions | Yes | Own. Recorder names and correction reasons: open (FL-Q12) |
| Body composition | Open (AC-2) | Open. No weight or BMI rating |
| Training load context panel | Yes | Own load only (FR-LOAD-13) |
| Corrections history | Yes | "Corrected" or "Removed" label |
| Rank position | Yes (section 9) | Limited view by session and roster (PM-09, 9.5). Never another athlete's profile, values, trials or history |

Athlete wording is plain and neutral ("Faster than January"). Never "Fail". Phone first: one card per test, chart on tap, no hover needed.

---

## 9. Rankings
**Confirmed (PM-08, PM-09):** rank top athletes by roster, session and assessment (testing round), per test and overall. Detailed rules are **[PROPOSED]** unless marked.

### 9.1 Where rankings appear
| Where | Who is ranked | Value used | Athlete access |
|---|---|---|---|
| **Session** | Athletes on that session's list | The counted value **from that session only** | Yes, if on the list |
| **Testing round** | Athletes expected in the round | The published value for that round; if repeated, the latest | Not stated: staff only (FL-Q14) |
| **Roster** | Current roster members | **Latest** published value in the chosen period; staff can switch to **best** | Yes, if a current member |

### 9.2 Per-test ranking rules
| Topic | Rule |
|---|---|
| Unit of ranking | One test, one measure |
| Direction | From the test. Measures with no direction or a target range are **never ranked** |
| Never ranked | Body measures and composition; training load; attendance; wellness; medical or psychology data |
| Comparable only | Same test version or declared comparable method. Others are listed apart, unranked |
| Groups | Genders are **never** mixed. Staff filters: age range, weight class, event or position. The group is always written in the title. Rosters have no age group, so age comes from date of birth on the test date |
| Missing detail | "Not in this group: detail missing" |
| Which results | Published only. Corrected uses the latest record; voided is excluded |
| No result, or ended early by a stop rule | Not ranked and never placed last. Show "8 of 12 ranked" |
| Ties | Equal values at the test's stored precision share a rank; the next rank is skipped (1, 1, 3) |
| Minimum group | At least **5** ranked athletes, otherwise "Too few results to rank" |
| Staff list | Top 10 by default, including ties; full list on request |
| Benchmark | Shown to staff beside each value; it does not affect order |
| Wording | Name the test and group. Never "best athlete" |
| Effect | A ranking changes nothing: no selection, availability, roster or programme change |
| History | Calculated from current published results, with an "as of" time; past rankings are not stored in this version |
| Deactivated athletes | Left out of roster rankings; kept in past session and round rankings |
| Access | Checked on the server everywhere, including export and counts |

All values below are **made up**.
```text
30 m sprint | Female | Under 17 | Sample Roster | Latest in last 6 months     STAFF VIEW
8 of 12 ranked | as of 08 Nov 2026                            [Latest | Best]
Rank  Athlete     Value    Tested    Benchmark level
 1    C. Sample   4.41 s   08 Nov    Level 4 of 5
 2    D. Sample   4.47 s   08 Nov    Level 4 of 5
 3    A. Sample   4.53 s   08 Nov    Level 3 of 5
 3    E. Sample   4.53 s   02 Nov    Level 3 of 5
 5    F. Sample   4.60 s   08 Nov    Level 3 of 5
 ... 3 more
```

### 9.3 Why an overall ranking needs a method
Seconds, centimetres and counts cannot be added. Each test is first turned into points.

### 9.4 Overall ranking [method PROPOSED, confirm FL-Q10a]
**An overall ranking always belongs to one scored battery.** Without a fixed set of tests, athletes would be compared on different things. It is available for a round or session using that battery, and for a roster by choosing the battery and a period.

**Default method: group-position points.** For each counted test, among the athletes in the ranking:
`points = (number beaten + 0.5 x number tied with) / (athletes ranked - 1) x 100`
Best is 100, worst is 0, equal values get equal points; direction is applied. **Overall score = weighted average** of the test points, shown to one decimal. Equal shown scores share a rank.

| Rule | Behaviour |
|---|---|
| Who is ranked | Only athletes with a comparable published result on **every** counted test. Others show "Incomplete: 2 of 3" and are **never** given zero |
| Calculation group | Points are calculated among the ranked (complete) athletes only |
| Minimum | 5 complete athletes |
| Groups | Same gender and filters as 9.2 |
| Weights | Equal by default; shown on the ranking. Two similar tests count that quality twice, so the builder shows counted tests by quality |
| Counted tests | Only measures with a direction; no body measures |
| "Either of these" | Everyone ranked must have the same alternative; the viewer's chosen one is named. Others show Incomplete |
| Variants | Allowed in scoring only when all athletes in the ranked group get the same variant |
| Two-sided tests | The battery states left, right, or average of both |
| Roster results | Each test uses the athlete's latest (or best) result in the period; dates may differ and are shown to staff |
| Breakdown | Staff and the athlete (own row) can open points per test |

**Worked example (made-up values), equal weights, 5 female athletes:**
```text
            30 m sprint        Broad jump         Pull-ups          Overall  Rank
Athlete     value   points     value   points     value  points
A. Sample   4.53 s   37.5      230 cm  100        9       75         70.8     1
C. Sample   4.41 s  100        210 cm   25        8       50         58.3     2
D. Sample   4.47 s   75        225 cm   75        6       25         58.3     2
E. Sample   4.53 s   37.5      205 cm    0        12     100         45.8     4
F. Sample   4.60 s    0        215 cm   50        5        0         16.7     5
```

**Limits, shown on screen as "Position within this group on these tests":**
- It shows **order, not size of difference**: 0.01 s and 1 s can earn the same points.
- A score can change when someone else joins, leaves or is retested. **It must not be charted as an athlete's progress.** Progress comes from per-test changes (8.3).
- In small groups, one place is worth many points.
- It is not a measure of talent or overall ability, and no weighting has been validated.

**Later option: benchmark points** (each benchmark level carries points, as in the Rowing points tables). It stays steady when the group changes, but only works when every counted test has an applicable benchmark with points for every ranked athlete. No benchmarks are built in, so it is not the default.

The ranking stores nothing on the athlete record. Profile shows current position with battery, group and "as of" date.

### 9.5 What athletes see (PM-09)
*Outdated in places: PM-22 and PM-24 changed athlete ranking views (top 3 names, at least 8 ranked, no points or overall score). Follow requirements section 12.4.*
| Athlete sees | Athlete does not see |
|---|---|
| Names and positions of top athletes, per test and overall | Other athletes' values, points, benchmark levels, trials or profiles |
| Their own position, even outside the top; own value, benchmark level and position on each counted test; no points or overall score (PM-24) | The full list; who is incomplete or not tested; why |
| Sessions they are listed in; rosters they currently belong to | Other sessions or rosters; round rankings (FL-Q14) |

**Safeguards [PROPOSED, FL-Q15]:**
- Names shown = the smaller of **10** and **half the ranked group** (rounded down). With 10 or fewer athletes, a plain "top 10" would name everyone, including last place. If a tie would exceed the limit, that tied group is not named. The athlete's own row is always shown.
- Athletes cannot change filters, to prevent narrowing a group to identify others. They see their own gender group; staff set any default age range for the roster.
- Athletes see only the **latest** view for a staff-set period; sessions use that session only.
- Admin can switch athlete rankings off for the organisation, or for one roster.
- **Before use with minors: legal and safeguarding review.** Names and positions are other athletes' performance data.

```text
Overall: Sprint, jump and pull-up | Female | Sample Roster        ATHLETE VIEW
Position within this group on these tests | 8 ranked | as of 08 Nov 2026
 1   A. Sample
 2   C. Sample
 2   D. Sample
 4   E. Sample
 ...
 7   You            [Your position on each test]
```

### 9.6 My Rosters (athlete portal)
**Confirmed (PM-09):** athletes have a **My Rosters** page. Contents below are [PROPOSED].
| Level | Content |
|---|---|
| List | Rosters the athlete is a **current** member of: name, sport |
| Roster > About | Name, sport, coaches and Team Manager names |
| Roster > Teammates | Names only. No contact details, date of birth, attendance, load, availability or results (FL-Q16) |
| Roster > Rankings | Choose **a test** or **an overall battery**; limited view as in 9.5 |

| Case | Behaviour |
|---|---|
| No roster | "You aren't in a roster yet." |
| Removed from a roster | It disappears and access ends at once, including direct links. Past session pages stay |
| Roster deleted | Removed from the list |
| Fewer than 5 ranked | "Too few results to rank" |
| Rankings switched off | About and Teammates remain |
| Several rosters or sports | Each listed separately |

Phone first. Athletes cannot edit anything.

## 10. Session results view
**A session shows only its own data (PM-08).**
| Shown | Not shown |
|---|---|
| This session's tests, method and conditions | Results from any other session |
| Its athletes' results, trials, not-tested reasons and status | Previous values, personal best, trends or change over time |
| The benchmark level stored with each result | Progress in the wider round |
| Ranking per test among this session's athletes, and overall if the session ran **all counted tests** of a scored battery | Roster, round or all-time rankings |

- Change over time is on the athlete profile, which staff reach from the athlete's name.
- An athlete can open **only sessions they are listed in**. They see their own results, and the limited rankings in 9.5.
- Staff access to sessions follows Flow 1; drafts stay limited as in section 3.
- One exception: during checking (section 7), a "large change from previous" flag may show the previous value to the people checking. It is not part of this view.

## 11. Messages and notices
| Case | Message or notice |
|---|---|
| Out of range | "Value must be between {min} and {max} {unit}." |
| Late edit | "Entry closed on {date}. Request late entry." |
| Row changed | "This result changed. Reload and compare." |
| No benchmark | "No benchmark: {missing detail}." |
| Not comparable | "Method changed on {date}. Change isn't calculated across it." |
| Notices | Tests added to a session; entry closing; late-entry request and decision; results published or corrected (athlete); benchmark set awaiting approval. No values in notices |

All changes to tests, sets, rounds, results and readings are audited with actor, active role, time, old, new and reason.

## 12. Walk-through checks
| ID | Given / When | Then |
|---|---|---|
| FW-01 | One flagged row among 24 | 23 can be submitted and published |
| FW-02 | Window closes with a flagged row | Becomes Not entered; raw value kept; late entry possible |
| FW-03 | Athlete becomes Unfit the day after testing; value entered later | Accepted |
| FW-04 | Benchmark version replaced | Old readings unchanged; chart band steps from the new results |
| FW-05 | Timing changes from stopwatch to gates | Line breaks; no change calculated across |
| FW-06 | No typical error set | Plain difference, "Noise not known", no better or worse colour |
| FW-07 | Lower-is-better chart | Faster result plots higher; header says so |
| FW-08 | Same test added to a Psychology session by API | Rejected |
| FW-09 | Athlete opens another athlete's performance | Denied |
| FW-10 | Wrong athlete published | Voided; gone from trends; history kept |
| FW-11 | Results at 6-month and 1-month intervals | Spacing on the chart is proportional |
| FW-12 | Weight class missing | "No benchmark: weight class missing"; publishing works |
| FW-13 | Two athletes tie for first | Both rank 1; the next is 3 |
| FW-14 | Only 4 athletes have results | "Too few results to rank" |
| FW-15 | Request to rank body mass, or across genders | Not offered; rejected by server |
| FW-16 | An athlete has a faster time in another session | Session ranking uses only this session's value |
| FW-17 | The fastest value is unpublished | Not ranked until published |
| FW-18 | A result is voided | Removed from rankings and overall summary counts |
| FW-19 | Athlete opens a session they are not listed in | Denied |
| FW-20 | Session results view for an athlete with earlier results | No earlier values or change shown |
| FW-21 | Athlete requests a ranking for a roster they are not in | Denied |
| FW-22 | Athlete opens All results | Own published records with trials and conditions |
| FW-23 | Five-athlete worked example in 9.4 | Scores 70.8, 58.3, 58.3, 45.8, 16.7; ranks 1, 2, 2, 4, 5 |
| FW-24 | Athlete misses one counted test | Incomplete; not given zero; excluded from points calculation |
| FW-25 | Athlete views a group of 8 ranked | At most 4 names, plus own row |
| FW-26 | Athlete requests another athlete's value by screen or API | Not returned |
| FW-27 | Athlete removed from a roster opens its old link | Denied |
| FW-28 | Scored battery weights changed after use | New version; earlier rounds keep old weights |
| FW-29 | Body mass added to a scored battery | Cannot be counted |
| FW-30 | Create a battery and a new test inside the builder | Returns to the builder with the test added |

## 13. Changes needed in Flow 1
Not yet made. The Flow 1 requirements stay unchanged until the PM asks for the edit.
| Flow 1 item | Needed change | Driven by |
|---|---|---|
| Section 3.2 allowed actions | Allow adding a test to an Ongoing or Completed session, with reason | PM-08 |
| FR-ATH-03 ("no access to other athletes' records, rankings or staff notes") | Allow the limited ranking and teammate names in 9.5 and 9.6; everything else stays blocked | PM-09 |
| FR-PVT-05 / D14 | No change: private sessions have no tests or rankings, and teammates lists never come from them | - |
| Athlete view (12.1) | Add My Rosters | PM-09 |
| Sections 1.4 and 12B (Performance tab) | Point to the assessment documents | This file |
| FR-ATH acceptance tests (AT-24) | Keep: another athlete's record stays denied | - |

No change needed: FR-APG-04 (the Athletes page shows no ranking) and FR-LOAD-15 (load never ranks athletes).

## 14. Decisions
### Resolved
| # | Decision | From |
|---|---|---|
| FL-Q2 | Tests may be added after start, with reason and label | PM-08 |
| FL-Q3 | 7-day entry window; Admin approves late entry | PM-08 |
| FL-Q4 | Flip the axis for lower-is-better; still check with 3-5 coaches | PM-08 |
| FL-Q5 | Athletes see benchmark levels | PM-08 |
| FL-Q9 | Athletes see top athletes' names and positions, and their own, by session and roster (option 3) | PM-09 |
| FL-Q10 | Overall ranking across several tests is needed (**method still to confirm**) | PM-09 |

### Open
| # | Question | Default used |
|---|---|---|
| FL-Q1 | Confirm AS-1 to AS-5 and AS-7 to AS-9 | As listed |
| FL-Q6 | Body composition visibility (AC-2) | Not decided |
| FL-Q7 | Rule for calling a change real | Placeholder until a sports scientist confirms |
| FL-Q8 | May the recorder also publish? | Yes |
| FL-Q10a | Overall scoring method | Group-position points, equal weights, complete athletes only (9.4) |
| FL-Q11 | Ranking defaults: latest value, staff top 10, minimum 5, genders separate | As in 9.2 |
| FL-Q12 | Do athletes see recorder names and correction reasons? | Not decided |
| FL-Q13 | Session shows only its own data; athletes limited to their sessions; staff access as in Flow 1 | As in section 10 |
| FL-Q14 | Do athletes see testing-round rankings? | No (not mentioned in PM-09) |
| FL-Q15 | Limit athlete names to half the group, maximum 10 | Yes |
| FL-Q16 | Does My Rosters list teammates' names? | Yes, names only |

**Not covered:** other squad analysis, review reports, exports and NSRS, biomechanics, training library, selection or retention lists, offline mode (only a safe-save rule).
**Next:** requirements with IDs and acceptance tests, then screen-by-screen specs.

## Sources
See `sources_register.md`. PM-05, PM-07, PM-08, PM-09; INT-03 (Flow 1); `assessment_foundation.md` (EXT-10 to EXT-15 behind the model); `assessment_default_library.md` (EXT-24, EXT-25). The flows and profile layouts are design proposals; none has been tested with users or reviewed by a sports scientist.
