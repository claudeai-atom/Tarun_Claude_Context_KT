---
name: module-ams-access-scope-ownership
description: AMS PRD requirements section — RBAC roles and permission grid, Industry/Institution scoping, record ownership, own-org-bounded visibility, Created By attribution, custom roles.
metadata:
  type: project
---

# AMS — Access, Scope & Ownership Model
**PRD Requirements Section — Draft V2 (2026-08-17)**

> **V2 changes:** D1 decided — Institution scope is **own-organisation only**, not project-wide. This closes G1, G2 and G8, narrows G7 to venues, and voids FR-O6 of the Attendance section. §10 (Roles & Permissions) is new. See §11 for the V1→V2 delta.

> Scope assumption: Batch has collapsed into **Roster** (Athlete / Coach / Support Staff). Training Programs and Sessions attach to roster participants directly.

---

## 1. Gap Statement

AMS previously defined **roles** but not **scope**: which records a role's permissions actually apply to. Every permission was implicitly *"all records in the module."*

That holds only while a project contains a single operating organisation. The moment a project contains an Industry with Institutions beneath it, the model fails in four places:

1. **No record ownership.** Nothing on a Program or Session identifies who owns it, so any admin can edit or delete any record irrespective of who created it.
2. **No separation of read from write.** There is no "see but don't touch" state.
3. **No provisioning path.** Nothing defines what access an Industry receives on entering a project, or an Institution receives when a module is granted to it. Access is assumed, never granted.
4. **No attribution.** Lists show *what* exists, never *who created it*.

---

## 2. Governing Principles

| # | Principle |
|---|---|
| **P1** | **Effective permission = Role ∩ Scope.** Scope never grants an action the role lacks; a role never reaches outside its scope. Role and scope are orthogonal axes, not a single flattened list. |
| **P2** | **Mutation is ownership-bound.** An organisation writes only what it owns. |
| **P3** | **Ownership is organisational, not personal.** An entity is owned by the org the creator acted on behalf of, not by the individual. Ownership survives the creator being reassigned, deactivated, or removed. |
| **P4** | **Lifecycle locks outrank scope.** The Session lock and Program status locks are data-integrity rules, not permission rules. No scope — including Industry Admin — overrides them. |
| **P5** | **The ATOM boundary is unchanged.** Admin in AMS confers no user-lifecycle rights. No role may create, edit, or delete Athlete / Coach / Support Staff identities — only assign them. |
| **P6** | **Scope is per project.** An organisation present in two projects holds two independent scopes. Nothing carries across. |
| **P7** | **Institution scope is a closed boundary.** *(New in V2.)* An Institution sees and acts on its own organisation's records and its own users only. Visibility does not extend to peer Institutions. Only the Industry sees across organisations. |

---

## 3. Definitions

| Term | Meaning |
|---|---|
| **Project** | Top-level engagement boundary (owned by ATOM). All AMS scope resolves inside exactly one project. |
| **Industry** | The organisation that owns and operates the project. |
| **Institution** | An organisation operating under an Industry within a project. |
| **Ecosystem** (of an Institution) | The Institution plus all users registered under it in that project. |
| **Owning Org** | The org on whose behalf an entity was created. **Determines both visibility and action rights.** |
| **Created By** | The individual user who created the entity. **Monitoring and audit only — confers no rights.** |

---

## 4. Scope Model

### 4.1 Industry Admin
- Provisioned **automatically and by default** when an Industry enters a project — no manual assignment step.
- Applies across **every module** entitled to the project.
- **Visibility:** all AMS records in the project, across all Institutions.
- **Action:** all AMS records in the project, including those owned by Institutions, subject to P4 and P5.
- May grant and revoke module access to Institutions within the project.
- Is the **only** cross-organisation actor in the module, and therefore the sole escalation path (see G7).

### 4.2 Institution Admin
- Provisioned **automatically when a module is granted** to that Institution in that project. Scoped to that module only.
- **Visibility:** records where `owning_org_id` = that Institution. **Nothing owned by a peer Institution is visible, in any view, in any state.**
- **Action:** the same set, plus assignment of users registered under that Institution.
- May assign AMS roles to users inside its own ecosystem only.

