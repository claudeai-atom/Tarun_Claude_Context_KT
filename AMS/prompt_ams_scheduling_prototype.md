---
name: prompt-ams-scheduling-prototype
description: Paste-ready extension prompt for a coding agent (Claude Code / v0 continuing the existing project) to add Schedule Pattern + recurrence-based session generation to the already-built AMS frontend prototype on Vercel
metadata:
  type: project
---

> **How to use:** paste everything below the line into whichever coding agent has the
> existing AMS prototype repo open (Claude Code with repo access, or v0 continuing the
> same project). This is an *extension* prompt, not a from-scratch build — it assumes the
> screens listed in "Existing prototype scope" below already exist. Derived from
> [[module-ams-session-scheduling]].

---

## Existing prototype scope (as of 2026-09-03)

Frontend-only Next.js prototype, dummy TypeScript data, responsive dark-theme UI.
Covers: Dashboard; Coaches/Athletes listing + profile; Programs listing + details;
Create/edit Program form; Sessions listing; Session calendar/list view; Schedule Session
form; Session details; full Attendance marking flow (Present/Absent/Late/Excused/Unmarked,
mark-all-present, counters, remarks, audit trail); frontend RBAC prototype with 6 seeded
principals, role/scope/permission model, permission-denied messaging; User Management
(Users/Roles/Audit Logs tabs, matrix-based permission toggles). Shared sidebar nav,
principal switcher, shared dummy-data helpers for session lookup, attendance summaries,
permissions, scope checks.

**No recurrence concept exists yet** — every Training Session is created one at a time via
the Schedule Session form. That's the gap this prompt closes.

---

## Extension: Extend the existing AMS (Athlete Management System) frontend-only Next.js
prototype to visualize a new Session creation flow built around recurrence, plus the
downstream effects on Program date changes and pattern management. This is a
frontend-only, dummy-data prototype — do not add a real backend, real conflict-checking
service, or real-time availability checks. The goal is to make the flow tangible enough to
review before it's locked into the PRD, not to ship production logic.

Before writing anything, read the current data model, component structure, and the
existing Create/Edit Program form, Sessions listing, Session calendar/list view, and
Schedule Session form so new work matches existing conventions (dark theme, component
patterns, dummy-data helper structure). Extend the existing data helpers rather than
replacing them.

### New entity: Schedule Pattern

Add a `SchedulePattern` type, related to `Program` as one-to-many (a Program can have
zero, one, or multiple concurrent patterns — this is intentional, not a bug to prevent).

Fields:
- `label` (required, e.g. "Morning", "Evening", "Weekend Conditioning") — needed the
  moment a Program has more than one pattern, so keep it required even for the
  single-pattern case
- days of week
- start time / end time
- Zone
- default Roster(s) / individual athletes
- default Supervisor(s)
- date range, constrained to fall within the parent Program's own start/end dates
- skip-dates / exceptions list (holidays, closures)
- `status`: `active` / `stopped` — `stopped` means this pattern is excluded from future
  generation (e.g. when a Program's end date is extended, per "Program date changes"
  below). Set only by an explicit "Stop this pattern" action on the pattern itself (see
  "Managing an existing pattern" below) — never a side effect of editing or detaching an
  individual session. Deliberately a different concept from a Session's own `detached`
  flag below: `status: stopped` is series-level (stop generating more occurrences),
  Session `detached` is instance-level (this one occurrence no longer follows bulk
  pattern edits).

Each generated `TrainingSession` should carry a nullable `generatedFromPatternId` and a
`detached` flag. A session with no pattern id is a manually-created one-off — that path
must stay available alongside pattern generation, not be replaced by it.

### Session creation flow changes (single entry point, not Program creation)

**The Program create/edit form stays exactly as it is today — no Pattern step there.**
Program remains a simple shell: name, org, date range, enrollment. Recurrence is
triggered from Session creation instead, because that's already the existing, separate
entry point admins use to add sessions to a program, and it's the natural place to decide
"this repeats" incrementally, including adding a second concurrent pattern to an
already-Ongoing program later.

1. Extend the existing "Schedule Session" form with a mode toggle: **One-time** (today's
   existing behavior, unchanged) vs **Recurring**. Recurring mode collects the
   `SchedulePattern` fields defined above instead of (or in addition to) the
   single-session fields.
2. On submit (Recurring mode), create a `SchedulePattern` record (one-to-many under the
   selected Program — a Program can end up with zero, one, or multiple concurrent
   patterns, each added via a separate pass through this same flow) and generate the full
   set of Session rows implied by its date range × days-of-week, respecting skip-dates.
   **This generation step must actually write into the same shared session data/helpers
   the Sessions listing and calendar read from — see "Known prototype bug" below before
   implementing this.**
