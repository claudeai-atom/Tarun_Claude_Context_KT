---
name: module-gms-team-prep-org-permission-prd
description: Team Preparation PRD — Organisation & Permission Model. Pre-requisites, activation/delegation, resource×action grid, category presets (Directorate vs State Association), non-delegable public/achievers carve-out, grant lifecycle with fallback approval, national stakeholder view access, and bulk data ingestion/field-matching. Use cases, edge cases, acceptance criteria.
metadata:
  type: project
---

# Team Preparation — Organisation & Permission Model
**PRD — V1 (2026-09-29)**
**v1.1 (2026-10-03)** adds §5.6 Resources (Human Resources) — State/Federation can create and bulk-upload HR records (Coach, Physiotherapist, Doctor, etc.) parallel to the existing athlete roster upload, gated by a new delegable **R6 Resources** row on the same grid.

---

## 1. Overview

This document specifies **who can hold an account, what they can do, and how that's granted**, inside the Team Preparation tool — resolving root gaps #1 (permission model) and #2 (org-relationship model) raised in the 2026-09-26 use-case meeting (Sachin, Pratish; see `module_gms_team_prep_org_permission_gaps.md` for the full gap analysis this PRD closes out).

It covers: pre-requisites, state activation, in-state delegation to Federation/Directorate (including recommended presets per category), the resource × action permission grid, the non-delegable public-page/achievers carve-out, the grant request/approval/release lifecycle including fallback approval, national-level (cross-state) view access, and bulk data ingestion including field-matching and re-upload behaviour.

**Out of scope, parked by explicit decision:**
- **Utilisation certificate** (post-disbursement expenditure evidence) — deprioritized 2026-09-29, tracked as a future gap, not specified here.
- **Event-agnostic Long List** (decoupling shortlists from requiring a GMS-listed event) — explained and discussed 2026-09-29, not yet committed to a build pass.
- **Sport-wise Budget Pool split** — Budget Pool remains state-wide in this version; a Federation's request is sport-scoped only by virtue of who's requesting, not by a per-sport pool.
- **Richa's use cases** — not yet captured; this model should be retested against them once available.

**Governing principle — P1: capability comes from a grant, never from org type.** A Federation and a Directorate are both just credential categories a State creates — nothing about being "a Directorate" intrinsically grants or withholds any capability. Every capability in this document is either (a) an explicit entry in a delegation grid, (b) one of two things that are never delegable regardless of grid state (§5.3), or (c) a recommended **preset** that pre-fills a grid and can be freely overridden (§5.2) — never a hardcoded rule.

---

## 2. Vision

The current build hardcodes capability to org type: Directorate owns grants, achievers, and public-page toggles by construction; Federation gets three fixed booleans. The meeting's design principle rejects this — an organisation's name or type should not, by itself, determine what it can do.

This model replaces fixed roles with **one delegation mechanism, reused at every tier**: Master Admin grants a State a feature ceiling; State grants subsets of that ceiling to whichever Federations and Directorates it creates; Master Admin separately grants cross-state stakeholders a read-only slice of the same resource set. Same shape throughout — a resource × action grid, subtractive at every hop — so a future org type or a future capability needs no new mechanism, only a new grid entry.

---

## 3. Pre-requisites

Conditions that must hold before each stage of this model can operate. Listed once here rather than repeated as a dependency on every requirement below.

| # | Pre-requisite | Required before | If absent |
|---|---|---|---|
| PR-TP-01 | State is activated **and** its feature ceiling grant is built | Any State credential can be issued | Credential issuance is blocked at UI and API (FR-TP-02) |
| PR-TP-02 | A Federation's or Directorate's permission grid is built and saved (even if every cell is left unchecked) | That org's credentials are issued | Same grant-before-credential ordering as Master Admin → State applies one tier down (FR-TP-10) — State must make a deliberate, saved choice before a login exists, not fill it in after the fact |
| PR-TP-03 | Canonical per-state district master list is seeded (Stage 0 of `module_gms_team_preparation_e2e_flow.md`) | Any bulk upload can validate | Upload blocked with "district list not configured," never a silent pass-all (DEP-TP-01) |
| PR-TP-04 | The athlete/coach already exists in the central roster | An Achiever tag can be created for them | Tagging is a picker over the existing roster only; no free-text athlete entry path exists |
| PR-TP-05 | At least one party holds R4-Approve/Sanction for a given Budget Pool | A submitted Grant Request can be **reviewed** at all (not required to submit it — see PR-TP-07) | Guaranteed structurally — State holds every R4 action by default (FR-TP-31) until it explicitly delegates it away, so a reviewer always exists |
| PR-TP-06 | The requesting org does **not** itself hold R4-Approve/Sanction or R4-Release on the same pool | A Federation can be granted R4-Request | Self-approval is blocked structurally (FR-TP-38), not left to State's discretion |
| PR-TP-07 | **Not required to submit a request.** A Budget Pool exists and is Open only matters when the request reaches **sanction**. | A Grant Request can be sanctioned or released | There is deliberately **no** pre-requisite gating submission — a request made with no open pool to sanction against is still accepted, and sits as "Pending — no open pool" (FR-TP-35a) until one exists |

