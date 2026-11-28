---
name: module-ams-rbac-prd-section
description: AMS PRD deliverable — Access Control (RBAC). Permission grid, record scope, three default roles, custom roles, enforcement, audit, use cases, edge cases and acceptance criteria.
metadata:
  type: project
---

# AMS — Access Control (RBAC)
**PRD Section — V1 (2026-08-17)**

---

## 1. Scope of This Section

This section specifies **who may do what, to which records**, inside the Athlete Management System.

It covers the permission model, the three default roles, custom role creation, scope resolution, enforcement, and audit. It is the role half of the model defined in [[module-ams-access-scope-ownership]]; that document owns organisational scope, record ownership and provisioning, and is referenced here rather than repeated.

**Out of scope:** user identity lifecycle (owned by ATOM — see C1), Training Program and Session validation rules (see [[module-ams-training-program-lifecycle]]), and attendance status semantics (see [[module-ams-attendance]]).

**Governing principle — P1: effective permission = Role ∩ Scope.** Role and scope are two independent axes. A role never reaches outside its scope; a scope never grants an action the role lacks. Every requirement below sits on one axis or the other, and they are resolved together at request time.

---

## 2. Model Overview

Access resolves through three layers, evaluated in order. All three must pass.

| Layer | Question | Source |
|---|---|---|
| **1 — Org scope** | Which organisation's records can this principal reach at all? | The principal's org context in the project. Industry → project-wide. Institution → own org only. Not selectable; inherited. |
| **2 — Record scope** | Within that org, all records or only assigned ones? | An attribute of the **role**. Two values: `All records in org` / `Assigned only`. |
| **3 — Permission** | Is this operation granted on this resource? | The role's permission grid (§4). |

Layer 1 is settled in the access document (D1: Institution scope is own-organisation only). Layers 2 and 3 are specified here.

---

## 3. Constraints

System-level rules that are **not** permissions and cannot be granted, revoked, or overridden by any role including Admin.

| # | Constraint | Rationale |
|---|---|---|
| **C1** | **No user identity CRUD exists in AMS.** No role may create, edit, or delete an Athlete, Coach, or Support Staff identity — only view and assign them. | Identity is owned by ATOM (P5). AMS permissions govern AMS activities only. |
| **C2** | **Lifecycle locks outrank permissions.** A past-dated Training Session is immutable and an Ongoing Program cannot be deleted or cancelled, irrespective of role or scope — including Industry Admin. | Data-integrity rules, not access rules (P4). |
| **C3** | **A user holds exactly one AMS role.** Variation is expressed through scope and assignment, never a second role. | Consistent with Ticketing RBAC and FMS decision 6. |
| **C4** | **Delete deactivates; it never destroys.** Records and users go Inactive and are retained. | FMS decision 4. Preserves audit history and attendance denominators. |
| **C5** | **Scope is per project.** An org or user present in two projects holds two independent role and scope assignments. Nothing carries across. | P6. |
| **C6** | **The Institution boundary is closed.** An Institution principal cannot see a peer Institution's records in any view, filter, count, or export. Only the Industry sees across organisations. | P7 / D1. |
| **C7** | **The audit log is append-only.** No role may edit or delete an entry. No delete action exists. | The only control over a marking window that never closes. |
| **C8** | **Attendance metrics are not permission-gated** (§9). The Mark Attendance permission governs marking and correction only. | Metrics are profile data, not attendance-module data. |

---

## 4. Permission Model

### 4.1 Resources

Nine resources. Each is a row in the permission grid.

| # | Resource | Operations | Definition |
|---|---|---|---|
| 1 | **Calendar** | C R U D | Scheduling surface for Training Sessions. See Open Point **O1**. |
| 2 | **Training Program** | C R U D | The programme entity and its status lifecycle. |
| 3 | **Training Session** | C R U D | The session entity. Allotting participants and supervisors to a session is an **Update** on this resource. |
| 4 | **Athlete** | R | Athlete profile and directory. Read-only by construction (C1). |
| 5 | **Support Staff** | R | Coach / Physiotherapist / Nutritionist / other support identities. Read-only by construction (C1). |
| 6 | **Manage Roster** | C R U D | The AMS-native grouping entity. Adding or removing a member is an **Update**. |
| 7 | **Mark Attendance** | C R U D | C = mark; R = view marks; U = correct a mark; D = revert a mark to `Not Marked`. |
| 8 | **User Management** | C R U D | Module membership, role assignment, and role definition. **Never identity CRUD** (C1). |
| 9 | **Audit Logs** | R, Export | No create, update, or delete in any role (C7). |

