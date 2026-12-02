# Gujarat AMS: nutrition flow, full context

Module: 04 AMS (Gujarat AMS) | Date: 2026-12-02 | Status: draft context for PM, builders and reviewers; not clinically or legally reviewed
Sources: decisions/2026-12-01-gujarat-ams-nutrition-decisions-v1.md (D1 to D20); ideation/2026-12-01-gujarat-ams-nutrition-flow-ideation-v1.md; ideation/2026-12-01-gujarat-ams-nutrition-persona-journeys-v1.md; ideation/2026-12-02-gujarat-ams-nutrition-prototype-master-prompt-v1.md; research/2026-11-30-gujarat-ams-nutrition-platform-research-v1.md; prd/2026-11-24-ams-health-and-medical-flow-spec-v1.md; prd/2026-11-24-nadiad-phase-2-high-performance-plan-v1.md.
Where this file and an older nutrition file differ, **this file and the prototype prompt apply**.

**Labels:** **[PM]** decided by the PM. **[EXISTING]** from our earlier specs. **[PROPOSED]** my recommendation, not yet confirmed. **[OPEN]** needs a decision. **[VERIFY]** check before building. **[READ]** source text was opened. **[SEARCH]** search summary only.
**Limits:** desk work and web research. No nutritionist, doctor, athlete, guardian or lawyer has reviewed it. No product was tried hands-on. The Google AI Studio prototype code has not been inspected.

---

## 1. What this is
A nutrition module for Gujarat AMS. It lets a Nutritionist assess an athlete, set goals and targets, build and publish a diet plan, follow the athlete's logging (including calorie counting), answer questions and follow up. Coaches get a limited view. The Medic keeps medical control. It builds on the existing health, training, care team and test flows.
It is **not**: a clinical record system, a medical device, a diagnostic tool, a mess operations system, or a supplements shop.

## 2. Naming: nutrition check-up versus test assessment
The nutrition assessment is now called the **"Nutrition check-up"** [PM, D16]. It is separate from the **Test and assessment** flow (sprints, jumps and so on). Fitness test results are **not** used to build diets. The only link: the Nutritionist can read **published body measurements** from the test flow instead of retyping them. Nutrition screens must not use the word "assessment".

## 3. Decisions
| # | Decision | Status |
|---|---|---|
| D1 | The Nutritionist sees all wellness, training and session load data of assigned athletes, to build diets | [PM] |
| D2 | The app never suggests supplements. Only the Nutritionist suggests, based on a medical report the athlete submits to them, plus the nutrition check-up | [PM] |
| D3 | Coach has a limited nutrition view for now (section 14) | [PM] |
| D4 | Athletes under 18 do not get supplements | [PM] |
| D5 | Change table agreed: training data view only; wellness with athletes told and psychology notes excluded; session load to be built (not calories); coach limited view with consent and a switch-off; report-based advice with diet check and Medic checks; unknown age counts as under 18; batch assignment with end date | [PM] |
| D6 | The Medic can treat under-18 deficiencies, such as low iron, outside the nutrition supplement flow | [PM] |
| D7 | The Medic checks adult supplements: medical need and anti-doping | [PM] |
| D8, D10 | Sports drinks and rehydration salts are allowed for under-18s as food and fluid, not as supplements | [PM] |
| D9 | The Nutritionist sees Fit, Restricted or Unfit status with permitted activity, read only | [PM] |
| D11 | Calorie counting is in, with three levels | [PM] |
| D12 | Emergency notice text not needed in the first build | [PM] |
| D14 | Proceed on defaults: some athletes under 18, mess optional and off | [PM] |
| D16 | Assessment renamed "Nutrition check-up" | [PM] |
| D17 | **Admin** assigns the Nutritionist to batches and athletes, not the Medic | [PM] |
| D18 | **Due dates and timers removed** from the first phase. Athlete fills a starter form first | [PM] |
| D19 | Athletes and coaches can **request nutrition support**; Admin handles it | [PM] |
| D20 | UI and UX rules use the app's existing design system | [PM] |
Superseded: the 11-row turnaround table, D13 and D15 (Admin-configurable due dates), and the Medic naming the Nutritionist.

**Readings to confirm [OPEN]:** the exact coach field list (section 14); that "yes" answers also covered batch assignment; Medic pause of one athlete's nutrition access (section 5); ages of athletes, mess, number of nutritionists.

