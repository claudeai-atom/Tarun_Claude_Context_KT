---
name: module-ticketing-rbac-prd-section
description: Ticketing PRD functional requirements — RBAC permission model, default roles, effective scope, and the User Management section with Users / Roles / Permission Matrix / Audit Logs sub-tabs.
metadata:
  type: project
---

# Access Control (RBAC)
**Functional Requirements — Ticketing Module**

## 1. Scope of This Section

This section defines **permissions**, **scope**, and the **User Management** section through which both are administered.

Out of scope here: user identity creation and onboarding (owned by ATOM — Ticketing grants access to existing identities, it does not create them), venue and zone definitions (owned by FMS), and payment gateway configuration.

**Refund and booking-modification flows do not exist in this module in this release.** Event Bookings is therefore a read-only surface for every role, including Admin (FR-RB-03).

**Governing rule:** a user's effective access = **Role ∩ Scope**. The role determines *what actions* are available; the scope determines *which events* those actions apply to. Neither compensates for the other — a role never reaches outside a user's events, and having an event in scope never grants an action the role lacks.

---

## 2. Permission Model

### 2.1 Resources

| Resource | Covers |
|---|---|
| **Event** | The event record and everything configured within it, including ticket categories and pricing — these are attributes of an event, not separately permissioned resources. **Publishing and cancelling are covered by Update and Delete respectively.** |
| **Event Bookings** | Bookings received against events. View only. |
| **Payment Dashboard** | Transactions for events in scope. |
| **User Management** | The section defined in §5 — users, roles, permission matrix. |
| **Audit Logs** | The module's access and action log. View only. |

### 2.2 Permission Grid

| Resource | Create | Read | Update | Delete\* |
|---|:--:|:--:|:--:|:--:|
| Event | ☐ | ☐ | ☐ | ☐ |
| Event Bookings | — | ☐ | — | — |
| Payment Dashboard | — | ☐ | — | — |
| User Management | ☐ | ☐ | ☐ | ☐ |
| Audit Logs | — | ☐ | — | — |

\* **Delete deactivates.** Records are set to Inactive and retained; they are never destroyed. Follows the platform-wide rule already applied in FMS.

### 2.3 Additional Permissions

| Group | Permission | Description |
|---|---|---|
| **Event** | Scan Ticket | Validates a ticket QR at entry, for events in the user's scope |
| **Payment Dashboard** | Export Payments | Downloads transaction data out of the platform |

### 2.4 Requirements

- **FR-RB-01** — The permission editor shall present all permissions on **a single screen**: the grid followed by Additional Permissions. Permissions shall not be split across tabs or collapsed sections.
- **FR-RB-02** — Inapplicable cells shall render as an em-dash, **not** as an unselected checkbox. An unselected checkbox implies a capability that could be granted; these cannot.
- **FR-RB-03** — **Bookings shall be immutable.** No user, including Admin, shall create, edit, cancel, or delete a booking within Ticketing. This is a system rule, not a permission setting — the capability does not exist and shall not appear in the editor in any state.

  > *Forward dependency:* this holds because no refund or booking-modification flow exists in this release. When one is introduced, booking mutation becomes a permissioned capability and this requirement must be revisited. It is not a permanent property of the resource.

- **FR-RB-04** — **Update and Delete shall require Read** on the same resource. Selecting either shall automatically select Read; clearing Read shall clear both.
- **FR-RB-05** — Each Additional Permission shall require **Read on its parent resource**. Scan Ticket requires Event → Read; Export Payments requires Payment Dashboard → Read.
- **FR-RB-06** — Export Payments shall never be implied by Payment Dashboard → Read. Viewing data and removing it from the platform are separately granted.
- **FR-RB-07** — A user shall hold **exactly one role** in the Ticketing module. Variation in access is expressed through event scope, never a second role.

---

## 3. Default Roles

Two roles are provided by the system on module activation. Both are **in-built and non-manipulable**: their names, permission sets, and existence cannot be changed.

### 3.1 Admin

