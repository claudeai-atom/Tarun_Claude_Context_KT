# AMS Test and Assessment Flow: full context

**Module:** 04 AMS (Gujarat AMS) | **Date:** 27 November 2026 | **Owner (PM):** Shrey Prakash | **Version:** 1.0 | **Status:** draft for PM review. Nothing here is built into the real product.
**Sources:** `../decisions/2026-11-27-gujarat-ams-assessment-decisions-v1.md`; `../ideation/2026-11-27-gujarat-ams-assessment-prototype-master-prompt-v1.md` (rules A1 to A43, same numbers here); ideation v2; `2026-11-26-ams-training-flow-developer-document-v1.md`; `2026-11-24-ams-medical-and-injury-cli-context-v1.md`; `2026-11-24-ams-onboarding-and-rbac-spec-v1.md`; Nadiad scope file M21 to M24.

---

## 0. How to read this file
| Label | Meaning |
|---|---|
| **[PM]** | Confirmed or directed by the PM. Do not change without the PM |
| **[PROPOSED]** | Recommended default. Not confirmed. Most detail in this file is at this level |
| **[OPEN]** | Needs a decision |
| **[EXISTING]** | Comes from another Gujarat AMS document |

Rules for any AI coding tool or developer:
1. Any rule or table with no label is **[PROPOSED]**.
2. Inspect the existing code first. Extend it; do not rewrite it.
3. Do not invent norms, official standards, thresholds or integrations. All sample numbers are made up.
4. If this file conflicts with the training or medical document, stop and ask.
5. Newer PM decisions override this file.

Where this file replaces older notes: ideation v1 and v2 (for example the separate "assessment" object and the date window in v2 are **dropped**).

---

## 1. PM decisions
| ID | Decision |
|---|---|
| D1 | Tests are allocated **through sessions** |
| D2 | A session can hold **several tests; each test once per session**. The same test can be used in other sessions |
| D3 | A special **Test day session is not required** |
| D4 | Tests can be added **while creating a session or by editing it** |
| D5 | Tests are **not added after a session** (no change to training edit rules). Working reading: add or remove only **before the session starts** |
| D6 | **Coaches can create tests** |
| D7 | Benchmarks are **configurable**, not a fixed standard; handled by the coach or whoever can create tests |
| D8 | Results can be entered until **7 days after the session ends**. The attendance lock is unchanged |
| D9 | Biomechanics is **video only** for now |
| D10 | Use the **12 fixed roles** |

---

## 2. Goal and scope
**Goal:** a coach can define what to measure, test athletes inside normal training sessions, compare results with chosen benchmarks, share them safely, find gaps, assign training and test again.

