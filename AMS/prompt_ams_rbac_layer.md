---
name: prompt-ams-rbac-layer
description: Paste-ready vibe-coding prompt to layer RBAC onto an already-built AMS app (Calendar, Training Program, Training Session, Roster, in-session attendance marking). Additive only — does not rebuild existing screens.
metadata:
  type: project
---

> **How to use:** paste everything below the line into the same project that already contains the Calendar / Training Program / Training Session / Roster / Mark Attendance flow. This is an **additive layer**, not a new build — the prompt is written to leave existing screens intact and wire permission checks into them. Derived from [[module-ams-rbac-prd-section]] and [[module-ams-access-scope-ownership]].
>
> **If the target is a production app rather than a prototype**, keep §2's principal switcher as a dev-only affordance and read §11 — every check specified here must be re-implemented server-side; the client version is presentation only.

---

# Add RBAC to the existing Athlete Management System

This project already has **Calendar scheduling, Training Programs, Training Sessions, Rosters, and attendance marking inside a session.** All of that works and must keep working.

Your job is to add an **access control layer on top of it**. Do not rebuild, restyle, or restructure any existing screen. You are adding one new section and wiring permission checks into what is already there.

Match the existing app's visual language exactly — same components, spacing, table styles, and colour tokens. The new screens must look like they shipped with the original.

---

## 1. The model in one paragraph

Access resolves in **three layers, all of which must pass**. First **org scope**: an Industry principal reaches every record in the project; an Institution principal reaches only its own organisation's records and can never see a peer Institution's data. Second **record scope**: an attribute of the role with two values — `All records in organisation`, or `Assigned only` (the records they are allotted to, plus records they created themselves). Third the **permission grid**: nine resources × CRUD. A principal must clear all three layers to act.

The single most important rule: **a role never reaches outside its scope, and a scope never grants an action the role lacks.** Permissions and scope are separate axes. Do not flatten them into one list.

---

## 2. Principal switcher (replaces any existing role switcher)

Put a **principal switcher** in the top navigation — a dropdown showing the current principal's name, role, and organisation. Switching re-resolves the entire app immediately, with no page reload.

If the app already has a simpler role switcher, **remove it and replace it with this one.**

Seed exactly these six principals. Each one exists to prove a different rule — do not merge or trim them.

| # | Principal | Organisation | Role | Record scope | Proves |
|---|---|---|---|---|---|
| 1 | **Deepa Nair** | KSSA *(Industry)* | Admin | All records | Sees all 6 sessions across both institutions |
| 2 | **Priya Menon** | Kanteerava Sports Academy *(Institution A)* | Admin | All records | Sees A's 5 sessions; B's session does not exist for her |
| 3 | **Ravi Kumar** | Kanteerava *(Institution A)* | Supervisor | Assigned only | Sees only S-1041 and S-1042; can mark, cannot create |
| 4 | **Meera Iyer** | Kanteerava *(Institution A)* | **Observer** *(custom role)* | Assigned only | Sees S-1041 only; can view attendance, cannot mark |
| 5 | **Arjun Sharma** | Kanteerava *(Institution A)* | Athlete | Assigned only | Sees only his own sessions and his own attendance metrics |
| 6 | **Suresh Rao** | Mysuru Athletics Centre *(Institution B)* | Admin | All records | Sees only S-1044; A's five sessions do not exist for him |

Show the current principal's org and role as a small badge beside the switcher, always visible. The user must never have to guess who they currently are.

---

## 3. Organisation and ownership seed

Add an owning organisation to every existing record.

- **Industry:** KSSA — Karnataka State Sports Authority
- **Institution A:** Kanteerava Sports Academy — owns sessions **S-1042, S-1041, S-1039, S-1045, S-1038** and all their programs and rosters
- **Institution B:** Mysuru Athletics Centre — owns session **S-1044** (U19 Athletics — Track) and its program and roster

Every Program, Session, Roster and attendance record carries: `owning_org_id`, `created_by_user_id`, `created_at`, `last_modified_by_user_id`, `last_modified_at`.

**Ownership is organisational, not personal.** A record belongs to the org, not the person who made it. Deactivating a user must never orphan or hide their records.

---

## 4. The permission grid

Nine resources. This grid is the whole permission vocabulary — nothing outside it is grantable.

