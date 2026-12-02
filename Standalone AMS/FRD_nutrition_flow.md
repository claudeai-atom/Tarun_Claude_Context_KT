# Functional Requirements Document (FRD)
## Standalone AMS — Nutrition Flow

| | |
|---|---|
| Version | 1.1 draft |
| Changes in 1.1 (2026-12-02) | **Multi-roster conflict rule** added: an athlete can belong to several rosters, so a roster assignment is a way of selecting athletes, not ownership; one active Nutritionist per athlete; overlap preview with Skip (default) / Replace / Cancel; individual beats roster, earlier roster wins; handover on replace; no automatic transfer (FR-NUT-ASN-05, 08 to 12, EC-02, EC-03, EC-73 to 78, AT-NUT-49 to 55, D4, D13, D14, L2/L7 notes). Rule is a model proposal; Skip as default and handover access to earlier records await PM confirmation |
| Date | 2026-12-02 |
| Audience | Development, QA, Design, Product |
| Status | **Draft.** Locked items are PM decisions (tag **[PM]**). Items tagged **[D#]** are proposed defaults awaiting confirmation (section 15). Items tagged **[L#]** are parked legal and compliance flags (section 14). Not reviewed by a sports nutritionist, doctor or lawyer. |
| Built from | `nutrition_flow.md` v0.2 (itself derived from Shrey's nutrition context, INT-13), `FRS_flow1_training_and_attendance.md`, `wellness_and_rpe.md`, `onboarding_and_rbac.md`, `sources_register.md` |
| Prototype prompts | `prototype/prototype_update_prompt_08a` to `08d` |

**Reading this document:** "shall" is a requirement. Every requirement has an ID (`FR-NUT-<area>-nn`) for tickets and tests. Where this document and an older nutrition note differ, **this document applies**. Wherever Standalone already has a feature, this document **reads it and does not rebuild it** (section 1.4).

---

## 1. Overview

### 1.1 Purpose
Let an Admin-assigned Nutritionist support athletes with a published, reasoned diet plan, and let athletes follow it with a light meal check, without changing the Medic or injury flows, and without ever turning food data into a score, a rank or a selection input.

### 1.2 Goals
1. A Nutritionist can go from "assigned and consented athlete" to a **published plan** through one guided path, with allergy and consent safety checks that block publishing.
2. An athlete sees a clear plan, logs meals in a few taps, and is never shown calories, streaks or comparisons.
3. A coach sees a **limited** follow-up view that supports the athlete without exposing private nutrition information.
4. Every access, change and decision is traceable.

### 1.3 Scope
**In scope:** nutrition support requests; Admin assignment; consent; starter form; nutrition profile; Nutrition check-up; trends and review prompts; targets with reasons; reference values; templates; plans and versions; publish safety checks; meal check logging; action cards; coach limited view; Admin settings and counts; notifications; audit.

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
| Body measurements | Anthropometry, Sports Science Library (PM-34, 35, 47) | Read published values; no re-entry |
| Athlete age | Date of birth captured at onboarding; full date of birth visible only to Admin and the athlete, others see age (PM-45) | Under-18 decided from onboarding age; **no unknown-age case** [PM] |
| Roles | 12 fixed roles incl. Nutritionist, role switcher | Reuse |
| Staff-to-roster assignment pattern | Admin dashboard assign controls | Reuse for Nutritionist assignment |
| Audit and access log; `medical` data class | RBAC and medical specs | Reuse |
| Design system and shared components | Prototype 07a | Reuse (prompt 08d) |

---

## 2. Users and roles

| Role | Part in this flow |
|---|---|
| **Admin** | Assigns the Nutritionist to rosters and athletes; handles support requests; records guardian consent; approves and retires templates; sets the coach view; sees counts only. **Never sees diet, plan, starter form or message content.** |
| **Nutritionist** | Works only with assigned and consented athletes. Reviews starter forms, confirms allergies, runs check-ups, sets targets, builds and publishes plans, writes action cards, hides an athlete from the coach, manages and approves templates. |
| **Athlete** | Accepts consent (adult), fills the starter form, follows the plan, logs meals, requests support. |
| **Coach** | Requests support; sees the limited follow-up view for own athletes; marks action cards done; asks for a review. |
| **Medic** | **No nutrition role in v1.** |
| Physio, Psychologist, S&C, Biomechanist, Analyst, Team Manager | None. Psychology notes are never shared. |
| **Guardian** | No screen. Consent recorded by Admin. |

**"Own athletes" for a coach [D1]:** an athlete who is a member of a roster the coach is attached to, or who is in a session the coach supervises (the existing rule for coach scope; to be confirmed against `dashboards_admin_coach.md`).

---

## 3. Core concepts and states

### 3.1 Access rule (the master gate)
The Nutritionist can open an athlete's nutrition data only when **all** hold: the athlete has an **Active assignment** (roster or individual, not ended), **Consent = Given**, and the athlete is active in the system. Any one missing: the athlete shows to the Nutritionist as **"Consent pending"** (or removed from their list) with **no data**.

```mermaid
stateDiagram-v2
  [*] --> NoSupport
  NoSupport --> Requested: athlete or coach sends request
  Requested --> Assigned: Admin assigns
  Requested --> NoSupport: Not taken forward / Already covered
  NoSupport --> Assigned: Admin assigns directly
  Assigned --> ConsentPending: (no consent yet)
  ConsentPending --> Active: adult accepts / Admin records guardian consent
  Active --> ConsentPending: consent withdrawn / athlete turns 18
  Active --> Ended: end date passes, athlete leaves roster, assignment removed
  ConsentPending --> Ended: end date passes
  Ended --> Assigned: Admin assigns again
```

### 3.2 States by object
| Object | States | Notes |
|---|---|---|
| Request | Waiting, Assigned, Not taken forward, Already covered | One open (Waiting) request per athlete |
| Assignment | Active, Ended (display "Ends soon" within 14 days **[D2]**) | Roster or individual, mandatory end date |
| Consent | Pending, Given, Withdrawn | Adult by athlete; under 18 by Admin-recorded guardian consent |
| Starter form | Not started, Draft, Submitted | Athlete edits until the Nutritionist opens the check-up |
| Allergy record | Not yet confirmed, Confirmed (date, by) | Confirmation required before publish |
| Check-up | Draft, Submitted | Versioned form; submitted check-ups are read-only |
| Target | Active, Superseded | Every change keeps history |
| Template | Draft, Approved, Retired | Versioned |
| Plan | Draft, Published, Ended | Versioned; "Review pending" is a flag, not a state |
| Plan meal | Normal, Do not follow | Set by a new allergy; cleared only by the Nutritionist |
| Meal check | Had it, Partly, Missed, No data | No data is the default |
| Action card | Open, Done, Expired (past its valid-to date) | Expired is display only |
| Coach view setting | Off, Follow-up only, Plan and follow-up | Default **Plan and follow-up** [PM] |
| Hide from coach | Visible, Hidden | Private reason |

### 3.3 End-to-end journey
```mermaid
flowchart TD
  A[Athlete/Coach: Request support - optional] --> B[Admin: Requests list, oldest first]
  B -->|Assign| C[Admin: Assign Nutritionist to roster or athlete + end date]
  B -->|Not taken forward / Already covered| Z[Requester sees status only]
  C --> D{Consent?}
  D -->|Adult| E[Athlete accepts notice]
  D -->|Under 18| F[Admin records guardian consent]
  E --> G[Access gate open]
  F --> G
  G --> H[Athlete: Starter form]
  H --> I[Nutritionist: reviews form, confirms allergies]
  I --> J[Nutritionist: Nutrition check-up]
  J --> K[Targets with reasons]
  K --> L[Plan from template/copy/blank]
  L --> M{Publish checks pass?}
  M -->|No| L
  M -->|Yes| N[Publish plan version]
  N --> O[Athlete: Today and meal check]
  O --> P[Nutritionist: log review, action cards, follow-up]
  P --> Q[Coach: limited view, marks cards done]
  P --> R[New plan version or end plan]
```

---

## 4. Requirements

### 4.1 Requests (REQ)
| ID | Requirement |
|---|---|
| FR-NUT-REQ-01 | An athlete (for self) and a coach (for an own athlete or own roster) shall be able to send "Request nutrition support". The control is hidden once a Nutritionist is assigned to that athlete. |
| FR-NUT-REQ-02 | The form shall hold: who; a reason from the list (Food allergy or intolerance, Vegetarian or special diet, Low energy or tiredness, Competition or travel, Injury or recovery, Growth, Other); an optional note up to 200 characters with the helper "No medical details here". It shall contain **no weight, calorie or body-image wording**. |
| FR-NUT-REQ-03 | Only one Waiting request per athlete shall exist; a second shall be blocked with "A request is already open for this athlete." |
| FR-NUT-REQ-04 | Admin shall see requests oldest first with "Waiting since {date}" (no due date, no overdue state) and choose Assigned (opens assignment), Not taken forward (short reason required) or Already covered. |
| FR-NUT-REQ-05 | The requester shall see only the request status. A coach shall never learn consent or nutrition details. |
| FR-NUT-REQ-06 | A coach's request shall send the athlete a neutral in-app notice "Your coach asked for nutrition support. Nothing is shared until you agree." with Agree / Not now. "Not now" closes it quietly. |
| FR-NUT-REQ-07 | A declined request shall be re-sendable after 30 days **[D3]**. |
| FR-NUT-REQ-08 | **A request shall never grant access.** |

### 4.2 Assignment (ASN)
| ID | Requirement |
|---|---|
| FR-NUT-ASN-01 | Admin shall assign a Nutritionist to a roster or to an individual athlete; **an end date is required**. **[PM; applies Shrey D17 to Standalone, confirm N-1]** |
| FR-NUT-ASN-02 | A roster assignment shall cover current members. When an athlete joins an assigned roster, Admin shall get the prompt "{name} joined {roster}. Add to nutrition support?" (Add / Not now); the athlete shall not be added silently. |
| FR-NUT-ASN-03 | When an athlete leaves the roster, the assignment is removed, or the end date passes, the Nutritionist shall lose access at once and the athlete's plan shall show "Review pending". The athlete keeps the current plan unless it has a "Do not follow" meal. |
| FR-NUT-ASN-04 | The assignments list shall show two ticks per row, "Assigned" and "Consent", plus end date and status. |
| FR-NUT-ASN-05 | An athlete shall have **exactly one active Nutritionist** at a time **[D4]**. A roster assignment selects athletes; it does not make the roster the owner. The system shall record the **effective coverage per athlete** (section 6.1, NutritionCoverage), and every Nutritionist list, access check and count shall use effective coverage, not roster membership. An athlete in two assigned rosters therefore appears once, under one Nutritionist. |
| FR-NUT-ASN-06 | If a Nutritionist user is deactivated, their assignments shall show "Nutritionist unavailable" and Admin shall be able to reassign; open plans remain readable by the new Nutritionist only after reassignment. **[D5]** |
| FR-NUT-ASN-07 | Admin shall not see diet, plan or starter-form content from the assignment screen. |
| FR-NUT-ASN-08 | **Overlap preview.** Before saving a roster or individual assignment, the screen shall list athletes who already have another active Nutritionist, grouped by that Nutritionist (for example "5 athletes in this roster already have a nutritionist: Priya covers 3, Ravi covers 2."). Admin chooses **Skip these athletes** (default **[D13]**), **Replace for these athletes**, or **Cancel**. Nothing is replaced without that choice. |
| FR-NUT-ASN-09 | **Precedence.** An individual assignment takes precedence over any roster assignment. Among roster assignments, the earlier active one applies; the later one does not apply to athletes it overlaps (they remain "Covered by" the earlier one). |
| FR-NUT-ASN-10 | **Coverage display.** The assignments list and the athlete row shall show "Covered by {Nutritionist} ({source roster or Individual})" and, where another assignment overlaps but does not apply, "Also in {roster}, assigned to {Nutritionist} (not applied)". |
| FR-NUT-ASN-11 | **Handover on Replace or reassignment.** The earlier Nutritionist loses access at once. The new Nutritionist can read earlier plan versions, check-ups, starter form and targets for continuity **[D14, L2, L7]**. The active plan shows "Review pending" until the new Nutritionist reviews it. The athlete receives the neutral notice "Your nutritionist changed." and the change is audited with who, when and why. |
| FR-NUT-ASN-12 | **No automatic transfer.** When an athlete's covering assignment ends or the athlete leaves the covering roster while still belonging to another assigned roster, coverage shall **not** move by itself. Admin shall get the prompt "{name} is no longer covered. They are also in {roster} ({Nutritionist}). Transfer?" with Transfer / Not now. Until Admin acts, the athlete is uncovered and the plan shows "Review pending". |

### 4.3 Consent (CON) and age (AGE)
| ID | Requirement |
|---|---|
| FR-NUT-CON-01 | No access shall exist until assignment **and** consent both exist (section 3.1). |
| FR-NUT-CON-02 | **Adult** athlete: shall see a plain-words notice "Who can see my nutrition information" naming the Nutritionist and the coach (when the coach view is not Off), stating that the Nutritionist reads Morning check answers and training load, and that psychology notes are never included. Buttons "Accept" and "Not now"; **Accept is not pre-selected**. |
| FR-NUT-CON-03 | **Under 18** (from onboarding age): the athlete cannot accept. Admin records guardian consent with date, who gave it, and reference (all required). The athlete sees "Waiting for guardian consent recorded by your centre." |
| FR-NUT-CON-04 | An athlete may withdraw consent. New use shall stop at once for the Nutritionist and the coach; the athlete sees "Your earlier records are kept until your centre decides how to handle them." **Old-record handling is a parked legal flag [L2].** |
| FR-NUT-CON-05 | When an athlete turns 18 the system shall set consent to Pending, prompt "You are now 18. Please review and accept again.", and **not** enable anything on its own **[D6, L1]**. |
| FR-NUT-CON-06 | Admin shall see consent status and the guardian reference only. |
| FR-NUT-AGE-01 | Age for all nutrition rules shall come from the date of birth captured at onboarding; others than Admin and the athlete shall see age only. |
| FR-NUT-AGE-02 | Under-18 rules shall be evaluated at plan publish and on each daily check, so turning 18 or an age correction takes effect without manual work. |

### 4.4 Starter form (SFM) and profile (PRO)
| ID | Requirement |
|---|---|
| FR-NUT-SFM-01 | The starter form shall be available only after consent. Steps: Food preference; Allergies and intolerances; Foods to avoid; Daily routine and meal times; Supplements already taken; Review. |
| FR-NUT-SFM-02 | Food preference options: Veg, Egg, Non-veg, Vegan, Jain, Other (with text). Allergens list: Peanut, Tree nut, Milk, Egg, Gluten, Soy, Fish, Shellfish, Sesame, Other; severity Mild, Moderate, Severe; "None known" is an explicit choice. |
| FR-NUT-SFM-03 | The form shall **not** ask for weight, height, labs, goals, calories or a 24-hour recall. "Supplements already taken" is recorded without blame ("Telling us is fine. No one is blamed."). |
| FR-NUT-SFM-04 | Autosave draft, resume where left, submit. The Nutritionist sees "Starter form submitted". The athlete may edit until the Nutritionist opens the check-up; afterwards "Changes go through your nutritionist." and edits become new versions. |
| FR-NUT-SFM-05 | If the athlete cannot use the app, the Nutritionist (or an authorised helper) may fill the form; **every field shall show who entered it and when**. |
| FR-NUT-SFM-06 | **Allergies shall be confirmed by the Nutritionist** (tick with date and name) before any plan can publish; until then they show "Not yet confirmed". |
| FR-NUT-PRO-01 | The Nutrition tab on the athlete profile shall show: availability and permitted activity (read), Hooper and load trends (read), sessions and attendance (read), published anthropometry (read), the starter-form profile (allergies with confirmation state, food preference, foods to avoid, routine, supplements already taken), each field with who entered it and when. |
| FR-NUT-PRO-02 | Psychologist notes shall never appear. The Nutritionist shall not open clinical case details. |

### 4.5 Check-up (CHK), trends (TRD), targets (TGT)
| ID | Requirement |
|---|---|
| FR-NUT-CHK-01 | The assessment shall be named **"Nutrition check-up"**; nutrition screens shall never use the word "assessment". Fitness test results shall not be used to build diets. |
| FR-NUT-CHK-02 | Types: Intake, Follow-up, Pre-competition, Injury or recovery, Annual review. Sections: A Body (read published anthropometry), B Clinical (tiredness, frequent illness, stomach issues, appetite; Nutritionist's own notes), C Diet (24-hour recall, skipped meals, fluids), D Training and recovery, E Environment, F Behaviour. **No labs section in v1.** |
| FR-NUT-CHK-03 | Output shall hold findings, a **nutrition problem statement** with required parts "What", "Because of", "Shown by", goals each with a measure and date, and a review date. **No referral field.** |
| FR-NUT-CHK-04 | Forms shall be versioned ("Check-up form v1"); submitted check-ups shall be read-only and listed. Opening the check-up locks athlete edits to the starter form. |
| FR-NUT-TRD-01 | Trend cards (Hooper, load, availability, published anthropometry, goals, plan followed) shall be separate; **no combined score**. Each shows date and source. Load is labelled "Load, not calories". |
| FR-NUT-TRD-02 | Review prompts shall only ask a person to look and shall never change data: "New allergy or conflict", "Weight change beyond your limit" (Nutritionist-set, **no default**), "Repeated Missed or no data", "Athlete reported a concern", "New injury or Unfit", "Review date passed". Each has Dismiss and Open. |
| FR-NUT-TRD-03 | The system shall **never raise an automatic under-fuelling or eating-disorder alarm** from logged data. |
| FR-NUT-TGT-01 | A target shall store name (Energy, Carbohydrate, Protein, Fat, Fluid, Before training, During training, After training, Other), value or range typed by the Nutritionist, unit, source, **reason (required)**, set by, date and review date. History is kept. |
| FR-NUT-TGT-02 | The app shall not calculate energy from any equation and shall not suggest target values. |
| FR-NUT-TGT-03 | An editable **reference values** panel (carbohydrate, protein, fat, fluid ranges from the 2016 joint position paper, with source and version) shall be shown **only for athletes 18 and over**; for under-18 it is hidden with "Reference ranges are not shown for athletes under 18. Use your own qualified judgement." Reference values never fill a target themselves. |
| FR-NUT-TGT-04 | For under-18 athletes, a weight-loss target or calorie-number target shall not be savable ("Not allowed for athletes under 18 in this version."). |

### 4.6 Templates (TPL) and plans (PLN)
| ID | Requirement |
|---|---|
| FR-NUT-TPL-01 | Templates shall have three layers: base day (day type Rest or light, Moderate, Hard, Competition, Travel; meal slots with timing around training; food groups and household portions), preference version (Veg, Egg, Non-veg, Vegan, Jain), and notes. Meal items carry allergen and preference tags. **No nutrient values or calories.** |
| FR-NUT-TPL-02 | **Admin or Nutritionist** may approve (Draft → Approved) and retire a template [PM]; the approver and time are recorded. |
| FR-NUT-TPL-03 | Editing an Approved template shall create a new version and shall never change published plans. Retire hides it from selection. |
| FR-NUT-PLN-01 | A plan shall be created from a template, as a copy of another plan **without personal data** (athlete name, allergies, notes stripped), or blank. |
| FR-NUT-PLN-02 | A plan shall hold goal, start date, review date, targets (with reasons), day-type versions, meals with options and swaps, hydration, before/during/after training notes, competition notes, instructions, version and status (Draft, Published, Ended). |
| FR-NUT-PLN-03 | The system shall suggest today's day type from the athlete's session calendar; the Nutritionist confirms. Targets shall never recalculate automatically. |
| FR-NUT-PLN-04 | Publishing shall create a **plan version**; earlier versions stay readable by the Nutritionist; the athlete sees the current version and "What changed". |
| FR-NUT-PLN-05 | Nothing shall be published, approved or ended automatically because time has passed. A plan is Ended only by the Nutritionist with a short reason. The review date is an ordinary field; on passing it shows "Review date passed" as a prompt only. |
| FR-NUT-PLN-06 | No plan yet: athlete sees "Plan being prepared." If sessions change: "Training changed; check today's plan." |

### 4.7 Publish safety checks (SAF)
| ID | Requirement |
|---|---|
| FR-NUT-SAF-01 | Publish shall be disabled, with the reason shown beside the button, until all checks pass: (1) allergies confirmed; (2) no allergy conflict (a meal item's allergen tag matches an athlete allergy); (3) no food-preference conflict; (4) every target has a reason; (5) under-18 rules respected (TGT-03, TGT-04); (6) consent present. |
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
| FR-NUT-CRD-02 | **Follow-up only:** for own athletes (assigned and consented only) the coach sees "Plan active: Yes/No", logging coverage and plan followed (or "Not enough data"), "Needs a reminder", action cards. **Plan and follow-up:** also meals and timing, fluid and before/after training instructions. |
| FR-NUT-CRD-03 | The coach shall **never** see: check-up or clinical notes, allergy details, calorie or nutrient numbers, supplements, weight or body composition from this module, starter form, targets, messages. |
| FR-NUT-CRD-04 | The coach may mark an action card done (with Undo), "Ask nutritionist to review" (neutral item to the Nutritionist queue), and "Request nutrition support". The coach cannot edit or comment. |
| FR-NUT-CRD-05 | Every coach nutrition screen shall show "Nutrition follow-through is never used for attendance, selection or punishment." |
| FR-NUT-CRD-06 | The Nutritionist may hide one athlete from the coach with a private reason; the coach sees "Not available". |
| FR-NUT-CRD-07 | With the setting Off, all coach nutrition screens disappear and nothing else changes. A coach loses the view at once when the athlete changes roster or coach, or consent is withdrawn. |
| FR-NUT-CRD-08 | The coach dashboard card "Nutrition follow-up" lists only names of athletes marked "Needs a reminder"; no counts of "bad" athletes, no ordering, no comparison. |
| FR-NUT-CRD-09 | **Parked [L3]:** safeguarding and legal review of the coach view (on by default). PM-35 lets all staff see anthropometry, so a coach can see weight through that existing section **[N-6, open]**. |

### 4.10 Admin settings and counts (ADM), notifications (NTF), audit (AUD)
| ID | Requirement |
|---|---|
| FR-NUT-ADM-01 | Admin settings: coach view (CRD-01); late meal entry window (48 hours); default coverage limit (50%). Nothing else; no due dates or working days. |
| FR-NUT-ADM-02 | Admin counts: assigned, consented, starter forms submitted, plans published, requests waiting. **Counts only**; any group under 5 shows "Fewer than 5". No names, no content. |
| FR-NUT-NTF-01 | Notifications shall contain no values and no nutrition or medical wording beyond: "Your plan was updated", "Action card from the nutritionist", "Review date passed". |
| FR-NUT-AUD-01 | The activity log shall record: assignments and ends, consent given or withdrawn (with guardian reference), requests and outcomes, starter-form edits and who entered them, allergy confirmations, check-up edits, target changes with reasons, template approvals, plan versions and publishes, "Do not follow" marks and clears, coach view setting changes, hide/unhide, action cards, with user, active role, time, old value, new value and reason. History is never deleted. |
| FR-NUT-AUD-02 | Every open of nutrition data by the Nutritionist or the coach shall be written to the access log. |

---

## 5. Permissions matrix

R = read, C = create, E = edit, A = approve/publish, X = delete/end, — = none. All rows apply only to **assigned and consented** athletes (the access gate, 3.1), except where Admin or Athlete own the data.

| Resource / action | Admin | Nutritionist | Coach | Athlete | Medic | Physio / Psych / others |
|---|---|---|---|---|---|---|
| Support request | R all, handle (A) | R (own queue only) | C (own athlete/roster), R status | C (self), R status | — | — |
| Assignment | C, E, X | R own | — | R own status | — | — |
| Consent record | C guardian consent, R status | R status | — | C/E own (adult), withdraw | — | — |
| Starter form | **—** | R, C/E on behalf (shows author), confirm allergies | — | C/E own until check-up opens | — | — |
| Nutrition profile | **—** (status only) | R, E | — | R own | — | — |
| Check-up | **—** | C, E, submit | — | — | — | — |
| Targets, reference values | **—** | C, E | — | R (own targets text only if shown in plan) | — | — |
| Templates | C, E, **A**, X (retire) | C, E, **A**, X (retire) | — | — | — | — |
| Plan (draft, publish, end) | **—** | C, E, **A (publish)**, X (end) | R if view = Plan and follow-up (limited fields) | R own current version | — | — |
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
| NutritionAssignment | id, scope(roster/athlete), rosterId?/athleteId?, nutritionistId, startDate, endDate (required), status, createdBy, endedBy?, endedReason? |
| NutritionCoverage (derived per athlete) | id, athleteId, nutritionistId, sourceAssignmentId, source(roster/individual), effectiveFrom, endedAt?, endedReason?(replaced/ended/left roster/transferred), replacedBy? ; at most one record per athlete with endedAt empty |
| NutritionConsent | id, athleteId, kind(adult/guardian), status(Pending/Given/Withdrawn), givenOn, givenBy, reference?, recordedBy, withdrawnOn? |
| StarterForm | id, athleteId, version, answers{}, fieldAuthors{}, state(Draft/Submitted), submittedAt |
| AllergyRecord | id, athleteId, allergen, severity, note, confirmedBy?, confirmedOn? |
| NutritionProfile | athleteId, foodPreference, foodsToAvoid, routine, supplementsTaken (derived from form, versioned) |
| CheckUp | id, athleteId, type, formVersion, sections{}, findings, problemStatement{what,becauseOf,shownBy}, goals[], reviewDate, state, createdBy |
| Target | id, athleteId, name, valueOrRange, unit, source, reason, setBy, setOn, reviewDate, status |
| ReferenceRange | id, item, range, unit, source, version (editable list) |
| Template / TemplateVersion | id, name, dayType, preference, layers, allergenTags, status, version, approvedBy?, approvedOn? |
| Plan / PlanVersion | id, athleteId, status, version, goal, start, review, meals[], hydration, notes, instructions, publishedBy, publishedOn, changeSummary |
| PlanMeal | id, planVersionId, dayType, slot, items[], tags, doNotFollow(bool), doNotFollowReason? |
| MealCheck | id, athleteId, planMealId, date, response(Had it/Partly/Missed), enteredAt, late(bool) |
| ActionCard | id, athleteId/rosterId, title, validFrom, validTo, status, doneBy?, doneOn? |
| FollowUpFlag | athleteId, needsReminder(bool), setBy |
| CoachHide | athleteId, hidden(bool), setBy, privateReason |
| NutritionSettings | coachView, lateEntryHours, defaultCoverageLimit |
| NutritionAuditEvent / AccessLogEntry | per FR-NUT-AUD-01/02 |

### 6.2 Read from existing data (never copied)
Hooper entry, Session RPE and load, Availability, Attendance and sessions, Anthropometry (published values), Athlete date of birth/age, Roster membership, User roles.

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
    CON[Consent]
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
  ONB --> CON
  REQ --> ASG
  ASG --> CON
  CON -->|gate| SF
  SF --> CHK
  HOO -->|read| CHK
  RPE -->|read load| CHK
  AVL -->|read| CHK
  ANT -->|read| CHK
  SES -->|day type, read| PLN
  CHK --> TGT
  TGT --> PLN
  TPL --> PLN
  PLN -->|publish| LOG
  LOG --> ACT
  LOG -->|coverage, plan followed| COACH[Coach limited view]
  ACT --> COACH
  ASG --> AUD
  CON --> AUD
  PLN --> AUD
  LOG --> AUD
```

**Direction rules:** nutrition **reads** existing data and **never writes** to Hooper, RPE, availability, anthropometry, sessions or the Medic flow. Existing modules do not read nutrition data. Admin receives counts only. The coach receives only fields listed in FR-NUT-CRD-02.

**Events that trigger rechecks:** allergy added or edited → re-check published plan (SAF-04); roster change → assignment prompt/removal (ASN-02/03); consent change or age 18 → access gate (CON-04/05); template approved → new version only (TPL-03); sessions change → "Training changed" banner (PLN-06); assignment end → "Review pending" (ASN-03).

---

## 8. Edge case catalogue

| # | Area | Situation | Required handling |
|---|---|---|---|
| EC-01 | Assignment | Assigned with no consent yet | Access stays closed; Nutritionist sees "Consent pending", no data |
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
| EC-12 | Request | Admin assigns from a request, consent still pending | Request status Assigned; consent separate |
| EC-13 | Request | Coach requests for a roster | One request per athlete created, one at a time in v1 |
| EC-14 | Request | Athlete says "Not now" to a coach request | Closes quietly; coach sees only status |
| EC-15 | Consent | Adult declines ("Not now") | Remains Pending; reminder only when athlete opens Nutrition; no repeated pushes |
| EC-16 | Consent | Under-18, guardian consent recorded, athlete uses app | Athlete can use starter form and meal check; cannot self-accept or change consent |
| EC-17 | Consent | Guardian consent recorded with missing reference | Blocked (all three fields required) |
| EC-18 | Consent | Consent withdrawn while plan Published | Nutritionist and coach access stop; athlete sees own plan read-only with a paused note; new meal checks disabled [D10, L2] |
| EC-19 | Consent | Athlete turns 18 | Consent Pending; access paused until athlete accepts [D6, L1] |
| EC-20 | Consent | Date of birth corrected at onboarding (athlete becomes 18 or under 18) | Daily age check applies new rules; under-18-only limits re-evaluated (AGE-02) |
| EC-21 | Consent | Consent given, then assignment ends, then re-assigned | New assignment needs no new consent if consent still Given [D11]; Admin sees both ticks |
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
| EC-38 | Templates | Admin and Nutritionist approve at the same time | Last write wins; both recorded in audit; template ends Approved once |
| EC-39 | Templates | Template contains an allergen tag matching the athlete | Allowed in template; conflict surfaced at plan publish |
| EC-40 | Plan | Publish with an unconfirmed allergy | Blocked with reason (SAF-01) |
| EC-41 | Plan | Publish with allergy conflict | Blocked; meal shows "Blocked" chip and sentence naming allergen and athlete |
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
| EC-63 | Admin | Admin tries to open an athlete's Nutrition tab | Sees only "Nutrition support: Active/Pending/None" and consent status |
| EC-64 | Roles | User holds Admin and Nutritionist roles | Active role decides what is visible; audit records active role |
| EC-65 | Roles | Role switch mid-edit with unsaved draft | Draft preserved; warning shown on switch |
| EC-66 | Data | Athlete deactivated | Assignment ends; data kept; no new meal checks; history readable by current Nutritionist only while assignment active, otherwise by nobody until reactivated |
| EC-67 | Data | Hooper/RPE entry later corrected by its owner | Nutrition reads the corrected value; no copy to update |
| EC-68 | Data | Athlete data import creates a duplicate athlete | Existing duplicate rules; nutrition records attach to one athlete id |
| EC-69 | Notifications | Notification would contain nutrition words | Blocked; only the three allowed texts |
| EC-70 | Language | Gujarati/Hindi labels longer than English | Must not clip or wrap chips; verify before release [N-9] |
| EC-71 | Offline | Network drops mid-save | Autosave shows "Not saved, Retry"; nothing lost locally |
| EC-72 | Privacy | Athlete shares screenshot | Out of scope; no watermark in v1 |
| EC-73 | Multi-roster | Admin assigns a Nutritionist to a roster where some athletes are already covered | Overlap preview; default Skip; Replace only on explicit choice (ASN-08) |
| EC-74 | Multi-roster | Admin chooses Replace for athletes with a Published plan | Earlier Nutritionist loses access at once; new Nutritionist reads history; plan "Review pending"; athlete notified neutrally (ASN-11) |
| EC-75 | Multi-roster | Athlete covered through Roster A also belongs to Roster B (different Nutritionist); athlete leaves Roster A | No automatic transfer; Admin gets the transfer prompt; athlete uncovered meanwhile, plan "Review pending" (ASN-12) |
| EC-76 | Multi-roster | Athlete joins a second roster that already has a different Nutritionist | No change to coverage; Admin prompt shows "already covered by {Nutritionist}"; "not applied" shown on the second assignment (ASN-10) |
| EC-77 | Multi-roster | Roster A's Nutritionist assignment ends while the athlete is in Roster B (assigned to someone else) | Same as EC-75: Admin prompt, no auto-transfer |
| EC-78 | Multi-roster | An individual assignment is removed while a roster assignment still covers the athlete | Coverage falls back to the roster assignment only through the Admin transfer prompt (ASN-12), not automatically |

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
| AT-NUT-01 | Nutritionist opens an assigned, consented athlete | Full nutrition tab | §3.1 |
| AT-NUT-02 | Nutritionist opens an assigned athlete with Consent Pending | "Consent pending", no data | CON-01 |
| AT-NUT-03 | Nutritionist searches for an unassigned athlete | Not listed | §3.1 |
| AT-NUT-04 | Admin opens the Nutrition tab of an athlete | Status and consent only; no content | ASN-07, PRO |
| AT-NUT-05 | Adult accepts consent | Access opens; notice names Nutritionist and coach, Hooper and load, no psychology | CON-02 |
| AT-NUT-06 | Under-18 athlete tries to accept | Cannot; sees waiting text | CON-03 |
| AT-NUT-07 | Admin records guardian consent without a reference | Blocked | CON-03 |
| AT-NUT-08 | Athlete withdraws consent | Nutritionist and coach lose access at once | CON-04 |
| AT-NUT-09 | Athlete turns 18 | Consent Pending; nothing auto-enabled | CON-05 |
| AT-NUT-10 | Athlete sends request; coach sends one for same athlete | Second blocked | REQ-03 |
| AT-NUT-11 | Coach requests | Athlete gets neutral notice; coach sees status only | REQ-05, 06 |
| AT-NUT-12 | Request resolved Assigned | No access without consent | REQ-08 |
| AT-NUT-13 | Roster assigned; athlete joins | Admin prompt; not auto-added | ASN-02 |
| AT-NUT-14 | Athlete leaves roster / end date passes | Nutritionist access ends; plan "Review pending" | ASN-03 |
| AT-NUT-15 | Second Nutritionist assigned to same athlete | Replace prompt; first ended with audit | ASN-05 |
| AT-NUT-16 | Starter form with "None known" then an allergen | None known cleared | EC-24 |
| AT-NUT-17 | Nutritionist edits an allergy | Author shown; confirmation resets | EC-25 |
| AT-NUT-18 | Publish with unconfirmed allergy | Blocked with reason | SAF-01 |
| AT-NUT-19 | Publish with allergy conflict | Blocked; meal flagged | SAF-01 |
| AT-NUT-20 | Allergy added after publish | Meals "Do not follow"; prompt | SAF-04 |
| AT-NUT-21 | Under-18 athlete: weight-loss/calorie target | Blocked | TGT-04 |
| AT-NUT-22 | Reference values for under-18 | Hidden with message | TGT-03 |
| AT-NUT-23 | Template approval by Admin; by Nutritionist; by Coach | Allowed, allowed, not allowed | TPL-02 |
| AT-NUT-24 | Edit approved template | New version; published plans unchanged | TPL-03 |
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
| AT-NUT-49 | Athlete in Roster A (Priya) and Roster B; Admin assigns Ravi to Roster B | Preview lists the athlete under Priya; default Skip; athlete stays with Priya | ASN-08, ASN-09 |
| AT-NUT-50 | Same, Admin chooses Replace | Priya loses access; Ravi gains access to history; plan "Review pending"; athlete sees "Your nutritionist changed." | ASN-11 |
| AT-NUT-51 | Athlete has an individual assignment (Ravi) and is in Roster A (Priya) | Ravi applies; Priya's roster shows "not applied" for this athlete | ASN-09, ASN-10 |
| AT-NUT-52 | Athlete leaves the covering roster but remains in Roster B | No automatic transfer; Admin prompt appears; plan "Review pending" | ASN-12 |
| AT-NUT-53 | Nutritionist opens their list, athlete in two assigned rosters | Athlete appears once, under the covering Nutritionist only | ASN-05 |
| AT-NUT-54 | Admin counts with overlapping rosters | Each athlete counted once | ASN-05, ADM-02 |
| AT-NUT-55 | Replace is confirmed | Audit entry with who, when, why, old and new Nutritionist | ASN-11, AUD-01 |

---

## 11. Dependencies

| # | Dependency | Needed for | Status | Risk |
|---|---|---|---|---|
| DEP-01 | **Onboarding date of birth and age** (PM-45) | Under-18 rules, consent type | Exists | If DOB is wrong or missing the gating breaks; onboarding must make DOB mandatory |
| DEP-02 | **Roster membership and coach attachment** | Assignment, "own athletes" for coach | Exists; "own athlete" definition for coach to confirm [D1] | Wrong scope would expose or hide data |
| DEP-03 | **Hooper check** (`wellness_and_rpe.md`) | Trends, check-up | Exists; minors self-reporting still needs a legal check (O-W13) | Nutrition consent joins the same review [L1] |
| DEP-04 | **Session RPE and load** | Load trend | Exists; athlete-logged RPE still open (O-W15) | Load missing = "Not enough data" |
| DEP-05 | **Availability / readiness** | Status strip, review prompt | Exists (Medical flow, read only) | None |
| DEP-06 | **Sports Science Library anthropometry** | Check-up section A | Exists (PM-34, 35, 47); PM-35 visibility to coaches | Coach sees weight through that section [N-6] |
| DEP-07 | **Sessions and calendar** | Day type suggestion, "Training changed" | Exists | Calendar gaps mean the Nutritionist confirms manually |
| DEP-08 | **RBAC and role switcher**, access log, audit | Permissions, AUD | Exists | Nutritionist role row to be added to RBAC matrix |
| DEP-09 | **Notification area** | Three neutral notices | Exists; alerts spec on hold | Keep to the three texts |
| DEP-10 | **Admin dashboard assignment pattern** | Assignment UI | Exists (Medic/Physio) | Needs a Nutritionist variant |
| DEP-11 | **Design system and 07a components** | All screens | Exists | None |
| DEP-12 | **Medic and injury flows** | None (deliberately independent) | Unchanged by PM | L6 gap: no medical check |
| DEP-13 | **Legal review** (DPDP minors, consent, retention, coach view) | Real use | Not started | Blocks real deployment, not the prototype |
| DEP-14 | **Sports nutritionist and doctor review** | Real use | Parked [L5] | Reference values second-hand |
| DEP-15 | **Food database licence** (ICMR-NIN) | Later calorie logging and recipes | Not requested | Out of v1 scope |
| DEP-16 | **Documents to update:** `onboarding_and_rbac.md` (Admin assignment, nutrition consent, Nutritionist row), Sports Science Library (visibility), `wellness_and_rpe.md` (one note) | Consistency | Not done | Drift between specs |
| DEP-17 | **Prototype prompts** 08a to 08d, and the Programme/Session UX update 09 | Prototype build | Written, not run | 09 changes Programme and Session screens that nutrition links to |

---

## 12. Risks
| Risk | Effect | Mitigation |
|---|---|---|
| **No medical check before a plan publishes** [L6] | A plan could conflict with a medical condition | Parked by PM; revisit when the Medic flow reopens; Nutritionist warned in training material |
| **Coach view on by default** [L3] | Pressure on young athletes about food | Banner, limited fields, hide option, Admin can lower or switch off; legal review parked |
| **Coach sees weight via anthropometry** [N-6] | Weight visibility the nutrition view otherwise forbids | Decide whether PM-35 should be limited for coaches |
| **Minors' data and consent** [L1, L7] | Compliance exposure | Parked legal review; guardian consent recorded by Admin |
| **Reference values second-hand** [L5] | Wrong or outdated ranges | Editable values with source and version; hidden for under-18; clinical review parked |
| **Hooper already visible to all staff** (FR-ACC-03) | The consent notice may imply the Nutritionist is the only reader | Wording uses "your nutritionist can read"; reconcile with the wellness spec |
| **Scope creep into calories** | Food-data licence and disordered-eating risk | Out of v1; adult-only when built |

---

## 13. Locked decisions [PM]
- Admin assigns the Nutritionist to rosters and athletes (rule from Shrey D17; confirm for Standalone as N-1).
- No change to the Medic or injury flows; Medic pause and all Medic-side items removed; **clinical review flow parked**.
- Coach view **on** by default.
- Templates approved by **Admin or Nutritionist**.
- Age from onboarding; no unknown-age rule.
- Nutritionist reads existing Hooper, load, availability and anthropometry; no new check-in or effort rating.
- No due dates, timers or overdue states.
- No calories in v1; no streaks, ranks, scores or comparisons.

## 14. Parked legal and compliance flags (pick up later or when asked)
| # | Flag |
|---|---|
| L1 | Minors' data under DPDP: consent, parental consent and tracking limits, exemptions; age-18 consent transition (CON-05); same review as O-W13 |
| L2 | Consent withdrawal: handling of old records (keep, hide, delete); athlete's own access after withdrawal (EC-18); access of a replacement Nutritionist to earlier records (ASN-11) |
| L3 | Coach view safeguarding (on by default) and the PM-35 weight visibility |
| L4 | Food data licence (ICMR-NIN permission; other databases' terms) |
| L5 | Clinical review: no sports nutritionist or doctor has reviewed ranges, check-up or rules |
| L6 | No Medic check before publishing a plan for an athlete with a medical condition |
| L7 | Guardian consent recorded by Admin only, no guardian screen: sufficiency as evidence; also whether consent that names "the Nutritionist" generally covers a replacement Nutritionist reading earlier records (ASN-11, D14) |
| L8 | Under-18 messaging and supplements when built later |
| L9 | Questionnaire and framework licences |

## 15. Defaults awaiting confirmation
| # | Default | Where |
|---|---|---|
| D1 | "Own athletes" for a coach = member of a roster the coach is attached to, or in a session the coach supervises | §2 |
| D2 | "Ends soon" shown within 14 days of end date | §3.2 |
| D3 | A declined request may be re-sent after 30 days | REQ-07 |
| D4 | One active Nutritionist per athlete (effective coverage); individual assignment takes precedence; earlier roster wins among rosters | ASN-05, ASN-09 |
| D13 | On an overlap, the default choice is **Skip these athletes**; Replace only on explicit Admin choice | ASN-08 |
| D14 | On Replace or transfer, the new Nutritionist can read the earlier records for continuity; consent carries over | ASN-11 |
| D5 | Deactivated Nutritionist: "Nutritionist unavailable", Admin reassigns | ASN-06 |
| D6 | At age 18, consent becomes Pending and access pauses until the athlete accepts | CON-05 |
| D7 | Late meal entry window 48 hours | LOG-02 |
| D8 | Plan followed uses ½ weight for Partly | LOG-03 |
| D9 | Default coverage limit 50% | LOG-04 |
| D10 | After withdrawal, the athlete sees own plan read-only; new meal checks disabled | EC-18 |
| D11 | A previously Given consent carries over to a new assignment | EC-21 |
| D12 | A newly published version applies from the next day for athletes mid-log | EC-49 |
| N-1 | Admin assignment applies to Standalone | ASN-01 |
| N-6 | Coach and anthropometry weight visibility | CRD-09 |
| N-9 | Gujarati and Hindi label fit | EC-70 |

## Sources
- INT-13 — Shrey's nutrition flow context v1 (Read in full 2026-12-02; the files it cites were not opened). INT-14 — `nutrition_flow.md` v0.2 (this project; derived from INT-13 and the PM decisions below).
- INT-03 — `FRS_flow1_training_and_attendance.md` v1.4 (FR-ACC-01 to 04, format and permissions model): Read in part.
- INT-07 — `wellness_and_rpe.md` v0.2 (Hooper, RPE, O-W1, O-W13, O-W15), `medical_roles_and_responsibilities.md` (O-P10): Read in part. INT-05 — `onboarding_and_rbac.md`, `dashboards_admin_coach.md`: Read in part.
- PM-05 (Guardian removed), PM-34, PM-35, PM-45, PM-47 (anthropometry and age display), PM-52 (scope), PM-53 (no Medic change, legal parked, clinical review parked, coach view on, Admin or Nutritionist approves templates, age from onboarding).
- External reference ranges (2016 joint position paper, AIS, NADA India, IOC) come second-hand through INT-13 and are **Snippet-level** until reopened. Edge cases EC-01 to EC-72 and the defaults D1 to D12 are model proposals not tested with users and not reviewed by a nutritionist, doctor or lawyer.
