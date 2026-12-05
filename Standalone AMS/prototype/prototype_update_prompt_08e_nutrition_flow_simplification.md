# Prototype update prompt 08e: Nutrition flow simplification (for Claude Sonnet in VS Code)

**Target repo:** `Standalone AMS/AMS Prototype 01-12-26/ams-prototype-new` (its own git repo, React + Vite + Tailwind + Zustand).
**Date:** 2026-12-04. **Status:** partly applied in the working tree. Part A is done; Parts B to E are still to do.

---

## Prompt (paste everything below this line)

You are updating the Nutrition flow in the Standalone AMS React prototype at `Standalone AMS/AMS Prototype 01-12-26/ams-prototype-new`. Read the files before you edit them. Do not touch psychology files (`src/components/psychology/*`, `src/store/psychologyActions.ts`, `src/types/psychology.ts`, `src/lib/psychologyRules.ts`, `src/data/psychologySeed.ts`). They are uncommitted work in progress. `App.tsx`, `useAmsStore.ts`, `types/ams.ts` and `AppShell.tsx` also hold psychology changes, so edit only the nutrition parts of those files. Keep the existing design system: `LibraryPrimitives` (PageHeader, DataTable, DetailSheet, LibraryEmptyState, ConfirmDialog, StatusChip), `NutritionPrimitives` (NutritionStatusChip, JourneyTracker, NextStepBar, SafetyCard, PlanCheckList, useNutritionUiState), and the `ui/*` components. Use slate and indigo tones only, touch targets of 44px or more (48px on athlete phone screens), visible labels and lucide icons. No emoji.

### Product decisions (PM, 2026-12-04)
1. **Multi-assign:** Admin assigns one Nutritionist to **several rosters and several athletes in one action**.
2. **No guardian consent:** there is no Guardian user type. Every athlete accepts nutrition consent in the app, whatever their age. Age still drives the under-18 target rules (reference ranges hidden, no weight-loss or calorie targets).
3. **No template approval:** the Nutritionist creates, edits and retires templates. A saved template is **Active** and can be used in plans at once. Admin has no template screen.
4. **Rosters visible to the Nutritionist:** the Nutritionist's Nutrition section shows athletes **grouped by roster**, plus an "Individually assigned" group.
5. **Simpler assignment:** a roster assignment covers the roster's **current members, live**. There are no roster-join prompts (a joiner still sees nothing shared until they accept consent). There is one active Nutritionist per athlete: an individual assignment wins over a roster one, and the earlier roster wins between rosters. Athletes already covered by another Nutritionist are **skipped**, and the dialog names them before saving. Remove the overlap Skip/Replace choice, the consent ticks and the guardian columns.
6. **Separate screens, clear data flow:** neither the Nutritionist nor the Athlete gets one long scrolling page. Each sees one screen per stage, in this order: Assignment → Consent → Starter form → Allergies confirmed → Check-up → Targets → Plan (publish checks) → Meal logs and follow-up.

### Part A: data layer (ALREADY APPLIED, verify only, do not redo)
- `types/ams.ts`: `NutritionConsentRecord` has no `guardianConsent`, `acceptedByUnder18Guardian` or `turned18ReconsentPending`. `NutritionTemplateStatus = 'Active' | 'Retired'`. `NutritionTemplate` has no `approvedBy*` fields.
- `lib/nutritionRules.ts`: `EffectiveConsentStatus = 'Accepted' | 'Pending' | 'Not now' | 'Withdrawn'`. `getAthleteConsentStatus` is simplified (no guardian, no re-consent at 18). `isAssignmentCoveringAthlete` uses live roster membership. `getActiveAssignmentsForAthlete` sorts the covering assignment first (individual, then earliest roster). `canRoleApproveOrRetireTemplate` is removed, so use `canRoleEditTemplates` (Nutritionist only). The guardian open question is removed.
- `store/useAmsStore.ts`:
  - `assignNutritionist({ nutritionistId, rosterIds[], athleteIds[], endDate, fromRequestId? })` returns `{ ok, created, skippedAthleteNames, error }`.
  - New `endNutritionAssignment(assignmentId)`.
  - Removed: `respondRosterNutritionPrompt`, `recordGuardianNutritionConsent`, `approveNutritionTemplate`, `createNewVersionFromApprovedTemplate`.
  - Roster updates no longer create nutrition join prompts. The turning-18 consent reset is removed.
  - `saveNutritionTemplate` creates templates as `Active`, and an edit bumps the version in place. `retireNutritionTemplate` is Nutritionist only. Plan creation uses `Active` templates.