3. Before final confirmation, show a preview: total sessions to be created, plus a
   consolidated conflict summary if any generated session's Zone/Coach/time window
   collides with an existing session — including collisions *between this new pattern and
   any other pattern already on the same Program* (e.g. same coach double-booked across
   Morning and Evening), not just against other Programs. Keep the conflict summary
   "blind" — show only the clashing resource and time window, not which other
   program/org owns it, to match the existing RBAC scope-visibility rules already
   documented for this module.
4. One-time mode remains exactly the existing Schedule Session form, for one-off sessions
   outside any pattern (e.g. a makeup class) — unchanged.

Each generated `TrainingSession` should carry a nullable `generatedFromPatternId` and a
`detached` flag, same as before — only the creation entry point moved, the resulting data
shape didn't.

### Session list / calendar changes

- Calendar and list views should visually distinguish sessions by pattern label within a
  Program (e.g. color or tag per pattern), so Morning vs Evening is scannable at a
  glance.
- Session detail view should show its origin: "Generated from pattern: Morning" (linking
  to the pattern) or "Manually created," plus a "Detached from pattern" indicator if it's
  been edited independently since generation.

### Managing an existing pattern (separate from creating one)

Creating a new pattern happens only through Schedule Session's Recurring mode, per above
— **do not** add pattern-editing UI to the Program create/edit form, that's the thing
this design deliberately moved away from. Instead:

- Add a **Patterns** list to the Program details page — read-only rows showing each
  pattern under that Program (label, days/time, Zone, date range, status), one row per
  pattern, purely a management surface for patterns that already exist. Clicking a row
  opens pattern edit.
- Session detail's "Generated from pattern: Morning" link (per "Session list / calendar
  changes" below) should open the same pattern edit view.

Editing a pattern's schedule (time/days/roster/supervisor) from that view must offer
"this session only" vs "this and following" — scoped strictly to *that pattern's*
sessions, never sibling patterns in the same Program.

- Only future, unlocked (Upcoming-status) sessions are eligible for bulk edit. A session
  is locked once its date has passed — locked sessions must never be touched by a pattern
  edit, matching the existing session lock rule already in the prototype.
- "This session only" edits should mark that session `detached: true`.
- The same pattern edit view is where the "Stop this pattern" action (setting
  `status: stopped`) lives.

### Program date changes

- Extending an Ongoing Program's end date should regenerate sessions off *every* pattern
  on that Program still `status: active` (skipping any `stopped`), each independently,
  re-running the same conflict preview/summary as initial creation.
- Shrinking a Program's end date remains bounded by the last locked session — only
  future, unlocked, pattern-generated or manual sessions can be removed to shrink
  further.

### Audit log

- A single pattern-generation action (e.g. "Pattern 'Morning' generated 12 sessions")
  should appear as one grouped audit entry, not 12 individual "session created" entries,
  so the audit trail stays readable.

### Explicitly out of scope for this pass

- No changes to the Attendance flow or its permission model — attendance must remain
  fully unaware of whether a session came from a pattern or manual creation.
- No new RBAC resource for Schedule Pattern — pattern create/edit permission mirrors
  Training Program's existing permission (Admin-only in this prototype's current
  scope), it is not a separate row in the permission matrix.
- No real backend, no persistence beyond the existing dummy-data layer, no external
  calendar/zone-availability integration.

### Known prototype bug to check before/while implementing

An earlier partial pass on this repo added Pattern config to the **Program** form (an
approach since superseded — recurrence now enters through Session creation, per above)
and the generated sessions never appeared in the Sessions list/calendar. Two likely
causes, either or both, and both still apply regardless of which form triggers creation:

1. The recurrence-expansion logic (loop over date range × days-of-week, applying
   skip-dates, producing session objects) was never actually written or never called on
   submit — only the form field for Pattern config was added.
2. Even if that logic exists, it may be writing to isolated local state instead of the
   shared session data/helpers that the Sessions listing and calendar actually read from
   — two disconnected data stores.

Fix this as part of the extension: confirm there is one shared session data source, and
that pattern generation calls a real function that pushes new `TrainingSession` rows into
it, not just a config object living somewhere else.

### Acceptance walkthrough

Once built, walk the flow end-to-end: create a plain Program (no patterns at creation
time), then go to Schedule Session twice — once in Recurring mode for a "Morning"
pattern, once for an "Evening" pattern, both under that same Program — and confirm both
land as two independent, concurrent patterns. See the generated calendar distinguish the
two by label, edit the Morning pattern with "this and following" and confirm it never
touches Evening's sessions, and confirm locked/past sessions are untouched by that edit.
