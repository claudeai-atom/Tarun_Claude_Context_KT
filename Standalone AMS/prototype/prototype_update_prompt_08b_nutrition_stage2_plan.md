# Prototype update 08, stage 2 of 3: Check-up, targets, plans (2026-12-02), for AI Studio

Apply after 08a. Paste second. Everything below the divider. Source of truth: `nutrition_flow.md` v0.1.

---

Update the existing AMS prototype: **Nutrition, stage 2 of 3: Nutrition check-up, targets with reasons, templates, plan builder and publish checks.** Staff screens, desktop first.

## Rules for this change (follow strictly)
1. Build only what this message asks for. Do not add features, fields, roles, screens, statuses, calculations or messages that are not written here.
2. If something is missing, unclear or conflicting, do not guess. List it under "Questions" and show "Not specified" in that spot.
3. Use text shown in quotes exactly as written.
4. Do not change, rename, remove or restyle existing features unless listed. Reuse existing components, data and access helpers (including 07a shared components and everything built in 08a).
5. **Do not invent nutrient values, calories, reference ranges, cut-offs or medical advice.** The only numbers allowed are those the Nutritionist types and the reference values in N2, labelled as given. Label sample data "Demo data".
6. Front end only: local state, made-up data. Permission masking is visual.
7. No placeholders or dead buttons. Do not add anything that belongs to stage 3.
8. "What it does" wins over "How it must work" if they conflict.
9. No second wellness check-in, effort rating or body-measurement entry. Never use the word "assessment" on nutrition screens.
10. **No due dates, timers, working-day settings or overdue states.** Queues use "Waiting since {date}".
11. **The app never calculates energy from an equation, never converts load to calories, never raises an under-fuelling alarm, and never publishes anything automatically.** A named person publishes every plan.
12. **Do not change the Medic, injury or return-to-play flows, and give the Medic no nutrition screens, lists or controls.** No labs, no Medic review, no Medic diet instruction, no referral to Medic. (The clinical review flow is parked.)
13. Age comes from the date of birth captured at onboarding. No "unknown date of birth" case.

# What it does

## N1. Nutrition check-up (Nutritionist) [3.3]
- Athlete Nutrition tab > **"Start nutrition check-up"**. Types: Intake, Follow-up, Pre-competition, Injury or recovery, Annual review. Stepper with autosave and "Saved at":
  - **A. Body:** shows published anthropometry from the Sports Science Library with date and method; "Not published" if none. No entry fields.
  - **B. Clinical:** checkboxes and note, the Nutritionist's own notes: tiredness, frequent illness, stomach issues, appetite. (No labs section in this version.)
  - **C. Diet:** 24-hour recall table (time, what was eaten, how much; free text), skipped meals, fluids.
  - **D. Training and recovery:** day types, heat exposure, fuelling around training. Shows read-only upcoming sessions.
  - **E. Environment:** food access, who cooks, home or hostel food, cost, travel.
  - **F. Behaviour:** readiness to change (list: Not thinking about it, Thinking, Ready, Doing it), concerns.
  - **Output:** findings (text); **nutrition problem statement** with three required parts "What", "Because of", "Shown by"; goals each with measure and date; **review date** (an ordinary date field). No referral field.
- Forms are versioned: show "Check-up form v1" and keep earlier submitted check-ups read-only in a list.
- Opening the check-up locks athlete edits to the starter form (08a rule).
- **Nutrition trends** card row on the Nutrition tab (separate cards, no combined score): Hooper trend, load trend ("Load, not calories"), availability, published anthropometry, goals. Each shows date and source. Line charts only with at least 4 points, at most 3 lines, Chart/Table switch and a text summary. No gauges.
- **Review prompts** (only ask a person to look; never change anything): "New allergy or conflict", "Weight change beyond your limit" (Nutritionist sets the limit; **no default**, show "Not set" until typed), "Repeated Missed or no data", "Athlete reported a concern", "New injury or Unfit", "Review date passed". Each has Dismiss and Open.

