---
name: module-bms-rbac-prd-section
description: BMS PRD deliverable — Access Control (RBAC). Six-resource permission grid (V1.1 adds Policy Management CRUD and Refund Management R/U + Export), Cluster/Venue scope model, two locked default roles, Created By attribution, absence-based visibility, audit, edge cases and acceptance criteria.
metadata:
  type: project
---

# BMS — Access Control (RBAC)
**PRD Section — V1.1 (2026-10-13)** · V1 2026-08-21
*V1.1 change: adds resources 5 **Policy Management** and 6 **Refund Management**, the **Export Refunds** More Permission, and FR-RB-84 – FR-RB-90 (§4.6). Behaviour of both resources is specified in [[module-bms-policy-refund-prd-section]].*
*Book&Play V3 — Requirements, §2.0. Precedes §2.1 Slot Creation and §2.1 Slot Edit & Delete.*

---

## 1. Scope of This Section

This section specifies **who may do what, to which venues**, inside the Booking Management System.

It covers the permission model, the scope model, the two default roles, custom roles, the User Management section, Created By attribution, enforcement, and audit.

**Out of scope here:**
- **User identity lifecycle** — owned by ATOM. BMS grants module access to identities that already exist; it never creates one (C1).
- **Cluster / Venue / Facility / Zone definitions** — owned by VMS/FMS. BMS consumes the hierarchy and never edits it ([[bms-vms-data-ownership-boundary]], C2).
- **End customers.** The public who search, book and pay are **not principals in this model.** Nothing in this section governs the customer-facing app. Every "user" below is an operator inside the platform.
- **Payment, refund and settlement authority** — owned by Finance. BMS records the booking; it does not authorise the money movement (see **O1**). *V1.1: policy-driven refunds are now visible and, where held, decidable inside BMS via **Refund Management** (§4.1 resource 6). That is a decision on a computed amount, never an amount entry — the money-movement boundary above is unchanged.*

**Governing principle — P1: effective access = User Type ∩ Role ∩ Scope.** Three independent axes. The user type sets the outer boundary of what can ever be reached; the role sets which actions exist; the scope sets which venues those actions land on. None compensates for another — a role never reaches outside granted scope, and holding a venue in scope never grants an action the role lacks.

**Governing principle — P2: absence, not denial.** Anything a principal cannot act on is **not rendered at all** — no greyed row, no locked card, no empty table, no count that includes it. §10 specifies this per surface rather than as a slogan, because it is the requirement most likely to be lost in build.

---

## 2. Model Overview

Access resolves through four layers, evaluated in order. All four must pass.

| Layer | Question | Source | Selectable? |
|---|---|---|---|
| **1 — User type** | What class of principal is this? | ATOM registration: Master Admin / Industry / Institution / Individual | No — inherited |
| **2 — Module allotment** | Is BMS allotted to this principal's organisation in this project? | Project configuration | No — inherited |
| **3 — Role** | Which operations are granted? | Exactly one BMS role (§4, §6, §7) | Yes — assigned |
| **4 — Scope** | Which venues do those operations reach? | Cluster and/or Venue grants (§5) | Yes — assigned |

### 2.1 User Types

- **FR-RB-01** — The four user types shall resolve as follows:

| User type | BMS access | Scope | User administration |
|---|---|---|---|
| **Master Admin** | Implicit and total, across every project and module. **Not a BMS role** — never listed in the Roles screen, never assignable, editable, revocable or self-assignable from within BMS. | Every cluster and venue, every project | May administer any user in any organisation |
| **Industry** | Auto-provisioned **BMS Admin** when the project is created with BMS allotted | Every cluster and venue **in the project**, present and future, implicitly | May add any user registered in the project, including Institution users |
| **Institution** | Auto-provisioned **BMS Admin** **only if BMS is allotted to that Institution**. No allotment, no BMS. | Every cluster and venue **allotted to that Institution**, implicitly (see **O2**) | May add **only users registered under that Institution** |
| **Individual** | None by default | Only clusters/venues explicitly granted (§5) | Only if their role holds User Management, and then subtractively (§8) |

- **FR-RB-02** — Industry Admin and Institution Admin are **the same Admin role resolved at two different org scopes** — not two roles. The role definition in §6.2 is identical; only Layer 4 differs.
- **FR-RB-03** — Auto-provisioning shall require no manual creation step and shall not be reversible from within BMS. An Industry's or Institution's Admin is removed by withdrawing the module allotment, never by editing a role.
- **FR-RB-04** — An Individual holding a role but **no scope** is a valid, saveable state. It resolves to an empty module (FR-RB-24), never to an error.

---

## 3. Constraints

System rules that are **not** permissions. They cannot be granted, revoked, or overridden by any role — including Admin, Industry, or Master Admin.

| # | Constraint | Rationale |
|---|---|---|
| **C1** | **No user identity CRUD exists in BMS.** No role may create, edit or delete an identity — only grant, change and revoke that identity's BMS access. | Identity is owned by ATOM. |
| **C2** | **No Cluster / Venue / Facility / Zone CRUD exists in BMS.** No role may create or edit infrastructure from BMS. | Owned by VMS/FMS. BMS consumes the hierarchy read-only. |
| **C3** | **A user holds exactly one BMS role per project.** Variation is expressed through scope, never a second role. | Consistent with Ticketing and AMS RBAC. |
| **C4** | **Delete deactivates; it never destroys.** Slots, roles and user access go Inactive and are retained. | Platform-wide rule (FMS decision 4). Booking history is permanent, cancelled bookings included. |
| **C5** | **No operator ever creates, prices, re-dates or deletes a booking.** A booking is created by a customer transaction or by an upstream module (TMS/GMS). Customer Booking therefore carries **Read and Update only**, and Update means **approve / reject** — nothing else. | Booking immutability. The capability does not exist and shall not render in the permission editor in any state. |
| **C6** | **Scope is per project.** An organisation or user present in two projects holds two independent role-and-scope assignments. Nothing carries across. | Consistent with AMS C5. |
| **C7** | **The audit log is append-only.** No role may edit or delete an entry. No delete action exists anywhere in the interface. | It is the only record of who altered inventory that customers had already paid against. |
| **C8** | **Scope grants are additive only.** There is no negative grant, exclusion, or "all except" (FR-RB-22). | An exclusion list is unresolvable against a dynamically-growing cluster — it silently re-grants on every VMS change. |
| **C9** | **Scope stops at the Venue.** Facility, Zone, `slot_group` and `slot` are **never** scopeable objects. | Stated requirement. See FR-RB-19. |
| **C10** | **Lifecycle and impact locks outrank permissions.** A slot edit blocked by an unresolved subscriber commitment, or a `day_set` shrink against an active subscriber, is blocked for every role including Industry Admin. | [[bms-slot-edit-delete-impact-model]] — data-integrity rules, not access rules. Reported as locks, never as permission failures (FR-RB-75). |

