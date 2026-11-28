# Form Builder: Context for Module PMs (Integration Guide)

**Owner:** Shrey Prakash (PM, Form Builder)
**Audience:** Product Managers of ATOM modules (Grant Schemes, Workforce, Attendance, Digital Certification, Accreditation, Athlete Management, Membership, CMS, and future modules)
**Purpose:** Explain how Form Builder works and how your module consumes it as a shared platform service, without reading the 1,700-line PRD.
**Source of truth:** `form-builder-master-prd.md` (v0.1, 2026-09-16, *Tentatively Locked*) and `form-builder-frs.md` (2026-09-11). Section references (§) point to the PRD.
**Status legend:** **Locked** = decided. **Proposed** = recommended, not yet approved. **Open** = undecided. Anything not marked Locked should not be treated as a commitment.

---

## 1. The 60-second version

- Form Builder is a **Base Platform service**, in the same tier as RBAC, Notifications and Audit. It is not owned by or nested inside any module, including CMS (D-1).
- It owns the **design** of a form: fields, validation rules, formulas, timing, templates and versions.
- It never owns **submitted data**. Your module keeps its own submissions in its own database, with its own audit trail. Form Builder is a "reinforcer, not an owner" (D-3).
- Every module integrates the **same way**: one "Configure Form" CTA that opens Form Builder in place, pre-scoped to your entity (D-2).
- You never integrate separately with Flow Builder. If you need an approval chain, Form Builder's workspace hands off to it for you (§8).

---

## 2. Where it sits

```text
ATOM Platform
├── Base Platform tier
│   ├── RBAC / PBAC / ABAC
│   ├── Notifications
│   ├── Audit
│   └── Form Builder
│         ├── Validation Engine   (owned; includes Conditional Logic + Formula)
│         ├── Exception Engine    (owned)
│         ├── Time Engine         (owned)
│         └── [integration point] ──► Flow Builder (separate module, NOT owned)
│                                        └── Approval Chains (Proposed, see §6 below)
└── Modules (consume Form Builder identically)
      Grant Schemes · Workforce · Attendance · Digital Certification ·
      Accreditation · Athlete Management · Membership · CMS · future modules
```

**Why not inside CMS:** CMS runs on GrapesJS, and its "Form" component is presentational only (no required toggle, validation, submit destination, workflow, versioning or audit). Nesting would also put every module's transactional forms inside CMS's release and outage blast radius. See `cms-placement-brief.md`.

**Correction to the earlier mental model.** Some older docs, including the FRS, call "Workflow Engine" a fourth Form Builder engine. That was wrong (D-11). Form Builder owns **three** engines: Validation, Exception and Time. Workflow and approval chains belong to Flow Builder.

---

## 3. Ownership: who owns what

| Layer | Owns | Does not own |
|---|---|---|
| **Form Builder (platform)** | Field library, Validation / Exception / Time engines, template library, schema and versioning, the CTA/integration contract | Any module's submitted data; approval logic |
| **Your module** | Submitted data (system of record), domain entities (`Application`, `LeaveRequest`, ...), domain business logic | Field/validation/formula mechanics. You configure these through Form Builder and never reimplement them |
| **Flow Builder** | Process state transitions (Under Review, Approved, Rejected, ...) | Data capture |
| **Admin (your customer)** | Fields, rules, calculated fields, timing, template choice, with no engineering needed | The engine behaviour itself (cannot invent new formula functions) |

A **reporting mirror** feeds cross-module dashboards, for example a CPO view of form activity. It is a read-only copy and never the real record.

**Your Application entity is the glue.** It references a Form Builder submission (and its pinned schema version) and, if used, a Flow Builder chain state. Form Builder-side status (Draft or Submitted) never changes because of a Flow Builder decision (§22.5).

---

## 4. How a form is built and used (lifecycle)

```text
Your module screen → [Configure Form] CTA → Form Builder opens in place (pre-scoped to your scheme/entity)
   → pick a template (or start blank) → add fields, rules, formulas, timing
   → Test (simulation, no real data written) → Publish (pre-publish checks) → new version
   → Respondent opens form (web / mobile) → fills (autosave drafts) → Submit
   → Validation runs → [Flow Builder chain, if configured] → record lands in YOUR module's database
```

### Publish and version rules (Locked)
- Every publish creates a **new version**. Nothing is mutated in place.
- A submission stays pinned to the exact schema version it was submitted under. Later edits never retroactively change it (BR-07).
- **Pre-publish checks block publishing** if the form has a missing required config, a circular dependency, conflicting rules, a missing Lookup source or an empty title. Errors name the specific field (§33).
- **Unpublish** returns the form to Draft without deleting submissions.
- **Rollback** creates a new version and is never a silent restore.
- Field removal hides the field from new intake only, and stored data is kept. A renamed field changes the label only. A removed dropdown option leaves old answers intact.

