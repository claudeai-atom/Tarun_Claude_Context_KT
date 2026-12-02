# Prototype update 08d: Nutrition UI, journeys and charts (2026-12-02), for AI Studio

Apply after 08a, 08b and 08c. Paste fourth. Everything below the divider. This is a **layout, journey and visualization layer** over the nutrition screens already built. It adds no new features, fields, roles, statuses or rules. Source of truth for behaviour: `nutrition_flow.md` v0.2. Design guidance drawn from the ui-ux-pro-max UX and chart searches (progress indicators, empty states, no colour-only status, undo for reversible actions, actionable errors, line-chart rules).

---

Update the existing AMS prototype: **polish the Nutrition screens built in 08a to 08c** so the journey is obvious, each screen answers one question, and data is shown calmly. Desktop first for staff; athlete screens phone first (375px).

## Rules for this change (follow strictly)
1. Do not add features, fields, roles, statuses, calculations, settings or messages. Change only layout, order, wording where quoted, journey cues and chart presentation.
2. If something is missing or conflicting, do not guess. List it under "Questions" and show "Not specified".
3. Use quoted text exactly.
4. **Reuse the existing design system:** colours, type, spacing, icons, 07a shared components (PageHeader, FilterBar, DataTable, Stepper, StickyActionBar, SaveIndicator, ErrorSummary, StatusChip, ConfirmDialog, DetailSheet, EmptyState, ChartCard). No new theme, no emoji icons, no decorative animation, no new colour hues.
5. Do not change the Medic, injury or return-to-play flows. The Medic has no nutrition screens.
6. **Never** show streaks, ranks, leaderboards, gauges, speedometers, confetti, percent-complete rings, calorie numbers, calories-left, or pass/fail wording. **No red, amber or green for food, meals or adherence.** Never use the word "assessment" on nutrition screens.
7. Front end only; label sample data "Demo data".

# How it must work (applies to every nutrition screen)

## U1. One question per screen
Each screen opens with a one-line question it answers, as the page subtitle, then **one primary button**. Order: what needs action → key facts → detail. Optional detail sits in named collapsed sections with a summary ("More settings: 3 filled"); a section opens by itself when it has an error.

## U2. Status is icon + word, never colour alone
One vocabulary, same everywhere, using StatusChip. Use the existing neutral and accent tokens only; differentiate by **icon shape, fill pattern and word**:
| State | Icon shape | Word |
|---|---|---|
| Done / confirmed | check in circle | "Confirmed", "Submitted", "Published" |
| Needs action | filled dot | "Needs action", "Not yet confirmed" |
| In progress | half circle | "Draft", "Partly" |
| Blocked | square with line | "Blocked" |
| No data | dash | "No data" |
| Waiting | clock | "Waiting since {date}" |
Contrast 4.5:1 for text, 3:1 for icons. Chips stay on one line (label never wraps; full text available on tap/focus, not hover only).

## U3. Journey tracker (the main orientation device)
A slim horizontal tracker with named steps, current step and state (Done, Current, To do). On phone: "Step 3 of 6: Check-up". Every step is a link to its screen. Shown at the top of:
- **Athlete > Nutrition:** Consent → Starter form → Plan being prepared → Today. (4 steps, athlete-facing wording only.)
- **Nutritionist > athlete Nutrition tab:** Consent → Starter form → Check-up → Targets → Plan → Following. A **"Next step"** bar under the tracker names the single next action ("Next: confirm allergies") and holds the primary button. When nothing needs doing: "Nothing needed right now." with no button.
- **Admin > Nutrition > Assignments row detail:** Request → Assigned → Consent → Active → Ends {date}.
The tracker shows state only; it never changes data by itself, has no percent, and does not appear on coach screens.

## U4. Forms and long tasks
Stepper with names and "Step 2 of 5: Allergies". Visible labels (never placeholder only), units beside fields, one column. Autosave with SaveIndicator "Saving…" / "Saved 07:42" / "Not saved, Retry"; "Save and exit" returns to a row showing "Continue: step 3 of 5". Sticky bottom bar (Back, Save and exit, Continue) must not cover the focused field. Validate after leaving a field; on failed Continue show ErrorSummary with links and move focus to it. **Errors say what is wrong and how to fix it** ("Choose at least one allergen or select None known"), identical inline and in the summary; the error clears the moment the value is valid. A disabled primary button always shows why, next to it.

## U5. Reversible actions use Undo, not "Are you sure?"
"Ate as planned", marking an action card done, dismissing a review prompt, and hiding a template: apply at once and show a 5-second toast with "Undo". Use ConfirmDialog only for things that cannot be undone (publishing a plan, ending a plan, withdrawing consent, ending an assignment), with a specific title naming the item and buttons that say the result ("Publish plan", "Keep editing").

