# Prototype update prompt 08f — Nutrition round 2: no consent, open flow, body measure, metric units, squad plans

**Target:** Claude Sonnet in VS Code, opened at
`Standalone AMS/AMS Prototype 01-12-26/ams-prototype-new`
**Builds on:** prompt 08e (applied, uncommitted). Read the current code first; do not assume 08e text is still exact.
**Decision record:** PM/user decisions of 2026-12-04, round 2 (after screen review).

---

## Paste everything below this line into Sonnet

You are updating the Standalone AMS React prototype (React + Vite + Tailwind + Zustand, front-end only, demo data in the store). Work part by part, in order. After each part, run `npm run lint` and `npm run build` and fix errors before moving on.

### Ground rules
- Do **not** touch psychology files or any file unrelated to Nutrition and the Sports Science Library pieces named below.
- Do **not** commit or push.
- Keep existing visual language (cards, `StatusChip`, `NutritionPrimitives`). Every icon button needs an aria-label; every input a visible label; touch targets ≥ 44px.
- If the store is persisted (check for `persist(` and a `version`), bump the version and make the migration reset nutrition slices to seed so old shapes cannot crash the app.
- When a rule below conflicts with code you find, follow the rule and add a one-line comment `// 08f:` at the change.

### Decisions you are implementing
1. **No consent anywhere.** Access for a Nutritionist = an active nutrition assignment only. Athlete-side consent screen, decline and withdraw are removed.
2. **Allergies never block.** Unconfirmed allergies → warning badge only. A known allergen in a plan → the Nutritionist must tick "Reviewed" before that plan publishes (a tick, not a block on the flow).
3. **Check-up and Targets are optional.** No step locks the next.
4. **Metric units everywhere in Nutrition**, including the athlete views and profile. No calories (kcal) anywhere.
5. **Pickers, not typing,** for every time and unit.
6. **Templates sit under the Nutrition nav group.**
7. **Body measure (Option A):** the Nutritionist records a body measure from the check-up; it publishes into the Sports Science Library as an ad-hoc result.
8. **Squad plan:** apply templates to many athletes at once; it creates one plan per athlete. When an athlete already has a plan, the default is **Skip**.

---

### Part A — Remove consent; access = assignment

**Types (`src/types/ams.ts`)**
- Remove `NutritionConsentRecord` and every consent-only type/field. Keep anything else intact.
- Add to the athlete record (or the nutrition settings for an athlete, whichever already holds athlete-level admin flags): `dataConsentOnFile?: { recorded: boolean; recordedByName: string; recordedAt: string }`. Informational only; nothing reads it as a gate.

**Rules (`src/lib/nutritionRules.ts`)**
- Delete `getAthleteConsentStatus` and all callers' consent checks. Replace any `hasActiveConsent` gate with "has an active assignment for this Nutritionist" (reuse `getActiveAssignmentsForAthlete`).
- `getNutritionistStage`: remove the `Waiting for consent` stage and the `waiting-athlete` group for consent. `canOpen` is always `true` for an assigned athlete. Rewrite it as **next best action** (not a lock):
  1. No published plan and no draft → "Create a plan" (group `needs-action`)
  2. Draft plan → "Review and publish the draft plan"
  3. Allergies not confirmed → add a warning flag `allergiesUnconfirmed: true` on the result (does not change the stage)
  4. Published plan → "Check meal logs and follow-up" (`following`)
  Check-up and Targets never appear as a required stage. Keep the return type stable where possible; add `warnings: string[]`.
- `computeNutritionReviewPrompts`: drop any consent-based prompt.

**Store (`src/store/useAmsStore.ts`)**
- Remove `nutritionConsents`, `acceptNutritionConsent`, `declineNutritionConsent`, `withdrawNutritionConsent` and any consent requirement inside actions (coach request, assignment, plan publish, logging).
- Coach request no longer waits for the athlete: it goes straight to the Admin request queue. Create a read-only notice for the athlete: "Coach {name} requested nutrition support for you."
- Ending an assignment still ends access (keep this).
- Add `setDataConsentOnFile(athleteId, recorded: boolean)` — Admin only.
- Seed (`src/data/nutritionSeed.ts`): remove consent records; make sure every seeded assigned athlete is workable.