### Preview, Test and Published modes
| Mode | Behaviour |
|---|---|
| Preview | Visual only, no rule evaluation |
| Test | Full engine simulation on disposable data, never written to real storage |
| Published | Real submissions, real audit, real workflow triggers |

---

## 5. What your module gets: the engines

### 5.1 Validation Engine (full in Phase 1)
- **Field library:** text, numeric (number, decimal, currency, percentage), identity, date/time, selection (incl. cascading, searchable), boolean, file, structured (table, repeatable group), display-only, and engine-backed fields (calculated, read-only, hidden, auto-populated, lookup, system-generated).
- **11 base data types** with strict legal operators, enforced **server-side** (e.g. "Between" is never offered on a Select or Boolean). Types are Number, Percentage, Currency (INR), Date, Single-Select, Multi-Select, Ranked-Select, Boolean, Verified Boolean, Text and Calculated.
- **Verified Boolean** carries a source tag (Self-Declared or DigiLocker-Verified).
- **Calculated (Formula) fields:** computed from other fields on the same form.
  - Built on **Formula.js** (Excel-compatible names such as `DATEDIF`, `DAYS`, `NETWORKDAYS`, `IF`). HyperFormula was rejected because it is GPLv3 (D-8).
  - Two build paths: predefined (e.g. age from DOB, days since or until a date, duration, split a total) or a custom Excel-style formula bar.
  - **The value freezes at submission** (BR-02). A blank optional source resolves to "not applicable", and any rule reading it **fails** (BR-03).
  - **Dependency tracking:** warns before deleting a field that other formulas or rules use, and blocks circular references.
- **Conditional Logic:** IF/THEN to show/hide, enable/disable, require, change options or skip pages. Conflicting rules are **blocked at publish**, never resolved by order (BR-05).
- **Execution model:** a dependency graph evaluated in topological order, the same model as Excel (§50).
- **Draft / autosave:** a Draft and a Submitted record are the same entity with a status flag. Full validation applies only at Submit. Autosave is debounced (about 2-3s), and failures are surfaced and never silently dropped.
- **File uploads:** reuses Grant Schemes' 17-check stack (magic-byte type verification, antivirus, duplicate hash, executable and embedded-JS rejection, server-generated filenames).
- **Accessibility:** WCAG 2.1 AA by default.
- **i18n-ready:** labels are stored as `{english, khasi, ...}` from day one. The translation feature itself comes later and will use IndicTrans2 (D-5).
- **Duplicate-submission rule (BR-06):** the uniqueness key scope is **module-configurable**.

### 5.2 Time Engine (thin in Phase 1)
Deadlines, application windows and correction-cutoff windows, enough to gate a form or step on a date. Holiday calendar, recurrence, working-day countdowns and TAT escalation are Phase 2.

### 5.3 Exception Engine (minimum in Phase 1)
Only the "Advisory step" bypass, where an Admin proceeds when an advisory reviewer hasn't responded, with the audit trail recording who had and hadn't. The full `ExceptionRequest` / `Attested Override` model and the threshold-proximity risk flag are Phase 2.

### 5.4 Template system (Locked, D-4)
- Templates start scoped to one **Project**. Any Project admin can promote one to **Industry-wide**.
- Templates **never cross an Industry boundary**, which matches ATOM's workspace-isolation rule.
- Duplicating makes a **frozen fork**, and all internal formula and rule references are rewritten to the new copy (BR-08).
- Every save creates a new template version.
- A template's lifecycle is independent of its Project, so archiving a Project doesn't remove its templates.

---

## 6. Workflow and approvals: integration with Flow Builder

**Current reality.** Flow Builder today is a sports-registration and quota module with fixed, system-defined nodes (Sports Setup → Registration Setup → Quota Setup → Registration & Nomination). It is **not** a generic workflow engine. The existing shipped integration is Registration Setup's "+Add Form", which redirects into Form Builder pre-scoped to a User Type/Sub-Type. That mechanic stays untouched.

**What modules like Grant Schemes need.** A generic, configurable approval chain with ordered steps, role binding, Required/Advisory per step, parallel/quorum, amount-threshold routing and severity-tiered routing. The six built-in shapes are Single Approver, Sequential Chain, Maker-Checker, Parallel/Quorum, Amount-Threshold and Severity-Tiered.