## 4. Phase and scope
- **Phase [EXISTING]:** nutrition is Phase 2D (M29 to M30); Nutritionist is not assignable until its dashboard exists. In the prototype it is a demo persona labelled "Phase 2 feature in preview" [PROPOSED].
- **In this phase:** assignment, consent, starter form, profile, nutrition check-up, health trends, targets with reasons, templates, plans, safety checks, athlete logging with calorie counting, follow-up, messages, instructions, recipes, coach limited view, supplements (18 and over), reports, requests, Admin counts.
- **Small additions needed:** wellness check-in and session effort rating (not in the training or health specs yet).
- **Not in this phase:** due dates and timers; mess and dining operations; photo AI food recognition; barcode scanning; wearables; guardian screens; calories burned; automatic energy equations; automatic supplement suggestions; athlete recipe posting; group chat; emergency notice text; real backend; real food database; selection or ranking use.
- **Platform:** the prototype is front-end only with demo data. A real build also needs a backend, storage, security and legal sign-off.

## 5. Roles and access
Twelve fixed roles [EXISTING]; one active role at a time; every action checked, not only hidden.
| Role | Sees | Can do |
|---|---|---|
| **Nutritionist** (assigned and consented athletes only) | Fit, Restricted or Unfit with permitted activity; sessions, attendance; session load; wellness check-ins; own profile, check-up, plan; shared labs; reports; logs; messages | Run starter form review and check-up, set targets, build and publish plans, set calorie level, review logs, message, follow up, refer, recommend supplements (18+), manage templates, foods and recipes |
| **Medic** | Nutrition record in their scope; shared labs; assignment list | Medical diet instructions; review plans where a medical condition exists; supplement checks; referrals; hide an athlete from the coach view; **pause one athlete's nutrition access** (private reason) [PROPOSED] |
| **Physiotherapist** (care team) | Injury-related nutrition note, relevant restriction only | Comment; request a nutrition review |
| **Psychologist** | Referral reason with consent | "Seen" or "support in place"; may ask for calorie numbers to be turned off without giving the reason. Notes never shared |
| **Coach** (own athletes) | Limited view (section 14) | Mark action cards done; ask for a review; request nutrition support |
| **Admin** | Assignment lists; counts only for nutrition data (hide groups under 5) | Settings; assign Nutritionist to batches and athletes; record guardian consent; handle support requests |
| **Athlete** | Own plan, logs, messages, instructions, recipes, approved supplements (18+), own reports | Fill starter form, log, check in, rate effort, ask, submit reports, request support |
| **Guardian** | No screen | Consent recorded by Admin |
| Team Manager, Biomechanist, Performance Analyst, S&C Coach | None | None |

**Deliberate changes to earlier rules [PM]:**
1. **Admin assigns** the Nutritionist. Earlier health spec: Medic names the care team (H-Q16). The Medic still names Physiotherapist and Psychologist.
2. **Coach limited view.** Earlier health spec 3.2: Coach, Admin and Team Manager never receive diet details. All of that stays except the coach fields in section 14.
Admin never sees individual diet, report or message content.
**Data class [EXISTING]:** nutrition, labs, rehab and medication are `medical`; psychology is stricter. Every open of nutrition data by Nutritionist, Medic or Coach is written to the access log.

## 6. End-to-end journey
1. **Request (optional).** Athlete or coach sends "Request nutrition support" (section 7).
2. **Admin assigns** a Nutritionist to a batch or athlete, with an end date.
3. **Consent.** Adult: athlete accepts a notice. Under 18: Admin records guardian consent. No access until **assignment and consent both exist**.
4. **Starter form** by the athlete (section 8).
5. Nutritionist reviews the form; the athlete appears in the queue.
6. **Consultation:** nutrition check-up completed (section 10).
7. Nutrition problem statement, goals and targets with reasons (section 12).
8. **Plan** from template or custom; safety checks; Medic review if medical condition; publish (section 13).
9. **Athlete follows and logs** (section 15).
10. **Review and follow-up**; messages; action cards for coach; referral if needed.
11. New plan version or close; assignment ends at its end date.

## 7. Requests, assignment and consent
**Request nutrition support:** who: athlete for self (under-18 may ask), coach for own athlete or batch. Hidden once a Nutritionist is assigned.
Form: who; reason from list (Food allergy or intolerance, Vegetarian or special diet, Low energy or tiredness, Competition or travel, Injury or recovery, Growth, Other); optional note up to 200 characters, "No medical details here". **No weight, calorie or body-image wording.**
Goes to the Admin "Nutrition requests" list, oldest first ("Waiting since"). Admin outcomes: Assigned, Not taken forward (short reason), Already covered. Requester sees only the status. A coach never learns anything about consent or nutrition. A coach's request sends the athlete a neutral notice: "Your coach asked for nutrition support. Nothing is shared until you agree." The athlete can say "Not now". One open request per athlete. Declined requests can be re-sent after 30 days [OPEN default]. **A request gives no access.**
**Assignment:** Admin assigns to a batch or athlete with an end date; reuse the existing staff-to-batch pattern. Athletes joining an assigned batch are not added silently: Admin gets a prompt. Leavers lose access. At the end date access ends; plans show "Review pending".
**Medic pause [PROPOSED]:** one athlete's access can be paused with a private reason; Admin and Nutritionist see "Paused by the care team".
**Consent:** adult accepts in app a notice of what Nutritionist, Medic and Coach can see; under 18, Admin records date, who and reference. Withdrawal stops new use and the coach view; what happens to old records needs a legal decision [OPEN]. At 18 nothing switches on by itself; fresh consent and review are prompted. Show a plain "Who can see my nutrition information" screen.
**Age rules:** age from date of birth; **no date of birth counts as under 18**; checked at publish and daily.