- **FR-RB-08** — Created automatically when the Ticketing module is activated for a project. No manual creation step.
- **FR-RB-09** — Holds **all permissions** in §2, including any introduced in a future release, which shall be granted to Admin automatically. This does not extend to booking manipulation, which exists for no role (FR-RB-03).
- **FR-RB-10** — Scope is **all events in the project**, implicitly. Admin shall not require or accept event assignment.
- **FR-RB-11** — Shall not be editable, renamable, deactivatable, or deletable by any user, including an Admin.
- **FR-RB-12** — At least one active user shall hold the Admin role at all times. The system shall block the role-change or deactivation of the last remaining Admin, stating the reason.

### 3.2 Event Manager

- **FR-RB-13** — Created automatically alongside Admin on module activation.
- **FR-RB-14** — Holds exactly two permissions: **Event → Read** and **Scan Ticket**. All others are ungranted.
- **FR-RB-15** — Limited to **events assigned to that user** (§4). Because the role holds no Event → Create, an Event Manager with no assigned events has nothing visible in the module.
- **FR-RB-16** — Shall not be editable or deletable. A variant permission set is achieved by creating a new role (§5.2), not by modifying this one.

### 3.3 Summary

| | Admin | Event Manager |
|---|---|---|
| Created | Automatically on module activation | Automatically on module activation |
| Editable / Deletable | No / No | No / No |
| Permissions | All | Event → Read · Scan Ticket |
| Scope | All events, implicit | Assigned events only |
| Requires event assignment | No | Yes — without it, nothing is visible |

---

## 4. Scope Model

- **FR-RB-17** — A user's **effective scope** shall be the union of (a) events **assigned** to them and (b) events **created by** them. A user retains access to events they created regardless of what is assigned.

- **FR-RB-18** — Effective scope shall resolve as follows:

  | Assigned events | Event → Create | Result |
  |---|---|---|
  | One or more | Any | Access to assigned events; may create further events, which join their scope |
  | None | Granted | Nothing visible initially; the user creates events, which become their scope |
  | None | Not granted | **Nothing visible or accessible in the module** |

- **FR-RB-19** — A user with no effective scope shall see an empty state explaining why — *"No events assigned to you"*, or a prompt to create one where creation is permitted. This shall not present as an error or access denial.

- **FR-RB-20** — Effective scope shall govern **every Ticketing screen uniformly**:

  | Screen | Shows |
  |---|---|
  | Events | Only events in effective scope |
  | Event Bookings | Only bookings belonging to those events |
  | Payment Dashboard | Only transactions belonging to those events |
  | Audit Logs | Only entries relating to those events |

- **FR-RB-21** — Ticket scanning shall resolve the event **from the scanned ticket** and reject when that event is outside the user's effective scope. The operator shall not select an event manually.
- **FR-RB-22** — A valid ticket for an out-of-scope event shall return a distinct result — *valid, outside your assignment* — visually and textually separate from an invalid ticket, so the holder is redirected rather than turned away.
- **FR-RB-23** — Scope changes shall take effect immediately on the user's next action. No re-login shall be required.
- **FR-RB-24** — When an event in a user's scope is cancelled or deactivated, it shall be **retained in scope and marked inactive**, not removed, and shall remain visible read-only.

---

## 5. User Management Section

Accessible to users holding User Management → Read. Four sub-tabs.

```
User Management
 ├─ Users
 ├─ Roles
 ├─ Permission Matrix   (view only)
 └─ Audit Logs          (view only)
```

- **FR-RB-25** — A sub-tab for which the user holds no Read permission shall not render. Audit Logs requires Audit Logs → Read independently of User Management → Read; a user may administer users without seeing the audit trail, and vice versa.

### 5.1 Users

Where access is granted: a user is given **one role** and a **set of events**.

