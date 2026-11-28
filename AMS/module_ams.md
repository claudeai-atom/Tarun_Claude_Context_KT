---
name: module-ams
description: Athlete Management System (AMS) — Sports Platform module for the athlete development lifecycle. Architecture, decisions, risks, roadmap.
metadata:
  type: project
---

**AMS** manages the operational athlete-development lifecycle — academies, batches, training programs/sessions, attendance, basic performance records. **Not the system of record for users** (Athletes, Coaches, Support Staff come from ATOM); AMS only assigns them into operational workflows. Sits between athlete onboarding (ATOM), facility availability ([[module-fms]]), and competition participation ([[module-tms]]/GMS).

**Most important architectural decision — AMS does NOT own users:** it cannot create/delete/edit Athlete or Coach profiles. It only owns operational data: academy/batch assignment, training programs, sessions, attendance, performance records, coach/support-staff assignment.

**Hierarchy:** `ATOM Users (Athlete/Coach/Support Staff) → Academy → Batch → Training Program → Training Sessions → Attendance/Performance/Notes`.

**Current scope (Phase 1):** Academy, Athlete, Coach, and Support Staff management; Batch management; Training Program; Training Session; Training Calendar; Attendance; basic Performance Records. All currently status **"Planned"** (pre-build), per §18 of the handoff doc.

**Functional areas:**
- **Academy:** groups Coaches, Support Staff, Athletes, Batches within a project.
- **Athlete:** AMS stores only operational info (assigned academy/batch/coach, training history, attendance, performance) — profile/identity is ATOM's.
- **Coach:** identity from ATOM; AMS assigns academy/batches/programs, conducts sessions, records attendance/observations.
- **Support Staff:** currently an independent user type — flagged as an architectural concern (see Risks below).
- **Batch:** the operational training group (name, sport, coach, athletes, venue, schedule). One athlete may belong to one or more batches (rule pending).
- **Training Program:** parent entity (duration, objectives, coach, target batch, period) containing multiple Training Sessions.
- **Training Session:** the operational execution unit (date, time, venue, coach, objectives, exercises, attendance, notes).
- **Calendar:** monthly/weekly views, coach/batch/venue scheduling; conflict detection is future.

**Roles:** Admin (full access), Sub Admin (limited admin), Coach (manage assigned batches, attendance, sessions), Support Staff (RBAC-limited), Athlete (view own schedule/attendance/programs).

**RBAC principle (important):** AMS permissions govern AMS activities only, never user lifecycle. Permissions like "Create Athlete"/"Delete Coach" should NOT exist in AMS — only "Assign Athlete", "Assign Coach", "Create/Edit Batch", "Create Program", "Record Attendance/Performance". Existing lifecycle-permission entries are flagged as a risk to remove.

**Key finalized decisions:** users always come from ATOM, AMS never creates them; Training Program is parent, Sessions belong to Programs; Batch is the operational grouping that Programs attach to; Calendar is scheduling-only, business logic lives in Programs/Sessions; venue selection comes from FMS, AMS never creates facilities.

**Risks identified:**
1. Coach modeled separately from Support Staff — limits future extensibility. Recommendation: make Coach a Support Staff subtype (Coach, Physiotherapist, Biomechanist, Psychologist, Nutritionist, Doctor, Strength & Conditioning Coach all under one Support Staff hierarchy). Current workaround is RBAC only.
2. ATOM lacks a Support Staff sub-type taxonomy (Doctor, Physiotherapist, Nutritionist, Biomechanist, Psychologist) — temporary RBAC workaround; long-term fix belongs in ATOM's user taxonomy, not AMS.
3. Current permission model includes user-lifecycle permissions inside AMS, violating the ownership boundary — recommended removal.

**Open questions:** can an athlete belong to one/multiple academies or multiple simultaneous batches; can one coach manage multiple batches or vice versa; can a batch have multiple active programs; is attendance session-based, daily, or check-in/check-out; what performance metrics to capture (needs sport-specific extensibility); which events need reminders (upcoming sessions, missed attendance, program completion).

**Integrations:** ATOM (users, projects, orgs, sports, RBAC foundation) — hard dependency, AMS cannot function without it; [[module-fms]] (venues/facilities/training locations for sessions); [[module-bms]] (optional booking of training facilities); [[module-tms]] (competition participation, athlete availability, tournament linkage; future: training load referencing competition schedules); GMS (multi-sport event participation, reusable athlete data); Reporting/MIS (attendance, utilization, performance, coach activity).

**Roadmap (4 phases):** Phase 1 Foundation (current scope, listed above, all "Planned"); Phase 2 Athlete Development (performance tracking/KPIs, goal management, coach notes, assessments, training analytics, notifications, document management — "Backlog"); Phase 3 Sports Science (medical/injury, wellness, nutrition, load monitoring, testing, athlete timeline — "Backlog"); Phase 4 Intelligence & Integrations (wearables, AI insights, video analysis, competition sync from TMS/GMS, facility optimization with FMS/BMS, executive dashboards, mobile — "Future").

**Recommended build order:** (1) Foundation — academy mgmt, athlete/coach/support-staff assignment, RBAC; (2) Operational layer — batch, program, session, calendar, attendance; (3) Reporting layer — MIS/coach/attendance/training reports; (4) Athlete development — performance tracking, assessments, goals, timeline; (5) Sports science — medical, wellness, nutrition, load monitoring, rehab; (6) Intelligence — wearables, AI recommendations, predictive analytics, advanced dashboards.

Related: [[module-fms]] (training venues), [[module-bms]] (facility bookings), [[module-tms]] (competitions). Handoff doc dropped 2026-07-07; overall architecture/user-ownership model/academy/batch/program/session/calendar all "Defined", RBAC "partially defined (needs ATOM improvements)", performance tracking "basic concept only", medical/wellness "not started".
