---
name: module-ams-attendance
description: AMS PRD requirements section — Attendance. Session-level conduct status, two-layer status model, attendance % bucketing, roster snapshot rule, open-ended marking window, audit-as-only-control.
metadata:
  type: project
---

# AMS — Attendance
**PRD Requirements Section — Draft V1 (2026-08-14)**

> Builds on [[module-ams]] (entity model, ATOM boundary), [[module-ams-training-program-lifecycle]] (session lock, program statuses), and [[module-ams-access-scope-ownership]] (ownership, attribution, enforcement). Where this section contradicts those, **this section wins** — the contradictions are listed in §2 and are deliberate.

---

## 1. The Flow (as specified)

1. A **Training Session** is created against a **Zone (Training Center)** with date and time.
2. **Rosters** and **individual athletes** are allotted to the session.
3. **Supervisors** (Coach / Support Staff) are allotted to the session — an Admin may add more than one.
4. Allotted stakeholders (athletes, coaches, support staff) are **notified**.
5. Stakeholders enter the module and see it per their **RBAC** role.
6. A supervisor holding the **Mark Attendance** permission **and** allotted to that session opens Session → **Mark Attendance**.
7. The session's athlete list renders. The supervisor sets a status per athlete.
8. Any status other than **Present** requires a **reason**, which is stored and displayed inline.
9. Marking opens when the session **starts** and **never closes** — no date limit, no status limit, updatable after the session is over.

---

## 2. What This Changes in Earlier Documents

These are intentional supersessions. Recorded so the earlier docs aren't read as still-current.

| # | Earlier position | Now |
|---|---|---|
| **C1** | Participants attach to the **Training Program**; sessions inherit ([[module-ams-training-program-lifecycle]]) | Participants attach to the **Session** — Rosters and individual athletes, both directly |
| **C2** | Batch is the operational training group ([[module-ams]]) | **Batch is retired.** The grouping entity is the **Roster**, confirming the [[module-ams-access-scope-ownership]] scope note. "Batch" should not appear in new material |
| **C3** | Session has **one** coach ([[module-ams]]) | Session has **multiple supervisors** (Coach and/or Support Staff), added by an Admin |
| **C4** | A past-dated session is **fully frozen** — "no edits to any field" (Session lock rule) | Unchanged **for the session record**. Attendance is **not a session field** and never fell under it — see below |
| **C5** | Venue comes from FMS generally ([[module-ams]]) | Session location is a **Zone (Training Center)**, consistent with the VMS ownership boundary |
| **C6** | Shrink floor = "last **locked** session", placeholder pending attendance (lifecycle doc) | Superseded — see **D5** |

**C4 needs stating precisely, because it reads like a contradiction and isn't one.**

Attendance is **its own entity with its own permission**, not a field on the Training Session. Two separate governance tracks:

| | Governs | Rules |
|---|---|---|
| **Session edit / update** | date, time, Zone, allotted rosters, allotted individuals, allotted supervisors, objectives | The Session's own edit validations, including the Session lock. Unchanged by this section |
| **Mark Attendance** | attendance status, attendance reason | Its own permission. Gated **only** on session status (§4.1). No lock, no deadline |

Editing a session and marking attendance are different actions requiring different permissions. A user may hold one without the other. Nothing in the Session lock reaches attendance, because attendance was never part of the session record — the earlier docs simply never said so, which is what made the lock read as a blocker.

---

## 3. Governing Principles

| # | Principle |
|---|---|
| **AP1** | **Attendance is a separate entity with a separate permission, not a session field.** Session edit validations govern the session record only and have no bearing on attendance. Attendance is gated on session *status*, never on session *editability*. |
| **AP2** | **The right to mark comes from session assignment, not from ownership.** A supervisor may mark every athlete in a session they are allotted to, regardless of which org those athletes belong to. This resolves G1 for *marking*. |
| **AP3** | **Academy-directed absence is excused; athlete-directed absence is a miss.** This is the rule that decides how every status buckets into the attendance percentage. |
| **AP4** | **Unmarked is a state, not a value.** It is never silently coerced to Present or Absent, and never enters a denominator. |
| **AP5** | **A session that did not happen is a session-level fact.** It is recorded once on the session, not thirty times on thirty athletes. |
| **AP6** | **With no lock, the audit trail is the only control.** Every write and rewrite of an attendance status is recorded with actor, org, timestamp, and before/after values. |
| **AP7** | **The ATOM boundary is unchanged.** Attendance references athlete identities; it never creates, edits, or deletes them. |