- `data/nutritionSeed.ts`: templates are `Active`, `approvedBy*` is removed, join prompts are `[]`.
- `NutritionTemplatesPage.tsx` and `NutritionPlanBuilder.tsx` have approval removed ("Edit", "Save template", "Save changes"; no Approve button or "Approved by" column).

Run `npx tsc --noEmit` first. The remaining errors should be only in `AdminNutritionPage.tsx`, `AthleteNutritionPage.tsx` and `AthleteNutritionTab.tsx`. Parts B to D fix them.

### Part B: Admin, `components/nutrition/AdminNutritionPage.tsx` (rewrite, about 600 lines max)
- **PageHeader** "Nutrition", subtitle "Assign Nutritionists to rosters and athletes. Admin never sees diet, plan or starter-form content." Primary action: **Assign Nutritionist**.
- **Summary strip** (3 cards, use `maskAdminCount`): Requests waiting; Athletes covered; Athletes who accepted consent.
- **Tabs:** `Assignments` (default) | `Requests (n waiting)` | `Settings`. Remove the Templates tab, the Counts tab, the roster-join prompt banners, the guardian modal, the Questions card, the "Ticks" column and the "Consent status" column.
- **Assignments tab:** one Card per Nutritionist who has an assignment.
  - Card header: name, "Covers {n} athletes", and an outline button **Add rosters or athletes**. It opens the dialog with this Nutritionist preselected.
  - Card body has two short lists:
    - **Rosters:** roster name · "{members} athletes" · end-date chip (`getAssignmentStatus`: Active / Ends soon / Ended) · **End** button. End uses `ConfirmDialog`, then `endNutritionAssignment`.
    - **Individual athletes:** name · roster name · end chip · **End**.
  - A "Show ended" checkbox, off by default.
  - Empty state: "No assignments yet. Assign a Nutritionist to rosters or athletes to start."
- **Assign dialog** (`max-w-2xl`, one scrolling body, sticky footer). Fields, top to bottom:
  1. **Nutritionist** (select).
  2. **Rosters**: a checkbox list of all rosters with "{n} athletes". If the roster already has an active assignment to another Nutritionist, show the muted hint "Already with {name}" (it can still be selected; overlapping athletes are skipped).
  3. **Athletes**: a search input, then a checkbox list (`max-h-64 overflow-auto`) of active athletes with roster name.
     - Athletes inside a selected roster show as checked and disabled with "Included via {roster}".
     - Athletes covered by another Nutritionist show as disabled with "With {name}".
  4. **End date**: a date input (min today, required) plus preset chips **1 month / 3 months / 6 months**.
  - **Live summary** above the footer: "Covers {n} athletes." plus, when relevant, "{k} already have a nutritionist and will be skipped: {names}."
  - **Buttons:** Cancel / **Assign**. Disable Assign until at least one roster or athlete is chosen.
  - **On success:** toast "Nutritionist assigned to {created} roster(s)/athlete(s)." Also toast the skipped names when there are any.
  - **From a request:** preselect that athlete.
- **Requests tab:** DataTable with columns Athlete (+ roster) · Reason · Requested by (name · role) · Waiting since · Actions.
  - Actions: **Assign** opens the dialog with the athlete preselected and passes `fromRequestId`. **Decline** opens a dialog for a short reason (required) and calls `decideNutritionRequest(id, 'Not taken forward', reason)`. Remove "Already covered".
  - Closed requests show their status chip.
  - Keep the request DetailSheet, but slim it down.
- **Settings tab:** Coach view (3 options), Meal logging (late entry hours, default coverage %), and a collapsed metadata-only access log. Keep the existing logic.