## 8. Starter form (athlete, before the consultation)
Comes after assignment and consent, before the consultation, so safety basics arrive first.
- **Athlete fills:** food preference (veg, egg, non-veg, vegan, Jain, other); allergies and intolerances with severity; foods to avoid; daily routine and meal times; supplements already taken; optional 3-day food record or food-frequency form; optional report upload.
- **Athlete does not fill:** body measurements, clinical items, labs, the 24-hour recall, goals.
- Save draft; submit. Nutritionist sees "Starter form submitted". Athlete can edit until the Nutritionist opens the check-up; afterwards changes go through the Nutritionist as a new version.
- No phone or needs help: the Nutritionist or an authorised helper fills it; each field shows who entered it.
- **Allergies must be confirmed by the Nutritionist** (tick with date) before any plan can publish.

## 9. Profile
Basics (reuse athlete record); Safety (allergies, intolerances, foods to avoid, Medic diet instructions); Food preference; Daily life (wake, sleep, school or college, training times, meals, who cooks, home or hostel food, budget); Training (read from sessions); Growth and body (height, weight, history; restricted view); Health history (injury read from health, stomach problems, recent illness; menstrual health optional, athlete controlled, medical class, needs Medic and legal review [OPEN]); Supplements already taken (what, who advised, proof); Display settings (calorie numbers, weight shown, language).
Every field shows who entered it and when.

## 10. Nutrition check-up
Types: Intake, Follow-up, Pre-competition, Injury or recovery, Annual review. Forms are versioned so old and new answers stay comparable.
| Section | Contents |
|---|---|
| A. Body | Height, weight, BMI-for-age for under 18 (reference named), skinfold sum, girths, method, measurer. Reuse published measurements from Tests |
| B. Blood and lab | Values shared by the Medic or from a submitted report; the reporting lab's reference range; **no cut-offs coded by us** |
| C. Clinical | Symptoms: tiredness, frequent illness, stomach issues, appetite |
| D. Diet | 24-hour recall done with the athlete, 3-day record or food-frequency, timing, skipped meals, fluids |
| E. Training and recovery | Day types, heat exposure, fuelling around training |
| F. Environment | Food access, cooking, cost, travel |
| G. Behaviour | Readiness to change, concerns |
Output: findings; **nutrition problem statement** (what, because of what, shown by what); goals with measure and date; referral if needed; **review date**. Frame follows the Nutrition Care Process (assess, diagnose the nutrition problem, intervene, monitor and evaluate) [SEARCH].
**Health trends view:** separate cards, no combined score: growth, weight (restricted), skinfold sum, shared labs, hydration checks, Fit or Restricted or Unfit, wellness trend, session load trend, goals; each with date, method, source.
**Review prompts** (they only ask a person to look): new allergy or conflict; growth pattern change; weight change beyond a limit the Nutritionist sets (no default); repeated "Missed" or no data; athlete reports a concern; new injury or Unfit; shared lab outside the lab's range; review date passed.

## 11. Data the Nutritionist reads
| Data | Status |
|---|---|
| Fit, Restricted, Unfit and permitted activity | Exists in health; read only [PM, D9] |
| Sessions, type, planned duration, attendance | Exists in training flow; read only |
| **Wellness check-in** | New. One check-in for the app: date, sleep, fatigue, soreness, mood, appetite, stomach, comment; daily or weekly (setting). Psychologist notes are never included |
| **Session effort rating** | New. After a session the athlete rates effort 0 to 10; load units = effort x minutes (scheduled unless the coach enters actual). Rating window 24 hours after session end [OPEN default]. Coach may enter for an athlete, marked "Coach rating" and kept separate. Missing = no data. **Load is not calories and is never converted to calories.** |
| Medical report | New upload by the athlete (section 16) |
Session effort method has support in youth sport but youth evidence is mixed, and ratings are commonly collected 15 to 30 minutes after a session [SEARCH]. Use trends per athlete; no comparison between athletes.