### 4.2 Requirements — Grid Presentation

- **FR-RB-01** — The permission editor shall present all nine resources on **a single screen** as one resource × operation grid. Permissions shall not be split across tabs, wizards, or collapsed sections.
- **FR-RB-02** — Cells for operations that exist for no role — **Athlete** C/U/D, **Support Staff** C/U/D, **Audit Logs** C/U/D — shall render as an **em-dash**, not as an unselected checkbox. An unselected checkbox implies a capability that could be granted; these cannot be (C1, C7).
- **FR-RB-03** — The Athlete and Support Staff rows shall be **displayed**, not omitted. Their permanently unavailable cells are the visible expression of the ATOM identity boundary; removing the rows would leave the boundary undocumented in the product.
- **FR-RB-04** — Each role shall additionally carry a **Record Scope** selector with exactly two values — `All records in organisation` and `Assigned only` — presented alongside the grid on the same screen.

### 4.3 Requirements — Dependency Rules

- **FR-RB-05** — **Create, Update, and Delete shall each require Read** on the same resource. Selecting any of them shall auto-select Read; clearing Read shall clear all three.
- **FR-RB-06** — **Training Session** (any operation) shall require **Training Program → Read**. A session cannot be meaningfully created or interpreted outside its programme.
- **FR-RB-07** — **Mark Attendance** (any operation) shall require **Training Session → Read** and **Athlete → Read**. Attendance is marked against a session's athlete list; neither can be resolved without both.
- **FR-RB-08** — **Manage Roster** (any operation) shall require **Athlete → Read** and **Support Staff → Read**.
- **FR-RB-09** — **Audit Logs → Export** shall require **Audit Logs → Read**, and shall never be implied by it. Viewing activity and removing it from the platform are separately granted.
- **FR-RB-10** — Dependency rules shall be enforced **both** in the editor (auto-selection, disabled clearing) **and** server-side on submission. A permission set violating a dependency shall be rejected regardless of how it was constructed.
- **FR-RB-11** — Where auto-selection adds a permission the user did not explicitly choose, the editor shall indicate which permissions were added and why.
- **FR-RB-12** — Resources introduced in a future release shall default to **ungranted** for all existing custom roles, and **granted** for Admin (FR-RB-24).

---

## 5. Scope Model

### 5.1 Org Scope

- **FR-RB-13** — Org scope shall be derived from the principal's organisation context in the project and shall **not** be selectable on a role. An Industry principal resolves project-wide; an Institution principal resolves to `owning_org_id` = that Institution.
- **FR-RB-14** — Org scope shall be applied at **query level on every read endpoint**, not at render level. An Institution principal's result set shall never contain a peer Institution's records at any point in the request lifecycle.
- **FR-RB-15** — Filter and dropdown values shall enumerate only entities within org scope. A peer Institution's name, venue, or user shall not appear as a selectable value, an autocomplete suggestion, or a count.
- **FR-RB-16** — A user registered under two Institutions in the same project shall select an explicit **acting-as** organisation on entering the module. Ownership and scope shall resolve from that selection and shall never be inferred. Switching acting-as context shall re-resolve scope immediately.

### 5.2 Record Scope

- **FR-RB-17** — `All records in organisation` shall resolve to every record where `owning_org_id` matches the principal's org scope.
- **FR-RB-18** — `Assigned only` shall resolve to the **union** of:
  - (a) records the principal is **assigned or allotted to** — for a Training Session, being listed as a supervisor or participant; for a Training Program, being a participant in any of its sessions; and
  - (b) records the principal **created themselves**, irrespective of assignment.
- **FR-RB-19** — Removing a principal's assignment shall never remove access to records under (b). The interface shall indicate which accessible records are self-created and therefore not removable by de-assignment.
- **FR-RB-20** — A principal whose effective scope is empty shall see an explanatory empty state — *"No sessions assigned to you"* — and not an error or access-denied screen. Where the role also holds Create, the empty state shall offer that action.
- **FR-RB-21** — Scope shall govern **every AMS surface uniformly**: Calendar, Program list, Session list, Roster, attendance screens, reports, exports, search, and audit log. No surface shall present a wider set than another.
- **FR-RB-22** — Scope and permission changes shall take effect on the principal's **next request**. No re-login shall be required, and no permission set shall be cached for the lifetime of a session.