---

## 4. Permission Model

### 4.1 Resources

Six resources. Each is one row in the grid.

| # | Resource | Operations | Definition |
|---|---|---|---|
| 1 | **Slot Management** | C R U D | The whole inventory surface: `slot_group`, child `slot` instances, the Facility × Zone setup-status matrix, `bms_default_template`, bulk creation, Preview/dry-run, and Disable. **Create** covers single and bulk creation; **Update** covers edit, extend, stack and disable; **Delete** deactivates (C4). |
| 2 | **Customer Booking** | R U | Bookings and subscriptions made against slots in scope, per-day and subscription alike. **Read** = view the booking, its customer, payment status and history. **Update** = **approve / reject only** (C5). |
| 3 | **User Management** | C R U D | BMS module membership, role assignment, scope assignment and role definition. **Never identity CRUD** (C1). |
| 4 | **Audit Logs** | R | The module's action and access log. No create, update or delete in any role (C7). |
| 5 | **Policy Management** | C R U D | Cancellation / rescheduling / admin-cancellation / refund-protection policies, scoped to a Cluster or Venue. **Create** = new policy. **Update** = edit (each save writes a new immutable version) and activate/deactivate. **Delete** **deactivates** (C4); versions and the snapshots bookings hold against them are retained. |
| 6 | **Refund Management** | R U (+ Export) | The refund ledger and its detail. **Read** = list, detail, calculation, attempts, timeline. **Update** = **Approve / Reject** a refund held for review, **Retry** or **Mark settled** a failed one — **never edit an amount**. **Create and Delete do not exist:** a refund arises only from a cancellation, slot change or reschedule, and is never destroyed. |

### 4.2 Permission Grid

| Resource | Create | Read | Update | Delete\* |
|---|:--:|:--:|:--:|:--:|
| Slot Management | ☐ | ☐ | ☐ | ☐ |
| Customer Booking | — | ☐ | ☐ | — |
| User Management | ☐ | ☐ | ☐ | ☐ |
| Audit Logs | — | ☐ | — | — |
| Policy Management | ☐ | ☐ | ☐ | ☐ |
| Refund Management | — | ☐ | ☐ | — |

\* **Delete deactivates** (C4). Records are set Inactive and retained; they are never destroyed.

### 4.3 More Permissions

| Group | Permission | Description |
|---|---|---|
| **Customer Booking** | **Verify Ticket** | Scans and validates a booking ticket at the gate, for venues in the principal's scope. |
| **Customer Booking** | **Resolve Booking Impact** † | Executes the refund / reschedule / skip / mixed decision on bookings and subscriptions disrupted by a slot edit, disable or delete. |
| **Audit Logs** | **Export Audit Logs** | Downloads audit data out of the platform. |
| **Refund Management** | **Export Refunds** | Downloads the refund ledger — the current filtered, in-scope result — out of the platform. Never implied by Refund Read (FR-RB-85). |

† **Not in the originally-specified list — proposed here.** [[bms-slot-edit-delete-impact-model]] requires a destructive slot change to resolve every impacted commitment to `final_status = resolved` before it can save. That resolution *mutates customer bookings and triggers refunds*. With no permission for it, either (a) Slot → Update silently carries the power to refund customers, or (b) the slot editor hits a hard block they can never clear. Neither is acceptable. See **O1** — confirm or strike.

### 4.4 Requirements — Grid Presentation

- **FR-RB-05** — The permission editor shall present **all six resources and all More Permissions on a single screen**, grid first, More Permissions beneath. Permissions shall not be split across tabs, wizards or collapsed sections.
- **FR-RB-06** — Cells for operations that exist for no role — **Customer Booking** Create and Delete, **Audit Logs** Create / Update / Delete, **Refund Management** Create and Delete — shall render as an **em-dash**, never as an unselected checkbox. An unselected checkbox implies a capability that could be granted; these cannot be (C5, C7).
- **FR-RB-07** — The Customer Booking row shall be **displayed with its dashes**, not omitted. Those dashes are the visible expression of booking immutability; removing the row would leave the rule undocumented in the product.
- **FR-RB-08** — Resources or operations introduced in a future release shall default to **ungranted** for every existing custom role, and **granted** for Admin (FR-RB-27).

### 4.5 Requirements — Dependency Rules

- **FR-RB-09** — **Create, Update and Delete shall each require Read** on the same resource. Selecting any auto-selects Read; clearing Read clears all three.
- **FR-RB-10** — **Verify Ticket shall require Customer Booking → Read.** A ticket cannot be validated without resolving the booking behind it.
- **FR-RB-11** — **Export Audit Logs shall require Audit Logs → Read**, and shall never be implied by it. Viewing activity and removing it from the platform are separately granted.
- **FR-RB-12** — **Slot Management → Update and Delete shall require Customer Booking → Read**, and — if **O1** is confirmed — **Resolve Booking Impact**. Nobody shall be given the power to withdraw inventory without the ability to see, and settle, what that withdrawal breaks.
- **FR-RB-13** — **Customer Booking → Read shall carry read-only visibility of the referenced slot as booking context** — zone, date, time block, price, capacity — **without** granting the Slot Management surface. A gate operator must be able to answer "which slot is this ticket for" without being able to open the inventory screens.
- **FR-RB-14** — Dependency rules shall be enforced **both** in the editor (auto-selection, disabled clearing) **and** server-side on submission. A permission set violating a dependency shall be rejected however it was constructed, direct API calls included.
- **FR-RB-15** — Where auto-selection adds a permission the user did not explicitly choose, the editor shall state which were added and why.
- **FR-RB-16** — A role shall not be saveable with an empty permission set.

### 4.6 Requirements — Policy Management and Refund Management *(V1.1)*