## 12. Targets and reasons
Every target stores value or range, method or source, **reason**, who set it, date, review date. The Nutritionist types the value; the app does not calculate energy from an equation in this build.
**Order of authority:** 1 safety and medical; 2 allergy and food belief; 3 growth and age; 4 sport, goal and season; 5 training day type; 6 body and lab trends; 7 food access; 8 likes.
**Reference ranges from the 2016 joint position paper (Academy of Nutrition and Dietetics, Dietitians of Canada, ACSM) [READ]:**
| Item | Range |
|---|---|
| Carbohydrate, moderate (about 1 h a day) | 5 to 7 g per kg per day |
| Carbohydrate, high (1 to 3 h a day) | 6 to 10 g/kg/day |
| Carbohydrate, very high (over 4 to 5 h a day) | 8 to 12 g/kg/day |
| Protein | 1.2 to 2.0 g/kg/day; about 0.3 g/kg after key sessions and every 3 to 5 h |
| Fat | Typically 20 to 35% of energy |
| Before exercise over 60 min | Carbohydrate 1 to 4 g/kg, 1 to 4 h before |
| During | 1 to 2.5 h: 30 to 60 g per hour; over 2.5 to 3 h: up to 90 g per hour |
| Quick refuel (under 8 h to next session) | 1 to 1.2 g/kg per hour for the first 4 h |
| Fluid before | 5 to 10 ml/kg, 2 to 4 h before |
| Fluid during | Often 0.4 to 0.8 L per hour; individual |
| Fluid loss watch | Deficit over 2% body weight can affect performance, especially in heat |
| Fluid after | About 125 to 150% of the remaining deficit |
Loaded as **editable reference values** with source and version; the Nutritionist chooses. These are mainly adult athlete ranges; for under 18 show "Check with a qualified nutritionist; adult ranges". [VERIFY] whether a newer statement replaces any value.
**Energy:** a typed target. Candidate methods: Cunningham or Harris-Benedict plus an activity factor [READ, named in the paper]; for children FAO/WHO/UNU (Schofield) [SEARCH]; adult equations may not fit adolescents, and one adolescent review proposes an activity factor of 1.75 to 2.05 [SEARCH]. Check the original publications before coding any formula [VERIFY].
**Energy availability** = (food energy minus exercise energy) divided by fat-free mass; the paper links about 45 kcal/kg FFM/day with balance and below 30 with harm, from research mainly in females [READ]. The IOC 2023 position reported in search is that it cannot be measured accurately enough in the field [SEARCH]. **Never raise an automatic under-fuelling alarm from logged calories.**
**Standards and tools summary [SEARCH unless stated]:** IAP 2015 BMI-for-age charts for ages 5 to 18, WHO 2007 as comparison; ISAK method with the **sum of skinfolds in mm** rather than estimated fat percentage; Athlete Diet Index and Nutrition for Sport Knowledge Questionnaire (optional, licences and Indian suitability to check); IOC REDs CAT2 (doctor led), LEAF-Q and LEAM-Q, athlete-specific eating screens (Medic and Nutritionist decide, no app diagnosis); ICMR-NIN 2024 dietary guidelines and 2020 allowances (general population, not athlete targets). The Athlete's Plate is trademarked; do not copy its name or artwork. **No single index scores overall nutrition health; do not invent a combined score.**

## 13. Templates, plans and safety checks
**Templates (layers):** base day template (day type: Rest or light, Moderate, Hard, Competition, Travel; meal slots with timing around training; food groups and household portions) > preference version (veg, egg, non-veg, Jain and so on) > athlete layer (targets, allergy removals, swaps, notes). Fields: name, version, day type, preference, age band and sport group (information only), meal slots, items, exchange lists, calculated nutrients, allergen tags, guidance used, author, status (Draft, Approved, Retired). Changing a template makes a new version and never silently changes published plans. Bulk assignment shows a preview and blocks athletes with an allergy conflict.
**Plan:** create from template, copy another plan **without personal data**, or blank. Holds goal, dates, targets with reasons, day-type versions, meals with options and swaps, hydration, before, during and after training notes, competition notes, instructions, review date, version, status (Draft, Waiting Medic review, Published, Ended). Day type is suggested from the session calendar and confirmed by the Nutritionist; if sessions change the athlete sees "Training changed; check today's plan"; targets never recalculate automatically.
**Safety checks before publish (block with a list):** allergies not yet confirmed by the Nutritionist; allergy conflict; food preference conflict; Medic diet instruction conflict; missing targets or reasons; under-18 settings; **Medic review needed** when a medical condition is recorded; consent missing.
A new allergy or Medic instruction marks conflicting meals in an active plan **"Do not follow"** at once. Plan versions are kept; the athlete sees the current plan and "What changed".
Nothing is approved, published or ended automatically because time has passed. While a new athlete has no plan they see "Plan being prepared"; an athlete keeps the current plan unless it has an allergy or medical conflict. **No due dates in this phase [PM].** Queues show "Waiting since {date}", oldest first. The review date is an ordinary field with a plain "Review date passed" prompt.