---

## 4. Status Model

Attendance is **two layers**. The session layer is evaluated first and short-circuits the athlete layer.

### 4.1 Layer 1a — Session Status (the marking gate)

The Session carries its own status, distinct from the Training Program's. It is the **only** gate on attendance.

| Session status | Marking | Nature |
|---|---|---|
| **Published** | ❌ Blocked | **Transient.** Held for a few seconds on creation, then resolved automatically |
| **Upcoming** | ❌ Blocked | Start datetime not yet reached |
| **Ongoing** | ✅ Allowed | Between start and end |
| **Completed** | ✅ Allowed | End datetime passed |
| **Cancelled** | ❌ Blocked | Called off |

Once a session has started, attendance is markable and stays markable **indefinitely** — Completed does not close it (FR-W2). Note the asymmetry with the Program status model in [[module-ams-training-program-lifecycle]], where Completed blocks everything. That model governs the Program; it does not reach attendance.

**On `Published`:** it is a resolution state, not a lifecycle state. On creation the session sits in `Published` for a few seconds, then the system resolves it to `Upcoming`, `Ongoing`, or `Completed` from its date and time. A supervisor should never encounter it.

- **FR-G1** — `Published` shall not be offered as a filter value, shown as a status chip, or exposed in any user-facing status list. It is internal.
- **FR-G2** — Attendance shall nonetheless be blocked while `Published`, defensively — resolution is asynchronous and could stall.

**Consequence — backdated sessions are immediately markable.** Because `Published` resolves purely from date and time, a session created with a past datetime resolves straight to `Completed` and attendance opens on it at once. Combined with a marking window that never closes, this is a **retroactive attendance backfill path**: a supervisor can create a session for three months ago and mark it. Whether that is a feature (legitimate historical backfill during onboarding) or a hole (fabricated attendance history) is **D13**. [[module-ams-training-program-lifecycle]] lists backdated creation as still-undecided; attendance is what makes the answer matter.

### 4.1b Layer 1b — Conduct Outcome

Separate from status: whether a started session actually ran.

| Outcome | Effect |
|---|---|
| **Conducted** | Default once the session starts. Marking proceeds normally |
| **Not Conducted** | Marking disabled; **entire session excluded from every athlete's denominator** |

`Not Conducted` requires a reason from a fixed list: **Holiday · Weather · Facility Unavailable · Staff Unavailable · Other** (free text mandatory on Other).

`Not Conducted` is **required in Phase 1**, because cancelling a session after it has started is not yet supported (**D12**). It is the only way to record a session that was abandoned on the day.

### 4.2 Layer 2 — Per-Athlete Status

| Status | Bucket | Reason required | Direction |
|---|---|---|---|
| **Present** | Attended | No | — |
| **Absent** | Missed | Yes | Athlete-directed |
| **Leave** | Missed | Yes | Athlete-directed |
| **Holiday** | Excused | Yes | Athlete-directed (individual holiday only — see D2) |
| **In-Competition** | Excused | Yes | Academy-directed |
| **In-Recovery** | Excused | Yes | Academy-directed |
| **In Strength & Conditioning** | Excused | Yes | Academy-directed |
| **Not Marked** | Excluded | n/a — system state | — |

Per-athlete **Holiday** is retained for cases where one athlete's holiday differs from the group (religious observance, family event). Whole-group holidays use Layer 1 `Not Conducted → Holiday`.

### 4.3 Percentage Computation

```
Attendance %  =  Present ÷ (Present + Missed)
Engagement %  =  (Present + Excused) ÷ (Present + Missed + Excused)
```

- **Excused** and **Not Marked** never appear in the Attendance % denominator.
- **Not Conducted** sessions are removed from the rostered-session count entirely.
- **Not Marked** is always displayed alongside the percentage as a raw count — never folded in, never hidden.

Worked example — 10 rostered sessions:

| | Count |
|---|---|
| Present | 6 |
| In-Competition | 2 |
| Absent | 1 |
| Leave | 1 |

`Attendance % = 6 ÷ (6+1+1) = 75%` · `Engagement % = 8 ÷ 10 = 80%`

---

## 5. Roster Resolution — the Snapshot Rule