### 4.3 Scope Matrix

| Capability | Industry Admin | Institution Admin | Institution user (Supervisor / Athlete) |
|---|---|---|---|
| View own org's Programs / Sessions | ✅ | ✅ | per role |
| View other orgs' Programs / Sessions | ✅ | ❌ *(not visible)* | ❌ |
| Create Program / Session | ✅ | ✅ | per role |
| Edit / Delete / Cancel — own org's | ✅ | ✅ | per role |
| Edit / Delete / Cancel — other orgs' | ✅ | ❌ | ❌ |
| Assign users within own ecosystem | ✅ | ✅ | per role |
| Assign users outside own ecosystem | ✅ | ❌ **D3** | ❌ |
| Create custom roles | ✅ | ✅ *(own org only)* | per role |
| Grant / revoke module to an Institution | ✅ | ❌ | ❌ |
| Create / edit / delete user identities | ❌ *(ATOM)* | ❌ *(ATOM)* | ❌ *(ATOM)* |

---

## 5. Functional Requirements

### 5.1 Ownership & Attribution

- **FR-A1** — Every creatable AMS entity (Training Program, Training Session, Roster, Attendance record) shall persist: `owning_org_id`, `owning_org_type` (Industry | Institution), `created_by_user_id`, `created_at`, `last_modified_by_user_id`, `last_modified_at`.
- **FR-A2** — `owning_org_id` shall be set at creation from the creator's org context in that project, and shall be immutable thereafter (**D4**).
- **FR-A3** — `created_by_user_id` shall be immutable. Deactivating, reassigning, or removing that user shall not alter the entity's ownership, accessibility, or editability by the owning org.
- **FR-A4** — All list and detail views shall display a **Created By** column. Rendering is scope-dependent: Industry-scope views render `<User Name> · <Owning Org Name>`; Institution-scope views render `<User Name>` alone, since the org is invariant within the scope.
- **FR-A5** — Detail views shall additionally display **Last Modified By** and timestamp.

### 5.2 Provisioning

- **FR-P1** — On an Industry being added to a project, the system shall automatically provision Industry Admin scope for that Industry across all modules entitled to the project. No manual assignment step shall be required.
- **FR-P2** — On a module being granted to an Institution within a project, the system shall automatically provision Institution Admin scope for that Institution, limited to that module and that project.
- **FR-P3** — Granting a module to an Institution shall be performed by an Industry Admin (or platform-level admin).
- **FR-P4** — Revoking a module from an Institution shall immediately remove that Institution's access within the module. Entities it owns shall be retained, not deleted; action rights resolve to Industry Admin (**D5**).
- **FR-P5** — An org's scope in one project shall have no effect in any other project.

### 5.3 Visibility

- **FR-V1** — Every list, calendar, search result, filter option, count, and export shall be filtered to the acting principal's scope **at query level**, not at render level. An Institution principal's result set shall never contain a peer Institution's records.
- **FR-V2** — Filter dropdowns (Owning Org, Created By, Venue, Coach) shall enumerate only values within the principal's scope. A peer Institution's name shall not appear as a selectable filter value.
- **FR-V3** — The **Owning Org** filter shall be presented only in Industry-scope views. In Institution scope it is a single-valued dimension and shall be suppressed.
- **FR-V4** — **Blind conflict check.** The cross-program conflict check (coach or venue double-booked across overlapping sessions) shall evaluate server-side against **all** sessions in the project regardless of owning org, but shall return only: the resource in conflict, the clashing time window, and the fact that the conflict lies outside the principal's scope. It shall not return the owning org's name, the programme name, the participants, or a link to the record. See **D6** and G7.
- **FR-V5** — An audit log shall record create / edit / delete / cancel with actor, org, timestamp, and changed fields, scoped per **FR-V1**. Industry Admin sees the project log; Institution Admin sees its own org's entries only.

### 5.4 Action Enforcement