---

## 6. Default Roles

Three in-built roles, provisioned automatically when AMS is activated for an organisation in a project.

### 6.1 Grid

| Resource | Admin | Supervisor | Athlete |
|---|---|---|---|
| Calendar | C R U D | R | R |
| Training Program | C R U D | R | R |
| Training Session | C R U D | R | R |
| Athlete | R | R | — *(see O2)* |
| Support Staff | R | R | — |
| Manage Roster | C R U D | — | — |
| Mark Attendance | C R U D | C R U D | — |
| User Management | C R U D | — | — |
| Audit Logs | R, Export | — | — |
| **Record Scope** | All records in organisation | Assigned only | Assigned only |

### 6.2 Admin

- **FR-RB-23** — Provisioned automatically when AMS is granted to an organisation in a project. No manual creation step.
- **FR-RB-24** — Holds **all permissions** in §4.1, including those introduced in future releases, which shall be granted automatically. This does not extend to capabilities that exist for no role (C1, C7).
- **FR-RB-25** — Record Scope shall be **All records in organisation**, implicitly and immutably. Admin shall neither require nor accept record assignment.
- **FR-RB-26** — Admin org scope follows §5.1: an Industry Admin resolves project-wide; an Institution Admin resolves to its own organisation. **This is one role at two scope levels, not two roles.**
- **FR-RB-27** — Shall not be editable, renamable, deactivatable, or deletable by any user, including another Admin.
- **FR-RB-28** — At least one active Admin shall exist per organisation per project at all times. The system shall block the role change or deactivation of the last remaining Admin and state the reason.

### 6.3 Supervisor

- **FR-RB-29** — Replaces the former **Coach** and **Support Staff** roles, which become identity sub-types rather than roles. A Supervisor's discipline (Coach, Physiotherapist, Nutritionist, Biomechanist, Psychologist, Strength & Conditioning) is an attribute of the user, not a distinct role.
- **FR-RB-30** — Holds Read on Calendar, Training Program, Training Session, Athlete and Support Staff, and full CRUD on Mark Attendance. All other permissions are ungranted.
- **FR-RB-31** — **Holds no Create on any entity.** A Supervisor cannot create a Training Program, Session, or Roster — only be allotted to one by an Admin. Consequently FR-RB-18(b) is inert for this role and its scope is assignment alone.
- **FR-RB-32** — The right to mark attendance shall derive from **session allotment plus the Mark Attendance permission**, never from owning the athlete. A Supervisor allotted to a session may mark every athlete on that session's roster snapshot.
- **FR-RB-33** — Shall not be editable or deletable. A variant permission set is achieved by creating a new role (§7), not by modifying this one.

### 6.4 Athlete

- **FR-RB-34** — Holds Read on Calendar, Training Program and Training Session, scoped to entities they are assigned to. All other permissions are ungranted. Shall not be editable or deletable.

---

## 7. Custom Roles

- **FR-RB-35** — A principal holding **User Management → Create** may define additional roles by composing resource × operation permissions from §4.1 and selecting a Record Scope.
- **FR-RB-36** — A custom role shall carry a name, an optional description, a permission set, a Record Scope, and an **AMS module label**. An AMS role confers no permission in any other module; a same-named role elsewhere is unrelated.
- **FR-RB-37** — Role names shall be unique within the owning organisation and shall not duplicate a default role name.
- **FR-RB-38** — **Subtractive delegation.** A principal may grant only permissions they themselves hold, and only a Record Scope no broader than their own. Permissions outside the creator's set shall be unavailable in the editor **and** rejected server-side on submission. UI filtering shall not be relied upon as the control.
- **FR-RB-39** — Subtractive delegation shall be evaluated **at the moment of the write**. A role already created shall not retroactively shrink if its creator's own permissions are later reduced; the creator shall instead lose the ability to edit that role (see EC-05).
- **FR-RB-40** — **Custom roles are owned by the creating organisation** and visible only within it. An Institution's roles shall not appear to peer Institutions. Roles created by the Industry shall be available project-wide.
- **FR-RB-41** — All §4.3 dependency rules shall apply identically during custom role creation and editing.
- **FR-RB-42** — Custom roles shall be **editable**, and edits shall apply immediately to all users holding the role. Individual holders shall not be exemptable from a role's definition.
- **FR-RB-43** — Editing a role currently in use shall display the count of affected users before confirmation, and shall list the permissions being added and removed.
- **FR-RB-44** — Custom roles shall be **deactivated, never deleted** (C4). A role held by one or more users shall not be deactivatable until those users are reassigned; the system shall state how many users block the action and offer to list them.
- **FR-RB-45** — Deactivating a role shall never implicitly downgrade its holders to a default role. Reassignment is explicit.
- **FR-RB-46** — A custom role shall not be creatable with an empty permission set.