**Screens**
- `AthleteNutritionPage.tsx`: stages become **Not assigned → Starter form (skippable: "Skip for now") → Waiting for plan → Active (Today | Week | About me)**. Remove consent screen, decline, withdraw. Update the header comment.
- In **About me**, add a read-only "Who sees your nutrition data" card: Nutritionist name, what they see (plan, meal logs, allergies, body measures), what the coach sees (from Admin coach-view setting). No buttons.
- Remove the "Shared only when consent is active" copy and any similar consent copy across Nutrition, Coach and Admin screens (search for `consent` case-insensitively in `src/components` and fix every hit in Nutrition-related files).
- `AdminNutritionPage.tsx`: on the athlete row/detail add a small toggle "Data consent on file (collected offline)" with recorder and date. Label it informational.

---

### Part B — Athlete workspace: tabs instead of the 5-step lock

In `NutritionistWorkspace.tsx` / `AthleteNutritionTab.tsx` (whichever renders the Profile → Check-up → Targets → Plan → Follow-up stepper):
- Replace the numbered stepper with tabs: **Overview · Plan · Follow-up · Assessment**. Assessment holds two sub-sections: Check-up and Targets.
- **Overview:** one "Next" card using `getNutritionistStage().nextAction` with a single primary button, plus warning chips from `warnings` (e.g. amber "Allergies not confirmed" with "Confirm allergies" secondary button), the **nutrition profile** summary (allergies, food preference, starter-form answers, latest body mass with date), and current plan status.
- **Overview shows the nutrition profile only.** Do not render general athlete-profile data here (training load, wellness, attendance, injury/medical, psychology, test results other than body measures, or other profile tabs), and add no "View full profile" link. A Nutritionist who wants the overall profile opens it separately from the global **Athletes** nav. Header identity stays minimal: name, roster, age, assignment end date.
- No tab is disabled. No "finish check-up first" messages anywhere. Remove the "Next: Finish nutrition check-up draft" banner from Targets and Plan.
- Header chips: plan status + "Allergies not confirmed" (amber) when relevant.
- Deep links / review prompt `jumpTarget` values map to the new tabs (`checkup` and `targets` → Assessment).

---

### Part C — "Record body measure" (Sports Science Library ad-hoc result)

**Types**
- `TestResult.origin`: extend to `'Session' | 'Imported' | 'Ad hoc'`.
- Add `adHocSource?: 'Nutrition check-up'`.

**Rule helper (`src/lib/libraryRules.ts`)**
- `canRecordAdHocBodyMeasure(role, test, athleteId, state)` → true when test is a body measure (`getAnthropometryGroup(test) !== null`) and the role is **Admin**, or **Nutritionist with an active nutrition assignment for that athlete**.

**Store action** `recordAdHocBodyMeasure({ athleteId, testId, value, performedDate, performedTime, method?, comment? })` returns `{ ok, error?, resultId? }`:
- Validate: permission (helper above); value is a finite number inside the test's allowed range if the test defines one; `performedDate` not in the future and not more than 30 days back.
- If the value trips the existing unusual-result limit logic, return `{ ok: false, error: 'unusual' }` so the UI can ask "Keep this value?" and call again with `confirmUnusual: true` (set `unusualFlagged`, `unusualDecision: 'Kept'`).
- Create a `TestResult` modelled on `publishImportedResultsBatch`: `origin: 'Ad hoc'`, `adHocSource: 'Nutrition check-up'`, no `sessionId`/`roundId`, `state: 'Published'`, one trial, recorder = publisher = current user, benchmark evaluation the same way, audit entry "Ad-hoc body measure recorded (Nutrition check-up)". Set `hasResults: true` on the test. Use `captureSnapshot` for undo.
- Correct / void: allow the **recorder of an ad-hoc result** and Admin (extend `correctPublishedResult` and `voidPublishedResult` permission checks for `origin === 'Ad hoc'`). Edit window = 7 days from `recordedAt` (check `isResultWithinEditWindow` handles no session; fix if not).

