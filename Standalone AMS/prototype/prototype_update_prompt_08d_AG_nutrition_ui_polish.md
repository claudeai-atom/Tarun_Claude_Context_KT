# Nutrition UI/UX polish, for Antigravity on the local repo (2026-12-02)

Replaces `prototype_update_prompt_08d_nutrition_ui_journeys.md` for the **local codebase**, where 08a, 08b and 08c are already implemented. Paste everything below the divider into Antigravity. Behaviour source of truth: `nutrition_flow.md` v0.2 and `FRD_nutrition_flow.md` v1.0.

---

## Role and working method
You are polishing the **UI and UX only** of the Nutrition screens already built in this repo. **Do not change any flow, rule, permission, store action, validation, data field, status, calculation, wording of rules or access logic.** The codebase is the source of truth: where this prompt and the code disagree on how something works today, **keep the code's behaviour** and report the difference in your reply (do not add in-app "Questions" text).

**Step 0 (before editing anything): inspect, then plan.**
1. Read these files and list what each does: `src/components/nutrition/*.tsx` (AdminNutritionPage, AthleteNutritionPage, AthleteNutritionTab, AthleteNutritionTodayView, CoachNutritionView, NutritionCheckupWizard, NutritionLogsAndCardsPanel, NutritionPlanBuilder, NutritionQueuePage, NutritionRequestModal, NutritionTargetsPanel, NutritionTemplatesPage, NutritionTrendsRow, StarterFormWizard), `src/lib/nutritionRules.ts`, `src/data/nutritionSeed.ts`, the nutrition slice of `src/store/useAmsStore.ts`, the nutrition entries in `src/components/shell/AppShell.tsx` and `src/App.tsx`.
2. Read the shared primitives you must reuse: `src/components/library/LibraryPrimitives.tsx` (PageHeader, StatusChip, Stepper, StickyActionBar, ConfirmDialog, DetailSheet, ChartCard, SaveIndicator, ErrorSummary, FilterBar, DataTable, LibraryEmptyState, LibrarySkeleton), `src/components/ui/*`, `src/components/ui/state-wrappers.tsx`.
3. Write a short plan: per file, what changes and what is reused. **Wait for my OK before editing.**
4. After each work package (W1 to W7 below), run the dev server, check it in the browser at 1280px and 375px, and report which acceptance items you could and could not verify. Commit-sized steps: one work package per change set. Do not edit `package.json`, install packages, change the store shape, or refactor files not listed.

## Hard rules
1. **Presentation only:** layout, grouping, order, spacing, type size, hierarchy, icons, empty states, microcopy where quoted here. Every existing control keeps its label, condition and result for the same roles.
2. **Reuse** the existing design system, Tailwind tokens, lucide icons, Radix components, `recharts` (already used in `NutritionTrendsRow.tsx`) and the LibraryPrimitives. No new theme, hue, font, library or emoji icon.
3. **Never** add: streaks, ranks, leaderboards, gauges or rings, percent-complete circles, calorie numbers, calories-left, pass/fail wording, comparisons between athletes, or red/amber/green for food or adherence. (The nutrition code currently uses no emerald/rose/amber; keep it that way. Do not pass `tone="emerald"`, `"rose"` or `"amber"` to StatusChip for meals or adherence.) Never use the word "assessment" on nutrition screens.
4. The Medic, injury and return-to-play flows, and every non-nutrition screen, are untouched. The Medic has no nutrition screens.
5. This app has **no URL router** (`activeNav` lives in the store). **Do not add a router.** Wherever this prompt says "link" or "deep link", persist the selected athlete and tab in the existing store/state so Back, tab switches and dialogs keep the user's place, and say in your reply if that needs a small store field.
6. If a requirement would need a behaviour change, **skip it and list it** in your reply.

## What I found in the code (use to focus the work)
- About **130 uses of 9 to 11px text** across the nutrition components; some secondary text is `text-slate-400`. Body text is mostly `text-xs`.
- The Nutritionist's athlete page (`AthleteNutritionTab.tsx`, ~890 lines) uses five tabs (Overview & Trends, Logs & Cards, Check-up, Targets, Plans) but **no journey indicator and no "next step"**; the athlete wizard, check-up wizard and plan builder are large single screens.
- Five shared primitives are already used by the nutrition files (`StatusChip`, `Stepper`, `ChartCard`, `DetailSheet`, `ConfirmDialog`, `LibraryEmptyState`, `PageHeader`); several components still use raw Card + text-xs layouts.
- Undo for "Ate as planned" exists in `AthleteNutritionTodayView.tsx`. Other reversible actions (marking an action card done, dismissing a prompt, hiding a template) should follow the same pattern.
- The Hooper trend uses `recharts` `LineChart` and already requires at least 4 points.
- `AdminNutritionPage.tsx` (~1290 lines) holds Requests, Assignments, Settings and Counts together.

