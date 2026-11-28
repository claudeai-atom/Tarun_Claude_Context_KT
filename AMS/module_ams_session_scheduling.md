---
name: module-ams-session-scheduling
description: "AMS Session Scheduling — in-progress design to fix repetitive manual Training Session creation under a Program; Schedule Pattern proposal, awaiting product/account team gap list"
metadata: 
  node_type: memory
  type: project
  originSessionId: a18f750b-e7bf-4d79-9d72-3dff47479715
  modified: 2026-09-05T10:47:42.548Z
---

**Status (2026-09-05): design settled, now in prototype-build phase.** Gap confirmed as exactly the problem statement (nothing new): one-by-one session creation is hectic. Design pressure-tested and refined (see below). Extension prompt for the existing frontend-only AMS prototype (built on Vercel, Next.js, dummy data) saved to `AMS/prompt_ams_scheduling_prototype.md` in the claude-context repo — **read that file before continuing this thread**, it's the paste-ready spec currently being built against.

**Problem statement (from user):** Flow today is Program → many individual Sessions, each taking attendance (and future: assessment). Creating each Session manually — date, time, Zone, rosters, supervisors — repeated per occurrence (e.g. 24 times for a twice-weekly 12-week program) is "hectic." User wants an ideal solution, framed as a gap identified by product and account teams.

**Why this matters / where it connects:**
- Directly answers a still-open question already logged in [[module_ams_training_program_lifecycle]]: "does extending an Ongoing program's end date auto-generate new sessions off the original recurrence rule, or require manual addition?"
- Directly resolves AG2 in [[module_ams_attendance]]: the Session status model (`Published → Upcoming/Ongoing/Completed/Cancelled`) is referenced by Attendance but was never written down as its own spec — Scheduling is that missing spec.
- Same shape of problem as [[bms_subscription_flow_design]] (BMS unified per-day/subscription inventory via a Booking Mode field generating slot instances from one definition) — worth a structural comparison, not a copy, since AMS sessions have per-instance lock/attendance state BMS slots don't.

**Proposed solution (given verbally, not yet confirmed by user) — "Schedule Pattern":**

