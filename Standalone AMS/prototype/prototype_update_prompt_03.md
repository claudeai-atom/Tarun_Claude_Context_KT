# Prototype update 03: PRD v1.2 (2026-11-26), for AI Studio

Replaces update 02. Apply after update 01. Works whether or not update 02 was pasted.
Based on `../FRS_flow1_training_and_attendance.md` v1.2, including unconfirmed defaults. Masking here is visual only, not real security.

---

Update the existing AMS prototype. **Keep unchanged unless listed:** medical case, Return Plan, Physio proposals, availability and "Unfit (derived)" attendance, readiness rules and board, Hooper form, rosters, venues, styling, demo clock. Reuse existing components. Some items may already exist: change them to match, don't duplicate. These rules replace any conflicting earlier ones. No Guardian role, view or notice.

## 1. Roles and creation
- Ensure personas **Psychologist** (Dr. Kavya Nair) and **S&C Coach** (Vikram Singh) exist, with Calendar home and Today rail.
- Session types: add **Psychology** (only the Psychologist can create it).
- Admin, Coach, S&C Coach, Medic, Physio, Psychologist and Team Manager can all create programmes and sessions, including drag-to-create. Athletes are view-only. Items and views follow the active role; clash checks cover the person across roles.
- Calendar tabs replace "Only mine": **Assigned to me** (default), **Created by me**, **Involved** (programme I own or collaborate on, and in neither other tab), **Organisation**.
- Collaborators (any staff) are added by the owner or Admin. They add sessions using programme athletes only and edit only their own. A collaborator can mark attendance only if also a supervisor. Owner and Admin may add a non-participant to a single session.
- Session or series edit/cancel/delete: creator, programme owner, Admin. Any assigned supervisor can mark attendance, add notes and set Not Conducted; Admin too. Leave: Admin and Coach record, Admin approves.

## 2. Private sessions: Psychology only
- Every Psychology session is automatically private; supervisors must be Psychologists. **Rehab is NOT private** (remove any private-rehab logic and seed flags). A session cannot be changed to or from Psychology.
- Only its supervisors and athletes see details (athletes don't see each other). Everyone else, including Admin and the programme owner, sees "Unavailable", athlete and time only. Only its supervisors manage it. Programmes owned by the Psychologist are visible only to owner, collaborators and their athletes.
- Use one shared access function for calendar, drawer, programmes, rosters, profiles, search, counts, dashboards, notifications and clash messages ("Athlete is unavailable", "Venue is booked", "Supervisor is unavailable"). Exclude private sessions from others' reports and totals.

## 3. Rules and attendance
- Programme name unique per sport; not wholly in the past. Only Upcoming programmes and sessions can be cancelled or deleted. Ongoing programmes can be extended, or shortened only to the last marked or Not Conducted session.
- Athlete list freezes at start. "Mark all Present" changes only Not Marked rows. Leave changing already-marked attendance needs confirmation. There is no "Medically Unavailable" status. All reason, objective and note fields show "Don't enter medical details".
- **Substitute:** on Ongoing/Completed sessions, creator, programme owner or Admin can add a substitute supervisor with a reason; keep earlier supervisors, label "Substitute", block double-booking. For Psychology, an existing supervisor or Admin can assign another Psychologist; Admin cannot assign themselves and sees no details.
- **Added after start:** supervisor (or Admin) can add an unlisted athlete to this session only, with reason and label.
- **Added in error:** a flag with reason, reversible. Excluded from percentages, counts, load, reminders and athlete view; history stays.
- **Late / Left early:** optional labels and note on Present only; no effect on percentages.
- **Unmarked list:** Admin sees completed non-private sessions with Not Marked, with a Remind button and last-reminded time.
- Attendance % = Present/(Present+Missed). Engagement % = (Present+Excused)/(Present+Missed+Excused). Zero denominator shows "—".

## 4. Training load
- Replace the existing RPE screen's rules with these. Load = effort 1-10 × minutes, labelled **"Staff-rated load"**. Athletes never enter or edit it.
- Collection is per session, with no programme-level switch: on for Training, S&C, Competition; on by default but switchable for Assessment; off by default but switchable for Recovery; never for Psychology or Meeting.
- Who plans and enters: **non-rehab** = Admin, or assigned supervisors acting as Coach or S&C Coach. **Rehab** (Recovery created as Medic or Physio) = only that session's supervisors.
- Optional **planned effort** at scheduling, locked at start; planned load uses scheduled minutes.
- Actual: Completed and Conducted only, Present only, no deadline. Group value then adjust per athlete (flag group values; confirm before overwriting). Minutes default to duration, range 1 to duration. Audit every change.
- Exclude load if Not Conducted, no longer Present, or Added in error. **Missing is not zero:** show "5 of 6 sessions rated" and mark totals Incomplete.
- Session page: rated/missing athletes and planned vs actual. Remind those allowed to enter, 30 minutes after end and next morning.
- Athlete "My log": own planned and actual load.

## 5. Athletes page and single profile
- New **Athletes** nav item for every staff role: all athletes; search by name; filters sport, gender, roster, availability. Columns: name, sport, gender, rosters, availability, status vs baseline, Attendance %, this week's load with coverage. Default sort by name; no ranking. Deactivated hidden unless filtered. Athletes cannot open it.
- Clicking opens one profile (also used from every other athlete link). Header: photo, name, sport, gender, rosters, availability chip, status vs baseline. Tabs:
  - **Overview:** basic details, programmes, upcoming sessions, summary cards for attendance, load, readiness and latest performance.
  - **Training load:** daily and weekly bars, 28-day trend, by session type, planned vs actual, coverage. No ACWR or injury wording on this tab. Note "Training outside AMS is not included".
  - **Attendance:** percentages, status counts, history.
  - **Readiness:** status vs baseline, rules that fired with numbers, Hooper answers and trends, from existing data.
  - **Availability:** status history, permitted activity, return stage.
  - **Performance:** example test and competition results with trend charts, banner "Demo data. Performance module not yet designed". No composite score. Psychology tests appear only for the Psychologist.
- Load and attendance totals always show "Excludes private sessions", for every athlete.

## 6. Staff access (replaces earlier restrictions)
- **All staff, including Admin, Team Manager, Biomechanist or Analyst if present,** can view every athlete's profile, attendance, load, readiness, individual wellness answers, availability, return stage and performance. Viewing gives no edit rights.
- Still restricted: Psychology sessions, notes, attendance and tests; medical diagnosis, clinical and treatment notes and medical files (Medic and care team only, as already built).
- Remove old messages or guards that hide readiness, wellness or load from Admin or Team Manager. Athletes see only their own data and still don't see the readiness label.

## 7. Demo data
Seed: a coach programme with an S&C collaborator; sessions from S&C, Physio and Psychologist; one private Psychology session; one visible rehab session with load; planned and actual load over 28 days with some missing ratings; one substitute, one Added after start, one Added in error, one Late athlete, unmarked sessions; performance examples for several athletes.

## Check before finishing
1. Athlete cannot enter effort or open the Athletes page.
2. Physio cannot enter load on a Training session; the rehab supervisor can on rehab; Admin cannot on rehab.
3. Team Manager sees all profile tabs, but no clinical notes or Psychology details.
4. As Admin and Coach, no Psychology title or type appears anywhere.
5. A missing rating never counts as zero.