## 14. Coach limited view (for now) [PM; field list OPEN]
Organisation setting (Admin): **Off, Follow-up only, Plan and follow-up** (default Plan and follow-up). The consent text mentions it.
**Coach sees, for own athletes:** plan active or not; meals and timing; fluid and before or after training instructions; logging coverage and plan followed; "Needs a reminder"; action cards from the Nutritionist (for example "Give a drink break"); "Not enough data".
**Coach does not see:** reports, labs, check-up or clinical notes, allergy details (except a Medic-shared alert), weight, body composition, calorie numbers, supplements, check-in answers, messages.
**Coach can:** mark an action card done; "Ask nutritionist to review"; "Request nutrition support". No editing and no comments in the athlete thread.
A Nutritionist or Medic can hide one athlete from the coach with a private reason; the coach sees "Not available". No league tables. Follow-through is never used for attendance, selection or punishment; a banner says so. With the setting Off the coach screens disappear and nothing else changes.
**Risk:** coach visibility may pressure young athletes about food. The setting, limited fields, banner and hide option are the safeguards. Legal and safeguarding review needed [VERIFY].

## 15. Athlete logging and calorie counting
**Today:** meals with times and day type, fluid plan, before and after training notes, instructions, "Do not follow" marks, "Training changed" banner, "Plan being prepared" if none.
**Three levels, set per athlete by the Nutritionist [PM]:**
| Level | Athlete does | Athlete sees | Nutritionist sees |
|---|---|---|---|
| 1 Meal check | Had it, Partly, Missed | Meals | Follow-up |
| 2 Food log | Picks foods and household portions | Foods and food-group progress | Estimated energy and macros |
| 3 Calories shown | As level 2 | Estimated energy and macros against target | As level 2 |
Under 18: default level 1 or 2; level 3 needs the Nutritionist's choice, recorded approval and consent. The Psychologist may ask for numbers to be turned off.
**Logging:** "Ate as planned" in one tap; swap from the exchange list; search by English or local name; recent and repeat meals; late entry within 48 hours with a time stamp [OPEN default]; optional photo note to the Nutritionist (not used to calculate). Fluids by glass or bottle, sports fluids tagged. Wellness check-in and effort rating (section 11). Week view: calm summary, no streaks, no pass or fail.
**Calculation:** item energy and macros = value per 100 g x grams / 100; recipe = sum of ingredients; each log keeps a snapshot of values and food data version. The day total is labelled **"Approximate"**, and **"Incomplete"** when planned meals are missing. Missing means **No data**, never zero or "did not eat". No calories-left countdown, no reward for eating less, no calories burned, no photo AI calculation, no body weight on logging screens.
**Two measures, never merged:** logging coverage = meals logged / meals planned; plan followed = (Had it + half of Partly) / meals logged (the half weighting is my choice [PROPOSED]). "Not enough data" below a coverage limit the Nutritionist sets (default 50 percent) [OPEN].
**Why the guards:** a reported 2026 NIH test found photo calorie apps underestimated meals by about a third (second hand) [SEARCH]; diet and fitness tracking is associated with disordered eating, but reviews could not show it causes it and teenage evidence is thin [SEARCH].

## 16. Reports, supplements and the Medic
**Medical report [PM]:** the athlete uploads to the Nutritionist (prototype: sample files only, labelled "Sample"), with type, report date, note. The screen shows that the Medic can also see it and that Coach and Admin cannot. Withdraw before review; after review it is hidden with an audit record, not deleted. Nutritionist marks Reviewed, Need a clearer copy, or Referred to Medic. "Old report" label past a limit set by the centre. The Nutritionist does not diagnose. Real storage and security are a real-build need.
**Supplements, 18 and over only:**
1. The athlete submits a report; the Nutritionist reviews report and diet first (food first).
2. The Nutritionist writes a recommendation: need, reason, group, dose, duration. **The app never suggests a product, brand or shop link and never labels a product safe or approved.**
3. Group guide (Australian Institute of Sport framework [READ], version and date shown): **A** strong evidence for specific uses (includes sports foods, iron, vitamin D, calcium, caffeine, creatine, nitrate and others); **B** emerging, monitored use only; **C** not recommended, exception needs senior approval; **D** banned or high contamination risk, **blocked**. The pages read have no under-18 statement. It is Australian guidance, not Indian regulation; always check the current WADA list and NADA India.
4. **The Medic checks** medical need for medical supplements and records the anti-doping check for every adult supplement [PM, D7; matches existing flow H11].
5. The athlete sees the approved item, instructions, review date and stop date; follow-up on side effects.
6. "Supplements already taken" is recorded for everyone without blame.
**Under 18 [PM]:** "Supplements are not recommended for athletes under 18." The recommend action is disabled and cannot be overridden. The athlete can still submit a report, which may be referred to the Medic. Deficiency treatment (for example low iron) is the **Medic's** decision, outside this module. **Sports drinks and rehydration salts** are food and fluid items allowed for under-18s; **gels, bars, protein powder, caffeine and energy drinks stay supplements**. Rehydration salts for illness are a Medic matter. Note: the AIS framework lists sports drinks and electrolytes inside its Group A; this is our product rule, not that classification.
**Why:** the 2016 position paper says supplement use is not justified for young athletes who can improve through maturation, experience and a nutrition plan [READ]. IOC 2018: do a full nutrition assessment first, few products have good evidence, seek expert advice, trial in training [SEARCH]. NADA India: no supplement is risk free; the athlete alone is accountable; anti-doping bodies do not certify supplements; food first; use batch-tested products [READ].