1. **New sub-entity `Schedule Pattern`, attached to Program** (not fields on Program itself). Reason: Programs already allow concurrent patterns within one batch (per lifecycle doc's "concurrent programs" rule) — locking one pattern per Program would force artificial Program-splitting for something like "Mon/Wed/Fri skill + Sat conditioning" run as one program.
2. **Pattern captures:** required `label`, days of week, start/end time, Zone, default Rosters/individuals, default Supervisors, date range bounded by the Program's own start/end.
3. **Generation materializes real Session rows immediately** — not a lazily-derived virtual recurrence. Each generated Session must independently carry the existing lock/cancel/Not-Conducted/attendance behavior; a virtual session would break all of that.
4. **Editing a pattern after generation must not silently touch locked/past sessions** (Session lock rule stands). Needs a "this session only" vs "this and following" choice at edit time, scoped to future Upcoming sessions only. Recommended default: apply to all future Upcoming, with a confirmation showing count affected.
5. **Skip-dates / exception list** on the pattern (holidays, ground closures) instead of manual per-session deletion — still routes through the existing Upcoming-only delete rule.
6. **Conflict detection (FR-V4 blind check) must batch at generation time** — validate the whole generated set up front with one consolidated conflict summary, not per-session rejections mid-generation.
7. **Resolves the open lifecycle question directly, corrected 2026-09-05:** extending an Ongoing Program's end date auto-generates new sessions off **every pattern still `status: active`** on that Program, each independently — not "the last-active pattern" (singular), which only held under the wrong assumption of one pattern per Program.

**Why Pattern lives under Program, not on Session (settled 2026-09-04):** a recurrence rule generates many Sessions, so it can't be a property of one of the rows it produces — same master/occurrence problem every calendar system (Google Calendar, Outlook, iCal) solves by keeping the rule on a series object, never an occurrence. Putting it on Session would also force every "edit the series" action to bypass Session's own instance-level rules (lock, edit restrictions) — the same category error Attendance already hit and fixed once. The real grain is three levels: **Program** (enrollment/reporting boundary) → **Schedule Pattern** (recurrence generator / series master) → **Session** (operational unit attendance touches). Program isn't a shell in the way; it's what lets multiple concurrent Patterns (see below) be scoped to one enrollment.

**Multiple concurrent Patterns per Program is a first-class case, not an edge case (settled 2026-09-04):** e.g. a "Morning" pattern (Mon/Wed/Fri) and an "Evening" pattern (Tue/Thu) under one Program, each fully independent (own days/time/Zone/roster/supervisor). This forced three refinements to the design above:
- **Pattern needs a required `label` field** (e.g. "Morning"/"Evening") — didn't matter with one pattern per Program, now required so the Session list/calendar/edit UI can distinguish which series a session belongs to.
- **FR-V4 conflict detection must also check across sibling Patterns within the same Program**, not just across Programs — e.g. same coach double-booked between a Program's own Morning and Evening patterns is a real clash batch generation must catch.
- **"This session only / this and following" edit scope must be Pattern-scoped, not Program-scoped** — editing Morning must never surface Evening's sessions for bulk edit just because they share a Program.

**Entry point moved from Program creation to Session creation (settled 2026-09-05).** Data model is unchanged — Pattern still belongs to Program, for the master/occurrence reasons above. What changed is which screen *triggers creating* one: originally proposed as a step inside the Program create/edit form, now moved to the existing "Schedule Session" form (adds a One-time / Recurring mode toggle there), leaving the Program form untouched as a simple shell. Reasoning: Sessions are already created via their own separate flow in the current prototype, so recurrence belongs where admins already go to add sessions — not as new weight on Program creation. This also makes "add a second concurrent pattern to an already-Ongoing program" fall out naturally (just schedule another session, choose Recurring again) instead of needing a separate "edit Program to add a pattern" sub-flow.

**Managing (editing/stopping) an existing pattern needed its own entry point — caught 2026-09-05 during a consistency pass.** Moving creation off the Program form left "how does an admin edit or stop a pattern that already exists" undefined — the doc no longer implied it happens on the Program form, but never said where it does happen instead. Resolved: a read-only **Patterns** list on the Program details page (one row per pattern: label, days/time, Zone, date range, status), plus the "Generated from pattern: X" link already planned on Session detail — both open the same pattern edit view, which is where "this session only / this and following" and the stop action live. This is a management surface for existing patterns, not authoring UI on the Program form, so it doesn't reopen the entry-point decision above.

**`detached` was overloaded across two entities — also caught in the same pass.** Pattern had a `status: active/detached` field; Session independently had its own `detached` flag (set by a "this session only" edit) — same word, two different concepts (series-level stop vs. single-instance divergence), and nothing defined what action would flip the Pattern-level one. Fixed: Pattern's field renamed to `status: active/stopped`, set only by an explicit "Stop this pattern" action in the pattern management view above — never a side effect of any session-level edit. Session's own `detached` flag is unchanged.

**Prototype status (2026-09-05):** extension prompt written and saved (`AMS/prompt_ams_scheduling_prototype.md` in claude-context repo), now updated to reflect the Session-creation entry point above. A first partial pass on the actual prototype added Pattern config to the Program form (the now-superseded approach) but generated sessions never showed up in the Sessions list/calendar — diagnosed as most likely either (a) the recurrence-expansion loop was never implemented/called on submit, and/or (b) Pattern config and the Sessions list read from two disconnected data stores. Both causes still apply regardless of entry point; fix is folded into the saved prompt. Not yet confirmed against actual code (no repo access from this session — prototype lives on Vercel, not found locally on this machine).

**Not yet decided / open:**
- Whether Schedule Pattern needs its own status/lifecycle, or is purely a generation tool with no persistent identity after sessions are created.
- Interaction with the still-open "duplicate program name uniqueness" and "backdated creation" questions from the lifecycle doc.
- Whether editing a Pattern's default roster *after* generation cascades to not-yet-started generated sessions, or each generated session's roster is independent from generation time onward (leaning: no cascade, generation-time copy only — not yet confirmed with user).

Related: [[module_ams]] · [[module_ams_training_program_lifecycle]] · [[module_ams_attendance]] · [[module_ams_access_scope_ownership]] · [[bms_subscription_flow_design]]