A session's athlete list is `allotted roster members ∪ allotted individuals`. If roster membership resolved **live**, adding an athlete to a roster tomorrow would insert them into every past session's attendance list — and because attendance never closes, their percentage would change retroactively with nobody having done anything wrong.

- **FR-R1** — On a session reaching its start time, the system shall **snapshot** its athlete list into `session_participant` rows, each recording `source` (Roster | Individual) and `source_roster_id` where applicable.
- **FR-R2** — Before start time, the list renders **live** as a preview and reflects current roster membership.
- **FR-R3** — After snapshot, changes to roster membership shall have **no effect** on that session.
- **FR-R4** — A supervisor may **add** an individual athlete to a snapshotted session (walk-ins, late allocation). Such rows are flagged `added_after_snapshot = true`.
- **FR-R5** — A snapshotted athlete may **not** be removed. Absence is expressed through status, not deletion. *(Exception under D3.)*

---

## 6. Functional Requirements

### 6.1 Permission to Mark

- **FR-M1** — A principal may mark or correct attendance on a session only if they hold the **Mark Attendance** permission **and** are an allotted supervisor on that session.
- **FR-M2** — Industry Superadmin may mark and correct without being allotted, consistent with project-wide action rights (FR-E1). Institution Superadmin may **not** — see **D4**.
- **FR-M3** — Enforcement is **server-side on every mutating endpoint**. Disabled UI is presentation only (inherits FR-E2).
- **FR-M4** — Multiple allotted supervisors may mark the same session. Conflicting writes resolve **last-write-wins**, with every write retained in the audit trail (AP6).

### 6.2 Marking Window

- **FR-W1** — Marking shall be gated **solely** on session status: permitted when `Ongoing` or `Completed`, blocked when `Upcoming`, `Published`, or `Cancelled`.
- **FR-W2** — Marking **never closes**. There is no grace window and no correction deadline. `Completed` does not disable it.
- **FR-W3** — Marking shall additionally be disabled where conduct outcome is `Not Conducted`.
- **FR-W4** — No session **edit** validation, including the Session lock, shall gate attendance. Marking attendance is not an update to the session record and does not require session edit rights (AP1, C4).
- **FR-W5** — Program status shall not gate attendance. A `Completed` Training Program's past sessions remain markable.
- **FR-W6** — Where a session is moved to `Cancelled` **after** attendance has already been marked, existing records shall be **retained and excluded from reporting**, never deleted. Marking is disabled from that point. Same treatment as `Not Conducted` (FR-C4). *Defensive in Phase 1 — cancel-after-start is not yet supported (D12) — and becomes the live path when it ships.*

### 6.3 Capture

- **FR-C1** — Selecting any status other than **Present** shall require a reason before the record can be saved. The reason shall be stored on the record and displayed inline in the athlete list.
- **FR-C2** — A **mark all Present** bulk action shall be available, after which the supervisor flips exceptions individually. Reason capture applies to each flipped athlete.
- **FR-C3** — Athletes with no record shall render as **Not Marked**, visually distinct from every marked status.
- **FR-C4** — Setting a session to `Not Conducted` shall disable per-athlete marking and, where records already exist, retain them while excluding the session from all reporting.

### 6.4 Ownership, Attribution & Audit

- **FR-O1** — Every attendance record persists the full FR-A1 field set: `owning_org_id`, `owning_org_type`, `created_by_user_id`, `created_at`, `last_modified_by_user_id`, `last_modified_at`.
- **FR-O2** — `owning_org_id` on an attendance record is the **Session's** owning org, not the athlete's (inherits access-doc §9.1).
- **FR-O3** — Every attendance record additionally persists `athlete_org_id`. **Note (2026-08-17):** with D1 resolved to own-org-only scope and D3 barring cross-ecosystem assignment, `athlete_org_id` always equals `owning_org_id` in Phase 1. Retain the field — it is the seam that resource-borrowing will need — but no Phase 1 logic should branch on the two differing.
- **FR-O4** — Every write **and rewrite** shall append to an attendance audit trail: actor user, actor org, timestamp, old status, new status, old reason, new reason.
- **FR-O5** — The audit trail shall be visible on the attendance record itself, not only in a separate admin log. Because there is no lock, a supervisor changing a three-month-old Present to Absent must be visible where the data is read.
- ~~**FR-O6** — Institution Superadmins may view attendance for athletes of their own institution regardless of who owns the session.~~ **VOID (2026-08-17).** Depended on project-wide Institution visibility. D1 resolved the opposite way — Institution scope is own-org only — and D3 bars an athlete from being in another org's session, so the case cannot arise. See [[module-ams-access-scope-ownership]] §10.
- **FR-O7** — Attendance **metrics** (Attendance %, Engagement %, Not Marked counts, history) render on the athlete profile and are **not** gated by the Mark Attendance permission, which governs marking and correction only. Metric visibility follows profile visibility. An athlete always sees their own. See access-doc §6.4.

