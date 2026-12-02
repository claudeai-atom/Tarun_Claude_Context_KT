# Standalone AMS — Nutrition Flow (v0.2 draft, 2026-12-02)

Status: draft v0.2. Built from Shrey's nutrition context (INT-13) **after removing everything Standalone already has**, and keeping only what is new. **v0.2 changes (PM, 2026-12-02):** no change to the Medic or injury flow for now (Medic pause, diet instruction, plan review, hide and referral removed); clinical review flow parked; legal points flagged and parked (section 12); coach view default is **on**; templates are approved by **Admin or Nutritionist**; age comes from onboarding, so the "unknown date of birth" rule is dropped. Labels: **[PM]** decided by the PM in chat; **[SHREY]** carried from Shrey's file, where it records a decision D# made in his project; **[PROPOSED]** my pick, awaiting confirmation; **[OPEN]** needs a decision. Not reviewed by a sports nutritionist, doctor or lawyer.

Scope: a Nutritionist assigns, sets targets, builds and publishes a diet plan, and follows the athlete. Not a clinical record, not a diagnosis tool, not mess operations, not a supplement shop.

---

## 1. Already exists: reuse, do not rebuild

Shrey's file already says to reuse most of this: it "builds on the existing health, training, care team and test flows" (§1); Nutritionist reads status and sessions "read only" (§11, tagged Exists); body measurements come from Tests "instead of retyping" (§2); athlete record, staff-to-batch pattern and design system are reused (§9, §7, §22). He marked only the wellness check-in and effort rating as **new** (§4, §11) because his specs lacked them; Standalone has both, so those two are the only real overlaps.

| Shrey's item | Standalone already has | Action |
|---|---|---|
| New "wellness check-in" (§11) | Daily Hooper check, athlete-filled (`wellness_and_rpe.md` v0.2) | **Drop.** Nutritionist reads Hooper items and index. Appetite and stomach are **not** added to Hooper (O-W1 stays four items); the Nutritionist records them in the check-up (section C) |
| New "session effort rating" 0-10, athlete-rated | Session RPE, 1-10, coach-entered, load = RPE × minutes; athlete logging still open (O-W15) | **Drop.** Read load only. Load is never converted to calories |
| Fit / Restricted / Unfit and permitted activity | Medical flow availability, readiness board chips | **Reuse, read only** for Nutritionist [SHREY D9] |
| Sessions, attendance, day type | Training and attendance flow | **Reuse, read only.** Day type is suggested from the session calendar |
| Body measurements, skinfolds, girths, graphs | Anthropometry in Sports Science Library (PM-34, PM-35, PM-47) | **Reuse.** Check-up section A shows published measurements |
| Athlete age | Date of birth captured at onboarding; only Admin and the athlete see full date of birth, others see age (PM-45) | **Reuse.** Under-18 is decided from onboarding age |
| 12 fixed roles incl. Nutritionist, role switcher | `onboarding_and_rbac.md` | **Reuse.** Guardian has no screen (PM-05) |
| Audit log, access log, `medical` data class | Medical and RBAC specs | **Reuse.** Nutritionist and Coach opens are logged |
| Notifications with no clinical text | Alerts spec (on hold) | **Reuse the rule** |
| Design system | Prototype rules | **Reuse** |

## 2. Dropped from v1

Gujarat, Nadiad and Phase 2D framing; mess and hostel operations; due dates and timers [SHREY D18]; food logging with calories; food database; recipes; supplements and report upload; Nutritionist chat; announcements; questionnaires; menstrual health fields; photo AI, barcode, wearables, calories burned, automatic energy equations. **Also dropped by PM 2026-12-02: every Medic or injury-flow change** (Medic pause, diet instruction, plan review, hide from coach, referral to Medic, lab sharing). These move to section 10 (Later or parked).

## 3. What is new in v1

