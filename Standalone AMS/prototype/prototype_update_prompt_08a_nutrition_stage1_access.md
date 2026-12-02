# Prototype update 08, stage 1 of 3: Nutrition access (2026-12-02), for AI Studio

Apply after updates 01-07d. Paste first. Everything below the divider. Source of truth: `nutrition_flow.md` v0.1 (section references in brackets). Defaults used for open points are marked "Default"; they are not confirmed.

---

Update the existing AMS prototype: **Nutrition, stage 1 of 3: assignment, requests, consent, starter form, profile.** Desktop first for staff; athlete screens must work on a phone (375px, tap targets 48px).

## Rules for this change (follow strictly)
1. Build only what this message asks for. Do not add features, fields, roles, screens, statuses, calculations or messages that are not written here.
2. If something is missing, unclear or conflicting, do not guess. List it under "Questions" and show "Not specified" in that spot.
3. Use text shown in quotes exactly as written.
4. Do not change, rename, remove or restyle existing features unless listed. Reuse existing components, data, access helpers, the Hooper check, session RPE and load, availability, anthropometry, the Admin clinician-assignment pattern, and the shared components from update 07a (PageHeader, FilterBar, DataTable, Stepper, StickyActionBar, SaveIndicator, ErrorSummary, StatusChip, ConfirmDialog, DetailSheet, EmptyState).
5. Do not invent nutrient values, calorie numbers, reference ranges or medical advice. Label all sample data "Demo data".
6. Front end only: local state, made-up data. Permission masking is visual, not security.
7. Do not replace requested behaviour with a placeholder or a button that does nothing. Do not add pages or links that belong to stages 2 or 3.
8. "What it does" wins over "How it must work" if they conflict.
9. **Do not create a second wellness check-in, effort rating or body-measurement entry.** Nutrition reads the existing ones.
10. Never use the word "assessment" on nutrition screens. Use "Nutrition check-up".
11. **Do not change the Medic, injury or return-to-play flows, and give the Medic no nutrition screens, controls or lists.** Do not add labs, referral to Medic, diet instructions from the Medic, pause or Medic review anywhere.
12. Age (and so "under 18") comes from the athlete's date of birth captured at onboarding. Do not add an "unknown date of birth" case.

# How it must work
- Follow the existing visual style, icons and the show-less-first, autosave-draft and inline-error patterns from 07a. One primary button per screen.
- Status = icon + word. No red/amber/green for food or adherence. Empty states say why and give one action.
- Every open of nutrition data by Nutritionist or Coach is added to the existing access log. Admin never sees diet, plan, starter-form content or message content: counts and statuses only (hide any group under 5).
- Nutrition data is `medical` class.

# What it does

## N1. Navigation and personas
- **Nutritionist** sidebar: Calendar, Athletes, Programmes (existing) plus **Nutrition queue** and **Nutrition** (athlete page tab, see N5). Rename nothing else.
- **Admin** sidebar: add **Nutrition** with two tabs: **Requests** and **Assignments**.
- **Athlete** sidebar: add **Nutrition** (consent, starter form, request support). Max 5 bottom-nav items on phone: if the athlete bar would exceed 5, put Nutrition under "More".
- **Coach** and **Medic**: no new sidebar items in this stage.
- Demo data (labelled "Demo data"): one Nutritionist user; 5 athletes including **one aged 16 with guardian consent not yet recorded**, **one adult with consent given**, **one adult with consent pending**, and **one on an assigned roster who joined later**. Reuse existing athletes and rosters where possible.

## N2. Assignment (Admin) [3.1]
- Admin > Nutrition > **Assignments**: table of Nutritionist assignments: athlete or roster, Nutritionist, end date, consent status, status (Active, Ends soon within 14 days, Ended).
- "Assign Nutritionist": choose a roster or athlete, a Nutritionist, **an end date (required)**. Reuse the existing Medic/Physio assignment pattern and wording style.
- A roster assignment covers current members. **When an athlete joins an assigned roster**, Admin gets a prompt "{name} joined {roster}. Add to nutrition support?" with Add / Not now. Not added silently.
- When an athlete leaves the roster, or the end date passes, the Nutritionist loses access at once; the athlete's plan area (stage 2) shows "Review pending".
- "Assigned" does not give access by itself: access requires **assignment and consent both** (N4). Show this as two ticks in the row: "Assigned" and "Consent".

## N3. Request nutrition support [3.1]
- **Athlete** (for self) and **Coach** (own athlete or own roster; one athlete at a time in this stage) get "Request nutrition support". Hidden once a Nutritionist is assigned to that athlete.
- Form: who (fixed for athlete); reason from list (Food allergy or intolerance, Vegetarian or special diet, Low energy or tiredness, Competition or travel, Injury or recovery, Growth, Other); optional note, **200 characters max**, helper text "No medical details here". **No weight, calorie or body-image wording anywhere.**
- Admin > Nutrition > **Requests**: table sorted oldest first with column "Waiting since {date}" (no due dates, no timers, no overdue state). Admin actions: **Assigned** (opens N2 with the athlete preselected), **Not taken forward** (short reason, required), **Already covered**.
- The requester sees only the status (Waiting, Assigned, Not taken forward, Already covered). A coach never learns consent or nutrition details.
- One open request per athlete: a second shows "A request is already open for this athlete."
- A coach's request sends the athlete a neutral in-app notice: "Your coach asked for nutrition support. Nothing is shared until you agree." with Agree / Not now. "Not now" closes it quietly. Default: a declined request can be re-sent after 30 days.
- **A request gives no access.** Notifications never contain nutrition or medical text.

