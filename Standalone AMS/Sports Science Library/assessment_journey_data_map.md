# Sports Science Library — Test and Assessment Journey and Data Flow (v0.2, 2026-11-30)

> Current as of `FRS_sports_science_library.md` v1.36. It adds no requirements; the requirements and `handover_inputs_validations.md` (field rules, files) win. Replaces v0.1; its eight gaps (J-01..J-08) are resolved (PM-39 to PM-41). Not tested with users.

## 1. The journey
```mermaid
flowchart TD
  A[Athlete details] --> M
  C[Centre settings] --> T[Tests: built-in, template, custom]
  T --> BA[Batteries - optional]
  T --> BM[Benchmarks - optional]
  BA --> RO[Testing round - optional]
  T --> SE[Tests added to a session]
  BA --> SE
  RO -. link .-> SE
  SE --> M[Record: screen or session file]
  M --> D[Drafts] --> SU[Submitted] --> PU[Publish]
  BM --> PU
  PU --> OUT[Profile, anthropometry, session, rankings, round, athlete views, export]
  IM[Past results file - Admin] --> OUT
```
Setting up (tests, batteries, benchmarks) happens in the library. Assigning happens in a session. A testing round only tracks who has done what.

| Kind of data | Examples | Behaviour |
|---|---|---|
| Configuration | tests, batteries, benchmarks, settings | Versioned or audited |
| Facts | results, trials, conditions, snapshot | Changed only by correction; never hard-deleted |
| Stored reading | benchmark set, row, level at publish | Changes only by Admin re-check or correction |
| Calculated live | change wording, personal best, radar, rankings | From published data; rankings are not stored |

## 2. Data flow, stage by stage
### 2.1 Athlete details
| Input | Entered in | Used by |
|---|---|---|
| Athlete ID | System | File matching |
| Date of birth (full date: Admin and athlete) | Athlete setup | Age, age groups, version rules, age limits, benchmark rows |
| Gender (values open, G1) | Athlete setup | Version rules, benchmark rows, ranking separation |
| Main sport | Athlete setup | Sport applied when the roster doesn't decide |
| Event or position, weight class, level (per sport, dated) | Sport profile | Benchmark rows, ranking filters |

### 2.2 Settings and library
| Input | Checked | Stored | Affects |
|---|---|---|---|
| Built-in on or off, sports | Admin | Per organisation | What can be planned; search |
| Age groups, age-on date | No overlap | Lists | Ranking filters, athlete roster rankings |
| Unusual-result limit | Above 0 | Per organisation and measure | Entry warning; whether a measure is ranked |
| Typical error and source | Source required | Per organisation | **Nothing shown in this release** |
| Test: type, labels, method, measures, attempts, scoring | Type fields; validation | Test version | Entry screen, checks, counted value, graphs |
| Template use, collaborators, validator | Needed for Ready | Test version | Whether a test can be used |
| Battery: order, variants, weights | Ready tests only | Battery version | Session test list; overall ranking |
| Benchmark: source, dates, groups, boundaries | No gaps or overlaps; Admin approves | Set version | Level at publish; radar; ranges on graphs |

### 2.3 Plan
| Step | Input | Creates | Shows in |
|---|---|---|---|
| Testing round | Name, purpose, dates, lead, athletes, tests, baseline | Expected athlete-test pairs | Round progress; Overview |
| Add tests to session | Tests or battery, order | Session tests; variant per athlete | Session, calendar label, athlete My Tests and notice |
| Link | Automatic for one match, or staff choice | Link: pair to session test | "Counts towards" |

### 2.4 Record
Two ways in, same rules:
| Screen entry | Session file |
|---|---|
| One athlete and trial at a time on a phone; by test or athlete | Download > fill > upload > preview (Ready, Needs attention, Will replace) |

| Captured | Added by system |
|---|---|
| Trials per measure, side, stage; rating scores | Counted value; calculations; rating average |
| Method, conditions, time performed | Entry time, recorder, role, source |
| Invalid trial, ended early, at maximum | Snapshot: age, gender, sport, event, weight class, level, body mass and date |
| Not-tested reason, comment, keep value on unusual | Unusual flag and who kept it |