## 17. Messages, instructions, recipes, other roles
- **Ask the nutritionist:** one in-app thread per athlete; categories; photo allowed; no group chat, public photos or comparisons. Under-18 threads are logged and auditable under a written safeguarding policy [VERIFY]. The Nutritionist can create a follow-up or refer to the Medic. Expected reply times are not shown in this phase.
- **Instructions:** per plan, meal, competition or travel, with "Read"; important changes need acknowledgement. **Announcements:** one way, by batch or sport, no personal data.
- **Recipes:** published by the Nutritionist only; ingredients with grams, steps, servings, cooked weight, tags, language; nutrients per serving from ingredients. Athletes can view, save and mark "Tried it". No athlete posting or feed. Athlete recipe submission to the Nutritionist is later.
- **Food and recipe library:** a Nutritionist can add a missing food as "Unverified"; athlete-added foods are "Unverified" until confirmed.
- **Medic:** nutrition review queue; medical diet instruction form; hide control; assignment list with pause; Physiotherapist and Psychologist care team.
- **Physiotherapist:** injury nutrition note panel; request review.
- **Psychologist:** referral inbox; "seen" and "support in place"; ask to turn numbers off.
- **Admin:** assignment, requests, consent records, settings (coach view, wellness check-in frequency, effort rating window), counts.

## 18. Food data and permission
- **Prototype:** about 60 common Indian foods marked **"Demo data, values illustrative, not for real use"**; fields: names (English, Gujarati, Hindi), tags (veg, egg, non-veg, Jain, allergens, "Sports fluid"), per 100 g values, household measures with grams (katori, roti, glass, spoon), source, version. No values copied from any app.
- **Real build needs written permission.** Treat the Indian Food Composition Tables 2017 as needing permission from ICMR-NIN for use inside a product [SEARCH, fetch agent]: a search summary says the book allows copies for personal use with credit, with no commercial licence found; the institute's website says all rights reserved. The Indian Nutrient Databank (INDB) paper is under an open licence but no clear data licence was found, and its values come mainly from IFCT. The open-source IFCT package is under AGPL-3.0 for its own code, not as evidence of data rights. Being a government deployment does not itself give permission. USDA FoodData Central is public domain but mostly US foods. Open Food Facts is ODbL (credit and share-alike). **Action:** written request to ICMR-NIN (Director, National Institute of Nutrition, Hyderabad; director.nin@icmr.gov.in) covering in-app use, calculation and display, derived recipes, web and mobile, fees, credit line, updates; then legal review. **Nothing has been sent.** Not legal advice.

## 19. Privacy, safety and audit
- Nutrition data is `medical`; coach fields only as section 14; Admin never sees content.
- Consent and age rules in section 7. Under-18 data needs guardian consent; the Indian data protection law (DPDP) has parental consent and tracking limits with some healthcare and education exemptions; official text and whether any exemption applies must be checked by legal [SEARCH, law-firm commentary, some on draft rules].
- No medical or nutrition text in notifications. Neutral wording only: "Your plan was updated", "Your nutritionist replied", "Report reviewed", "Action card from the nutritionist", "Review date passed", "Plan expires on {date}".
- Activity log: assignments, consent, requests and outcomes, profile and check-up edits, target changes with reasons, plan versions and publishes, report submit and review, supplement actions, coach view setting and hiding, access log entries, with user, active role, time, old, new, reason. History is never deleted.
- Safety rules: no rank, leaderboard, streak or food comparison; no weight-loss target or calorie number for under 18 unless enabled with Medic review; weight and body composition private with stated purpose; no automatic diagnosis, plan or AI advice (a named person publishes every plan); allergy conflict warns before publish (help, not a guarantee); follow-up data is for support, never selection or punishment; missing logs are "No data".
- Nutrition-related health risks: eating disorders and low energy availability are recognised risks in young and weight-sensitive athletes [SEARCH]. The app can only prompt a person to look and refer to the Medic.

