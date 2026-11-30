# Prototype update 07, stage 1 of 3: Set up the library (2026-11-30), for AI Studio

Apply after updates 01-06. Paste first. Everything below the divider.

---

Update the existing AMS prototype: **Sports Science Library, stage 1 of 3: Set up the library.** This module is information-heavy with long tasks, so ease of use matters as much as features. Desktop first; result entry and athlete screens must work well on a phone.

## Rules for this change (follow strictly)
1. Build only what this message asks for. Do not add features, fields, roles, screens, statuses, calculations or messages that are not written here.
2. If something is missing, unclear or conflicting, do not guess. List it under "Questions" and show "Not specified" in that spot.
3. Use text shown in quotes exactly as written.
4. Do not change, rename, remove or restyle existing features unless listed. Reuse existing components, data and access helpers.
5. Do not invent benchmark values, test methods or safety instructions. Use only the sample data requested and label it "Demo data".
6. Front end only: no real back end and no outside services. Local state, made-up data. Permission masking is visual, not security.
7. Do not replace requested behaviour with a placeholder or a button that does nothing. Do not add pages or links that belong to a later stage.
8. "What it does" wins over "How it must work" if they conflict.

# How it must work

## A1. Shared components (build once, reuse everywhere)
`PageHeader` (breadcrumb, title, status chip, one primary action, overflow menu) · `FilterBar` (search, 2-3 main filters, "More filters" in a Sheet, removable chips, Clear all, result count) · `DataTable` · `Stepper` · `StickyActionBar` · `SaveIndicator` · `ErrorSummary` · `StatusChip` · `ConfirmDialog` · `DetailSheet` · `EmptyState` · `ChartCard` (title, plain subtitle, legend, Chart/Table switch).

## A2. Show less first
- Each screen answers one question and has **one primary button**. Order: what needs action, then key facts, then detail.
- Show essentials; put optional settings in clearly named collapsed sections with a summary of what's inside ("More settings: 3 filled"). Open a section automatically when it has an error or required gap.
- Row detail opens in a **Sheet** that keeps the list, filters and scroll position. Use full pages for long tasks; Dialogs only for short confirmations. Never stack dialogs.
- Short help text under fields that need it; a "What's this?" popover (click, not hover-only) for typical error, unusual-result limit, comparable, main vs reference benchmark, baseline, testing round.
- Max text width about 70 characters for instructions.

## A3. Long tasks (test, battery, benchmark, round, import, upload)
- Stepper with names, current step and state (done, needs attention, to do). On a phone: "Step 2 of 5: Measures". Users can go back freely and jump to any completed step.
- **Autosave drafts** with SaveIndicator: Saving… / Saved 07:42 / Not saved, Retry. Also "Save and exit". Never autosave over a validated test: edits there need the validation-removal confirmation first.
- Leaving returns to a draft row showing "Continue: step 3 of 5"; reopen at that step.
- Sticky bottom bar: Back, Save and exit, Continue. It must not cover fields or the focused control.
- A live **summary panel** (desktop right side; collapsible on phone) shows choices so far and what's still missing; each missing item links to its field.
- The final step is a readable review with an Edit link per group, stating what happens next.
- Offer smart starting values from the test type; label them "Default" and never overwrite what the user typed. "Copy existing" is offered beside "Create".

## A4. Forms and errors
- Visible labels (never placeholder only), unit shown inside or beside the box, required marked, one column except tightly related pairs (min-max, from-to, min:sec).
- Validate after the user leaves a field that has input; check required fields on Continue/Submit. Keep all typed values after any failure.
- Inline error under the field saying how to fix it; on a failed Continue also show ErrorSummary at the top with links, and move focus to it.
- A disabled primary action always shows why, next to it.
- Show loading, then success or error, for every save, upload and publish; block double clicks.

## A5. Tables and lists
- Sticky header and sticky first column (athlete/test); numbers right-aligned with aligned decimals and units in headers.
- Sort, search, paging (25 rows), column choice only where useful; filters and tab are kept when the user goes back and are reflected in the route.
- Phone: cards with the 3-4 key facts and "View details"; no page-level horizontal scroll. Wide grids scroll inside their own container.
- Status = icon + word + colour, using one vocabulary everywhere. Never colour alone.

## A9. Finding work and not getting lost
- Library Overview starts with a **"Needs your action"** list sorted by deadline (record, publish, requests, validate, approve), each opening the exact filtered screen, then "Continue your drafts", then open rounds. Admin set-up checklist shows progress (n of 7), why each matters, and can collapse.
- Breadcrumbs on deep screens; Back returns to the same place. From a session, profile or round into the library, keep a "Back to …" link.
- Empty states say why it's empty and give one next action if the role has one. Distinguish "nothing yet", "no match for filters" (offer Clear filters) and "not available" (say what's missing and who can set it up).
- Skeletons shaped like the content; reserve chart space to avoid layout jumps.

## A12. Accessibility and wording
Contrast at least 4.5:1 for text; visible focus rings; full keyboard use; labels on icon buttons; screen-reader announcements for save state, errors and counts; respect reduced motion; usable at 200% zoom and 360px width. Use the same word for the same thing everywhere; buttons are verbs naming the result. Keep the existing visual style and icons; no new theme, no emoji icons, no decorative animation.

