---
name: module-ams-attendance-decisions
description: "AMS Attendance design decisions (2026-08-14) — two-layer status model, excused-vs-missed bucketing rule, roster snapshot, permanently-open marking window; supersedes the session lock for outcome fields"
metadata: 
  node_type: memory
  type: project
  originSessionId: bb1abb42-dd0b-4008-b237-732dfdc15f12
  modified: 2026-08-17T07:13:38.768Z
---

AMS Attendance requirements settled 2026-08-14. Full PRD section lives in the claude-context repo at `module_ams_attendance.md`.

**Unit:** one attendance record per athlete per **Training Session**. Participants (Roster + individual athletes) and supervisors (multiple Coach/Support Staff, added by an Admin) are allotted at the **session**, not the program — reversing the earlier "participants live on the Training Program" position. **Batch is retired as a term**; the grouping entity is the **Roster**.

**The apparent Session-lock blocker was a category error, not a conflict.** Attendance is **its own entity with its own permission** — not a field on the Training Session. Session edit validations (including the past-date lock) govern the session record and never reached attendance; the earlier docs just never said so. Marking attendance requires the Mark Attendance permission, not session edit rights, and a user may hold either without the other.

**Attendance is gated solely on Session status** — permitted when `Ongoing` or `Completed`, blocked when `Upcoming`, `Published`, or `Cancelled`. Completed does NOT close marking; it stays open indefinitely with no deadline or correction window. Program status doesn't gate it either. This Session status model is documented nowhere else — [[module-ams]] and the lifecycle doc give statuses only to the Program and treat a Session as a bare date.

**`Published` is transient, not a lifecycle state** — held a few seconds on creation, then auto-resolved to Upcoming/Ongoing/Completed from date and time. Internal; never shown to users, never a filter value. **Consequence:** a session created with a past datetime resolves straight to Completed and is markable immediately — combined with a never-closing marking window, that is a retroactive attendance backfill path. Recommendation: permit it (onboarding backfill is real) but cap the backdate window, require a reason, and flag records created against backdated sessions so reports can tell captured-live from reconstructed.

**Cancel-after-start is not supported in Phase 1** (planned for a later phase), which is why `Not Conducted` is load-bearing — it is currently the only way to record a session abandoned on the day.

**Two-layer status model:**
- Session layer: lifecycle status above, plus a separate conduct outcome Conducted / **Not Conducted** (reason: Holiday, Weather, Facility Unavailable, Staff Unavailable, Other). Not Conducted removes the whole session from every athlete's denominator in one action, and is kept distinct from Cancelled — Cancelled is called off in advance, Not Conducted is abandoned on the day.
- Athlete layer: Present, Absent, Leave, Holiday, In-Competition, In-Recovery, In Strength & Conditioning, plus system state **Not Marked**. Reason mandatory on anything ≠ Present.

**The rule that decides the percentage — AP3: academy-directed absence is excused, athlete-directed absence is a miss.** So Absent and Leave count against the athlete; In-Competition / In-Recovery / In-S&C don't. `Attendance % = Present ÷ (Present + Missed)`, with a second `Engagement %` including excused. Not Marked never enters a denominator and is always shown as a raw count beside the percentage.

**Roster snapshot rule:** a session freezes its athlete list at start time. Without this, live roster membership would retroactively insert athletes into months-old sessions — which matters precisely because attendance never closes.

**Audit is the only control.** With no lock and no deadline, every write and rewrite records actor, org, timestamp, old/new status and reason, displayed on the record itself rather than in a separate log.

**Cross-org:** the right to mark comes from **session assignment + permission**, not from owning the athlete — which resolves gap G1 for marking. Correction by the athlete's own institution stays out of scope for Phase 1.

**Update 2026-08-17 — RBAC now exists.** "Mark Attendance" is a resource with full CRUD (C=mark, R=view, U=correct, D=revert to Not Marked), held by Admin and the Supervisor role. Also: attendance *metrics* turned out not to be gated by it at all, and FR-O6 is void now that Institution scope is own-org only. See [[module-ams-access-rbac]].

Related: [[bms_slot_edit_delete_impact_model]] (same protect-historical-data shape), [[module_boundaries_bms_ticketing_ams_tms]].