- **FR-RB-84** — **Refund Management → Read shall carry read-only booking context** — booking ID, status, cluster, venue, sport, slot date/time, original amount — **without** granting Customer Booking. Same pattern as FR-RB-13: an operator reviewing a refund must be able to see what was cancelled without being given the booking queue. It does **not** carry the customer's full contact details beyond the masked identity the refund screen shows.
- **FR-RB-85** — **Export Refunds shall require Refund Management → Read**, and shall never be implied by it (same principle as FR-RB-11). The export contains only the viewer's filtered, **in-scope** rows (FR-RB-25) and is audited as D2.
- **FR-RB-86** — **Policy Management → Create, Update and Delete shall each require Policy Management → Read**; **Refund Management → Update shall require Refund Management → Read** (FR-RB-09 extends to both resources). Enforced in the editor and server-side (FR-RB-14).
- **FR-RB-87** — **Policy scope is a Cluster or Venue and is bounded by the author's own scope.** A policy is in the viewer's scope iff its Cluster/Venue is. A **Cluster-wide** policy (Venue left blank) may be created, edited or deactivated only by a principal holding that **whole cluster through a cluster grant** — holding some of its venues allows Venue-specific policies only. Same defect as EC-19: a cluster-wide policy reaches venues the author does not hold.
- **FR-RB-88** — **A refund is in scope iff its booking's venue is.** Out-of-scope refunds do not render in the ledger, search, counts, filters, exports or notifications, and a direct request returns exactly what a non-existent ID returns (FR-RB-72).
- **FR-RB-89** — **Policy authority and refund authority are separate and neither implies the other.** Policy Management reshapes *future* refunds (policies are forward-only, snapshotted at booking confirmation); Refund Management → Update releases or declines a *held* refund. A holder of one gains no part of the other.
- **FR-RB-90** — **Refund Management → Update means Approve / Reject / Retry / Mark settled and nothing else.** No role may create a refund, delete one, or edit its amount (C5's principle extended — *authority over whether, never over how much*). Violations are reported as **rules, not permission failures** (FR-RB-75), logged as X3. Audit events for both resources are catalogued in [[module-bms-policy-refund-prd-section]] §10 (groups P, R, D2).

---

## 5. Scope Model

### 5.1 What Is Scopeable

- **FR-RB-17** — Scope shall be granted at exactly two levels of the VMS hierarchy: **Cluster** and **Venue**. Nothing else is selectable.

```
Cluster            ← scopeable
 └─ Venue          ← scopeable
     └─ Facility   ← NOT scopeable — inherited
         └─ Zone   ← NOT scopeable — inherited
             └─ slot_group / slot   ← NOT scopeable — inherited
```

- **FR-RB-18** — A **Cluster grant** shall resolve to **every venue currently in that cluster and every venue added to it afterwards**, with no re-assignment step. The grant is stored against the cluster, never expanded into a venue list at assignment time.
- **FR-RB-19** — A **Venue grant** shall be a standing grant over that venue's **entire booking inventory** — every facility, every zone, every `slot_group` and every child `slot` inside it — **irrespective of who created them and of when they were created.** Slots created in that venue years later by any other user are in scope automatically. There is no per-slot, per-zone, or per-facility assignment anywhere in the product (C9).
- **FR-RB-20** — **Scope is granted, never earned.** Creating a slot shall **not** add anything to the creator's scope. Because no principal can create a Cluster or a Venue from BMS (C2), a principal with Slot Management → Create and no scope has nowhere to create and shall see the FR-RB-24 empty state.

  > This is a deliberate departure from Ticketing RBAC (FR-RB-17 there) and AMS (FR-RB-18(b) there), where a self-created record stays with its creator forever. In BMS the venue is the unit of responsibility and the customer relationship travels with the venue, not with whoever happened to configure a slot. See **EC-06** for the consequence.

### 5.2 Resolution

- **FR-RB-21** — **Effective venue scope** shall be the **union** of (a) all venues in every granted cluster, resolved live, and (b) every individually granted venue. Overlap is idempotent — a venue granted both ways is granted once.
- **FR-RB-22** — There shall be **no exclusion mechanism** (C8). To give access to most of a cluster but not all of it, the assigner grants the venues individually. The scope picker shall state this where a cluster is selected, so the assigner is not left looking for a checkbox that does not exist.
- **FR-RB-23** — Scope shall be **re-resolved on every request**. A permission or scope set shall never be cached for the lifetime of a session, and no change shall require re-login.
- **FR-RB-24** — A principal whose effective scope is empty shall see an **explanatory empty state** — *"No venues assigned to you yet. Ask your administrator for access."* — never an error, never an access-denied screen, never a blank page.
- **FR-RB-25** — Scope shall govern **every BMS surface identically**: slot lists, the setup-status matrix, the calendar, booking queues, the scan result, dashboards, counts, revenue and occupancy figures, search, filters, reports, exports and the audit log. No surface shall present a wider set than another.
- **FR-RB-26** — Every aggregate — booking counts, revenue totals, utilisation and occupancy percentages — shall be computed over the **scoped set only**, and shall be labelled as such. A scoped total shall never be presented as venue-wide or project-wide truth.

---

## 6. Default Roles

Two roles, provisioned automatically when BMS is activated for an organisation in a project. Both are **in-built and non-manipulable**: names, permission sets and existence cannot be changed by anyone, including Master Admin.

### 6.1 Grid

| Resource | **Admin** | **Booking Manager** |
|---|---|---|
| Slot Management | C R U D | — |
| Customer Booking | R U | R U |
| User Management | C R U D | — |
| Audit Logs | R | — |
| Policy Management | C R U D | — |
| Refund Management | R U | — |
| Verify Ticket | ✅ | ✅ |
| Resolve Booking Impact † | ✅ | — |
| Export Audit Logs | ✅ | — |
| Export Refunds | ✅ | — |
| **Scope** | Implicit — whole org scope | **Granted** — clusters/venues assigned |

### 6.2 Admin

- **FR-RB-27** — Holds **all permissions** in §4, including any introduced in a future release, granted automatically. This never extends to capabilities that exist for no role (C1, C2, C5, C7).
- **FR-RB-28** — Admin **scope is implicit at the principal's org scope** (FR-RB-01) — project-wide for Industry, own-organisation for Institution. The scope control shall be disabled for this role and shall state why.
- **FR-RB-29** — An **Individual** may also be assigned the Admin role. In that case scope is **not** implicit: it is granted explicitly like any other Individual, and Admin means "every permission, within the venues you were given." Permissions and scope remain independent axes (P1).
- **FR-RB-30** — Admin shall not be editable, renamable, deactivatable or deletable by any user, including another Admin. No such control shall render, not even disabled.
- **FR-RB-31** — **At least one active Admin shall exist per organisation per project at all times.** The system shall block the role change or access deactivation of the last remaining Admin and state the reason. This applies per organisation, not per platform.

### 6.3 Booking Manager

- **FR-RB-32** — Holds exactly **Customer Booking → Read, Customer Booking → Update, and Verify Ticket**. Every other permission is ungranted.
- **FR-RB-33** — Holds **no Slot Management permission at all.** A Booking Manager cannot see the slot inventory surface, the setup-status matrix, or any create/edit control. They see slot detail only as booking context (FR-RB-13).
- **FR-RB-34** — Scope is **granted, not implicit**. A Booking Manager with no cluster or venue granted has an empty module (FR-RB-24) — the role is real, the scope is empty, and the interface must make that distinction legible or the configuration reads as broken.
- **FR-RB-35** — Shall not be editable or deletable. A variant permission set is achieved by creating a custom role (§7), never by modifying this one.

### 6.4 Summary

| | Admin | Booking Manager |
|---|---|---|
| Created | Automatically on module activation | Automatically on module activation |
| Editable / Deletable | No / No | No / No |
| Permissions | All | Customer Booking R+U · Verify Ticket |
| Scope | Implicit for Industry/Institution; granted for Individual | Always granted |
| Sees slot inventory | Yes | No — booking context only |
| Without scope | Industry/Institution: full org. Individual: empty module | Empty module |

---

## 7. Custom Roles

- **FR-RB-36** — A principal holding **User Management → Create** may define additional roles by composing permissions from §4.
- **FR-RB-37** — A custom role shall carry a name, an optional description, a permission set and a **BMS module label**. A BMS role confers no permission in any other module; a same-named role elsewhere is unrelated.
- **FR-RB-38** — Role names shall be unique within the owning organisation and shall not duplicate a default role name.
- **FR-RB-39** — **Subtractive delegation.** A principal may grant only permissions they themselves hold. Permissions outside the creator's own set shall be unavailable in the editor **and** rejected server-side on submission. UI filtering shall never be the control.
- **FR-RB-40** — Subtractive delegation shall be evaluated **at the moment of the write**. A role already created shall not retroactively shrink if its creator's own permissions are later reduced; the creator instead loses the ability to edit that role, and the editor shall say so rather than silently omitting cells (**EC-13**).
- **FR-RB-41** — **Custom roles are owned by the creating organisation** and visible only within it. An Institution's roles shall not appear to a peer Institution. Roles created by the Industry shall be available project-wide.
- **FR-RB-42** — All §4.5 dependency rules shall apply identically during custom role creation and editing.
- **FR-RB-43** — Custom roles shall be **editable**, and edits shall apply immediately to every user holding the role. Individual holders shall not be exemptable from a role's definition.
- **FR-RB-44** — Editing a role in use shall display the count of affected users, and list the permissions being added and removed, before confirmation.
- **FR-RB-45** — Custom roles shall be **deactivated, never deleted** (C4). A role held by one or more users shall not be deactivatable until those users are reassigned; the system shall state how many users block the action and offer to list them.
- **FR-RB-46** — Deactivating a role shall never implicitly downgrade its holders to a default role. Reassignment is explicit.

---

## 8. User Management Section

Accessible to principals holding User Management → Read. Four sub-tabs.

```
User Management
 ├─ Users
 ├─ Roles
 ├─ Permission Matrix   (view only)
 └─ Audit Logs          (view only)
```

- **FR-RB-47** — A sub-tab for which the principal holds no Read shall **not render** (P2). Audit Logs → Read shall be independent of User Management → Read: a principal may administer users without seeing the audit trail, and vice versa.

### 8.1 Users

- **FR-RB-48** — The Users list shall show: User Name, Email, Role, Scope, Status (Active / Inactive) and **Created By** (§9).
- **FR-RB-49** — Scope shall render as a count with the names on hover or expansion — *"2 clusters · 5 venues"*. A row whose role carries implicit scope shall render **"All venues in <organisation>"** rather than a count (FR-RB-28).
- **FR-RB-50** — **Add User** shall consist of three inputs:

| Input | Behaviour |
|---|---|
| **User** | Search and select an **existing** platform identity. BMS never creates identities (C1). The picker enumerates only identities the assigner is entitled to add — for an Institution assigner, **only users registered under that Institution**; for an Industry assigner, any user registered in the project. |
| **Role** | Single-select of active roles — the two defaults plus custom roles. **One role only** (C3). |
| **Scope** | A **searchable two-level tree of Clusters and their Venues**. Selecting a cluster selects it as a cluster grant (FR-RB-18), not as a snapshot of its venues. Individual venues may be selected under any cluster. |

- **FR-RB-51** — The scope tree shall enumerate only clusters and venues within the **assigner's own effective scope**, and the server shall re-verify the subset on submission (FR-RB-52). A cluster the assigner holds only partially shall render with its in-scope venues selectable and the cluster node itself **not** selectable — granting the whole cluster would grant venues the assigner does not hold.
- **FR-RB-52** — **An assigner may grant only roles whose permission set is a subset of their own, and only scope within their own effective scope.** Both shall be re-verified server-side on submission.
- **FR-RB-53** — Where the selected role carries implicit scope (FR-RB-28), the scope control shall be disabled and shall state that the role reaches the whole organisation.
- **FR-RB-54** — Saving with **no scope selected shall be permitted**, producing the FR-RB-24 empty-module state. It shall not be blocked as a validation error.
- **FR-RB-55** — Editing a user shall allow **role and scope to be changed independently**. Changing a role shall state that the existing role is being **replaced**, showing previous → new (C3). Removing all scope shall not remove the role; removing the role shall not remove the identity.
- **FR-RB-56** — BMS access shall be **deactivated, never deleted** (C4). Deactivated users shall remain listed with Inactive status and a Reactivate action, preserving their attribution on every entity they created and every booking they approved.

### 8.2 Roles

- **FR-RB-57** — The Roles list shall show: Role Name, Type (System / Custom), permission summary, Users Assigned (count), Status and **Created By**.
- **FR-RB-58** — **System roles** (Admin, Booking Manager) shall be marked as such and rendered locked — no edit, rename, deactivate or delete action shall be offered, **not even disabled**.
- **FR-RB-59** — **Create Role** shall be a role name plus a permission selection made through the §4 editor on a single screen.

### 8.3 Permission Matrix — view only

- **FR-RB-60** — The matrix shall render **permissions as rows, grouped by resource, and roles as columns**, each cell indicating granted (✅) or not granted (—). It shall include system and custom roles, with inactive roles marked.
- **FR-RB-61** — It shall be **read only**, with no editable cell, and shall state that permissions are changed under Roles.
- **FR-RB-62** — Rows for capabilities that exist for no role — Customer Booking Create / Delete, Audit Logs Create / Update / Delete — shall be **omitted entirely** rather than shown as a row of dashes. (The permission *editor* keeps them as dashes per FR-RB-06; the comparison matrix does not, because there is nothing to compare.)
- **FR-RB-63** — Resource groups shall be collapsible, and the permission-name column shall stay fixed when scrolling horizontally across roles.

---

## 9. Created By Attribution

- **FR-RB-64** — **Every entity in BMS shall display Created By alongside it** — `slot_group`, child `slot`, `bms_default_template`, booking, subscription, user access record, and role — in list views, detail views and exports alike.
- **FR-RB-65** — Created By shall render:

| Condition | Renders |
|---|---|
| Viewer **is** the creator | **Self** |
| Viewer is not the creator | The creator's **email address** |
| Created by an upstream module (TMS, GMS, subscription auto-renewal, scheduled job) | **System · \<module\>** — never a person's email |
| Creator's BMS access has since been deactivated | The creator's email, unchanged, optionally marked *(inactive)* |
| Creator's identity has been removed at ATOM level | The last-known email, retained as a stored string on the entity |

- **FR-RB-66** — Created By shall be **captured as an immutable stored attribution on the entity at write time**, not resolved by live lookup against the user table. Attribution shall survive role change, scope change, deactivation and identity removal.
- **FR-RB-67** — Created By shall never be editable by any role, and shall never be reassigned when a slot is edited by someone else. An entity shall additionally carry **Last Updated By** and **Updated At**, following the same rules — a slot created by A and edited by B must show both, or the audit trail is misleading at the point of reading.
- **FR-RB-68** — Created By shall never expose an **end customer's** email. A booking's creator is the customer; the Created By field on a booking shall render the origin — *Customer booking* or *System · TMS* — and the customer's identity shall appear only in the booking's own customer fields, governed by Customer Booking → Read.
- **FR-RB-69** — Created By shall not be a scope leak. Where an entity is in scope, its creator's email is shown even if that creator belongs to another organisation the viewer cannot otherwise see. Where the entity is **out of scope, neither it nor its creator renders at all** (P2). See **O3**.

---

## 10. Visibility and Enforcement

> **This section is the explicit statement of P2.** In BMS, "not permitted" and "does not exist" are indistinguishable in the interface.

- **FR-RB-70** — All permission and scope checks shall be enforced **server-side on every request, reads included**. Hiding or disabling a control is presentation only and shall never be the enforcement mechanism.
- **FR-RB-71** — **An entity outside the principal's scope shall not render anywhere.** "Anywhere" is exhaustive and shall be verified per surface:

| Surface | Required behaviour for out-of-scope entities |
|---|---|
| Left navigation / module menu | An area with no Read permission does not appear as a menu item |
| Cluster & venue tree | Out-of-scope clusters and venues are absent — not greyed, not collapsed, not shown with a lock |
| Slot lists & calendar | Absent |
| Setup-status matrix | Only in-scope venues' Facility × Zone combinations appear |
| Booking queues | Absent |
| Filter and dropdown values | Out-of-scope venue, cluster, facility and zone **names never appear as filter options or autocomplete suggestions** |
| Search | Never returns an out-of-scope entity, at any relevance, for any query, including an exact-name or exact-ID query |
| Counts, badges, dashboard tiles | Computed over the scoped set only (FR-RB-26) |
| Reports and exports | Contain only scoped rows; no totals row includes out-of-scope data |
| Audit log | Only entries relating to in-scope venues |
| Notifications | No notification is emitted to a principal about an out-of-scope entity |

- **FR-RB-72** — A **direct request by URL or identifier** for an out-of-scope entity shall return **exactly what a non-existent entity returns** — same status code, same body, same message, no measurable timing difference. Existence shall not be inferable by any means.
- **FR-RB-73** — **A screen or navigation item for which the principal holds no Read shall not render.** An inaccessible area shall be **absent**, never shown empty and never shown disabled. An *accessible* area with no records in scope shall instead show the FR-RB-24 empty state — the two cases must not be confused, because one is a configuration to fix and the other is a normal state.
- **FR-RB-74** — An action blocked by **permission** on an entity the principal *can* see shall render as a **disabled control carrying its reason** — *"You do not have permission to edit slots"* — not as an error after submission, and not as a silently missing button on an otherwise-visible record.
- **FR-RB-75** — Constraint violations (C1, C2, C5, C10) shall be reported as **rules, not as permission failures**. A slot edit blocked by an unresolved subscriber commitment shall say so; it shall never say the user lacks permission. The distinction determines whether the user escalates or gives up.
- **FR-RB-76** — Permission and scope changes shall apply on the principal's **next request**, with no re-login. A screen open at the moment of change shall re-resolve on its next call and refresh to the current permission state rather than acting on the stale one.

---

## 11. Audit

- **FR-RB-77** — Every entry shall record: **Timestamp · Actor (name, email, organisation) · Action · Target entity and identifier · Venue · Result (Success / Denied) · Detail** (changed values before and after, or the reason for denial).
- **FR-RB-78** — The log shall be **append-only and immutable** (C7). No edit or delete action shall exist for any role.
- **FR-RB-79** — The log shall be filterable by actor, action type, date range, venue and entity, and sortable by timestamp. **Filter values shall respect §5 scope** — the actor filter shall not enumerate users who only ever acted on out-of-scope venues.
- **FR-RB-80** — The following events shall be captured:

| Group | # | Event | Detail captured |
|---|---|---|---|
| **Access administration** | A1 | User granted BMS access | Target user, role, clusters and venues granted |
| | A2 | User role changed | Target user, previous role, new role |
| | A3 | User scope changed | Clusters/venues added, clusters/venues removed |
| | A4 | Access deactivated / reactivated | Target user, role held at the time |
| | A5 | Role created | Role name, full permission set |
| | A6 | Role permissions edited | Permissions added, permissions removed, users affected |
| | A7 | Role deactivated / reactivated | Role name, users affected |
| | A8 | Acting-as organisation selected | User, organisation chosen (**EC-16**) |
| **Scope drift** | S1 | Venue moved between clusters in VMS | Venue, source cluster, destination cluster, principals who gained access, principals who lost access |
| | S2 | Venue added to a granted cluster | Venue, cluster, principals who gained access |
| | S3 | Venue or cluster disabled in VMS | Entity, principals affected, slots orphaned |
| **Slot lifecycle** | L1 | Slot group created (single or bulk) | Venue, zones, slot count, template used, actor |
| | L2 | Slot group updated | Fields changed, before and after values |
| | L3 | Slot disabled / deleted | Entity, impacted commitment count |
| | L4 | Force-create used to override a conflict | Conflicting slot ID, justification |
| | L5 | Impact Handling resolved | Per-subscriber decision (refund / reschedule / skip / mixed), actor |
| **Bookings** | B1 | Booking approved | Booking, customer, slot, venue |
| | B2 | Booking rejected | Booking, reason |
| **Ticket verification** | V1 | Ticket admitted | Ticket ID, booking, slot, venue |
| | V2 | Ticket rejected | Ticket ID, rejection reason (invalid / already scanned / outside time window / booking cancelled) |
| | V3 | Scan refused — out of scope | Ticket ID, its venue, and the actor's scope at that moment |
| **Data export** | D1 | Audit log exported | Filters applied, row count, format |
| **Denied actions** | X1 | Action denied — permission | Permission required, target entity |
| | X2 | Action denied — scope | Target entity, actor's scope at that moment |
| | X3 | Action denied — constraint | Constraint invoked (C1, C2, C5, C10), target entity |

- **FR-RB-81** — **Every scan attempt shall be persisted**, admissions, rejections and out-of-scope refusals alike. No scan shall be lost. This is the module's only record of what happened at a gate.
- **FR-RB-82** — **Denied actions (X1–X3) shall be logged as deliberately as successful ones.** A pattern of denials is the primary signal of misconfigured scope, and is invisible if only successes are recorded.
- **FR-RB-83** — **Scope-drift events (S1–S3) shall be logged even though no user performed them in BMS.** Access that changes because infrastructure moved is the hardest kind of access change to explain after the fact, and there is no other record of it.

---

## 12. Use Cases

| # | Use case | Flow | Governing FRs |
|---|---|---|---|
| **UC-01** | **Project created with BMS allotted** | Industry is added to the project → BMS Admin auto-provisioned at project org scope → lands on BMS seeing every cluster and venue. No manual step, no scope assignment. | FR-RB-01, FR-RB-03, FR-RB-28 |
| **UC-02** | **BMS allotted to an Institution** | Industry Admin allots BMS → Institution Admin auto-provisioned, bounded to that Institution's venues → may now grant BMS roles within its own ecosystem only, to its own registered users. | FR-RB-01, FR-RB-50 |
| **UC-03** | **Individual made Booking Manager for one cluster** | Admin → Users → Add User → picks identity → Role: Booking Manager → Scope tree: selects Cluster "North Zone" → saves. User sees booking queues and the scanner for every venue in that cluster, including venues VMS adds to it next month. No slot screens render at all. | FR-RB-18, FR-RB-33, FR-RB-73 |
| **UC-04** | **Individual made Admin for two venues** | Admin assigns the Admin role plus two individually-granted venues. The user holds every BMS permission, but only inside those two venues. Everything else is absent from the interface. | FR-RB-29, FR-RB-71 |
| **UC-05** | **Custom "Slot Operator" role** | Admin → Roles → Create → Slot Management C R U (no D), Customer Booking R → dependency auto-adds Customer Booking → Read and, per O1, Resolve Booking Impact → saved, visible only inside that organisation. | FR-RB-36, FR-RB-12, FR-RB-41 |
| **UC-06** | **Gate operator scans a ticket** | Booking Manager opens the scanner → scans → system resolves the venue **from the ticket**, not from an operator selection → in scope and valid → admitted, logged as V1. | FR-RB-32, EC-08, V1 |
| **UC-07** | **Booking approved** | Booking Manager opens the queue for their venues → approves → status changes, customer notified, logged as B1 with actor email. No price, date or slot field is editable anywhere in the flow. | C5, FR-RB-32, B1 |
| **UC-08** | **Slot creator sees their own work attributed** | Admin creates slot groups across five zones. In their own list the Created By column reads **Self**; a colleague viewing the same rows sees the creator's email. | FR-RB-64, FR-RB-65 |
| **UC-09** | **Slot editor hits a subscriber commitment** | Slot Operator shrinks a `day_set` where an active subscriber still holds the removed day → **hard block**, stated as a commitment lock with the impacted subscriber count → they run Impact Handling to resolution → the edit saves, logged as L5 then L2. | C10, FR-RB-12, FR-RB-75 |
| **UC-10** | **BMS revoked from an Institution** | Industry Admin withdraws the allotment → the Institution's Admin and every role beneath it resolve to an **empty scope** → slots, bookings and history are retained and pass to Industry Admin authority → reinstating the allotment restores every role and scope without reassignment. | FR-RB-03, EC-15 |

---

## 13. Edge Cases

| # | Edge case | Required behaviour |
|---|---|---|
| **EC-01** | **A venue is added to a cluster a user already holds.** | Access is granted **immediately and silently** — that is the point of a cluster grant (FR-RB-18). Logged as S2, and the new venue's slots and bookings appear on the user's next request with no re-assignment. |
| **EC-02** | **A venue is moved from Cluster A to Cluster B in VMS.** | Scope follows the venue's **current** cluster. Holders of A lose it; holders of B gain it, both on the next request. Logged as S1 naming who gained and who lost. **In-flight work is not preserved:** a booking a user was about to approve simply disappears from their queue, and pending approvals never auto-reassign — the venue's Admins retain them. This is the single most surprising behaviour in the model and must be surfaced to the assigner when a move is detected. |
| **EC-03** | **A user holds Cluster A and, separately, Venue V which sits inside A.** | Idempotent (FR-RB-21). Removing the cluster grant leaves the individual venue grant intact; removing the venue grant leaves cluster-derived access intact. The scope editor shall show **why** each venue is in scope — *via cluster* or *direct* — or removals appear not to work. |
| **EC-04** | **A cluster is granted but contains zero venues.** | Valid. Resolves to an empty scope and the FR-RB-24 empty state, not an error. The grant activates by itself the moment a venue is added (EC-01). |
| **EC-05** | **A venue is disabled or deleted in VMS while it is in a user's scope.** | The venue is **retained in scope, marked Inactive**, and stays visible read-only. Its slots stop being bookable; existing bookings and subscriptions are untouched and must remain viewable and resolvable. Removing it from scope would strand paid customers with nobody who can see them. Logged as S3. |
| **EC-06** | **A user creates slots in Venue V, then loses V from scope.** | They lose access to those slots entirely — including ones they created (FR-RB-20). The slots remain in place, owned by the venue, fully accessible to anyone else holding V. Created By still reads their email for those viewers (FR-RB-66). |
| **EC-07** | **A bulk creation action targets zones across several venues, only some in scope.** | Out-of-scope venues **never appear in the picker at all** (FR-RB-71), so the case can only arise from a direct API call — which shall be **rejected in full, not partially executed**. A bulk job that silently drops a subset is worse than one that fails: the operator believes inventory exists where it does not. |
| **EC-08** | **A valid ticket is scanned at a venue outside the operator's scope.** | Returns a **distinct third result** — *"Valid ticket · not your venue"* — visually and textually separate from an invalid ticket, so the holder is redirected rather than turned away. The venue is resolved from the ticket and never selected by the operator. Logged as V3 with the actor's scope at that moment. |
| **EC-09** | **A user holds Verify Ticket but has no venue in scope.** | Scanner opens and every scan returns the EC-08 out-of-scope result. The permission is real, the scope is empty. The scanner screen shall lead with the FR-RB-24 empty state rather than letting the operator discover it one failed scan at a time. |
| **EC-10** | **A Booking Manager needs to see the slot behind a disputed booking.** | Permitted via FR-RB-13 — slot detail renders as booking context. The Slot Management surface, the setup matrix and all create/edit controls remain absent (FR-RB-33). |
| **EC-11** | **A booking was created by an upstream module (TMS reserving a venue for a match).** | It appears in the queue with Created By = **System · TMS**. Whether a BMS role may reject it is **O4** — the current position is that system-originated bookings are read-only in BMS and are withdrawn from the originating module, since rejecting one here would leave TMS holding a fixture with no venue. |
| **EC-12** | **The last active Admin in an organisation is deactivated or role-changed.** | **Blocked**, reason stated (FR-RB-31). Per organisation per project, not per platform — an Institution losing its last Admin is blocked even though the Industry Admin could technically cover it. |
| **EC-13** | **A role's creator later has their own permissions reduced below what the role grants.** | The role is **unchanged** (FR-RB-40). The creator can no longer edit it, and the editor states why rather than silently omitting cells. Holders of the role keep everything it grants. |
| **EC-14** | **Two Admins edit the same custom role concurrently.** | Last write wins, but the second writer is shown the intervening change and must confirm. Silent overwrite of a permission set is unacceptable given that FR-RB-43 applies it to every holder immediately. |
| **EC-15** | **A user holds a valid role but their organisation's BMS allotment is withdrawn.** | The role persists on the record and resolves to an **empty scope**. The user sees the FR-RB-24 empty state, never an access-denied error. Reinstating the allotment restores role and scope with no reassignment. |
| **EC-16** | **A user is registered under two Institutions in the same project.** | They shall select an explicit **acting-as** organisation on entering BMS. Scope, role and Created By attribution all resolve from that selection and are never inferred. Switching re-resolves on the next request. Logged as A8. |
| **EC-17** | **An Institution Admin filters bookings by a venue shared with a peer Institution.** | The venue is selectable if it is in their scope, but results, counts, revenue and occupancy contain **only their own organisation's bookings**, and are labelled as a scoped figure — never presented as venue-wide truth (FR-RB-26). |
| **EC-18** | **A principal's scope is revoked while they have a slot Preview open with unsaved changes.** | Save is **rejected server-side** (FR-RB-70) with a scope message, and the screen re-resolves (FR-RB-76). Preview count matching Save count is a creation-flow guarantee that does not survive a scope change, and the failure must be explicit rather than a partial write. |
| **EC-19** | **An assigner holds only part of a cluster and tries to grant the whole cluster.** | The cluster node is **not selectable** (FR-RB-51); its in-scope venues are. Granting the cluster would silently hand over venues the assigner does not hold, and would keep doing so as VMS adds venues to it. |
| **EC-20** | **An Admin wants to grant a whole cluster except one venue.** | **Not supported** (C8). The scope picker states this and the assigner grants the venues individually. The exclusion is not merely absent from the UI — it does not exist in the model, because an exclusion silently lapses every time a venue is added to the cluster. |
| **EC-21** | **A creator's identity is deleted at ATOM level.** | Created By continues to render the stored email string (FR-RB-66). Attribution is never blanked, never replaced with "Unknown", and never reassigned to the deleting actor. |
| **EC-22** | **A user searches for a venue by its exact name or pastes its ID into the URL, and it is out of scope.** | Search returns nothing; the direct request returns exactly what a non-existent ID returns, in status, body and timing (FR-RB-72). The user cannot distinguish "not permitted" from "does not exist" — which is the intent. |
| **EC-23** | **A custom role is created with Slot Management → Delete but no Customer Booking → Read.** | **Rejected** by FR-RB-12, in the editor and again server-side. Auto-selection adds the dependency rather than allowing the invalid set. |
| **EC-24** | **A user's role is changed from Admin to Booking Manager while they are on a slot edit screen.** | The next request re-resolves; the slot surface disappears rather than greying out, and any in-flight save is rejected server-side (FR-RB-70, FR-RB-76). |
| **EC-25** | **A slot group spans a date range during which the venue leaves the user's scope.** | Scope is evaluated **at request time against the venue**, never against the slot's dates. There is no partial visibility of a slot group; the whole group is in scope or absent. |

---

## 14. Acceptance Criteria

### 14.1 Permission grid

| # | Given | When | Then |
|---|---|---|---|
| **AC-01** | The permission editor is open | It renders | All six resources and all More Permissions appear on one screen; Customer Booking Create/Delete, Audit Logs Create/Update/Delete and Refund Management Create/Delete render as em-dashes, not checkboxes |
| **AC-02** | A role with no permissions | Slot Management → Update is selected | Read is auto-selected and flagged as added, along with Customer Booking → Read per FR-RB-12; clearing Read clears all dependents |
| **AC-03** | A payload granting Verify Ticket without Customer Booking → Read | Submitted directly to the API, bypassing the editor | Rejected with a dependency error; no role is persisted |
| **AC-04** | An Admin role | A new resource ships in a later release | Admin holds it automatically; existing custom roles do not |

### 14.2 Scope

| # | Given | When | Then |
|---|---|---|---|
| **AC-05** | A user granted Cluster C containing venues V1 and V2 | Venue V3 is added to C in VMS | V3, its zones, its slots and its bookings appear on the user's next request with no re-assignment, and an S2 entry is written |
| **AC-06** | A user granted Venue V | A slot group is created in V by a different user | It is fully in the first user's scope immediately, with Created By showing the other user's email |
| **AC-07** | A user granted Venue V only | Venue W is requested by name in search, by ID in the URL, and as a filter value | It appears in none of the three; the direct request matches a non-existent ID in status, body and response time |
| **AC-08** | A user with Slot Management → Create and no scope | BMS is opened | The empty state renders, not an error; no venue is creatable and no venue picker offers anything |
| **AC-09** | A user granted Cluster A and Venue V where V ∈ A | The cluster grant is removed | V remains in scope via the direct grant, and the scope editor shows it as *direct* rather than *via cluster* |
| **AC-10** | An assigner holding 3 of the 8 venues in Cluster C | The Add User scope tree is opened | The C node is not selectable; exactly those 3 venues are |
| **AC-11** | A user registered under two Institutions | BMS is opened | An acting-as selection is required before any record renders, and the choice is written to the audit log |

### 14.3 Roles and delegation

| # | Given | When | Then |
|---|---|---|---|
| **AC-12** | The Admin and Booking Manager roles | Any user, including Master Admin, attempts edit, rename, deactivate or delete | No such action is offered anywhere in the interface — not even disabled — and a direct API attempt is rejected |
| **AC-13** | An organisation with exactly one active Admin | That user's role is changed or their access deactivated | Blocked, with the reason stated |
| **AC-14** | A principal holding Customer Booking R+U only | A role is created | Every Slot Management, User Management and Audit Logs cell is unavailable in the editor, and rejected if submitted directly |
| **AC-15** | A custom role held by 12 users | Its permissions are edited | The count of 12 and the added/removed permission lists are shown before confirmation, and the change applies to all 12 immediately |
| **AC-16** | A custom role held by at least one user | Deactivation is attempted | Blocked, stating how many users hold it, with an option to list them |
| **AC-17** | A custom role created by Institution A | Institution B opens its Roles list | A's role does not appear |

### 14.4 Created By

| # | Given | When | Then |
|---|---|---|---|
| **AC-18** | Slot group S created by user U | U opens the slot list | Created By reads **Self** |
| **AC-19** | The same slot group S | A different in-scope user opens the same list | Created By reads U's email address |
| **AC-20** | The same slot group S | U's BMS access is deactivated, then S is viewed | Created By still reads U's email; it is never blanked, replaced with "Unknown", or reassigned |
| **AC-21** | A booking placed by an end customer | Any operator opens the booking list | Created By reads *Customer booking* — never the customer's email address |
| **AC-22** | Slot group S created by A and later edited by B | Any in-scope user opens it | Both Created By (A) and Last Updated By (B) render, with the update timestamp |

### 14.5 Visibility and enforcement

| # | Given | When | Then |
|---|---|---|---|
| **AC-23** | A principal holding no Audit Logs → Read | BMS is opened | The Audit Logs sub-tab does not render at all — not greyed, not empty, not present-and-erroring |
| **AC-24** | A Booking Manager | BMS is opened | No slot list, no setup-status matrix, no Create Slot control and no Slot Management nav item renders anywhere; slot detail renders only inside a booking |
| **AC-25** | A user whose venue scope covers 2 of the project's 40 venues | Any dashboard tile, revenue total or occupancy figure is read | Every figure is computed over those 2 venues only and is labelled as a scoped figure |
| **AC-26** | A user with Slot Management → Read but not Update, viewing an in-scope slot | The slot detail is opened | The Edit control renders **disabled with its reason stated** — this entity is visible, so the action is explained rather than hidden |
| **AC-27** | A slot edit blocked by an active subscriber commitment, attempted by an Industry Admin | The save is attempted | Blocked with a **commitment lock** message naming the impacted subscriber count — never a permission message |
| **AC-28** | A principal whose role is changed while their session is active | Their next request is issued | The new permission set applies with no re-login, and any in-flight save under the old permissions is rejected server-side |
| **AC-29** | Any denied action | It occurs | An X1, X2 or X3 entry is written identifying the permission, scope or constraint that blocked it |
| **AC-30** | A ticket for an out-of-scope venue | It is scanned | A distinct *"valid · not your venue"* result renders, separate from an invalid-ticket result, and a V3 entry is written |

---

## 15. Open Points

| # | Item | Position taken |
|---|---|---|
| **O1** | **Resolve Booking Impact as a permission** (§4.3, FR-RB-12). Slot edit/disable/delete cannot save until every impacted subscriber commitment is resolved — and resolving means refunding, rescheduling or skipping a paying customer. The originally-specified permission list has no home for this. | **Recommend adding it as a More Permission under Customer Booking**, required by Slot Management → Update and Delete. The alternative — folding it into Slot → Update — hands refund authority to anyone who can edit inventory, silently. A third option is to bar it entirely below Admin, which makes every destructive slot edit an Admin task. **Confirm which.** Note this also needs a boundary agreed with Finance: BMS records the decision; who authorises the money movement is Finance's call. |
| **O2** | **Institution Admin scope.** Read as "everything within venues allotted to that Institution", following the AMS precedent that the Institution boundary is closed. | The literal reading of *"Institution can do the same"* could instead mean project-wide access identical to Industry, differing only in user administration. **This is the most consequential ambiguity in the section** — it decides whether one Institution can see a peer's bookings and revenue. **Confirm.** |
| **O3** | **Created By exposes an operator's email across organisations** (FR-RB-69). An Institution user sees the Industry user's email on a slot created in their venue. | Applied deliberately: the email is an internal operator identity and accountability requires it. If any organisation objects, the fallback is `Name · Organisation` with the email revealed only to User Management holders. **Confirm.** |
| **O4** | **System-originated bookings** (TMS/GMS reserving venues) appearing in the approval queue. Current position: read-only in BMS; withdrawn from the originating module (**EC-11**). | Rejecting one in BMS would leave TMS holding a fixture whose venue silently vanished. But a venue operator with a genuine clash currently has no lever at all. **Confirm** whether BMS may reject with a callback to the origin module, or must escalate out-of-band. |
| **O5** | **Booking Manager holds Customer Booking → Update** (approve/reject), taken from the role name and the stated "access for Customer bookings". | If Booking Manager is meant to be a **gate operator only** — see and scan, never approve — then Update belongs to Admin alone and this role drops to Read + Verify Ticket. The two readings produce materially different operations staffing. **Confirm.** |
| **O6** | **No Export permission on bookings or slots.** Export was specified for Audit Logs only. | Booking and revenue exports are near-certain operational requirements, and FR-RB-11's principle — viewing data and removing it from the platform are separately granted — will apply to them too. **Confirm** whether Export Bookings belongs in this release; if so it is a More Permission under Customer Booking, never implied by Read. |
| **O7** | **Cluster grants resolve dynamically** (FR-RB-18) — future venues included automatically. | The alternative, snapshotting the cluster's venues at assignment time, is more predictable but silently rots: an operations manager for a region stops covering new sites in that region and nobody notices until a booking goes unhandled. Dynamic is the right default; **confirm the surprise in EC-02 (venue moves between clusters) is acceptable**, since it revokes access without any BMS action. |
| **O9** *(V1.1)* | **Admin Cancellation vs C5.** The new policy form lets an authorised admin cancel a confirmed booking, but C5 says Customer Booking → Update is approve/reject only. | **Recommend a new More Permission *Cancel Booking* under Customer Booking** (requires Read), with C5 reworded to "no operator creates, prices, re-dates or deletes a booking; cancellation is a separate refund-bearing act." Folding it into Update would give approve-queue staff the power to cancel paid bookings. **Not added to the grid until confirmed.** See [[module-bms-policy-refund-prd-section]] O2. |
| **O10** *(V1.1)* | **Booking Manager holds no Refund permission**, so cannot answer a customer's "where is my refund." | Recommend Refund Management → Read, but FR-RB-35 locks the role. Otherwise a custom role. **Confirm.** See policy/refund O4. |
| **O8** | **Audit Logs are scoped to the principal's venue scope** (FR-RB-25). | Applied for consistency. The alternative — project-wide visibility for anyone holding Audit Logs → Read — would expose activity for venues the user cannot otherwise see. Note the consequence: **scope-drift events (S1–S3) are visible only to principals who still hold the venue**, so a user who *lost* access cannot see the entry explaining why. **Confirm** whether a user should be able to see the S1 entry that removed their own access. |

---

**Related:** [[bms-vms-data-ownership-boundary]] (what VMS owns; why scope stops at Venue) · [[bms-slot-edit-delete-impact-model]] (C10 commitment locks, Impact Handling, O1) · [[bms-slot-creation-requirements-decisions]] (creation surface governed by Slot Management → Create) · [[bms-subscription-flow-design]] (Booking Mode; why bookings and subscriptions share one resource) · [[module-bms]] (entity model, integrations) · [[module-ticketing-rbac-prd-section]] and [[module-ams-rbac-prd-section]] (grid pattern, subtractive delegation, one-role-per-user)
