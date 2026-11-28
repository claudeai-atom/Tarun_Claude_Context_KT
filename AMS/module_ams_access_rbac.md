---
name: module-ams-access-rbac
description: "AMS access control (2026-08-17) — Institution scope is own-org only, 3 default roles (Admin/Supervisor/Athlete) + custom roles, 9-resource permission grid, attendance metrics not permission-gated"
metadata: 
  node_type: memory
  type: project
  originSessionId: fe720be1-ff58-4e93-aea8-b40c9a88cd03
  modified: 2026-08-17T07:27:14.131Z
---

AMS access control settled 2026-08-17. Two documents: `module_ams_access_scope_ownership.md` (Draft V2 — org scope, ownership, provisioning) and **`module_ams_rbac_prd_section.md` (V1 — the PRD deliverable**: 71 FRs, constraints C1–C8, 10 use cases, 18 edge cases, 25 acceptance criteria, 6 open points). Both in `D:\Khelo tech claude context\`. Same split as Ticketing: exploration doc + PRD section.

Build prompt for layering RBAC onto the existing app: `prompt_ams_rbac_layer.md` — additive, composes with `prompt_ams_attendance_prototype.md`, seeds 6 principals across 1 Industry + 2 Institutions where the session counts (6/5/2/1/1) are the scope test.

**Record Scope was added during PRD writing** — a two-valued role attribute (`All records in organisation` / `Assigned only`) sitting between org scope and the permission grid. Custom roles were otherwise underspecified: `Training Session → Update` says nothing about *which* sessions. The three defaults map onto the two values exactly. Effective scope under `Assigned only` = assigned ∪ self-created (borrowed from Ticketing).

**The model is two orthogonal axes — P1: effective permission = Role ∩ Scope.** Never flatten them into one list.

**D1 resolved to own-organisation-only scope** (reversing the V1 draft's project-wide recommendation). An Institution is admin of the module *for its own institution*, confined to its own users; peer Institutions are invisible in every view, filter, count and export — filtered at query level, not render level. Only the **Industry** sees across organisations, making it the sole escalation path.

**This one decision closed three of the eight cross-org gaps.** D1 (own-org scope) + D3 (no cross-ecosystem assignment) together make cross-org participation structurally impossible in Phase 1: G1 (B marks attendance on A's athlete) and G2 (borrowing a peer's coach) cannot arise, and G8 (commercial confidentiality between peer academies) holds by construction. **G7 survives but narrows to venues only** — coaches are now ecosystem-bound so coach clashes can't cross orgs, but venues are shared FMS entities, so the venue double-booking case is still live and the blocked party cannot see the blocking record.

**Consequence — the conflict check had to become a blind check (FR-V4):** it still evaluates server-side across *all* project sessions (otherwise it's not a conflict check), but returns only the resource and the clashing time window — no owning org, programme name, or participants.

**Three in-built non-manipulable roles**, replacing the old five (Admin / Sub Admin / Coach / Support Staff / Athlete):
- **Admin** — full grid. One role, two scopes: at Industry level resolves project-wide, at Institution level to own org. Don't create a separate "Industry Admin" role.
- **Supervisor** — absorbs both Coach and Support Staff, which become sub-types rather than roles (this incidentally resolves AMS risk 1). Read on programme structure, write only on attendance. **No create rights on any entity** — a Supervisor cannot create a session, only be allotted to one.
- **Athlete** — read-only on programme structure they're assigned to.

**Nine resources**: Calendar, Training Program, Training Session, Athlete (R only), Support Staff (R only), Manage Roster, Mark Attendance, User Management, Audit Logs (R + Export). **Athlete and Support Staff are deliberately rendered as permanently read-only rows rather than omitted** — that is what makes the ATOM identity boundary (P5) visible and enforceable in the grid itself. Same reasoning as Ticketing's Event Bookings row. **User Management CRUD = module membership and role assignment only, never identity CRUD.**

**Attendance metrics are NOT gated by the Mark Attendance permission.** That permission covers the *act* of marking/correcting only; Attendance %, Engagement % and history render on the athlete profile governed by profile visibility instead. Closed AG1 from the attendance doc and voided its FR-O6.

**Custom roles adopt the Ticketing rules wholesale:** permissions are primitives and roles only presets; one role per user (variation via scope, never a second role); subtractive delegation re-verified server-side; custom roles owned by and visible only within the creating org.

**Two items still open:** **D11** — Calendar is specified as CRUD but everywhere else in AMS it's a *view mode* of the Session list, so `Calendar: Create` + `Session: Create` denied is an unresolvable contradiction; recommend dropping it as a resource. **D14** — Athlete has no Read on Athlete, so an athlete can't see teammates; recommend granting it scoped to co-participants, name/sport only, because FR-RB2 would otherwise leak every teammate's attendance percentage through the profile.

Related: [[module-ams-attendance-decisions]] (Mark Attendance now has its home), [[ticketing-rbac-design-decisions]] (grid pattern, subtractive delegation, one-role-per-user all borrowed from here), [[module-boundaries-bms-ticketing-ams-tms]].