# What it does

## Navigation, roles, athlete details
- Staff sidebar parent **Sports Science Library**. This stage adds: Overview, Tests, Test Batteries, Benchmarks, Settings (Admin). Later stages add Testing Rounds, Results and Rankings.
- Add personas **Performance Analyst**, **Biomechanist**, **Nutritionist** if missing.
- Create tests, batteries and draft benchmarks: Admin, Coach, S&C, Analyst, Biomechanist. Approve benchmarks and change Settings: Admin. Rounds: Admin, Coach, S&C, Analyst. Record: Admin and session supervisors who are Coach, S&C, Analyst, Biomechanist or Physio (body measures also Nutritionist, Medic). Publish: a recorder of that session, round lead or Admin. Import: Admin. Export CSV: Admin, Coach, S&C, Analyst. Others view. (Set these rights now; later stages use them.)
- Athlete record: add **main sport**; per sport: position, weight class, level. **Only Admin and the athlete see full date of birth; show others age only, everywhere.** Demo athletes are Male or Female.
- Athletes never see staff names or correction reasons for results or benchmarks.

## Tests
- Tabs: Built-in, Templates, Organisation, My drafts. Filters: type, domain, quality, sport, state.
- 15 built-in tests (read-only; Admin on/off and may tag sports): height, body mass, BMI, plate tapping, flamingo balance (falls), 30 s partial curl-up, push-up full, push-up knees down, sit and reach, V sit and reach, 50 m dash, 600 m run, 2 km run, boat pose, tree pose (each side). Instructions show **"Content not yet written"**.
- Templates labelled **"Template, not validated"** (cannot be used directly): countermovement jump, standing broad jump, hand grip, squat/bench maximum, 5-10-5 shuttle, 10/20/30 m sprint, sitting height, arm span, skinfolds (8 sites + sum), girths (7 + waist-to-hip ratio), bone breadths, body composition (body fat %, body mass, **method required**; fat and fat-free mass calculated).
- **Create test starts with a type:** Time (s, lower, best), Distance or height (cm, higher, best), Count (higher, last), Load (kg, higher, best), Score (higher, best), Rating (1-5, higher, last), Body measure (no direction, last). Short form: name, quality, domain (auto for body measure), optional multi-select sports (search only), unit, direction, valid range, attempts, counting rule, instructions. "More settings": protocol, safety, equipment, conditions, age limits, extra measures, main measure, sides, calculations. Preview with a sample entry row.
- Rating: scale 3-10 whole levels; 1-20 criteria; descriptions required for lowest, middle, highest; result = criterion scores + average (1 decimal).
- Validation: names 2-100 and unique; min < max; attempts 1-20; decimals 0-3; reasons min 5 characters; errors beside fields, typed values kept.
- Template or custom test: Draft > add **Collaborators** (edit only) > choose **Validator** (any staff) > Validate > Mark Ready. Self-validation shows **"Validated by creator"**. Editing key fields of a validated unused test warns and returns it to Draft. After first result, key fields lock; New version asks if comparable.

## Batteries and benchmarks
- Battery: name, optional multi-sports, ordered Ready tests (each once), stations, variant by gender+age (block overlaps) or either-of, optional overall ranking (2+ tests, weights; no ratings/body measures; tests need unusual limits). Built-ins: Fit India 5-8 and 9-18 only.
- Benchmarks for every type: source required first. Forms: cut-off (at least/at most), bands, target range. Rating: cut-off or bands, per criterion and average. Body measure: bands or target range, **hidden from athletes**. Rows: sport, event, gender, ages, weight class, level (blank = any). Block gaps, overlaps, shared edges, with row messages. Draft > In review > Approved; Admin marks main (one per measure and group). Start date may be earlier, with warning. Include XLSX/CSV row template download and upload with preview.

## Library Overview and Settings
- Overview: role tiles and Admin set-up checklist (only for things built in this stage; later stages add work queues and open rounds).
- Settings: built-ins, unusual limits, typical error with source ("stored, not used yet"), age groups (Admin-defined, no overlap).
- Every screen: loading, empty, error, no-access states.

## Demo data
At least 20 athletes, including 10+ Female in one age group on one roster, plus a small roster; a two-sport athlete; athletes Male or Female only. Main band benchmarks for at least 3 qualities, plus one cut-off, one rating and one body-measure benchmark; a test without an unusual-result limit; a rating test; one scored battery; a draft test awaiting validation.

## Check before finishing
1. Calendar, sessions, attendance and athlete profile still work as before.
2. A template cannot be used until copied, completed, validated and Ready.
3. A simple one-measure test can be created from the short form without opening More settings.
4. Leave the test builder halfway and resume at the same step with nothing lost.
5. A benchmark with a gap or overlap cannot be sent for approval and shows the row.
6. A Coach never sees a full date of birth; the Admin does.

## When you finish
For each requirement in this message, mark it Done, Partly done or Not done and say where to see it. List anything you added that was not asked for, and your Questions.