### 3.1 Assignment, requests and consent
- **Admin assigns** the Nutritionist to a roster or athlete, with an end date; reuse the staff-to-roster pattern [SHREY D17; decided in Shrey's project, not yet restated for Standalone **[OPEN N-1]**].
- **Request nutrition support:** athlete (for self) or coach (own athlete or roster) sends a request with a reason from a list (Food allergy or intolerance, Vegetarian or special diet, Low energy or tiredness, Competition or travel, Injury or recovery, Growth, Other) and an optional 200-character note. **No weight, calorie or body-image wording. A request gives no access.** Admin outcomes: Assigned, Not taken forward (short reason), Already covered. Requester sees only status. One open request per athlete. A coach's request sends the athlete a neutral notice; the athlete can say "Not now".
- **Consent:** no access until **assignment and consent both exist**. Adult accepts an in-app notice of who sees what; **it names the Nutritionist and the coach (when the coach view is on), says the Nutritionist reads the athlete's Hooper answers and session load, and that psychology notes are never included** [SHREY D5]. Under 18 (from onboarding age): guardian consent recorded by Admin (date, who, reference); no screen for the guardian. At 18 nothing switches on by itself; fresh consent is prompted. Withdrawal stops new use and the coach view; old records are **parked as a legal flag (L-2)**.
- Joiners to an assigned roster prompt Admin; leavers lose access; at the end date access ends and the plan shows "Review pending".

### 3.2 Starter form (athlete, after consent, before the consultation)
Athlete fills: food preference (veg, egg, non-veg, vegan, Jain, other); allergies and intolerances with severity; foods to avoid; routine and meal times; supplements already taken (recorded without blame). Draft save, submit. Athlete edits until the Nutritionist opens the check-up. No phone: a Nutritionist or helper fills it and each field shows who entered it. **Allergies must be confirmed by the Nutritionist (tick with date) before any plan can publish.**

### 3.3 Nutrition check-up
Named **"Nutrition check-up"**; screens never say "assessment" [SHREY D16]. Fitness test results are **not** used to build diets.

| Section | Contents |
|---|---|
| A. Body | Read published anthropometry from Sports Science Library; no retyping |
| B. Clinical | Tiredness, frequent illness, stomach issues, appetite (Nutritionist's own notes) |
| C. Diet | 24-hour recall done with the athlete, skipped meals, fluids |
| D. Training and recovery | Day types, heat exposure, fuelling around training (read from sessions) |
| E. Environment | Food access, cooking, cost, travel |
| F. Behaviour | Readiness to change, concerns |

Labs are **removed for now**: they need the Medic to share results, which is a Medic-flow change (parked, section 10). Types: Intake, Follow-up, Pre-competition, Injury or recovery, Annual review. Forms are versioned. Output: findings; **nutrition problem statement** (what, because of what, shown by what); goals with measure and date; review date. No referral to the Medic in v1.

**Nutrition trends view:** separate cards, no combined score: Hooper trend, load trend, availability, published anthropometry, goals, plan followed. Each shows date and source.

**Review prompts** (only ask a person to look): new allergy or conflict; weight change beyond a limit the Nutritionist sets (no default); repeated "Missed" or no data; athlete reports a concern; new injury or Unfit; review date passed. **Never raise an automatic under-fuelling or eating-disorder alarm from logs.**

### 3.4 Targets with reasons
Every target stores value or range, source, **reason**, who set it, date, review date. The Nutritionist types the value; **the app calculates no energy from an equation**. Order of authority: safety; allergy and food belief; growth and age; sport, goal and season; training day type; body trends; food access; likes. Reference ranges (2016 joint position paper: carbohydrate 5-12 g/kg/day by training volume, protein 1.2-2.0 g/kg/day, fat 20-35% of energy, plus timing and fluid ranges) load as **editable reference values with source and version**, shown for **adult athletes only**; **hidden for under-18** [PROPOSED]. No weight-loss target or calorie-number target for under-18.

### 3.5 Templates, plans and safety checks
- **Templates in layers:** base day template (day type: Rest or light, Moderate, Hard, Competition, Travel; meal slots with timing; food groups and household portions) → preference version → athlete layer (targets, allergy removals, swaps). Versioned; a change never silently alters published plans. Statuses: Draft, Approved, Retired. **Admin or Nutritionist may approve and retire a template [PM].**
- **Plan:** from template, copy of another plan **without personal data**, or blank. Holds goal, dates, targets with reasons, day-type versions, meals with options and swaps, hydration, before and after training notes, competition notes, review date, version. Statuses: **Draft, Published, Ended**.
- **Safety checks before publish (block, with a list):** allergies not confirmed; allergy conflict; food-preference conflict; missing targets or reasons; under-18 settings; consent missing. **No Medic review step in v1 [PM, parked, L-6].**
- A new allergy marks conflicting meals in an active plan **"Do not follow"** at once. Plan versions are kept; the athlete sees the current plan and "What changed". Nothing is published or ended automatically because time passed. No plan yet: athlete sees "Plan being prepared". Session changes show "Training changed; check today's plan"; targets never recalculate automatically. Queues show "Waiting since {date}", oldest first.

### 3.6 Athlete following the plan (v1: meal check only)
**Level 1, Meal check:** each planned meal marked Had it / Partly / Missed; "Ate as planned" is the first one-tap button; undo for 5 seconds; late entry within 48 hours **[OPEN default]**. Week view is a calm summary: no streaks, no pass or fail. Two measures, never merged: **logging coverage** = meals logged ÷ meals planned; **plan followed** = (Had it + ½ Partly) ÷ meals logged **[PROPOSED]**. Below a coverage limit the Nutritionist sets (default 50%) show "Not enough data". **Missing = "No data", never zero and never "did not eat".** No calorie numbers, countdown, rank or streak.

### 3.7 Coach limited view (on by default [PM])
Admin setting: **Off, Follow-up only, Plan and follow-up**. **Default: Plan and follow-up [PM, 2026-12-02]**; Admin can still switch it down or off. The coach sees for own athletes (assigned and consented only): plan active or not; meals and timing; fluid and training-related instructions; logging coverage and plan followed; "Needs a reminder"; Nutritionist action cards (for example "Give a drink break"); "Not enough data". Coach does **not** see check-up or clinical notes, allergy details, calorie numbers, supplements, starter form, targets, messages. Coach can mark an action card done, ask the Nutritionist to review, and request support. **The Nutritionist can hide one athlete from the coach** with a private reason; the coach sees "Not available" (the Medic hide control is removed with the rest of the Medic changes). A banner says follow-through is never used for attendance, selection or punishment. **Safeguarding and legal review is parked (L-3).** Because the coach view is on, the PM-35 weight issue (N-6) is more visible: see section 11.

## 4. Access (nutrition data only)

| Role | Sees | Can do |
|---|---|---|
| Nutritionist (assigned and consented athletes only) | Availability and permitted activity, sessions, attendance, **load only** from RPE, **Hooper items and index**, own profile, check-up, plan, logs | Starter form review, check-up, targets, plans, publish, action cards, hide from coach, manage and approve templates |
| Medic | **Nothing new** (no change to the Medic flow) | None |
| Coach | Section 3.7 only | Mark action card done, ask review, request support |
| Admin | Assignment lists, requests, consent records, **counts only** (hide groups under 5) | Settings, assign, record guardian consent, handle requests, approve templates. **Never sees diet, plan or message content** |
| Athlete | Own plan, logs, instructions | Starter form, log meals, request support, consent settings |
| Physio, Psychologist, others | None in v1 | None |

Data class `medical`. Every action is checked, not only hidden. `wellness_and_rpe.md` §7.1 already lists the Nutritionist for Hooper and load; no change needed.

## 5. Safety rules that stay
No rank, leaderboard, streak or food comparison. No weight-loss target or calorie number for under-18. No automatic diagnosis or AI advice: **a named person publishes every plan**. Weight and body composition stay private with a stated purpose. Follow-up is for support, never selection. Allergy-conflict warning is help, not a guarantee. Notification wording is neutral ("Your plan was updated", "Review date passed").

## 6. New records
Request, Assignment (roster or athlete, end date), Consent, StarterForm, NutritionProfile, CheckUp (form version), Goal, Target (reason), ReferenceRange (source, version), Template, TemplateVersion, Plan, PlanVersion, PlanMeal, MealCheck, Instruction, ActionCard, FollowUp, NutritionAuditEvent. Reused, not recreated: Hooper entry, Session RPE, Anthropometry, Availability, Attendance, athlete age.

## 7. Screens
**Nutritionist:** queue ("Waiting since"); athletes; profile; starter form review; check-up; trends; targets; template library; plan builder and publish; log review; follow-ups.
**Athlete:** Today; meal check; week; starter form; request support; consent and settings.
**Other:** Admin assignment, requests, consent, settings, counts; coach limited view and action cards.

## 8. Edge cases that matter
| Situation | Handling |
|---|---|
| Assignment ends | Nutritionist loses access; "Review pending" |
| New allergy | Active plan checked at once; conflicts "Do not follow" |
| Athlete becomes Unfit or Restricted | Prompt plan review; no automatic change |
| Athlete changes roster or coach | Old coach loses view at once |
| Athlete turns 18 | Nothing auto-enables; fresh consent |
| Athlete stops logging | "No data"; Nutritionist follows up |
| Consent withdrawn | New use and coach view stop; old records parked (L-2) |
| Athlete has a medical condition | **No medical check in v1** (parked, L-6); the Nutritionist works from the starter form and their own judgement |

## 9. Changes needed in other documents
1. `onboarding_and_rbac.md`: Admin assignment of Nutritionist; guardian consent for nutrition.
2. Sports Science Library: confirm Nutritionist visibility of anthropometry; avoid the word "assessment" on nutrition screens. PM-35 lets all staff see anthropometry; with the coach view on, a coach sees weight there **[OPEN N-6]**.
3. `wellness_and_rpe.md`: no new fields; one note that the Nutritionist reads Hooper and load only.
4. **No change** to `medical_roles_and_responsibilities.md`, injury or return-to-play specs [PM].

## 10. Later or parked (not v1), with reasons
| Item | Reason |
|---|---|
| **Clinical review flow** (Medic reviews plans for athletes with a medical condition; Medic diet instructions; lab sharing; Medic pause; Medic hide; referral to Medic) | **Parked by PM 2026-12-02**: no Medic or injury-flow change for now. Revisit with the legal items below |
| Food logging with calories (levels 2 and 3) | Needs food data permission; adult-only when built [PROPOSED] |
| Food and recipe library | ICMR-NIN written permission not requested |
| Supplements and report upload | Needs Medic ownership and anti-doping check; **rules to keep:** never under 18; sports drinks and rehydration salts are food and fluid; no product names; Medic checks every adult supplement; AIS Group D blocked |
| Ask-the-Nutritionist thread | Needs safeguarding policy for under-18 messages |
| Physio and Psychologist panels | Care-team scope open (O-P10) |
| Questionnaires, menstrual health fields | Licences; Medic and legal review |
| Admin due dates | Removed by decision; revisit after a pilot |

## 11. Open points
| # | Question | State |
|---|---|---|
| N-1 | Does Admin assigning the Nutritionist apply to Standalone? | Assumed yes |
| N-2 | v1 slice | Trimmed slice, as here |
| N-3 | Calories for minors | None in v1; adult-only later |
| N-5 | Coach view default | **Decided: on (Plan and follow-up) [PM]** |
| N-6 | Coach sees weight via anthropometry under PM-35, now more visible | Open; needs your decision |
| N-7 | Defaults: 48 h late entry, 50% coverage, 30-day re-send of declined requests | Defaults, confirm |
| N-8 | Medic pause | **Dropped [PM]** |
| N-9 | Languages (Gujarati, Hindi fit) | Confirm |
| N-10 | Review by a sports nutritionist and doctor | **Parked** (L-5) |
| N-11 | Template approval | **Decided: Admin or Nutritionist [PM]** |
| N-12 | Unknown date of birth | **Dropped: age comes from onboarding [PM]** |

## 12. Parked: legal and compliance flags (pick up later or when asked)
None of these block the prototype. Each should be cleared before real use.

| # | Flag | Why it matters | Linked |
|---|---|---|---|
| L-1 | **Minors' data under DPDP**: consent for under-18 nutrition data, parental consent and tracking limits, possible exemptions | Nutrition data is `medical` and includes minors; not yet reviewed by legal | O-W13 (same review) |
| L-2 | **Consent withdrawal: handling of old records** (keep, hide, delete) | Prototype only shows "kept until your centre decides" | N-4 |
| L-3 | **Coach view safeguarding**: coach visibility may pressure young athletes about food; coach view is on by default | Needs a safeguarding and legal review before release; hide-from-coach control and the banner are the only safeguards | §3.7 |
| L-4 | **Food data licence** (ICMR-NIN written permission; other databases have different terms) | Blocks calorie logging and recipes later | §10 |
| L-5 | **Clinical review**: no qualified sports nutritionist or doctor has reviewed the ranges, the check-up or the rules; reference values are second-hand | Parked by PM; must happen before real use | N-10 |
| L-6 | **Medical condition not checked before a plan publishes**: with the clinical review flow removed, a plan for an athlete with a medical condition publishes without a Medic check | A safety and liability gap to revisit when the Medic flow is reopened | §10 |
| L-7 | **Guardian consent recording** by Admin only, with no guardian screen: whether this is enough evidence | Legal to confirm | PM-05 |
| L-8 | **Under-18 messaging and supplements** when built later: safeguarding policy, anti-doping rules | Later scope | §10 |
| L-9 | **Questionnaire and framework licences** (ADI, NSKQ, LEAF-Q, LEAM-Q, AIS) | Later scope | §10 |

## Sources
- INT-13 — Shrey's nutrition context v1 (Read in full 2026-12-02; the decision, ideation, research and prototype files it cites were not opened). Its D1-D20 are decisions in his project, not confirmed for Standalone.
- INT-07 — `wellness_and_rpe.md` v0.2 (Hooper, RPE, §7.1 matrix), `medical_roles_and_responsibilities.md` (O-P10): Read in part.
- INT-05 — `onboarding_and_rbac.md` (12 roles): Read in part.
- INT-06 — `athlete_lifecycle_flow.md`: Read in part.
- PM-05 (Guardian removed), PM-34, PM-35, PM-45, PM-47 (anthropometry, age display), PM-52 (scope decision), **PM-53** (2026-12-02: no Medic or injury-flow change; legal points flagged and parked; clinical review flow parked; coach view on; Admin or Nutritionist approves templates; age from onboarding).
- External ranges (2016 position paper, AIS, NADA India, IOC) are carried from INT-13 as **Snippet or second-hand** until reopened; verify before anyone relies on them.