**Proposal (not yet approved; see `flow-builder-approval-chains-proposal.md`).** Add "Approval Chains" as a third, independent tab in Flow Builder, alongside Hierarchy Setup and Registration & Quota Setup, without touching either.

**Proposed workspace (D-12, pending Flow Builder confirmation).** Your configuration screen opens as one workspace with peer tabs and no forced order:

```text
Configure [Scheme / Process]
├── Fields & Rules  → Form Builder (Validation)
├── Timing          → Form Builder (Time)
├── Exceptions      → Form Builder (Exception)
└── Review Chain    → Flow Builder (Approval Chains)
```

**State contract.** Form Builder owns data capture (Draft, Submitted). Flow Builder owns process states (Under Review, Approved, Rejected, Returned, Resubmitted, Withdrawn, Closed). The form schema holds only a **pointer**: `workflowReference.flowBuilderChainId`.

**If you need approvals today.** Plan your module's approval design now, and check with the Flow Builder PM before committing to run on Flow Builder (see OQ-1 and OQ-2 in §10).

---

## 7. Integration contract: what your engineering team builds

The PRD defines the contract **conceptually** (§37), and endpoint names are not final. Your team needs to integrate against these capabilities:

| Capability | What it does |
|---|---|
| Form Schema retrieval | Returns the current published schema, or a specific version |
| Form Submission | Accepts a payload, runs the full execution order, returns pass/fail with named errors |
| Draft Save | Minimal validation floor |
| Validation (standalone) | Real-time field-level feedback |
| Formula Evaluation (standalone) | Live preview and "test with blank field" |
| Lookup | Search/paginate against a reference source, RBAC-aware |
| File Upload | Runs the 17-check stack, returns a storage pointer |
| Version Retrieval | Fetches a historical schema for displaying an old submission |
| Publish | Runs pre-publish validation, then commits a new version |
| Submission Status | Read-only; reflects Form Builder state and Flow Builder state where applicable |

### Form schema shape (conceptual, §39)
```json
{
  "form":    { "id": "", "title": "", "moduleAssociation": "" },
  "version": { "number": 0, "publishedAt": "" },
  "sections": [ { "id": "", "title": "", "visibilityRule": null } ],
  "fields": [ {
      "id": "", "type": "", "label": "",
      "validation":  [ { "operator": "", "value": "" } ],
      "formula":     { "mode": "predefined|custom", "expression": "", "dependsOn": [] },
      "conditional": { "showIf": null, "requireIf": null } } ],
  "rules":  [ { "id": "", "type": "", "targetFieldId": "", "severity": "" } ],
  "timing": { "opensAt": "", "closesAt": "", "correctionCutoffDays": null },
  "workflowReference": { "flowBuilderChainId": null }
}
```
Phase 2 additions (holiday calendar reference, recurrence) are designed to be **additive**, with no breaking change.

### Data model (conceptual, §38)
`Form → Form Version → Section → Field → (Validation Rule | Formula | Option)`. `Form Version → Submission → (Submission Version [pinned schema], Draft state, Attachments)`. Every mutation emits an **Audit Event**.

### Your module's responsibilities
1. Place the standard **Configure Form** CTA on the relevant admin screen, passing your entity context (module, scheme/process ID, Industry/Project scope).
2. **Persist submissions in your own database.** Store the form ID, the **pinned version number** and the submission payload (including frozen calculated values).
3. Own your domain entity and its link to the submission and (if used) a Flow Builder chain.
4. Handle submit results: surface named validation errors, and treat Draft and Submitted as a status flag on the same record.
5. Render historical submissions using **Version Retrieval**, not the latest schema.
6. Don't reimplement validation, formulas or timing. Don't add bespoke integration paths (assumption A-3 depends on this).

### Security and RBAC (Locked principles)
- Form roles are Form Creator, Editor, Publisher, Administrator and Module Administrator (scoped to your module). Respondent and Reviewer are scoped to their own or assigned submissions (§29).
- Enforcement is **server-side and default-deny**. A hidden button is not a security boundary.
- Authentication reuses ATOM's existing session (assumption A-1).
- **Audit:** every event records actor, timestamp, previous and new value, version and reason. It is non-editable by any role, including Form Administrator, because of CAG exposure (§30).

---

## 8. Integration checklist for a module PM