# Global UI rules (apply in every work package)
- **Type:** body 14px, labels 14px medium, helper text minimum 12px, **no text below 12px** (replace the 9, 10 and 11px uses). Secondary text slate-600 (dark mode slate-300) or stronger; never slate-400 for readable text. Contrast 4.5:1 for text, 3:1 for icons.
- **Status = icon + word,** never colour alone, one vocabulary everywhere through `StatusChip`:
  | State | Icon | Word |
  |---|---|---|
  | Done / confirmed | check in circle | "Confirmed", "Submitted", "Published" |
  | Needs action | filled dot | "Needs action", "Not yet confirmed" |
  | In progress | half circle | "Draft", "Partly" |
  | Blocked | square with line | "Blocked" |
  | No data | dash | "No data" |
  | Waiting | clock | "Waiting since {date}" |
  Chips stay on one line (label does not wrap; full text on tap or focus, not hover only). Use the existing neutral and indigo tones, differing by icon and word.
- **One question per screen:** a one-line question as the page subtitle ("Who needs support, and what is next?"), then **one primary button**. Order: what needs action, key facts, detail. Optional detail goes in named collapsed sections with a summary ("More settings: 3 filled"); a section opens by itself when it has an error.
- **Scroll:** at most one scroll area per screen. Remove inner `max-h` scroll boxes (there are about six in the nutrition files); long lists show the first 8 rows and a "Show all ({n})" text button (display only).
- **Forms:** visible labels, units beside fields, one column, "Required fields are marked *" legend. Errors say what is wrong and how to fix it, identical inline and in the ErrorSummary, and clear the moment the value is valid. A disabled primary button shows its reason beside it. Autosave shows "Saving…" / "Saved 07:42" / "Not saved, Retry" using SaveIndicator.
- **Reversible actions use a 5-second Undo toast, not "Are you sure?"** (marking an action card done, dismissing a review prompt, retiring a template, hiding an athlete from the coach). Irreversible ones (publish plan, end plan, withdraw consent, end assignment) keep ConfirmDialog with a specific title naming the item and buttons that name the result ("Publish plan", "Keep editing").
- **Empty states** have three kinds: nothing yet (why + one next action if the role has one), no match for filters ("Clear filters"), not available (what is missing and who sets it up). Use these exact texts:
  - Nutritionist queue: "No athletes are assigned to you yet. Admin assigns athletes to Nutritionists."
  - Admin requests: "No requests waiting."
  - Athlete, no plan: "Plan being prepared." with "Your nutritionist is building it. You will be told when it is ready."
  - Athlete, no meals logged: "No meals logged yet today." with the button "Ate as planned".
  - Coach, no data: "Not enough data yet."
- **Touch and focus:** 44px minimum targets on desktop, 48px on phone, 8px gaps. Visible focus rings, labels on icon-only buttons, screen-reader announcements for save, errors, counts and undo, reduced motion respected (150 ms fade at most), usable at 200% zoom and 360px width. Dialogs: focus moves in, stays in, Escape closes, focus returns to the opener, sticky footer. Longer Gujarati/Hindi labels must not clip or overflow chips.

# Work packages

## W1. Shared nutrition pieces (build once, reuse)
Create `src/components/nutrition/NutritionPrimitives.tsx` with small presentational components only (no store access, no rules):
- **`JourneyTracker`**: slim horizontal tracker with named steps and a state per step (Done, Current, To do); on phone "Step 3 of 6: Check-up". Each step is clickable and calls a passed-in handler (e.g. switches the existing tab). It shows state only, no percent, never changes data. Built on the existing `Stepper` styling.
- **`NextStepBar`**: shows one line "Next: {action}" and one primary button that calls a passed-in handler; when nothing is needed: "Nothing needed right now." with no button.
- **`MealStateCell`**: one cell with icon + one-word label for **Had it** (check), **Partly** (half circle), **Missed** (cross), **No data** (dash). Neutral hue family only; states differ by icon, fill pattern and word. 48px on phone.
- **`SafetyCard`**, **`PlanCheckList`**: presentational cards (see W3, W5).
- A tiny `useUndoToast()` helper if the repo has no shared undo toast (reuse `showActionToast`/`lib/toast.ts` first; do not add a library).
Derive each step's state from data **already available** to the component (consent, starter form status, check-up, targets, plan status); do not add store fields or rules.

