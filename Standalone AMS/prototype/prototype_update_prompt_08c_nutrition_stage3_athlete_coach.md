# Prototype update 08, stage 3 of 3: Athlete plan, meal check, coach view (2026-12-02), for AI Studio

Apply after 08b. Paste third. Everything below the divider. Source of truth: `nutrition_flow.md` v0.1.

---

Update the existing AMS prototype: **Nutrition, stage 3 of 3: athlete plan and meal check, coach limited view with action cards, Admin settings and counts, regression.** Athlete screens are phone first (375px, 48px targets, bottom nav max 5).

## Rules for this change (follow strictly)
1. Build only what this message asks for. Do not add features, fields, roles, screens, statuses, calculations or messages that are not written here.
2. If something is missing, unclear or conflicting, do not guess. List it under "Questions" and show "Not specified" in that spot.
3. Use text shown in quotes exactly as written.
4. Do not change, rename, remove or restyle existing features unless listed. Reuse everything from 07a, 08a and 08b.
5. **No calories, nutrient numbers, calories-left countdown, calories burned, photo recognition, streaks, ranks, leaderboards, confetti or pass/fail anywhere.** Label sample data "Demo data".
6. Front end only: local state. Permission masking is visual.
7. No placeholders or dead buttons.
8. "What it does" wins over "How it must work" if they conflict.
9. **Missing means "No data", never zero and never "did not eat".** No due dates, timers or overdue states.
10. No red / amber / green for food or adherence. Status = icon + word. Never use the word "assessment" on nutrition screens.
11. **Do not change the Medic, injury or return-to-play flows, and give the Medic no nutrition screens, controls or lists.** No Medic hide, pause, review or referral.

# What it does

## N1. Athlete: Today (phone first) [3.5, 3.6]
- Athlete > Nutrition > **Today**: shows today's meals from the **current published plan version** with times (around training), hydration plan, before and after training notes, instructions. Day type shown with a note when sessions changed: "Training changed; check today's plan." Targets are not recalculated.
- Meals marked "Do not follow" show that label and the reason "Your nutritionist is updating this meal."
- No plan yet: "Plan being prepared." Plan with assignment ended: "Review pending" and the athlete keeps the current plan unless it has "Do not follow" meals.
- **"What changed"** button on a new version opens a short list of changes.
- Instructions: an important instruction needs "Got it" (acknowledge); others show "Read". Plain text only.

## N2. Meal check (level 1 only) [3.6]
- First button on Today: **"Ate as planned"** (marks all planned meals so far as Had it, one tap, undo for 5 seconds).
- Per meal: **Had it / Partly / Missed**. Max 3 taps to log a meal. Late entry allowed for the previous 48 hours, shown with the entry time (default; not confirmed).
- **Week** view: calm summary per day of Had it / Partly / Missed / No data counts. No streaks, no totals as scores.
- Two measures, shown separately, never combined or ranked:
  - **Logging coverage** = meals logged ÷ meals planned.
  - **Plan followed** = (Had it + half of Partly) ÷ meals logged.
- Below a coverage limit the Nutritionist sets per athlete (default 50%) show "Not enough data" instead of plan followed.
- Missing logs show "No data". There is **no calorie, nutrient or weight field on any logging screen**, and no photo upload.

## N3. Nutritionist: log review and action cards [3.7]
- Nutrition tab > **Logs**: per-day and per-week coverage and plan followed, "No data" gaps, and the athlete's morning-check and load trends already in place. No ranking between athletes.
- **Action card** creation (Nutritionist): short title from a list or free text (examples: "Give a drink break", "Allow a snack before training"), applies to athlete or roster, valid from-to. No medical or nutrition detail beyond the card text; the Nutritionist must not include allergy or weight details (show helper text).
- **Follow-up**: Nutritionist can mark an athlete "Needs a reminder" (visible to the coach as that phrase only). No referral to the Medic in this version.