## U6. Empty states and loading
Every list has three distinct states: **nothing yet** (why, and one next action if the role has one), **no match for filters** ("Clear filters"), and **not available** (what is missing and who can set it up). Skeletons match the content shape; reserve chart space to avoid layout jumps. Exact empty texts:
- Nutritionist queue: "No athletes are assigned to you yet. Admin assigns athletes to Nutritionists."
- Admin requests: "No requests waiting."
- Athlete, no plan: "Plan being prepared." with line "Your nutritionist is building it. You will be told when it is ready."
- Athlete, no meals logged: "No meals logged yet today." with button "Ate as planned".
- Coach, no data: "Not enough data yet."

## U7. Navigation
Active item is visibly marked. Breadcrumbs on deep staff screens ("Athletes › {name} › Nutrition › Plan"); Back returns to the same filters and scroll position. **Deep links:** the URL reflects the screen, the athlete and the open tab (Nutrition, Plan, Logs) so a reload or shared link returns to the same place. Athlete bottom nav shows at most 5 items; extra items go under "More".

## U8. Phone and accessibility
Tap targets at least 48px with 8px gaps. No horizontal page scroll at 360px; wide tables become cards with 3 to 4 key facts and "View details"; wide grids scroll inside their own container. Visible focus rings, full keyboard use, labels on icon-only buttons, screen-reader announcements for save state, errors, counts and undo. Respect reduced motion (no motion beyond a 150 ms fade). Usable at 200% zoom. Longer Gujarati/Hindi labels must not clip or overflow chips.

# What it does: screens and visualization

## V1. Admin
- **Requests:** DataTable (athlete, reason, "Waiting since", status) with one row action "Assign" and an overflow menu (Not taken forward, Already covered). Row opens a DetailSheet that keeps the list and scroll position.
- **Assignments:** a table with two small status chips per row, "Assigned" and "Consent", and the end date. Rows that end within 14 days show the text "Ends soon" with the clock icon. "Record guardian consent" is the single row action only for under-18 athletes whose consent is pending.
- **Counts:** four plain stat tiles (assigned, consented, plans published, requests waiting) with the number large and a label; a tile under 5 shows "Fewer than 5". **No charts and no trends** here.

## V2. Nutritionist queue and athlete Nutrition tab
- **Queue:** a table, oldest first, with columns Athlete, Roster, Age, Starter form, Plan, "Waiting since". Status uses U2 chips. A single "Needs action" filter chip sits first in FilterBar.
- **Athlete Nutrition tab layout (desktop):** top: journey tracker and "Next step" bar (U3). Below, two columns. **Left (wide):** the working area for the current step (starter form review, check-up, targets, plan, or logs as tabs). **Right (narrow, sticky):** "Safety first" card showing allergies with "Confirmed {date}" or "Not yet confirmed" and food preference; "Today" card with availability chip and permitted activity; and a **"Plan check"** list (the publish checks as Pass / Blocked rows with links).
- Keep the right column to these three cards. Everything else is a tab on the left.

## V3. Nutrition trends (charts)
Each trend is its own **ChartCard** with a plain subtitle and a Chart / Table switch; **no combined score, no gauges, no rings**.
| Card | Chart | Rule |
|---|---|---|
| Morning check (Hooper) | Line over time, one series (index) with the four items available as a table | Line only with at least 4 points; otherwise a stat tile "Latest: {value}, {date}" |
| Training load | Bar per week or line (reuse the existing load chart style) | Subtitle "Load, not calories" |
| Anthropometry | Reuse the existing Sports Science Library chart as is | No new chart type |
| Goals | A list with "Measure", "Date", status chip | No chart |
| Meal check (week) | **Cell strip** (V4) | Not a chart of scores |
Charts: at most 3 lines; series told apart by **line style (solid, dashed, dotted) and direct labels**, never hue alone; axis labels and units; a one-sentence text summary under each ("Morning check index is slightly above the athlete's usual range this week." wording from existing Hooper rules only; no new thresholds); keyboard focus reveals the value; Chart/Table switch always available. Below the existing "Not enough data" limit show that text instead of a line.