## W2. Admin: Requests, Assignments, Settings, Counts (`AdminNutritionPage.tsx`)
- Keep the existing tabs. Page subtitle per tab (one question). **Requests:** DataTable with athlete, reason, "Waiting since {date}", status chip; one row action "Assign" and an overflow menu for "Not taken forward" and "Already covered"; row detail in a `DetailSheet` that keeps the list and scroll position.
- **Assignments:** two small chips per row, "Assigned" and "Consent", end date, and "Ends soon" with the clock icon within 14 days. The guardian-consent action is the single row action, shown only for under-18 athletes whose consent is pending. Row detail shows a small journey (Request, Assigned, Consent, Active, Ends {date}).
- **Counts:** four plain stat tiles (number large, label below); "Fewer than 5" where applicable; **no charts**.
- **Settings:** group under headings (Coach view; Meal logging) with one-line helper text; unchanged fields.

## W3. Nutritionist: queue and athlete Nutrition tab (`NutritionQueuePage.tsx`, `AthleteNutritionTab.tsx`)
- **Queue:** table, oldest first, columns Athlete, Roster, Age, Starter form, Plan, "Waiting since"; status via the chip table above; "Needs action" as the first filter chip in FilterBar. Same data and filters as today.
- **Athlete tab layout (desktop):** top: `JourneyTracker` (Consent, Starter form, Check-up, Targets, Plan, Following) and `NextStepBar`. Below: **two columns**. Left (wide): the existing tabs and their content. Right (narrow, sticky): three cards only: **Safety first** (allergies with "Confirmed {date}" or "Not yet confirmed", food preference), **Today** (availability chip and permitted activity, read only), **Plan check** (the existing publish checks as Pass / Blocked rows linking to the cause). On narrow screens the right column moves above the tabs as collapsed cards.
- Keep tab names. Add counts only where already derivable (e.g. "Plans (2)"). Persist the selected tab in state so Back and dialogs restore it.
- Each tab opens with its one-line question and one primary button.

## W4. Starter form and Check-up (`StarterFormWizard.tsx`, `NutritionCheckupWizard.tsx`)
- Use the shared `Stepper` with names and "Step 2 of 5: Allergies"; "Save and exit" returns to a row showing "Continue: step 3 of 5"; sticky bottom bar (Back, Save and exit, Continue) that never covers the focused field; ErrorSummary with links on a failed Continue; one column.
- Allergy step: selected allergens appear as removable chips with severity; "None known" is a clear explicit choice; selecting an allergen clears it (same behaviour as now).
- Check-up: group section fields under their existing section names with a one-line purpose each; the review step shows the nutrition problem statement ("What", "Because of", "Shown by") as three labelled rows with an Edit link per group. Output and validation unchanged.

## W5. Targets, Templates, Plan builder (`NutritionTargetsPanel.tsx`, `NutritionTemplatesPage.tsx`, `NutritionPlanBuilder.tsx`)
- **Targets:** a clean table (name, value, unit, source, reason, review date). Required reason marked. For under-18 athletes the existing hidden-reference message and blocked-target message appear as an info callout with icon + word, not as red text. Reference values panel is collapsed by default for adults ("Reference values (adult athletes only)").
- **Templates:** list with status chips (Draft, Approved, Retired), version and author; builder keeps its three layers as tabs; approve and retire follow the Undo/ConfirmDialog rules above.
- **Plan builder layout:** left meal list by day type (tabs: Rest or light, Moderate, Hard, Competition, Travel); centre the meal editor; right the **Plan check** list (`PlanCheckList`, Pass / Blocked with links). Publish sits in `StickyActionBar` and shows its reason when disabled (e.g. "Blocked: allergies not confirmed"). A conflict shows a "Blocked" chip on the meal and a plain sentence ("Contains peanut. {Athlete} has a peanut allergy."). Publishing opens `ConfirmDialog` titled "Publish plan for {name}?" with buttons "Publish plan" and "Keep editing" and a preview of "What changed". Same checks, same rules.

## W6. Trends and Logs (`NutritionTrendsRow.tsx`, `NutritionLogsAndCardsPanel.tsx`)
- Each trend is a `ChartCard` with a plain subtitle and a Chart / Table switch and a one-sentence text summary (use wording the existing Hooper rules already allow; add **no new thresholds**).
  | Card | Presentation | Rule |
  |---|---|---|
  | Morning check (Hooper) | `LineChart`, one series; items in the table | Line only with at least 4 points, otherwise a stat tile "Latest: {value}, {date}" |
  | Training load | existing load chart style | Subtitle "Load, not calories" |
  | Anthropometry | reuse the existing Sports Science Library chart | no new chart type |
  | Goals | list with measure, date and status chip | no chart |
  | Meal check | `MealStateCell` strip | not a score |