- **FR-E1** — The system shall reject any create / edit / delete / cancel on an entity whose `owning_org_id` ≠ the acting principal's org, unless the principal holds Industry Admin scope.
- **FR-E2** — Enforcement shall be **server-side on every mutating endpoint**, and scope filtering shall be server-side on every reading endpoint. UI control disabling is presentation only and shall never be the enforcement mechanism.
- **FR-E3** — Within scope, blocked actions shall surface as disabled controls carrying a reason, not as post-submission errors. Out of scope, the record does not render at all, so no reason is surfaced.
- **FR-E4** — Industry Admin actions on Institution-owned entities shall be permitted, logged, and — for destructive actions (delete, cancel) — shall require explicit confirmation naming the owning Institution. The Institution shall be notified for destructive and date-changing actions (**D8**).
- **FR-E5** — Lifecycle locks apply irrespective of scope. A past-dated Session is immutable to Industry Admin. An Ongoing Program cannot be deleted or cancelled by any principal.

### 5.5 Roster

- **FR-R1** — An Institution may assign to its own entities only users registered under that Institution in that project (**D3**).
- **FR-R2** — Industry Admin may assign any user in the project.
- **FR-R3** — A user registered under multiple Institutions in the same project shall select an explicit **acting-as** org context; ownership is never inferred (**D9**).
- **FR-R4** — Roster assignment records inherit the ownership rule: owned by the org that performed the assignment.

---

## 6. Roles & Permissions *(new in V2)*

### 6.1 Model

Permissions are **primitives**; roles are **presets over those primitives**. A role carries no capability that is not expressible as a permission. Scope is applied on top per P1 — the same role held at Industry and at Institution level resolves to different record sets without being a different role.

### 6.2 Resources

Nine resources, each a row in the permission grid.

| Resource | Available operations | Notes |
|---|---|---|
| **Calendar** | C R U D | See **D11** — likely a view over Training Session, not an independent entity. |
| **Training Program** | C R U D | |
| **Training Session** | C R U D | Session-level allotment of participants and supervisors is an **Update** on this resource. |
| **Athlete** | R | View-only by construction — identity is ATOM's (P5). This is the assignment picker and profile read. |
| **Support Staff** | R | View-only by construction — identity is ATOM's (P5). |
| **Manage Roster** | C R U D | The AMS-native grouping entity. Adding or removing an athlete from a roster is an **Update** here. |
| **Mark Attendance** | C R U D | C = mark, R = view marks, U = correct a mark, D = revert to Not Marked (**D12**). |
| **User Management** | C R U D | Module membership and role assignment **only** — never identity CRUD (P5). |
| **Audit Logs** | R, Export | No create/update/delete in any role. |

**Why Athlete and Support Staff are read-only rows rather than absent rows:** they make the ATOM boundary visible and enforceable in the grid itself. A permission editor that simply omits them leaves "can this role create an athlete?" as an unanswered question; rendering the C/U/D cells as permanently unavailable answers it structurally. This mirrors the Ticketing treatment of Event Bookings.

### 6.3 Default Roles

Three in-built roles. Per **D13** these are **non-manipulable**: they cannot be edited, renamed, or deleted, and the last remaining Admin assignment in an org cannot be removed.

| Resource | Admin | Supervisor | Athlete |
|---|---|---|---|
| Calendar | C R U D | R | R |
| Training Program | C R U D | R | R |
| Training Session | C R U D | R | R |
| Athlete | R | R | — **D14** |
| Support Staff | R | R | — |
| Manage Roster | C R U D | — | — |
| Mark Attendance | C R U D | C R U D | — |
| User Management | C R U D | — | — |
| Audit Logs | R, Export | — | — |
| **Scope** | own org's records *(Industry Admin: project-wide)* | sessions they are allotted to | entities they are assigned to |

- **Admin** — full module control within the org's scope. At Industry level this resolves project-wide; at Institution level to that Institution's own records. One role, two scopes (P1).
- **Supervisor** — replaces the former Coach and Support Staff roles, which are now sub-types rather than roles. Read across programme structure, write only attendance. Holds no create rights on any entity: a Supervisor cannot create a session, only be allotted to one.
- **Athlete** — read-only on the programme structure they participate in.