- **FR-RB-26** — The Users list shall show: User Name, Email/Contact, Role, Assigned Events, Status (Active / Inactive), and Created By rendered `<User Name> · <Organisation>`.
- **FR-RB-27** — Assigned Events shall display as a count with the event names on hover or expansion (e.g. *3 events*). Admin rows shall display **All events** rather than a count.
- **FR-RB-28** — **Add User** shall consist of three inputs:

  | Input | Behaviour |
  |---|---|
  | User | Search and select an existing platform identity. Ticketing shall not create user identities (§1). |
  | Role | Single-select of active roles — system defaults and created roles. One role only (FR-RB-07). |
  | Scope | **Multi-select dropdown of events**, searchable, listing only events within the assigner's effective scope. |

- **FR-RB-29** — When the selected role is **Admin**, the scope control shall be disabled and shall state *"Admin has access to all events"* (FR-RB-10).
- **FR-RB-30** — **An assigner may assign only events within their own effective scope.** The dropdown shall list only those events and the server shall re-verify the subset on submission. UI filtering alone shall not be relied upon as the control.
- **FR-RB-31** — **An assigner may assign only roles whose permissions are a subset of their own.** Roles carrying permissions the assigner does not hold shall not be selectable.
- **FR-RB-32** — Saving with no events selected shall be permitted, producing the empty-scope behaviour of FR-RB-18/19. It shall not be blocked as a validation error.
- **FR-RB-33** — **Edit User** shall allow changing the role and the assigned events independently. Changing a role shall state that the existing role is being **replaced**, showing previous → new.
- **FR-RB-34** — Removing an event assignment shall not remove access to events the user created themselves (FR-RB-17), and the interface shall indicate which listed events are self-created and therefore not removable by assignment.
- **FR-RB-35** — Removing all assignments shall not remove the user's role. Role and scope are managed independently.
- **FR-RB-36** — User access shall be **deactivated, never deleted**. Deactivated users shall remain listed with Inactive status and a Reactivate action, preserving their audit history.

### 5.2 Roles

- **FR-RB-37** — The Roles list shall show: Role Name, Type (System / Created), Permission summary, Users Assigned (count), Status, and Created By.
- **FR-RB-38** — **System roles** (Admin, Event Manager) shall be marked as such and rendered locked — no edit, rename, deactivate, or delete action shall be offered, not even disabled.
- **FR-RB-39** — **Create Role** shall consist of a role name and a permission selection made through the §2 editor on a single screen.
- **FR-RB-40** — Role names shall be unique within the project and shall not duplicate a system role name.
- **FR-RB-41** — **A user shall not grant permissions they do not themselves hold.** Permissions outside the creator's own set shall be unavailable in the editor and rejected on submission.
- **FR-RB-42** — All grid integrity rules (FR-RB-02, FR-RB-04 to FR-RB-06) shall apply during role creation and editing.
- **FR-RB-43** — Created roles shall carry a **Ticketing** module label. Ticketing roles confer no permissions in any other module; a role of the same name in another module is unrelated.
- **FR-RB-44** — Created roles shall be **editable**, and edits shall apply to all users currently holding the role. Individual users shall not be exempted from a role's definition.
- **FR-RB-45** — Editing a role that is currently assigned shall display the number of affected users before the change is confirmed.
- **FR-RB-46** — Created roles shall be **deactivated, never deleted**. A role assigned to one or more users shall not be deactivatable until those users are reassigned; the system shall state how many users block the action.

### 5.3 Permission Matrix — view only

A single reference view comparing every role against every permission. It exists because roles cannot be compared from the Roles list or the role editor, both of which show one role at a time.

- **FR-RB-47** — The matrix shall render **permissions as rows, grouped by resource, and roles as columns**, with each cell indicating granted (✅) or not granted (—).
- **FR-RB-48** — It shall include all system and created roles, with inactive roles marked as such.
- **FR-RB-49** — The matrix shall be **read only**. No cell shall be editable, and the screen shall state that permissions are changed under Roles.
- **FR-RB-50** — Rows for capabilities that exist for no role — Event Bookings Create / Update / Delete (FR-RB-03) — shall be omitted entirely rather than shown as a row of dashes.
- **FR-RB-51** — Resource groups shall be collapsible, and the first column (permission name) shall remain fixed when scrolling horizontally across roles.

### 5.4 Audit Logs — view only

