---
name: module-ams-training-program-lifecycle
description: AMS Training Program + Training Session CRUD edge cases, 4-status lifecycle model (Upcoming/Ongoing/Completed/Cancelled), session-linkage shrink rule, and session lock rule
metadata:
  type: project
---

Finalized decisions (2026-08-05) for **Training Program** and **Training Session** create/edit/delete validation, building on [[module-ams]]'s entity model (Training Program → Training Sessions → Attendance/Performance).

**IMPORTANT — no attendance/performance integration exists yet** (Phase 1). Any rule below phrased around "recorded data" is a placeholder for once that ships; the interim Phase 1 substitute is the Session lock rule below (date-based, not data-based).

**Concurrent programs:** a batch CAN have multiple active/overlapping Training Programs at once (e.g. Strength & Conditioning + Skill Development in parallel). This means creation and edit must check for cross-program conflicts: same coach or same venue double-booked at overlapping session times, whether within one batch's programs or across batches.

**Status model (4 statuses):**
| Status | Trigger | Delete | Cancel | Edit dates | Edit participants |
|---|---|---|---|---|---|
| Upcoming | created, start date not reached | Allowed (hard delete, no data yet) | Allowed (soft, flips to Cancelled, record kept) | Unrestricted | Unrestricted (add/remove) |
| Ongoing | today falls within period | Blocked | Blocked | Shrink floor = last session with recorded data; extend allowed | Add or remove both allowed |
| Completed | end date passed | Blocked | N/A | Blocked | Blocked |
| Cancelled | admin cancels an Upcoming program | Blocked (terminal) | N/A | Blocked | Blocked |

**Key rule — session-linkage shrink floor:** an Ongoing program's end date can only shrink down to the date of its last **locked** Training Session (see Session lock rule below). To shrink further, locked sessions cannot be touched — only unlocked (future-dated) sessions are deletable. So in practice: delete future sessions to shrink further; past (locked) sessions are a hard floor.

**Session lock rule (Phase 1 interim, date-based):** a Training Session is locked the moment its date has passed (calendar-date granularity, not time-of-day — a session scheduled for later today is still unlocked until the day rolls over). Locked blocks EVERYTHING on that session: no edits to any field (date/time/venue/coach/objectives/notes) and no deletion. This is intentionally the strictest option — once ships, attendance/performance/notes need their own capture flow that doesn't rely on post-hoc session edits, since a past session becomes fully frozen the instant its date passes. Flagged as a workflow gap worth revisiting when that feature is designed: there's currently no way for a coach to log what happened in a session after it occurs.

Once attendance/performance integration ships, this rule should be revisited — it may fold into a "has recorded data" check instead of (or in addition to) the pure date check.

**Cancel vs Delete distinction (Upcoming only):** Delete = hard removal, no trace (used for mistakes, nothing has happened yet). Cancel = soft, marks status Cancelled, keeps the record for reporting on planned-then-scrapped programs. Cancelled is terminal, same as Completed — no reactivation path.

**Ongoing has no "emergency stop":** since Delete and Cancel are both blocked once Ongoing, the only way to end a program early is shrinking its end date via session deletion — itself bounded by the data-protection rule above. Confirmed intentional as of this decision round.

**Participant edits while Ongoing:** both add and remove are allowed. Removing a participant preserves their past attendance/performance as history; they simply stop appearing in future sessions. Whether an added participant retroactively appears in already-completed sessions is still open (leaning: no, only from next upcoming session).

**Phase 1 permissions:** Training Program create/edit/delete is Admin-only. No Sub-admin or Coach self-serve yet since RBAC isn't built (per [[module-ams]] risk #3 on lifecycle permissions).

**Still open (not yet decided):**
- Duplicate program name uniqueness scope (per-batch vs per-academy) now that multiple concurrent programs per batch are allowed.
- Whether backdated creation (start date in the past) is permitted, and if so what status it lands in immediately.
- Shrink boundary inclusivity: does shrinking to the last data-bearing session's date include or exclude that session's date itself.
- Whether extending an Ongoing program's end date auto-generates new sessions off the original recurrence rule or requires manual addition.
- Whether Cancel requires a mandatory reason/note.
- Whether an added mid-Ongoing participant appears retroactively in already-completed sessions.

Related: [[module-ams]], [[bms_slot_edit_delete_impact_model]] (same protect-historical-data shape of decision, applied here to sessions instead of subscriptions).