### 6.4 Attendance Metrics Are Not Permission-Gated

**FR-RB1** — The **Mark Attendance** permission governs the *act of marking and correcting* only. Attendance **metrics** — Attendance %, Engagement %, Not Marked counts, per-athlete history — render on the athlete profile independent of any Mark Attendance grant.

**FR-RB2** — Metric visibility is governed by **profile visibility**, i.e. by scope and by the **Athlete** resource's Read permission, not by the attendance grid row. Consequence: any principal who can open an athlete's profile sees that athlete's attendance metrics.

**FR-RB3** — An Athlete shall always see their own attendance metrics, irrespective of holding Read on the Athlete resource. Whether they see peers' is **D14**.

### 6.5 Custom Roles

**FR-RB4** — Admins may create additional roles by composing resource × operation permissions from §6.2. Custom roles carry a name and an optional description.

**FR-RB5** — **One role per user.** Variation between users is expressed through scope and assignment, never by stacking a second role. *(Consistent with Ticketing and FMS decision 6.)*

**FR-RB6** — **Subtractive delegation.** A principal creating or assigning a role may grant only permissions they themselves hold, and only within their own effective scope. Re-verified server-side on every role write and every assignment — the constrained editor UI is not the control.

**FR-RB7** — **Custom roles are owned by the creating org** and visible only within it. An Institution's custom roles do not appear to peer Institutions. Roles created by the Industry are available project-wide.

**FR-RB8** — Deleting a custom role shall be blocked while any user holds it. Reassignment first, deletion second — no implicit downgrade to a default role.

**FR-RB9** — Role changes take effect on the principal's next request; no session-lifetime caching of permissions beyond the request.

---

## 7. Cross-Org Gaps — Status After V2

| # | Gap | Status |
|---|---|---|
| **G1** | Institution A's athlete added to Institution B's Program; B records attendance about A's athlete. | **Closed.** D3 bars B from assigning users outside its ecosystem, and P7 means B cannot see A's users at all. Cross-org participation is structurally impossible in Phase 1. |
| **G2** | Institution A assigns a Coach registered under Institution B. | **Closed** by the same pair of rules. Resource-borrowing is a future feature with its own consent flow. |
| **G3** | A user registered under two Institutions in the same project. | **Open — D9 stands.** Explicit acting-as context required. Note this is now the *only* route by which one human touches two Institutions' data. |
| **G4** | Industry Admin materially alters an Institution's Ongoing Program. | **Mitigated** by FR-E4 notification, not eliminated. |
| **G5** | Creator leaves the Institution. | **Closed** by P3 — ownership is org-level. |
| **G6** | Institution's own users create entities. | **Closed** — owned by the Institution, so Institution Admin can act on them. |
| **G7** | Conflict resolution across orgs. | **Narrowed to venues only.** Coach clashes cannot occur cross-org now that coaches are ecosystem-bound (D3). Venues are FMS entities shared across Institutions, so a venue clash remains real — and the blocked party cannot see, contact, or resolve against the blocking record. Handled by FR-V4 blind check plus Industry escalation. **This is the one live cross-org problem left.** |
| **G8** | Peer Institutions seeing each other's programme design and coach allocation. | **Closed** by P7. Commercial confidentiality holds by construction. |

---

## 8. Decisions