| Resource | Operations |
|---|---|
| Calendar | C R U D |
| Training Program | C R U D |
| Training Session | C R U D |
| Athlete | **R only** |
| Support Staff | **R only** |
| Manage Roster | C R U D |
| Mark Attendance | C R U D |
| User Management | C R U D |
| Audit Logs | **R + Export** |

**Athlete, Support Staff and Audit Logs have permanently unavailable cells.** Render those cells as an **em-dash**, never as an unselected checkbox — an unticked box implies a capability that could be granted, and these cannot be. Athlete and Support Staff identities belong to a different system (ATOM); this app can view and assign them but never create, edit, or delete them. **Do not build any "Add Athlete" or "Add Coach" form anywhere.**

Keep both rows visible even though they are mostly dashes. The dashes are the point — they document the boundary.

### Dependency rules — enforce in the editor *and* on save

- Create, Update or Delete on a resource auto-selects **Read** on that resource. Clearing Read clears all three.
- **Training Session** (any op) requires **Training Program → Read**.
- **Mark Attendance** (any op) requires **Training Session → Read** *and* **Athlete → Read**.
- **Manage Roster** (any op) requires **Athlete → Read** *and* **Support Staff → Read**.
- **Audit Logs → Export** requires **Audit Logs → Read**, and is never implied by it.

When a dependency auto-adds a permission, show a small inline note naming what was added and why. Never add silently.

---

## 5. Default roles

Three built-in roles, plus one seeded custom role.

| Resource | Admin | Supervisor | Athlete | Observer *(custom)* |
|---|---|---|---|---|
| Calendar | C R U D | R | R | R |
| Training Program | C R U D | R | R | R |
| Training Session | C R U D | R | R | R |
| Athlete | R | R | — | R |
| Support Staff | R | R | — | R |
| Manage Roster | C R U D | — | — | — |
| Mark Attendance | C R U D | **C R U D** | — | **R only** |
| User Management | C R U D | — | — | — |
| Audit Logs | R + Export | — | — | — |
| **Record scope** | All records | Assigned only | Assigned only | Assigned only |

- **Admin, Supervisor and Athlete are built-in and locked.** No edit, rename, deactivate or delete action anywhere — not even greyed out. Mark them `System` in the roles list.
- **Observer is a custom role**, seeded to demonstrate that custom roles work: it is a Supervisor who can *see* attendance but not *mark* it. This is why Meera cannot mark.
- **Supervisor holds no Create on anything.** A supervisor cannot create a session, program, or roster — only be allotted to one.
- **Admin is one role at two scope levels.** Deepa (Industry) and Priya (Institution) hold the same role; their reach differs because their org differs. Do not create a separate "Industry Admin" role.
- At least one active Admin must exist per organisation. Block the last one being changed or deactivated, and say why.

---

## 6. New section — User Management

Add one nav item, **User Management**, visible only to principals holding `User Management → Read`. It has four sub-tabs. A sub-tab the principal cannot read must **not render at all**.

### 6.1 Users

Table: User Name · Sub-type · Role · Assigned entities · Status · Created By.

- Created By renders `<Name> · <Organisation>` for an **Industry** principal, and `<Name>` alone for an **Institution** principal — inside one institution the org is always the same, so showing it is noise.
- Assigned entities render as a count with names on expansion (`2 sessions`). Roles with `All records` scope render **All records** instead of a count.
- **Add User** = pick an existing identity + pick a role + (if the role is `Assigned only`) pick entities. There is **no create-identity path** — the picker only selects people who already exist.
- The identity picker lists **only users of the principal's own organisation.** Suresh must never see a Kanteerava user; Priya must never see a Mysuru one.
- Saving with zero entities assigned is **allowed**, not a validation error. It produces a legitimate empty state.
- Editing lets role and assignments change independently. Changing a role states it is being **replaced**, showing previous → new. One role per user, always.
- Users are **deactivated, never deleted** — they stay listed as Inactive with a Reactivate action, keeping their marking history intact.

**Subtractive delegation:** a principal may only assign roles whose permissions are a subset of their own, and only entities within their own scope. Roles carrying permissions the assigner lacks are not selectable — show them greyed with a reason, don't hide them.

### 6.2 Roles

List: Role Name · Type (`System` / `Created`) · Permission summary · Record scope · Users assigned · Status.