### Part C: Nutritionist, separate screens
1. **Navigation** (`components/shell/AppShell.tsx`, `App.tsx`, the `NavSection` union in `useAmsStore.ts`): add `'nutrition-templates'` (label "Templates", icon `BookOpen` or `LayoutTemplate`) to the Nutritionist nav after "Nutrition", with a `NAV_TITLES` entry. Route it in `App.tsx` to `<NutritionTemplatesPage />` (not embedded). Remove the Templates tab from the workspace.
2. **New file `components/nutrition/NutritionistWorkspace.tsx`** exporting `NutritionWorkspacePage`. Update the `App.tsx` import and remove the old export from `AthleteNutritionTab.tsx`. Two screens, switched by `useNutritionUiState('workspace_athlete', '')`:
   - **Screen 1, My athletes (list):**
     - PageHeader "Nutrition", subtitle "Your rosters and athletes, and what each one needs next."
     - A search box, and filter chips: All · Needs my action · Waiting for athlete · Following plan.
     - **One Card per assigned roster.** Header: roster name · "{n} athletes" · "Ends {date}" chip. Then an **Individually assigned** card.
     - Each athlete row (a button row, min 48px): name, age, **stage chip**, next-action text, chevron.
     - **Stage** comes from data in this order:
       - `Waiting for consent` (no access; the row is not clickable and reads "Waiting for the athlete to accept")
       - `Starter form`, or `Waiting for starter form` if the athlete has not submitted
       - `Confirm allergies`
       - `Check-up`
       - `Targets`
       - `Plan` (draft or none)
       - `Following plan` (published)
     - Put the stage helper in `lib/nutritionRules.ts` as `getNutritionistStage(...)`.
     - Group membership comes from `nutritionAssignments` where `nutritionistId === activeUserId`. Use `getActiveAssignmentsForAthlete(...)[0]` to confirm this Nutritionist is the covering one.
     - Empty state: "No rosters or athletes are assigned to you yet. Admin assigns them."
   - **Screen 2, Athlete detail:** PageHeader with `backLabel="My athletes"` and `onBack` (clears the picked id). Title is the athlete name. Subtitle: "{roster} · Age {n} · Assignment ends {date}". The body is `<AthleteNutritionTab athlete={...} />`.
3. **Restructure `AthleteNutritionTab.tsx`** (it is also used in `shared/AthleteProfilePage.tsx`, so keep its export and props):
   - Admin branch: keep the privacy summary and remove the guardian reference lines.
   - Nutritionist guards stay the same.
   - **Replace** the current stack (JourneyTracker + NextStepBar + quick-action button bar + review-prompt card + 5 tabs + sticky right rail) with:
     - **One step navigator**: 5 buttons, **1 Profile · 2 Check-up · 3 Targets · 4 Plan · 5 Follow-up**. Each shows done (check icon), selected (`aria-current="page"`, indigo border) or to-do. Phones get a select. Build a small local `StepNav` component; do not reuse JourneyTracker, because it cannot show "selected".
     - **One NextStepBar** under it, using the same next-step logic that exists now. It jumps to the right step.
     - **Step content, one at a time:**
       - **Profile:** SafetyCard (allergies plus a Confirm allergies button), the Nutrition profile card (existing field rows with AttributionLine), an outline button "Fill or edit starter form for athlete" that swaps in `StarterFormWizard embedded`, then "Training and wellness (read only)" with `NutritionTrendsRow` and `AthleteStatusLine`.
       - **Check-up:** the existing type picker, start, wizard and submitted list.
       - **Targets:** `NutritionTargetsPanel`.
       - **Plan:** `PlanCheckList` at the top (not collapsed), then `NutritionPlanBuilder`.
       - **Follow-up:** review prompts (Open / Dismiss, existing logic), the weight-change review limit, and `NutritionLogsAndCardsPanel`. That panel already has "Create action card", so remove the duplicate button from the workspace header.
     - Keep the access-log `useEffect`.

