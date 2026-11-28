---
name: module-tms-rbac-prd-section
description: TMS RBAC PRD section (draft v0.1, 2026-11-07) — official-function-driven access: Technical Officials score under their own login, Setup Officials own rules/scoring templates and venue assignment, Admin holds publish/finalize. 6 grid resources, 6 More Permissions, Competition + Event Discipline scope, 3 locked default roles.
metadata:
  type: project
---

# TMS — Access Control (RBAC)

*Draft v0.1 — 2026-11-07. Follows the house pattern set by [[module-bms-rbac-prd-section]], [[module-ticketing-rbac-prd-section]] and [[module-ams-rbac-prd-section]]. Lands the Scorer/Publisher split that [[module-tms-scoring]] §Decisions pre-shaped, and answers SL-1 in [[module-tms-stage-architecture]].*

## 1. Vision this section serves

TMS access exists so that **officials, not just admins, run the competition under their own credentials**:

1. **Technical Officials** sign in and **score** the matches they are assigned to. Their entry is attributable to them personally.
2. **Setup Officials** configure **rules and scoring templates** and **assign venue/facility/court** — the preparation work that today needs a full admin.
3. **Admins** retain the irreversible, tournament-defining actions: publish, finalize, amend.

Everything below follows from that split: *the person who prepares is not automatically the person who publishes; the person who scores is not the person who finalizes.*

## 2. Boundaries (what RBAC does NOT do)

| # | Boundary | Why |
|---|---|---|
| B1 | **Roster ≠ access.** An official listed in FMS/AMS and assigned to a match has no TMS login or role from that fact. Access is granted only through User Management. | TMS consumes officials as master data ([[module-tms]]); assignment is a scheduling fact, access is a security fact. |
| B2 | **No Axis A/B authoring anywhere.** No role, however privileged, gets an axis picker. Nature is read from the Sport/ED picker. | Standing rule — authoring lives in Sports Library (GMS) only. |
| B3 | **TMS never creates venues.** "Assign venue" selects from FMS entities. | [[module-fms]] owns venues/facilities/zones/courts. |
| B4 | **Participants, team managers and the public are not RBAC users.** They sit on the registration/public side. | Different identity and trust model. |
| B5 | **Competition data stays isolated within its parent project.** | [[module-tms]] technical constraint. |

## 3. Model overview

### 3.1 User types (same as BMS/AMS)
- **Master Admin** — implicit, not a TMS role.
- **Industry** — auto Admin, project-wide.
- **Institution** — auto Admin, **own-org only**; may add only users registered under it (per [[module-ams-access-rbac]]).
- **Individual** — role + granted scope only. All Technical and Setup Officials are Individuals.

Industry Admin and Institution Admin are **one role at two org scopes**.

### 3.2 One role per user
Variation is expressed through scope, never a second role (matches FMS decision 6 and Ticketing).

### 3.3 Subtractive delegation
An assigner may grant only permissions they hold, only within their own effective scope; re-verified server-side.

### 3.4 Navigation — everything lives inside a tournament

There is no top-level My Teams or Schedule. The module nav is **Overview**, **Tournaments** and **Scoring Templates**; all tournament work happens inside a tournament's tabs.

| Surface | Backed by resource | Renders when user holds |
|---|---|---|
| Module **Overview** | counts/summary of in-scope tournaments only | any TMS role |
| Module **Scoring Templates** (the Template Library) | Rules & Scoring Templates | Rules & Scoring Templates R |
| **Tournaments** list | Tournament | Tournament R (list shows in-scope tournaments only) |
| Tournament → **Overview** | Tournament | Tournament R |
| Tournament → **Draws** (format select, seeding, publish) | Draws | Draws R |
| Tournament → **Matches** (match list, **schedule + venue**, score entry) | Venue & Schedule + Match & Results | either R |
| Tournament → **Teams** (registrations, participants) | Teams | Teams R |

Rules: a tab with no readable backing resource **does not render at all** (absence, not denial). Schedule is a **section of the Matches tab**, not a tab or screen of its own, so Venue & Schedule permissions gate controls inside Matches. Scoring Templates is a module-level nav item, not a tournament tab: it is the Library surface and is **not Competition-scoped** (§5.3). Applying a template to an Event Discipline still happens inside the tournament (Create Tournament → Add Event Discipline), gated by Competition/ED scope.

## 4. Permission model

### 4.1 Resources (grid)

| Resource | C | R | U | D |
|---|---|---|---|---|
| **Tournament** — basics, dates, registration config | ✓ | ✓ | ✓ | ✓ *deactivate* |
| **Teams** — registrations / participants (Teams tab) | ✓ *admin-add* | ✓ | ✓ *approve / reject / withdraw* | — |
| **Draws** — draft generation, format, seeding, group allocation (Draws tab) | ✓ | ✓ | ✓ | ✓ *draft only* |
| **Venue & Schedule** — assign venue/facility/court, slots, officials-to-match (inside Matches tab) | ✓ | ✓ | ✓ | ✓ *unassign* |
| **Rules & Scoring Templates** — win-condition params, match-level tiebreak, Template Library | ✓ | ✓ | ✓ | ✓ *deactivate* |
| **Match & Results** — enter/edit **draft** result | — *system-generated* | ✓ | ✓ | — |
| **User Management** | ✓ | ✓ | ✓ | ✓ *deactivate* |
| **Audit Logs** | — | ✓ | — | — |