## N2. Targets with reasons [3.4]
- Nutrition tab > **Targets**. Each target: name (list: Energy, Carbohydrate, Protein, Fat, Fluid, Before training, During training, After training, Other), value or range **typed by the Nutritionist**, unit, source, **reason (required)**, set by, date, review date. No auto-calculation. No "suggested" values.
- **Reference values panel** (editable, shows source and version): carbohydrate 5 to 7 g/kg/day moderate, 6 to 10 high, 8 to 12 very high; protein 1.2 to 2.0 g/kg/day; fat 20 to 35% of energy; fluid after exercise about 125 to 150% of the remaining deficit. Source line: "2016 joint position paper (Academy of Nutrition and Dietetics, Dietitians of Canada, ACSM). Adult athlete ranges. Check the current statement before use." **Hidden for athletes under 18** (age from onboarding): show "Reference ranges are not shown for athletes under 18. Use your own qualified judgement." Reference values never fill a target by themselves.
- Show the order of authority as a short help list: safety and medical; allergy and food belief; growth and age; sport, goal and season; training day type; body and lab trends; food access; likes.
- Under 18: no weight-loss target and no calorie-number target can be saved; the field shows "Not allowed for athletes under 18 in this version."

## N3. Template library [3.5]
- Nutritionist > **Nutrition > Templates**: list with name, day type, preference, status (Draft, Approved, Retired), version, author.
- Template builder (3 layers, shown as tabs): **Base day** (day type: Rest or light, Moderate, Hard, Competition, Travel; meal slots with time offsets around training; food groups with household portions as text), **Preference version** (Veg, Egg, Non-veg, Vegan, Jain), **Notes**. Each meal item has allergen tags (the allergen list from 08a) and a food-preference tag. **No nutrient values and no calories.**
- **Admin or Nutritionist** can approve a template (Draft to Approved) and retire it; no other role. Show who approved and when.
- Editing an Approved template creates a new version; published plans do not change. Retire hides it from selection.
- Seed 3 demo templates ("Demo data"): Hard day veg, Rest day veg, Competition day non-veg.

## N4. Plan builder and publish [3.5]
- Nutrition tab > **"New plan"**: from template, copy another plan (copies **no personal data**: strips athlete name, allergies, notes), or blank. Plan fields: goal, start date, review date, targets (linked from N2), day-type versions, meals with options and swaps, hydration, before / during / after training notes, competition notes, instructions, version, status (Draft, Published, Ended).
- **Day type suggestion:** from the athlete's session calendar the app suggests today's day type; the Nutritionist confirms. Targets never recalculate automatically.
- **"Check before publishing"** panel always visible, listing each check as Pass / Blocked with a link to the cause. **Publish is disabled with the reason shown next to it** until all pass:
  1. Allergies confirmed by the Nutritionist.
  2. No allergy conflict (a meal item's allergen tag matches an athlete allergy).
  3. No food-preference conflict.
  4. Every target has a reason.
  5. Under-18 settings respected (N2 rules).
  6. Consent present.
  There is **no Medic review step** in this version.
- Publish writes a **plan version**; the athlete (stage 3) sees the current version and "What changed". Earlier versions stay readable by the Nutritionist.
- **New allergy after publishing:** the active plan is rechecked at once; conflicting meals are marked **"Do not follow"** and the Nutritionist gets a review prompt. Nothing else changes.
- **If the athlete's assignment ends:** plan shows "Review pending". Nothing is ended automatically by time.
- Plan status "Ended" only when the Nutritionist ends it with a short reason.
- Queue (08a) now shows Plan status.

# Acceptance checks
1. Unconfirmed allergy, allergy conflict, missing reason or missing consent each block Publish with a visible reason.
2. Only Admin or Nutritionist can approve or retire a template.
3. A new allergy marks conflicting meals "Do not follow" on an active plan at once.
4. Reference ranges are hidden for under-18 athletes; those athletes cannot get a weight-loss or calorie target.
5. No target, template or plan shows a calorie or nutrient number the Nutritionist did not type; no automatic energy calculation anywhere.
6. Trends are separate cards, no combined score, no gauges; load labelled "Load, not calories".
7. Check-up screens never say "assessment"; check-up forms are versioned.
8. No due dates, timers or overdue states; queues use "Waiting since".
9. Nothing publishes, approves or ends automatically; copied plans carry no personal data.
10. Admin sees no plan content. Coach sees nothing new yet. Existing flows work as before, including the Medic and injury flows, which have no nutrition additions.

# Questions to list in the app (do not decide)
Whether the weight-change review limit needs a default; languages. Parked, not for this build: Medic review of plans for athletes with a medical condition (legal point L-6), labs, referral to Medic.

## Sources
- `nutrition_flow.md` v0.1 (derived from INT-13, Shrey nutrition context; PM-52). INT-10 prototype prompt conventions (07a). Prototype export `AMS Prototype 01-12-26` inspected only for existing Nutritionist persona, nav and Hooper/RPE types (Read in part). Not reviewed by a nutritionist, doctor or lawyer; reference values in 08b come from INT-13 second-hand.