### Part D: Athlete, `components/nutrition/AthleteNutritionPage.tsx` (rewrite as stage screens)
Work out the stage, then render **only that stage's screen**. Use a small 3-step header for the setup stages only (**Agree → About you → Your plan**). Drop the generic JourneyTracker and the Today/Week/Profile & Consent switcher shown before consent.
- **Not assigned:** the coach-request notice (Agree / Not now) if one is pending. A "Request nutrition support" card shows the open request's "Waiting since…" or the button that opens `NutritionRequestModal`. A "Review pending" note appears when an earlier assignment ended.
- **Consent** (assigned, not accepted, any age): one screen titled "Who can see my nutrition information". It holds the existing Who/What table (Nutritionist name, Coach row when the coach view is not Off), "Psychology notes are never included.", and the buttons **Accept** and **Not now** (Accept is not pre-selected). A Withdrawn state shows "Your earlier records are kept until your centre decides how to handle them." with Accept again. **No guardian text anywhere.**
- **Starter form** (consented, form not submitted): a full-screen `StarterFormWizard` with the intro "Tell your nutritionist about your food. Takes about 5 minutes."
- **Waiting for plan** (form submitted, no published plan): "Your nutritionist is preparing your plan." A read-only summary of the answers, and "Edit my answers" only while `!form.checkupOpened`.
- **Active** (published plan): 48px segmented tabs **Today | Week | About me**.
  - Today and Week render `AthleteNutritionTodayView` (mode `today` / `week`).
  - About me shows a read-only summary of the starter-form answers, plus a privacy card with the Who/What table and a **Withdraw consent** button (ConfirmDialog, existing copy).
- Keep all existing store actions (`acceptNutritionConsent`, `declineNutritionConsent`, `withdrawNutritionConsent`, `respondCoachNutritionNotice`).

### Part E: verify and finish
1. `npx tsc --noEmit` must pass with 0 errors.
2. Run `npm run dev`. Then switch roles in the app and click through:
   - **Admin:** assign 2 rosters + 1 athlete to one Nutritionist in a single dialog, and check that the skipped names appear. End one assignment.
   - **Nutritionist:** the list is grouped by roster. Open Kabir and walk through steps 1 to 5. Templates is in the side nav, and create, edit and retire work with no approval.
   - **Athlete:** as Rohan (16), accept consent directly with no guardian wait, then fill the starter form. Check that each stage is its own screen.
3. `grep -rn "guardian\|Guardian\|Approved\|approve" src/components/nutrition src/lib/nutritionRules.ts src/data/nutritionSeed.ts` should return only unrelated hits.
4. Do **not** commit or push. Report the changed files and anything you could not verify.

### Part F: docs (outer repo `D:\Khelo tech claude context`)
Update `Standalone AMS/FRD_nutrition_flow.md` to **v1.2** with a change row dated 2026-12-04 covering decisions 1 to 6:
- Remove FR-NUT-CON-03 guardian consent and CON-05 re-consent at 18. Every athlete accepts in-app. Keep L1 (DPDP minors) as a parked legal flag and note that "minors consent in-app" needs legal review.
- Rewrite ASN-01/02/05/08 to 12 for multi-assign, live roster coverage, no join prompts, and skip-with-names instead of Skip/Replace. Retire D13 and D14.
- Change TPL-02/03 to "Nutritionist creates, edits and retires; no approval; status Active/Retired". Update §5 permissions (Admin has no template rights) and §13 locked decisions.
- Update §2 roles (Admin no longer records guardian consent) and §6.1 records.
- Add a short §3.4 "Screens per role" listing the Admin tabs, the Nutritionist list → athlete detail (5 steps) and the Athlete stage screens.
- Keep the Sources section, and add "PM-54 (2026-12-04): multi-assign, no guardian, no template approval, roster grouping, separate screens."

---

## Sources
- INT-14: `Standalone AMS/FRD_nutrition_flow.md` v1.1 (Read in full 2026-12-04).
- Prototype code `ams-prototype-new/src` (Read in part 2026-12-04: AdminNutritionPage, AthleteNutritionTab, AthleteNutritionPage, NutritionTemplatesPage, nutritionRules, useAmsStore nutrition actions, nutritionSeed).
- PM-54: the PM's instructions in chat, 2026-12-04 (multi roster/athlete assignment, remove guardian consent, remove template approval, roster visible to the Nutritionist, simpler assignment, separate screens for Nutritionist and Athlete).
