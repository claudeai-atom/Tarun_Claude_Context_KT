# Standalone AMS — User Stories: Training Creation and Medical Attention (v0.2, 2026-11-26)

**Guardian is removed from all flows until PM asks to add it back (2026-11-26).**

## Flow 1: Training creation
Core decisions locked. Source of truth: `FRS_flow1_training_and_attendance.md`.

---

## Flow 2: Injury or medical attention — DRAFT, still to be verified and refined
Tags: **[PROPOSED]** needs PM confirmation; untagged items come from existing Standalone AMS drafts. Older drafts mention guardian notices; those no longer apply.

**Emergency first:** AMS is not an emergency service. Staff follow the centre's emergency procedure, then record it.

```mermaid
flowchart TD
  A[Report] --> B[Case opens, status updates] --> C[Medic triage]
  C --> D{Return plan needed?}
  D -->|No| E[Recorded as no plan needed, then set Fit]
  D -->|Yes| F[Staged return, daily follow-up]
  F -->|Setback| F
  F -->|Final clearance| G[Fit, optional return period]
  E --> H[Case closed]
  G --> H
  G -->|Setback| F
```
This flow assumes the centre has a Medic.

### MED-1 Athlete flags pain or illness
**As an** athlete, **I want** to flag pain or illness in my morning check, **so that** staff can see it.
- **PM, 2026-11-25:** athletes cannot mark themselves Unfit or Restricted. The flag creates no case and changes no status.
- To verify: how an athlete who needs medical attention gets help outside the morning check.

### MED-2 Staff report
**As a** Coach, Medic or Physio, **I want** to mark an athlete Unfit or Restricted from a session, athlete list or profile, **so that** a case opens and nothing is missed.
- To verify: whether other session supervisors can report.
- Attendance for the current session stays Present (left early), never Absent.

### MED-3 Status and notices
**As a** coach or supervisor, **I want** to see Fit, Restricted (with permitted activity) or Unfit, **so that** I plan safely.
- I never see diagnosis or notes.
- Athlete and coach get neutrally worded notices.

### MED-4 Effect on sessions
**As a** supervisor, **I want** upcoming sessions to reflect current status, **so that** attendance is fair. Applies to every session type, whoever created it.
- Unfit (injury or illness): excused. (The older "excused, unconfirmed" self-report rule needs review, since athletes no longer set status.)
- Unfit (other reason): supervisor decides.
- Restricted: expected to attend, permitted activity only.
- Past sessions do not change, except by an audited Medic or Admin correction.
- To reconcile with Flow 1: private sessions, and the temporary In-Recovery status.

### MED-5 Triage
**As a** Medic, **I want** to receive, claim and assess cases by priority, **so that** urgent ones go first.
- Red-flag reports are urgent.

### MED-6 Return plan
**As a** Medic, **I want** to create a staged return plan or record "no plan needed", **so that** the athlete returns safely.
- Each stage sets status, permitted activity and whether competition is allowed.
- Clinicians define stages; the system recommends none.

### MED-7 Rehab
**As a** physio on the care team, **I want** to run rehab, write treatment notes and propose stage changes, **so that** progress is visible.
- Only the Medic advances stages (delegation on hold).
- **[PROPOSED]** Physio may set Restricted or Unfit and permitted activity.
- Rehab can be scheduled as a private Recovery session through Flow 1.

### MED-8 Daily follow-up
**As an** athlete with an open case, **I want** to answer Better / Same / Worse in my morning check, **so that** the team knows how I am.
- Pain score and note are optional. Two "Worse" days in a row prompt Medic review. Status never changes automatically.

### MED-9 Ask to return
**As an** athlete, **I want** to say I am ready, or not ready, **so that** I am heard.
- It notifies the Medic and coach and does not change status.

### MED-10 Clearance
**As a** Medic, **I want** to give final clearance, **so that** only medically cleared athletes return fully.
- With a plan, coach and Admin cannot advance stages or set Fit.
- Medical clearance is separate from the coach's selection decision.
- **Without a plan (existing draft, to verify):** when a coach may set Fit. The older rule was written around athlete self-reports.
- **[PROPOSED, closes a gap]** where clinical staff exist, a coach cannot set Fit on an injury or illness case until the clinical lead creates a plan or records "no plan needed". Needs a backup reviewer.

### MED-11 Return period and closure
**As a** Medic, **I want** an optional monitoring window after return, then to close the case, **so that** setbacks are caught.
- After a setback I can step back a stage or reopen the case.

## Where the flows meet
| From | To | Link |
|---|---|---|
| Training | Medical | In-session report (MED-2) |
| Medical | Training | Status pre-marks attendance and shows permitted activity (MED-4) |
| Medical | Training | Rehab scheduled as a session (MED-7) |

## Not covered
- No clinical staff or physio-only centres (see `medical_roles_and_responsibilities.md`).
- Mental health concern or crisis: the medical flow was not designed for it; needs a psychologist's input.
- Alerts module (on hold).

## Flow 2 open points
- Coach-Fit gap (MED-10).
- Physio status rights (MED-7).
- Reconcile with Flow 1 (MED-4).