## N4. Consent [3.1]
- **Adult athlete:** Athlete > Nutrition shows a plain-words notice titled "Who can see my nutrition information": the Nutritionist and your coach (the coach line shows unless Admin set the coach view to Off in stage 3; default is on), each with what they see. **It states that the Nutritionist reads your morning check answers and training load, and that psychology notes are never included.** Buttons: "Accept" and "Not now". Accept is **not pre-selected**.
- **Under 18 (age from onboarding):** the athlete cannot accept. Admin > Nutrition > Assignments > row > "Record guardian consent": date, who gave it, reference (all required). The guardian has no screen. Athlete sees "Waiting for guardian consent recorded by your centre."
- Until assignment and consent both exist, the Nutritionist sees the athlete only as "Consent pending" with no data.
- Athlete can "Withdraw consent": new use and any coach view stop at once. Show: "Your earlier records are kept until your centre decides how to handle them." (Parked legal point L-2: handling of old records. Do not decide here.)
- At 18: nothing switches on. Show the athlete a prompt "You are now 18. Please review and accept again." and set consent to Pending.
- Admin can see consent status and the guardian reference only.

## N5. Starter form [3.2] and nutrition profile
- Athlete > Nutrition > **Starter form**, available only after consent. Stepper: 1 Food preference; 2 Allergies and intolerances; 3 Foods to avoid; 4 Daily routine and meal times; 5 Supplements already taken; 6 Review. Autosave draft ("Saved 07:42"), resume where left.
  - Food preference: Veg, Egg, Non-veg, Vegan, Jain, Other (with text).
  - Allergies: add rows of allergen (list: Peanut, Tree nut, Milk, Egg, Gluten, Soy, Fish, Shellfish, Sesame, Other) with severity (Mild, Moderate, Severe) and a note. "None known" is an explicit choice.
  - Supplements already taken: what, who advised, optional note. Helper text "Telling us is fine. No one is blamed."
  - Do **not** ask for weight, height, labs, goals, calories or a 24-hour recall.
- Submit. The Nutritionist sees "Starter form submitted" in their queue. Athlete can edit until the Nutritionist opens the check-up (stage 2); after that, "Changes go through your nutritionist."
- If the athlete has no phone or needs help, the Nutritionist can fill the form. **Each field shows who entered it and when.**
- **Allergy confirmation:** in the Nutritionist's starter-form review, a "Confirm allergies" action records a tick with date and name. Unconfirmed allergies are flagged "Not yet confirmed". (Stage 2 uses this to block publishing.)

## N6. Nutritionist queue and athlete Nutrition tab [Section 7]
- **Nutrition queue** (Nutritionist only): table of assigned, consented athletes: name, roster, age, "Starter form: Not started / Draft / Submitted", "Plan: None / Draft / Published" (stage 2 fills this, show "None" for now), "Waiting since {date}" oldest first. No due dates. Filters: roster, form status.
- Athlete profile > **Nutrition** tab (Nutritionist and Admin only; Admin sees only "Nutrition support: Active/Pending/None" and consent status):
  - **Status strip:** availability chip (Fit/Restricted/Unfit and permitted activity), read only from the existing medical flow.
  - **Read from existing data, read only, with source label and date:** Hooper trend (items and index, from the existing Morning Check), session load trend (RPE × minutes, "Load, not calories"), sessions and attendance, published anthropometry from the Sports Science Library. Show "Not enough data" where the existing rules say so. **Never show a combined score.**
  - **Profile:** food preference, allergies (with "Confirmed {date}" or "Not yet confirmed"), foods to avoid, routine, supplements already taken. Every field shows who entered it and when.
  - Psychologist notes never appear. The Nutritionist cannot open the athlete's clinical case details.
- **Medic: no nutrition tab, instruction, pause or review.** The Medic flow is unchanged.

## N7. Access summary (enforce visually)
| Role | Sees in stage 1 |
|---|---|
| Nutritionist | Assigned and consented athletes only: N6 content |
| Medic | Nothing new |
| Coach | Can request support and see the request status only |
| Admin | Assignment, requests, consent records, counts and statuses only |
| Athlete | Own consent, own starter form, own request |
| Physio, Psychologist, Team Manager, Biomechanist, Analyst, S&C | Nothing |
Every blocked view shows "Not available" with who can see it, never an empty or broken page.

# Acceptance checks
1. Nutritionist sees only assigned athletes who have consented; others show "Consent pending" with no data.
2. Under-18 athletes cannot self-accept; guardian consent recorded by Admin unlocks access.
3. A request gives no access; second open request is blocked; requester sees only status; coach request sends the neutral athlete notice.
4. Admin sees no starter-form, profile or diet content; counts under 5 are hidden.
5. A roster joiner prompts Admin; a leaver or end date removes Nutritionist access.
6. Starter form has no weight, goals or recall; allergies need Nutritionist confirmation.
7. Nutrition tab reuses Hooper, load, availability and anthropometry; no new check-in or rating exists; no calories anywhere.
8. No due dates, timers or overdue states exist anywhere.
9. Access log records Nutritionist and Coach opens. The Medic flow is unchanged.
10. 375px: no sideways scroll, 48px targets. Existing flows (training, attendance, medical, library) work as before.

# Questions to list in the app (do not decide)
Old records after consent withdrawal (parked legal point L-2); whether Admin assignment applies to Standalone (assumed yes); languages; whether the coach's request needs athlete agreement for adults only or all.

## Sources
- `nutrition_flow.md` v0.1 (derived from INT-13, Shrey nutrition context; PM-52). INT-10 prototype prompt conventions (07a). Prototype export `AMS Prototype 01-12-26` inspected only for existing Nutritionist persona, nav and Hooper/RPE types (Read in part). Not reviewed by a nutritionist, doctor or lawyer; reference values in 08b come from INT-13 second-hand.