**UI**
- `NutritionCheckupWizard.tsx` Body step (and the read-only viewer): when no rows → empty state "No body measures from Sports Science Library" + primary button **Record body measure**. When rows exist → keep the table and add a secondary "Record new measure" button. If the latest body mass is older than 30 days, show amber "Measured {n} days ago".
- Also show the same button on the workspace **Overview** profile summary when body mass is missing or stale.
- Sheet "Record body measure": Test (select, body-measure tests only), Value (number input with +/− steppers, unit shown from the test, e.g. kg/cm/mm), Date (date picker, default today), Time (time picker), Method (select from the test's methods if defined, else optional), Comment (optional). Footer note: "Saves and publishes to Sports Science Library. Visible to staff and to the athlete." Save → toast "Published to Sports Science Library" → table refreshes.
- Check-up never waits for body data: Body step can be passed with "Not available".
- Sports Science Library `ResultsWorkspacePage.tsx`: origin chip and filter must handle `'Ad hoc'` (label "Ad hoc · Nutrition", tone distinct from Imported). `AthleteExperience.tsx` origin column shows it too.

**g/kg dependency:** in Targets and the plan's target snapshots, g/kg units use the latest published body mass and show "using 76.4 kg (20 Nov)". With no body mass, g/kg units are disabled in the unit select with the hint "No body mass on record — record one or use g/day".

---

### Part D — Metric units and pickers everywhere

Create `src/lib/nutritionUnits.ts`:
- `NUTRITION_FOOD_UNITS = ['g', 'kg', 'ml', 'L', 'piece'] as const`
- `NUTRITION_TARGET_UNITS` map by target name: Carbohydrate / Protein / Fat → `['g/kg/day', 'g/day']`; Fluid → `['L/day', 'ml/kg/h', 'ml']`; Sodium → `['mg/day', 'mg/L']`; Caffeine → `['mg/kg', 'mg']`; Fibre → `['g/day']`; Other → union of all. **No kcal anywhere.**
- `NUTRITION_TARGET_NAMES` = the keys above (Target field becomes a select, "Other" allows a typed name but still a unit select).
- Timing: `type NutritionMealTiming = { mode: 'Relative'; anchor: 'Before training' | 'During training' | 'After training'; minutes: 15|30|45|60|90|120|180 } | { mode: 'Clock'; time: string /* HH:mm, 15-min steps */ }` and `formatMealTiming(t)` → "45 min before training" / "07:30".
- `formatQuantity(qty, unit)` → "150 g", "0.5 L".

Model changes:
- `NutritionMealItem.householdPortion: string` → `quantity: number; unit: NutritionFoodUnit`.
- `NutritionMealSlot.timeOffset: string` → `timing: NutritionMealTiming`.
- Targets `valueOrRange: string; unit: string` → `valueKind: 'Single' | 'Range'; value?: number; min?: number; max?: number; unit: NutritionTargetUnit`. Plan `targetSnapshots` store the formatted string plus the structured value.
- Update seed data with realistic metric values (e.g. rice 150 g, dal 150 ml, milk 250 ml, banana 1 piece, water 500 ml).

Controls (one shared component each in `NutritionPrimitives.tsx`):
- `QuantityInput`: number field with − / + buttons (step 5 for g/ml, 0.1 for kg/L, 1 for piece) + unit select.
- `MealTimingPicker`: segmented "Relative to training | Clock time"; relative = anchor select + minutes select; clock = time select in 15-min steps.
- `TargetValueInput`: segmented Single | Range, numeric inputs with steppers, inline error "Min must be less than max".
Replace every free-text time/unit field: Templates editor, Plan builder, Targets panel, Check-up diet recall time (`placeholder="Time (08:00)"` → time picker), Admin numeric settings keep `type=number` but add steppers.

Athlete side and profile: Today, Week, plan detail, starter form and About me all show metric values via `formatQuantity` / `formatMealTiming`. Audit `StarterFormWizard.tsx` and `NutritionProfileReadOnly.tsx`: any amount/frequency typed as text (e.g. water intake, body weight) becomes a metric picker (L/day, kg). Remove the copy "Food groups and household portions only — no nutrient values" and any "household portion" wording.

---

### Part E — Navigation

For the Nutritionist role in `AppShell.tsx` (and wherever nav items are defined): one collapsible group **Nutrition** with children **Athletes** (the workspace list grouped by roster), **Requests** (the former Nutrition queue), **Templates**. Remove the separate top-level "Nutrition queue" and "Templates" items. Breadcrumbs: Khelo Tech › Nutrition › {child}. Admin nav unchanged unless it duplicates these. The global **Athletes** nav item stays as is; it is the only route to an athlete's overall profile.

Keep the existing queue → workspace routing (`openAthleteInNutritionWorkspace` in `NutritionPrimitives.tsx`, back-button logic in `NutritionistWorkspace.tsx`): selecting an athlete in Requests opens the athlete inside **Nutrition › Athletes**, never the athlete profile. Rename the back label "Nutrition queue" → "Requests" and point it at the renamed nav item. Since coach requests now go to Admin (Part A), Requests shows the Nutritionist's review prompts and follow-ups due (`computeNutritionReviewPrompts`); if it ends up empty for this role, say so in the report rather than inventing content.

**Athlete profile → Nutrition tab (Nutritionist)** stays view-only (`NutritionProfileReadOnly.tsx`). Update it for 08f: remove the "Consent pending" state (access = assignment only), replace the Profile/Check-up/Targets/Plan done-list with plan status + warning chips (steps are optional now), and keep "Open in Nutrition" as the only action.

---

### Part F — Squad plan (apply templates to many athletes)

**Types**
- `NutritionPlan` add: `batchId?: string; sourceTemplateVersion?: number; customised?: boolean; allergenReviewedBy?: string; allergenReviewedAt?: string`.
- `NutritionSquadBatch { id; createdById; createdByName; createdAt; rosterIds: string[]; athleteIds: string[]; templateByDayType: Partial<Record<NutritionDayType, string>>; goal; startDate; reviewDate; onExisting: 'Skip' | 'Replace'; outcomes: Array<{ athleteId; outcome: 'Published' | 'Draft' | 'Skipped' | 'Excluded'; reason: string; planId?: string }> }`.
- Store keeps `nutritionSquadBatches` and `lastSquadBatchIdByRoster: Record<string, string>`.

**Rules (pure function in `nutritionRules.ts`)** `previewSquadPlan(input, state)` returns one row per athlete with status **Ready / Needs fix / Excluded** and reason. Conflict rules:
| # | Case | Result |
|---|---|---|
| C2 | Athlete has no active assignment to this Nutritionist (incl. covered by another) | Excluded, named |
| C3 | Template item's `allergenTags` intersect athlete allergies | Needs fix: "Contains {allergen} in {slot}". Plan is created as Draft; publishing needs the "Reviewed" tick |
| C4 | No template variant matches athlete preference | Needs fix: "No {preference} version" → Draft |
| C5 | Athlete has a Published or Draft plan | **Skip (default)** with reason "Has a plan (v{n})"; if `onExisting = 'Replace'` → new version of the existing plan with `whatChanged = 'Squad plan {template names}'` |
| C6 | Existing plan `customised === true` | Always Skipped unless the athlete is individually ticked in the preview |
| C7 | Athlete in two selected rosters | Deduplicate to one row |
| C8 | Existing under-18 / plan publish validations fail | Needs fix with that validation's message |
| — | Allergies not confirmed | Ready, with amber note "Allergies not confirmed" (never blocks) |
Preference matching: use the template's own preference if it matches, else the matching `preferenceVariants` entry.

**Store actions**
- `applySquadPlan(input & { publish: boolean; includeCustomisedIds?: string[] })`: runs `previewSquadPlan`, creates per-athlete plans (Ready → Published if `publish`, else Draft; Needs fix → Draft), records the batch and outcomes, returns counts.
- Any edit to a plan's content after creation sets `customised: true`.
- `publishPlan`: if a C3 allergen clash exists and `allergenReviewedBy` is empty, return error "Tick Reviewed for {allergen}" (UI shows the tick inline).
- `updatePlansFromTemplate(seriesId)` (C9): for plans whose source template series has a newer Active version, not customised, create a new plan version; return updated/skipped counts.
- `bulkEndPlans(planIds, reason)` and `bulkNewVersion(batchId)` (C13) with the same skip rules.
- Retired template (C10): running plans unchanged; retired templates hidden from the squad picker.
- Assignment end (C12): existing behaviour ends that athlete's plan only.

**UI**
- Entry points: roster header in **Nutrition › Athletes** ("Apply squad plan") and template row action in **Templates** ("Apply to athletes").
- Right-side sheet, 4 steps: (1) Athletes — roster chips + athlete checklist, select-all per roster; (2) Templates by day type — one select per day type (Hard, Moderate, Rest or light, Competition, Travel; at least one required), goal, start date, review date (date pickers); (3) Preview — table with status chip, reason, per-row "Fix" link (opens that athlete's draft after creation), "If athlete already has a plan: Skip (default) / Replace" radio, and per-row tick for customised plans; (4) Confirm — "Publish ready ones" (primary) or "Save all as drafts". Result toast + summary card: "Published 14 · Drafts to fix 3 · Skipped 4 · Excluded 2" with names on expand.
- **Later joiners (C11):** in Athletes list, an assigned athlete in a roster that has `lastSquadBatchIdByRoster` and who has no plan shows "Needs plan" with **Apply squad plan** (pre-fills the sheet from that batch, only that athlete).
- **Template updated (C9):** on Templates, after saving a new version of a template used by plans, show banner "{n} plans use the previous version — Update plans" → confirm dialog lists customised plans that will be skipped.
- Plan detail shows "From squad plan · {date}" and a "Customised" chip when true.

---

### Part G — Verify (do all, report results)
1. `npm run lint` and `npm run build` pass.
2. Grep `src/` for `consent` (case-insensitive) in Nutrition-related files → no gate logic left; only the Admin "Data consent on file" field and the About-me card copy.
3. Grep for `householdPortion`, `timeOffset`, `valueOrRange`, `kcal` → none left in Nutrition.
4. Walk these flows with the role switcher and describe what you saw:
   - Nutritionist opens an assigned athlete with no starter form → workspace opens; Plan tab works; amber "Allergies not confirmed".
   - Check-up Body step with no body data → Record body measure → value appears in the table, in Sports Science Library All results as "Ad hoc · Nutrition", and in the athlete's own results.
   - Targets: g/kg disabled without body mass; enabled after recording one.
   - Squad plan on a roster where one athlete has a plan, one has an allergen clash, one is covered by nobody → Skipped / Draft / Excluded respectively; others Published.
   - Athlete login: no consent screen; starter form skippable; Today shows metric amounts and "45 min before training"-style timings.
   - Template new version → banner → update plans skips customised.
   - Workspace Overview shows only nutrition profile data (no load, wellness, injury or other profile sections); Requests → athlete opens in Nutrition › Athletes and Back returns to Requests; the athlete profile's Nutrition tab is view-only with no consent state.
5. Add seed so the flows above are clickable: at least one roster with ≥ 5 assigned athletes, one with an existing plan, one with a known allergy clashing with a seeded template, one with no body measures, and a second Nutritionist covering one roster member.

---

### Part H — Docs (Markdown only)

**`Standalone AMS/FRD_nutrition_flow.md` → v1.3**
- Change-log row 1.3 (2026-12-04): no consent; allergies non-blocking with "Reviewed" tick for clashes; check-up/targets optional (tabs); metric units and pickers; Templates under Nutrition nav; ad-hoc body measure; squad plan with C2–C13.
- Remove or mark superseded every consent requirement, screen and use case: UC-A2 (now notice only), UC-A3 (removed), UC-A9 (removed), UC-S2 (assignment end only). Replace open item L1 with: "Legal: DPDP Act 2023 requires verifiable guardian consent for minors' data; consent is collected offline by the centre; app records 'Data consent on file' (informational)."
- New use cases: UC-N13 Record body measure; UC-N14 Apply squad plan; UC-N15 Update plans from template; UC-AD7 Record offline data consent.
- Add the conflict table (C2–C13) and the unit/timing lists.
- Update the §3.5 worked example (no consent step; Nandini applies a squad plan to the Badminton roster).
- Sources section: add lines labelled **PM** (round-2 decisions 2026-12-04: no consent, allergies non-blocking, metric everywhere, Skip default, Option A), **Read** (`FRD_sports_science_library_complete.md` §2.2–2.3: Nutritionist may record body measures when assigned; no measurement request type exists), **Model** (C2–C13 rules, unit lists, timing model — proposed, not validated).

**`Standalone AMS/Sports Science Library/FRD_sports_science_library_complete.md`**
- §2.3 Action permissions: add row "Record an ad-hoc body measure (outside a round) — Admin; Nutritionist for athletes in their active nutrition assignment". Note it extends `[REC-01]`.
- Results section: add result origin **Ad hoc** (source: Nutrition check-up), published on save, recorder may correct within 7 days or void; appears in All results, trends, profile and athlete own results like any published body measure.
- Add a GAP row: "Medic ad-hoc body measure — not yet decided."
- Sources: **PM** (2026-12-04 Option A) and **Model** (validation rules: 30-day back-date limit, 7-day correction window).

### Report back
List files changed, store actions added/removed, seed changes, verification results (Part G), and anything you could not do and why.