- **Create Role** opens the §4 grid on a **single screen** — no wizard, no tabs, no accordions — plus a role name and the `Record scope` selector (`All records in organisation` / `Assigned only`).
- A creator may only grant permissions they themselves hold. Cells outside their own set are disabled with a tooltip explaining why.
- Role names unique per organisation; cannot duplicate a system role name.
- A custom role is **visible only inside the organisation that created it.** Mysuru must never see Kanteerava's Observer role.
- Editing a role applies to **all its holders immediately**. Before confirming, show the affected user count and list which permissions are being added and removed.
- Roles are **deactivated, never deleted**, and cannot be deactivated while anyone holds them — state how many users block it and offer to list them. Never silently downgrade someone to a default role.
- A role cannot be saved with an empty permission set.

### 6.3 Permission Matrix — read only

Permissions as rows grouped by resource, roles as columns, ✅ or — in each cell. First column frozen on horizontal scroll, resource groups collapsible. **No cell is editable**; state on the screen that permissions are changed under Roles. Omit rows for capabilities that exist for no role rather than showing a row of dashes.

### 6.4 Audit Logs — read only, append-only

Columns: Timestamp · Actor (name + organisation) · Action · Target · Result (`Success` / `Denied`) · Detail.

No edit or delete action exists anywhere. Filterable by actor, action type, date range and entity — and the filter values themselves must respect scope.

Log these events: user granted access · role changed · scope changed · access deactivated/reactivated · role created · role edited · role deactivated · program created/updated/cancelled · session created/updated/deleted · session allotment changed · roster membership changed · attendance marked · attendance corrected · attendance reverted · **Industry Admin acted on an Institution's record** · **action denied (permission)** · **action denied (scope)** · **action denied (constraint)**.

**Log denials as deliberately as successes.** A run of denials is the main signal that someone's scope is misconfigured, and it is invisible if you only record what worked. Seed six or seven entries including at least two denials so the screen is populated on first load.

---

## 7. Wiring RBAC into the existing screens

This is the part that matters. Go through each existing surface and apply scope and permission.

| Existing surface | What changes |
|---|---|
| **Calendar** | Renders only sessions within org scope, then record scope. Ravi's calendar shows two sessions; Priya's shows five; Deepa's shows six; Suresh's shows one. Create-event affordances appear only with `Training Session → Create`. |
| **Training Program list / detail** | Same scope filter. Create / Edit / Delete controls disabled without the matching permission, each carrying its reason. |
| **Training Session list / detail** | Same scope filter. `Edit Session` requires `Training Session → Update`. Allotting supervisors and participants **is** an Update on the session — gate it there, not separately. |
| **Roster** | Requires `Manage Roster → Read` to view. Add/remove member is an Update. Athlete and Support Staff pickers are read-only lists — never an identity-creation path. |
| **Mark Attendance (inside session)** | The `Mark Attendance` CTA requires `Mark Attendance → Create` **and** the session in scope **and** session status `Ongoing` or `Completed`. Correcting an existing mark requires Update. All three checks are independent and their failure messages must differ (see §8). |
| **Attendance metrics** | **Not permission-gated — see §9.** |
| **Every filter, dropdown, count, search result and export** | Scoped identically to the list it belongs to. A peer institution's name, venue, roster or athlete must never appear as a selectable value or contribute to a count. |

**Nothing may leak through a side channel.** If Priya cannot see S-1044, then S-1044 must not appear in her session count, her calendar, her venue filter, her search results, her export, or her audit log. Filter at the data layer once, not per screen.

---

## 8. Four failure modes — keep them distinct

Getting these confused is the most common way an RBAC layer becomes unusable. Each needs a visibly different treatment.

| Situation | Treatment |
|---|---|
| **No Read permission on a resource** | The nav item and screen **do not render at all.** Not greyed, not empty, not an error. Absent. |
| **Has Read, lacks the write permission** | The control renders **disabled with its reason on hover** — *"You do not have permission to edit sessions."* Never hide it: the user must see the action exists and why they can't use it. |
| **Record outside org scope** | The record **does not exist** as far as this principal is concerned. No row, no count, no message. A direct URL to it behaves exactly like a URL to something that was never created — same message, same timing. Never say *"you don't have access to this institution's record"*, because that confirms it exists. |
| **Blocked by a system constraint, not a permission** | Show a **rule message, not a permission message.** A past-dated session says *"This session is locked because its date has passed"* — never *"you do not have permission."* An Admin hitting this must understand that no amount of access will help, so they stop hunting for someone to escalate to. |