Em-dash cells do not exist and never render in the editor in any state. Delete = deactivate; records retained (FMS decision 4).

### 4.2 More Permissions (irreversible or cascading → never folded into Update)

| Permission | Gates | Why separate |
|---|---|---|
| **Publish Draw** | Locks the bracket, triggers match generation, enables scheduling | Irreversible ([[module-tms]]) |
| **Publish Results** | Moves results to Results Published; forces pending Toss first | Answers **SL-1** — yes, its own tier |
| **Finalize Stage** | Results Published → Finalized; gate for Stage 2 draw generation | Admin-elevated per stage lifecycle |
| **Amend Result** | Edit a published/finalized result; mandatory reason; downstream invalidation | Cascade + full audit |
| **Re-freeze Template** | Re-point a scored event at a corrected Template | Governs "never silently retro-change a scored match" ([[module-tms-scoring-templates]] §5) |
| **Export** | Results, registrations, schedule | Data egress |

### 4.3 Dependency rules
- Any C/U/D on a resource requires **R** on it.
- **Publish Draw** requires Draw **R** + **U**.
- **Publish Results / Amend Result** require Match & Results **R** + **U**.
- **Finalize Stage** requires Publish Results.
- **Re-freeze Template** requires Rules & Scoring Templates **U**.
- Editor greys dependents with a reason; saving a role that violates a rule is rejected server-side.

## 5. Scope model

### 5.1 Grantable levels

| Level | Grantable | Notes |
|---|---|---|
| Project | implicit | via ATOM |
| **Competition** | ✓ | resolves dynamically — stages/EDs added later are included |
| **Event Discipline** | ✓ | the floor for scoring access |
| Stage / Round / Match | ✗ | never scopeable |

**No negative grants** — "competition except ED X" silently lapses when EDs are added.