## 20. Screens
**Nutritionist:** N1 queue (Waiting since); N2 athletes; N3 profile; N4 starter form review; N5 nutrition check-up; N6 health trends; N7 targets with reasons; N8 template library and builder; N9 food and recipe library; N10 plan builder and publish; N11 log review; N12 messages and follow-ups; N13 supplements and reports; N14 counts.
**Athlete:** A1 Today; A2 Log; A3 Week; A4 Recipes; A5 Ask and instructions; A6 Reports and supplements (18+); A7 starter form; A8 check-in and effort; A9 consent and settings; A10 request support.
**Other:** Admin assignment, requests, consent, settings, counts; Medic assignment list and review queue; coach limited view and action cards; physio and psychologist panels.

## 21. Main data records
Request, Assignment (batch or athlete, end date), Consent, StarterForm, NutritionProfile, CheckUp (form version), Measurement, SharedLabResult, ReferenceRange (source, version), Goal, Target (reason), FoodItem (source, version), HouseholdMeasure, Recipe, Template, TemplateVersion, Plan, PlanVersion, PlanMeal, MealLog, LogItem (nutrient snapshot), FluidLog, WellnessCheckin, EffortRating, Message, Instruction, ActionCard, FollowUp, Referral, Report, SupplementRecommendation, MedicCheck, Pause, AuditEvent, AccessLog.

## 22. UI and UX rules
Reuse the app's design system. Athlete screens phone-first with bottom navigation of at most 5; staff screens desktop-first with queue and tabbed athlete page. Tap targets at least 48 px with 8 px gaps. Forms: visible labels, step progress, auto-saved draft with "Saved at", inline validation plus error summary, resume where left. "Ate as planned" is the first button; planned meal in at most 3 taps; undo for 5 seconds. Empty states give a message and one action. Charts: line chart only with at least 4 points, at most 3 lines told apart by style and labels, table toggle and text summary; **no gauges and no red, amber, green for food or adherence**. Status is icon plus word; contrast 4.5:1 for text, 3:1 for icons; safety blocks only use warning colours. Consent screens use plain words, Accept not pre-selected. Longer Gujarati and Hindi text must fit. Motion short and respects reduced motion; no streaks or confetti. Source: ui-ux-pro-max search results, filtered for fit; no database match for consent screens, so those rules are general practice. Full list in the prototype prompt, section 20A.

## 23. Walk-through checks (gaps and fixes)
| Situation | Handling |
|---|---|
| Medic unavailable | A plan without a medical condition can proceed; one with a condition waits and the athlete keeps the current plan; the centre names a backup Medic |
| Nutritionist away or leaves | Cover or handover of open items; no timers in this phase |
| Assignment ends | Nutritionist loses access; plan shows "Review pending" |
| New allergy or Medic instruction | Active plan checked at once; conflicting meals "Do not follow" |
| Athlete becomes Unfit or Restricted | Prompt a plan review; no automatic diet change |
| Session cancelled or moved | "Training changed" banner; targets unchanged |
| Athlete changes batch or coach | Old coach loses the view at once |
| Athlete turns 18 | Nothing switches on; fresh consent and review |
| Under-18 reports taking a supplement | Recorded as "Already taking"; Nutritionist and Medic alerted; no blame |
| Under-18 asks about supplements in chat | Chat allowed; reminder shown; free text cannot be fully blocked, so audit applies |
| Athlete has no phone | Nutritionist or authorised helper records; each entry shows who |
| Athlete stops logging | "No data"; follow-up by the Nutritionist; never "did not eat" |
| Worrying report | Refer to the Medic; urgent care follows the centre's own process outside the app |
| Consent withdrawn | Stop new use and coach view; old records need a legal decision |
| Wrong report uploaded | Withdraw before review; hidden with audit after |

## 24. Acceptance checks (prototype)
1 Nutritionist sees status, permitted activity, sessions, load, check-ins and reports for assigned, consented athletes only. 2 No other athlete and no psychologist note. 3 Admin assigns by batch and athlete; new joiner prompts the Admin; leaver loses access; end date removes access; Admin sees no nutrition data; Medic can pause and the reason stays private. 4 No consent, no access; unknown date of birth counts as under 18. 5 Allergy conflict blocks publish; a new allergy marks active meals "Do not follow"; allergies must be confirmed first. 6 A plan with a medical condition cannot publish before Medic review. 7 Level 3 for an under-18 needs recorded approval; calories correct for two foods and one recipe; missing meals show No data. 8 Coverage and plan followed are separate; "Not enough data" below the limit. 9 No countdown, streaks or rank. 10 Load = effort x minutes, never calories. 11 Coach sees only section 14 items; Off removes them; hidden athlete shows "Not available". 12 Coach cannot see calories, weight, labs, reports, check-ins, supplements or messages. 13 Admin counts only. 14 Under-18 cannot get a supplement recommendation by any route; sports drink and rehydration salts allowed. 15 Adult supplement needs report review, Nutritionist recommendation and Medic check; group D blocked. 16 No product name, brand or "safe" label. 17 Report submit, withdraw, hide; Coach and Admin cannot see it. 18 No due dates, timers, working-day settings or overdue states exist. 19 Notifications contain no values. 20 Access log records Nutritionist, Medic and Coach opens. 21 Training, attendance, result entry, health status and care team flows work as before. 22 Nutrition screens say "Nutrition check-up", not "assessment". 23 Requests: athlete and coach can send; Admin can assign, decline or mark covered; requester sees only status; no access from a request; duplicate blocked; neutral notice to the athlete; under-18 still needs guardian consent. 24 to 29 UI checks: existing tokens and icons; 375 px no sideways scroll and 48 px targets; starter form progress, draft, inline errors, resume; charts rules; icon plus word and contrast; empty states.

