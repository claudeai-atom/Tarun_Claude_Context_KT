# Functional Requirements Document (FRD)
## Standalone AMS — Nutrition Flow

| | |
|---|---|
| Version | 1.3.1 draft |
| Changes in 1.3.1 (2026-12-05) | Added **§0 "How nutrition works now"**, a plain-language summary of the flow as built in the prototype after prompt 08f. Two code-checked clarifications: (1) a coach **support request** (athlete has no Nutritionist) goes to **Admin**; a coach **review request** (athlete already assigned, UC-C4) goes to the Nutritionist's **Requests** page. (2) **No cooldown** on re-sending a request: REQ-07 changed, D3 retired |
| Changes in 1.3 (2026-12-04) | PM-54 round 2 (after screen review). (1) **No consent in the app**: access = an active nutrition assignment only; athlete consent screen, Not now and Withdraw removed; consent is collected offline by the centre and Admin records an informational "Data consent on file" (UC-AD7, CON-08); CON-01/02/04/06 and UC-A2/A3/A9 superseded; L1 replaced with the DPDP text. (2) **Allergies never block**: "Allergies not confirmed" is an amber warning; a known allergen in a plan needs the Nutritionist's **"Reviewed" tick** before that plan publishes (SAF-01). (3) **Check-up and Targets optional**: the 5-step lock becomes tabs **Overview · Plan · Follow-up · Assessment**; no tab is disabled; the stage is a *next best action*, not a lock (§3.4). (4) **Metric units and pickers everywhere**, no kcal (§4.11). (5) **Templates under the Nutrition nav group** (Athletes, Requests, Templates). (6) **Ad-hoc body measure** from the check-up, published to the Sports Science Library (UC-N13, CHK-05/06). (7) **Squad plan** with conflict rules C2 to C13 and Skip as the default (UC-N14, UC-N15, §4.12). Coach requests go straight to Admin (REQ-06). Use cases, worked example, permissions, data, edge cases and tests updated; superseded rows are marked, not deleted |
| Changes in 1.2 (2026-12-04) | PM-54 simplification. (1) **Multi-assign**: one Nutritionist to several rosters and athletes in one action (ASN-01). (2) **No guardian consent**: every athlete accepts in-app whatever their age; CON-03 and CON-05 removed; age still drives under-18 target rules; minors consenting in-app needs legal review (L1). (3) **No template approval**: the Nutritionist creates, edits and retires; status Active/Retired (TPL-02/03, §5, §13). (4) **Rosters visible to the Nutritionist**: list grouped by roster plus "Individually assigned". (5) **Simpler assignment**: live roster coverage, no join prompts, athletes already covered by another Nutritionist are skipped and named before saving; Skip/Replace removed (ASN-02, 04, 05, 08 to 12); D13 and D14 retired; D6 retired; D15 added. (6) **Separate screens per stage** (§3.4). (7) **Use cases** added (§3.5): who does what and why, for each role, plus a worked example. Edge cases and tests that named guardian consent, re-consent at 18, join prompts, Replace or approval are updated or marked superseded |
| Changes in 1.1 (2026-12-02) | **Multi-roster conflict rule** added: an athlete can belong to several rosters, so a roster assignment is a way of selecting athletes, not ownership; one active Nutritionist per athlete; overlap preview with Skip (default) / Replace / Cancel; individual beats roster, earlier roster wins; handover on replace; no automatic transfer (FR-NUT-ASN-05, 08 to 12, EC-02, EC-03, EC-73 to 78, AT-NUT-49 to 55, D4, D13, D14, L2/L7 notes). Rule is a model proposal; Skip as default and handover access to earlier records await PM confirmation |
| Date | 2026-12-04 |
| Audience | Development, QA, Design, Product |
| Status | **Draft.** Locked items are PM decisions (tag **[PM]**). Items tagged **[D#]** are proposed defaults awaiting confirmation (section 15). Items tagged **[L#]** are parked legal and compliance flags (section 14). Not reviewed by a sports nutritionist, doctor or lawyer. |
| Built from | `nutrition_flow.md` v0.2 (itself derived from Shrey's nutrition context, INT-13), `FRS_flow1_training_and_attendance.md`, `wellness_and_rpe.md`, `onboarding_and_rbac.md`, `sources_register.md` |
| Prototype prompts | `prototype/prototype_update_prompt_08a` to `08f` (08f = round 2: no consent, open flow, body measure, metric units, squad plans) |

**Reading this document:** "shall" is a requirement. Every requirement has an ID (`FR-NUT-<area>-nn`) for tickets and tests. Where this document and an older nutrition note differ, **this document applies**. Wherever Standalone already has a feature, this document **reads it and does not rebuild it** (section 1.4).

---

## 0. How nutrition works now (summary, v1.3)
Plain-language summary of the flow as built in the prototype (prompt 08f, applied 2026-12-04). Requirement IDs in section 4 are the detailed source; where this summary and section 4 differ, section 4 applies.

**Nutrition starts with a Nutritionist assignment.** There is no in-app consent; once an athlete is assigned, their Nutritionist can work with them straight away.

### 0.1 Getting an athlete to a Nutritionist
- **Admin assigns** one Nutritionist to several rosters and/or individual athletes in one go (ASN-01).
- **Roster coverage is live.** A new member is covered at once, and someone who leaves drops off, with no prompts (ASN-02, 03).
- **One Nutritionist per athlete.** An individual assignment beats a roster one. Example: Tanvi is Farah's athlete even though she's in Nandini's badminton roster (ASN-05, 09).
- **Requests:**
  - A coach or athlete can request nutrition support for an athlete who has no Nutritionist. The request goes to **Admin**, who assigns or declines it.
  - When a coach requests for an athlete, the athlete gets a read-only notice that the coach asked.
  - There is no accept or decline step for the athlete and no cooldown on re-sending (REQ-06, 07).
  - For an athlete who already has a Nutritionist, a coach's **review request** lands on the Nutritionist's **Requests** page (UC-C4).
- **Data consent on file:** Admin can tick this per athlete. It only records that the centre holds signed consent offline, and nothing in the app waits on it (CON-08).

### 0.2 Athlete side
| Stage | What the athlete sees |
|---|---|
| Not assigned | Nutrition support isn't set up yet; the athlete can request it |
| Starter form | Food preference, allergies, foods to avoid, routine, supplements; **"Skip for now"** allowed |
| Waiting | Shown until a plan is published |
| Active | **Today, Week, About me**, in metric units throughout. About me has a read-only **"Who sees your nutrition data"** card, with no buttons |

### 0.3 Nutritionist side (Nutrition: Athletes · Requests · Templates)
**Athletes** lists the Nutritionist's athletes grouped by roster, with an allergy warning chip where allergies are unconfirmed. Opening an athlete shows four tabs, and **none is locked**:

| Tab | What's there |
|---|---|
| Overview | The next step ("Create a plan", "Draft plan" or "Following plan"), allergies and food preference with **Confirm allergies**, latest body mass with a chip if it is over 30 days old, **Record body measure**, and the nutrition profile. Only nutrition data appears here; the full athlete profile is under the global Athletes nav |
| Assessment | Check-up and Targets, **both optional**. Targets use metric units; g/kg units work only once a body mass is on record |
| Plan | Build from a template, copy an existing plan, or start blank. Meal timing uses pickers and food amounts are metric. A **"Reviewed for X"** tick clears an allergen conflict. Publishing creates a new version |
| Follow-up | Logs and action cards, plus training context, read-only |

- **Unconfirmed allergies** are a warning, not a blocker.
- **Record body measure:**
  - Saves and publishes straight to the Sports Science Library as an **"Ad hoc"** result, visible to staff and the athlete.
  - The person who recorded it, or an Admin, can correct or void it within 7 days.

### 0.4 Squad plans (bulk)
"Apply squad plan" (from a roster header or from a template) takes four steps:
1. **Athletes:** pick rosters and tick athletes.
2. **Templates:** one template per day type, plus a goal and dates.
3. **Preview:** each athlete gets one of four results:
   - **Ready.**
   - **Needs fix:** an allergen clash, no template for their food preference, or a failed publish check.
   - **Skipped:** the athlete already has a plan. Skip is the default and can be switched to Replace. A plan someone edited by hand is only included if ticked.
   - **Excluded:** covered by another Nutritionist, or not assigned to this Nutritionist.
4. **Confirm:** "Publish ready ones" or "Save all as drafts". Needs-fix athletes always stay as drafts, with a **Fix** link.

Each athlete still gets **their own plan**, tagged with the squad batch and the template version it came from. When a template changes, Templates shows **"n plans use the previous version — Update plans"**. Updating changes the linked plans and skips any hand-edited plan, naming it (§4.12).

### 0.5 Who sees what
| Role | Sees |
|---|---|
| Nutritionist | Full working view, **assigned athletes only**. The Nutrition tab on the athlete profile is view-only, with **"Open in Nutrition"** |
| Coach | A limited view of their own athletes' nutrition status (setting chosen by Admin) |
| Admin | A privacy summary (counts only), the assignments, and the data-consent record; never diet, plan or starter-form content |
| Athlete | Their own plan, logs and profile; who sees their data |

---

## 1. Overview

### 1.1 Purpose
Let an Admin-assigned Nutritionist support athletes with a published, reasoned diet plan, and let athletes follow it with a light meal check, without changing the Medic or injury flows, and without ever turning food data into a score, a rank or a selection input.

### 1.2 Goals
1. A Nutritionist can go from "assigned athlete" to a **published plan** without being locked into steps (check-up and targets are optional), with allergy safety checks: an allergen in a plan needs a "Reviewed" tick before publishing; unconfirmed allergies show a warning and never block [PM-54 r2]. One plan or a **squad plan** for many athletes at once.
2. An athlete sees a clear plan, logs meals in a few taps, and is never shown calories, streaks or comparisons.
3. A coach sees a **limited** follow-up view that supports the athlete without exposing private nutrition information.
4. Every access, change and decision is traceable.

### 1.3 Scope
**In scope:** nutrition support requests; Admin assignment; an informational offline-consent record ("Data consent on file"; no in-app consent since v1.3); starter form; nutrition profile; Nutrition check-up; trends and review prompts; targets with reasons; reference values; templates; plans and versions; squad plans (one template set applied to many athletes); ad-hoc body measure from the check-up (published to the Sports Science Library); metric units and pickers; publish safety checks; meal check logging; action cards; coach limited view; Admin settings and counts; notifications; audit.

**Out of scope for v1** (all parked, see `nutrition_flow.md` §10):
| Item | Reason |
|---|---|
| **Any change to the Medic, injury or return-to-play flows** (Medic review of plans, diet instruction, pause, hide, referral, lab sharing) | PM decision 2026-12-02; **clinical review flow parked** |
| Food logging with calories, nutrient values, food database, recipes | Needs food-data permission [L4]; calorie display would be adult-only |
| Supplements and medical report upload | Needs Medic ownership and anti-doping rules [L8] |
| Athlete–Nutritionist chat, announcements, group chat | Needs safeguarding policy [L8] |
| Questionnaires (ADI, NSKQ, LEAF-Q, LEAM-Q), menstrual health fields | Licences and review [L9] |
| Physiotherapist and Psychologist nutrition panels | Care-team scope open (O-P10) |
| Due dates, timers, overdue states, working-day settings | Removed by decision [SHREY D18] |
| Photo AI, barcode, wearables, calories burned, automatic energy equations | Not built |
| Guardian screens | Guardian removed from all flows (PM-05) |
| Use of any nutrition data for selection, ranking, attendance or punishment | Never |

### 1.4 Reuse, not rebuild
| Need | Existing source | How this flow uses it |
|---|---|---|
| Daily wellness | Hooper check (`wellness_and_rpe.md` v0.2) | Read items and index; **no new check-in** |
| Training load | Session RPE and load = RPE × minutes (coach-entered) | Read load only; **never converted to calories**; no athlete effort rating |
| Availability | Fit / Restricted / Unfit and permitted activity (Medical flow) | Read only |
| Sessions, attendance, day type | Training and attendance flow | Read only; day type suggested from the calendar |
| Body measurements | Anthropometry, Sports Science Library (PM-34, 35, 47) | Read published values; no re-entry. Since v1.3 the Nutritionist may **record** a new body measure from the check-up; it is saved by the Sports Science Library as an **Ad hoc** result (origin "Ad hoc · Nutrition"), not stored in nutrition (UC-N13) |
| Athlete age | Date of birth captured at onboarding; full date of birth visible only to Admin and the athlete, others see age (PM-45) | Under-18 decided from onboarding age; **no unknown-age case** [PM] |
| Roles | 12 fixed roles incl. Nutritionist, role switcher | Reuse |
| Staff-to-roster assignment pattern | Admin dashboard assign controls | Reuse for Nutritionist assignment |
| Audit and access log; `medical` data class | RBAC and medical specs | Reuse |
| Design system and shared components | Prototype 07a | Reuse (prompt 08d) |

---

## 2. Users and roles

| Role | Part in this flow |
|---|---|
| **Admin** | Assigns the Nutritionist to rosters and athletes (several in one action); handles support requests; sets the coach view and meal-logging settings; sees counts only. No template rights. Records **"Data consent on file (collected offline)"** per athlete, informational only (UC-AD7). **Never sees diet, plan, starter form or message content.** |
| **Nutritionist** | Works only with assigned athletes (an active assignment is the only access rule, §3.1). Reviews starter forms, confirms allergies, runs check-ups and records body measures (optional), sets targets (optional), builds and publishes plans one at a time or as a squad plan, writes action cards, hides an athlete from the coach, creates, edits and retires templates (no approval step). Works from the **Nutrition** nav group (Athletes, Requests, Templates); sees assigned athletes grouped by roster. |
| **Athlete** | Fills the starter form (or skips it for now), follows the plan, logs meals, requests support. **No in-app consent step** since v1.3 (consent is collected offline by the centre). |
| **Coach** | Requests support; sees the limited follow-up view for own athletes; marks action cards done; asks for a review. |
| **Medic** | **No nutrition role in v1.** |
| Physio, Psychologist, S&C, Biomechanist, Analyst, Team Manager | None. Psychology notes are never shared. |
| **Guardian** | Not a user type (PM-05). No guardian consent step in the app (PM-54); guardian consent for minors is collected offline by the centre (L1). |

**"Own athletes" for a coach [D1]:** an athlete who is a member of a roster the coach is attached to, or who is in a session the coach supervises (the existing rule for coach scope; to be confirmed against `dashboards_admin_coach.md`).

---

## 3. Core concepts and states

### 3.1 Access rule (the master gate)
The Nutritionist can open an athlete's nutrition data only when **both** hold: the athlete has an **Active assignment** covering them for this Nutritionist (roster or individual, not ended; effective coverage, ASN-05) and the athlete is active in the system. Either missing: the athlete is not in the Nutritionist's list and no data is shown. **Access = assignment only** [PM-54 r2]. An assigned athlete is always openable; the list shows a *next best action*, never a lock.

*Superseded in v1.3:* "Consent = Given" was part of this gate in v1.0 to v1.2, with a "Consent pending" state. Consent is now collected offline by the centre; Admin records "Data consent on file" (CON-08), which is informational and gates nothing.

```mermaid
stateDiagram-v2
  [*] --> NoSupport
  NoSupport --> Requested: athlete or coach sends request
  Requested --> Active: Admin assigns
  Requested --> NoSupport: Not taken forward / Already covered
  NoSupport --> Active: Admin assigns directly
  Active --> Ended: end date passes, athlete leaves roster, assignment removed
  Ended --> Active: Admin assigns again
```

### 3.2 States by object
| Object | States | Notes |
|---|---|---|
| Request | Waiting, Assigned, Not taken forward, Already covered | One open (Waiting) request per athlete |
| Assignment | Active, Ended (display "Ends soon" within 14 days **[D2]**) | Roster or individual, mandatory end date |
| Consent | *Superseded in v1.3* (was Pending, Not now, Given, Withdrawn) | No in-app consent [PM-54 r2]. Replaced by **Data consent on file**: Recorded (by, date) / Not recorded; set by Admin; informational only, read by nothing as a gate (CON-08; L1) |
| Starter form | Not started, Skipped for now, Draft, Submitted | Optional; the athlete may "Skip for now" and return later. Athlete edits until the Nutritionist opens the check-up |
| Allergy record | Not yet confirmed, Confirmed (date, by) | "Not yet confirmed" shows an amber warning; **never blocks** [PM-54 r2] |
| Check-up | Draft, Submitted | Optional, never required before a plan [PM-54 r2]. Versioned form; submitted check-ups are read-only |
| Target | Active, Superseded | Optional. Every change keeps history. Structured value and metric unit (§4.11) |
| Template | Active, Retired | Saved templates are Active at once; an edit bumps the version; no approval [PM-54] |
| Plan | Draft, Published, Ended | Versioned; "Review pending" and "Customised" are flags, not states. A plan may come from a squad plan batch |
| Squad plan row | Ready, Needs fix, Excluded (preview); Published, Draft, Skipped, Excluded (outcome) | One row per athlete (§4.12) |
| Plan meal | Normal, Do not follow | Set by a new allergy; cleared only by the Nutritionist |
| Meal check | Had it, Partly, Missed, No data | No data is the default |
| Action card | Open, Done, Expired (past its valid-to date) | Expired is display only |
| Coach view setting | Off, Follow-up only, Plan and follow-up | Default **Plan and follow-up** [PM] |
| Hide from coach | Visible, Hidden | Private reason |

### 3.3 End-to-end journey
```mermaid
flowchart TD
  A[Athlete/Coach: Request support - optional] --> B[Admin: Requests list, oldest first]
  B -->|Assign| C[Admin: Assign Nutritionist to rosters and/or athletes + end date]
  B -->|Not taken forward / Already covered| Z[Requester sees status only]
  C --> G[Access open: assignment only]
  G --> H[Athlete: Starter form - skippable]
  G --> I[Nutritionist: reviews form, confirms allergies - warning only]
  H --> I
  I -.optional.-> J[Nutritionist: Nutrition check-up, record body measure]
  I -.optional.-> K[Targets with reasons]
  J -.-> K
  I --> L[Plan from template/copy/blank, or squad plan]
  K --> L
  L --> M{Publish checks pass? allergen clash needs Reviewed tick}
  M -->|No| L
  M -->|Yes| N[Publish plan version]
  N --> O[Athlete: Today and meal check]
  O --> P[Nutritionist: log review, action cards, follow-up]
  P --> Q[Coach: limited view, marks cards done]
  P --> R[New plan version or end plan]
```

### 3.4 Screens per role [PM-54]
Neither the Nutritionist nor the Athlete gets one long scrolling page. Since v1.3 nothing is locked behind an earlier step [PM-54 r2]: the athlete's stages are Not assigned → Starter form (skippable) → Waiting for plan → Active; the Nutritionist works in tabs, and check-up and targets are optional at any time.

| Role | Screens |
|---|---|
| Admin | Nutrition page with a summary strip (Requests waiting, Athletes covered, Athletes with a published plan; under 5 shows "Fewer than 5") and three tabs: **Assignments** (one card per Nutritionist: rosters and individual athletes, each with end-date chip and End), **Requests** (Assign / Decline with reason; coach requests arrive here directly), **Settings** (coach view, meal logging, metadata-only access log). On the athlete row/detail: toggle **"Data consent on file (collected offline)"** with recorder and date, labelled informational (CON-08). One **Assign Nutritionist** dialog: Nutritionist, rosters, athletes, end date with 1/3/6-month presets, live "Covers n athletes" and skipped names. *(The v1.2 "Athletes who accepted consent" count is superseded.)* |
| Nutritionist | **Navigation:** one collapsible group **Nutrition** with **Athletes**, **Requests**, **Templates** (the separate top-level "Nutrition queue" and "Templates" items are removed); breadcrumbs Khelo Tech › Nutrition › {child}. The global **Athletes** nav item stays and is the only route to an athlete's overall profile. **Nutrition › Athletes:** list grouped by assigned roster then "Individually assigned"; each row shows the **next best action** (Create a plan; Review and publish the draft plan; Check meal logs and follow-up) and warning chips (e.g. amber "Allergies not confirmed"); a roster header action **Apply squad plan**; an assigned athlete with no plan in a roster that had a squad plan shows "Needs plan" with **Apply squad plan** (C11). **Athlete workspace** (inside Nutrition) with tabs **Overview · Plan · Follow-up · Assessment**, none disabled: **Overview** = one "Next" card with a single primary button, warning chips (e.g. "Allergies not confirmed" with "Confirm allergies"), the **nutrition profile only** (allergies, food preference, starter-form answers, latest body mass with date, "Record body measure" when missing or stale) and plan status; no general athlete-profile data (training load, wellness, attendance, injury or medical, psychology, other test results) and no "View full profile" link; header shows name, roster, age, assignment end date, plan status chip. **Plan** (publish checks, Reviewed tick for allergen clashes). **Follow-up** (review prompts, weight-change limit, logs and action cards). **Assessment** = Check-up and Targets sub-sections, both optional. **Requests** = the Nutritionist's review prompts and follow-ups due (coach requests go to Admin); selecting a row opens the athlete **inside Nutrition › Athletes, never the athlete profile**; Back is labelled "Requests" and returns there. **Templates** (Apply to athletes; "Update plans" banner after a new version). **Athlete profile → Nutrition tab** stays **view-only** for the Nutritionist: plan status and warning chips, with **"Open in Nutrition"** as the only action; no consent state. |
| Athlete | One screen per stage: **Not assigned** (read-only coach-request notice, request support), **Starter form** (skippable: "Skip for now"), **Waiting for plan** (read-only answers, edit until the check-up opens), **Active** (Today, Week, About me). About me holds a read-only **"Who sees your nutrition data"** card (Nutritionist name; what they see: plan, meal logs, allergies, body measures; what the coach sees, from the Admin coach-view setting); no buttons. All amounts and times are metric (§4.11). *Superseded in v1.3:* the Consent screen (Accept / Not now), Withdraw consent, and the "Agree" step of the setup header. |

### 3.5 Use cases: who does what, and why
Each use case names the actor, what they do, why they do it, what starts it, where in the app it happens, and what changes as a result. The use cases are listed in the order they occur in the journey (§3.3). Requirement IDs are in section 4.

#### Admin (centre operations; never sees nutrition content)
| ID | Admin does | Why | Trigger | Screen | Result | Ref |
|---|---|---|---|---|---|---|
| UC-AD1 | Assigns one Nutritionist to several rosters and athletes, with an end date | The centre has limited Nutritionist time. Covering a whole squad before a season or camp in one step saves effort and makes it clear who is responsible for which athlete | New season or camp, a new Nutritionist joins, or a request is approved | Assignments → Assign Nutritionist | Assignments are created. Covered athletes are workable by the Nutritionist at once (access = assignment, v1.3). Athletes who already have a Nutritionist are skipped and named | ASN-01, 05, 08 |
| UC-AD2 | Decides a support request: Assign or Decline with a reason | Requests compete for the same limited capacity, so someone accountable must decide. The requester gets a clear status | An athlete or coach sends a request | Requests tab | Assign opens UC-AD1 with the athlete preselected. Decline closes the request with a reason; the requester sees the status only | REQ-04, 05 |
| UC-AD3 | Ends an assignment early | The contract or camp ends, the athlete leaves, or the Nutritionist's workload is rebalanced | Staffing or roster change | Assignments → End | The Nutritionist loses access at once. The athlete's plan shows "Review pending" | ASN-03, 06 |
| UC-AD4 | Sets the coach view (Off, Follow-up only, Plan and follow-up) | The centre decides how much a coach should see to support an athlete without exposing private information | Centre policy or a safeguarding review | Settings | All coach nutrition screens change at once | CRD-01, 07 |
| UC-AD5 | Sets the late meal-entry window and the default coverage limit | Logging rules should match the centre's routine (for example hostel mealtimes) | Setup | Settings | New values apply to all athletes | ADM-01 |
| UC-AD6 | Reads the coverage counts | To report to management or funders how many athletes are supported, without seeing anyone's data | Monthly review | Summary strip | Counts only; any group under 5 shows "Fewer than 5" | ADM-02 |
| UC-AD7 | Records offline data consent: ticks "Data consent on file (collected offline)" for an athlete | The law (DPDP Act 2023) expects verifiable consent, and a guardian's for minors. The centre collects it on paper or another offline process; the app only notes that it is on file so staff can check. It never opens or closes access | The centre receives a signed consent form | Nutrition → athlete row or detail | Recorded with recorder name and date; labelled informational; audited. Nothing reads it as a gate | CON-08, AUD-01 |

#### Nutritionist (does the clinical-style work, only for assigned athletes)
| ID | Nutritionist does | Why | Trigger | Screen | Result | Ref |
|---|---|---|---|---|---|---|
| UC-N1 | Opens Nutrition › Athletes, grouped by roster | To see the whole caseload at a glance and who needs action today, squad by squad | Daily start of work | Nutrition › Athletes | Each row shows the next best action and warning chips; every assigned athlete opens (no locks) | §3.4 |
| UC-N2 | Reviews the starter form and confirms allergies | A missed allergy in a published plan is the most serious safety risk. Confirming makes a named person responsible | The athlete submits the starter form, or the amber "Allergies not confirmed" chip | Athlete → Overview | Allergies are marked Confirmed with date and name. The warning chip clears. Unconfirmed allergies never block publishing (v1.3) | SFM-06, SAF-01 |
| UC-N3 | Fills the starter form on the athlete's behalf | Some athletes have no phone or have reading difficulties; support must not depend on the app | The athlete cannot use the app | Overview → Fill or edit starter form | Every field records who entered it and when | SFM-05 |
| UC-N4 | Runs a Nutrition check-up (Intake, Follow-up, Pre-competition, Injury, Annual) | To understand the problem before advising, and to record the reasoning as What / Because of / Shown by, with goals | First contact, injury, competition coming up, or review date. Optional; never required before a plan | Assessment → Check-up | Versioned check-up. Athlete edits to the starter form lock | CHK-01 to 04 |
| UC-N5 | Sets targets, each with a reason | Professional judgement must be traceable. The app never calculates or suggests values | After the check-up, or any time. Optional | Assessment → Targets | Target history is kept. Under-18 limits are enforced. Values use metric unit selects; g/kg units need a published body mass | TGT-01 to 05 |
| UC-N6 | Creates, edits or retires a template | Many athletes on a squad need a similar day plan. A template saves rebuilding the same meals, and no one else has to approve it | New squad or day type, or a menu change | Nutrition › Templates | Active templates can be used in plans at once. An edit becomes a new version; published plans keep their own copy | TPL-01 to 03 |
| UC-N7 | Builds and publishes the plan (from a template, a copy or blank) | To give the athlete clear daily guidance around training. The publish checks stop unsafe or unreasoned plans | Any time after assignment (check-up and targets optional) | Plan | A plan version is published and the athlete sees it with "What changed". An allergen clash needs the "Reviewed" tick first | PLN-01 to 06, SAF-01, 02, 06 |
| UC-N8 | Reviews meal logs and plan-followed figures | To see whether the plan works in real life and adjust it, without counting calories | Weekly review or a review prompt | Follow-up | Coverage and plan followed shown separately; "Not enough data" below the coverage limit | LOG-03, 04 |
| UC-N9 | Acts on a review prompt (new allergy, injury, missed logs, review date passed, weight change beyond limit) | Things change between check-ups. The prompt asks a person to look and never changes data itself | System prompt (Requests or Follow-up) | Follow-up | Open leads to the right step; Dismiss is recorded | TRD-02, SAF-04 |
| UC-N10 | Creates an action card or marks the athlete "Needs a reminder" | A short behaviour nudge (for example "Water bottle at every session") that the coach can reinforce at practice | After a log review | Follow-up | The coach sees the card or the phrase only | ACT-01, 02 |
| UC-N11 | Hides an athlete from the coach (private reason) | Sensitive situations, such as a possible eating concern or the athlete's own wish, need extra privacy | The Nutritionist's judgement | Follow-up | The coach sees "Not available" | CRD-06 |
| UC-N12 | Publishes a new plan version or ends the plan | Training phase changes (competition, travel, injury), or support ends | Review or event | Plan | A new version, or Ended with a reason. Nothing ends automatically | PLN-04, 05 |
| UC-N13 | Records a body measure (e.g. body mass) from the check-up | The check-up and g/kg targets need a current body mass, and waiting for a testing round would stall the work. One record in the Sports Science Library avoids a second copy | Body step shows "No body measures from Sports Science Library", or the latest body mass is more than 30 days old | Assessment → Check-up → Body step, or Overview profile summary → **Record body measure** | Saved and **published** to the Sports Science Library as an **Ad hoc** result (source Nutrition check-up), visible to staff and the athlete; the table and g/kg units refresh. The check-up never waits for it ("Not available" allowed) | CHK-05, 06 |
| UC-N14 | Applies a squad plan: one template per day type to many athletes at once | A squad on the same programme needs similar plans; building 20 plans one by one wastes time and invites mistakes | New season, camp or phase; a new roster assignment; a later joiner | Nutrition › Athletes roster header → Apply squad plan, or Templates row → Apply to athletes | One plan per athlete. Preview shows Ready / Needs fix / Excluded with reasons; athletes with a plan are **Skipped by default**; Ready ones publish (or all save as drafts); Needs fix become Drafts. Summary "Published n · Drafts to fix n · Skipped n · Excluded n" | SQD-01 to 08 |
| UC-N15 | Updates plans from a newer template version | A menu change should reach every plan built from that template without re-applying it by hand | After saving a new version of a template used by plans | Templates → banner "{n} plans use the previous version — Update plans" | A new plan version for each plan that is not customised; customised plans are skipped and listed in the confirm dialog | SQD-09 |

#### Athlete (owns their data; one screen per stage)
| ID | Athlete does | Why | Trigger | Screen | Result | Ref |
|---|---|---|---|---|---|---|
| UC-A1 | Requests nutrition support | They feel tired, have an allergy or special diet, have a competition or travel coming, or are injured, and want expert help | No Nutritionist assigned | Not assigned | A Waiting request goes to Admin | REQ-01 to 03 |
| UC-A2 | *Superseded in v1.3 (now a notice only):* reads the read-only notice "Coach {name} requested nutrition support for you." | The athlete knows a request was made about them | A coach sent a request | Not assigned (notice) | No Agree / Not now; the request has already gone to Admin | REQ-06 |
| UC-A3 | *Removed in v1.3 (no in-app consent).* Was: reads who can see their information, then accepts. Consent is now collected offline (UC-AD7); the athlete reads who sees their data in About me (CON-07) | — | — | — | — | CON-01, 02 (superseded) |
| UC-A4 | Fills the starter form (preference, allergies, foods to avoid, routine, supplements) | So the plan is safe and fits their food beliefs and day, without being asked the same questions again | Assignment created | Starter form ("Skip for now" allowed) | Submitted, or skipped for now; the Nutritionist is notified on submit. Amounts use metric pickers | SFM-01 to 04 |
| UC-A5 | Checks today's plan | To know what to eat and when, around today's training | Daily | Active → Today | Sees the current plan version; "Training changed" if sessions moved | PLN-04, 06 |
| UC-A6 | Logs meals (Had it / Partly / Missed) | To tell the Nutritionist what worked, in 3 taps, with no calories, streaks or scores | After a meal | Today | A meal check is saved. Late entry is allowed within the window | LOG-01 to 06 |
| UC-A7 | Taps "Got it" on an important instruction | Confirms they have seen safety-relevant guidance, for example competition-day fluids | New instruction | Today | Acknowledgement recorded | LOG-08 |
| UC-A8 | Reviews the week | To see their own pattern and stay motivated without comparison to others | Any time | Week | Own week only | LOG-03 |
| UC-A9 | *Removed in v1.3 (no in-app consent or withdrawal).* An athlete who wants support to stop tells the centre; Admin ends the assignment (UC-AD3) | — | — | — | — | CON-04 (superseded) |

#### Coach (supports adherence; never sees private nutrition information)
| ID | Coach does | Why | Trigger | Screen | Result | Ref |
|---|---|---|---|---|---|---|
| UC-C1 | Requests support for an own athlete | The coach sees the athlete every day and often notices first (fatigue, weight-category sport, upcoming travel) | An observation at training | Athlete or roster → Request nutrition support | Waiting request goes straight to the Admin queue. The athlete gets a read-only notice (UC-A2); no athlete decision step | REQ-01, 05, 06 |
| UC-C2 | Opens the follow-up view | To back the plan up at training (fuel before sessions, hydration) without seeing private details | Before or after a session | Coach nutrition view | Sees plan active, coverage, plan followed, reminders and cards; meals only if the view is Plan and follow-up | CRD-02, 03 |
| UC-C3 | Marks an action card done | Closes the loop on a nudge the coach reinforced | At practice | Coach nutrition view | The card is Done (Undo available) | CRD-04 |
| UC-C4 | Asks the Nutritionist to review | The coach saw something the plan may not cover, for example skipped breakfast before early sessions | An observation | Coach nutrition view | A neutral item reaches the Nutritionist's queue | CRD-04 |

#### System (automatic safety; never decides for a person)
| ID | System does | Why | Trigger | Result | Ref |
|---|---|---|---|---|---|
| UC-S1 | Re-checks the published plan when an allergy is added | A plan that was safe yesterday may not be today | Allergy added or edited | Conflicting meals are marked "Do not follow"; the Nutritionist gets a prompt | SAF-04 |
| UC-S2 | Closes access (assignment end only, v1.3) | Access must follow the assignment, not habit | Assignment ends, athlete leaves the covering roster, or the assignment is removed | The Nutritionist and coach lose the view at once; the plan shows "Review pending" | ASN-03 |
| UC-S3 | Covers roster joiners | Simple, live coverage | An athlete joins an assigned roster | Covered and workable at once; if the roster had a squad plan, the athlete shows "Needs plan" (C11) | ASN-02, SQD-07 |
| UC-S4 | Logs every open and change | Accountability for sensitive data | Any nutrition open or change | Access log and activity log entries | AUD-01, 02 |

#### Worked example (one athlete, start to finish; updated in v1.3, no consent step)
1. **Coach Vikram** notices that **Ananya** (17, Badminton) fades in late sessions, so he requests support (UC-C1). The request goes straight to Admin; Ananya sees the notice "Coach Vikram requested nutrition support for you." (UC-A2).
2. **Admin Anil** opens the request and assigns **Nandini** to the whole Badminton roster plus two other athletes in one action (UC-AD2, then UC-AD1). The request closes as Assigned. The centre already holds the signed consent form for Ananya (from her guardian, as she is a minor), so Anil ticks "Data consent on file" (UC-AD7). This does not change what Nandini can open.
3. Ananya fills the starter form and lists a peanut allergy (UC-A4). Two teammates skip it for now.
4. Nandini opens **Nutrition › Athletes**, and on the Badminton roster header chooses **Apply squad plan** (UC-N14): "Hard day · Veg" for Hard days and "Rest day · Veg" for Rest or light days, goal, start and review dates. The preview shows: one athlete already has a plan → **Skipped** (default); Ananya → **Needs fix** "Contains Peanut in Before training"; one athlete covered by another Nutritionist → **Excluded**, named; two athletes with unconfirmed allergies → Ready with an amber note. She chooses "Publish ready ones". Result: "Published 9 · Drafts to fix 1 · Skipped 1 · Excluded 1".
5. Nandini opens Ananya's draft from "Fix". She confirms the allergy (UC-N2) and swaps the peanut-chikki snack for "Banana, 1 piece · 45 min before training", so no "Reviewed" tick is needed, and publishes (UC-N7). The plan shows "From squad plan" and a "Customised" chip.
6. A week later she runs an Intake check-up ("Low energy late in sessions *because of* a skipped pre-training snack, *shown by* the routine and Hooper fatigue"; UC-N4). The Body step shows no body measures, so she records body mass 52.4 kg (UC-N13); it publishes to the Sports Science Library as "Ad hoc · Nutrition". She then sets a Carbohydrate target in g/kg/day with a reason (UC-N5); the target shows "using 52.4 kg".
7. Ananya follows Today, with metric amounts and timings such as "45 min before training", and logs meals (UC-A5, UC-A6).
8. Two weeks later, Nandini sees the pre-training snack often marked Missed (UC-N8). She adds the action card "Snack 45 min before session" (UC-N10).
9. Vikram reinforces the card at practice and marks it done (UC-C3).
10. A month later Nandini saves a new version of "Hard day · Veg". The banner offers "Update plans"; the 8 non-customised plans get a new version and Ananya's customised plan is skipped and listed (UC-N15).

---

## 4. Requirements

### 4.1 Requests (REQ)
| ID | Requirement |
|---|---|
| FR-NUT-REQ-01 | An athlete (for self) and a coach (for an own athlete or own roster) shall be able to send "Request nutrition support". The control is hidden once a Nutritionist is assigned to that athlete. |
| FR-NUT-REQ-02 | The form shall hold: who; a reason from the list (Food allergy or intolerance, Vegetarian or special diet, Low energy or tiredness, Competition or travel, Injury or recovery, Growth, Other); an optional note up to 200 characters with the helper "No medical details here". It shall contain **no weight, calorie or body-image wording**. |
| FR-NUT-REQ-03 | Only one Waiting request per athlete shall exist; a second shall be blocked with "A request is already open for this athlete." |
| FR-NUT-REQ-04 | Admin shall see requests oldest first with "Waiting since {date}" (no due date, no overdue state) and choose Assigned (opens assignment), Not taken forward (short reason required) or Already covered. |
| FR-NUT-REQ-05 | The requester shall see only the request status. A coach shall never learn nutrition details. |
| FR-NUT-REQ-06 | *Changed in v1.3 [PM-54 r2].* A coach's request shall go **straight to the Admin request queue** (no athlete decision step). The athlete shall get a read-only notice "Coach {name} requested nutrition support for you." with no buttons. *(The v1.2 notice with Agree / Not now is superseded.)* |
| FR-NUT-REQ-07 | *Changed in v1.3.1.* There shall be **no cooldown**: a declined request may be re-sent at once, subject only to REQ-03 (one Waiting request per athlete). *(The v1.0 30-day rule, D3, is retired; it was never built in the prototype.)* |
| FR-NUT-REQ-08 | **A request shall never grant access.** |

### 4.2 Assignment (ASN)
| ID | Requirement |
|---|---|
| FR-NUT-ASN-01 | Admin shall assign one Nutritionist to **several rosters and several athletes in one action**; **an end date is required** (presets 1, 3, 6 months) **[PM-54]**. **[PM; applies Shrey D17 to Standalone, confirm N-1]** |
| FR-NUT-ASN-02 | A roster assignment shall cover the roster's **current members, live**. An athlete who joins an assigned roster is covered without an Admin prompt and is workable by the Nutritionist at once (access = assignment, §3.1). **No roster-join prompts [PM-54].** |
| FR-NUT-ASN-03 | When an athlete leaves the roster, the assignment is removed, or the end date passes, the Nutritionist shall lose access at once and the athlete's plan shall show "Review pending". The athlete keeps the current plan unless it has a "Do not follow" meal. |
| FR-NUT-ASN-04 | The Assignments tab shall show one card per Nutritionist: "Covers {n} athletes", the rosters (with member count) and the individual athletes, each with an end-date chip (Active, Ends soon, Ended) and an End action with confirmation. Ended assignments are hidden unless "Show ended" is ticked. No consent column and no ticks [PM-54]. |
| FR-NUT-ASN-05 | An athlete shall have **exactly one active Nutritionist** at a time **[D4, PM-54]**. A roster assignment selects athletes; it does not make the roster the owner. The system shall record the **effective coverage per athlete** (section 6.1, NutritionCoverage), and every Nutritionist list, access check and count shall use effective coverage, not roster membership. An athlete in two assigned rosters therefore appears once, under one Nutritionist. |
| FR-NUT-ASN-06 | If a Nutritionist user is deactivated, their assignments shall show "Nutritionist unavailable" and Admin shall be able to reassign; open plans remain readable by the new Nutritionist only after reassignment. **[D5]** |
| FR-NUT-ASN-07 | Admin shall not see diet, plan or starter-form content from the assignment screen. |
| FR-NUT-ASN-08 | **Skip with names.** Athletes already covered by another Nutritionist shall be **skipped**. Before saving, the dialog shall show "Covers {n} athletes." and "{k} already have a nutritionist and will be skipped: {names}."; in the lists, a roster with another Nutritionist shows "Already with {name}" and such an athlete shows "With {name}" and cannot be ticked. After saving, the skipped names are shown again. There is no Replace choice; to move an athlete, Admin ends the other assignment first [PM-54]. |
| FR-NUT-ASN-09 | **Precedence.** An individual assignment takes precedence over any roster assignment. Among roster assignments, the earlier active one applies; the later one does not apply to athletes it overlaps (they remain "Covered by" the earlier one). |
| FR-NUT-ASN-10 | **Coverage display.** Each athlete appears once, in the list of the covering Nutritionist only, under the covering roster or under "Individually assigned". In the Assign dialog an athlete inside a ticked roster shows "Included via {roster}". |
| FR-NUT-ASN-11 | **Ending an assignment.** Admin ends an assignment with a confirmation; the Nutritionist loses access at once and the change is audited. Whether a later Nutritionist may read earlier records stays a parked legal question **[L2, L7]**. *(Replace and handover removed in v1.2; D14 retired.)* |
| FR-NUT-ASN-12 | **Live fallback.** Coverage is worked out live from active assignments (individual first, then the earliest roster). When the covering assignment ends or the athlete leaves the covering roster, the next applicable assignment covers the athlete at once, with no Admin prompt **[D15]**. The new Nutritionist sees the athlete at the stage the data shows. |

### 4.3 Consent (CON, mostly superseded in v1.3) and age (AGE)
| ID | Requirement |
|---|---|
| FR-NUT-CON-01 | *Superseded in v1.3 [PM-54 r2].* Was: no access until assignment and consent both exist. Now: access = an active assignment only (§3.1). |
| FR-NUT-CON-02 | *Superseded in v1.3 [PM-54 r2].* Was: an in-app consent notice with Accept / Not now for every athlete. Removed; the information moves to the read-only card in CON-07. |
| FR-NUT-CON-03 | *Removed in v1.2 [PM-54].* No guardian consent step in the app. Since v1.3 there is no in-app consent for anyone; guardian consent for minors is collected offline by the centre **[L1]**. |
| FR-NUT-CON-04 | *Superseded in v1.3 [PM-54 r2].* Was: athlete withdraws consent in-app. Now there is no in-app withdrawal; access ends only when the assignment ends (ASN-03). An athlete who wants support to stop tells the centre. **Old-record handling stays a parked legal flag [L2].** |
| FR-NUT-CON-05 | *Removed in v1.2 [PM-54].* No re-consent at 18. Age-based target rules still switch at 18 (AGE-02). |
| FR-NUT-CON-06 | *Superseded in v1.3.* Was: Admin sees consent status only. Replaced by CON-08. |
| FR-NUT-CON-07 | *New in v1.3.* About me (athlete, Active stage) shall show a read-only card **"Who sees your nutrition data"**: the Nutritionist's name; what they see (plan, meal logs, allergies, body measures); what the coach sees, from the Admin coach-view setting. No buttons. No other consent wording (e.g. "Shared only when consent is active") shall appear on any Nutrition, Coach or Admin screen. |
| FR-NUT-CON-08 | *New in v1.3.* Admin shall be able to set **"Data consent on file (collected offline)"** per athlete (Recorded / Not recorded), stored with recorder name and date and audited. It is **informational only**: no access check, publish check, count gate or screen state shall read it. Only Admin sets it. |
| FR-NUT-AGE-01 | Age for all nutrition rules shall come from the date of birth captured at onboarding; others than Admin and the athlete shall see age only. |
| FR-NUT-AGE-02 | Under-18 rules shall be evaluated at plan publish and on each daily check, so turning 18 or an age correction takes effect without manual work. |

### 4.4 Starter form (SFM) and profile (PRO)
| ID | Requirement |
|---|---|
| FR-NUT-SFM-01 | The starter form shall be available once the athlete is assigned (v1.3; no consent step). It is **skippable** ("Skip for now"); nothing waits for it. Steps: Food preference; Allergies and intolerances; Foods to avoid; Daily routine and meal times; Supplements already taken; Review. |
| FR-NUT-SFM-02 | Food preference options: Veg, Egg, Non-veg, Vegan, Jain, Other (with text). Allergens list: Peanut, Tree nut, Milk, Egg, Gluten, Soy, Fish, Shellfish, Sesame, Other; severity Mild, Moderate, Severe; "None known" is an explicit choice. |
| FR-NUT-SFM-03 | The form shall **not** ask for weight, height, labs, goals, calories or a 24-hour recall. "Supplements already taken" is recorded without blame ("Telling us is fine. No one is blamed."). |
| FR-NUT-SFM-04 | Autosave draft, resume where left, submit. The Nutritionist sees "Starter form submitted". The athlete may edit until the Nutritionist opens the check-up; afterwards "Changes go through your nutritionist." and edits become new versions. |
| FR-NUT-SFM-05 | If the athlete cannot use the app, the Nutritionist (or an authorised helper) may fill the form; **every field shall show who entered it and when**. |
| FR-NUT-SFM-06 | **Allergies shall be confirmed by the Nutritionist** (tick with date and name). Until then they show an amber **"Allergies not confirmed"** warning (list row, workspace header and Overview, with "Confirm allergies"). *Changed in v1.3 [PM-54 r2]:* unconfirmed allergies **never block** publishing or any other step. |
| FR-NUT-SFM-07 | *New in v1.3.* Any amount or frequency answered in the starter form (e.g. usual water intake) shall use a metric picker (§4.11), not free text. |
| FR-NUT-PRO-01 | *Changed in v1.3.* The workspace **Overview** tab shall show the **nutrition profile only**: allergies with confirmation state, food preference, foods to avoid, routine, supplements already taken (each field with who entered it and when), the latest published body mass with date, and plan status. It shall **not** show general athlete-profile data (training load, wellness, attendance, injury or medical, psychology, test results other than body measures) and shall have no "View full profile" link; the overall profile is opened separately from the global **Athletes** nav. Hooper, load and availability remain readable in the check-up (CHK-02) and trend cards (TRD-01). |
| FR-NUT-PRO-03 | *New in v1.3.* The **Nutrition tab on the athlete profile** shall be **view-only** for the Nutritionist: plan status and warning chips (no step done-list, no consent state), with **"Open in Nutrition"** as the only action, which opens the athlete in Nutrition › Athletes. |
| FR-NUT-PRO-02 | Psychologist notes shall never appear. The Nutritionist shall not open clinical case details. |

### 4.5 Check-up (CHK), trends (TRD), targets (TGT)
| ID | Requirement |
|---|---|
| FR-NUT-CHK-01 | The assessment shall be named **"Nutrition check-up"**; nutrition screens shall never use the word "assessment". Fitness test results shall not be used to build diets. |
| FR-NUT-CHK-02 | Types: Intake, Follow-up, Pre-competition, Injury or recovery, Annual review. The check-up is **optional** and never required before targets or a plan (v1.3). Sections: A Body (read published anthropometry; record a new measure per CHK-05; may be passed as "Not available"), B Clinical (tiredness, frequent illness, stomach issues, appetite; Nutritionist's own notes), C Diet (24-hour recall with a time picker, skipped meals, fluids in metric units), D Training and recovery, E Environment, F Behaviour. **No labs section in v1.** |
| FR-NUT-CHK-03 | Output shall hold findings, a **nutrition problem statement** with required parts "What", "Because of", "Shown by", goals each with a measure and date, and a review date. **No referral field.** |
| FR-NUT-CHK-04 | Forms shall be versioned ("Check-up form v1"); submitted check-ups shall be read-only and listed. Opening the check-up locks athlete edits to the starter form. |
| FR-NUT-CHK-05 | *New in v1.3 [PM-54 r2, Option A].* **Record body measure.** In the Body step (and its read-only viewer), with no rows: empty state "No body measures from Sports Science Library" and primary button **Record body measure**; with rows: the table plus a secondary "Record new measure". If the latest body mass is older than 30 days, show amber "Measured {n} days ago". The same button shows on the Overview profile summary when body mass is missing or stale. Allowed for the Nutritionist only for athletes in their active nutrition assignment (and for Admin). |
| FR-NUT-CHK-06 | *New in v1.3.* The "Record body measure" sheet shall hold: Test (body-measure tests only), Value (number with − / + steppers; unit from the test, e.g. kg, cm, mm), Date (date picker, default today; not in the future, not more than 30 days back), Time (time picker), Method (from the test's methods where defined), Comment (optional). Footer: "Saves and publishes to Sports Science Library. Visible to staff and to the athlete." Save publishes an **Ad hoc** result (source Nutrition check-up) under the Sports Science Library rules (`FRD_sports_science_library_complete.md` 12.5), including the unusual-result check ("Keep this value?"); toast "Published to Sports Science Library". The recorder may correct within 7 days or void. |
| FR-NUT-TRD-01 | Trend cards (Hooper, load, availability, published anthropometry, goals, plan followed) shall be separate; **no combined score**. Each shows date and source. Load is labelled "Load, not calories". |
| FR-NUT-TRD-02 | Review prompts shall only ask a person to look and shall never change data: "New allergy or conflict", "Weight change beyond your limit" (Nutritionist-set, **no default**), "Repeated Missed or no data", "Athlete reported a concern", "New injury or Unfit", "Review date passed". Each has Dismiss and Open. |
| FR-NUT-TRD-03 | The system shall **never raise an automatic under-fuelling or eating-disorder alarm** from logged data. |
| FR-NUT-TGT-01 | *Changed in v1.3.* Targets are **optional**. A target shall store name (select: Carbohydrate, Protein, Fat, Fluid, Sodium, Caffeine, Fibre, Other; "Other" allows a typed name), value kind (Single or Range) with value or min and max entered with steppers ("Min must be less than max"), unit from the unit select for that name (§4.11), source, **reason (required)**, set by, date and review date. History is kept. *(The v1.2 names Energy and Before/During/After training are superseded: no kcal anywhere; timing lives in the plan's meal timing.)* |
| FR-NUT-TGT-02 | The app shall not calculate energy from any equation and shall not suggest target values. |
| FR-NUT-TGT-03 | An editable **reference values** panel (carbohydrate, protein, fat, fluid ranges from the 2016 joint position paper, with source and version) shall be shown **only for athletes 18 and over**; for under-18 it is hidden with "Reference ranges are not shown for athletes under 18. Use your own qualified judgement." Reference values never fill a target themselves. |
| FR-NUT-TGT-04 | For under-18 athletes, a weight-loss target or calorie-number target shall not be savable ("Not allowed for athletes under 18 in this version."). |
| FR-NUT-TGT-05 | *New in v1.3.* Per-body-mass units (g/kg/day, ml/kg/h, mg/kg) shall use the latest published body mass and show it, e.g. "using 76.4 kg (20 Nov)". With no published body mass they are disabled in the unit select with the hint "No body mass on record — record one or use g/day". Plan target snapshots store the formatted text and the structured value. |

### 4.6 Templates (TPL) and plans (PLN)
| ID | Requirement |
|---|---|
| FR-NUT-TPL-01 | Templates shall have three layers: base day (day type Rest or light, Moderate, Hard, Competition, Travel; meal slots with timing from the timing picker; foods with a metric quantity and unit, §4.11), preference version (Veg, Egg, Non-veg, Vegan, Jain), and notes. Meal items carry allergen and preference tags. **No nutrient values or calories.** |
| FR-NUT-TPL-02 | The **Nutritionist** creates, edits and retires templates; **no approval**; status Active/Retired. A saved template is Active and usable in plans at once [PM-54]. Admin has no template screen. Templates sit under the **Nutrition** nav group (v1.3). |
| FR-NUT-TPL-03 | Editing a template shall bump its version and shall never change published plans by itself (plans change only through "Update plans", SQD-09). Retire hides it from selection, including the squad plan picker; running plans are unchanged (C10). |
| FR-NUT-PLN-01 | A plan shall be created from a template, as a copy of another plan **without personal data** (athlete name, allergies, notes stripped), blank, or by a **squad plan** (§4.12). Any edit to a plan's content after creation marks it **Customised**. Plan detail shows "From squad plan · {date}" when relevant and a "Customised" chip. |
| FR-NUT-PLN-02 | A plan shall hold goal, start date, review date, targets (with reasons), day-type versions, meals with options and swaps, hydration, before/during/after training notes, competition notes, instructions, version and status (Draft, Published, Ended). |
| FR-NUT-PLN-03 | The system shall suggest today's day type from the athlete's session calendar; the Nutritionist confirms. Targets shall never recalculate automatically. |
| FR-NUT-PLN-04 | Publishing shall create a **plan version**; earlier versions stay readable by the Nutritionist; the athlete sees the current version and "What changed". |
| FR-NUT-PLN-05 | Nothing shall be published, approved or ended automatically because time has passed. A plan is Ended only by the Nutritionist with a short reason. The review date is an ordinary field; on passing it shows "Review date passed" as a prompt only. |
| FR-NUT-PLN-06 | No plan yet: athlete sees "Plan being prepared." If sessions change: "Training changed; check today's plan." |

### 4.7 Publish safety checks (SAF)
| ID | Requirement |
|---|---|
| FR-NUT-SAF-01 | *Changed in v1.3 [PM-54 r2].* Publish shall be disabled, with the reason shown beside the button, until all checks pass: (1) *no longer a block:* unconfirmed allergies show the amber warning only; (2) **allergy conflict** (a meal item's allergen tag matches an athlete allergy): publishing needs the Nutritionist's **"Reviewed"** tick for that allergen, stored with name and time (error "Tick Reviewed for {allergen}", tick shown inline); (3) no food-preference conflict; (4) every target that is set has a reason (targets are optional); (5) under-18 rules respected (TGT-03, TGT-04); (6) *removed in v1.3:* consent present. |
| FR-NUT-SAF-02 | The check list shall always be visible on the plan builder as Pass / Blocked rows with links to the cause. |
| FR-NUT-SAF-03 | **No Medic review step exists in v1** (parked, [L6]). A plan for an athlete with a medical condition publishes on the Nutritionist's judgement alone. |
| FR-NUT-SAF-04 | After publishing, a **new allergy** shall re-check the active plan at once; conflicting meals are marked **"Do not follow"** and the Nutritionist gets a review prompt. The mark is cleared only by the Nutritionist. |
| FR-NUT-SAF-05 | Allergy conflict warnings are help, not a guarantee, and shall say so. |
| FR-NUT-SAF-06 | Publishing and ending a plan use a specific confirm dialog (not "Are you sure?"). |

### 4.8 Athlete logging (LOG)
| ID | Requirement |
|---|---|
| FR-NUT-LOG-01 | **Level 1 only:** each planned meal marked Had it / Partly / Missed. "Ate as planned" is the first one-tap button with a 5-second Undo. A meal is loggable in at most 3 taps. |
| FR-NUT-LOG-02 | Late entry shall be allowed for the previous 48 hours, shown with the entry time **[D7]**. |
| FR-NUT-LOG-03 | **Logging coverage** = meals logged ÷ meals planned. **Plan followed** = (Had it + ½ Partly) ÷ meals logged. They shall be shown as separate plain-text lines and never combined **[D8 for the half weighting]**. |
| FR-NUT-LOG-04 | Below a Nutritionist-set coverage limit (default 50% **[D9]**) "Plan followed" shows "Not enough data". |
| FR-NUT-LOG-05 | A missing log is **"No data"**, never zero and never "did not eat". |
| FR-NUT-LOG-06 | No calorie or nutrient field, countdown, streak, rank, score, gauge, photo upload or weight field shall appear on any logging screen. |
| FR-NUT-LOG-07 | Meals marked "Do not follow" show the label and "Your nutritionist is updating this meal."; their response buttons are disabled. |
| FR-NUT-LOG-08 | Important instructions require "Got it"; others show "Read". |

### 4.9 Action cards (ACT), follow-up and coach view (CRD)
| ID | Requirement |
|---|---|
| FR-NUT-ACT-01 | The Nutritionist may create an action card (short title from a list or free text, athlete or roster, valid from–to). The text shall not contain allergy or weight details (helper text shown). |
| FR-NUT-ACT-02 | The Nutritionist may mark an athlete "Needs a reminder" (visible to the coach as that phrase only). No referral to the Medic in v1. |
| FR-NUT-CRD-01 | Admin shall set the coach view: Off, Follow-up only, Plan and follow-up. **Default Plan and follow-up** [PM]. |
| FR-NUT-CRD-02 | **Follow-up only:** for own athletes (assigned only) the coach sees "Plan active: Yes/No", logging coverage and plan followed (or "Not enough data"), "Needs a reminder", action cards. **Plan and follow-up:** also meals and timing, fluid and before/after training instructions. |
| FR-NUT-CRD-03 | The coach shall **never** see: check-up or clinical notes, allergy details, calorie or nutrient numbers, supplements, weight or body composition from this module, starter form, targets, messages. |
| FR-NUT-CRD-04 | The coach may mark an action card done (with Undo), "Ask nutritionist to review" (neutral item to the Nutritionist queue), and "Request nutrition support". The coach cannot edit or comment. |
| FR-NUT-CRD-05 | Every coach nutrition screen shall show "Nutrition follow-through is never used for attendance, selection or punishment." |
| FR-NUT-CRD-06 | The Nutritionist may hide one athlete from the coach with a private reason; the coach sees "Not available". |
| FR-NUT-CRD-07 | With the setting Off, all coach nutrition screens disappear and nothing else changes. A coach loses the view at once when the athlete changes roster or coach, or the assignment ends. |
| FR-NUT-CRD-08 | The coach dashboard card "Nutrition follow-up" lists only names of athletes marked "Needs a reminder"; no counts of "bad" athletes, no ordering, no comparison. |
| FR-NUT-CRD-09 | **Parked [L3]:** safeguarding and legal review of the coach view (on by default). PM-35 lets all staff see anthropometry, so a coach can see weight through that existing section **[N-6, open]**. |

### 4.10 Admin settings and counts (ADM), notifications (NTF), audit (AUD)
| ID | Requirement |
|---|---|
| FR-NUT-ADM-01 | Admin settings: coach view (CRD-01); late meal entry window (48 hours); default coverage limit (50%). Nothing else; no due dates or working days. |
| FR-NUT-ADM-02 | Admin counts: assigned, data consent on file, starter forms submitted, plans published, requests waiting. **Counts only**; any group under 5 shows "Fewer than 5". No names, no content. |
| FR-NUT-NTF-01 | Notifications shall contain no values and no nutrition or medical wording beyond: "Your plan was updated", "Action card from the nutritionist", "Review date passed". |
| FR-NUT-AUD-01 | The activity log shall record: assignments and ends, "Data consent on file" set or cleared (v1.3), requests and outcomes, starter-form edits and who entered them, allergy confirmations, check-up edits, target changes with reasons, template creates, edits and retirements, plan versions and publishes, "Reviewed" ticks for allergen clashes, squad plan batches and per-athlete outcomes, plan updates from templates, ad-hoc body measures (also audited in the Sports Science Library), "Do not follow" marks and clears, coach view setting changes, hide/unhide, action cards, with user, active role, time, old value, new value and reason. History is never deleted. |
| FR-NUT-AUD-02 | Every open of nutrition data by the Nutritionist or the coach shall be written to the access log. |

### 4.11 Units, timing and pickers (UNT) *(new in v1.3)*
| ID | Requirement |
|---|---|
| FR-NUT-UNT-01 | Every Nutrition screen, including athlete views (Today, Week, plan detail, starter form, About me) and the profile, shall use **metric units**. **No kcal or calorie value anywhere.** The wording "household portion" and "Food groups and household portions only — no nutrient values" shall not appear. |
| FR-NUT-UNT-02 | **Pickers, not typing,** for every time and unit: quantity = number with − / + steppers (step 5 for g and ml, 0.1 for kg and L, 1 for piece) plus a unit select; target value = Single or Range with steppers; time = time select in 15-minute steps. Admin numeric settings keep number fields with steppers. |
| FR-NUT-UNT-03 | **Food units:** g, kg, ml, L, piece. Shown as "150 g", "0.5 L", "1 piece". |
| FR-NUT-UNT-04 | **Target units by target name:** see the list below. "Other" offers the union of all target units. |
| FR-NUT-UNT-05 | **Meal timing** is either **Relative** (anchor Before training, During training or After training; minutes 15, 30, 45, 60, 90, 120 or 180), shown as "45 min before training", or **Clock** (HH:mm in 15-minute steps), shown as "07:30". |

| Target name | Units offered |
|---|---|
| Carbohydrate | g/kg/day, g/day |
| Protein | g/kg/day, g/day |
| Fat | g/kg/day, g/day |
| Fluid | L/day, ml/kg/h, ml |
| Sodium | mg/day, mg/L |
| Caffeine | mg/kg, mg |
| Fibre | g/day |
| Other (typed name) | Union of all the above |

Per-body-mass units need a published body mass (TGT-05). The unit lists and the timing steps are model proposals (see Sources).

### 4.12 Squad plans (SQD) *(new in v1.3)*
| ID | Requirement |
|---|---|
| FR-NUT-SQD-01 | The Nutritionist shall be able to apply templates to many athletes at once. Entry points: the roster header in Nutrition › Athletes ("Apply squad plan") and the template row in Templates ("Apply to athletes"). A squad plan creates **one plan per athlete**. |
| FR-NUT-SQD-02 | The squad plan sheet shall have 4 steps: (1) **Athletes** — roster chips, athlete checklist, select all per roster; (2) **Templates by day type** — one select per day type (Hard, Moderate, Rest or light, Competition, Travel; at least one required; retired templates hidden), goal, start date, review date (date pickers); (3) **Preview** — one row per athlete with status Ready / Needs fix / Excluded, reason, a "Fix" link (opens that athlete's draft after creation), the choice "If athlete already has a plan: **Skip (default)** / Replace", and a per-row tick for customised plans; (4) **Confirm** — "Publish ready ones" (primary) or "Save all as drafts". |
| FR-NUT-SQD-03 | Preview rules follow the conflict table below. Preference matching uses the template's own preference if it matches the athlete, else the matching preference version. |
| FR-NUT-SQD-04 | Outcomes: Ready → Published (or Draft if "Save all as drafts"); Needs fix → Draft; Skipped and Excluded → no change. The batch and each athlete's outcome and reason are stored. Result toast and a summary card "Published n · Drafts to fix n · Skipped n · Excluded n" with names on expand. |
| FR-NUT-SQD-05 | When an existing plan is replaced (onExisting = Replace), the result is a **new version of the existing plan** with "What changed" = "Squad plan {template names}". |
| FR-NUT-SQD-06 | A plan created by a squad plan whose content is later edited is marked **Customised** and is skipped by later squad operations unless individually ticked (C6). |
| FR-NUT-SQD-07 | **Later joiners (C11):** an assigned athlete in a roster that had a squad plan and who has no plan shows "Needs plan" with **Apply squad plan**, pre-filled from that roster's last batch for that athlete only. |
| FR-NUT-SQD-08 | **Bulk actions (C13):** end several plans with one reason, or publish a new version for a whole batch, with the same skip rules. |
| FR-NUT-SQD-09 | **Update plans from template (C9):** after a new version of a template used by plans is saved, Templates shows "{n} plans use the previous version — Update plans". The confirm dialog lists customised plans that will be skipped; each other plan gets a new version; the result gives updated and skipped counts. |

**Squad plan conflict rules (C2 to C13)**
| # | Case | Result |
|---|---|---|
| C2 | Athlete has no active assignment to this Nutritionist (including an athlete covered by another Nutritionist) | **Excluded**, named |
| C3 | A template item's allergen tags match the athlete's allergies | **Needs fix**: "Contains {allergen} in {slot}". Plan created as Draft; publishing needs the "Reviewed" tick (SAF-01) |
| C4 | No template version matches the athlete's food preference | **Needs fix**: "No {preference} version" → Draft |
| C5 | Athlete already has a Published or Draft plan | **Skipped (default)**, reason "Has a plan (v{n})". With Replace: new version of the existing plan, "What changed" = "Squad plan {template names}" |
| C6 | Existing plan is Customised | Always Skipped unless the athlete is individually ticked in the preview |
| C7 | Athlete is in two selected rosters | De-duplicated to one row |
| C8 | Existing under-18 or plan-publish validation fails | **Needs fix** with that validation's message |
| C9 | Source template gets a newer Active version | "Update plans" (SQD-09); customised plans skipped |
| C10 | Template retired | Running plans unchanged; hidden from the squad picker |
| C11 | Athlete joins a roster later | "Needs plan" with Apply squad plan pre-filled from the last batch (SQD-07) |
| C12 | Assignment ends | Existing assignment-end behaviour applies to that athlete's plan only (ASN-03: access ends, plan shows "Review pending"); other plans in the batch are unaffected |
| C13 | Bulk end or bulk new version | Same skip rules as above (SQD-08) |
| — | Allergies not confirmed | **Ready**, with an amber note "Allergies not confirmed"; never blocks |

---

## 5. Permissions matrix

R = read, C = create, E = edit, A = approve/publish, X = delete/end, — = none. All rows apply only to **assigned** athletes (the access rule, 3.1; consent is no longer part of it since v1.3), except where Admin or Athlete own the data.

| Resource / action | Admin | Nutritionist | Coach | Athlete | Medic | Physio / Psych / others |
|---|---|---|---|---|---|---|
| Support request | R all, handle (A) | R (own queue only) | C (own athlete/roster), R status | C (self), R status | — | — |
| Assignment | C, E, X | R own | — | R own status | — | — |
| Consent record | *Superseded in v1.3 (no in-app consent)* | — | — | — | — | — |
| Data consent on file (offline, informational) | C/E, R | — | — | — | — | — |
| Starter form | **—** | R, C/E on behalf (shows author), confirm allergies | — | C/E own until check-up opens | — | — |
| Nutrition profile | **—** (status only) | R, E | — | R own | — | — |
| Check-up | **—** | C, E, submit | — | — | — | — |
| Targets, reference values | **—** | C, E | — | R (own targets text only if shown in plan) | — | — |
| Templates | **—** | C, E, X (retire); no approval | — | — | — | — |
| Plan (draft, publish, end) | **—** | C, E, **A (publish)**, X (end); "Reviewed" tick for allergen clashes | R if view = Plan and follow-up (limited fields) | R own current version | — | — |
| Squad plan; update plans from template; bulk end or new version | **—** | C (own assigned athletes only; others Excluded) | — | — | — | — |
| Ad-hoc body measure (Sports Science Library, origin Ad hoc) | C; correct or void any time | C for athletes in own active assignment; correct within 7 days or void own | R per existing anthropometry rule (PM-35, [N-6]) | R own | Not decided (SSL GAP-26) | per existing anthropometry rule |
| Meal check log | **—** | R | R coverage and plan followed only | C/E own (48 h window) | — | — |
| Action cards | — | C, E | R, mark done | R (own, if shown) | — | — |
| "Needs a reminder" | — | C/E | R (phrase only) | — | — | — |
| Hide from coach | — | C/E (private reason) | sees "Not available" | — | — | — |
| Coach view setting | C/E | — | — | — | — | — |
| Counts | R | — | — | — | — | — |
| Hooper, load, availability, anthropometry, sessions (existing data) | per existing rules | R (limits in FR-ACC-02, existing) | existing | own | existing | existing |
| Audit/access log | R per existing rule | — | — | — | — | — |
| Psychology notes | — | — | — | — | — | per existing rule |

Rules: every action is enforced, not only hidden. Role switcher: only the active role's permissions apply. Admin as Nutritionist (same person with two roles) acts only under the active role.

---

## 6. Data requirements

### 6.1 New records
| Record | Key fields |
|---|---|
| NutritionRequest | id, athleteId, requestedBy, requesterRole, reason, note(≤200), status, reasonDeclined, createdAt, resolvedAt, resolvedBy |
| NutritionAssignment | id, scope(roster/athlete), rosterId?/athleteId?, nutritionistId (one dialog may create several records), startDate, endDate (required), status, createdBy, endedBy?, endedReason? |
| NutritionCoverage (derived per athlete) | id, athleteId, nutritionistId, sourceAssignmentId, source(roster/individual), effectiveFrom, endedAt?, endedReason?(ended/left roster/fallback) ; at most one record per athlete with endedAt empty |
| NutritionConsent | *Superseded in v1.3; removed.* |
| DataConsentOnFile (on the athlete record, v1.3) | recorded(bool), recordedByName, recordedAt. Informational only; read by no gate |
| StarterForm | id, athleteId, version, answers{}, fieldAuthors{}, state(Draft/Submitted), skippedForNow?, submittedAt |
| AllergyRecord | id, athleteId, allergen, severity, note, confirmedBy?, confirmedOn? |
| NutritionProfile | athleteId, foodPreference, foodsToAvoid, routine, supplementsTaken (derived from form, versioned) |
| CheckUp | id, athleteId, type, formVersion, sections{}, findings, problemStatement{what,becauseOf,shownBy}, goals[], reviewDate, state, createdBy |
| Target | id, athleteId, name, valueKind(Single/Range), value?, min?, max?, unit (§4.11), source, reason, setBy, setOn, reviewDate, status *(v1.2 valueOrRange text superseded)* |
| ReferenceRange | id, item, range, unit, source, version (editable list) |
| Template / TemplateVersion | id, seriesId, name, dayType, preference, layers (items with quantity + unit; slots with timing), allergenTags, status(Active/Retired), version, createdBy, updatedOn |
| Plan / PlanVersion | id, athleteId, status, version, goal, start, review, meals[], hydration, notes, instructions, targetSnapshots (text + structured value), publishedBy, publishedOn, changeSummary, batchId?, sourceTemplateVersion?, customised?, allergenReviewedBy?, allergenReviewedAt? |
| PlanMeal | id, planVersionId, dayType, slot, timing (Relative: anchor + minutes, or Clock: HH:mm), items[] (food, quantity, unit), tags, doNotFollow(bool), doNotFollowReason? |
| NutritionSquadBatch (v1.3) | id, createdById, createdByName, createdAt, rosterIds[], athleteIds[], templateByDayType{}, goal, startDate, reviewDate, onExisting(Skip/Replace), outcomes[] {athleteId, outcome(Published/Draft/Skipped/Excluded), reason, planId?}; plus last batch id per roster (for C11) |
| MealCheck | id, athleteId, planMealId, date, response(Had it/Partly/Missed), enteredAt, late(bool) |
| ActionCard | id, athleteId/rosterId, title, validFrom, validTo, status, doneBy?, doneOn? |
| FollowUpFlag | athleteId, needsReminder(bool), setBy |
| CoachHide | athleteId, hidden(bool), setBy, privateReason |
| NutritionSettings | coachView, lateEntryHours, defaultCoverageLimit |
| NutritionAuditEvent / AccessLogEntry | per FR-NUT-AUD-01/02 |

### 6.2 Read from existing data (never copied)
Hooper entry, Session RPE and load, Availability, Attendance and sessions, Anthropometry (published values), Athlete date of birth/age, Roster membership, User roles. An ad-hoc body measure recorded from the check-up (CHK-05) is stored and published **by the Sports Science Library** as an Ad hoc result; nutrition keeps no copy.

### 6.3 Retention
Retention and deletion rules for all nutrition data are **not decided** [L1, L2]. History is never deleted by the app in the meantime.

---

## 7. Data flow

```mermaid
flowchart LR
  subgraph Existing
    ONB[Onboarding: DOB, roster, roles]
    HOO[Hooper check]
    RPE[Session RPE and load]
    AVL[Availability]
    ANT[Anthropometry published]
    SES[Sessions and attendance]
  end
  subgraph Nutrition
    REQ[Request]
    ASG[Assignment]
    SF[Starter form]
    CHK[Check-up]
    TGT[Targets]
    TPL[Templates]
    PLN[Plan versions]
    LOG[Meal checks]
    ACT[Action cards]
    AUD[Audit and access log]
  end
  ONB --> ASG
  REQ --> ASG
  ASG -->|access gate| SF
  ASG -->|access gate| PLN
  SF --> CHK
  HOO -->|read| CHK
  RPE -->|read load| CHK
  AVL -->|read| CHK
  ANT -->|read| CHK
  CHK -->|record ad-hoc body measure, published by SSL| ANT
  ANT -->|latest body mass for g/kg| TGT
  SES -->|day type, read| PLN
  CHK --> TGT
  TGT --> PLN
  TPL --> PLN
  TPL -->|squad plan, update plans| PLN
  PLN -->|publish| LOG
  LOG --> ACT
  LOG -->|coverage, plan followed| COACH[Coach limited view]
  ACT --> COACH
  ASG --> AUD
  PLN --> AUD
  LOG --> AUD
```

**Direction rules:** nutrition **reads** existing data and **never writes** to Hooper, RPE, availability, sessions or the Medic flow. The one exception (v1.3) is the ad-hoc body measure: the check-up hands the entry to the Sports Science Library, which validates, publishes and owns it as an Ad hoc result (CHK-05/06). Existing modules do not read nutrition data. Admin receives counts only. The coach receives only fields listed in FR-NUT-CRD-02.

**Events that trigger rechecks:** allergy added or edited → re-check published plan (SAF-04); roster change → live coverage change (ASN-02/03/12); template edited → new version only, plus the "Update plans" banner (TPL-03, SQD-09); body measure published → g/kg units and "using {kg}" refresh (TGT-05); sessions change → "Training changed" banner (PLN-06); assignment end → "Review pending" (ASN-03).

---

## 8. Edge case catalogue

| # | Area | Situation | Required handling |
|---|---|---|---|
| EC-01 | Assignment | Assigned, no starter form yet | *Changed in v1.3:* workspace opens; Plan tab works; amber "Allergies not confirmed" (no "Consent pending" state) |
| EC-02 | Assignment | Athlete in a roster assignment **and** an individual assignment | One active Nutritionist per athlete [D4]; the individual assignment applies (ASN-09); overlap shown in the preview (ASN-08) |
| EC-03 | Assignment | Two Nutritionists assigned to different rosters the athlete belongs to | Earlier roster applies; later one is "not applied" for that athlete; Admin sees the overlap preview when saving (ASN-08, ASN-10) |
| EC-04 | Assignment | Athlete leaves roster mid-plan | Access ends at once; plan "Review pending"; athlete keeps plan |
| EC-05 | Assignment | Athlete joins an assigned roster | Admin prompt; not auto-added |
| EC-06 | Assignment | End date reached with Published plan | Access ends; plan stays visible to athlete; "Review pending" |
| EC-07 | Assignment | Nutritionist account deactivated | "Nutritionist unavailable"; Admin reassigns [D5] |
| EC-08 | Assignment | Admin assigns end date in the past | Rejected with message |
| EC-09 | Assignment | Admin deletes a roster that has an assignment | Assignments on that roster end; same as EC-04 for members |
| EC-10 | Request | Athlete and coach both request for same athlete | Second blocked (one open request) |
| EC-11 | Request | Request for an athlete already assigned | Control hidden; if reached by link, show "Already covered" |
| EC-12 | Request | Admin assigns from a request | Request status Assigned; access opens with the assignment (v1.3, no consent step) |
| EC-13 | Request | Coach requests for a roster | One request per athlete created, one at a time in v1 |
| EC-14 | Request | *Superseded in v1.3 (no Not now; coach requests go straight to Admin).* | — |
| EC-15 | Consent | *Superseded in v1.3 (no in-app consent).* | — |
| EC-16 | Consent | *Superseded in v1.3.* Under-18 athlete: consent collected offline by the centre; Admin may record "Data consent on file" (informational); under-18 target rules still apply [L1] | — |
| EC-17 | Consent | *Superseded in v1.2 (no guardian consent in the app).* | — |
| EC-18 | Consent | *Superseded in v1.3 (no in-app withdrawal).* Athlete asks the centre to stop support | Admin ends the assignment; EC-04 / EC-06 handling applies [L2] |
| EC-19 | Age | Athlete turns 18 | Adult target rules apply from that day (AGE-02) |
| EC-20 | Age | Date of birth corrected at onboarding (athlete becomes 18 or under 18) | Daily age check applies new rules; under-18-only limits re-evaluated (AGE-02) |
| EC-21 | Consent | *Superseded in v1.3.* Assignment ends, then re-assigned | Access opens with the new assignment; "Data consent on file" is unchanged and gates nothing |
| EC-22 | Starter form | Athlete submits then wants to edit | Allowed until check-up opened; after that goes via Nutritionist as new version |
| EC-23 | Starter form | Athlete abandons draft | Draft retained; "Continue: step n of 6" |
| EC-24 | Starter form | Allergy selected "None known" then adds one | "None known" cleared automatically on adding an allergen |
| EC-25 | Starter form | Nutritionist edits athlete's allergy | New entry shows Nutritionist as author; athlete's original kept in history; confirmation reset to "Not yet confirmed" |
| EC-26 | Starter form | Allergy added after plan published | Re-check; conflicting meals "Do not follow"; review prompt (SAF-04) |
| EC-27 | Starter form | Allergy removed after plan published | "Do not follow" marks stay until the Nutritionist clears them |
| EC-28 | Starter form | Athlete without phone | Nutritionist or helper fills; each field shows who entered it |
| EC-29 | Check-up | Athlete edits starter form while check-up draft open | Locked as soon as the check-up is opened |
| EC-30 | Check-up | Hooper or load has fewer than the existing minimum entries | Trend shows "Not enough data"; no line below 4 points |
| EC-31 | Check-up | Anthropometry not published | Section A shows "Not published"; no entry fields |
| EC-32 | Check-up | New form version released while a draft is open | Draft stays on its original version; new check-ups use the new one |
| EC-33 | Targets | Under-18 athlete: Nutritionist types a weight-loss or calorie-number target | Blocked with message (TGT-04) |
| EC-34 | Targets | Athlete turns 18 | Reference values become visible; existing targets unchanged |
| EC-35 | Targets | Target saved without reason | Blocked; inline error |
| EC-36 | Templates | Template edited after plans were created from it | Plans unchanged; new version for new use |
| EC-37 | Templates | Template retired while in a draft plan | Draft keeps its copy; new plans cannot select it |
| EC-38 | Templates | Two Nutritionists edit the same template at the same time | Last write wins; both edits recorded in audit; version bumped each time (no approval since v1.2) |
| EC-39 | Templates | Template contains an allergen tag matching the athlete | Allowed in template; conflict surfaced at plan publish |
| EC-40 | Plan | Publish with an unconfirmed allergy | *Changed in v1.3:* allowed; amber "Allergies not confirmed" warning (SAF-01) |
| EC-41 | Plan | Publish with allergy conflict | *Changed in v1.3:* blocked until the Nutritionist ticks "Reviewed" for that allergen; the meal shows a chip and sentence naming the allergen; the tick is stored with name and time |
| EC-42 | Plan | Athlete has a medical condition | **No medical check in v1** [L6]; Nutritionist judgement only |
| EC-43 | Plan | No sessions on the day / multiple sessions / competition day | Day type suggestion from calendar (Rest or light / highest load / Competition); Nutritionist confirms |
| EC-44 | Plan | Sessions cancelled or moved after publish | "Training changed; check today's plan"; targets unchanged |
| EC-45 | Plan | Athlete becomes Unfit or Restricted | Review prompt for Nutritionist; no automatic change |
| EC-46 | Plan | Review date passes | "Review date passed" prompt; plan stays Published |
| EC-47 | Plan | Copy from another plan | Personal data stripped (name, allergies, notes) |
| EC-48 | Plan | Two Nutritionists editing the same plan (after reassignment) | Edits require current assignment; stale draft shows "Changed by {name}. Reload to continue." |
| EC-49 | Plan | New version published while athlete is mid-log | Open day keeps the version it started with; next day uses new version [D12] |
| EC-50 | Logging | Athlete logs after 48 hours | Not allowed; shows "Too late to log this meal" |
| EC-51 | Logging | Athlete stops logging | "No data"; Nutritionist follow-up; never "did not eat" |
| EC-52 | Logging | Meal marked "Do not follow" | Response buttons disabled with reason |
| EC-53 | Logging | "Ate as planned" tapped, then Undo within 5 seconds | Marks reverted; audit holds final state only |
| EC-54 | Logging | Plan followed with zero meals logged | Shows "No data", not 0% |
| EC-55 | Logging | Meal planned but session cancelled | Meal stays planned; athlete may log or leave as "No data" |
| EC-56 | Coach | Coach view Off | Coach nutrition screens disappear; athlete's own views unchanged |
| EC-57 | Coach | Coach attached to athlete via session only | Counts as "own athlete" [D1] |
| EC-58 | Coach | Athlete hidden from coach | Coach sees "Not available" |
| EC-59 | Coach | Coach marks an expired action card done | Allowed with Undo; shows "Expired" label |
| EC-60 | Coach | Coach tries to read allergy/weight via the nutrition view | Not exposed; weight remains visible only through existing anthropometry [N-6, L3] |
| EC-61 | Coach | Athlete changes roster/coach | Old coach loses view at once |
| EC-62 | Admin | Counts group under 5 | "Fewer than 5" |
| EC-63 | Admin | Admin tries to open an athlete's Nutrition tab | Sees only "Nutrition support: Active/None" and "Data consent on file" |
| EC-64 | Roles | User holds Admin and Nutritionist roles | Active role decides what is visible; audit records active role |
| EC-65 | Roles | Role switch mid-edit with unsaved draft | Draft preserved; warning shown on switch |
| EC-66 | Data | Athlete deactivated | Assignment ends; data kept; no new meal checks; history readable by current Nutritionist only while assignment active, otherwise by nobody until reactivated |
| EC-67 | Data | Hooper/RPE entry later corrected by its owner | Nutrition reads the corrected value; no copy to update |
| EC-68 | Data | Athlete data import creates a duplicate athlete | Existing duplicate rules; nutrition records attach to one athlete id |
| EC-69 | Notifications | Notification would contain nutrition words | Blocked; only the three allowed texts |
| EC-70 | Language | Gujarati/Hindi labels longer than English | Must not clip or wrap chips; verify before release [N-9] |
| EC-71 | Offline | Network drops mid-save | Autosave shows "Not saved, Retry"; nothing lost locally |
| EC-72 | Privacy | Athlete shares screenshot | Out of scope; no watermark in v1 |
| EC-73 | Multi-roster | Admin assigns a Nutritionist to a roster where some athletes are already covered | Already-covered athletes are skipped and named before and after saving (ASN-08) |
| EC-74 | Multi-roster | *Superseded in v1.2 (no Replace).* Admin ends the other assignment, then assigns | Earlier Nutritionist loses access at once (ASN-11) |
| EC-75 | Multi-roster | Athlete covered through Roster A also belongs to Roster B (different Nutritionist); athlete leaves Roster A | Roster B's Nutritionist covers the athlete at once (live fallback, ASN-12, D15) |
| EC-76 | Multi-roster | Athlete joins a second roster that already has a different Nutritionist | No change to coverage; the athlete stays with the earlier Nutritionist (ASN-09) |
| EC-77 | Multi-roster | Roster A's Nutritionist assignment ends while the athlete is in Roster B (assigned to someone else) | Same as EC-75: Admin prompt, no auto-transfer |
| EC-78 | Multi-roster | An individual assignment is removed while a roster assignment still covers the athlete | Coverage falls back to the roster assignment at once (ASN-12, D15) |
| EC-79 | Body measure | Nutritionist records a body measure dated more than 30 days back or in the future | Rejected with message (CHK-06) |
| EC-80 | Body measure | Recorded value trips the unusual-result limit | "Keep this value?"; Keep records the flag and decision; Correct returns to the field |
| EC-81 | Body measure | Nutritionist's assignment ends after recording | The result stays published in the Sports Science Library; the Nutritionist loses nutrition access; correction window rules of the SSL apply |
| EC-82 | Targets | g/kg unit chosen with no published body mass | Unit disabled with "No body mass on record — record one or use g/day" (TGT-05) |
| EC-83 | Squad plan | Any of C2 to C13 | Per the conflict table in §4.12 |

---

## 9. Non-functional requirements
| ID | Requirement |
|---|---|
| FR-NUT-NFR-01 | Athlete screens usable at 375px: no sideways scroll, 48px targets, bottom nav max 5 items. |
| FR-NUT-NFR-02 | Contrast 4.5:1 for text, 3:1 for icons; status as icon plus word; no red/amber/green for food or adherence; reduced motion respected; usable at 200% zoom. |
| FR-NUT-NFR-03 | Autosave drafts with visible save state ("Saving…", "Saved 07:42", "Not saved, Retry"). |
| FR-NUT-NFR-04 | Every list has distinct empty states (nothing yet, no match, not available). |
| FR-NUT-NFR-05 | Nutrition data is class `medical`; access checks are server-side in a real build (prototype masking is visual only). |
| FR-NUT-NFR-06 | The deep link reflects screen, athlete and tab. |

---

## 10. Acceptance tests
| ID | Test | Expected | Covers |
|---|---|---|---|
| AT-NUT-01 | Nutritionist opens an assigned athlete | Workspace opens with all four tabs | §3.1 |
| AT-NUT-02 | *Superseded in v1.3:* Nutritionist opens an assigned athlete with no starter form | Workspace opens; Plan tab works; amber "Allergies not confirmed" | §3.1, SFM-06 |
| AT-NUT-03 | Nutritionist searches for an unassigned athlete | Not listed | §3.1 |
| AT-NUT-04 | Admin opens the Nutrition tab of an athlete | Status and "Data consent on file" only; no content | ASN-07, CON-08 |
| AT-NUT-05 | *Superseded in v1.3:* athlete logs in | No consent screen; starter form skippable; About me shows the read-only "Who sees your nutrition data" card | CON-07, SFM-01 |
| AT-NUT-06 | *Superseded in v1.3:* Admin ticks "Data consent on file" for an under-18 athlete | Recorded with name and date; nothing else changes; under-18 target rules apply | CON-08 |
| AT-NUT-07 | *Superseded in v1.2 (no guardian consent).* | — | — |
| AT-NUT-08 | *Superseded in v1.3 (no in-app withdrawal).* | — | — |
| AT-NUT-09 | Athlete turns 18 | Adult target rules apply | AGE-02 |
| AT-NUT-10 | Athlete sends request; coach sends one for same athlete | Second blocked | REQ-03 |
| AT-NUT-11 | Coach requests | Request goes straight to Admin; athlete gets the read-only notice; coach sees status only | REQ-05, 06 |
| AT-NUT-12 | Request resolved Assigned | Access comes from the assignment, not the request | REQ-08 |
| AT-NUT-13 | Roster assigned; athlete joins | Covered and workable at once; "Needs plan" if the roster had a squad plan | ASN-02, SQD-07 |
| AT-NUT-14 | Athlete leaves roster / end date passes | Nutritionist access ends; plan "Review pending" | ASN-03 |
| AT-NUT-15 | Second Nutritionist assigned to same athlete | Athlete skipped and named; first stays | ASN-05, ASN-08 |
| AT-NUT-16 | Starter form with "None known" then an allergen | None known cleared | EC-24 |
| AT-NUT-17 | Nutritionist edits an allergy | Author shown; confirmation resets | EC-25 |
| AT-NUT-18 | Publish with unconfirmed allergy | Publishes; amber warning shown (v1.3) | SAF-01 |
| AT-NUT-19 | Publish with allergy conflict | Blocked until "Reviewed" ticked; meal flagged | SAF-01 |
| AT-NUT-20 | Allergy added after publish | Meals "Do not follow"; prompt | SAF-04 |
| AT-NUT-21 | Under-18 athlete: weight-loss/calorie target | Blocked | TGT-04 |
| AT-NUT-22 | Reference values for under-18 | Hidden with message | TGT-03 |
| AT-NUT-23 | Template create/edit/retire by Nutritionist; by Admin; by Coach | Allowed, not allowed, not allowed | TPL-02 |
| AT-NUT-24 | Edit an Active template | Version bumped; published plans unchanged | TPL-03 |
| AT-NUT-25 | Publish plan with athlete having a medical condition | Publishes (no medical check in v1); [L6] flagged in docs | SAF-03 |
| AT-NUT-26 | Plan copy | No personal data copied | PLN-01 |
| AT-NUT-27 | Athlete with no plan | "Plan being prepared." | PLN-06 |
| AT-NUT-28 | "Ate as planned" then Undo | Reverted within 5 seconds | LOG-01 |
| AT-NUT-29 | Log a meal 49 hours late | Not allowed | LOG-02 |
| AT-NUT-30 | 0 of 3 meals logged | "No data"; plan followed not shown as 0% | LOG-04, 05 |
| AT-NUT-31 | Coverage below 50% | "Not enough data" | LOG-04 |
| AT-NUT-32 | Search all athlete and coach logging screens | No calories, streak, rank, gauge, photo, weight | LOG-06 |
| AT-NUT-33 | Coach view default | Plan and follow-up on | CRD-01 |
| AT-NUT-34 | Coach opens athlete's nutrition card | Only CRD-02 items | CRD-02, 03 |
| AT-NUT-35 | Admin sets view Off | Coach nutrition screens vanish | CRD-07 |
| AT-NUT-36 | Nutritionist hides an athlete | Coach sees "Not available" | CRD-06 |
| AT-NUT-37 | Coach marks card done; Undo | Works for 5 seconds | CRD-04 |
| AT-NUT-38 | Athlete changes roster | Old coach loses view at once | CRD-07 |
| AT-NUT-39 | Admin counts with a group of 3 | "Fewer than 5" | ADM-02 |
| AT-NUT-40 | Notification inspection | Only the three allowed texts | NTF-01 |
| AT-NUT-41 | Open nutrition data as Nutritionist and as Coach | Access log entries written | AUD-02 |
| AT-NUT-42 | Search nutrition screens for "assessment" | No occurrences | CHK-01 |
| AT-NUT-43 | Search nutrition screens for due dates/timers/overdue | None | §1.3 |
| AT-NUT-44 | Medic and Physio open an athlete | No nutrition content; Medic flow unchanged | §2 |
| AT-NUT-45 | Hooper, RPE, availability, anthropometry regression | Behave as before | §7 |
| AT-NUT-46 | 375px walkthrough of athlete screens | No sideways scroll; 48px targets | NFR-01 |
| AT-NUT-47 | Role switch Admin ↔ Nutritionist | Visibility follows active role | EC-64 |
| AT-NUT-48 | Athlete deactivated | Assignment ends; no new meal checks | EC-66 |
| AT-NUT-49 | Athlete in Roster A (Priya) and Roster B; Admin assigns Ravi to Roster B | Dialog names the athlete as skipped; athlete stays with Priya | ASN-08, ASN-09 |
| AT-NUT-50 | *Superseded in v1.2 (no Replace).* | — | — |
| AT-NUT-51 | Athlete has an individual assignment (Ravi) and is in Roster A (Priya) | Ravi applies; athlete listed only under Ravi | ASN-09, ASN-10 |
| AT-NUT-52 | Athlete leaves the covering roster but remains in Roster B | Roster B's Nutritionist covers at once | ASN-12 |
| AT-NUT-53 | Nutritionist opens their list, athlete in two assigned rosters | Athlete appears once, under the covering Nutritionist only | ASN-05 |
| AT-NUT-54 | Admin counts with overlapping rosters | Each athlete counted once | ASN-05, ADM-02 |
| AT-NUT-55 | Admin ends an assignment | Audit entry with who and when; Nutritionist access ends | ASN-11, AUD-01 |
| AT-NUT-56 | Check-up Body step with no body data → Record body measure | Value appears in the table, in Sports Science Library All results as "Ad hoc · Nutrition", and in the athlete's own results | CHK-05, 06 |
| AT-NUT-57 | Targets with no body mass, then after recording one | g/kg units disabled with hint, then enabled with "using {kg} ({date})" | TGT-05 |
| AT-NUT-58 | Squad plan on a roster where one athlete has a plan, one has an allergen clash, one is covered by another Nutritionist | Skipped / Draft / Excluded respectively; others Published | SQD-01 to 04, C2, C3, C5 |
| AT-NUT-59 | New template version → Update plans | Customised plans skipped and listed; others get a new version | SQD-09 |
| AT-NUT-60 | Search all Nutrition screens for kcal, "household portion", consent gates | None; only "Data consent on file" (Admin) and the About me card copy | UNT-01, CON-07, 08 |
| AT-NUT-61 | Workspace Overview | Nutrition profile only; no load, wellness, injury or other profile sections; no "View full profile" | PRO-01 |
| AT-NUT-62 | Requests → select athlete → Back | Opens in Nutrition › Athletes (not the athlete profile); Back returns to Requests | §3.4 |
| AT-NUT-63 | Athlete profile → Nutrition tab as Nutritionist | View-only; plan status and warnings; only action "Open in Nutrition"; no consent state | PRO-03 |
| AT-NUT-64 | Athlete Today | Metric amounts ("150 g", "250 ml") and timings ("45 min before training") | UNT-01 to 05 |

---

## 11. Dependencies

| # | Dependency | Needed for | Status | Risk |
|---|---|---|---|---|
| DEP-01 | **Onboarding date of birth and age** (PM-45) | Under-18 rules | Exists | If DOB is wrong or missing the gating breaks; onboarding must make DOB mandatory |
| DEP-02 | **Roster membership and coach attachment** | Assignment, "own athletes" for coach | Exists; "own athlete" definition for coach to confirm [D1] | Wrong scope would expose or hide data |
| DEP-03 | **Hooper check** (`wellness_and_rpe.md`) | Trends, check-up | Exists; minors self-reporting still needs a legal check (O-W13) | Minors' nutrition data joins the same legal review [L1] |
| DEP-04 | **Session RPE and load** | Load trend | Exists; athlete-logged RPE still open (O-W15) | Load missing = "Not enough data" |
| DEP-05 | **Availability / readiness** | Status strip, review prompt | Exists (Medical flow, read only) | None |
| DEP-06 | **Sports Science Library anthropometry** | Check-up section A; g/kg targets; ad-hoc body measure (CHK-05) | Exists (PM-34, 35, 47); PM-35 visibility to coaches. Ad hoc origin added to `FRD_sports_science_library_complete.md` v1.1 (2.3, 12.5) | Coach sees weight through that section [N-6]; Medic ad-hoc recording not decided (SSL GAP-26) |
| DEP-07 | **Sessions and calendar** | Day type suggestion, "Training changed" | Exists | Calendar gaps mean the Nutritionist confirms manually |
| DEP-08 | **RBAC and role switcher**, access log, audit | Permissions, AUD | Exists | Nutritionist role row to be added to RBAC matrix |
| DEP-09 | **Notification area** | Three neutral notices | Exists; alerts spec on hold | Keep to the three texts |
| DEP-10 | **Admin dashboard assignment pattern** | Assignment UI | Exists (Medic/Physio) | Needs a Nutritionist variant |
| DEP-11 | **Design system and 07a components** | All screens | Exists | None |
| DEP-12 | **Medic and injury flows** | None (deliberately independent) | Unchanged by PM | L6 gap: no medical check |
| DEP-13 | **Legal review** (DPDP minors, consent, retention, coach view) | Real use | Not started | Blocks real deployment, not the prototype |
| DEP-14 | **Sports nutritionist and doctor review** | Real use | Parked [L5] | Reference values second-hand |
| DEP-15 | **Food database licence** (ICMR-NIN) | Later calorie logging and recipes | Not requested | Out of v1 scope |
| DEP-16 | **Documents to update:** `onboarding_and_rbac.md` (Admin assignment, "Data consent on file", Nutritionist row), Sports Science Library (visibility; Ad hoc origin done in v1.1 of the complete FRD), `wellness_and_rpe.md` (one note) | Consistency | Partly done | Drift between specs |
| DEP-17 | **Prototype prompts** 08a to 08f, and the Programme/Session UX update 09 | Prototype build | Written, not run | 09 changes Programme and Session screens that nutrition links to |

---

## 12. Risks
| Risk | Effect | Mitigation |
|---|---|---|
| **No medical check before a plan publishes** [L6] | A plan could conflict with a medical condition | Parked by PM; revisit when the Medic flow reopens; Nutritionist warned in training material |
| **Coach view on by default** [L3] | Pressure on young athletes about food | Banner, limited fields, hide option, Admin can lower or switch off; legal review parked |
| **Coach sees weight via anthropometry** [N-6] | Weight visibility the nutrition view otherwise forbids | Decide whether PM-35 should be limited for coaches |
| **Minors' data and consent** [L1, L7] | Compliance exposure | Consent collected offline by the centre; the app records only "Data consent on file" (informational) and does not check it; legal review of the offline process parked |
| **Reference values second-hand** [L5] | Wrong or outdated ranges | Editable values with source and version; hidden for under-18; clinical review parked |
| **Hooper already visible to all staff** (FR-ACC-03) | The About me "Who sees your nutrition data" card may imply the Nutritionist is the only reader | Wording uses "your nutritionist can read"; reconcile with the wellness spec |
| **Scope creep into calories** | Food-data licence and disordered-eating risk | Out of v1; adult-only when built; no kcal unit anywhere (UNT-01) |
| **Access without any in-app consent** [L1] | A Nutritionist can open an athlete's data on assignment alone, even if the centre never collected consent | "Data consent on file" lets Admin track it; access log and audit; legal review of the offline process |
| **Allergies non-blocking** | A plan may publish before allergies are confirmed | Amber warnings everywhere; allergen clashes need a named "Reviewed" tick; post-publish re-check (SAF-04) |

---

## 13. Locked decisions [PM]
- Admin assigns the Nutritionist to rosters and athletes (rule from Shrey D17; confirm for Standalone as N-1).
- No change to the Medic or injury flows; Medic pause and all Medic-side items removed; **clinical review flow parked**.
- Coach view **on** by default.
- Templates: the **Nutritionist** creates, edits and retires; **no approval**; Admin has no template rights [PM-54, replaces PM-53].
- *Superseded in v1.3:* ~~every athlete accepts consent in-app~~. **No in-app consent** [PM-54 r2]: access = an active assignment only; consent is collected offline; Admin records "Data consent on file" (informational).
- **Allergies never block**; an allergen clash needs a "Reviewed" tick before publishing [PM-54 r2].
- **Check-up and targets optional**; tabs, not a step lock [PM-54 r2].
- **Metric units and pickers** everywhere in Nutrition; no kcal [PM-54 r2].
- **Templates under the Nutrition nav group** (Athletes, Requests, Templates) [PM-54 r2].
- **Body measure Option A**: recorded from the check-up and published to the Sports Science Library as an Ad hoc result [PM-54 r2].
- **Squad plan**: one plan per athlete; when an athlete already has a plan, the default is **Skip** [PM-54 r2].
- **Multi-assign** of rosters and athletes in one action; live roster coverage; no join prompts; already-covered athletes skipped with names [PM-54].
- **Separate screens per stage** for the Athlete; tabs for the Nutritionist workspace since v1.3 (§3.4) [PM-54, PM-54 r2].
- Age from onboarding; no unknown-age rule.
- Nutritionist reads existing Hooper, load, availability and anthropometry; no new check-in or effort rating.
- No due dates, timers or overdue states.
- No calories in v1; no streaks, ranks, scores or comparisons.

## 14. Parked legal and compliance flags (pick up later or when asked)
| # | Flag |
|---|---|
| L1 | Legal: DPDP Act 2023 requires verifiable guardian consent for minors' data; consent is collected offline by the centre; app records 'Data consent on file' (informational). |
| L2 | Handling of old records when support stops (assignment ended at the athlete's request, or consent withdrawn offline): keep, hide, delete; athlete's own access afterwards (EC-18); access of a replacement Nutritionist to earlier records (ASN-11) |
| L3 | Coach view safeguarding (on by default) and the PM-35 weight visibility |
| L4 | Food data licence (ICMR-NIN permission; other databases' terms) |
| L5 | Clinical review: no sports nutritionist or doctor has reviewed ranges, check-up or rules |
| L6 | No Medic check before publishing a plan for an athlete with a medical condition |
| L7 | Whether the centre's offline consent covers a later Nutritionist reading earlier records (ASN-11, ASN-12). See L1 |
| L8 | Under-18 messaging and supplements when built later |
| L9 | Questionnaire and framework licences |

## 15. Defaults awaiting confirmation
| # | Default | Where |
|---|---|---|
| D1 | "Own athletes" for a coach = member of a roster the coach is attached to, or in a session the coach supervises | §2 |
| D2 | "Ends soon" shown within 14 days of end date | §3.2 |
| D3 | *Retired in v1.3.1: no cooldown on re-sending a request (prototype behaviour, user summary 2026-12-05).* | REQ-07 |
| D4 | One active Nutritionist per athlete (effective coverage); individual assignment takes precedence; earlier roster wins among rosters | ASN-05, ASN-09 |
| D13 | *Retired in v1.2: skip is the only behaviour (PM-54).* | ASN-08 |
| D14 | *Retired in v1.2: no Replace (PM-54).* | ASN-11 |
| D15 | When the covering assignment ends, the next applicable assignment covers the athlete at once, with no Admin prompt (prototype behaviour) | ASN-12 |
| D5 | Deactivated Nutritionist: "Nutritionist unavailable", Admin reassigns | ASN-06 |
| D6 | *Retired in v1.2: no re-consent at 18 (PM-54).* | CON-05 |
| D7 | Late meal entry window 48 hours | LOG-02 |
| D8 | Plan followed uses ½ weight for Partly | LOG-03 |
| D9 | Default coverage limit 50% | LOG-04 |
| D10 | *Retired in v1.3: no in-app withdrawal.* | EC-18 |
| D11 | *Retired in v1.3: no in-app consent.* | EC-21 |
| D12 | A newly published version applies from the next day for athletes mid-log | EC-49 |
| N-1 | Admin assignment applies to Standalone | ASN-01 |
| N-6 | Coach and anthropometry weight visibility | CRD-09 |
| N-9 | Gujarati and Hindi label fit | EC-70 |

## Sources
- INT-13 — Shrey's nutrition flow context v1 (Read in full 2026-12-02; the files it cites were not opened). INT-14 — `nutrition_flow.md` v0.2 (this project; derived from INT-13 and the PM decisions below).
- INT-03 — `FRS_flow1_training_and_attendance.md` v1.4 (FR-ACC-01 to 04, format and permissions model): Read in part.
- INT-07 — `wellness_and_rpe.md` v0.2 (Hooper, RPE, O-W1, O-W13, O-W15), `medical_roles_and_responsibilities.md` (O-P10): Read in part. INT-05 — `onboarding_and_rbac.md`, `dashboards_admin_coach.md`: Read in part.
- PM-05 (Guardian removed), PM-34, PM-35, PM-45, PM-47 (anthropometry and age display), PM-52 (scope), PM-53 (no Medic change, legal parked, clinical review parked, coach view on, Admin or Nutritionist approves templates (superseded by PM-54), age from onboarding).
- PM-54 (2026-12-04): multi-assign, no guardian, no template approval, roster grouping, separate screens. *Numbering note:* `sources_register.md` currently lists PM-54 and PM-55 as Psychologist-flow decisions; this document's PM-54 tags refer to the nutrition simplification of 2026-12-04 and need a register entry.
- **PM** — PM-54 round 2 (tagged **[PM-54 r2]**), PM/user decisions of 2026-12-04 after screen review, recorded in `prototype/prototype_update_prompt_08f_nutrition_round2_squad_plans_metric.md`: no consent anywhere (access = assignment); allergies non-blocking with a "Reviewed" tick for clashes; check-up and targets optional; metric units everywhere and pickers, no kcal; Templates under the Nutrition nav group; squad plan with **Skip** as the default; body measure **Option A** (recorded from the check-up, published to the Sports Science Library as Ad hoc). Workspace Overview = nutrition profile only, athlete-profile Nutrition tab view-only with "Open in Nutrition", Requests opening inside Nutrition: same source (Parts B and E).
- **Read** — `Sports Science Library/FRD_sports_science_library_complete.md` §2.2–2.3 (read 2026-12-04): the Nutritionist may record body measures when assigned (`[REC-01]`); no measurement request type exists (request types are Late entry and Correction only).
- **Model** — the squad plan conflict rules C2 to C13, the unit lists by target name, the food units, the timing model (relative anchors and minute steps, 15-minute clock steps), the stepper increments, the 30-day back-date and 7-day correction limits for body measures, edge cases EC-79 to EC-83, acceptance tests AT-NUT-56 to 64, the new use-case "why" columns (UC-N13 to N15, UC-AD7) and the v1.3 worked example: proposed, not validated with users, a nutritionist or a lawyer. The DPDP Act 2023 statement in L1 is as worded by the PM in prompt 08f; the Act was not opened for this document (not verified here).
- Use cases UC-AD1 to UC-S4 and the worked example in §3.5 (added 2026-12-04, at the PM's request): the "why" for each use case is a **Model** proposal derived from the requirements in section 4 and the screens in §3.4. Not validated with athletes, coaches or a Nutritionist. Names in the worked example are prototype seed users.
- **PM** — §0 summary (added 2026-12-05): the user's own description of how the prototype works after 08f, given as content for this document.
- **Read** — two points in §0 were checked against the prototype code on 2026-12-05 and corrected to match it:
  - `submitNutritionRequest` in `useAmsStore.ts` sends a support request to the Admin queue. `NutritionQueuePage.tsx` (Nutrition › Requests) shows coach *review* requests.
  - No cooldown logic exists, so REQ-07 was changed.
- External reference ranges (2016 joint position paper, AIS, NADA India, IOC) come second-hand through INT-13 and are **Snippet-level** until reopened. Edge cases EC-01 to EC-72 and the defaults D1 to D12 are model proposals not tested with users and not reviewed by a nutritionist, doctor or lawyer.