| # | Decision | Resolution |
|---|---|---|
| **D1** | Does Institution visibility span all orgs, or only its own? | **Own organisation only.** *(Decided 2026-08-17.)* An Institution is admin of the module for its own institution and works within a scope confined to its own users. Supersedes the V1 recommendation. |
| **D2** | Do non-superadmin Institution users get project-wide visibility? | **No** — moot under D1; nobody below Industry does. |
| **D3** | May an Institution assign users from outside its ecosystem? | **No** for Phase 1. |
| **D4** | Can ownership be transferred between orgs? | **No** in Phase 1. Immutable ownership. |
| **D5** | On module revocation, who gains action rights over orphaned entities? | **Industry Admin**, automatically. |
| **D6** | How much cross-org detail in a conflict message? | **Resource and time window only.** No org name, programme name, or participants — tightened from V1 under D1. |
| **D7** | Can Institution Admin see the audit log? | **Yes**, its own org's entries. Falls out of FR-V1 rather than needing a filter. |
| **D8** | Is an Institution notified when Industry modifies its entity? | **Yes** for destructive and date-changing actions. |
| **D9** | Dual-registered user: which org owns what they create? | Explicit **acting-as** org context. Never inferred. |
| **D10** | Default filter state on the Session list. | **Moot for Institutions** under D1. Industry Admin defaults to all orgs with an Owning Org filter available. |
| **D11** | Is **Calendar** a real resource or a view over Training Session? | **Open — see §9.1.** |
| **D12** | What does **Delete** on Mark Attendance mean? | **Proposed:** revert to `Not Marked`, retained in audit, never destroyed. Confirm. |
| **D13** | Are the three default roles editable? | **No.** In-built and non-manipulable; last Admin cannot be removed. |
| **D14** | Can an Athlete see co-participants' profiles? | **Open — see §9.2.** |

---

## 9. Open Items

### 9.1 D11 — Calendar as a CRUD resource

Calendar is specified as C R U D, but everywhere else in AMS the calendar is a **view mode of the Session list** — the lifecycle and attendance docs both say "calendar and list view" of the same session data. If that holds, granting `Calendar: Create` while denying `Training Session: Create` produces a contradiction the grid cannot resolve, and two permissions govern one action.

**Recommendation:** drop Calendar as a resource; it inherits Training Session permissions and renders whichever sessions scope allows. Keep it only if a Calendar is a distinct persistable entity — a saved view, a published schedule, a shareable timetable — in which case define what its Create actually creates.

### 9.2 D14 — Athlete visibility of peers

The Athlete role has no Read on the Athlete resource in the draft grid, which means an athlete cannot see who else is in their session. That is defensible for a private-coaching context and wrong for a team-sport context, where the squad list is the point.

**Recommendation:** grant Athlete → Athlete: Read, scoped to co-participants in sessions they are assigned to, exposing name and sport only — not attendance metrics, contact details, or performance. FR-RB2 otherwise leaks every teammate's attendance percentage through the profile.

---

## 10. Forward Dependency — Attendance

- **AG1 is now closed.** The **Mark Attendance** permission has a home: §6.2, as a resource with full CRUD.
- **FR-O6 of the Attendance section is void.** It read: *"Institution Superadmins may view attendance for athletes of their own institution regardless of who owns the session."* Under D1 + D3, an athlete cannot be in another org's session, so the case cannot arise. Remove it rather than restate it.
- **FR-O2 stands** — an attendance record's `owning_org_id` is the Session's owning org. With cross-org participation closed, session org and athlete org are now always identical in Phase 1, so this is no longer a source of divergence.
- The **never-closing marking window** is now bounded by role rather than by time: only an allotted Supervisor or an Admin can write, and every write is attributed and logged.

---

## 11. V1 → V2 Delta

| Area | V1 | V2 |
|---|---|---|
| Institution visibility | Project-wide, read-only (P2) | Own org only (P7) |
| Cross-program conflict check | Full detail incl. owning org | Blind check, resource + time only (FR-V4) |
| Created By column | Always `User · Org` | Org shown in Industry scope only (FR-A4) |
| Roles | Undefined | Three defaults + custom roles (§6) |
| Gaps open | G1–G8 | G3, G4, G7 |
| Role names | Superadmin / Sub Admin / Coach / Support Staff | Admin / Supervisor / Athlete |

---

**Related:** [[module-ams]] (entity model, ATOM ownership boundary) · [[module-ams-training-program-lifecycle]] (status model, session lock, conflict check) · [[module-ams-attendance]] (FR-O6, AG1) · [[ticketing-rbac-design-decisions]] (permission-grid pattern, subtractive delegation, one-role-per-user)