## 25. Build slices
Prototype stages: N0 inspect only; N1 persona, assignment, requests, consent, Medic list and pause, status panel, profile; N2 wellness check-in, effort rating and load, report upload, check-up, health trends, review prompts; N3 demo food list, recipes, templates, targets; N4 plan builder, safety checks, Medic review, publish, athlete Today; N5 logging at three levels, calories, follow-up queue, messages, instructions, coach view and action cards; N6 supplements, report review, Medic checks, under-18 block, physio and psychologist panels; N7 notifications, Admin counts, regression.

## 26. Open questions
| # | Question | My recommendation |
|---|---|---|
| 1 | Exact coach field list | As section 14; confirm |
| 2 | Medic pause of one athlete's access | Keep, private reason |
| 3 | Athletes' ages, residential or day, mess, number of nutritionists and athletes | Confirm; defaults assume some under 18, no mess |
| 4 | Consent withdrawal: handling of old records | Legal decision |
| 5 | Guardian view | Off; decide with legal |
| 6 | Late logging window (48 h), coverage limit (50 percent), effort rating window (24 h), re-send of declined requests (30 days) | Defaults, confirm |
| 7 | Menstrual health fields | Only with Medic and legal review |
| 8 | Languages | Confirm; Gujarati and Hindi text needs a fit check |
| 9 | Food data owner, licence and permission | Request to ICMR-NIN; legal |
| 10 | Questionnaire licences (Athlete Diet Index, NSKQ, LEAF-Q, LEAM-Q) | Check before use |
| 11 | Phase: nutrition is Phase 2D; prototype only for now | Confirm |
| 12 | Return of due dates later | Revisit after the pilot |
| 13 | Safeguarding policy for under-18 messages | Centre to write |

## 27. Before building for real
A qualified sports nutritionist and a sports medicine doctor review sections 8 to 16. Legal reviews child data consent (DPDP), the coach view, food data and questionnaire licences. Engineering sizes the food database, storage, security and the wellness check-in and effort features. A usability test with a nutritionist, an athlete and a coach. Update the health spec visibility matrix and rule 3.2, the onboarding and RBAC spec, and the master CLI context to match the Admin assignment and coach view changes.

## 28. Sources
- Read: 2016 joint position paper (Dietitians of Canada copy) https://www.dietitians.ca/DietitiansOfCanada/media/Documents/Resources/noap-position-paper.pdf ; AIS supplement framework https://www.ausport.gov.au/ais/nutrition/supplements ; NADA India https://nadaindia.yas.gov.in/supplements-and-athletes/ ; Teamworks Nutrition https://www.teamworks.com/nutrition ; INDB repository https://github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB-
- Search summaries: IOC REDs 2023 https://pubmed.ncbi.nlm.nih.gov/37752011/ ; IOC supplements 2018 https://pubmed.ncbi.nlm.nih.gov/29540367/ ; IAP 2015 charts https://indianpediatrics.net/jan2015/47.pdf ; skinfolds review https://dx.doi.org/10.3390/nu13041075 ; Athlete Diet Index https://dx.doi.org/10.1017/S000711452000416X ; NSKQ https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5543556/ ; nutrition care process in sport https://pmc.ncbi.nlm.nih.gov/articles/PMC9661935 ; adolescent athlete nutrition https://www.mdpi.com/2072-6643/17/17/2792 ; ICMR-NIN 2024 guidelines https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf ; session effort method https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5673663/ ; tracker use and disordered eating https://pubmed.ncbi.nlm.nih.gov/40640999/ ; USDA FoodData Central https://fdc.nal.usda.gov/api-guide ; Open Food Facts licence https://wiki.openfoodfacts.org/ODBL_License ; Indian food data licence checks https://www.nin.res.in/ , https://pmc.ncbi.nlm.nih.gov/articles/PMC11277795 , https://github.com/ifct2017/ifct2017
- Platform research (HealthifyMe, Nutrium, Hexis, CoachMePlus, dining platforms): research/2026-11-30-gujarat-ams-nutrition-platform-research-v1.md. HealthifyMe details are second hand; its website refused access.