---

## 4. User Section

### 4.1 User types involved

| User type | What it is |
|---|---|
| **Master Admin** | Platform owner. Activates states, grants their feature ceiling, manages cross-state Stakeholder access. |
| **State (State Admin)** | One account per activated state. Holds its granted ceiling; delegates subsets to Federation/Directorate; retains the two non-delegable capabilities (§5.3). |
| **State Federation** ("State Association") | Sport-scoped org within one state, created by that State. Operates strictly within whatever subset of the ceiling State grants it. |
| **State Directorate** (the **state's sports department** — funding-governance role) | Financial-governance org within one state, created by that State. Also operates strictly within its granted subset — including, potentially, none of the Grants resource (§5.4). |
| **National Stakeholder** (National Federation / National Director) | Cross-state, read-only. Pre-existing entity (the Stakeholder model in `state_portal_lovable_prompt_extension_national_rbac.md`), unchanged in structure — referenced here because it now shares the same resource vocabulary (R1–R5) as the in-state grid. |
| **Athlete** | Data subject. Never a platform login. |
| **Resource** (Human Resource / Support Staff) | Data subject, never a platform login (same status as Athlete, §5.6). Umbrella type "Support Staff" with a fixed subtype enum: Coach, Physiotherapist, Biomechanist, Doctor, Physiologist, Psychologist, Strength & Conditioning Trainer, Young Professional. Attached to a State directly or to a State Federation. |

### 4.2 Use cases per user type

| # | Actor | Use case |
|---|---|---|
| UC-TP01 | Master Admin | Activate a state, grant its feature ceiling (subset of R1–R5 × applicable actions), issue credentials |
| UC-TP02 | State Admin | Create a State Federation or State Directorate, apply a category preset or build a custom grid, and grant it a subset of the state's own ceiling |
| UC-TP03 | State Admin | Edit an existing Federation's or Directorate's grant; change takes effect live |
| UC-TP04 | State Admin | Manage Achievers directly — tag, edit, feature, remove — regardless of what any Federation/Directorate holds |
| UC-TP05 | State Admin | Control which public-page sections render and what's featured, independent of any grant given to Federation/Directorate |
| UC-TP06 | State Admin | Review and sanction a Grant Request when Directorate hasn't been granted that action (fallback approver) |
| UC-TP07 | State Federation | Request a budget with reason + mandatory supporting document, regardless of remaining pool balance |
| UC-TP08 | State Federation | Tag an Achiever (if granted), upload/manage roster within its sport |
| UC-TP09 | State Directorate | Review, sanction, and release Grant Requests — only if State has granted those actions |
| UC-TP10 | Master Admin | Grant a National Stakeholder a read-only slice (state scope × sport scope × detail level) across R1–R5 |
| UC-TP11 | State Admin | Bulk-upload athlete/coach data via template; correct and re-upload on validation failure |
| UC-TP12 | State Admin | Create/bulk-upload Resources (Support Staff) attached to the State itself, ungated — same standing as its own R1 roster upload |
| UC-TP13 | State Federation | Create/bulk-upload Resources attached to itself — only if State has granted R6-Add/Upload |

### 4.3 Ownership of user type

| User type | Provisioned by | Grant/permissions owned by | Can be deactivated by |
|---|---|---|---|
| State | Master Admin | Master Admin (ceiling) | Master Admin |
| State Federation | State Admin | State Admin | State Admin |
| State Directorate | State Admin | State Admin | State Admin |
| National Stakeholder | Master Admin, or a Director-type Stakeholder (cascading creation, existing behaviour) | Master Admin / creating Director | Master Admin |
| Roster record (athlete/coach) | Uploaded by State or a Federation | State (organisation-level, not the individual uploader) — see FR-TP-30 | State Admin |
| Achiever tag | Created by whoever holds R5-Tag | State (featuring/publish decision always State's — §5.3) | State Admin |
| Grant Request / Tranche | Created by Federation (request), decided by whoever holds R4-Approve/Release | Owning Budget Pool's State | State Admin / Directorate per grant |
| Resource record (HR) | Created by State (ungated) or by a Federation holding R6-Add/Upload | Owning org (State, or the Federation it's attached to) — State additionally holds oversight edit/remove rights over every Resource in its state regardless of owner (§5.6) | State Admin |

### 4.4 User flow

1. **Activation.** Master Admin activates a state, builds its feature ceiling (which R1–R5 resources and applicable actions this state may ever use), and issues State credentials. State shows "active."
2. **State onboarding.** State logs in, sees blank dashboard, uploads its first roster (§5.5).
3. **Delegation.** State opens Manage Access, creates a Federation (name + sport) and/or a Directorate, picks the matching category preset or builds a custom grid (§5.2), reviews and saves it — **then** credentials issue (PR-TP-02).
4. **Federation operates** within its grant: manages its sport's roster slice, builds Team & Trials bunches, tags achievers (if granted), requests budget (if granted).
5. **Grant request.** Federation submits a request with reason + document. It routes to whichever party holds R4-Approve/Sanction — Directorate if State delegated it, State itself otherwise (§5.4). The reviewer sanctions an amount and schedules tranches; release is logged by whoever holds R4-Release.
6. **Achievers & public page.** Regardless of what Federation/Directorate can tag or view, only State decides what's featured and what renders publicly (§5.3).
7. **National access.** Separately, Master Admin builds a Stakeholder grant for any cross-state body needing visibility — same R1–R5 vocabulary, always read-only, scoped by state/sport/detail level.

---

## 5. Functional Requirements

### 5.1 Activation & Ceiling Grant

**Feature:** Master Admin activates a state and defines the outer bound of what that state may ever do or delegate.

| # | Requirement |
|---|---|
| FR-TP-01 | Master Admin shall build a State's feature ceiling as a resource × action selection across R1 Roster, R2 History, R3 Long List, R4 Grants/Disbursement, R5 Achievers (action sets per §5.2). |
| FR-TP-02 | Credentials shall not be issuable before the ceiling grant exists — grant-then-credential, not credential-then-grant (PR-TP-01). |
| FR-TP-03 | A State's ceiling shall be editable post-activation by Master Admin; a reduction shall immediately cap what State can delegate (existing Federation/Directorate grants exceeding the new ceiling are clipped to it, not left dangling — see EC-TP-01). |

**Acceptance criteria**

| # | Given | When | Then |
|---|---|---|---|
| AC-TP-01 | A new, unactivated state | Master Admin attempts to issue credentials with no ceiling grant built | Blocked; the grant step is required first |
| AC-TP-02 | An active state with an existing Federation grant including R4-Approve | Master Admin removes R4 entirely from the state's ceiling | The Federation's grant is clipped to remove R4-Approve; State Admin sees a notice listing what was removed and from which org |

**Edge cases**

| # | Edge case | Required behaviour |
|---|---|---|
| EC-TP-01 | State's ceiling is reduced below what it has already delegated | Existing Federation/Directorate grants are clipped live to the new ceiling, not left over-privileged; State Admin is notified which grants changed |
| EC-TP-02 | State's ceiling is reduced to zero on a resource | Any UI section built on that resource disappears for State and everything State delegated from it — not shown empty |

---

### 5.2 Delegation Grid (State → Federation / Directorate)

**Feature:** the resource × action grid State uses to grant capability to a Federation or Directorate it created.

| Resource | Applicable actions |
|---|---|
| R1 Roster | View-Aggregate, View-Named, Upload/Edit |
| R2 History | View-Aggregate, View-Named |
| R3 Long List | View-Aggregate, View-Named, Create/Manage, Push-to-GMS |
| R4 Grants/Disbursement | View, Request, Approve/Sanction, Release |
| R5 Achievers | View, Tag |
| R6 Resources (Human Resources) | View, Add/Upload |

| # | Requirement |
|---|---|
| FR-TP-10 | Credentials for a newly created Federation or Directorate shall not issue until State has built and **saved** its permission grid — same grant-before-credential ordering as Master Admin → State (FR-TP-02, PR-TP-02). Before any choice is made, every cell defaults to unchecked; there is no "on by default" set. |
| FR-TP-11 | State may grant only actions within its own ceiling and no broader (subtractive delegation, same pattern as AMS/BMS/Ticketing RBAC). Attempting to grant beyond the ceiling shall be rejected in the editor and server-side. |
| FR-TP-12 | Grant changes shall take effect on the grantee's **next request** — no re-login required. |
| FR-TP-13 | Each resource's action list (table above) is fixed; a resource shall never expose an action that doesn't apply to it (e.g., R2 History has no Tag or Push-to-GMS). |
| FR-TP-14 | Where a grantee's action on a resource is removed, the corresponding UI section/button shall disappear from their dashboard, not render disabled with no explanation. |

#### 5.2.1 How permission is forwarded

When State opens a newly created org's Permissions screen, it chooses one of two starting points:

- **Apply a category preset** — a single action ("Apply Directorate preset" / "Apply Federation preset") that pre-fills the grid with the recommended cells in §5.2.2, or
- **Build manually** — check cells directly, ignoring the preset entirely.

**A preset only pre-fills; it never restricts or locks.** After applying one, every cell remains individually editable — State can add cells a preset didn't include or remove ones it did. The category label (Directorate / State Association) stored on the org is used only for (a) which list it appears in, (b) which preset button is offered by default, and (c) the single hard constraint in §5.4 (FR-TP-38); **it carries no permission logic of its own** — enforcement reads the saved grid only, never the category label.

#### 5.2.2 What's forwarded — recommended presets

**State Directorate — the state's sports department, funding-governance role:**

| Resource | Preset default | Why |
|---|---|---|
| R4 Grants/Disbursement | View, Approve/Sanction, Release | This is the reason a Directorate exists — reviewing and releasing funds (meeting §S4, P2) |
| R1 Roster | View-Aggregate | Enough to gauge an association's scale when reviewing a request, without day-to-day named-athlete access a funding body doesn't need |
| R2 History | *Not granted* | Past-performance tracking isn't a funding-decision input in this model; State can grant it if a particular state wants Directorate to weigh it |
| R3 Long List | *Not granted* | Team preparation is explicitly kept separate from funding (meeting §S1) — Directorate has no default operational role in building rosters |
| R5 Achievers | *Not granted* | Recognition decisions stay out of the funding body entirely — consistent with the non-delegable carve-out in §5.3 |
| R6 Resources | *Not granted* | HR/support-staff management isn't a funding-governance function; Directorate reviews requests, it doesn't run an operational roster |

**State Federation / "State Association" — sport-specific operating body:**

| Resource | Preset default | Why |
|---|---|---|
| R1 Roster | View-Named, Upload/Edit | Its core operational job — managing its sport's athletes (meeting §S1) |
| R2 History | View-Named | Supports trials/squad selection referencing past performance in its sport |
| R3 Long List | View-Named, Create/Manage, Push-to-GMS | Team preparation is the Federation's job, not the Directorate's (meeting §S1) |
| R4 Grants/Disbursement | Request | **Never** Approve/Sanction/Release on a pool it can request against — structurally blocked, see FR-TP-38 |
| R5 Achievers | Tag | Can tag its own sport's athletes; featuring/publishing stays with State regardless (§5.3) |
| R6 Resources | View, Add/Upload | Federations run their own support-staff roster day-to-day, same operational ownership logic as R1 Roster (actor description already had "manages own Resources" as a Federation job, per `module_gms_full_flow_figjam_brief.md`) |

**Acceptance criteria**

| # | Given | When | Then |
|---|---|---|---|
| AC-TP-03 | A newly created Federation | State opens its Permissions grid before granting anything | Every cell is unchecked; no dashboard section beyond login/identity renders for that Federation yet |
| AC-TP-04 | State's own ceiling lacks R4-Release | State attempts to grant R4-Release to a Directorate | Rejected in the editor; the cell is not selectable |
| AC-TP-05 | A Federation currently holding R3-Push-to-GMS | State unchecks that cell | The Federation's Team & Trials screen no longer shows a "Push to GMS" action, live, no reload |
| AC-TP-06 | A new org marked category "Directorate" | State clicks "Apply Directorate preset" | The grid pre-fills exactly the §5.2.2 Directorate table; State then manually adds R2-View before saving, and it persists alongside the preset cells |

---

### 5.3 Non-Delegable Carve-Out — Public Page & Achiever Ownership

**Feature:** two capabilities that sit outside the delegation grid entirely and always belong to State, regardless of any Federation/Directorate grant or preset.

| # | Requirement |
|---|---|
| FR-TP-20 | **Public-page section visibility** (which of the public tabs render, and Featured Achievers selection) shall be controlled exclusively by State. It shall not appear as a grid cell and shall not be grantable to Federation or Directorate under any configuration, preset or manual. |
| FR-TP-21 | **Achiever featuring/publication decisions** shall be controlled exclusively by State. A Federation/Directorate holding R5-Tag may create an achiever tag, but whether that tag is featured or ever appears on the public page is State's decision alone. |
| FR-TP-22 | R5-Tag, when granted to a Federation, shall be scoped to that Federation's own sport — same default-filtered-but-removable pattern as roster access elsewhere in this product. |
| FR-TP-23 | State shall be able to edit, feature, or remove **any** achiever tag in its state regardless of which Federation created it. |

**Acceptance criteria**

| # | Given | When | Then |
|---|---|---|---|
| AC-TP-07 | State's Permissions grid for any Federation or Directorate | It is inspected | No public-page or achiever-featuring cell exists anywhere in the grid, preset or custom |
| AC-TP-08 | A Federation holding R5-Tag creates a new achiever tag | The public Achievers page is checked immediately after | The new tag does **not** appear publicly until State explicitly features/publishes it |

---

### 5.4 Grant Lifecycle & Fallback Approval

**Feature:** request/approve-sanction/release as ordinary delegable actions on R4, with State as the default holder, and a structural block on self-approval.

| # | Requirement |
|---|---|
| FR-TP-30 | R4 actions (Request, Approve/Sanction, Release) shall be delegable exactly like any other grid cell — no dedicated toggle, no org-type special case. |
| FR-TP-31 | State shall hold all R4 actions by default on every Budget Pool it owns, until it explicitly delegates any of them. |
| FR-TP-32 | A Federation's Grant Request shall route to **whichever party currently holds R4-Approve/Sanction** for that state — Directorate if granted, State itself otherwise. The requester shall not need to know which; routing is resolved server-side at submission time. |
| FR-TP-33 | If R4-Approve/Sanction is later delegated to or revoked from a Directorate, **requests already in flight remain with whoever they were routed to at submission** (no mid-review handoff); only new requests follow the updated routing. |
| FR-TP-34 | A Grant Request shall require a **reason** and a **mandatory supporting document** at submission. |
| FR-TP-35 | A Grant Request may be submitted **at any time**, whether or not a Budget Pool currently exists or is open for that state — submission carries **no budget dependency of any kind**, neither on pool existence nor on remaining balance. A request is not required to reference a specific pool at creation. |
| FR-TP-35a | Where no Budget Pool is open at submission, the request is created with status **"Pending — no open pool"** and no `budgetPoolId` set. It is not penalized for having been asked early — once a pool opens, it becomes reviewable on exactly the same footing as a request submitted after the pool existed, and attaches to that pool at the point a reviewer acts on it. |
| FR-TP-36 | The balance check applies only at **sanction**, and only once a Budget Pool exists: the sanctioned amount (and the sum of any prior sanctions against the same pool) shall not exceed the pool's remaining balance. A request cannot be sanctioned while no pool is open — that is the *only* point in the lifecycle where pool existence matters. |
| FR-TP-37 | Tranche scheduling and release shall behave as already specified in `state_portal_lovable_prompt_extension_grants_achievers.md` §2b–§2c, rendered under whichever party (State or Directorate) holds the relevant actions. |
| FR-TP-38 | **Self-approval is structurally blocked, not just a preset convention.** An org holding R4-Request on a given Budget Pool shall never simultaneously be grantable R4-Approve/Sanction or R4-Release on that same pool. The editor shall disable those cells for a requesting org, and a direct API attempt shall be rejected server-side (PR-TP-06). |

**Acceptance criteria**

| # | Given | When | Then |
|---|---|---|---|
| AC-TP-09 | A state where Directorate holds no R4 actions | A Federation submits a Grant Request | It appears in State's own review queue, not Directorate's, and Directorate's dashboard shows no Grant Requests section |
| AC-TP-10 | A state where Directorate holds R4-Approve/Sanction and R4-Release | A Federation submits a Grant Request | It appears in Directorate's queue; State's Grants tab shows "Delegated to Directorate," no duplicate queue |
| AC-TP-11 | A Budget Pool with ₹10L remaining | A Federation requests ₹25L with reason and document attached | Submission succeeds; reviewer sees the full ₹25L ask against a ₹10L remaining balance |
| AC-TP-12 | The same request from AC-TP-11 | Reviewer attempts to sanction ₹15L | Rejected — sanction capped at the ₹10L remaining balance |
| AC-TP-13 | A Grant Request routed to Directorate, currently under review | State revokes Directorate's R4-Approve mid-review | The in-flight request stays with Directorate to complete; only subsequent new requests route to State |
| AC-TP-14 | A Federation holding R4-Request on Pool X | State attempts to also grant that Federation R4-Approve/Sanction on Pool X | Rejected in the editor with the reason stated, and rejected server-side if attempted directly |
| AC-TP-15 | A state with **no Budget Pool currently open** | A Federation submits a Grant Request with reason and document | Submission succeeds; the request is created with status "Pending — no open pool," visible to State/Directorate as backlog demand |
| AC-TP-16 | The request from AC-TP-15, still "Pending — no open pool" | State later opens a new Budget Pool for that cycle | The request becomes reviewable immediately, on the same footing as a request submitted after the pool opened — no separate queue, no penalty for timing |

**Edge cases**

| # | Edge case | Required behaviour |
|---|---|---|
| EC-TP-10 | A Federation submits a request with no document attached | Blocked at submission — document is mandatory, not optional (FR-TP-34) |
| EC-TP-11 | Two Grant Requests against the same pool are sanctioned concurrently, together exceeding the remaining balance | Second sanction to complete is blocked with the recalculated remaining balance shown; not a silent overcommit |
| EC-TP-12 | State delegates R4-Approve to Directorate for the first time, with Grant Requests already pending under State's own queue | Existing pending requests stay with State (FR-TP-33); only new requests go to Directorate |
| EC-TP-13 | A Budget Pool opens, several "Pending — no open pool" requests become reviewable, then the pool is fully allocated before all of them are decided | Remaining requests revert to "Pending — no open pool" (not rejected, not lost) until the next pool opens |

---

### 5.5 Data Ingestion — Bulk Upload, Field Matching, Re-Upload

**Feature:** the template-based bulk upload that seeds and updates the roster (State's own upload, and a Federation's scoped upload per its own dashboard section).

| # | Requirement |
|---|---|
| FR-TP-40 | The system shall provide a **predefined downloadable template** (CSV/Excel) with a fixed, named column set. Required columns: Name, DOB/Age, Gender, Sport, District, Contact (Phone or Email — at least one required). Optional columns: Level of Player, Training Location. |
| FR-TP-41 | On upload, the system shall validate the file's **header row against the expected column names exactly** (case-insensitive, whitespace-trimmed). A missing required column or an unrecognized extra column shall **reject the whole file** before any row is processed, listing exactly which columns are missing or unexpected. |
| FR-TP-42 | Each row's **District** value shall be validated against that state's pre-loaded canonical district list (exact match, case-insensitive, per PR-TP-03). A row with a non-matching district shall be flagged as invalid; it shall not silently pass through as an unmapped/"Other" value. A row missing both Phone and Email shall likewise be flagged invalid. |
| FR-TP-43 | Validation shall run against the **entire file before any commit** — the system shall present a summary (rows valid / rows invalid, with reasons per invalid row) and require explicit confirmation before ingesting the valid rows. Partial silent ingestion shall not occur. |
| FR-TP-44 | The invalid-row summary shall be **downloadable as an error report** in the same template shape, so the uploader can correct just those rows and re-upload rather than starting over. |
| FR-TP-45 | **Re-upload is an upsert, not a wholesale replace.** The unique key for matching an existing record is **Phone or Email** (whichever is present; if both present on an existing record, either matching re-establishes identity). Matching rows update changed fields; non-matching rows insert as new; rows **absent from the new file are left untouched**, never auto-deleted. *(Position taken to close E2E doc's open question Q2 — confirm.)* |
| FR-TP-46 | **Template versioning:** adding Level of Player / Training Location as columns shall not break states that uploaded under an older template version. Missing values for these columns on existing records shall render as "Not Set," not block the record or force a re-upload. *(Closes E2E doc's open question Q3 — confirm.)* |
| FR-TP-47 | A Federation uploading via its own scoped upload (per `state_portal_lovable_prompt_extension_grants_achievers.md` §3b) follows the same FR-TP-41–46 validation, with every ingested row additionally stamped with that Federation's sport and `addedBy: Federation`, appended to the same central roster used everywhere else — not a separate list. |
| FR-TP-48 | Record ownership on conflicting edits (State and a Federation both able to edit the same athlete, per their respective grants) is **organisation-level, not uploader-level** — the state's central roster is the single source, `addedBy` is provenance metadata only, not an access boundary. *(Position taken to close E2E doc's ownership/dedupe question — confirm.)* |

**Acceptance criteria**

| # | Given | When | Then |
|---|---|---|---|
| AC-TP-17 | A file missing the "District" column | Uploaded | Rejected before any row processes; the message names "District" as the missing column |
| AC-TP-18 | A 500-row file where 12 rows have a district value not in the canonical list | Uploaded | A summary shows 488 valid / 12 invalid with reasons; nothing commits until the uploader confirms ingesting the 488 |
| AC-TP-19 | The 12-row error report from AC-TP-18 | Downloaded, corrected, and re-uploaded | The 12 corrected rows upsert against existing records by phone/email match; the other 488 already-ingested rows are untouched |
| AC-TP-20 | A state that uploaded under the pre-enrichment template (no Level/Training Location columns) | A new upload including those columns is run | Existing records without prior values show "Not Set" until touched; no record is invalidated by the template change |
| AC-TP-21 | An athlete record originally uploaded by State, later edited via a Federation's scoped upload (Federation holds R1-Upload/Edit) | The record is viewed on State's Team Preparation dashboard | The updated fields show; `addedBy` still reflects original provenance, ownership is not blocked by uploader identity |

**Dependencies & handling**

| # | Dependency | Handling |
|---|---|---|
| DEP-TP-01 | Canonical per-state district master list must exist before any upload validation can run (PR-TP-03) | District list is seeded at state activation (Stage 0 of `module_gms_team_preparation_e2e_flow.md`); if absent, upload is blocked with a clear "district list not configured" message, not a silent pass-all |
| DEP-TP-02 | R1-Upload/Edit grant must be held before the upload UI renders for a Federation | Enforced by FR-TP-14 — absent the grant, no upload section renders at all |
| DEP-TP-03 | Phone/Email as the upsert key assumes at least one is always captured at upload | FR-TP-40 already makes at least one of Phone/Email a required column; a row with neither is invalid at row-validation (FR-TP-42) |

---

### 5.6 Resources (Human Resources) Management

**Feature:** State and State Federation can create and bulk-upload Resource (Support Staff) records — Coach, Physiotherapist, Biomechanist, Doctor, Physiologist, Psychologist, Strength & Conditioning Trainer, Young Professional — parallel to the existing Athlete roster upload, gated by the new **R6 Resources** row on the same delegation grid (§5.2).

| # | Requirement |
|---|---|
| FR-TP-50 | A Resource is one entity with umbrella type "Support Staff" and a fixed Subtype enum (the 8 listed above). **One uniform field template applies across every subtype** for this pass — no subtype-specific fields (e.g. no separate "license number" for Doctor). |
| FR-TP-51 | Each Resource is attached to exactly one owning org: a State directly, or a State Federation. Sport is **optional and single-valued** — when attached to a Federation it defaults to that Federation's sport (editable); when attached to State directly it's a free, optional pick. |
| FR-TP-52 | State shall always be able to create/bulk-upload Resources attached to itself — **ungated**, no grid cell, same standing as State's own default R1 roster access. |
| FR-TP-53 | A State Federation shall be able to create/bulk-upload Resources attached to itself **only if** State has granted it **R6-Add/Upload** (subtractive to State's own ceiling, same ordering as every other resource in §5.2, FR-TP-11). Absent the grant, no Resource-management section renders for that Federation (FR-TP-14 pattern). |
| FR-TP-54 | **R6-View** and **R6-Add/Upload** are independent cells. A Federation may hold View without Add/Upload — it can see its own Resources list without being able to create/upload into it. |
| FR-TP-55 | State sees **all** Resources in its state — its own directly-attached records plus every Federation's — read-only superset visibility, mirroring how State already sees the full central Athlete roster regardless of uploader (FR-TP-48). A Federation sees only its own attached Resources. |
| FR-TP-56 | Resource creation supports two paths producing the same record: **(a) bulk upload**, reusing the Athlete upload machinery verbatim (template download → header/row validation → summary → confirm → commit, FR-TP-40–44) with Resource's field set substituted for Athlete's; **(b) manual "Add Resource"** — pick Subtype, fill the same field set singly, no file. |
| FR-TP-57 | **Dedup key = composite (State, UserID).** Sport is deliberately excluded from the key — it's optional/single and may be edited later without changing identity. UserID is system-assigned via the same matching logic already used for Athletes (per `module_gms_full_flow_figjam_brief.md` round-2). A bulk-upload row or manual add matching an existing (State, UserID) pair is **rejected**, not upserted — mirrors the Athlete model's reject-on-duplicate rule, not the older Phone/Email upsert rule. |
| FR-TP-58 | An **Edit-Resource** action exists as the correction path for a rejected duplicate or any field change — same rationale as the Athlete model's Edit-Athlete action (reject-on-duplicate removes "correct via re-upload" as an option). State can edit/remove **any** Resource in its state regardless of owning org (mirrors FR-TP-23's Achiever oversight rule); a Federation may edit only its own. |
| FR-TP-59 | Removing a Resource follows deactivate-not-delete (NFR-TP-06) — retained for audit, not hard-deleted. |

**Uniform template fields (FR-TP-50):** Name, Subtype (dropdown, 8 values), Sport (optional, single-select), District, Contact (Phone or Email, at least one — same requirement as Athlete's FR-TP-40). Attached-to org is implicit from who's uploading, never a column.

**Acceptance criteria**

| # | Given | When | Then |
|---|---|---|---|
| AC-TP-22 | A newly created Federation with no R6 granted | Its dashboard renders | No Resources section appears at all |
| AC-TP-23 | A Federation granted R6-View only | It opens its dashboard | Sees its own Resources list; "+ Add Resource" / "+ Bulk Upload" are absent |
| AC-TP-24 | A Federation granted R6-View + R6-Add/Upload | It bulk-uploads a file | Same validate-before-commit flow as Athlete upload runs; valid rows commit as Resources attached to that Federation |
| AC-TP-25 | A Resource with UserID `U123` already exists under State X | State X or a Federation under State X uploads/adds another record matching `(X, U123)` | Rejected, not upserted; the uploader is pointed at the existing record's Edit action |
| AC-TP-26 | The same UserID `U123` | Uploaded under a different State Y | Accepted — the key is state-scoped, not global |
| AC-TP-27 | A Resource attached to Federation F | State Admin opens it | State can edit/remove it; if Federation F later loses R6-View, F itself can no longer see that record, but State still can |

**Edge cases**

| # | Edge case | Required behaviour |
|---|---|---|
| EC-TP-20 | A Federation's R6-Add/Upload is revoked after it already has Resource records | Existing records stay owned by that Federation and remain visible to State; the Federation loses add/edit ability going forward — records go read-only to the Federation if R6-View is retained, or disappear from its view entirely if View is also revoked (FR-TP-14 pattern) |
| EC-TP-21 | A Resource's Sport is edited after creation (e.g. reassigned to a different sport) | No re-run of the dedup check — Sport isn't part of the (State, UserID) key (FR-TP-57) |

---

## 6. Non-Functional Requirements

| # | Category | Requirement |
|---|---|---|
| NFR-TP-01 | **Enforcement** | All grid, carve-out, self-approval, and routing checks (§5.2–5.4) shall be enforced server-side on every request, not only hidden/disabled in the UI — same standard as every other RBAC model in this product (AMS FR-RB-60 pattern). |
| NFR-TP-02 | **Live effect** | Grant changes, ceiling edits, and routing changes shall apply on the grantee's next request with no re-login and no cached permission set (mirrors AMS FR-RB-22). |
| NFR-TP-03 | **Auditability** | Every grant change (ceiling edit, Federation/Directorate grant edit, preset applied, achiever feature/unfeature, public-page toggle, R4 delegation change) shall be logged with actor, target, before/after values, and timestamp — same event-log discipline as AMS §11. |
| NFR-TP-04 | **Data integrity on upload** | Bulk upload validation (§5.5) shall be all-or-nothing at commit — no partial file ever half-ingests silently. |
| NFR-TP-05 | **Upload scale** | Template upload shall handle at minimum a few thousand rows per file without timing out the validation summary; large files should validate asynchronously with a progress indicator rather than blocking the request. |
| NFR-TP-06 | **Retention** | Deactivating a Federation, Directorate, or State follows deactivate-not-delete — records and grant history are retained, consistent with the deactivate-never-destroy principle used elsewhere in this product (AMS C4, BMS RBAC). |
| NFR-TP-07 | **Consistency with cross-tenant model** | The R1–R5 vocabulary and action set used here shall stay identical to the Stakeholder grid's, so a future capability added to one is a conscious decision to add to the other, not a drift. |

---

## 7. Open Points

| # | Item | Position taken |
|---|---|---|
| O-TP-01 | **Re-upload upsert key = Phone or Email (FR-TP-45).** | Carried over from the existing prototype's model, not newly decided in this conversation. **Confirm.** |
| O-TP-02 | **Template versioning tolerance (FR-TP-46).** | Assumed additive-only; no position taken on whether a column could ever be removed/renamed without breaking old uploads. **Confirm additive-only is the permanent rule.** |
| O-TP-03 | **Fallback approver mid-review handoff (FR-TP-33).** | Taken as "in-flight requests don't move." Alternative: force a handoff with notice to the requester. **Confirm.** |
| O-TP-04 | **Sport-wise Budget Pool split (P1 from the original meeting).** | Explicitly out of scope for this version — Budget Pool remains state-wide. Revisit if Pratish's ask needs a hard per-sport ceiling rather than sport-scoped requesting. |
| O-TP-05 | **Utilisation certificate, event-agnostic Long List.** | Both explicitly parked 2026-09-29 — not designed here. |
| O-TP-06 | **Directorate preset excludes R2/R3 by default (§5.2.2).** | Taken as a recommendation only, freely overridable per §5.2.1. If most real deployments end up manually adding R2/R3 to every Directorate anyway, the preset should change rather than leaving every state to repeat the same override. **Revisit after first few states are configured.** |
| O-TP-07 | **Does R6 Resources extend to the cross-tenant Stakeholder grid (national read-only access, §4.1)?** | Not extended in this pass — National Federation/Director get no Resources visibility by default. NFR-TP-07 requires this be a conscious choice, not drift; recorded here as the conscious choice. **Revisit if a national body asks to see state-level support-staff counts.** |
| O-TP-08 | **(State, UserID) dedup for Resources (FR-TP-57) depends on the same UserID-matching algorithm referenced for Athletes.** | That matching logic itself has never been formally specified anywhere in this repo — this PRD inherits the gap rather than resolving it twice. **Needs its own spec before either dedup rule can actually be built**, not just prototyped with a stand-in exact-match check. |
| O-TP-09 | **AMS independently defines an almost identical Support Staff subtype taxonomy** (`module_ams.md`: Coach, Physiotherapist, Biomechanist, Psychologist, Nutritionist, Doctor, Strength & Conditioning Coach) and explicitly states it belongs in ATOM's central user taxonomy, not inside any one module. | This PRD's Resource entity (§5.6) duplicates that taxonomy for this Lovable-prototype pass, deliberately — consistent with the "prototype before backend design" pattern used throughout this tool. Flagged as a **backend-unification risk**, not resolved here: if/when Team Prep moves off its own frontend-only data model, Resource and AMS's Support Staff need to converge onto one ATOM-owned taxonomy, not ship as two. |

---

**Related:** `module_gms_team_prep_org_permission_gaps.md` (gap analysis this PRD resolves) · `module_gms_team_preparation_e2e_flow.md` (dashboard/Team & Trials mechanics, unchanged) · `state_portal_lovable_prompt_extension_grants_achievers.md` (existing tranche/disbursement UI, reused as-is) · `state_portal_lovable_prompt_extension_national_rbac.md` (R1–R5 vocabulary source, Stakeholder model) · `state_portal_lovable_prompt_extension_permission_model_rework.md` (Lovable build prompt implementing this PRD)