---

## 8. User Management

### 8.1 Requirements

- **FR-RB-47** — The User Management area shall present three sub-sections: **Users**, **Roles**, and **Audit Logs**. A sub-section for which the principal holds no Read shall not render. Audit Logs → Read shall be independent of User Management → Read; a principal may administer users without seeing the audit trail, and vice versa.
- **FR-RB-48** — The Users list shall show: User Name, Sub-type (where applicable), Role, Assigned entities, Status (Active / Inactive), and **Created By**. Created By shall render `<User Name> · <Organisation>` in Industry scope and `<User Name>` alone in Institution scope, where the organisation is invariant.
- **FR-RB-49** — **Adding a user to AMS shall consist of selecting an existing identity, a role, and — where the role's Record Scope is `Assigned only` — the entities to assign.** No path shall exist to create an identity from within AMS (C1).
- **FR-RB-50** — The identity picker shall enumerate only users registered under the principal's organisation in that project. Users of a peer Institution shall not be selectable, searchable, or visible (C6, D3).
- **FR-RB-51** — Where the selected role's Record Scope is `All records in organisation`, the assignment control shall be disabled and shall state that the role has organisation-wide access.
- **FR-RB-52** — **An assigner may assign only roles whose permission set is a subset of their own**, and only entities within their own effective scope. Both shall be re-verified server-side on submission.
- **FR-RB-53** — Saving with no entities assigned shall be permitted, producing the empty-scope behaviour of FR-RB-20. It shall not be blocked as a validation error.
- **FR-RB-54** — Editing a user shall allow the role and the assigned entities to be changed **independently**. Changing a role shall state that the existing role is being **replaced**, showing previous → new (C3).
- **FR-RB-55** — Removing all assignments shall not remove the user's role, and removing a role shall not remove their identity. Role, scope, and identity are managed independently and at different layers.
- **FR-RB-56** — Module access shall be **deactivated, never deleted** (C4). Deactivated users shall remain listed with Inactive status and a Reactivate action, preserving their attendance-marking history and audit trail.

---

## 9. Attendance Metrics — Explicit Exception

- **FR-RB-57** — The **Mark Attendance** permission shall govern the *act* of marking, correcting, and reverting only. It shall **not** gate the display of attendance metrics.
- **FR-RB-58** — Attendance metrics — Attendance %, Engagement %, Not Marked count, and per-athlete history — shall render on the **athlete profile**, governed by **profile visibility** (org scope plus **Athlete → Read**), not by the Mark Attendance grid row.
- **FR-RB-59** — An Athlete shall **always** see their own attendance metrics, irrespective of holding Athlete → Read. Visibility of other athletes' metrics is Open Point **O2**.

> **Consequence to note in build:** because metrics follow the Athlete resource, granting Athlete → Read to any role exposes that role to every in-scope athlete's attendance percentage. This is the coupling O2 must resolve before Athlete → Read is granted to the Athlete role.

---

## 10. Enforcement

- **FR-RB-60** — All permission and scope checks shall be enforced **server-side on every request**, reads included. Hiding or disabling a control is presentation only and shall never be the enforcement mechanism.
- **FR-RB-61** — A screen or navigation item for which the principal holds no Read shall **not render**. An inaccessible area shall be absent, not shown empty. An accessible area with no records in scope shall show the empty state of FR-RB-20.
- **FR-RB-62** — An action blocked by **permission or record scope within the principal's org** shall render as a **disabled control carrying its reason** — *"Not in your assigned sessions"* — not as an error after submission.
- **FR-RB-63** — An entity **outside org scope** shall not render at all, and no reason shall be surfaced. The absence of a peer Institution's record shall not be distinguishable from its non-existence (C6).
- **FR-RB-64** — A direct request for an out-of-org-scope entity by identifier shall return the same response as a non-existent entity. The system shall not disclose existence through differing status codes, timing, or error text.
- **FR-RB-65** — Constraint violations (C1, C2) shall be reported as **rules, not as permission failures**. A past-dated session shall state that the session is locked, never that the user lacks permission — the distinction determines whether the user escalates or gives up.