### 6.5 Notification

- **FR-N1** — On allotment to a session, athletes and supervisors shall be notified.
- **FR-N2** — On a session being set `Not Conducted`, all allotted stakeholders shall be notified.
- **FR-N3** — A session left `Not Marked` or partially marked shall surface as a pending task to its allotted supervisors. Escalation timing: **D6**.
- **FR-N4** — Notification of the athlete on being marked Absent: **D7**.

### 6.6 Reporting Surfaces

- **FR-S1** — The Session list shall render a marking state per session: `Not marked` · `n unmarked` · `Marked (n/n)` · `Not Conducted`.
- **FR-S2** — The athlete profile shall render Present / Absent / Leave / Excused / Not Marked as raw counts alongside Attendance % and Engagement %.
- **FR-S3** — Attendance shall be reportable by athlete, by session, by roster, by supervisor, by Zone, and by date range. **Fleshed out (2026-09-14)** in [[module-ams-attendance-reporting]] — the P1 Attendance Report, its Training Days / Off Days definitions, and its three entry points (Program, Session, Athlete).
- **FR-S4** — Every percentage shall be accompanied by its Not Marked count. A percentage shall never be displayed alone.

---

## 7. Flows

### Flow 1 — Standard marking
1. Supervisor opens Sessions, selects a started session.
2. Clicks **Mark Attendance**. Snapshotted athlete list renders, all rows `Not Marked`.
3. Clicks **Mark all Present**.
4. Flips three athletes — Absent, In-Competition, In-Recovery — entering a reason on each.
5. Saves. Records written with actor, org, timestamp. Session state → `Marked (24/24)`.

### Flow 2 — Session didn't happen
1. Supervisor opens the session; the ground is waterlogged.
2. Sets Session Conduct Status → **Not Conducted**, reason **Weather**.
3. Per-athlete marking disables. All allotted stakeholders notified.
4. The session drops out of all 30 athletes' denominators in one action.

### Flow 3 — Late correction
1. Three months on, an athlete disputes an Absent. The session is `Completed`; its Program may be `Completed` too.
2. An allotted supervisor with the Mark Attendance permission opens it — still markable, since only session status gates it and `Completed` permits marking (FR-W1, FR-W5). No session edit right is involved.
3. Changes Absent → In-Competition, enters a reason.
4. Audit appends: actor, org, timestamp, `Absent → In-Competition`, both reasons. Old value remains visible on the record (FR-O5).

### Flow 4 — Cross-org marking
1. Institution A owns the Session. Institution B's athlete is allotted to it.
2. A's supervisor is allotted and holds the permission → marks B's athlete (AP2).
3. Record's `owning_org_id` = A; `athlete_org_id` = B (FR-O2, FR-O3).
4. B sees the record and its audit trail. B **cannot** correct it in Phase 1 — see **D8**.

### Flow 5 — Roster changes after the fact
1. Session on 14 Aug snapshots 24 athletes from Roster U16.
2. On 20 Aug, two athletes join Roster U16.
3. The 14 Aug session still shows 24 (FR-R3). The new athletes' percentages are unaffected.

---

## 8. Decisions Required

