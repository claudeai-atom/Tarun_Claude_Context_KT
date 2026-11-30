# Sports Science Library — Screen Specification (v0.29, 2026-11-30)

> Part of the **Sports Science Library**. Build requirements: `FRS_sports_science_library.md` v1.37 (it wins where this file differs).

Audience: Design, Development, QA. Layouts are **text sketches showing content and order, not visual design**. All sample data is made up. Items tagged **[U#]** are screen proposals that the requirements do not set (list at the end). Nothing here has been tested with users.
Medical tests are deprioritised (PM-12): no medical testing screens are included.

---

## 1. Screen map
| ID | Screen | Sidebar path or place | Main users |
|---|---|---|---|
| SC-01 | Overview | SSL > Overview | Staff |
| SC-02 | Tests list | SSL > Tests | Staff |
| SC-03 | Test detail | from SC-02 | Staff |
| SC-04 | Test builder | from SC-02, SC-06 | Creators |
| SC-05 | Test Batteries list | SSL > Test Batteries | Staff |
| SC-06 | Battery detail and builder | from SC-05 | Creators |
| SC-07 | Benchmarks list | SSL > Benchmarks | Staff |
| SC-08 | Benchmark set editor and import | from SC-07 | Creators |
| SC-09 | Benchmark review and detail | from SC-07 | Admin; others view |
| SC-10 | Testing Rounds list and create | SSL > Testing Rounds | Staff |
| SC-11 | Round progress | from SC-10 | Staff |
| SC-12 | Results queues | SSL > Results | Recorders, Admin |
| SC-13 | Result entry | from SC-12 or session | Recorders |
| SC-14 | Session file upload | from SC-13 | Recorders |
| SC-15 | Review and publish | SSL > Results > To publish | Publishers |
| SC-16 | Requests | SSL > Results | Recorders, Admin |
| SC-17 | All results and result detail | SSL > Results > All results | Staff |
| SC-18 | Import past results | SSL > Results > Import | Admin |
| SC-19 | Rankings | SSL > Rankings | Staff |
| SC-20 | Settings | SSL > Settings | Admin |
| SC-21 | Session Tests section | Session (Flow 1) | Session editors |
| SC-22 | Session Results | Session (Flow 1) | Staff, athlete |
| SC-23 | Athlete sport profile | Athlete profile | Admin, Coach, S&C Coach |
| SC-24 | Performance: Overview | Athlete profile | Staff |
| SC-25 | Performance: Test detail chart | from SC-24 | Staff, athlete |
| SC-26 | Performance: History and All results | Athlete profile | Staff |
| SC-27 | My Tests | Athlete: SSL > My Tests | Athlete |
| SC-28 | My Results | Athlete: SSL > My Results | Athlete |
| SC-29 | My Rosters list | Athlete: My Rosters | Athlete |
| SC-30 | My roster: About, Teammates, Rankings | from SC-29 | Athlete |
| SC-31 | Anthropometry | Athlete profile | All staff; athlete (own) |

```mermaid
flowchart LR
  SC02 --> SC04 --> SC06
  SC06 --> SC10 --> SC11 --> SC21
  SC08 --> SC09
  SC21 --> SC13 --> SC15
  SC13 --> SC14
  SC18 --> SC24
  SC15 --> SC22
  SC15 --> SC24 --> SC25
  SC15 --> SC19
  SC29 --> SC30
```

## 2. Rules for every screen
> **Release hold (PM-44, SSL-PRF-14):** this release shows no "Better by", "Worse by", "Within test noise" or noise bars. Show the change with "We can't yet tell if this is a real change." A stored typical error is not used yet.
> Field rules and messages: `handover_inputs_validations.md`. Newer screens are in section 6A.

| State | Behaviour |
|---|---|
| Loading | Skeleton in the shape of the content |
| Empty | Say what appears here and give the next action, if the user has one |
| Error | What failed, what to do, **Retry**. Typed values are kept |
| No access | "You don't have access to this." No hint about hidden content |
| Unsaved changes | Warn before leaving |

- Buttons a user cannot use are hidden; where the reason helps, they are disabled with the reason.
- Server rules apply behind every screen. Status uses text or shape as well as colour.
- Destructive actions (void, undo batch, retire, move) need a reason and a confirmation naming what is affected.
- Phone first: SC-13, SC-22, SC-25, SC-27 to SC-30. Others are desktop first and usable on a phone.
- A persistent banner shows **"Availability is not checked"** on entry screens until availability exists.
- Every list has search, filters, a result count and paging.

Requirements: NAV-01..04, ACC-01..02, AUD-01..02, NFR-01..04, SEP-01..05.

---

## 3. Library screens
### SC-01 Overview
```text
Sports Science Library
[To record 3] [Entry closing in 2 days 1] [To publish 4] [Requests 2] [Benchmarks to approve 2]
Open testing rounds
  Half-year, juniors     121/192 published    11 not scheduled    [Open]
My upcoming sessions with tests
  Tue 07:00  Track   30 m sprint, CMJ                            [Open]
Quick actions: [Create test] [Create battery] [New testing round]
```
**Admin set-up checklist** (above the tiles until every item is dealt with; can be collapsed):
```text
Set up Sports Science Library
[done] Built-in tests turned on: 15 of 15
[ ] Age groups: none        > rankings can't filter by age; no athlete roster rankings
[ ] Unusual-result limits: 12 measures need one  > those aren't ranked
[ ] Typical error (optional)  > stored now, not used in this release
[ ] Main benchmarks: none   > no benchmark levels or radar
[ ] 4 athletes without date of birth  > left out of anything using age
[ ] Athlete roster rankings: off for all rosters  > athletes see none
```
Each line links to the screen that fixes it. Nothing is blocked.

Tiles show only what the role can act on; a tile opens the filtered list. Admin also sees built-in test updates and a link to **Settings**. View-only roles see open rounds.
Requirements: NAV-06, NAV-04.

### SC-02 Tests list
Tabs: **Built-in | Templates | Organisation | My drafts**. Templates show "Template, not validated" and **Use template**; drafts shared with a collaborator or validator appear in My drafts. Filters: test type, domain, quality, sport, result form, state.
Row: name, domain, primary quality, unit, state, source ("Fit India" or creator), used-in count.
Actions: **Create test**; **Copy**; Admin: turn built-in **On/Off**, **Share to organisation**.
Empty drafts: "You have no drafts."
Unshared tests appear only to their creator and Admin when choosing.
Requirements: BIT-01..08, QUA-01, TST-01, TST-08, TST-13.

### SC-03 Test detail
Sections: labels; method and equipment; conditions to record; measures (unit, direction, range, noise values with source); trials and counting rule; stop rule and cap; versions with comparability; used in batteries.
Built-in tests show **Source** and mark our settings **System default**. Admin can edit **Sports** here without copying the test (BIT-12).
Actions: Copy; New version; Make inactive. A used test has no Delete.
**Benchmarks** panel, on built-in and custom tests: the main set per population, references, and **Add benchmark** (opens SC-08 with this test filled in; no copy made).
**How much results normally vary** panel (Admin edits; others view): typical error, **source (required)**. Saving says: "Change descriptions, including past ones, will use this value. Results and benchmark levels won't change."
Locked fields show a lock and "Locked after first result. Create a new version to change."
Requirements: BIT-01, BIT-04, BIT-07..08, TST-07, TST-09..10.

### SC-04 Test builder
With more than one measure, a **Main measure** choice is required before Ready (TST-11).
**First step: choose the test type** (PM-31). The form then shows that type's fields (requirements 4.5). The rating criteria layout is not yet drawn. The sample below is a Time test.
```text
New test: what kind of test?
[Time] [Distance or height] [Count] [Load] [Score] [Rating] [Body measure]
```
**Short form** (after choosing a type; one measure):
```text
New test: Time
Name [            ]   Quality [Speed v]   Domain [Physical performance v]
Sports (optional) [Athletics x] [Football x] [+ Add]      none = General
Unit [seconds v]      Better is [Lower v] Allowed from [3.00] to [9.00]
Attempts [2]          Counted [Best v]
How to do it [                                            ]
[More settings v]                      [Save draft] [Preview] [Mark Ready]
```
**More settings**, or adding a second measure, opens the full steps: **1 Identity > 2 Protocol > 3 Measures > 4 Trials > 5 Calculations > 6 Preview**. Typed values carry over. Typical error is set afterwards on SC-03. Save draft at any step.
```text
Step 3 Measures                                               [Draft]
Name     Unit     Decimals  Min    Max    Better
Time     seconds  2         3.00   9.00   Lower
[+ Add measure]
```
- Domain offers only physical performance, sport skill and body measures.
- Similar names are listed while typing.
- **Preview** shows the real entry row; the user can type a sample value to see validation.
- **Mark Ready** lists every missing field with a link to its step.
- New version asks "Are results comparable with the old version?" (default No; Yes needs a reason).
- Drafts have **Collaborators** (creator, Admin), **Choose validator** and, for the validator, **Validate** with an optional note. **Mark Ready** lists "Needs validation". A validated test shows who and when, or "Validated by creator". These layouts are not yet drawn.
Requirements: TST-02..07, TST-09, TST-12, TST-14..15, RAT-01..05, TPL-01..03, COL-01, VAL-01..05.

### SC-05 Test Batteries list
Tabs: Built-in | Organisation | Mine. Row: name, sports, tests count, overall ranking on or off, state, version.
Actions: **Create battery**; Copy; Share (Admin); Make inactive; Delete only if unused. A battery holding an inactive test shows a flag.
Built-in shows Fit India ages 5-8 and 9-18; the adult battery is held (PM-38).
Requirements: BAT-01, BAT-06, BAT-08, BAT-11, BAT-12.

### SC-06 Battery detail and builder
```text
Sprint and jump screen                       [Draft]  [Save] [Mark Ready]
Details: name, description, sports (optional, one or more), intended group
#  Test            Station  Rule                  Counts  Weight  Measure
1  30 m sprint     A        -                     Yes     1       Time
2  Push-up         B        Variant by group      Yes     1       Count
3  Sit and reach   B        Either of these (2)   No      -       -
[+ Add test] [+ Create new test]
Overall ranking  (ON)     Counted by quality: Speed 1, Muscular endurance 1
```
- Add test opens a picker with the five-label filters; duplicates are disabled.
- Create new test opens SC-04 and returns with it added.
- Variant rule panel (made-up ages):
```text
Push-up: which version?
Uses gender and age in completed years on the session date.
Gender   Youngest  Oldest   Test
Female   9         18       Push-up (knees down)
Male     9         18       Push-up (full)
If an athlete matches none: ( ) not expected  ( ) recorder chooses
Check an athlete: [A. Sample v] on [date]  > Push-up (knees down)
```
Overlapping rows block saving. Age groups are not used here.
- Turning overall ranking on shows the method in one line and why a row cannot count.
- Changing scoring on a used battery shows "This creates version 2. Earlier rankings keep version 1."
Requirements: BAT-02..05, BAT-07, BAT-09..10, TST-13.

### SC-07 Benchmarks list
Filters: test, measure, type, purpose, state, source. Row: name, type, measure, **source**, version, effective dates, state, **Main** or **Reference** marker.
Actions: **New set**; New version. Private references appear only to their creator, marked "Private".
Requirements: BMK-01, BMK-02, BMK-10, BMK-11.

### SC-08 Benchmark set editor and import
Steps: **Details > Rows > Check > Preview > Send**.
```text
Rows            [Add row] [Download template] [Upload]
Gender  Age     Weight class  Level 1      Level 2      Level 3
Female  15-16   Any           >= (value)   ...
Check:  2 problems
  Row 4: ages 16-18 overlap row 3 (15-16)
  Row 7: boundary 16 belongs to two rows
```
- Source is required before Rows.
- Every boundary states which row owns the edge value.
- Preview: pick gender, age, weight class and a value; shows the matching row and reading.
- **Send for approval** is disabled while any problem exists.
Benchmarks apply to every test type, including Rating (PM-32). The rating and body-measure layouts are not yet drawn.
Requirements: BMK-02..04, BMK-13..15.

### SC-09 Benchmark review and detail
Shows all fields, rows, creator, and a **change comparison** with the previous version (BMK-12).
Admin: Approve **as main** or **as reference**; Reject (reason); Retire.
```text
Sample Centre U17 F, 30 m sprint, v2                     [In review]
Source: Centre standard, set by head of sports science (made up)
Population: Female, ages 15-16    Purpose: Squad review
Level  Meaning   Time
1      lowest    ...
5      highest   ...
Use as: (o) Main: saved levels, athlete view and radar
        ( ) Reference: staff can view; nothing saved
! A main set already covers Female 15-16: "...v1". Approving as main is blocked
  until it is retired or its population no longer overlaps.
```
Level 1 is the lowest. On a chart, staff may choose a reference, labelled **"Reference, not saved"**.
Approved sets are read-only. "Re-evaluate past results" opens a preview of readings that would change, labelled as re-evaluation. Re-evaluate is Admin only. A start date before approval shows a warning in the editor and at approval (BMK-16, 17).
Requirements: BMK-05..09, BIT-07, BMK-12.

### SC-10 Testing Rounds list and create
List: name, purpose, dates, lead, progress, state. Actions: New round; Copy.
Create: **Details** (name, purpose, window, lead; baseline choice for Admin, Coach and S&C Coach only) > **Athletes** > **Tests or batteries** > **Review**.
```text
New testing round                    1 Details > 2 Athletes > 3 Tests > 4 Review
1  Name | Purpose | From - To | Round lead | [ ] Baseline round (Admin, Coach, S&C Coach)
2  [Add rosters] [Add athletes]   48 athletes. This list is saved when you create the round.
3  [Add tests] [Add battery]      Expected versions use age on the start date.
4  192 expected results | 46 versions chosen | 2 athletes unresolved: date of birth missing [Fix]
                                                         [Create round]
```
The **Tests or batteries** step shows: "For performance assessment only, not rehab or return-to-play testing."
Review shows pairs count, variants resolved, and a list of unresolved athletes with the missing detail and a link to SC-23.
**Edit** (creator, lead, Admin) asks for a reason once Open and says published results stay. Closed rounds can only be viewed or copied.
Requirements: RND-01..02, RND-04..07, RHB-04, PRF-13, BAT-10.

### SC-11 Round progress
```text
Half-year, juniors | 05-16 Jan | Lead: Coach A | Open            (made-up data)
Pairs 192: Published 121 | Submitted 20 | Scheduled 31 | Not tested 7 | Excused 2 | Not scheduled 11
[Only missing]                                  [Add to session] [Excuse] [Close round]
Athlete      Sprint  CMJ   Grip   Missing
A. Sample    Pub     Pub   Sched  1
B. Sample    NT      Pub   -      1
```
Banner when rosters change: "2 athletes joined and 1 left these rosters since the round was created. [Review]" Nothing changes until someone chooses. After the end date: "This round has ended. Close it when ready." Every status uses a word or code with a legend. Selecting a cell shows session, reason or excuse. **Add to session** lists upcoming sessions the user can edit, containing those athletes. **Close round** lists open pairs first.
Requirements: RND-03..07.

---

## 4. Recording and publishing
### SC-12 Results queues
| Tab | Rows | Action |
|---|---|---|
| To record | Sessions the user can record: date, tests, done/total, closes in | Record |
| To publish | Submitted rows by session and test: ready, held, **waiting days** (counted from when entry closed or the row was submitted); drafts not yet submitted are flagged after close | Review |
Sorted by closing soonest. Empty: "Nothing waiting."
Reminders: 3 days after entry closes, then weekly, to those who may publish.
Requirements: REC-01, REC-12, PUB-02, PUB-09, PUB-13.

### SC-13 Result entry
```text
< Session: Tue 07:00 Track | Closes 24 Nov | Coach B also recording
[By test]  [By athlete]            ! Availability is not checked
30 m sprint   Conditions: Timing gates, Indoor  [Edit]     14/24 done
Athlete     Att.      T1     T2     T3    Counted  Status
A. Sample   Present   4.58   4.53   [ ]   4.53     Saved
B. Sample   Absent    Not tested: Absent                Saved
C. Sample   Present   45.9   ! Must be 3.00-9.00 s      Needs attention
[Mark 1 absent athlete as Not tested]
[Upload file]     [Submit 22 ready] [Submit and review] (2 will stay behind)
```
**Phone, By test** (one athlete and one trial at a time):
```text
< Tue 07:00 Track                      14/24 done
Closes 24 Nov | Availability is not checked      [Details v]
30 m sprint
A. Sample (Present)                         [<]  [>]
Done: [T1 4.58]  [T2 4.53]
Trial 3 of 3
[            ] s
[Not tested]  [More]                  [Save and next]
```
**Details** holds conditions and other recorders; it opens by itself if a required condition is missing. Two-sided or staged tests name the side or stage above the box ("Trial 2 of 3, Left"). **Save and next** goes to the next trial, then the next athlete. Times in minutes use two boxes: `[ 1 ] min  [ 25.4 ] s`. Submit actions sit on the athlete list, reached from the done count.

**By athlete** (all of one athlete's tests; same strip):
```text
A. Sample (Present)        2 of 4 tests done   [<]  [>]
1  30 m sprint          4.53 s            Saved
2  CMJ, no arms         Not tested: Time  Saved
3  Sit and reach        2 of 3 trials     Draft      [Continue]
4  Curl-up              Not started                  [Enter]
                                            [Next athlete]
```
Tests are listed in session order. **Enter** or **Continue** opens the same one-trial entry as above, with that test's conditions under Details; saving the last trial returns to this list. On desktop the list and entry sit side by side. The bulk absent action is in By test only.
| Element | Behaviour |
|---|---|
| Save state per row | Saving, Saved, **Not saved (retry)**. Unsaved values stay on the device for their author, with **Retry** or **Discard** |
| Leaving or signing out with unsaved values | Warning; signing out clears them. A rejected retry shows the reason |
| Mark absent athletes | Confirmation names them: "Mark these athletes as Not tested: Absent for 30 m sprint?" Only those without a value |
| Submit and review | Only for those who may publish; opens SC-15. Nothing is published yet |
| Trial menu | Invalidate with reason; mark Ended early or At maximum |
| Row menu | Not tested with reason; comment (warns against medical detail) |
| Unusual result | "This result is unusual for this athlete. Please check it." **[Correct]** **[Keep value]**. No earlier value, difference or limit. Kept rows read "Unusual, kept" |
| Stale row | "This result changed. Reload and compare." Shows both |
| Two-sided or staged tests | Grouped columns per side or stage |
| Body measures | Shown only to roles allowed to record them |
| Add test after start | Reason required; labelled Added after start |
| Window closed | Read-only, **Request late entry** per row |
Previous values are not shown on this screen.
Requirements: REC-02..10, REC-12..15, SCH-06..07, REC-16..21, PUB-01, UNU-04..08.

> **Time performed (PM-41, layout not yet drawn):** SC-13 shows "Performed: [session start]", editable per station or result within the session. Body mass used, with its date, shows in result detail (REC-22, 23).

### SC-14 Session file upload
```text
Upload results: Tue 07:00 Track                 Closes 24 Nov
1 [Download session template]    2 [Choose file]  results_tue.csv (made up)
3 Preview   Ready 20 | Needs attention 3 | Will replace 1          [Error file]
Row  Athlete    Test          File    Now saved   Status
 2   A. Sample  30 m sprint   4.53    -           Ready
 3   B. Sample  30 m sprint   4.20    -           Unusual: please check  [Keep value]
 7   C. Sample  30 m sprint   45.9    -           Needs attention: must be 3.00-9.00 s
 9   D. Sample  30 m sprint   4.61    4.66 draft  Will replace  [ ] Replace
 12  (ID 9999)  30 m sprint   4.70    -           Needs attention: athlete not in this session
 14  E. Sample  30 m sprint   4.40    published   Needs attention: use Correct
                                             [Cancel]  [Save 20 ready rows as drafts]
```
- Athletes are matched by ID only; none is created. Unticked replacements are left as they are.
- The sample shows only some rows. Each ticked replacement adds one to the Save button count.
- An unusual-result warning shows no earlier value. It does not make a row Needs attention.
- Nothing is submitted or published by uploading. The file is kept.
- "Now saved" shows only a value already entered in **this session**.
An upload cannot replace a published result; the correction action is used (PM-30).
Requirements: REC-11, UNU-05..06.

### SC-15 Review and publish
```text
30 m sprint | Tue session | 22 submitted
Flags: 1 unusual result (confirm) | 1 fewer trials | 3 no benchmark (weight class missing)
Athlete    Value    Benchmark (set, version)    Flag            [Return]
...
Held (not publishing): C. Sample  Out of range
[Preview as athlete]                                    [Publish 22]
```
Confirming an unusual result may show the earlier value here only. Preview as athlete shows exactly the athlete view. Confirmation states count, benchmark used and that unpublish is not available; errors are fixed by correct or void.
Requirements: PUB-01..04, BMK-08..09, SES-03.

### SC-16 Requests
Tabs: **Late entry | Corrections**.
**Late entry.** Recorder: **Request late entry** on a closed row (SC-13):
```text
Request late entry: A. Sample | 30 m sprint | Tue session
Entry closed 24 Nov
Reason     [                                   ]
Evidence   [Attach file or photo]              (no medical details)
                                   [Cancel]  [Send request]
```
Recorder sees: Waiting | Approved: enter now | Rejected, with reason. Admin queue:
```text
A. Sample | 30 m sprint | Tue session        Requested by Coach B, 3 days after close
Reason: Results sheet found late (made up)   Evidence: sheet.jpg
                                   [Reject (reason)]  [Approve: opens this row only]
```
**Corrections.** Requester: my requests with state. Admin: queue:
```text
30 m sprint | A. Sample | Tue 07:00 Track          Requested by Coach B
Published now   4.53 s
Proposed        4.58 s
Reason          Entered from the wrong lane sheet (made up)
! Unusual result: confirm                     [Reject (reason)]  [Approve]
```
- Until approved, everyone else sees the published value; the proposed value is shown only to the requester and Admin.
- From SC-17 after the window, publishers see **Request correction**; Admin sees **Correct**. A result with a waiting request shows "Correction requested" to them.
- **Void** and **Remove and restrict** stay immediate and close a waiting request.
Requirements: REC-14, PUB-07, PUB-10..12.

### SC-17 All results and result detail
List filters: athlete, test, session, round, date, status, source (Session or Imported). **Export CSV** (Admin, Coach, S&C Coach, Performance Analyst only) follows the filters:
```text
Export 212 published results?
Age on the test date is included, not date of birth.
Once downloaded, the file is outside AMS control and can't be recalled.
It may include children's data.                    [Cancel]  [Download]
```
Detail: values and every trial, calculations, conditions, athlete snapshot, reading, recorder, publisher, source file, history.
| Action | Who sees it |
|---|---|
| Correct; Void | Publishers. After the window, **Request correction** (Admin: Correct directly). Void is immediate |
| Re-evaluate | Offered after athlete detail changes |
| **Remove and restrict** | Whoever may void. Also on draft and submitted rows (SC-13, SC-15) |
| **Move to injury case** | Shown to users in the Medic or Physio role; **enabled only** if they are on the care team of one of that athlete's cases. Not shown to other roles |

The move dialog lists only that athlete's cases the user belongs to, requires a reason, and warns that anyone who saw the result earlier cannot unsee it. Otherwise the button is disabled with: "Only the care team of this athlete's injury case can move this result. No case of yours is available." The message does not reveal whether any case exists.

```text
Remove and restrict this result?
- Nobody in AMS, including you and Admin, will be able to see its value or details.
- It leaves the athlete's profile, trends and rankings now.
- Upload files that contain it can no longer be downloaded.
- It can't be entered again for this session.
- Only Admin can undo this, without seeing it first.
- This can't remove what people have already seen or downloaded.
                                        [Cancel]  [Remove and restrict]
```
It is separate from ordinary **Void** in the menu and asks for no medical reason. Afterwards the row reads **Removed** with nothing to open.
**Restore (Admin):** from Settings, Restricted records (SC-20), a list shows who restricted each item and when, with no athlete, test or value; restoring needs a reason and the confirmation that it is not rehabilitation, medical or psychological data. A **case team** sees "A restricted result is waiting" with test and date where its injury case is shown.
Requirements: PUB-05..08, PUB-10..12, RHB-05..06, RHB-08..15, SEP-02, EXP-01..06.

### SC-18 Import past results (Admin)
Steps: **Declare > Map tests > Upload > Check > Publish > Batches**.
```text
1 [ ] This file has no rehabilitation, medical or psychology results.
      The system cannot check this.
   [Download template with athletes]  Choose rosters or athletes [ ] Include deactivated
   "Holds names and dates of birth. Store it safely and delete it when done."
   Use name and birth date to match your old records. AMS matches by athlete ID only.
2 Old name           Library test                                  
  "30m (stopwatch)"  30 m sprint, old records, hand timed   [Change] [Create test]
4 Ready 412 | Needs attention 17 | Possible duplicate 6 | Skipped 0   [Error file]
  Duplicates: Skip | Import as separate (reason)
  ! Row 14: name or birth date doesn't match this athlete ID. Check the ID.
5 Publish 412 results for 38 athletes. They will be marked Imported and will not be ranked.
Batches: file | date | by | published | corrected | [View] [Undo batch]
```
Undo lists affected corrections and baselines, and needs a reason.
Requirements: IMP-01..21, RHB-01..02.

### SC-19 Rankings (staff)
Tabs: **Roster | Session | Round | Centre** (Centre: gender required; sport, age group, weight class, event filters). Per test has a **Table / Dot plot** switch (not yet drawn). Then: **Per test | Overall** (scored battery).
```text
Roster [Sample Roster]  Test [30 m sprint]  Results [Timing gates (most results)]
Female | Age group [Under 17] | Weight [Any]  [Latest result|Best result] [6 months]   [Preview athlete view]
8 of 12 ranked | as of 08 Nov 2026                     [Show all] [Who is missing]
Title: 30 m sprint, timing gates | Female | Under 17 (14-16 on 31 Dec 2026)
Rank  Athlete    Value   Tested  Benchmark
[Who is missing] also lists athletes with results outside this group
Overall view adds: counted tests and weights, points per test (expand), Incomplete list,
label "Position within this group on these tests"
```
- Gender must be chosen; there is no "All".
- Roster rankings say "Age groups are this year's, including for last year's results."
- "Too few results to rank" below 5. Titles end with "Latest result" or "Best result".
- Roster settings: athlete view period (Admin; Coach; starts at 12 months (PM-30)). Admin only: **Athlete roster rankings Off (default) / On**, with "Athletes are ranked only within their own age group." Warns if no age groups exist.
- A measure without a limit: "Not ranked: no unusual-result limit set" (Admin: **Set limit**). Flagged past results: "n results waiting to be checked".
- Session tab, while results are waiting: "Provisional: 3 waiting. Athletes can't see this yet."
**Session ranking (staff)** (made-up values; also in SC-22):
```text
30 m sprint, timing gates | Tue 07:00 Track | Female | All ages | Latest result
Provisional: 3 waiting. Athletes can't see this yet.
6 of 9 ranked                                          [Who is missing]
1  A. Sample   4.41 s   Level 4 of 5
2  C. Sample   4.47 s   Level 3 of 5
...
```
**Round ranking (staff only):** same table, titled with the round and "latest published value in this round", with a Tested date column.
**Overall (staff)** (the worked example in requirements 12.3):
```text
Overall: Sample battery | 5 ranked | as of 08 Nov | Latest result
Position within this group on these tests
Equal weights: Sprint, Broad jump, Pull-ups
Rank  Athlete    Score   [Points per test v]
1     A. Sample  70.8    Sprint 37.5 | Jump 100 | Pull-ups 75
2     C. Sample  58.3
2     D. Sample  58.3
4     E. Sample  45.8
5     F. Sample  16.7
Incomplete (not scored): G. Sample, 2 of 3 tests
```
**Staff phone:** filters behind one button, title and filter summary always shown, one card per athlete with rank, name, value or score and benchmark level; tap for date or points.
**Preview athlete view:** choose an athlete, then show SC-30 or SC-22 exactly, with the banner "Preview: what A. Sample sees. Nothing is changed."
Requirements: RNK-01..15, SES-05, OVR-01..05, ATV-04, ATV-06..07, UNU-09..12, ATV-08.

### SC-20 Settings (Admin, in the sidebar)
```text
Settings   [Tests] [Benchmarks and limits] [Age groups] [Rankings] [Restricted records]
```
**Tests:** built-in tests on or off, updates, added qualities, chart gap length. **Benchmarks and limits:** unusual-result limits; measures without typical error link to their test. **Rankings:** organisation and roster switches. **Restricted records:** restore.
Built-in tests on or off and pending updates; added qualities; athlete rankings on or off (organisation and rosters); chart gap length; **Unusual-result limits**; **Age groups**; **Restricted items** (restore).
```text
Age groups   List [General v]  [Add sport list]      Age on [31] [December]
Name        Youngest   Oldest
Under 14    [   ]      [13]
Under 17    [14]       [16]
[Add group]                                  [Check and save]
Before saving: "6 athletes will change group." | Overlap blocks saving | "No group covers ages 17-18."
```
Starts empty. A sport list says: "This replaces the general list for this sport." Note shown: "Age groups don't decide competition eligibility. Benchmarks use their own ages."
```text
Unusual-result limits          [Needs a limit (n)]  [All]
Test / measure     Limit                Advised by     Ranked?
30 m sprint, time  [ ] [seconds or %]   [optional]     No: no limit set
```
No suggested values. Saving a first limit shows how many past results are now held from rankings, with a link to check them.
Requirements: NAV-05, BIT-02, BIT-04, QUA-01, ATV-06, CHT-04, RHB-13, RHB-15, UNU-01..03, UNU-09..12, AGE-01..05, AGE-08..09.

---

## 5. Linked screens
### SC-21 Session Tests section (inside Flow 1 session form and page)
```text
Tests                          [Add tests] [Add battery] [Fill from round] [Save as battery]
= 1  30 m sprint     Timing gates
= 2  CMJ, no arms
Warnings: 1 athlete below age limit (Not expected) | No supervisor can record these tests
```
- **Psychology and Rehab sessions show no Tests section.**
- Series: "This session only" or "This and following".
- After a value exists: drag and remove disabled for that test.
- When adding tests: "For performance assessment only, not rehab or return-to-play testing."
- Each test shows **Counts towards: [round]**, **Choose round** (several match) or nothing, with **Change** or **Remove link** (reason). Result entry (SC-13) shows the same label. Round progress (SC-11) lists existing matches to confirm. These layouts are not yet drawn.
Requirements: SCH-01..05, SCH-10, RHB-02, RHB-04, BAT-01, RLK-01..09.
Changes to existing session actions: cancel or delete returns pairs to Not scheduled; delete is blocked if results exist; Not Conducted with results asks **Keep (reason)** or **Void**. (SCH-08..09)

### SC-22 Session Results
Per test: conditions, athletes, values and trials, not-tested reasons, status, benchmark level; tabs **Results | Ranking** (overall only if all counted tests ran). Staff athlete names link to the profile.
**Nothing from outside this session appears.**
Athlete version: own values; ranking in athlete form (SC-30). Until it is ready: "The ranking will show when all results are in, or on 24 Nov when entry closes." Staff see "Provisional: n waiting".
Requirements: SES-01..03, RNK-01, RNK-09..10, OVR-01, ATV-01..03, ATV-07.

### SC-23 Athlete sport profile
Each sport can be marked **Main sport** (exactly one). Review and publish shows the sport applied to each row, changeable between the athlete's sports (ASP-05 to 07).
**Basic details** show calculated age ("16 years"); **the full date of birth shows to Admin only** (athletes see their own). Both come from the athlete record, not typed here. Basic details also show the **age group** for each sport ("Under 19, on 31 Dec 2026" or "No age group"). Missing: "Date of birth missing: age groups and age-based benchmarks leave this athlete out."
Per sport: event or position, weight class, level, each "from" date; **History** list. Missing-detail links from other screens land here.
Requirements: ASP-01..04, AGE-05..07, IMP-12.

### SC-24 Performance: Overview
Filters: period, sport, quality, **compare with: Previous (default)** or Baseline.
```text
4 tests with results, compared with previous
Better direction (not confirmed) 3 | No direction 1
Missing from last testing round: 1 (counted separately)
SPEED
 30 m sprint (lower is better)                      4.53 s on 08 Nov
   0.09 s faster than 4.62 s on 12 Jan
   We can't yet tell if this is a real change.      Level 3 of 5, Sample Centre U17 F v2
POWER
 CMJ                                                33.5 cm on 08 Nov
   2.5 cm higher than 31.0 cm on 12 Jan
   We can't yet tell if this is a real change.      No benchmark
MISSING FROM LAST TESTING ROUND
 Sit and reach | Half-year, juniors | Not tested: Time
```
- Only statuses with at least one test are shown; their counts add up to the tests with results. "Worse direction" is also marked not confirmed.
- With Baseline: **"No baseline set"** or **"This is the baseline"** where it applies; an earlier value says "(baseline)".
- Two-sided: both sides on the row; **Mixed** when they move in opposite directions. Several measures: the row shows the main measure.
- Unconfirmed changes use neutral colour and symbols.
- Each count filters the list. Where rankings apply, a row shows current position with battery or test, group and "as of". Empty: "No results yet" and next scheduled test.
**Phone:**
```text
Performance: A. Sample        [Filters]
Compared with previous
4 tests | Better direction* 3 | No direction 1
* not confirmed                    Missing: 1 [View]
30 m sprint                              4.53 s
08 Nov | lower is better
0.09 s faster than 4.62 s on 12 Jan *
Level 3 of 5
```
On a phone, benchmark source and version open from the level.
**Trend graphs:** every test row has a small dated line graph marking the latest result and current baseline (flipped where lower is better, broken where methods changed). Select it to open SC-25.

**Quality radar** (below the summary; made-up values):
```text
Quality profile: benchmark levels      Compare [None | Previous | Baseline]   [Chart | Table]
                         Speed 55% (2 tests)
                                ●
   Flexibility 40% (1)  ●               ●  Agility 75% (1)
                  Muscular endurance ●   ● Power 60% (1)
                              60% (1)
 ── latest   - - baseline                 outer edge = top level
Not on this chart: Strength (no benchmark) | Aerobic endurance (cut-off benchmark only)
Shows benchmark levels reached, not overall ability. The size of the shape has no meaning,
and levels from different benchmarks may not be equally hard.
```
Select a spoke to list its tests, results, dates, levels and benchmark sources. Each spoke shows its result dates.
**Fewer than 3 spokes, or more than 8 on a phone:** bars on the same scale.
```text
Speed        ███████████░░░░░░░░░  55%  (2 tests)
Power        ████████████░░░░░░░░  60%  (1 test)
```
**No benchmarks:** "A quality profile needs level benchmarks. None apply to these results yet." The test graphs still show. Admin gets a link to Benchmarks.
Requirements: PRF-01..04, PRF-07..10, TST-11, OVR-05, CHT-13, RAD-01..11, BMK-08.

### SC-25 Performance: Test detail chart
```text
< 30 m sprint | s | LOWER IS BETTER (higher on chart = faster)     [Chart | Table]
Compare [Previous]    [Show: benchmark | corrections | not tested | body mass | load]
[time chart: dated axis, line, ⚑ current baseline, ● result, ◇ imported, ★ best]
┆ Method changed 03 Mar (line breaks)
4.53 s, 0.02 s faster than 4.55 s on 10 Jul. We can't yet tell if this is a real change.
```
**Phone:**
```text
< 30 m sprint (s)
LOWER IS BETTER (higher = faster)
[line chart with ⚑ ● ◇ ★]
┆ Method changed 03 Mar
Latest   4.53 s  08 Nov
Baseline 4.62 s  12 Jan   [Earlier baselines]
Best     4.53 s  08 Nov
4.53 s, 0.02 s faster than 4.55 s on 10 Jul
We can't yet tell if this is a real change.
[Show more]  [Table]
```
- **Show** adds benchmark bands, corrections, not-tested dates and, for staff only, body mass and load panels (load excludes private sessions).
- An earlier baseline is labelled **Earlier baseline**; viewing it changes nothing.
- Admin, Coach and S&C Coach have **Set as baseline** on a result; replacing asks: "Replace the baseline of 4.62 s on 12 Jan? Everyone will compare with the new one."
- Tap a point for trials, conditions, session, reading and history. States follow the 0, 1, 2, 3-or-more rule. Multiple measures use a selector or stacked charts; sides use two marker shapes.
Requirements: CHT-01..12, PRF-04, PRF-07..08, PRF-12, IMP-15.

### SC-26 Performance: History and All results
**History** opens as graphs: switch between **Dates** and **Rounds**, and **Graph** or **Table**.
```text
History   [Dates | Rounds]   [Graph | Table]               [Filters]
30 m sprint (s) lower is better     CMJ (cm)                      600 m (min:sec) lower is better
[dated line: ⚑ 4.62, 4.55, 4.53]    [dated line: ⚑ 31.0, ○, 33.5]  [dated line: ◇ 2:05, 2:01]
```
One graph per test on a real date axis; in Rounds, points are labelled by round. **Table** view:
```text
Test                    12 Jan        10 Jul          08 Nov
30 m sprint (s)         ⚑ 4.62        4.55 ↑*         4.53 ↑*
CMJ (cm)                ⚑ 31.0        Not tested      33.5 ↑*
600 m (min:sec)         ◇ 2:05        —               2:01 ↑*
* better direction, not confirmed   ＝ same value   ◇ imported   — nothing recorded
```
Each cell opens the result, showing the compared value and its date. A method or version change is marked between cells and nothing is compared across it. In **Rounds**, a column holds the latest published result in that round; results outside rounds appear only under Dates, and the screen says so.

**Phone History:** choose a test; its graph sits above the dates, newest first.
```text
Test [30 m sprint ▾]
[line graph: ⚑ 4.62 → 4.55 → 4.53, lower is better, higher on graph = faster]
08 Nov   4.53 s   0.02 s faster than 4.55 s on 10 Jul. Not confirmed
10 Jul   4.55 s   0.07 s faster than 4.62 s on 12 Jan. Not confirmed
12 Jan   4.62 s   ⚑ Baseline
```
**All results:** newest first.
```text
All results   [Period] [Sport] [Quality] [Test]
Date performed  Test             Result                 Labels      From
08 Nov          30 m sprint      4.53 s                 Corrected   Tue 07:00 Track
08 Nov          Sit and reach    Not tested: Time                   Tue 07:00 Track
10 Jul          CMJ              Removed
12 Jan          600 m run        2:05                   Imported    Past results
```
**Phone:** one card per record with test, result, date and labels; tap for detail. A Removed entry shows no value. A restricted result has no entry. Each result has **View graph**. Detail opens SC-17 within access.
Requirements: PRF-05..06, CHT-14, RHB-11, IMP-15, IMP-17.

### SC-31 Anthropometry (athlete profile)
```text
A. Sample   [Overview] [Performance] [Anthropometry] ...      Period [12 months v]
Height 171 cm | Body mass 60.0 kg | Body fat 15% | Skinfolds 68 mm | Waist-hip 0.78     (made up)
 Up 1 cm        Down 0.5 kg         Down 1 point   Down 4 mm         Same value

Body composition (kg)                      Method: bioimpedance device
 60 |  _      _      _        top part: fat mass
    | |#|    |#|    |#|       bottom part: fat-free mass
    | | |    | |    | |
  0 +-Jan----Apr----------Nov--

Body fat %  [line]        Body mass [line]        Height [line]
Sum of skinfolds [line]   Waist-to-hip [line]
Skinfold sites [8 small lines, one scale]    Girths [7 small lines]
Sitting height | Arm span | Bone breadths   (latest value and small trend)
                                                        [Table view]
```
- Dates are placed by real time. Selecting a column or point shows values, date and method. Who measured is shown to staff; it is hidden from athletes (PM-42).
- Empty: "No anthropometric results yet."
- Desktop first; on a phone the charts stack in one column.
- All staff see it; athletes see the same graphs for themselves only (PM-35). No benchmark ranges for athletes (BMK-15).
Requirements: ANT-01..08, BIT-09..11.
**In a session (SC-22):** anthropometric tests show values and graphs of that session only (composition column; site chart), per athlete, with **View trend** to the profile (SES-04).

---

## 6A. New and revised screens (PM-31 to PM-50)
All data is made up. Field rules are in `handover_inputs_validations.md`.

### N-01 Templates tab and template draft
```text
Tests  [Built-in | Templates | Organisation | My drafts]
Template, not validated
  Countermovement jump, no arm swing   Distance or height   Power     [Use template]
  Skinfolds                            Body measure         Body size [Use template]
```
Using one opens the builder with name, type, measures, units and calculations filled; method, equipment, safety and valid ranges empty.

### N-02 Rating test builder
```text
New test: Rating
Name [Forehand clear]  Quality [Sport skill v]  Domain [Sport skill v]  Sports [Badminton x]
Scale from [1] to [5]   (3 to 10 levels, whole numbers)
Criteria                                   [+ Add criterion]
 1 Grip and ready position
     1 * [...]   3 * [...]   5 * [...]   2, 4 optional [+]
 2 Contact point
     1 * [...]   3 * [...]   5 * [   ] ! Add a description for level 5.
Result: each criterion and their average (1 decimal). Not ranked.
```
### N-03 Rating entry (phone)
```text
Forehand clear | A. Sample                    [<] [>]
Grip and ready position   [1] [2] [3] [4] [5]   [What the levels mean]
Contact point             [1] [2] [3] [4] [5]
Average 3.0                                   [Save and next]
```
### N-04 Collaborators and validation (draft test)
```text
Draft | Needs validation
Collaborators: S&C Coach B [x]  [+ Add]        Validator: [Choose v]
[Validate] (validator only)  Note [optional]
[Mark Ready]  disabled: Needs validation
After: Validated by Coach A, 02 Dec   or   Validated by creator
```
Editing a validated, unused test: "This change removes validation. The test can't be recorded until it is validated again." **[Cancel] [Change]**

### N-05 Benchmarks for rating and body measures
```text
Rating | Cut-off                      Group           Grip   Contact   Average
                                      Under 17 F      >= 3   >= 3      >= 3.0
Body measure | Target range           Group           Low    High      (staff only)
```
Readings: "Meets" or "Below"; bands show the level label. Athletes see no body-measure benchmark. A start date before today warns: "This can be applied to earlier results. Nothing changes until Admin re-checks them."

### N-06 Round link
```text
Session tests:  30 m sprint   Counts towards: Half-year, juniors  [Change] [Remove link]
                Push-up       Choose round (2 match) [v]
Round progress: "3 existing results match this round." [Review and confirm]
```
Change and remove need a reason. Different athletes may show different labels.

### N-07 Time performed and sport (entry, publish)
```text
Performed: [07:00 session start] [Change for this station]
Result detail: Body mass used 58.4 kg (05 Nov)   or   none: Cannot calculate
Review and publish row: A. Sample | 4.53 s | Sport [Football v]
```
### N-08 Rankings: dot plot and centre
```text
Rankings [Roster | Session | Round | Centre]      [Table | Dot plot]
Centre | Female* | Sport [All v] | Age group [Under 17 v] | Latest | last 12 months
30 m sprint (s), timing gates | lower is better | 9 ranked
1 A. Sample   |  o
2 C. Sample   |    o
3 D. Sample   |     o
              4.40        4.60        4.80  (axis need not start at zero)
```
Same athletes as the table. No graph for overall scores or any athlete view.

### N-09 Session results graphs (staff)
```text
30 m sprint: published values in this session | lower is better | Female
 A. Sample  |  o 4.41
 C. Sample  |    o 4.47        (no positions)
Anthropometry: per athlete, composition column + skinfold and girth site chart. [View trend]
```
Not for ratings or body measures in the performance dot plot. Athletes see their own values; no dot plot.

### N-11 Roster > Performance (staff; made-up data)
```text
Sample Roster  [Overview] [Performance]                    Last 12 months
Tests [30 m sprint, CMJ v]                                 [Open rankings]
Testing progress: 30 m sprint 10 of 12 | CMJ 7 of 12       [Who is missing]
Latest results  Test [30 m sprint]  Female*  Method [Timing gates]  [Table | Dot plot]
Top athletes (Female, 30 m sprint): 1 A. Sample 4.41 | 2 C. Sample 4.47 | ... top 5
```
No combined score, no group trend. Requirements: RPF-01..06.

### N-10 Athlete sport profile
```text
Sports    (o) Football  Main sport     ( ) Athletics
Football: position, weight class, level, each "from" date    [History]
Age 16 | Age group: Under 17        (date of birth: Admin and the athlete only)
```

---

## 6. Athlete screens
### SC-27 My Tests
```text
My Tests
Tue 02 Dec, 07:00 | Track
 1  30 m sprint          [How to do it v]
      Instructions and safety note
 2  Push-up (full)       [How to do it v]
 3  Shuttle run
      Your version will be confirmed at the session
Fri 12 Dec, 16:00 | Gym
 1  Sit and reach        [How to do it v]
```
- Upcoming sessions only, soonest first, tests in session order, with the athlete's own version.
- A test added later appears with the usual notice. Cancelled sessions drop off.
- No results, other athletes or staff notes. Past sessions are reached from My Results or the session.
- Empty: "No tests scheduled." Phone first.
- Where the version isn't settled, show the test name with the message above (PM-30).
Instructions and safety notes for built-in tests are **not yet written** (BIT-08).
Requirements: MYT-01, SCH-04, BAT-10.

### SC-28 My Results
Own published results. Opens on a list of tests, with **no status totals or Missing list**. Each test has a trend graph, and the athlete's own quality radar (SC-24 rules and wording) sits under **Quality profile**.
```text
My Results                                   [Filters]
Compared with [your previous result]
30 m sprint                    4.53 s on 08 Nov
Lower is better   [trend graph: ⚑ → latest]
0.09 s faster than 4.62 s on 12 Jan
We can't yet tell if this is a real change.
Level 3 of 5   [What this means]
Sit and reach                  24 cm on 08 Nov
1 cm lower than 25 cm on 12 Jan
We can't yet tell if this is a real change.
[Quality profile]
[Overview] [History] [All results]
```
- Each change reads in plain words with "We can't yet tell if this is a real change." (PRF-14).
- **What this means** shows the level scale and benchmark source.
- Test chart, History and All results follow SC-25 and SC-26, with plain words in place of symbols alone. **No body mass or training load panels.** Recorded body measures appear as their own results, with no weight or BMI rating.
- "Corrected", "Removed" and "Imported" labels. No drafts, no staff names or correction reasons (PM-42). No baseline changes.
Requirements: PRF-01..08, PRF-10..12, CHT-08, CHT-11..14, RAD-01..11, ATV-02, PUB-09.

### SC-29 My Rosters
```text
My Rosters
 Sample Roster        Athletics     >
 Sample Squad B       Football      >
```
Opening one (**About** and **Teammates**; Rankings is SC-30):
```text
< Sample Roster | Athletics            [About] [Teammates] [Rankings]
About                                  Teammates (12)
Coaches:       Coach A, Coach B        A. Sample
Team Manager:  Manager C               B. Sample
                                       C. Sample ...
```
- Current rosters only; leaving or deletion ends access at once, including old links.
- Names only: no contact details, birth date, age group, attendance, results or profile links.
- Read only. Empty: "You aren't in a roster yet." Phone first, with the two panels as separate tabs.
Requirements: MYR-01..03.

### SC-30 My roster
Tabs: **About | Teammates | Rankings**.
```text
Rankings   [Test: 30 m sprint ▾]  or  [Overall: Sprint and jump ▾]
30 m sprint, timing gates | Under 17 | 9 ranked | Latest result | as of 08 Nov
 1  A. Sample
 2  C. Sample
 3  D. Sample
 6  You   4.61 s   Level 2 of 5
```
**Overall** (made-up values):
```text
Overall: Sprint and jump | Under 17 | 9 ranked | Latest result | as of 08 Nov
Position within this group on these tests
 1  A. Sample
 2  C. Sample
 3  D. Sample
 5  You
Your position on each test
 30 m sprint      6th of 9    4.61 s
 Broad jump       4th of 9    205 cm
```
- No filters. No points, no overall score, no other athlete's value or profile link.
- Not ranked yourself: "You don't have a result for this yet" (overall: which counted tests you are missing, your own only).
- Only the top 3 places are named. Fewer than 8 ranked in your age group: "Too few results to rank".
- Switched off (the starting state): the tab is hidden. No age group: "A ranking isn't available for you."
- Teammates: names only.
Requirements: ATV-01..07, RNK-06, RNK-10..11, OVR-04, MYR-02..03, ATV-09..10.

---

## Review log
Screens are reviewed one group at a time. Findings below are **open** until the PM decides, unless marked Closed.

### Review 1: Result entry (SC-13), 2026-11-29
Self-review against the requirements and expected field use; **no user testing**.
| ID | Severity | Finding | Proposed change |
|---|---|---|---|
| RV-01 | **Closed (PM-14)** | A Physio or Medic confirmation "before saving" could appear on every value | Confirmation removed |
| RV-02 | **Closed (PM-15)** | A wrong but possible value could pass and reach athlete rankings | Unusual-result warning without earlier values; a measure is ranked only once its limit is set (requirements section 8A) |
| RV-03 | **Closed (PM-16)** | Too much came before the first input on a phone | One info strip (REC-16) |
| RV-04 | **Closed (PM-16)** | Several trials, sides or stages could not fit as columns | One athlete and trial at a time (REC-17) |
| RV-05 | **Closed (PM-16)** | Absent athletes were marked one by one | Confirmed bulk action (REC-18) |
| RV-06 | **Closed (PM-16)** | A numeric keypad may lack a colon for min:sec | Separate minute and second boxes (REC-19); test on common phones |
| RV-07 | **Closed (PM-16)** | It was unclear whether an unsaved value survived closing the page | Kept on the device for its author (REC-20); privacy review needed |
| RV-08 | **Closed (PM-16)** | A solo coach submitted on one screen and published on another | Submit and review (REC-21) |
| RV-09 | **Closed (PM-17)** | "By athlete" view had no sketch | Layout in SC-13 accepted |

Review 1 is complete.

### Review 2: Athlete performance (SC-24 to SC-26, SC-28), 2026-11-29
Self-review against the requirements; **no user testing**.
| ID | Severity | Finding | Proposed change |
|---|---|---|---|
| AP-01 | **Closed (PM-18)** | A change did not say what it was compared with | Previous by default; earlier value and date shown; "No baseline set" (PRF-07, 08) |
| AP-02 | **Closed (PM-18)** | Without typical error, changes read "Noise not known" and progress was hard to see | Plain words with the caveat; unconfirmed direction counts; sports science review still needed (PRF-04) |
| AP-03 | **Closed (PM-18)** | Overview counting rules were incomplete and counted a missing test twice | One status per test, Missing separate, main measure, Mixed (PRF-02, 09, 10; TST-11) |
| AP-04 | **Closed (PM-19)** | The athlete view copied the staff view, including worse totals and body mass and load panels | Plain per-test view; no totals or panels (PRF-11, CHT-08). **Safeguarding review still needed** |
| AP-05 | **Closed (PM-19)** | The chart was too busy for a phone | Core layers first, the rest on demand (CHT-12) |
| AP-06 | **Closed (PM-19)** | Who sets a baseline was open and viewers could see different ones | One shared baseline set by Admin, Coach or S&C Coach (PRF-12, 13) |
| AP-07 | **Closed (PM-20)** | History, All results and phone layouts had no sketch | Layouts accepted; graphs added (CHT-13, 14) |
| AP-08 | **Closed (PM-21)** | PM asked for a radar chart across qualities; tests use different units | Benchmark-level spokes, averaged per quality (requirements 10.3). Sports science review still needed |

Review 2 is complete.

### Review 3: Rankings (SC-19, SC-22, SC-30), 2026-11-29
Self-review against the requirements; **no user testing and no safeguarding review**.
| ID | Severity | Finding | Proposed change |
|---|---|---|---|
| RK-01 | **Closed (PM-22)** | Naming up to half the group showed who was in the lower half | Top 3 names, at least 8 ranked (ATV-03). Lower exposure, not removed |
| RK-02 | **Closed (PM-22)** | A session ranking could change before all results were in | Shown to athletes when nothing is waiting or the window closes; staff see Provisional (ATV-07, RNK-09) |
| RK-03 | **Closed (PM-22)** | It was unclear which comparable results a ranking used | One named comparable group (RNK-10) |
| RK-04 | **Closed (PM-24)** | Children could be ranked with adults, and athlete roster rankings were on unless switched off | Off by default; ranked within own age group (ATV-04, 06). **Safeguarding review still needed**, including session rankings |
| RK-05 | **Closed (PM-24)** | The lowest athlete saw 0 points | Athletes see positions, no points or overall score (ATV-02, OVR-04) |
| RK-06 | **Closed (PM-24)** | Staff and athlete positions could differ without explanation | Latest or Best labels and athlete preview (RNK-11) |
| RK-07 | **Closed (PM-25)** | Session, round, staff overall and phone ranking layouts had no sketch | Layouts accepted |
| RK-08 | **Closed (PM-23)** | Age groups were defined nowhere | Admin-defined lists, no overlap, age on a yearly date (requirements 3.2) |

Review 3 is complete.

### Review 4: Set-up screens (SC-02 to SC-11, SC-20), 2026-11-29
Self-review against the requirements; **no user testing**.
| ID | Severity | Finding | Proposed change |
|---|---|---|---|
| SU-01 | **Closed (PM-26)** | Built-in tests could never show Better by or Worse by without being copied | Organisation setting with required source (TST-07) |
| SU-02 | **Closed (PM-26)** | Version rules did not say what decides or on which date | Gender and age on the session date (BAT-10) |
| SU-03 | **Closed (PM-26)** | Benchmarks per purpose conflicted with single readings | One main benchmark; others are references (BMK-07, 08) |
| SU-04 | **Closed (PM-26)** | Round editing, closing and roster changes were undefined | RND-05 to 07 |
| SU-05 | **Closed (PM-26)** | No explanation of why a new centre sees no rankings or radar | Admin checklist (NAV-04) |
| SU-06 | **Closed (PM-26)** | Every custom test passed six steps | Short form (TST-12) |
| SU-07 | **Closed (PM-26)** | Use of unshared tests and batteries was undefined | Creator and Admin only for new use (TST-13) |
| SU-08 | Agreed, **content still to write** | Instructions, safety notes and display decimals for built-in tests are missing | Required before release (BIT-08) |
| SU-09 | **Closed (PM-27)** | Version rules, benchmark detail and round creation had no sketch | Layouts accepted |
| SU-10 | **Closed (PM-26)** | Whether centres can benchmark built-in tests was not stated | They set up their own, without copying (BIT-07; SC-03) |

Review 4 is complete; built-in test content (SU-08) is still to write.

### Review 5: Remaining screens (SC-01, SC-12, SC-14, SC-16 to SC-18, SC-20, SC-21, SC-23, SC-27, SC-29), 2026-11-29
Self-review against the requirements; **no user testing**.
| ID | Severity | Finding | Proposed change |
|---|---|---|---|
| RS-01 | **Closed (PM-28)** | Old records are unlikely to hold the AMS athlete ID needed for import | Pre-filled Admin template; ID-only matching with a mismatch warning (IMP-21) |
| RS-02 | **Closed (PM-28)** | Corrections needing Admin approval had no queue or screen | Requests page with Late entry and Corrections (PUB-07, 10 to 12; SC-16) |
| RS-03 | **Closed (PM-28)** | CSV export had no rules | Limited roles and contents, notice and audit (EXP-01 to 06) |
| RS-04 | **Closed (PM-29)** | Results could stay unpublished with no reminder | Reminders and waiting days (PUB-13) |
| RS-05 | **Closed (PM-29)** | Settings had grown and was reached only from Overview | Settings in the sidebar (NAV-05) |
| RS-06 | **Closed (PM-29)** | Screen proposals U2-U5, U7, U8 were unconfirmed | All confirmed (NAV-06, BMK-12, RHB-08, ATV-08..10) |
| RS-07 | **Closed (PM-30)** | Upload preview, requests, My Tests and My Rosters had no sketch | Sketched in SC-14, SC-16, SC-27, SC-29 U14, U15; two fixes made |
| RS-08 | **Closed (PM-30)** | A roster ranking has a staff-set period but no starting value | Start at the last 12 months until changed (proposed as 6; changed by PM-30) |

Review 5 is complete. The screen review is complete.

### Where we stopped (2026-11-30, after PM-50)
Resume here.
1. **Done:** requirements review, inputs and validations (approved), updated data flow, new screen sketches (section 6A), AI Studio prompt `../prototype/prototype_update_prompt_07_sports_science_library.md`.
2. **Next:** apply the prompt in AI Studio, walk through the five journeys, fix gaps, then assemble the handover pack and commit.
3. **Before release:** sports science review (S14, body mass limit, built-in settings, quality groups, radar, calculations); built-in instructions, safety notes and decimals; safeguarding, privacy and legal reviews; gender values (G1); template usage rights; adult curl-up source; user testing.
4. **Other documents:** main sport and date-of-birth visibility in onboarding, athlete import and Flow 1; Flow 1 changes in requirements section 18.
5. **Also open:** rename of "Testing round"; main sport edit rights; guardian rule in the older onboarding draft; medical and psychology test requirements.

## 7. Screen proposals (all resolved)
| ID | Proposal |
|---|---|
| ~~U1~~ | **Replaced by PM-29: Settings is a sidebar page** |
| ~~U2~~ | **Confirmed by PM-29: Overview content** |
| ~~U3~~ | **Confirmed by PM-29: benchmark change comparison** |
| ~~U4~~ | **Confirmed by PM-29: unavailable move button** |
| ~~U5~~ | **Confirmed by PM-29: Admin and Coach set the roster period** |
| ~~U6~~ | **Resolved by PM-19:** Admin, Coach and S&C Coach set baselines |
| ~~U7~~ | **Confirmed by PM-29: athletes see their own missing results** |
| ~~U8~~ | **Confirmed by PM-29: Rankings tab hidden when off** |
| ~~U9~~ | **Confirmed by PM-17:** By athlete layout |
| ~~U10~~ | **Confirmed by PM-20:** My Results opens on the test list without totals or a Missing list |
| ~~U11~~ | **Confirmed by PM-20:** History Dates and Rounds views; one test at a time on a phone |
| ~~U12~~ | **Confirmed by PM-25:** staff phone ranking cards |
| ~~U13~~ | **Confirmed by PM-25:** message for an athlete without an age group |
| ~~U14~~ | **Confirmed by PM-30: an upload cannot replace a published result** |
| ~~U15~~ | **Confirmed by PM-30: My Tests names the test and says the version will be confirmed at the session** |
| ~~U16~~ | **Replaced by PM-30: a roster ranking period starts at 12 months** |

**Gaps found while writing screens:** Overview content, the roster ranking period setter and export rules are now in the requirements. The starting roster period is set by PM-30.

## Sources
See `../sources_register.md`. PM-07 to PM-51; `FRS_sports_science_library.md` v1.37; INT-03 (Flow 1 screens it links to). Layouts are proposals.