### 5.2 Effective scope = assigned ∪ self-created
A user with Tournament→Create but no assignment starts empty and populates it by creating tournaments. Removing an assignment never strips self-created tournaments. *(Open point O1 — differs from BMS's granted-never-earned.)*

### 5.3 Two scope behaviours that need explicit rules

**Template Library is not Competition-scoped.** Templates are reusable across tournaments ([[module-tms-scoring-templates]] §4). So the Rules & Scoring Templates grid row has **two halves**:
- *Library* — governed by Template Library visibility (**T-1, still undecided**; this section recommends org-owned, project-wide visibility for Industry).
- *Applied template on an ED* — governed by Competition/ED scope.
A Setup Official scoped to Competition A can apply and configure inline for A's EDs, and save to the library, without gaining edit rights over library templates they did not author.

**Library edits never mutate frozen events.** A Nature+Template pair freezes onto the ED at creation. Editing a library template affects future selections only.

### 5.4 Scoring is further narrowed by assignment
A Technical Official's Match & Results access = **ED scope ∩ matches the official is assigned to** *(O3)*. Without this, every Technical Official in a competition can edit every match.

## 6. Default roles (locked: not editable, renamable, deactivatable or deletable by anyone including Master Admin)

| Permission | **Admin** | **Technical Official** | **Setup Official** |
|---|---|---|---|
| Tournament | CRUD | R | R |
| Teams | CRU | — | R |
| Draws | CRUD | R | R |
| Venue & Schedule | CRUD | R | **CRUD** |
| Rules & Scoring Templates | CRUD | R | **CRUD** |
| Match & Results | R U | **R U** *(assigned matches)* | R |
| User Management | CRUD | — | — |
| Audit Logs | R | — | — |
| Publish Draw | ✓ | — | — |
| Publish Results | ✓ | — | — |
| Finalize Stage | ✓ | — | — |
| Amend Result | ✓ | — | — |
| Re-freeze Template | ✓ | — | ✓ |
| Export | ✓ | — | — |

- **Admin** — all permissions, implicit all-scope; the last Admin cannot be removed.
- **Technical Official** — scores, cannot publish. Enters results into a **Draft** state; an Admin (or custom role holding Publish Results) publishes.
- **Setup Official** — prepares rules, templates and venue, cannot publish the draw those feed into.

Anything finer (e.g. Venue Official separate from Rules Official, a Publisher role, a Registrar) is a **custom role** built from the same primitives. *(O2 — whether Setup Official should be split into two locked defaults.)*

## 7. Requirements

### 7.1 Scoring (Technical Official)
- **FR-TR-01** Result entry is attributed to the authenticated user; shown as `Self` to the enterer, else their email; stored immutably with Last Updated By.
- **FR-TR-02** Entered results are **Draft** until a Publish Results holder publishes. Draft is invisible to public surfaces.
- **FR-TR-03** A Technical Official sees only matches within ED scope ∩ assignment (§5.4). Others render nowhere — nav, lists, search, counts, exports.
- **FR-TR-04** There is no separate My Matches or Schedule screen. A Technical Official opens a tournament and lands on the **Matches tab**, which auto-filters to assigned matches (§5.4). Draws and Teams tabs render only if their backing resource is readable; participant names on match cards come from Match R, so a Technical Official needs no Teams access.
- **FR-TR-05** Editing a draft result is allowed until publish; each edit is audited.
- **FR-TR-06** After publish, the same user's edit control becomes disabled-with-reason ("Published — Amend Result required").

### 7.2 Rules and templates (Setup Official)
- **FR-ST-01** Template picker filters to templates matching the ED's resolved Nature (never an axis picker — B2).
- **FR-ST-02** Inline configuration may be saved back to the library under a name, subject to Library visibility (§5.3).
- **FR-ST-03** Rule/template edits on an ED are permitted until the ED's first scored match; after that, only via Re-freeze Template.
- **FR-ST-04** Library edit never alters an already-frozen (Nature, Template) pair.

### 7.3 Venue assignment (Setup Official)
- **FR-VN-01** Venue/facility/court options come from FMS, filtered to the viewer's FMS visibility — TMS grants no FMS access.
- **FR-VN-02** Pre-publish assignment is tentative; post-publish changes route through rescheduling and still require Venue & Schedule U.
- **FR-VN-03** Assigning a venue never mutates draw structure.
- **FR-VN-04** Venue conflicts are validated server-side regardless of role.

### 7.4 Enforcement (all roles)
- **FR-EN-01 Absence, not denial.** Out-of-scope entities render nowhere. Direct URL/ID returns exactly what a non-existent ID returns, including timing.
- **FR-EN-02** Only entities the user *can see* get a disabled-with-reason control.
- **FR-EN-03** Every state-changing call re-checks permission + scope server-side; UI hiding is never the control.
- **FR-EN-04** Every permission, role, scope or assignment change is audited with actor, target, before/after.

## 8. Edge cases (first pass)

| # | Case | Proposed behaviour |
|---|---|---|
| EC-01 | Technical Official's access revoked with draft results entered | Drafts remain, attributed to them; an Admin or Publisher decides |
| EC-02 | Official unassigned from a match mid-entry | Next save rejected; draft retained |
| EC-03 | Result scored under Template later re-frozen | Governed by Re-freeze flow; scored matches never silently changed |
| EC-04 | Setup Official applies a template, then loses the Competition | Applied template stays on the ED; library authorship unaffected |
| EC-05 | Admin holds both enter and publish | Allowed (see O4); audit shows both actors |
| EC-06 | Role edited while user is mid-session | Permission re-evaluated per request |
| EC-07 | Last Admin deactivation | Blocked |
| EC-08 | Venue unassigned after matches scheduled | Matches revert to Unscheduled; Technical Official sees them unscheduled, not removed |
| EC-09 | Official appears in FMS/AMS roster but has no login | Assignable to a match (B1), cannot score |

## 9. Open points

| # | Question | Recommendation |
|---|---|---|
| **O1** | Does the creator earn scope? | Earned (organisers create their own tournaments). Differs from BMS — confirm. |
| **O2** | One Setup Official default, or split Rules vs Venue? | One default; split via custom roles. Confirm with actual org usage. |
| **O3** | Is scoring limited to *assigned* matches, or all matches in ED scope? | Assigned ∩ scope. Requires officials-to-match assignment to be mandatory before scoring is possible. |
| **O4** | May one person both enter and publish a result? | Allow (small tournaments); no maker-checker, as Ticketing cut it. |
| **O5** | Is Event Discipline the right scope floor — or court/venue for match-day volunteers? | ED floor; revisit if volunteer scoping is real. |
| **O6** | Template Library visibility (T-1) | Org-owned, project-wide visible for Industry. Must close before Setup Official build. |
| **O7** | How is an official's TMS login linked to their FMS/AMS roster identity (for "assigned" matching)? | Need a stable shared official ID; otherwise §5.4 cannot be enforced. |
| **O9** | ~~Where does Rules & Scoring Templates live?~~ **Resolved 2026-11-07:** Scoring Templates is a module-level nav item (Library). Remaining sub-question: where is a per-ED rule edited after creation (before first scored match, FR-ST-03) — Tournament → Overview, or via the Library? | Per-ED edit as a section in Tournament → Overview, since it is scoped to that ED. |
| **O8** | Does Publish Results apply per match or per stage? SL-1 implies per stage. | Per stage, with per-match Publish remaining a separate state — confirm with [[module-tms-stage-architecture]]. |

## 10. Related
[[module-tms]] · [[module-tms-scoring]] · [[module-tms-scoring-templates]] · [[module-tms-stage-architecture]] · [[module-tms-sports-library]] · [[module-bms-rbac-prd-section]] · [[module-ticketing-rbac-prd-section]] · [[module-ams-access-rbac]] · [[module-fms]]