The second and fourth are the ones most often merged. Keep them apart — one means *find someone with rights*, the other means *this is impossible for everyone*.

---

## 9. Attendance metrics are NOT permission-gated

Deliberate exception. Build it exactly this way.

The **Mark Attendance** permission governs the *act* of marking, correcting, and reverting — nothing else. Attendance **metrics** — Attendance %, Engagement %, Not Marked count, per-athlete history — render on the **athlete profile** and are governed by profile visibility instead.

- **Arjun (Athlete)** holds no Mark Attendance permission at all, yet must still see his own Attendance % and Engagement % on his profile. An athlete always sees their own numbers.
- **Meera (Observer)** can view marks but not change them: her attendance capsules render read-only, with no popover on click.

Keep the existing percentage maths untouched — `Attendance % = Present ÷ (Present + Missed)`, excused statuses excluded from that denominator, `Not Marked` excluded from both and always shown as a raw count beside the percentage.

---

## 10. Behaviours to get right

1. **Switching principal re-resolves everything live** — nav items appear and disappear, lists shrink and grow, controls enable and disable. No reload.
2. **Ravi sees two sessions, Priya five, Deepa six, Suresh one.** If those four numbers are wrong, scope is wrong.
3. **A supervisor de-allotted from a session keeps their past marks** — attribution is permanent — but loses the ability to correct them, because correction needs the session in scope. Those marks render read-only, not editable-then-rejected.
4. **A user with a valid role and zero assignments sees an empty state, not an error.** *"No sessions assigned to you."* The permission is real; the scope is empty. That distinction must be legible or the setup looks broken.
5. **An athlete never marked shows Attendance % as not calculable**, with the Not Marked count — never 0%. Unmarked is not absent.
6. **Deleting anything deactivates it.** Nothing is destroyed — not users, not roles, not records.
7. **Denied actions are written to the audit log** with which permission, scope, or constraint blocked them.
8. **Locked-by-date beats every permission**, including Deepa's Industry Admin.

---

## 11. If this is production, not a prototype

Everything above describes what the user *sees*. None of it is security on its own.

- Enforce every permission and scope check **server-side on every request, reads included.** Hiding or disabling a control is presentation only.
- Apply org scope **at query level**, never as a post-fetch filter. The result set must never contain a peer institution's row at any point.
- Re-verify subtractive delegation on the server for every role write and every assignment. A constrained editor is a convenience, not a control.
- Permission changes take effect on the **next request**. Never cache a permission set for the lifetime of a session.
- An out-of-scope entity requested by ID must be indistinguishable from a non-existent one in status code, body, **and response time**.

---

## 12. Do NOT build

- Any change to the existing Calendar, Program, Session, Roster or attendance-marking screens beyond adding permission checks to them
- Any path that creates, edits, or deletes an Athlete or Support Staff **identity** — this app only views and assigns them
- Multiple roles per user, role hierarchies, role inheritance, or permission groups — one flat role per user
- Cross-institution sharing, borrowing of coaches, or approval/request flows between institutions
- Real authentication, login, password, or session management — the principal switcher stands in for all of it
- Reports, dashboards, or analytics beyond the metrics already present
- Notifications or email

---

## 13. Verification checklist

The layer is correct when all of these hold:

- [ ] Priya cannot reach S-1044 by any route: list, calendar, search, filter value, count, export, or direct URL — and the URL behaves exactly like a non-existent record
- [ ] Suresh sees exactly one session and no Kanteerava user in any picker
- [ ] Deepa sees all six sessions and both organisations in her Created By column
- [ ] Ravi has no Create control on sessions, programs, or rosters
- [ ] Meera can open attendance but every capsule is read-only
- [ ] Arjun sees his own attendance percentage while holding no Mark Attendance permission
- [ ] User Management does not render at all for Ravi, Meera, or Arjun
- [ ] The Admin, Supervisor and Athlete roles offer no edit or delete action anywhere
- [ ] Creating a role with Mark Attendance auto-adds Training Session → Read and Athlete → Read, with a visible note
- [ ] Deactivating the Observer role is blocked while Meera holds it, stating the count
- [ ] Editing a past-dated session gives a lock message, not a permission message — even for Deepa
- [ ] Every denied action appears in the audit log with its reason