- **FR-RB-52** — Every entry shall record: **Timestamp · Actor (name and organisation) · Action · Target entity and identifier · Result (Success / Denied) · Detail** (changed values, or the reason for denial).
- **FR-RB-53** — The log shall be **append-only and immutable**. No user, including Admin, shall edit or delete an entry. No delete action shall exist.
- **FR-RB-54** — The log shall be filterable by actor, action type, date range, and event, and sortable by timestamp.
- **FR-RB-55** — The following events shall be captured:

  | Group | # | Event | Detail captured |
  |---|---|---|---|
  | **Access administration** | A1 | User granted access | Target user, role, assigned events |
  | | A2 | User role changed | Target user, previous role, new role |
  | | A3 | User scope changed | Target user, events added, events removed |
  | | A4 | User access deactivated | Target user, role held at time |
  | | A5 | User access reactivated | Target user, role restored |
  | | A6 | Role created | Role name, full permission set granted |
  | | A7 | Role permissions edited | Role name, permissions added, permissions removed, users affected |
  | | A8 | Role deactivated / reactivated | Role name, users affected |
  | **Event lifecycle** | E1 | Event created | Event name and identifier |
  | | E2 | Event updated | Fields changed, with before and after values |
  | | E3 | Event published | Event, publication timestamp |
  | | E4 | Event cancelled | Event, count of tickets invalidated |
  | | E5 | Event deactivated / reactivated | Event |
  | **Ticket scanning** | S1 | Ticket admitted | Ticket ID, event, category |
  | | S2 | Ticket rejected | Ticket ID, event, rejection reason (too early / already scanned / cancelled) |
  | | S3 | Scan refused — out of scope | Ticket ID, its event, and the actor's scope at that moment |
  | **Data export** | D1 | Payment data exported | Filters applied, row count, file format |
  | **Denied actions** | X1 | Action denied — permission | Permission required, target entity |
  | | X2 | Action denied — out of scope | Target event, actor's scope at that moment |

- **FR-RB-56** — **Every scan attempt shall be persisted**, including rejections and out-of-scope refusals. No scan action shall be lost. This is the module's only record of what happened at a gate.
- **FR-RB-57** — Denied actions (X1, X2) shall be logged as deliberately as successful ones. A pattern of denials is the primary signal of misconfigured scope or attempted misuse, and is invisible if only successes are recorded.

---

## 6. Enforcement

- **FR-RB-58** — All permission and scope checks shall be enforced **server-side on every request**. Hiding or disabling a control is presentation only and shall never be the enforcement mechanism.
- **FR-RB-59** — A screen or menu item for which the user holds no Read permission shall **not render**. An inaccessible area shall be absent, not shown empty. An accessible area with no records in scope shall show the empty state of FR-RB-19.
- **FR-RB-60** — An action blocked by permission or scope shall render as a **disabled control carrying its reason** (e.g. *Not in your assigned events*), not as an error after submission.

---

## 7. Open Points

| # | Item | Position taken |
|---|---|---|
| A1 | Payment Dashboard and Audit Logs are scoped to effective event scope (FR-RB-20). | Applied for consistency. The alternative — project-wide visibility for anyone holding the permission — would expose transactions and activity for events the user has no other access to. **Confirm.** |
| A2 | Event Manager holds Event → Read and Scan Ticket only. | Taken literally from the role definition. Consequence: **this role cannot view bookings**, so a gate operator has no way to check a booking when a spectator disputes entry. **Confirm whether Event Bookings → Read belongs in this role.** |
| A3 | Event Manager is non-editable, matching Admin. | Only Admin was specified as non-manipulable. Treating both as fixed keeps default roles predictable; variants are created as new roles. **Confirm.** |
| A4 | Audit Logs are view-only with no export. | Export was specified for Payments only. If audit extracts are needed for compliance, an Export Audit Logs permission must be added alongside Export Payments. **Confirm.** |
| A5 | Assigners may only grant roles that are a subset of their own permissions (FR-RB-31). | Prevents a user from granting access they do not themselves hold. Note the consequence: a non-Admin with User Management → Create cannot assign the Admin role. |
