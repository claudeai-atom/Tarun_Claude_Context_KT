---
name: module-ticketing-rbac
description: Ticketing RBAC design V2 — permissions as primitives (RBAC replaced Module Manager), subtractive delegation of own-scope, four surfaces (My Events / Event Bookings / Scan Ticket / Payments), separation-of-duties, PII gating.
metadata:
  type: project
---

# Ticketing — Access Control Design
**PRD Requirements Section — Draft V2 (2026-08-12)**

> **V2 supersedes V1.** V1 assumed a large temp-staff scanner population and a Ticketing-owned Reports surface. Both were wrong. Corrected: scanning is a permission on a normal user, held on the **Ticket Scanner sub-tab** (it was the Venue Manager capability); reporting lives in the **Payments** tab; and **RBAC has replaced Module Manager**, so nothing is a hardcoded role type any more.

> ⚠️ **SUPERSEDED FOR ROLES AND PERMISSIONS by [[module-ticketing-rbac-prd-section]].** That document is authoritative for the shipped model. This one is retained as design exploration — its wider scope (pricing as a resource, refunds, complimentary tickets, separation-of-duties, PII tiers) was deliberately cut and is **not** in the build.
>
> Two names collide and must not be confused:
> - **Event Manager** here (§6) is a large role — Event C/R/U, Category, Pricing, Booking Read. **In the PRD it is an in-built, non-manipulable role holding only Event → Read and Scan Ticket.** The PRD definition is the real one.
> - The role model itself: the system provides **default roles that cannot be manipulated** (Admin, Event Manager). On top of those, an Admin or other permitted user **creates new roles with limited permissions**. Defaults and created roles are different in kind — created roles never modify or extend a default.

> Inherits the ATOM access contract (§10): RBAC, PBAC and ABAC operate **together**; isolation is enforced at Workspace → Project → Functional Area. Nothing here may flatten those into a single role check.

---

## 1. Surface Map

Two top-level tabs. Events carries three **sibling** sub-tabs — none is nested inside another.

```
Events                          Payments
 ├─ My Events                    └─ transaction dashboard + export
 ├─ Event Bookings
 └─ Ticket Scanner
```

| Tab | Gate permission | Contains | Scoped by |
|---|---|---|---|
| **Events › My Events** | `event.read` | Event config, ticket categories, capacity, pricing, publish/cancel | `event_ids` + owning org |
| **Events › Event Bookings** | `booking.read` | Orders **across all events in scope**, buyer details, cancellation, refunds, export | `event_ids` + PII tier |
| **Events › Ticket Scanner** | `scan.validate` | QR validation, manual override, re-entry | `event_ids` |
| **Payments** | `payment.read` | Transaction dashboard, export | **See D1 — may span modules** |
| **Access › Roles / User Access** | `access.read` | Role definitions, user assignments | Assigner's own scope (§4.2) |

Two consequences of these being siblings rather than drill-downs:

- **FR-N1** — All three sub-tabs resolve `scope.event_ids` **independently**. None inherits scope from a currently-open event, because there is no parent event context. One scope axis, four gate permissions.
- **FR-N2** — Event Bookings is therefore a **cross-event list by default**, not a per-event one. `booking.pii.view` and `booking.export` are correspondingly wider than they would be under a drill-down, and must be granted on that understanding (§7).

### 1.1 Navigation visibility

- **FR-N3** — A tab or sub-tab for which the principal holds no gate permission shall **not render**. A Gate Operator sees the Events tab containing Ticket Scanner alone, and no Payments tab.
- **FR-N4** — *Forbidden* and *empty* shall be visually distinct. A rendered tab with no rows means "nothing in your scope yet"; a tab you cannot access is absent. Never show an accessible-looking empty tab in place of a denial.
- **FR-N5** — If a principal holds no gate permission on any sub-tab of Events, the Events tab itself shall not render.

---

## 2. Governing Principles

