# Standalone AMS — Flow 1: Training Creation, Development Spec (v1.0, 2026-11-26)

**Status:** core decisions locked by PM on 2026-11-26. The defaults in section 12 were filled in to make this buildable and **need PM confirmation before handoff**.

**Superseded on 2026-11-26 by `FRS_flow1_training_and_attendance.md`, which is now the source of truth for Flow 1. Do not hand this file to development.** Where it differs from `training_and_attendance.md`, `centre_setup_flow.md`, `onboarding_and_rbac.md` or `athlete_lifecycle_flow.md`, this document wins for Flow 1. Items marked **(D#)** are defaults listed in section 12.

## 1. Scope
**In:** programmes, collaborators, one-time and recurring sessions, clash checks, session views, private sessions, attendance, leave, athlete view, notifications, basic reporting.

**Out:**
- Injury and medical flow (Flow 2, still being verified)
- **Guardian: removed from all flows until PM asks to add it back.** No guardian role, view or notification
- RPE capture screen (Phase 2; reserve fields only), offline marking (Phase 3)
- Competition handling (Competition/Match is a label only), assessments, alerts

**Needs first:** onboarded staff and athletes, at least one active Venue, and at least one active Roster with a member.

Roster and venue rules (PM, 2026-11-25; these replace `centre_setup_flow.md` where they differ):
- **Roster:** name; one sport from a predefined list; gender Male or Female; no age group; one or more Coaches and one Team Manager, both required. Its Coaches prefill session supervisors. Sport and gender lock once it has sessions. Deleting a roster removes it from Upcoming sessions after confirmation; past sessions keep it.
- **Venue:** name, centre (optional), notes. No capacity.

## 2. Users
**Staff:** Admin, Coach, Team Manager, S&C Coach, Medic, Physio, Psychologist, Biomechanist, Nutritionist, Performance Analyst.
**Athlete:** view only.

A person with several roles acts in one at a time. Each programme, session and supervisor assignment stores the role used, and views show only the active role's items **(D1)**. Clash checks apply to the person across all roles. All changes are audited with actor, active role, time and old → new.

## 3. Data
| Entity | Fields |
|---|---|
| Programme | name, sport(s), start, end, owner (person + role), status, phases (name, dates, focus; optional), collaborators |
| Collaborator | programme, person, role, added by, added/removed time |
| Schedule pattern | programme, label, days, start/end time, venue, session type, rosters/athletes, supervisors, date range, skip-dates, status (active/stopped), creator |
| Session | programme, pattern (optional), date, start/end time, venue, type, rosters/athletes, supervisors, objectives, notes, status, conduct outcome + reason, private flag, shared-venue flag, detached flag, reconstructed flag + reason, creator |
| Attendance | session, athlete, status, reason, marked by, marked role, timestamps, history; reserved: RPE, load, entered by, source |
| Leave | athlete, from, to, reason, recorded by, approved (yes/no), approved by |

Every session belongs to one programme.

## 4. States
- **Programme:** Upcoming → Ongoing → Completed. Upcoming → Cancelled. Completed and Cancelled are terminal.
- **Session:** Upcoming → Ongoing (at start time) → Completed (at end time). Upcoming → Cancelled. Times use the organisation's timezone.
- **Conduct outcome:** Conducted (default) or Not Conducted + reason (Holiday, Weather, Facility Unavailable, Staff Unavailable, Other).
- **Pattern:** active or stopped. A session edited on its own becomes detached and ignores later series edits.

| Record status | Delete | Cancel | Edit |
|---|---|---|---|
| Upcoming programme | Yes, permanent **(D2)** | Yes, record kept; its sessions are cancelled | All fields |
| Ongoing programme | No | No | Extend; shorten only to the last session with attendance or Not Conducted; participants and collaborators |
| Upcoming session | Yes, permanent **(D2)** | Yes, record kept | All fields |
| Ongoing / Completed session | No | No | Attendance, notes, conduct outcome only |

A completed programme does not lock attendance on its sessions.

## 5. Session types
Fixed list: Training, Strength & Conditioning, Recovery, Competition/Match, Assessment/Testing, Meeting/Camp Admin, **Psychology**.
- Any staff role may create any type, **except Psychology: Psychologist only**.

## 6. Permissions
| Action | Who |
|---|---|
| Create a programme | Any staff |
| Edit programme, manage participants and collaborators | Owner, Admin |
| Add sessions to a programme | Owner, collaborators, Admin |
| Edit, cancel, delete a session or pattern | Its creator, programme owner **(D3)**, Admin |
| Mark attendance, add notes, set Not Conducted | Assigned supervisors (any staff role), Admin |
| View non-private programmes, sessions, attendance | All staff |
| Create and manage rosters | Admin only (Team Manager manages members of their rosters) |
| Record leave | Admin; Coach for own rosters or sessions |
| Approve leave | Admin only |
| View own sessions and attendance | Athlete |

Private sessions override this table (section 8).

## 7. User stories and acceptance criteria

### TR-1 Create a programme
**As a** staff member, **I want** to create a programme, **so that** I can plan my area of work.
- Required: name, at least one sport, start, end (not before start). Phases optional, labels only.
- Name unique within organisation + sport **(D4)**.
- Creator becomes owner. Status is set from the dates. A programme entirely in the past is not allowed **(D5)**.
- A programme with no athletes or sessions is allowed and says "No sessions scheduled".

### TR-2 Add athletes
**As a** programme owner, **I want** to add rosters or individual athletes, **so that** the right athletes get sessions.
- Duplicates across rosters count once.
- Removing an athlete keeps history and removes them from Upcoming sessions only.
- An athlete added later joins from the next Upcoming session.

### TR-3 Collaborate
**As a** programme owner, **I want** to invite staff, **so that** they can add sessions to my programme.
- Collaborators add sessions and edit only their own.
- They pick from programme participants and cannot add programme athletes **(D6)**.
- When a collaborator is removed, their sessions remain; the owner manages them.

### TR-4 Create sessions
**As an** owner or collaborator, **I want** one-time and recurring sessions, **so that** everyone knows what happens when.
- One "Schedule Session" form with a One-time / Recurring toggle.
- Required: date or pattern, start/end time, venue, type, at least one athlete, at least one supervisor. Objectives optional.
- Roster default coaches prefill supervisors and can be changed.
- Sessions must fall within programme dates.
- Recurring creates individual sessions. Series edit scope: "this session only" or "this and following", Upcoming only.
- Patterns are listed on the programme page: edit, stop, add skip-dates. Stopping a pattern ends further generation; existing sessions remain until cancelled **(D7)**.
- Extending a programme generates sessions from every active pattern.
- Backdating: up to 30 days, reason required, marked reconstructed.

### TR-5 Resolve clashes
**As a** creator, **I want** one clash summary before saving, **so that** I can fix problems together.
Applies on create, edit, series generation and extension.

| Clash | Result |
|---|---|
| Supervisor double-booked | Block |
| Venue double-booked | Warning; "continue as shared venue" badges both |
| Athlete double-booked | Warning with athlete names |
| Skip-date or organisation holiday | Warning; pattern skip-dates are not generated |

The shared-venue badge is removed when the overlap no longer exists.

### TR-6 See my sessions
**As a** staff member, **I want** separate views, **so that** I know which work is mine.

| View | Contains |
|---|---|
| Assigned to me | I am a supervisor |
| Created by me | I created it |
| Involved | In a programme I own or collaborate on, and in neither view above |

- A session can be in both Assigned and Created, with badges.
- Calendar and list; filters for date, programme, type, athlete.
- A separate read-only organisation calendar shows all sessions, with private ones masked.

### TR-7 Mark attendance
**As an** assigned supervisor, **I want** to mark attendance on my phone, **so that** the record is accurate.
- Allowed only when the session is Ongoing or Completed. It never closes.
- The athlete list is frozen at session start. Each athlete has one record.
- Default is Not Marked, except recorded leave. "Mark all Present" changes **only Not Marked records** and never overwrites leave **(D8)**.
- A reason is required for every status except Present.

| Status | Counts as |
|---|---|
| Present | Attended |
| Absent, Leave | Missed |
| Approved Leave, Holiday, In-Competition, In-Recovery, In S&C | Excused |
| Not Marked | In neither percentage; shown as a count |

- "Medically Unavailable" is **not built**. Until Flow 2 ships, use In-Recovery with a non-clinical reason; screen text must tell users not to enter medical details **(D9)**.
- Edit history (actor, role, time, old → new, reason) shows on the record. Conflicting edits: latest wins, both audited.
- Not Conducted sessions leave all percentages; existing records are kept and flagged.
- Reminder to supervisors 30 minutes after end and next morning if anyone is Not Marked **(D10)**.
- Works as a light web screen on a poor connection; no offline mode.

### TR-8 Record leave
**As an** Admin or Coach, **I want** to record an athlete's leave, **so that** attendance is correct.
- Affected sessions, including ones created later, show Leave. Admin approval changes it to Approved Leave.
- Leave recorded or approved after attendance exists does not overwrite it silently: the user is shown affected sessions and confirms **(D11)**.

### TR-9 Athlete view
**As an** athlete, **I want** my sessions and attendance in one place, **so that** I know where to be.
- Calendar and list, own records only, read only. Athletes see no other athlete's attendance.

### TR-10 Complete a programme
**As an** owner, **I want** a summary, **so that** I can plan the next programme.
- On the end date the programme becomes Completed.
- Summary by athlete: attendance %, engagement %, Not Marked count, sessions and hours by type, Not Conducted count. It updates if attendance is corrected. Private sessions are excluded.

## 8. Private sessions

### TR-11 Protect sensitive sessions
**As a** psychologist or clinician, **I want** sensitive sessions kept private, **so that** an athlete's support is not disclosed.

**Which sessions (set automatically, cannot be switched off)**
- Every Psychology session.
- A Recovery session created in the Medic or Physio role **(D12)**.

**Who sees details:** the session's supervisors and its athletes. Supervisors are limited to Psychologists for Psychology, and Medics or Physios for private rehab **(D13)**. In group sessions, athletes do not see each other **(D14)**.

**Everyone else, including coaches, Admin, programme owner and collaborators,** sees only "Unavailable", the athlete and the time. No title, type, programme, venue, supervisor, notes or attendance.
- Overrides section 6: only private-session supervisors can edit, cancel, mark or add notes.
- Applies to screens, search, filters, counts, exports, API responses, notifications, reminders, clash messages and audit views. Hiding in the interface alone is not enough.
- A venue clash says only "Venue is booked". A supervisor clash says only "Supervisor is unavailable".
- Private sessions are excluded from all attendance percentages, summaries and reports. Athletes and supervisors see their records separately.
- Recording leave never reveals affected private sessions.
- A programme owned in the Psychologist role is visible only to its owner, collaborators and athletes **(D15)**.
- If the only supervisor leaves, Admin can assign an eligible replacement without seeing content **(D16)**.

## 9. Notifications **(D17)**
| Event | Recipients |
|---|---|
| Session or series created, time/venue changed, cancelled, deleted | Athletes, supervisors (one message per series action) |
| Supervisor added or removed | That person |
| Added as collaborator | That person |
| Unmarked attendance | Supervisors |

Private-session notifications show no type or title outside the signed-in app.

## 10. Reporting
By athlete, roster, programme and phase: Attendance % = Present ÷ (Present + Missed); Engagement % = (Present + Excused) ÷ (Present + Missed + Excused); Not Marked count; sessions and hours by type; reconstructed filter. Show "—" when the denominator is zero. Private sessions excluded.

## 11. Edge cases and acceptance tests
| # | Test | Expected |
|---|---|---|
| T1 | Nutritionist creates a Training session, assigns self | Can create and mark |
| T2 | Coach tries to create Psychology | Not offered; API rejects |
| T3 | Admin opens a private session, by screen or API | Only "Unavailable", athlete, time |
| T4 | Coach books an athlete over a private session | "Athlete is unavailable"; warning only |
| T5 | Collaborator edits another person's session | Rejected |
| T6 | Marking an Upcoming or Cancelled session | Rejected |
| T7 | "Mark all Present" with one athlete on leave | Leave unchanged |
| T8 | Athlete in two rosters in one session | One record |
| T9 | Delete an Ongoing session | Rejected |
| T10 | Person is Coach and Physio; times overlap | Blocked as one person |
| T11 | Athlete deactivated | History and name kept; removed from future sessions |
| T12 | Staff member deactivated | Admin manages their programmes and non-private sessions until reassigned |
| T13 | Session crosses midnight | One session, dated by start |
| T14 | Supervisor removed after marking | Records and audit kept |

**Flow 2 hooks:** keep the attendance status list and pre-marking step extendable, so availability status can be added without migrating records.

## 12. Defaults filled in — confirm before handoff
| # | Default |
|---|---|
| D1 | Session views are scoped to the active role |
| D2 | Upcoming records can be permanently deleted (the audit entry stays) |
| D3 | Programme owner can edit or cancel collaborators' non-private sessions |
| D4 | Programme name unique within organisation + sport |
| D5 | No wholly past programmes |
| D6 | Collaborators use programme participants only |
| D7 | Stopping a pattern keeps existing sessions |
| D8 | "Mark all Present" never overwrites leave |
| D9 | In-Recovery is the temporary status for injured athletes |
| D10 | Reminder timing: 30 minutes and next morning |
| D11 | Late leave needs confirmation before changing marked attendance |
| D12 | "Clinician-run rehab" means Recovery created in the Medic or Physio role |
| D13 | Private-session supervisors are limited by role |
| D14 | Athletes in a private group session do not see each other |
| D15 | Psychologist-owned programmes are hidden from others |
| D16 | Admin can reassign a private session without seeing it |
| D17 | Notification events as in section 9 (channel to be agreed with development) |
## 13. Known risks
1. **Minors:** with Guardian removed, no parent is told when a minor misses a session. Onboarding's guardian-consent step is separate from these flows and is unchanged. Legal review of both is needed before real use with minors.
2. **Privacy:** an "Unavailable" block still shows that something is booked. Privacy rules need psychologist and legal verification before real athlete data.
3. **Supervisor limits:** every staff role can now schedule athletes, so athlete clashes and overload may increase. Clash warnings do not block.