- At most 3 lines; series differ by **line style (solid, dashed, dotted) and direct labels**, never hue alone; axis labels and units; keyboard focus shows values; below the existing "Not enough data" limit show that text instead of a line.
- **Meal check strip:** one cell per planned meal in time order with icon + one-word label. Week view = seven day rows (phone: one row per day, scrolling only inside its own container). A footer shows two **separate plain-text lines**: "Logging coverage: {n} of {m} meals logged" and "Plan followed: {a} of {b}" (or "Not enough data"). Never combined, never one bar, never a percentage ring.
- **Logs tab:** the same cell strips for the selected athlete plus a "No data" gap list with dates; **no comparison between athletes**. Action cards: create, mark done with Undo, validity shown in plain text.

## W7. Athlete phone and coach view (`AthleteNutritionPage.tsx`, `AthleteNutritionTodayView.tsx`, `CoachNutritionView.tsx`)
- **Athlete Nutrition (phone first):** `JourneyTracker` in athlete wording (Consent, Starter form, Plan being prepared, Today) with one card "Next: Fill your starter form" until done. Consent screen: plain-words table (Who, What they see); **Accept** is not pre-selected; "Not now" is a text button, not styled as a warning. Under 18: "Waiting for guardian consent recorded by your centre." with no button.
- **Today (single column):** (1) status line "Today: {day type}" and, if sessions changed, "Training changed; check today's plan."; (2) **"Ate as planned" first**; (3) meal cards: time, meal name, items, and **Had it / Partly / Missed** buttons (48px each, at most 3 taps per meal); (4) hydration and before/after training notes in collapsed sections; (5) instructions with "Got it" where required. "Do not follow" meals keep their label and "Your nutritionist is updating this meal." with the response buttons disabled and the reason beside them. Bottom nav at most 5 items (extras under "More").
- **Coach view:** the athlete nutrition card shows "Plan active: Yes/No", the week meal strip (read only), the two measures as plain text, "Needs a reminder" chip when set, action cards with "Mark done" and Undo; hidden athlete: "Not available." Banner always at the top: "Nutrition follow-through is never used for attendance, selection or punishment." Dashboard card "Nutrition follow-up": names marked "Needs a reminder" only, no counts of "bad" athletes, no ordering. Coach still never sees weight, allergy details, targets, check-up, starter form or calories.

# Acceptance checks (verify each in the running app and report)
1. **Parity:** every existing control, label, rule, permission, status and toast still behaves the same for Admin, Nutritionist, Athlete and Coach; compare against the pre-change behaviour. No store action or rules file changed (`git diff` shows none for `nutritionRules.ts`, `useAmsStore.ts` and seeds unless a single UI state field was approved).
2. Each nutrition screen shows its one-line question and one primary button; the Nutritionist athlete page shows the tracker and one "Next step".
3. No state relies on colour alone; same icon and word everywhere; no emerald/rose/amber tones on meal or adherence UI.
4. Meal cells show icon + word; coverage and plan followed are separate plain-text lines; no streaks, gauges, rings, scores or comparisons anywhere.
5. Charts: line only with at least 4 points; at most 3 lines with line styles and direct labels; Chart/Table switch and text summary present; load labelled "Load, not calories".
6. Reversible actions use a 5-second Undo; irreversible ones use a specific ConfirmDialog.
7. Empty states use the quoted texts and the three distinct kinds; skeletons reserve space.
8. No text below 12px in nutrition files; secondary text meets 4.5:1; no inner scroll boxes remain.
9. Tab and selected athlete are kept when opening and closing dialogs and when using Back.
10. 375px: no sideways page scroll; 48px targets; chips never wrap; bottom nav max 5. Calendar, Dashboard, Athletes, Rosters, Medical, Sports Science Library and Programme/Session screens are unchanged.

## Reply format
When done with each work package, reply with: files changed, what you reused, acceptance items verified (and how), items you could not verify, and any requirement you skipped because it would change behaviour.

## Sources
- Local repo `AMS Prototype 01-12-26/ams-prototype-new`: nutrition component, rules, seed and store files listed in Step 0 (sizes and the use of `recharts`, LibraryPrimitives and `activeNav` navigation checked 2026-12-02; Read in part).
- `nutrition_flow.md` v0.2, `FRD_nutrition_flow.md` v1.0, `prototype_update_prompt_08d_nutrition_ui_journeys.md` (AI Studio version), ui-ux-pro-max searches of 2026-12-02 (progress indicators, empty states, colour-only rule, undo, actionable errors, line-chart rules).
- Not tested with users; layout proposals are model recommendations.