| # | Principle |
|---|---|
| **P1** | **Effective permission = Permission ∩ Scope ∩ Policy ∩ Attribute.** Four independent axes. Scope never grants an action the permission lacks; a policy never widens either. |
| **P2** | **Permissions are the primitive; roles are templates.** Since RBAC replaced Module Manager, no role is hardcoded. Every role in §6 is a *preset* an assigner may deviate from — which makes the SoD rules (§8) load-bearing rather than advisory, because nothing structural blocks a bad combination any more. |
| **P3** | **Delegation is subtractive, never additive.** An assigner grants only permissions they hold and scope that is a subset of their own. Enforced server-side (§4). |
| **P4** | **Every value-transfer action is two-principal.** Refund, over-quota comp, price publication require initiator ≠ approver on `user_id`. |
| **P5** | **Ownership is organisational, not personal.** An Event or Order is owned by the org the actor acted on behalf of. Ownership survives the creator leaving — see **G1**, this is where "My Events" is at risk. |
| **P6** | **Lifecycle locks outrank scope.** A cancelled event, a scanned ticket, a settled transaction are immutable to every principal. |
| **P7** | **Money visibility is deny-by-default; operational visibility is grant-by-default.** Inverts AMS D1. Ticket counts and gate throughput may be shared across orgs; realised revenue, unit price and discount depth may not. |
| **P8** | **The ATOM boundary is unchanged.** Ticketing creates no ATOM identities. Customer identities are a separate, non-workspace class (§3.2). |
| **P9** | **PII is a permission, not a UI choice.** Buyer contact data is gated explicitly and never implied by a booking or export permission (§7). |
| **P10** | **Scope is per project.** An org in two projects holds two independent Ticketing scopes. |
| **P11** | **Enforcement is server-side on every mutating endpoint.** UI control disabling is presentation only and is never the enforcement mechanism. |

---

## 3. Identity Planes

### 3.1 Admin plane — ATOM workspace principals
All four surfaces. Resolved through the Role Switcher, carrying `{workspace, acting_org, project, fa}`. Scanning lives here too — a scanner is an ordinary principal holding `scan.validate` with event scope, not a special identity class.

> **Volume caveat:** this holds while gate staff are permanent (the Venue Manager population). If an event ever needs *hundreds* of short-lived scanner identities, an ATOM account per person becomes the bottleneck and a credential-based plane has to come back. Threshold worth watching, not designing for now — **D5**.

### 3.2 Public plane — customers
- Created at purchase. **Not** an ATOM Individual; appears in no workspace.
- Permissioned by **resource ownership, not role**: may act on Orders where `customer_id` matches, nothing else.
- Capabilities: view own orders, download own tickets, request refund, view own scan status.
- Linkable to an `atom_user_id` later; linking grants no admin rights in either direction.

---

## 4. Delegation & Scope

### 4.1 The scope object

```
scope = {
  project_id    : <required, exactly one>       # ATOM Project isolation
  acting_org_id : <required>                    # Industry | Institution
  fa_id         : <optional>                    # Ticketing FA, when FA-delegated
  event_ids     : [<id>...] | ALL_IN_PROJECT    # the assigner picks from events they hold
}
```

- **FR-S1** — `event_ids` shall be an explicit list by default. `ALL_IN_PROJECT` shall be assignable only at Industry level. Someone brought in for one event must not silently inherit the next one.
- **FR-S2** — There is no zone/gate axis in V2. Scan scope is the event. Zone entitlement is carried by the **ticket**, not the scanner — see **G4** for what this costs.
- **FR-S3** — The same `event_ids` list governs all three Events sub-tabs. A principal scoped to Events A and B sees exactly those events in My Events, only their bookings in Event Bookings, and can scan only their tickets in Ticket Scanner. Scope is granted once, not per sub-tab.

### 4.2 Subtractive delegation — the core rule

- **FR-D1** — An assigner may grant only permissions they currently hold. Granting a permission absent from the assigner's own set shall be rejected.
- **FR-D2** — An assigner may grant only scope that is a **subset** of their own `event_ids`. The UI listing only the assigner's own events is presentation; the server shall re-verify (P11).
- **FR-D3** — `access.assign` is itself a permission and shall not be grantable to a principal for whom it would produce a hard SoD pair (§8), **including transitively** — a principal must not be able to route around maker-checker by granting the counterpart permission to a colleague.
- **FR-D4** — Grants shall record `granted_by_user_id`, `granted_by_org_id`, `granted_at`, and the scope snapshot at grant time.
- **FR-D5** — When an assigner's own scope shrinks, grants they issued from that scope shall be re-evaluated. Cascade behaviour: **D3**.

---

## 5. Permission Catalogue

Presented as a **resource × CRUD grid plus a More Permissions block**, matching the platform's existing permission editor. All permissions appear on **one screen**.

### 5.1 CRUD grid

`—` = not applicable, rendered as an empty cell, never as an unchecked box.