---

## 11. Audit

- **FR-RB-66** — Every entry shall record: **Timestamp · Actor (name and organisation) · Action · Target entity and identifier · Result (Success / Denied) · Detail** (changed values, or reason for denial).
- **FR-RB-67** — The log shall be append-only and immutable (C7). No edit or delete action shall exist for any role.
- **FR-RB-68** — The log shall be filterable by actor, action type, date range, and entity, and sortable by timestamp. Filter values shall respect §5 scope.
- **FR-RB-69** — The following events shall be captured:

| Group | # | Event | Detail captured |
|---|---|---|---|
| **Access administration** | A1 | User granted AMS access | Target user, role, assigned entities |
| | A2 | User role changed | Target user, previous role, new role |
| | A3 | User scope changed | Target user, entities added, entities removed |
| | A4 | Access deactivated / reactivated | Target user, role held at the time |
| | A5 | Role created | Role name, full permission set, Record Scope |
| | A6 | Role permissions edited | Permissions added, permissions removed, users affected |
| | A7 | Role deactivated / reactivated | Role name, users affected |
| | A8 | Acting-as context selected | User, organisation chosen (FR-RB-16) |
| **Entity lifecycle** | E1 | Program created / updated / cancelled | Fields changed, before and after values |
| | E2 | Session created / updated / deleted | Fields changed, before and after values |
| | E3 | Session allotment changed | Supervisors and participants added or removed |
| | E4 | Roster membership changed | Members added or removed |
| **Attendance** | T1 | Attendance marked | Session, athlete, status, reason |
| | T2 | Attendance corrected | Session, athlete, old status, new status, old reason, new reason |
| | T3 | Attendance reverted to Not Marked | Session, athlete, status removed |
| **Cross-org** | G1 | Industry Admin acted on an Institution's entity | Owning Institution, action, entity |
| | G2 | Blind conflict check returned a cross-org clash | Resource, time window — **not** the owning org (FR-V4) |
| **Data export** | D1 | Audit log exported | Filters applied, row count, format |
| **Denied actions** | X1 | Action denied — permission | Permission required, target entity |
| | X2 | Action denied — record scope | Target entity, actor's scope at that moment |
| | X3 | Action denied — constraint | Constraint invoked (C1, C2), target entity |

- **FR-RB-70** — Denied actions (X1–X3) shall be logged as deliberately as successful ones. A pattern of denials is the primary signal of misconfigured scope, and is invisible if only successes are recorded.
- **FR-RB-71** — Attendance events (T1–T3) shall additionally surface **on the attendance record itself**, not only in the central log. Because the marking window never closes, a Supervisor changing a three-month-old Present to Absent must be visible where the data is read.

---

## 12. Use Cases