- [ ] Identify which of your flows need a form: intake, application, correction request, revoke/reissue, registration.
- [ ] Name your **entity** (the thing a form is attached to) and the unique key for duplicate-submission checks.
- [ ] List fields that need **calculated values** and any eligibility thresholds. Check whether any need conditional or nested rules (not available until Phase 1.5).
- [ ] List **time constraints** (windows, cutoffs). Confirm whether Phase 1's thin Time Engine is enough or you need Phase 2 features.
- [ ] Decide if you need an **approval chain**. If so, check its status with the Flow Builder PM (see §6).
- [ ] Define your **roles** and map them to Form Builder RBAC.
- [ ] Decide what a **correction** means for you, given that submissions are version-pinned.
- [ ] Identify **Lookup / reference data** sources and their access rules.
- [ ] Confirm your **retention and deletion** requirements. This is currently open (OQ-11).
- [ ] Agree on data you want in the **reporting mirror**.
- [ ] Review the **template** you will start from, and whether it should be promoted Industry-wide.

---

## 9. Phasing: what you can rely on and when

| Phase | Scope |
|---|---|
| **Phase 1 (MVP)** | Validation Engine in full (calculated fields, drafts, accessibility, i18n-ready labels) · integration/CTA hand-off to Flow Builder · Time Engine thin (deadlines, windows, cutoffs) · Exception Engine minimum (Advisory bypass) · template system |
| **Phase 1.5** | Conditional/nested validation (decision-table model), e.g. a 55% threshold for general category but 50% for a reserved category |
| **Phase 2** | Full Exception Engine (ExceptionRequest, Attested Override, threshold-proximity flag) · full Time Engine (shared Holiday Calendar, recurrence, working-day countdowns, TAT escalation, reminders) |
| **Future / research** | Aggregate/History Engine · payment collection fields (PCI weight) · structured Address/Phone · offline runtime |

**Explicitly not built:**
- Cumulative or historical calculations ("remaining leave balance", "amount remaining after tranches") belong to the future Aggregate/History Engine, **not** the Formula Engine (D-14).
- LMS graded assessments (quizzes, grading) are out of scope (D-6).
- There is no cross-module calendar dashboard, because no evidence supports one.
- Form Builder does not claim fraud prevention. Formulas prevent *inconsistent* declarations, not *false* facts (D-7). The threshold-proximity flag in Phase 2 is the practical mitigation.

---

## 10. Open questions that may affect your integration

| ID | Question | Why it matters to you |
|---|---|---|
| OQ-1 | Does Workforce's approval hierarchy actually run on Flow Builder, given its sports/quota scope? | Affects any non-sports module planning approvals |
| OQ-2 | Will Approvals Chains be approved by the Flow Builder owner, and as a tab or a separate module? | Gates the Review Chain tab |
| OQ-3 | Does an in-progress Draft complete against the old or new schema when a new version is published? | Affects long-running applications |
| OQ-4 | What does a respondent see if a form is unpublished mid-fill? | Respondent UX |
| OQ-6 | Can Approval Chains be embedded as a tab in another module's shell? | Determines how the shared workspace is built |
| OQ-7 | Draft conflict when opened on two devices | Not resolved |
| OQ-8 | Numeric performance and API targets | Not yet validated; the proposed field-feedback target is sub-300ms |
| OQ-11 / 12 | Data retention and deletion policy; bulk export access control | Needs legal and compliance input |
| OQ-13 | Can Industry admins author platform-tier templates? | Template governance |

---

## 11. Key decisions (for reference)

D-1 Form Builder is a Base Platform service, not inside CMS · D-2 one identical CTA for every module · D-3 module owns submitted data · D-4 template scoping, never cross-Industry · D-5 IndicTrans2 for translation · D-8 Formula.js · D-10 duplicate rewrites references · D-11 Workflow belongs to Flow Builder · D-12 shared peer-tab workspace (Proposed) · D-14 Formula and Aggregate engines are separate. The full log, with rationale and alternatives, is in PRD §62.

---

## 12. Further reading and contacts

| Need | Document |
|---|---|
| Full spec (all sections) | `form-builder-master-prd.md` |
| Plain-language Phase 1 scope | `form-builder-frs.md` |
| Per-module evidence | `use-cases-by-module.html` |
| Placement rationale | `cms-placement-brief.md`, `where-form-builder-lives.html` |
| Flow Builder proposal and workspace model | `flow-builder-approval-chains-proposal.md`, `form-builder-flow-builder-integration.md` |
| Form Builder questions | Shrey Prakash |
| Flow Builder questions | Abhijeet (ATOM PM, Flow Builder owner) |

*This document summarises a Tentatively Locked PRD (v0.1). Technical contracts are conceptual until engineering validation, and anything marked Proposed or Open should not be treated as a commitment.*