| Resource | Create | Read | Update | Delete\* |
|---|---|---|---|---|
| **Event** | `event.create` | `event.read` | `event.update` | `event.delete` |
| **Ticket Category** | `category.create` | `category.read` | `category.update` | `category.delete` |
| **Pricing** | `price.create` | `price.read` | `price.update` | `price.delete` |
| **Booking** | `booking.create` | `booking.read` | `booking.update` | `booking.delete` |
| **Payment** | — | `payment.read` | — | — |
| **Role** | `role.create` | `role.read` | `role.update` | `role.delete` |
| **User Access** | `access.create` | `access.read` | `access.update` | `access.delete` |

\* **Delete deactivates.** Records are never destroyed (U4, FMS decision 4). The column header may read Delete for consistency with the existing editor, but the action sets status Inactive and the footnote shall say so.

### 5.2 More Permissions

Everything that is not a CRUD verb. These are where the real risk sits, which is why they are named in full rather than abbreviated.

| Group | Permission | ID | Notes |
|---|---|---|---|
| **Event** | Publish Event | `event.publish` | Exposes inventory publicly — deliberately not Update |
| | Cancel Event | `event.cancel` | Distinct from Delete: triggers mass refund liability (**G3**) |
| | Publish Price | `price.publish` | Soft-separated from `price.update` (§8) |
| **Booking** | View Buyer Details | `booking.pii.read` | Buyer name/phone/email. Never implied by `booking.read` (P9) |
| | Export Bookings | `booking.export` | Removing data from the platform is a distinct risk from reading it |
| | Initiate Refund | `refund.initiate` | |
| | Approve Refund | `refund.approve` | Hard-separated from initiate (P4) |
| | Issue Complimentary Tickets | `comp.issue` | Quota-bounded; value-equivalent to a sale |
| **Ticket Scanner** | Scan Ticket | `scan.validate` | Routine gate operation |
| | Manual Scan Override | `scan.override` | **The entire gate fraud surface.** Never bundled with Scan Ticket |
| | Reverse Scan | `scan.reverse` | Un-scan / re-entry correction |
| **Payments** | Export Payments | `payment.export` | |
| **Audit** | View Audit Log | `audit.read` | |

### 5.3 Grid integrity rules

- **FR-C1** — **Update and Delete require Read on the same resource.** Checking either shall auto-check Read; unchecking Read shall clear both.
- **FR-C2** — **Every More Permission requires Read on its parent resource.** Approve Refund without Booking → Read is incoherent and shall be blocked.
- **FR-C3** — No export permission shall ever be implied by its corresponding Read.
- **FR-C4** — `booking.pii.read` shall never be implied by any booking, payment or audit permission (P9).
- **FR-C5** — Inapplicable cells (Payment → Create/Update/Delete) shall render **empty**, never as an unchecked checkbox. An unchecked box implies a grantable capability.
- **FR-C6** — The grid and More Permissions shall appear on **one screen**, not behind tabs or an accordion. Composing a role requires seeing the whole set at once — the SoD conflicts (§8) are cross-group and invisible if the groups are paged.

---

## 6. Roles

Structure matches FMS (Admin · Venue Manager · Facility Manager · **Custom Roles**, scoped at Cluster/Venue/Facility/Zone). Ticketing keeps the same shape with a shallower scope tree: seeded roles plus custom roles, scoped by event.

| Seeded role | Permissions |
|---|---|
| **Event Manager** | Event C/R/U · Category C/R/U · Pricing C/R/U · Booking R |
| **Event Owner** | Event Manager + Event D · Publish Event · Cancel Event · Publish Price · User Access C/R/U/D |
| **Venue Manager** | Event R · Scan Ticket · Manual Scan Override · Reverse Scan |
| **Gate Operator** | Event R · Scan Ticket **only** |
| **Support Agent** | Booking R/U · View Buyer Details · Initiate Refund |
| **Finance** | Payment R · Export Payments · Approve Refund · Booking R |
| **Auditor** | Event R · Booking R · Payment R · View Audit Log — no PII, no mutation, no export |