| # | Use case | Flow | Governing FRs |
|---|---|---|---|
| **UC-01** | **Industry enters a project** | Platform admin adds the Industry → system resolves entitled modules → Admin role auto-provisioned at Industry org scope → lands on AMS with project-wide visibility. No manual step. | FR-RB-23, FR-RB-26 |
| **UC-02** | **AMS granted to an Institution** | Industry Admin grants AMS → Institution Admin auto-provisioned, bounded to `{project, module=AMS}` → Institution Admin may now assign AMS roles within its own ecosystem only. | FR-RB-23, FR-RB-50 |
| **UC-03** | **Admin creates a "Head Coach" role** | Opens Roles → Create → grid: Supervisor's set **plus** Training Session C R U D → Record Scope `Assigned only` → saves. Dependency rule auto-adds Training Program → Read. Role is visible only inside that Institution. | FR-RB-35, FR-RB-06, FR-RB-40 |
| **UC-04** | **Supervisor marks attendance** | Admin allots Supervisor to Session S → Supervisor sees S in their session list → opens S once status is Ongoing or Completed → marks each athlete on the roster snapshot → each write logged with actor, org, timestamp. | FR-RB-32, FR-RB-18(a), T1 |
| **UC-05** | **Athlete checks their schedule and attendance** | Athlete opens AMS → sees only programmes and sessions they are assigned to → opens own profile → Attendance % and Engagement % render despite holding no Mark Attendance permission. | FR-RB-34, FR-RB-59 |
| **UC-06** | **Supervisor attempts to create a session** | The Create action does not render on the Session list, since the role holds no Training Session → Create. No disabled button, no error — the control is absent. | FR-RB-31, FR-RB-61 |
| **UC-07** | **Cross-institution venue clash** | Institution A creates a session at Venue V, 06:00–07:00 → server evaluates project-wide → clash found with Institution B's session → creation blocked, message names the venue and time window only. A cannot see, open, or contact B's record; resolution requires Industry Admin. | FR-V4 (access doc), G2 |
| **UC-08** | **AMS revoked from an Institution** | Industry Admin revokes → Institution Admin scope removed immediately → entities owned by that Institution retained, not deleted → action rights resolve to Industry Admin → the Institution's users retain their roles, which now resolve to an empty scope. | FR-P4 (access doc), EC-11 |
| **UC-09** | **Supervisor leaves the organisation** | Access deactivated, not deleted → attendance marks they made are retained with their attribution intact → they disappear from future allotment pickers → correction of their past marks passes to Admin. | FR-RB-56, P3, EC-03 |
| **UC-10** | **Dual-registered user** | User registered under Institutions X and Y opens AMS → prompted to select acting-as organisation → scope and ownership resolve from that choice → selection logged → switching context re-resolves scope on the next request. | FR-RB-16, A8 |

---

## 13. Edge Cases

| # | Edge case | Required behaviour |
|---|---|---|
| **EC-01** | Last Admin in an organisation is deactivated or role-changed. | **Blocked**, with the reason stated. The organisation shall never be left without an active Admin (FR-RB-28). Note this is per organisation per project, not per platform. |
| **EC-02** | A custom role is deactivated while users hold it. | **Blocked** until those users are reassigned. The system states the blocking count and offers to list the users. No implicit downgrade to a default role (FR-RB-44, FR-RB-45). |
| **EC-03** | A Supervisor is de-allotted from a session **after** marking attendance on it. | Marks are retained with original attribution (P3). The Supervisor **loses the ability to correct them**, because correction requires the session to be in scope. Correction authority passes to an Admin. The interface shall not present these marks as editable. |
| **EC-04** | An Athlete is removed from a roster mid-programme. | Retains read access to sessions they were assigned to and their own past attendance — this is self-scoped history, not roster membership. They cease to appear in future sessions and in future roster snapshots. |
| **EC-05** | A role's creator later has their own permissions reduced below what the role grants. | The role is **unchanged** — subtractive delegation is evaluated at write time (FR-RB-39). The creator can no longer edit that role, and the editor shall state why rather than silently omitting cells. |
| **EC-06** | A user's permission or role changes while they have a screen open. | The next request re-resolves. A now-forbidden action fails server-side (FR-RB-60) and the interface refreshes to the current permission state rather than acting on the stale one (FR-RB-22). |
| **EC-07** | A session is created with a **past** date, resolving straight to Completed and becoming immediately markable. | Permitted — onboarding backfill is a real need — but requires Training Session → Create, and shall be capped by a configurable backdate window, require a reason, and flag resulting attendance records so reports distinguish captured-live from reconstructed. |
| **EC-08** | Two Admins edit the same custom role concurrently. | Last write wins, but the second writer shall be shown the intervening change and asked to confirm. Silent overwrite of a permission set is not acceptable given the blast radius of FR-RB-42. |
| **EC-09** | A Supervisor is allotted to a session whose Program is subsequently **Cancelled**. | The session remains visible to them read-only, with the programme status shown. Attendance marking is blocked because attendance is gated on session status, and a cancelled programme's sessions are not Ongoing or Completed. |
| **EC-10** | Industry Admin edits or deletes an Institution-owned entity. | Permitted, logged as G1, and — for destructive or date-changing actions — requires confirmation naming the owning Institution, which is then notified (FR-E4, D8). |
| **EC-11** | A user holds a valid role, but their organisation's AMS access is revoked. | The role persists on the record but resolves to an **empty scope**. The user sees the FR-RB-20 empty state, not an access-denied error. Reinstating module access restores the role without reassignment. |
| **EC-12** | A principal requests an out-of-org-scope entity directly by ID or URL. | Responds identically to a non-existent entity — same status, same message, no timing difference. Existence shall not be inferable (FR-RB-64). |
| **EC-13** | An athlete has never been marked in any session. | Attendance % shall render as **not calculable** with the Not Marked count shown, never as 0%. Not Marked never enters a denominator; a 0% would misrepresent an unmarked athlete as absent. |
| **EC-14** | A Supervisor holds Mark Attendance but is allotted to zero sessions. | Empty state, not an error (FR-RB-20). The permission is real; the scope is empty. The distinction must be legible, or the configuration looks broken. |
| **EC-15** | A custom role is created granting Mark Attendance but **not** Training Session → Read. | **Rejected** by FR-RB-07 in the editor and again server-side. Auto-selection shall add the dependency rather than allowing the invalid set. |
| **EC-16** | An entity is created by a user whose Record Scope is `Assigned only`. | The creator retains access via FR-RB-18(b) even with no assignment. The entity is owned by the **organisation**, not the creator (P3), so an Admin may reassign or remove it freely. |
| **EC-17** | A past-dated session is edited by an Industry Admin. | **Blocked by C2**, and reported as a lock — *"This session is locked because its date has passed"* — never as insufficient permission (FR-RB-65). |
| **EC-18** | An Institution Admin filters the session list by venue and the venue is shared with a peer Institution. | The venue is selectable, but results contain only that Institution's own sessions. Counts, totals, and utilisation figures shall reflect the scoped set only, and shall not be presented as venue-wide truth. |