**Epics** (this grouping is our reading of the PM's list; **[OPEN]** confirm)
| Epic | Name | Contents |
|---|---|---|
| E0 | Test setup (foundation) | Tests, custom tests, batteries, order, benchmarks, sharing |
| E1 | Periodic testing and benchmarking (main) | Allocation, entry, publish, repeat plans, Due list, progress |
| E2 | Biomechanics assessment (main) | Video requests, review, shared summary |
| E3 | Performance analysis (main) | Trends, squad view, gaps, review reports |
| E4 | Athlete dashboard (supporting) | Own tests, results, drills |
| E5 | Training library (supporting, new) | Drills and assignment |

**In scope:** the above, plus assessment reports, notifications and audit.
**Out of scope:** talent pipeline, nomination, selection, tournaments, mass event intake, training load, new health features, Form Builder, devices, automatic motion analysis, AI predictions, public leaderboards, shipped official norm tables, offline mode.
Note: the state prototype plan covers talent, tournaments and mass events separately.

**Phase [EXISTING]:** the Phase 1 developer instructions put formal assessments in **Phase 2A**. Biomechanist, Psychologist and Performance Analyst are assignable only in Phase 2 (assessments); Nutritionist and S&C Coach in Phase 2 (high performance).

---

## 3. What this builds on [EXISTING]
| Existing | Use here |
|---|---|
| Organization > (Centre) > Programme > Batch > Session | Tests hang off a session; no new hierarchy |
| Individual programme uses a hidden Batch of one | Individual testing needs no special case |
| Session form: single, series, template; venue and coach clash blocked | Unchanged; gains a Tests section |
| Date, time and venue editable until the session starts | Tests follow the same cut-off (D5) |
| Roster snapshot 30 minutes before start; late and guest athletes | Defines who is tested |
| Attendance: Present, Late, Absent, Excused; lock at end + 24 h; corrections | Unchanged |
| Admin and Coach batch and programme rights | Define "own" athletes |
| Age group and gender category lists (Admin) | Benchmark rows |
| Fit, Restricted, Unfit; concern report; only the allowed roles change status | Safety gate |
| In-app notifications, audit, events | Reused |

---

## 4. Words used
| Term | Meaning |
|---|---|
| Test | One thing measured, for example a 30 m sprint |
| Template | Kind of test: Time, Distance or height, Count, Weight, Score, Rating 1 to 5 |
| Test version | A frozen definition used by results |
| Battery | Saved ordered list of tests |
| Session test | One test added to one session |
| Benchmark | Value a result is compared with (Met, Elite) |
| Session benchmark | Benchmark that applies to one test in one session only |
| Attempt | One try |
| Counted value | The value chosen by the attempt rule |
| Due item | A test an athlete still needs, not yet on a session |
| Testing plan | Rule that creates Due items repeatedly |
| Publish | Make results visible to athletes |
| Own athlete | Athlete in a coach's own batches (owner, primary or assistant) |

---

## 5. End-to-end flow
```text
Create test -> (optional) battery + order -> (optional) default benchmark
 -> create or edit session -> Add tests -> order -> (optional) session benchmark -> publish session
 -> [session starts: test list locks]
 -> roster + safety check -> enter results (until end + 7 days)
 -> Submit -> Publish -> athlete sees result
 -> performance analysis -> review + actions -> assign drills -> test again
Side paths: share approval, new version, series, cancel, reschedule, make-up,
periodic plan + Due list, CSV, corrections, biomechanics video
```

---

## 6. Roles and permissions
12 roles; Master Admin is a separate platform role with **no assessment access**. One active role at a time; permissions are never merged.
**[OPEN]** Everything in this table except "Coach can create tests" is proposed and must be added to the onboarding permission matrix.

| Role | Test setup | Sessions and results | Biomechanics | Analysis and library |
|---|---|---|---|---|
| Admin | All; approve sharing; deactivate | All: add, enter, submit, publish, approve corrections, reports | Read | All; manage library and settings; audit |
| Coach | Create; edit own | Own sessions: add, order, session benchmark, enter, submit, publish | Request; read shared summary | Own athletes: analysis, reviews, drills; add library items |
| Team Manager | Names only | Schedule and completion counts for assigned batches; no values | None | None |
| Medic | None | Read published results | Read | None |
| Physiotherapist | None | Read published results of assigned cases | Read, assigned cases | None |
| Psychologist | None | None | None | None |
| Biomechanist | Biomechanics tests and their benchmarks | Read published; enter biomechanics measures | Full | Add biomechanics drills |
| Nutritionist | None | Published body measurements only | None | None |
| S&C Coach | Physical tests (setting, default on) | Read published | Read | Add and suggest drills |
| Performance Analyst | Read | Read published | Read | Squad and athlete analysis; draft reviews |
| Athlete | None | Own upcoming tests and published results | Own shared summary; adult video consent | Own dashboard and drills |
| Guardian | None | Child's results only if setting on (default off) | Minor's video consent; shared summary only if setting on (default off) | None |

Notes:
- The existing matrix gives Admin Read, Coach summary, Biomechanist Full for biomechanics, and gives S&C, Analyst, Medic and Physio Read. Differences above (for example S&C test creation) need approval.
- Staff can read the organisation athlete list **[EXISTING]**; result values are limited as above.
- Guardian was removed from the **training** feature but exists in the health flow and role list. **[OPEN]** guardian role in assessments.

---

## 7. E0: Test setup

### 7.1 Test fields
| Field | Required | Rule |
|---|---|---|
| Name | Yes | Unique among tests the user can see; suggest similar names |
| Category | Yes | Physical, Sport skill, Biomechanics |
| Sport | No | Organisation sport list |
| Template | Yes | Decides the entry field |
| Unit | Yes | Allowed units for the template |
| Direction | Yes | Higher is better, Lower is better, Information only |
| Minimum, Maximum | Yes | Minimum below maximum. Fixed for rating |
| Decimals | Yes | Default by template; editable |
| Attempts | Yes | 1 to 5, default 1 |
| Attempt rule | If attempts above 1 | Best, Latest, Average |
| How to do it | No | Shown on entry and to athletes |
| Equipment | No | |
| Effort group | No | Used for default order |
| Measures qualities | No | Links to library qualities |
| Visible to athlete | Yes | Default yes |
| Smallest change that counts | No | Above 0, in the test unit |

### 7.2 Templates (starter unit lists, review before use)
| Template | Units | Typical direction | Note |
|---|---|---|---|
| Time | seconds, min:sec | Lower | Stored in seconds |
| Distance or height | cm, metres | Higher | Stored in metres |
| Count | repetitions | Higher | Whole numbers |
| Weight | kg | Depends | Body weight is Information only |
| Score | points | Depends | |
| Rating | 1 to 5 | Higher | Optional several criteria, each level described; overall = average |
Information only: no Best rule (Latest or Average only) and no benchmark status.
Calculated tests such as BMI are **not** in this version. **[OPEN]** if BMI is required.

### 7.3 Custom tests (A1 to A7)
Native builder inside AMS. Form Builder is not used: earlier review found it unsuited to storing results or units, and this product is standalone. (**[PROPOSED]**)
Steps: choose template > fill settings > optional default benchmarks > preview entry field > save.
New test types using existing templates need no new code; a new template needs development.

**Definition states:** Draft (required fields missing; cannot be used) > Ready > Inactive (hidden from new use).
**After first result (A5):** template, unit and direction lock. "Create new version" applies to future use; old results stay on the old version; versions are not compared. A used test is never deleted. Sessions already holding the old version keep it.
Other edits (name, instructions) are allowed and audited.

**Sharing (A6):** coach tests are Private. Request to share > Admin approves or rejects with reason > Shared. Setting "Admin approval to share", default on. **[OPEN]** (coach creation is [PM]; approval is not). Only owner or Admin edits.
If a coach leaves, Admin takes ownership.

### 7.4 Batteries and order (A7 to A9)
Battery: name, sport, ordered Ready tests.
**Order** is the sequence of performing tests so that tiredness from one does not spoil the next.
Default effort groups: 1 body measures, (flexibility after body measures), 2 agility, 3 power and strength, 4 sprint, 5 muscular endurance, 6 hard anaerobic, 7 aerobic. Based on NSCA-related guidance read as search summaries, partly study guides; flexibility placement is our assumption. Label "Starter order, review before use".

| Where | What happens |
|---|---|
| Battery | Default order saved |
| Session | Order copied; coach can drag; locks at the first result |
| No battery | Order set in the session |
Moving an aerobic or endurance test before a sprint or power test warns; it never blocks.
Note: the test **list** locks at session start (D5); only the **order** stays editable until the first result.
When a second battery is added, its new tests go after existing ones.

---

## 8. Allocation through sessions (A10 to A14)
**Who:** users who can edit the session. Team Manager cannot change tests.

| # | Step | System |
|---|---|---|
| 1 | Create a session, or edit one that has not started | Any session type |
| 2 | Tests section > Add tests | Ready tests and batteries visible to the user |
| 3 | Pick tests | Duplicate test blocked; battery duplicates skipped with a message |
| 4 | Set order | Warning rule above |
| 5 | Check or change benchmark per test | Shows the default; override is for this session only |
| 6 | Save draft or publish | Chip "Tests: n"; athletes see tests after publish |

- **Cut-off [PM reading]:** add or remove only before the earlier of scheduled start or Start pressed.
- **Series:** This session, This and following, All; only sessions not started.
- **Session templates** need not carry tests.
- Changes on a published session send a neutral notification.
- Missed adding a test: use another session that has not started.
- **[OPEN]** An Admin's late-entry past session has already started, so it cannot take tests.

---

## 9. Benchmarks (A15 to A20)
No benchmark is shipped as official. [PM: configurable]

### 9.1 Two levels
| Level | Set by | Scope | Needed |
|---|---|---|---|
| Default on the test | Whoever may edit the test | Rows by gender and age group, or "All" | Optional |
| Session benchmark | Session coach or Admin | One test in one session; one set or rows per group | Optional |

Row fields: gender (or All), age group (or All), Met value, Elite value (optional), source note.
Checks: no duplicate rows; values inside valid range; Elite better than Met by direction; **[OPEN]** how overlapping age groups are resolved (propose: block overlapping ranges in one test's rows).

### 9.2 Which value applies (per athlete)
1. Session benchmark row that matches
2. Default row matching gender and age group
3. Default "All" row
4. **No benchmark**
Age is calculated on the session date. A row for one gender with age "All", or the reverse, ranks after an exact match and before "All/All". The screen shows the source used.

### 9.3 Status
| Direction | Elite | Met | Below target |
|---|---|---|---|
| Higher is better | value >= Elite | value >= Met | value < Met |
| Lower is better | value <= Elite | value <= Met | value > Met |
Elite is checked first. Other statuses: No benchmark, Not tested. Always icon plus word. Never "Fail".

### 9.4 Example (made-up numbers)
30 m sprint, lower is better. Default for U14 female: Met 5.4 s, Elite 5.0 s. One session sets Met 5.2 s for that group. An athlete runs 5.3 s: in that session Below target (source: session); in another session with no override, Met (source: default).

### 9.5 History and change (A19, A20)
- Session benchmark locks at the first result for that test in that session.
- Each result stores the benchmark values and source used.
- A default change affects only sessions the test is **added to afterwards**. So the default is copied when the test is added to a session.
- Show previous result and personal best (same test version).
- If "smallest change that counts" is set and the change is smaller, show **No clear change**. Example: 0.10 s set; 0.03 s faster = No clear change. A sports specialist should choose the value.
- Group average only for 5 or more athletes with values.

---

## 10. Session day and result entry (A21 to A28)
**Who:** session coach or Admin.

### 10.1 Who is tested
Athletes on the roster snapshot, including late additions and guests. Attendance is shown next to each. Attendance does not automatically create a value.

### 10.2 Safety gate
| Status | Behaviour |
|---|---|
| Fit | Normal entry |
| Restricted | Show permitted activity. Coach chooses Do or Skip per test; Skip needs a reason. No automatic matching |
| Unfit | "Unfit, not expected". Entry disabled; Not tested: Unfit, even if "Present, observing" |
| Changes to Unfit mid-session | Block further entry; keep earlier values |
| Concern reported | Marker only to roles already allowed |
Pain or injury during testing uses the existing concern or declaration form, pre-filled with athlete and session. Assessment fields hold no medical text. Status rules are those of the medical document.

### 10.3 Entry
| Feature | Rule |
|---|---|
| Views | By test (station), By athlete |
| Actions | Save, Save and next |
| Attempts | All stored; counted value follows the rule. Not all attempts need filling |
| Progress | Per test: done, not tested, flagged, empty |
| Paper | Printable score sheet in test order |
| Not tested | Reason: Absent, Unfit, Restricted skip, Equipment issue, Time ran out, Other. Never zero |
| Validation | Wrong format or outside range goes to Needs attention |
| CSV | Download template > fill > upload. Match on athlete ID only. Good rows saved as draft; bad or unknown rows flagged. Never creates athletes. If a value already exists, show it and ask before replacing |
| Two editors | Second save rejected: "This record changed. Reload and try again." |
| Feedback | Coach comment per result or athlete; visible on publish; no medical text |

### 10.4 Seven-day window (A27) [PM: 7 days]
- Opens at session start; closes at **session end + 7 days** (scheduled end; setting).
- Independent of the attendance lock (end + 24 h).
- Countdown shown; reminder 2 days before close.
- After close: no editing; empty rows show "Not entered, window closed".
- **[OPEN]** Entered valid rows can still be submitted and published after close (default yes).
- Closing the session is **not** blocked by missing results.
- Check the window on the server.

---

## 11. Submit, publish, correct (A29 to A31)
### 11.1 Result set states (one test in one session)
| From | To | When |
|---|---|---|
| Not started | In progress | First value or Not tested saved |
| In progress | Submitted | Submit: every row valid or Not tested, no open flags |
| Submitted | Published | Publish |
After the window closes, empty rows are treated as "Not entered, window closed" and do not block Submit. **[OPEN]**
A Submitted set edited within the window stays Submitted if still valid; every change is audited.

### 11.2 Publish
Separate step, one test or all submitted tests, by session coach or Admin. Preview "as athlete" plus summary of missing rows and large changes from last time. Athletes then see results and receive a neutral notice. Unpublish is **not** offered. **[OPEN]**
Separate Publish is our proposal for Gujarat; the PM's similar decision was made for Khelotech AMS.

### 11.3 Corrections
- Never overwrite: add a new record linked by `supersedes_id`; reason required.
- Within 7 days: session coach or Admin.
- After 7 days: coach requests, Admin approves or rejects with reason. One open request per record. **[OPEN]**
- Published corrections show "Corrected" and notify the athlete.
- Status, personal best and trends use the latest record.

---

## 12. E1: periodic testing and exceptions (A32 to A34)
| Case | Behaviour |
|---|---|
| Session cancelled | Tests without results go to the Due list. Existing results are kept; cancellation follows training rules |
| Session rescheduled | Tests and session benchmarks move to the linked new session |
| Closed as Not delivered | Tests without results go to the Due list |
| Athlete missed (Absent, equipment, time) | Offer a Due item |
| Unfit | No automatic Due item; coach creates one after return |
| Make-up | Add the Due item to a session not started. A session has one batch; an athlete from another batch joins as Guest with a reason |

### 12.1 Testing plan
Fields: name, tests or battery, batches or athletes, first window start, repeat every N weeks, window length, end date, owner.
It creates **Due items only**, never sessions. Choose "Add to existing session" or "Create session" (tests pre-filled).
Athletes joining a batch later get items from the next round; those leaving have open items dismissed.

### 12.2 Due item states
| State | Meaning |
|---|---|
| Due | Needs a session |
| Scheduled | On a future or open session |
| Done | Has a value in a submitted set |
| Overdue | Window ended and not Done |
| Dismissed | Closed with a reason |
If a linked session is cancelled, the item returns to Due. A test added directly to a session needs no Due item.
Rounds are compared only for the same test version.

---

## 13. E2: biomechanics, video only (A36 to A38) [PM: video only]
| # | Who | Step |
|---|---|---|
| 1 | Coach | Request from athlete profile or a result: athlete, movement, question, priority |
| 2 | Biomechanist | Accept, or decline with reason |
| 3 | Coach or Biomechanist | Link capture to a session |
| 4 | Guardian (minor) or adult athlete | Give video consent |
| 5 | Coach or Biomechanist | Upload video (blocked without consent) |
| 6 | Biomechanist | Mark time points, add measures (Biomechanics tests), observations, recommendations, drills |
| 7 | Biomechanist | Share summary |
| 8 | Coach, athlete | Read shared summary only |
| 9 | Biomechanist | Follow-up date; re-check linked to the first request |

States: Requested > Scheduled > Video added > In analysis > Shared > Follow-up > Closed; or Declined.
The biomechanics deadline is separate from the 7-day result window.
Withdrawal of consent blocks new views, keeping the audit record. **[OPEN]** legal review, including retention and deletion.
No devices and no automatic motion analysis.
Until the Biomechanist role is available (Phase 2) this epic cannot run in the real product.
**[OPEN]** video size, format, storage and retention.

---

## 14. E3: performance analysis (A39 to A41)
No extra test setup; uses **published results only**.
| View | Content |
|---|---|
| Athlete | Trend per test, benchmark line, personal best, change, attendance as context |
| Squad | Tested and missing, distribution and average (5 or more), improved, no clear change, declined, overdue |
| Gaps | Tests below that test's own benchmark |
| Competition | Manual entry or CSV by Admin, Coach, Performance Analyst; "Source not confirmed" [OPEN] |

Never combine different units into one score; no radar chart across units.
Without a smallest-change value, improved or declined is the plain difference by direction.
**Review report:** athlete, period, strengths, gaps, linked results and biomechanics summaries, actions (owner, due date, status), next review date. Draft > Shared. Coach or Admin shares; a Performance Analyst drafts. Athlete sees shared version only. Later changes make a new version. No medical content.
Suggestions are always confirmed by a person.

---

## 15. E4: athlete dashboard (A35)
| Block | Content |
|---|---|
| Next tests | Session, date, tests in order, how to do each |
| My results | Published only: value, status in words, benchmark and source |
| Progress | Previous, personal best, trend |
| Coach feedback | Published comments |
| Biomechanics | Shared summaries |
| Reviews | Shared reviews and actions |
| My drills | Assigned, due date, Mark done |
Existing schedule, attendance and fitness status stay. Phone first.
**Never:** rank, other athletes, squad tables, public leaderboard, unpublished results.
Tests set "not visible to athlete" are hidden everywhere on athlete and guardian screens.
**[OPEN]** Gujarati language (the state prototype requires it; the health and training prototype is English).

---

## 16. E5: training library (A42, A43)
**Item:** name, sport, quality (speed, strength, power, endurance, agility, flexibility, balance, skill), level, instructions, video link, equipment, cautions, status, owner.
Add: Coach, S&C Coach, Biomechanist; Admin manages. Shared items need Admin approval.
**Loop:** gap > filter by quality and sport > coach picks > add to session **plan blocks** [EXISTING, within existing edit rules] or assign to athlete with dates > athlete marks Done > re-test.
The system never assigns automatically. Restricted: warn and show permitted activity. Unfit: block new assignment; existing assignments show a warning.

---

## 17. Data model (logical)
Every record carries `organization_id`, created and updated by and at, and a version number where edited.
| Entity | Main fields |
|---|---|
| test | id, name, category, sport, owner_id, visibility (private, shared), share_status, current_version_id, status |
| test_version | id, test_id, number, template, unit, direction, min, max, decimals, attempts, attempt_rule, instructions, equipment, effort_group, qualities[], athlete_visible, min_change, locked_at |
| rating_criterion | test_version_id, name, level_descriptions[1..5] |
| benchmark_default | test_version_id, gender, age_group, met, elite, source_note |
| battery, battery_item | name, sport, owner, visibility; test_id, position |
| session_test | id, session_id, test_version_id, position, added_by, status (not_started, in_progress, submitted, published, removed) |
| session_benchmark | session_test_id, type (default_copy, override), gender, age_group, met, elite, set_by, locked_at |
| result | id, session_test_id, athlete_id, counted_value_base, counted_value_entered, unit, not_tested_reason, result_status, benchmark_used {met, elite, source}, state (current, superseded), supersedes_id, reason |
| result_attempt | result_id, number, value |
| result_feedback | athlete_id, session_test_id, text, author |
| correction_request | result_id, proposed, reason, state, decided_by, decision_reason |
| import_job, import_row | file, counts; raw, outcome, error |
| testing_plan | tests, targets, first_start, every_weeks, window_days, end, owner, status |
| due_item | athlete_id, test_id, plan_id, window_from, window_to, state, session_test_id, dismiss_reason |
| biomech_request | athlete_id, source_result_id, movement, question, priority, state, session_id, follow_up_date, previous_request_id |
| biomech_media, biomech_marker, biomech_summary | file ref; time, note; observations, recommendations, drill_ids, shared_at |
| consent | existing consent record, new kind "assessment video" |
| competition_result | athlete_id, event, date, discipline, mark, source |
| review_report | athlete_id, period, strengths, gaps, links, next_review, state, version |
| review_action | review_id, text, owner, due, status |
| library_item, drill_assignment | fields in section 16; athlete_id, item_id, from, to, note, done_at |

Constraints: unique (session_id, test_id) for active session tests, regardless of version; one current result per (session_test, athlete); results never hard-deleted; athlete identity comes from the athlete registry and is never created here.
Integration: the standalone product keeps `external_id` only **[EXISTING]**. The ATOM workspace rule (athlete data only from the ETL Master Record) applies when it connects to ATOM. **[OPEN]**
Removing a test from a session before start marks it removed and keeps the audit entry.

---

## 18. Screens
Each has loading, empty, error, success and not-available-for-role states. Entry and athlete screens work on phones.
| ID | Screen | Main users |
|---|---|---|
| AS1 | Test library | Test creators; others per role |
| AS2 | Test builder | Creators |
| AS3 | Battery builder | Creators |
| AS4 | Share approvals | Admin |
| AS5 | Session Tests section and benchmark editor | Coach, Admin |
| AS6 | Testing plans and Due list | Coach, Admin |
| AS7 | Result entry | Coach, Admin |
| AS8 | CSV and Needs attention | Coach, Admin |
| AS9 | Submit, publish preview, corrections | Coach, Admin |
| AS10 | Athlete dashboard | Athlete, Guardian if allowed |
| AS11 | Biomechanics requests, consent, workspace, summary | As section 6 |
| AS12 | Performance: athlete, squad, competition, review | As section 6 |
| AS13 | Training library and assignment | As section 6 |
| AS14 | Reports: athlete (print), session summary, CSV export | Permitted roles |

**Changes to existing screens only:** session form and series dialog (Tests); calendar and session detail (chip); Coach Today (tests today, entry due); roster (Enter results button); session close (progress note, no block); cancel and reschedule; athlete profile (Tests tab); athlete home (card); dashboards, navigation and notifications; settings.

### 18.1 Dashboard tiles
| Role | Tiles |
|---|---|
| Admin | Share approvals, correction requests, entry closing soon, overdue Due items, unpublished submitted sets |
| Coach | Tests today, entry due with countdown, flags, ready to publish, overdue items, reviews due |
| Biomechanist | New requests, waiting for consent, in analysis, follow-ups |
| Performance Analyst | Draft reviews, recently published results |
| Team Manager | Test schedule and completion counts |
| Athlete | Next test, latest results, drills |

---

## 19. Settings
| Setting | Default | Status |
|---|---|---|
| Result entry window | 7 days after session end | [PM] |
| Entry closing reminder | 2 days before | [PROPOSED] |
| Admin approval to share tests and library items | On | [OPEN] |
| S&C Coach can create physical tests | On | [OPEN] |
| Guardian sees child's results | Off | [OPEN] |
| Guardian sees biomechanics summary | Off | [OPEN] |
| Minimum group size for averages | 5 | [PROPOSED] |
| Starter effort order | Section 7.4 | [PROPOSED] |

---

## 20. Messages, notifications, events
### 20.1 Starter messages
| Case | Message |
|---|---|
| Duplicate test | "{Test} is already in this session." |
| Add after start | "This session has started. Tests can't be added or removed." |
| Draft test | "Complete the required fields before using this test." |
| Out of range | "Value must be between {min} and {max} {unit}." |
| Window closed | "Result entry closed on {date}." |
| Submit blocked | "{n} rows still need a value, a reason or a fix." |
| No consent | "Video consent is needed before upload." |
| Edit conflict | "This record changed. Reload and try again." |
| No access | "You don't have access to this." |

### 20.2 Notifications (neutral: no values or medical text)
| Trigger | To |
|---|---|
| Tests added or changed on a published session | Athletes, session coaches |
| Entry closing soon; flagged import rows | Session coaches |
| Results published or corrected | Athlete (guardian if setting on) |
| Share requested / decided | Admin / owner |
| Correction requested / decided | Admin / requester |
| Due item overdue | Plan owner, coach |
| Biomechanics requested, declined, shared, follow-up due | Biomechanist or requester; athlete on share |
| Consent needed | Guardian or adult athlete |
| Review shared; drill assigned | Athlete |

### 20.3 Events
`test.created`, `test.version_created`, `test.shared`, `session_test.added`, `session_test.removed`, `benchmark.changed`, `result.saved`, `result.submitted`, `result.published`, `result.corrected`, `result.window_closed`, `due.created`, `due.overdue`, `biomech.requested`, `biomech.shared`, `consent.video_changed`, `review.shared`, `drill.assigned`, `drill.completed`.

---

## 21. Privacy, security, audit
- Check permission and organisation on the server for every read, write and export.
- Audit actor, active role, time, action, old, new, reason: create, edit, allocation, entry, import, submit, publish, correction, share, consent, video view, export.
- Test results are the Normal sensitivity class **[EXISTING Phase 2 plan]**; body measurements may need tighter access. **[OPEN]**
- Video of minors is sensitive: private storage, no public links, logged views.
- India's DPDP rules: secondary web summaries say under-18 processing needs verifiable parental consent, with limited education exemptions, and report child-data duties from about May 2027. **Not verified from official text. Legal must confirm**, including consent for test data itself, not only video.
- Youth guidance from one source (TrueSport/USADA) advises against public ranking and cautions on body composition testing.

---

## 22. Standards: how each becomes a feature
| Idea | Feature | Evidence |
|---|---|---|
| Same method every time | How-to on entry; versions | Vendor help pages (18-11 research) |
| Sensible test order | Effort groups and warning | NSCA-related summaries |
| Real change exceeds measurement noise | Smallest change that counts | Sportscience |
| India school fitness set (ages 9 to 18: BMI, 50 m, 600 m, sit-and-reach, partial curl-up, push-up; ages 5 to 8: BMI, flamingo balance, plate tapping) | Only an example of a battery an organisation may create | **Secondary study sites. Official PDF not opened. Verify** |
SGFI tests and norms were not researched.

---

## 23. Acceptance tests (Given / When / Then in short form)
| # | Test | Rules |
|---|---|---|
| 1 | Test missing a range stays Draft and cannot be added | A1, A4 |
| 2 | Information only test offers no Best rule and shows no benchmark status | A2 |
| 3 | Unit is locked after the first result; new version leaves old results unchanged | A5 |
| 4 | Another coach cannot see a private test; after approval can use, not edit | A6 |
| 5 | Endurance moved before sprint warns and still saves | A9 |
| 6 | Order change blocked after first result | A9 |
| 7 | A normal training session accepts tests | A10 |
| 8 | Same test twice in a session blocked; allowed in another session | A11 |
| 9 | Add or remove after start blocked on UI and server | A12 |
| 10 | Series "All" skips started sessions | A13 |
| 11 | Session override beats default and leaves default unchanged | A16, A17 |
| 12 | No matching row gives No benchmark | A17 |
| 13 | Equal to Met is Met, for both directions | A18 |
| 14 | Default change does not alter results or already allocated sessions | A19 |
| 15 | Change below smallest value shows No clear change | A20 |
| 16 | Unfit row cannot take a value, including Present observing | A22 |
| 17 | Restricted skip needs a reason | A22 |
| 18 | Unknown CSV ID is flagged and no athlete is created | A25 |
| 19 | Not tested stores no zero | A26 |
| 20 | At end + 25 h attendance is locked and result entry is open | A27 |
| 21 | After end + 7 days entry is rejected by the server | A27 |
| 22 | Stale second save is rejected | A28 |
| 23 | Submit blocked with an open flag | A29 |
| 24 | Athlete sees nothing before Publish | A30, A35 |
| 25 | Correction keeps the original and shows Corrected | A31 |
| 26 | Cancelled session tests appear on the Due list; reschedule moves them | A32 |
| 27 | Plan creates Due items, no sessions; past window shows Overdue | A34 |
| 28 | Athlete screens show no rank or other athlete | A35 |
| 29 | Video upload for a minor blocked until guardian consent | A37 |
| 30 | Coach sees only the shared biomechanics summary | A38 |
| 31 | Analysis ignores unpublished results; groups under 5 hide averages | A39 |
| 32 | Athlete cannot see a draft review | A41 |
| 33 | Drill assignment to an Unfit athlete is blocked | A43 |
| 34 | Each of the 12 roles sees only what section 6 allows; Master Admin sees nothing | Section 6 |
| 35 | Training attendance, concern and status flows behave as before | Regression |

---

## 24. Build slices (not sized by Engineering)
| Slice | Scope | Tests |
|---|---|---|
| AT1 | Permissions, test library, builder, versions, batteries, order, sharing | 1 to 6 |
| AT2 | Session Tests section, series, benchmarks, notifications | 7 to 15 |
| AT3 | Safety gate, entry, CSV, 7-day window | 16 to 22 |
| AT4 | Submit, publish, corrections, basic athlete dashboard, reports | 23 to 25, 28 |
| AT5 | Cancel, reschedule, make-up, testing plans, Due list | 26, 27 |
| AT6 | Performance analysis and training library | 31 to 33 |
| AT7 | Biomechanics, role dashboards | 29, 30 |
Tests 34 and 35 run at every slice.
Suggested order: AT1 to AT5, then AT6, then AT7.
Prototype stages in the master prompt: 0 inspect; 1 = AT1; 2 = AT2; 3 = AT3; 4 = AT4; 5 = AT5; 6 = AT6; 7 = AT7.

Definition of done: rules enforced on UI and server (UI only in the prototype, say so); tests reported Pass, Fail or Not run; all screen states; audit; regression of training and health.

---

## 25. Open decisions
| # | Question | Default used |
|---|---|---|
| Q1 | Are the three main epics E1, E2, E3? | Yes |
| Q2 | Admin approval to share coach tests? | On |
| Q3 | Separate Publish step for Gujarat? | Yes |
| Q4 | Two-level benchmarks as in section 9? | Yes |
| Q5 | Submit and publish after the window closes? | Allowed |
| Q6 | Corrections after 7 days? | Coach requests, Admin approves |
| Q7 | Unpublish? | No |
| Q8 | Guardian access to results and summaries? | Off |
| Q9 | Role rights in section 6 | As listed |
| Q10 | BMI or other calculated tests? | Not included |
| Q11 | Age and gender norm tables: which, and who supplies them? | None shipped |
| Q12 | CSV upload of benchmark tables? | Not in this version; rows typed |
| Q13 | Source of competition results? | Manual or CSV |
| Q14 | Video size, storage, retention, consent withdrawal | Legal and Engineering |
| Q15 | Gujarati language | Not decided |
| Q16 | Tests on Admin late-entry sessions? | Not possible |
| Q17 | Prototype only, real build, or both? | Prototype first |
| Q18 | Overlapping benchmark age groups | Block overlaps |

---

## 26. Alignment needed with other documents
| Document | Change needed |
|---|---|
| Onboarding and RBAC spec | Add assessment resources and rights |
| Training developer document | Add Tests section, Due list hook on cancel; attendance and edit windows unchanged |
| Master CLI context | List this file; resolve its earlier note on result entry and the lock (D8 answers it) |
| Health and training prototype prompt | Its "no Phase 2" scope does not cover this flow |
| Prototype master prompt (27-11) | This file adds detail it does not have: Not delivered and Due item cases, late joiners to plans, benchmark copy on allocation, partial-match ranking, CSV overwrite confirmation |

## 27. Change log
- 2026-11-27 v1.0: first full context file.