- **FR-T1** — **A user shall hold exactly one Ticketing role**, matching FMS decision 6. Variation across events is expressed through **scope**, not through a second role. *(Corrects V2's earlier FR-R3, which allowed per-event roles and broke the platform pattern.)*
- **FR-T2** — Permission composition happens in a **Custom Role**, not per user. An assigner needing a non-standard permission set creates a named custom role, which is then assignable and reviewable like any seeded one. This keeps P2 (permissions are the primitive) without producing per-user permission sprawl that nobody can audit.
- **FR-T3** — SoD (§8) is evaluated at **two points**: when a custom role is defined, and again when it is assigned — because scope and the assignee's existing grants are only known at assignment.
- **FR-T4** — Seeded roles shall not be editable. Custom roles shall be editable, and editing one **shall** propagate to its holders — unlike scope grants, which are snapshots (FR-D4). A role is a living definition; a grant is a record of a decision.
- **FR-T5** — Ticketing roles confer nothing in any other module (FMS decision 6). Note the deliberate name collision: **an FMS Venue Manager and a Ticketing Venue Manager are unrelated.** The UI shall make the module ownership of a role explicit wherever roles are listed.

---

## 7. PII Tiers

| Tier | Granted to | Sees |
|---|---|---|
| **T0** | `scan.validate` holders | Validity + reason, category, seat/zone entitlement. **No name, phone, email, payment data.** |
| **T1** | `booking.pii.view` | Buyer contact, order history, masked instrument (last-4 only). Reason captured per access. |
| **T2** | `payments.view` | Transaction refs, gateway IDs, amounts. Buyer identity only on a dispute path. |
| **T3** | Nobody | Full card data. Never stored, never rendered — no permission exists. |

- **FR-P1** — `booking.pii.view` accesses shall be individually logged with actor, target customer and reason code; volume anomalies shall be surfacable.
- **FR-P2** — PII-bearing exports shall carry a per-download watermark identifying the exporting principal, and be logged.

---

## 8. Separation of Duties

Because roles are no longer hardcoded (P2), these are the only structural protection left. **Hard** = the system refuses the grant, at assignment time, naming both permissions. **Soft** = permitted with a warning and elevated audit.

| Conflicting pair | Level | Risk |
|---|---|---|
| Initiate Refund + Approve Refund | **Hard** | Self-approved refund to own instrument. |
| Issue Complimentary Tickets + Manual Scan Override | **Hard** | Issue self a comp, admit self, no trace at either end. |
| User Access → Create + either half of a hard pair | **Hard** | Maker-checker routed around by granting the counterpart to a colleague (FR-D3). |
| Pricing → Update + Publish Price | Soft | Unreviewed price live to the public. |
| Ticket Category → Update + Issue Complimentary Tickets | Soft | Inflate capacity to conceal comp volume. |
| Scan Ticket + Manual Scan Override | Soft | Acceptable for Venue Manager; flag when granted broadly (**G4**). |
| View Buyer Details + Export Bookings | Soft | Bulk customer-contact extraction. |

**FR-SoD1** — Hard conflicts shall be rejected at grant time, not discovered at action time.
**FR-SoD2** — Evaluation shall include permissions the principal holds **from any grant across the project**, not just the grant being edited. Two clean grants can compose into a conflicting set.

---

## 9. Runtime Evaluation

Deny-fast, server-side, in this order. Every stage evaluated even when the permission check passes — a permission check alone is never sufficient (ATOM §10).

```
1.  Resolve principal & plane        → admin | public                    [else DENY]
2.  Resolve acting_org               → explicit, never inferred          [D4]
3.  Project isolation                → target.project ∈ scope            [ATOM §10]
4.  Module entitlement               → Ticketing granted to project AND acting_org
5.  FA isolation                     → target.fa ∈ scope (if FA-delegated)
6.  Event scope                      → target.event ∈ scope.event_ids
7.  Permission (RBAC)                → principal holds the permission
8.  Ownership                        → mutation ⇒ target.owning_org == acting_org
9.  Policy (PBAC)                    → sale window · refund window ·
                                        maker ≠ checker · quota remaining
10. Attribute (ABAC)                 → event.status · order.state · scan.state
11. Lifecycle lock                   → cancelled event / scanned ticket /
                                        settled transaction ⇒ immutable       [P6]
→ ALLOW + audit {actor, org, permission, target, decision, reason}
```

**FR-E1** — Denials shall render as disabled controls carrying a reason (`Not in your event scope`, `Refund window closed`, `Comp quota exhausted 40/40`), not as post-submission errors.

---

## 10. Flows

### Flow 1 — Assigning access (the delegation flow)
1. Assigner opens Access → Assign, picks a user in their own ecosystem.
2. Selects a **template** (§6) or composes permissions directly (P2).
3. Selects scope: the picker lists **only the assigner's own events** (FR-D2).
4. Server re-verifies permission subset (FR-D1) and scope subset (FR-D2).
5. SoD engine evaluates the grantee's **resulting total** permission set across all grants (FR-SoD2). Hard conflict → reject, naming both permissions.
6. Grant written with `granted_by`, timestamp and scope snapshot (FR-D4). Audit logged.

### Flow 2 — Scanning
1. Principal with `scan.validate` opens Events → Ticket Scanner. **There is no event pre-selected** — the sub-tab is a sibling, not a drill-down (FR-N1).
2. Scans QR. The system reads the event from the ticket and checks it against `scope.event_ids` (**FR-S4** below). The operator never picks the event by hand.
3. Returns T0 data only (§7).
4. Reject reasons per module doc §5: too early · already scanned · expired · cancelled · refunded. Plus one new to this model: **out of scope** — a valid ticket for an event this principal is not scoped to.
5. Unreadable QR → `scan.override` required. A Gate Operator does not hold it; a Venue Manager does. Reason code mandatory, always logged.
6. Every scan attempt — success, reject, or out-of-scope — is persisted. No scan action may be lost (module doc §5).

- **FR-S4** — The event shall be resolved **from the scanned ticket**, never from an operator-selected event context. A manual event selector at a venue running concurrent events invites the operator to admit against the wrong one; deriving it from the QR removes the error class entirely.
- **FR-S5** — An out-of-scope rejection shall state that the ticket is valid but outside the operator's assignment, not that it is invalid. Telling a gate that a legitimate ticket is "invalid" sends the holder to the wrong queue.

### Flow 3 — Refund (maker-checker, P4)
1. Customer requests a refund on their own order (public plane — a *request*, not a refund).
2. `refund.initiate` holder validates and raises it with a reason code.
3. PBAC: refund window open · ticket not scanned (**G2**) · event not settled.
4. `refund.approve` holder approves. **Server rejects if approver == initiator.**
5. Gateway refund issued; ticket → `Refunded`; QR invalidated immediately.
6. Audit records both principals.

### Flow 4 — Event cancelled
1. `event.cancel` holder cancels; confirmation names the affected ticket count and value.
2. All tickets → `Cancelled`; QRs invalidated.
3. Mass refund is **not** per-order maker-checker — it would stall (**G3**). Batch authority per **D2**.

---

## 11. Gaps Requiring Resolution

| # | Gap | Why it bites |
|---|---|---|
| **G1** | **"My Events" may be filtering on `created_by_user_id`.** | If so, when the creator leaves the org their events disappear from everyone's view — violating P5. The list must be backed by `owning_org_id` with "Created by me" as a *filter*, not as the list's identity. Cheap now, expensive later. |
| **G2** | **Refund approved on an already-scanned ticket.** | The person is inside the venue. Scanned tickets refund-ineligible outright, or refundable with a flag? |
| **G3** | **Event cancellation → mass refund.** | Per-order maker-checker cannot scale to a full house. Needs a single approved batch authority with a value ceiling. **D2.** |
| **G4** | **No zone/gate axis on scan scope (FR-S2).** | The system cannot tell *where* a scan happened, so it cannot enforce "this VIP ticket must be scanned at the VIP entrance." Fine for single-entry venues; breaks zone entry control at multi-zone ones. Needs a conscious yes/no, not discovery at a venue. |
| **G5** | **Payments may be shared with BMS.** | If so, SoD stops being Ticketing-internal: a principal could hold `refund.initiate` in Ticketing and `payments.export` in Payments, with neither module seeing the whole set. **D1.** |
| **G6** | **Delegated grants when the assigner's scope shrinks.** | I grant you Events A/B/C, then lose C myself. Do you keep C? **D3.** |
| **G7** | **Scope entries pointing at deleted or cancelled events.** | Dangling scope. Prune, or retain for audit and render as inactive? |
| **G8** | **Dual-context user** holding Ticketing access under two orgs in one project. | Ownership at creation is ambiguous — and here it determines refund liability. **D4.** |
| **G9** | **FMS zone disabled after tickets are sold against it.** | FMS decision 4 cascades a disable into Ticketing unavailability, but valid tickets already exist for that zone. Needs a re-seat or forced-refund path and an owner for it. |

---

## 12. Decisions Required

| # | Decision | Recommendation |
|---|---|---|
| **D1** | Does `payments.view` scope to Ticketing transactions only, or all transactions including BMS? | **Ticketing-scoped by default, with an explicit cross-module grant.** If Payments becomes shared, the SoD engine (§8) must evaluate across both modules jointly — otherwise each module validates a partial picture. |
| **D2** | Who may execute a mass refund on event cancellation? | **Industry-level only, with a Finance second principal and a hard value ceiling per batch.** Not delegable via `access.assign`. |
| **D3** | When an assigner's scope shrinks, do grants they issued cascade-revoke? | **Yes, cascade** — with notification to the grantee. The alternative leaves access alive that nobody currently holds the right to have granted. |
| **D4** | Dual-context user — which org owns what they create? | **Explicit "acting as" org context, never inferred.** Mandatory before any create action, because `owning_org_id` determines refund liability. |
| **D5** | At what scanner headcount does the ATOM-account-per-scanner model break? | **Revisit above ~50 short-lived scanner identities per event.** Below that, permission-on-a-user is correct and simpler. Above it, a credential-based plane returns. |
| **D6** | Is `scan.override` ever grantable to a Gate Operator? | **No.** It is the gate's only fraud control. Keep it with Venue Manager; if coverage is the concern, grant more Venue Managers rather than widening Gate Operator. |
| **D7** | Cross-org financial visibility (P7). | **Operational metrics project-wide, financial own-org only** unless explicitly granted. Confirm with the commercial side — peer Institutions in one project may be competitors. |
| **D8** | Can `owning_org_id` be transferred between orgs? | **Not in Phase 1.** Immutable ownership. Revisit if G6/G9 deadlocks prove common. |

---

## 13. Inherited UI & Interaction Contracts

Ticketing does not invent access-control UI. These are carried from FMS and AMS and shall be reproduced, not reinterpreted.

| # | Contract | Source |
|---|---|---|
| **U1** | A user holds exactly one module role; variation is expressed through scope. | FMS decision 6 |
| **U2** | Roles are seeded + **Custom Roles**; scope is a hierarchical picker (FMS: Cluster→Venue→Facility→Zone; Ticketing: Org→Event). | FMS decision 6 |
| **U3** | Module RBAC grants nothing in other modules; role listings state their owning module. | FMS decision 6 |
| **U4** | **Status-based enable/disable, never deletion.** Revoked grants and retired custom roles go Inactive and are retained for audit. | FMS decision 4 |
| **U5** | Every list and detail view carries **Created By** rendered `<User Name> · <Owning Org Name>`. Org name is mandatory, not optional. | AMS FR-A4 |
| **U6** | Detail views additionally show **Last Modified By** + timestamp. | AMS FR-A5 |
| **U7** | Records not owned by the viewer are visually read-only **at list level**, not only on action attempt. | AMS FR-V3 |
| **U8** | Blocked controls render disabled carrying a reason — `Owned by <Org> — view only` — never a post-submission error. | AMS FR-E3 |
| **U9** | Lists filter by **Owning Org** and **Created By**, and sort by Created By. | AMS FR-V2 |
| **U10** | Default list filter is **own org**, with a one-click switch to all. Monitoring is deliberate; daily work is not. | AMS D10 |
| **U11** | Superadmin scope is **auto-provisioned**, with no manual assignment step; such grants render as system-granted and are not hand-revocable. | AMS FR-P1/P2 |
| **U12** | A destructive action on another org's record requires explicit confirmation **naming the owning org**. | AMS FR-E4 |
| **U13** | Audit log records actor, org, timestamp and changed fields. | AMS FR-V5 |

---

## 14. Cross-Module Boundaries

| Module | Contract |
|---|---|
| **ATOM** | Owns identity, workspace, project isolation, FA grants. Ticketing creates no ATOM identity (P8). Customer identity is Ticketing-owned and non-workspace. |
| **FMS** | Owns zones/gates by reference only. FMS decision 6 holds: an FMS Venue Manager gains **nothing** in Ticketing — the names collide, the permissions do not. FMS status changes cascade (G9). |
| **TMS** | Supplies match/session schedules for per-match ticketing. Read-only; TMS roles grant nothing here. |
| **Payments** | Owns the transaction dashboard and export. Scope span is **D1**; joint SoD evaluation is **G5**. Gateway credentials are never exposed to any Ticketing permission. |
| **BMS** | Independent today; the likely second consumer of shared Payments. |

---

**Related:** [[module-ticketing]] (scope, entity hierarchy, edge-case list) · [[module-ams-access-scope-ownership]] (ownership model this inherits, and the P7 divergence) · [[module-fms]] (zone reference, module-specific RBAC rule)