## N4. Coach limited view [3.7]
- **Admin > Nutrition > Settings:** "Coach view": **Off, Follow-up only, Plan and follow-up**. **Default Plan and follow-up (the coach view is on).** Admin can lower it to Follow-up only or switch it Off. The consent notice (08a) lists the coach unless the setting is Off.
- With **Follow-up only**, the coach sees for own athletes (and only those with assignment and consent): "Plan active: Yes/No", coverage and plan followed (or "Not enough data"), "Needs a reminder", action cards.
- With **Plan and follow-up**, also meals and timing, fluid and before/after training instructions.
- **The coach never sees:** check-up or clinical notes, allergy details, calorie or nutrient numbers, supplements, weight or body composition from this module, morning-check answers beyond existing rules, starter form, targets, messages.
- Coach actions: **mark an action card done**; **"Ask nutritionist to review"** (sends a neutral item to the Nutritionist queue); **"Request nutrition support"** (08a). No editing and no comments in any athlete thread.
- Banner on every coach nutrition screen: "Nutrition follow-through is never used for attendance, selection or punishment."
- The Nutritionist can **hide one athlete from the coach** with a private reason: the coach sees "Not available". With setting Off, all coach nutrition screens disappear and nothing else changes.
- A coach loses the view at once when the athlete changes roster or coach.
- Coach nutrition view appears in the Coach's athlete profile as a "Nutrition" section and as one small dashboard card "Nutrition follow-up" listing athletes marked "Needs a reminder" (names only).

## N5. Admin: settings and counts [Section 4]
- Admin > Nutrition > **Settings:** Coach view (N4); **"Allow late meal entry for" 48 hours** (default); **"Default coverage limit" 50%**. Nothing else; no due dates or working days.
- Admin > Nutrition > **Counts:** number of assigned athletes, consented, starter forms submitted, plans published, requests waiting. **Counts only; any group under 5 shows "Fewer than 5".** No names, no content.

## N6. Notifications (existing notification area)
Neutral text only, no values, no nutrition or medical wording beyond these: "Your plan was updated", "Action card from the nutritionist", "Review date passed", "Report reviewed" is **not** used (reports are later). Never include food, allergy, weight or calorie words.

## N7. Regression
Training, attendance, session RPE and load, Hooper morning check, availability and return plans, the Sports Science Library, rosters and venues, and the existing roles must behave exactly as before.

# Acceptance checks
1. Athlete sees only the published plan; "Do not follow", "Training changed", "Plan being prepared" and "Review pending" appear in the right cases.
2. Meal check takes at most 3 taps; "Ate as planned" is the first button; undo works for 5 seconds.
3. Coverage and plan followed are separate; below the limit shows "Not enough data"; missing logs show "No data".
4. No calories, countdown, streak, rank, gauge, photo or weight appears on any athlete or coach screen.
5. Coach sees only the N4 items (view on by default); Off removes them; a hidden athlete shows "Not available"; the coach cannot see allergies, supplements, check-ups or messages.
6. Coach can mark action cards done and ask for review; cannot edit or comment.
7. Admin sees counts only; groups under 5 show "Fewer than 5".
8. No due dates, timers or overdue states exist anywhere in Nutrition.
9. Notifications contain no nutrition values.
10. 375px: no sideways scroll, 48px targets, bottom nav max 5. All existing flows work as before.

# Questions to list in the app (do not decide)
Whether the coach "Needs a reminder" label may expose anything about the athlete's nutrition status; whether the coach can see weight through the existing anthropometry section (decision N-6 open); parked legal point L-3 (coach view safeguarding, view is on by default); Gujarati/Hindi text fit; late-entry window and coverage limit defaults; guardian view (assumed none).

# Not in this build (Later list in `nutrition_flow.md` §10)
Calorie logging and food database, recipes, supplements and report upload, athlete-Nutritionist chat, announcements, questionnaires, menstrual health fields, Physiotherapist and Psychologist nutrition panels.

## Sources
- `nutrition_flow.md` v0.1 (derived from INT-13, Shrey nutrition context; PM-52). INT-10 prototype prompt conventions (07a). Prototype export `AMS Prototype 01-12-26` inspected only for existing Nutritionist persona, nav and Hooper/RPE types (Read in part). Not reviewed by a nutritionist, doctor or lawyer; reference values in 08b come from INT-13 second-hand.