Checks: format and range (blocks publishing); required conditions; unusual result (warns); stale save; entry window (session start to 7 days after end).
**State: Draft.** Seen only by the session's recorders, round lead and Admin.

### 2.5 Publish
Submit > review (flags, sport, benchmark to apply, athlete preview) > publish.
| On publish | Result |
|---|---|
| Result | Visible under access rules |
| Main benchmark by test date and athlete details | Reading stored, or "No benchmark" |
| Own history | Previous, baseline, personal best available |
| Baseline round | Sets baselines where none exist |
| Linked round pair | Shows Published |
| Athlete | One notice, no values |

### 2.6 Past results (Admin)
Pre-filled template > map old tests > declare no rehab, medical or psychology results > upload > preview > publish batch.
Goes to history, graphs, All results, personal best, baseline if chosen, unusual-result comparison. **Never** to rankings, rounds, sessions, attendance or load.

### 2.7 Changes after publishing
| Action | Flow |
|---|---|
| Correct | New record, original kept; Admin approval after the window |
| Void | Leaves graphs and rankings; "Removed" |
| Remove and restrict | Content hidden from every user |
| Late entry | Admin opens one row |
| Athlete detail correction; new or earlier-dated benchmark | Admin re-check with preview; originals kept |

## 3. How it is represented
| Place | Representation | Who | Needs |
|---|---|---|---|
| Library Overview | Work tiles, open rounds, set-up checklist | By role | Queues |
| Round progress | Athlete x test status grid | Staff | Round |
| Session Results | Table; staff dot plot per test; anthropometry column and site chart | Staff; athlete own values | This session only |
| Profile > Performance | Status counts, test rows, small trend graphs, test time chart, history graphs or table | Staff | Published results |
| Profile > Performance radar | Quality radar, or bars below 3 spokes (above 8 on phone) | Staff; athlete | Main band benchmarks |
| Profile > Anthropometry | Composition columns; line charts; site charts; values | All staff; athlete own | Published anthropometry |
| All results | List with full detail and View graph | Staff; athlete own | Published or imported |
| Rankings: roster, session | Table; staff dot plot | Staff (5+); athlete table (8+, top 3 named) | Unusual limit |
| Roster > Performance | Testing progress, latest results table and dot plot, top 5 per test | Staff only | Published results; ranking rules for top 5 |
| Rankings: round, centre | Table; dot plot | Staff only | Same |
| Overall (scored battery) | Table of positions and staff scores | Staff; athlete positions only | Complete results on counted tests |
| My Tests | Upcoming tests and how-to | Athlete | Session tests |
| My Results | Test list, trend graphs, own radar | Athlete | Published |
| CSV export | File | Admin, Coach, S&C, Analyst | All results filters |

**Gender** is always separated in rankings. **Age group** is a staff filter; athlete roster rankings stay within their own group. Not ranked: ratings, body measures, no-direction or target-range measures, imports.
**Not shown in this release:** confirmed change labels and noise bars; athlete ranking graphs; whole-roster trend graphs.

## 4. One value traced (made-up)
| Step | "30 m sprint, 4.53 s" |
|---|---|
| Record | Trials 4.58 and 4.53; best = 4.53; snapshot: 16, female, athletics |
| Check | In range; not unusual |
| Publish | Main set valid that date; row female 15-16; Level 3 of 5 stored |
| Profile | "0.09 s faster than 4.62 s on 12 Jan. We can't yet tell if this is a real change." |
| Radar | Speed spoke at 3 of 5 if latest in the period |
| Rankings | Roster, session and centre, where limit and minimums are met |
| Athlete | Value, change, level, position |

## 5. What stays blank without set-up
| Missing | Effect |
|---|---|
| Main band benchmark | No level, no radar |
| Unusual-result limit | No ranking, no unusual warning |
| Age groups or roster switch | No athlete roster ranking |
| Scored battery | No overall ranking |
| Earlier result | No change wording or unusual check |
| Recent body mass | Per-body-mass values: "Cannot calculate" |

## Sources
See `../sources_register.md`. PM-07 to PM-50; INT-03 (Flow 1). Internal files: `FRS_sports_science_library.md` v1.36, `handover_inputs_validations.md` v1.0, `screens_sports_science_library.md` v0.28. Traced values are made up.