---

## 14. Acceptance Criteria

### 14.1 Permission grid

| # | Given | When | Then |
|---|---|---|---|
| **AC-01** | The permission editor is open | It renders | All nine resources appear on one screen with a Record Scope selector; Athlete C/U/D, Support Staff C/U/D and Audit Logs C/U/D render as em-dashes, not checkboxes |
| **AC-02** | A role with no permissions | Update is selected on Training Program | Read is auto-selected and flagged as added; clearing Read clears both |
| **AC-03** | A permission payload with Mark Attendance → Create but no Training Session → Read | Submitted directly to the API, bypassing the editor | Rejected with a dependency error; no role is persisted |
| **AC-04** | An Admin role | A new resource ships in a later release | Admin holds it automatically; existing custom roles do not |

### 14.2 Scope

| # | Given | When | Then |
|---|---|---|---|
| **AC-05** | An Institution Admin at Institution A, and sessions owned by Institution B | The session list, calendar, search, any filter dropdown, any count, and any export are requested | No B-owned record, name, or value appears in any of them |
| **AC-06** | An Institution A principal | A B-owned session is requested directly by its identifier | The response is identical to that for a non-existent identifier in status, body, and response time |
| **AC-07** | A Supervisor allotted to sessions S1 and S2 | The session list is opened | Only S1 and S2 appear; other sessions of the same organisation do not |
| **AC-08** | A Supervisor with zero allotments | AMS is opened | An empty state explaining no sessions are assigned renders — not an error, not an access-denied screen |
| **AC-09** | A user with `Assigned only` who created session S3 | Their assignment to S3 is removed | S3 remains accessible, marked as self-created |
| **AC-10** | A user registered under two Institutions | AMS is opened | An acting-as selection is required before any record renders, and the choice is written to the audit log |

### 14.3 Roles

| # | Given | When | Then |
|---|---|---|---|
| **AC-11** | The Admin, Supervisor and Athlete roles | Any user attempts edit, rename, deactivate or delete | No such action is offered anywhere in the interface, and a direct API attempt is rejected |
| **AC-12** | An organisation with exactly one active Admin | That user's role is changed or their access deactivated | Blocked, with the reason stated |
| **AC-13** | A principal holding Training Session → Read only | A role is created | Training Session Create, Update and Delete are unavailable in the editor, and are rejected if submitted directly |
| **AC-14** | A custom role held by 12 users | Its permissions are edited | The count of 12 affected users and the added/removed permission lists are shown before confirmation, and the change applies to all 12 |
| **AC-15** | A custom role held by at least one user | Deactivation is attempted | Blocked, stating how many users hold it |
| **AC-16** | A custom role created by Institution A | Institution B opens its role list | A's role does not appear |