| # | Decision | Recommendation |
|---|---|---|
| **D1** | Does **Leave** bucket as Missed or Excused? *(My option text and the preview you selected disagreed — preview said Missed.)* | **Missed.** Per AP3 — Leave is athlete-directed. Introducing "approved Leave" would require an approval workflow that doesn't exist in this flow. |
| **D2** | Does per-athlete **Holiday** bucket as Excused or Missed? | **Excused.** It is a declared non-training day rather than a decision to skip training — but it is the weakest case for AP3 and is worth a second look. |
| **D3** | May a snapshotted athlete be **removed** from a session (wrongly allotted)? | **Yes, but only while they are `Not Marked`.** Once a status exists, removal would destroy a record. |
| **D4** | May **Institution Superadmin** mark attendance on its own sessions without being an allotted supervisor? | **No.** Marking is an eyewitness act; AP2 ties it to presence, not to rank. Superadmin corrects through an allotted supervisor or via Industry escalation. |
| **D5** | The Ongoing-program **shrink floor** was a placeholder ("last locked session") pending attendance. What replaces it? | **Last session bearing any attendance record or a `Not Conducted` status.** Sessions that are purely `Not Marked` may be deleted to shrink further. |
| **D6** | How long before an unmarked session **escalates** beyond a supervisor to-do? | **72 hours**, escalating to the owning org's admin. Long enough for a weekend, short enough that data isn't reconstructed from memory. |
| **D7** | Is an **athlete notified** when marked Absent? | **Yes**, on Absent only — not on Excused statuses. Absence is the one an athlete may need to contest. |
| **D8** | Can the athlete's **own institution correct** a record another org wrote about their athlete? *(G1, deferred by the access doc.)* | **Not in Phase 1.** Visibility + audit + FR-O3 give standing; correction runs out-of-band through the session's owning org. Revisit if disputes prove common. |
| **D9** | Is **supervisor attendance** tracked — do coaches and support staff get marked too? | **Not in Phase 1.** Supervisors are recorders. Staff attendance is an HR concern with different statuses and a different approver, and should not ride on the athlete model. |
| **D10** | Can an athlete be allotted to **two sessions at the same time**? | **Warn, don't block.** Concurrent allotment is usually an error, but In-Competition / In-S&C statuses exist precisely because an athlete may be legitimately elsewhere. |
| **D11** | ~~Upcoming vs Published~~ | **Resolved.** `Published` is transient — held a few seconds on creation, then auto-resolved to Upcoming / Ongoing / Completed from date and time. Internal only; see FR-G1, FR-G2. |
| **D12** | Does **Not Conducted** survive as a distinct concept, or is it absorbed by allowing **Cancel after start**? | **Keep it — it is load-bearing in Phase 1.** Cancel-after-start is planned for a later phase, so Not Conducted is currently the only way to record an abandoned session. When cancel-after-start ships, revisit: Cancelled = called off in advance, Not Conducted = abandoned on the day. Collapsing them loses the distinction a facility or weather report needs. FR-W6 becomes a live path rather than a defensive one at that point. |
| **D13** | Are **backdated sessions** permitted, given they resolve straight to `Completed` and open attendance immediately? | **Permit, but constrain.** Historical backfill is a real onboarding need. Recommend: cap the backdate window (e.g. 90 days), require a reason on the session, and flag every attendance record created against a backdated session so reports can distinguish captured-live from reconstructed data. Unconstrained, this is an unaudited path to a fabricated attendance history. |

---

## 9. Known Gaps Carried Forward

| # | Gap |
|---|---|
| ~~**AG1**~~ | **RESOLVED (2026-08-17).** RBAC now exists: **Mark Attendance** is a resource with full CRUD in the permission grid — C = mark, R = view, U = correct, D = revert to Not Marked. Held by Admin and by the Supervisor default role. See [[module-ams-access-scope-ownership]] §6.2. |
| **AG2** | The Session status model (`Published → Upcoming / Ongoing / Completed`, plus `Cancelled`) is referenced by this section but documented nowhere else. [[module-ams]] and [[module-ams-training-program-lifecycle]] give statuses to the **Program** only and treat a Session as a bare date. Attendance depends on session status as its sole gate, so that model needs writing down in its own right — including who may cancel, and when. |
| **AG5** | Session status is derived from date and time, but nothing specifies the **timezone** it resolves against, or what happens to a session spanning midnight. Both directly move the Ongoing→Completed boundary, which is the boundary attendance is gated on. |
| **AG3** | Attendance feeds Phase 2 training-load and Phase 3 wellness work, but neither `Excused` nor `Engagement %` has been validated against what those phases will actually need. |
| **AG4** | Nothing links attendance to competition data in TMS/GMS, so **In-Competition** is a typed claim rather than a verified fact. |

---

**Related:** [[module-ams]] · [[module-ams-training-program-lifecycle]] · [[module-ams-access-scope-ownership]] · [[module-ams-attendance-reporting]] · [[module-fms]]