## V4. Meal check visualization (athlete and Nutritionist)
- **Day row:** one cell per planned meal, in time order, each cell holds an **icon and a one-word label**: Had it (check), Partly (half circle), Missed (cross), No data (dash). One neutral hue family; states differ by icon, fill pattern and word, **not** red/amber/green. Cells are 48px on phone; label under the icon.
- **Week view:** seven day rows of cells (phone: one row per day, scrollable inside its own container). No per-day score and no streak. A footer shows two **separate plain-text measures**: "Logging coverage: 18 of 21 meals logged" and "Plan followed: 15 of 18". If below the coverage limit, "Plan followed: Not enough data". The two are never combined and never drawn as one bar.
- **Nutritionist Logs tab:** the same cell strips for the selected athlete, plus a "No data" gap list with dates. **No comparison between athletes** and no athlete ranking anywhere.

## V5. Athlete phone: Today
Single column. Order: (1) status line "Today: Hard day" and, if sessions changed, the banner "Training changed; check today's plan."; (2) primary button **"Ate as planned"** first; (3) meal list: each meal card shows time, meal name, items, and its three response buttons Had it / Partly / Missed (48px each; at most 3 taps per meal); (4) hydration and before/after training notes in collapsed sections; (5) instructions with "Got it" where needed. Meals marked "Do not follow" show the label and "Your nutritionist is updating this meal." with the response buttons disabled and the reason shown next to them. Bottom bar: Today, Week, Starter form (until done), Nutrition settings, More. A completed starter form removes its item.

## V6. Athlete journey cues
- Before consent: a plain-words screen "Who can see my nutrition information" with a two-column table (Who, What they see). **Accept** is not pre-selected; "Not now" is a text button, not styled as a warning.
- After consent, before the plan: tracker (U3) and one card "Next: Fill your starter form" with a step count. After submit: "Starter form submitted. Your nutritionist will be in touch."
- Under 18: "Waiting for guardian consent recorded by your centre." with no action button.

## V7. Coach limited view
- **Athlete nutrition card** (inside the existing coach athlete profile and the roster view): "Plan active: Yes/No", the meal cell strip for the week (V4, read only), the two measures as plain text, "Needs a reminder" chip if set, action cards with "Mark done" (Undo toast). When the Nutritionist hid the athlete: "Not available."
- **Banner** (always at the top): "Nutrition follow-through is never used for attendance, selection or punishment."
- **Dashboard card** "Nutrition follow-up": names of athletes marked "Needs a reminder" only. No counts of "bad" athletes, no ordering by performance, no comparison.
- Coach never sees weight, allergy details, targets, check-up, starter form, labs or calories.

## V8. Plan builder
- Layout: left **meal list by day type** (tabs: Rest or light, Moderate, Hard, Competition, Travel); centre the meal editor; right the **"Check before publishing"** panel (U2 chips, links to causes). The Publish button sits in the StickyActionBar and shows its reason when disabled ("Blocked: allergies not confirmed").
- Allergen and preference tags on meal items appear as chips with icon and word. A conflict shows a "Blocked" chip on that meal and a line "Contains peanut. {Athlete} has a peanut allergy."
- Publishing opens a ConfirmDialog titled "Publish plan for {name}?" with buttons "Publish plan" and "Keep editing". The athlete's "What changed" list is shown as a preview before confirming.

# Acceptance checks
1. Every nutrition screen shows one primary button and its one-line question; the Nutritionist tab shows the tracker and one "Next step".
2. No state is shown by colour alone; the same icon and word are used everywhere; no red, amber or green for food or adherence.
3. Meal check cells show icon and word; coverage and plan followed are separate plain-text lines; no streaks, no gauges, no rings, no score, no comparison between athletes.
4. Trend charts: line only with at least 4 points; at most 3 lines with line styles and direct labels; Chart/Table switch and text summary present; load is labelled "Load, not calories".
5. Reversible actions use a 5-second Undo; irreversible ones use a specific ConfirmDialog.
6. Each list has the three empty states with the quoted texts; skeletons reserve space.
7. URLs reflect screen, athlete and tab; Back restores filters and scroll.
8. 375px: no sideways page scroll, 48px targets, bottom nav max 5, chips never wrap.
9. Errors are actionable and clear as soon as the value is valid.
10. Medic and injury flows, training, attendance, Hooper, RPE, anthropometry and the Sports Science Library behave exactly as before.

# Questions to list in the app (do not decide)
Whether an extra icon set is needed for meal states (use existing icons if they cover check, half circle, cross, dash); chart library already used by the prototype (reuse it); Gujarati and Hindi label fit.

## Sources
- `nutrition_flow.md` v0.2 (INT-13, PM-52, PM-53). UI/UX guidance from ui-ux-pro-max searches run 2026-12-02: progress indicators, empty states, "Color Only" accessibility rule, undo for reversible actions, actionable errors, trend-over-time line chart rules (database matches, Read). Existing patterns from 07a and the prototype export (Read in part). Not tested with users; no nutrition, medical or legal review.