### 14.4 Attendance and metrics

| # | Given | When | Then |
|---|---|---|---|
| **AC-17** | An Athlete holding no Mark Attendance permission | Their own profile is opened | Attendance %, Engagement % and Not Marked count all render |
| **AC-18** | A Supervisor allotted to session S, status Ongoing | Attendance is marked for an athlete on S | The mark is saved, and actor, organisation, timestamp, status and reason are written to both the central log and the record itself |
| **AC-19** | A Supervisor de-allotted from S after marking | Those marks are viewed | They render read-only; no correction control is offered |
| **AC-20** | An athlete never marked in any session | Their profile is opened | Attendance % renders as not calculable with the Not Marked count, never as 0% |

### 14.5 Enforcement and constraints

| # | Given | When | Then |
|---|---|---|---|
| **AC-21** | Any role | Creation of an Athlete or Support Staff identity is attempted from within AMS | No such path exists in the interface, and a direct API attempt is rejected as a constraint violation |
| **AC-22** | An Industry Admin | A past-dated session is edited | Blocked with a **lock** message referencing the session date, not a permission message |
| **AC-23** | A principal lacking Read on Audit Logs | AMS is opened | The Audit Logs sub-section does not render at all — not greyed, not empty |
| **AC-24** | A principal whose role is changed while their session is active | Their next request is issued | The new permission set applies without re-login |
| **AC-25** | Any denied action | It occurs | An X1, X2 or X3 entry is written identifying the permission, scope or constraint that blocked it |

---

## 15. Open Points

| # | Item | Position taken |
|---|---|---|
| **O1** | **Calendar as a CRUD resource.** Everywhere else in AMS the calendar is a *view mode* of the Session list, not a distinct entity. If so, `Calendar → Create` granted while `Training Session → Create` is denied is a contradiction the grid cannot resolve, and two permissions govern one action. | **Recommend removing Calendar as a resource**; it inherits Training Session permissions and renders whatever scope allows. Retain it only if a Calendar is separately persistable — a saved view, a published timetable — in which case define what Create creates. **Confirm.** |
| **O2** | **Athlete → Read for the Athlete role.** As drafted, an athlete cannot see who else is in their session. Defensible for private coaching, wrong for team sport. Coupled to FR-RB-58: granting it naively exposes every teammate's attendance percentage. | **Recommend granting it, scoped to co-participants in assigned sessions, exposing name and sport only** — not metrics, contact details, or performance. Requires a field-level carve-out on the Athlete resource. **Confirm.** |
| **O3** | **Delete on Mark Attendance** is specified as reverting to `Not Marked`, retained in audit. | Assumed from the attendance section's audit-only-control position. The alternative — no Delete at all, corrections only — is simpler and loses nothing, since `Not Marked` is reachable as a correction. **Confirm which.** |
| **O4** | **Record Scope is a two-valued role attribute** (`All records in organisation` / `Assigned only`). | Introduced here because custom roles are otherwise underspecified — `Training Session → Update` says nothing about *which* sessions. The three default roles fit the two values exactly. **Confirm the two values are sufficient**, or a third is needed. |
| **O5** | **Supervisor holds no Create on any entity** (FR-RB-31). | Taken literally from the role definition. Consequence: a head coach who runs their own programme needs a custom role (UC-03) rather than the default. Reasonable if session creation is genuinely an admin function; friction if coaches routinely schedule their own sessions. **Confirm.** |
| **O6** | **Reports and exports are governed by the same scope as screens** (FR-RB-21). | **Confirmed (2026-09-14).** AMS reporting is now specified — see [[module-ams-attendance-reporting]] FR-REP-17. Same query-level scope as every other surface, no exception carved out. That doc also proposes splitting **Mark Attendance** into `C R U D + Export` (its D6), mirroring the Audit Logs pattern (FR-RB-09) — still needs sign-off. |

---

**Related:** [[module-ams-access-scope-ownership]] (org scope, ownership, provisioning) · [[module-ams-attendance]] (attendance semantics, session status gate) · [[module-ams-training-program-lifecycle]] (lifecycle locks C2) · [[module-ams]] (entity model, ATOM boundary) · [[module-ticketing-rbac-prd-section]] (grid pattern, subtractive delegation, one-role-per-user)
