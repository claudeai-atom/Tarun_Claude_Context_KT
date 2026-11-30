# Prototype update 07: Sports Science Library (tests and assessments) (v2, 2026-11-30, UX pass), for AI Studio

> **Do not paste this file.** It is the full reference. Paste the three stage files `prototype_update_prompt_07a`, `07b` and `07c`, in order.

Apply after updates 01-06 (all applied). One paste.
Based on `../Sports Science Library/FRS_sports_science_library.md` v1.36, `handover_inputs_validations.md` and screens v0.28. Front end only; permission masking is visual, not security. Injury update part 3, not yet written, takes the next number.

---

Update the existing AMS prototype by adding the **Sports Science Library**. **Keep unchanged unless listed:** calendar, programmes, sessions, attendance, load, readiness, medical case, rosters, venues, styling, demo clock. Reuse existing components, data and access helpers. Front end only, local state, made-up data. Desktop first; result entry and athlete screens must work well on a phone.

**This module is information-heavy and its tasks are long. Ease of use matters as much as features.** Part A says how it must feel and work; Part B (sections 1-7) says what it must do. **If they conflict, Part B wins.** Build in this order, finishing each before the next: shared UX components; tests; session tests and result entry; publish; profile; rankings; batteries, benchmarks, rounds; import, export, settings; athlete views. Do not leave placeholders or "coming soon".

# Part A: Experience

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

## A6. Result entry: the most used, most important screen
- Fixed context strip: session, test, "14 of 24 done", closing date, availability notice, save state. Switch tests with tabs showing each test's progress.
- **Desktop:** grid. Enter moves down the same trial, Tab moves across, arrow keys move between cells, Esc restores the cell's last saved value. Each cell saves on leaving. Errors appear on the cell with the message below the row. Do not move focus automatically after an error. Filters: All, To do, Needs attention, Unusual, Not tested. "Next incomplete" button.
- **Phone:** large single input, inputmode="decimal", a **± button where negatives are allowed**, targets at least 44px with 8px gaps, main button within thumb reach, "Save and next", previous/next athlete, athlete list with search and status. After saving, show a short confirmation naming athlete and value, then advance. Keep this session's trials visible. **Never show earlier values.**
- Rating: large level buttons with the level text one tap away.
- Always able to leave and resume at the first incomplete athlete. A failed save stays visibly unsaved and appears in an "Unsaved (n)" list.
- Finish state: counts of ready, needs attention, not tested, not entered; actions Submit n ready / Submit and review.

## A7. Upload and import
- Wizard: Download template, Upload (drag or browse, file rules shown first), Check, Review, Done. Progress while checking.
- Check result: summary cards (Ready, Needs attention, Will replace, Possible duplicate, Skipped) that filter the preview. Show row number, athlete, value, plain reason and how to fix. Download error file; "Upload corrected file" keeps context. File-level errors explain the reason and next step. The final button states the exact count.

## A8. Review, publish and destructive actions
- Review screen: summary first (ready, held, flags), flagged rows on top, "Show only flagged", resolve in place, athlete preview in a Sheet. Button: "Publish 22 results". Confirm count, benchmark used, and that published results are fixed by Correct or Void.
- Correct, Void, Remove and restrict, undo batch, retire: ConfirmDialog naming what is affected, reason field, specific button label (never just "OK"), destructive styling, separated from the primary action. No bulk destructive actions.
- After success, say what changed and offer the next step.

## A9. Finding work and not getting lost
- Library Overview starts with a **"Needs your action"** list sorted by deadline (record, publish, requests, validate, approve), each opening the exact filtered screen, then "Continue your drafts", then open rounds. Admin set-up checklist shows progress (n of 7), why each matters, and can collapse.
- Breadcrumbs on deep screens; Back returns to the same place. From a session, profile or round into the library, keep a "Back to …" link.
- Empty states say why it's empty and give one next action if the role has one. Distinguish "nothing yet", "no match for filters" (offer Clear filters) and "not available" (say what's missing and who can set it up).
- Skeletons shaped like the content; reserve chart space to avoid layout jumps.

## A10. Charts and profile
- Don't show everything at once. Performance sub-tabs: Overview, Test detail, History, All results. Anthropometry: summary cards and body composition first, then collapsible groups (Body size, Skinfolds, Girths, Breadths).
- Each ChartCard has a plain title with unit, "Lower is better" where relevant, direct labels or legend, tooltip on hover, tap **and keyboard focus**, a short text summary of latest value and change, and a table view. Different shapes or line styles as well as colour. Load small charts only when scrolled into view.
- Optional chart layers are off by default under "Show". Fewer than 3 points: show values and simple points, not a trend line.
- Phone: one chart per row, readable ticks, no pinch needed. Radar becomes bars when rules require.
- Rankings: a title sentence always states test, method, gender, group, Latest/Best, period and count ("9 of 12 ranked"). "Who is missing" explains why per athlete. Keep the title and header visible while scrolling.

## A11. Athlete screens
Phone first, plain words, no staff terms (typical error, comparable, provisional). One test per card: latest value, change in words, level explained on tap. No dense tables.

## A12. Accessibility and wording
Contrast at least 4.5:1 for text; visible focus rings; full keyboard use; labels on icon buttons; screen-reader announcements for save state, errors and counts; respect reduced motion; usable at 200% zoom and 360px width. Use the same word for the same thing everywhere; buttons are verbs naming the result. Keep the existing visual style and icons; no new theme, no emoji icons, no decorative animation.

# Part B: What it does

## 1. Navigation, roles, data
- Staff sidebar parent **Sports Science Library**: Overview, Tests, Test Batteries, Benchmarks, Testing Rounds, Results (To record, To publish, Requests, All results, Import past results), Rankings, Settings (Admin).
- Athlete: Sports Science Library > **My Tests**, **My Results**; separate **My Rosters** (About, Teammates names only, Rankings).
- Add personas **Performance Analyst**, **Biomechanist**, **Nutritionist** if missing.
- Create tests, batteries and draft benchmarks: Admin, Coach, S&C, Analyst, Biomechanist. Approve benchmarks and change Settings: Admin. Rounds: Admin, Coach, S&C, Analyst. Record: Admin and session supervisors who are Coach, S&C, Analyst, Biomechanist or Physio (body measures also Nutritionist, Medic). Publish: a recorder of that session, round lead or Admin. Import: Admin. Export CSV: Admin, Coach, S&C, Analyst. Others view.
- Athlete record: add **main sport**; per sport: position, weight class, level. **Only Admin and the athlete see full date of birth; show others age only, everywhere.** Demo athletes are Male or Female.
- Athletes never see staff names or correction reasons for results or benchmarks.

## 2. Tests
- Tabs: Built-in, Templates, Organisation, My drafts. Filters: type, domain, quality, sport, state.
- 15 built-in tests (read-only; Admin on/off and may tag sports): height, body mass, BMI, plate tapping, flamingo balance (falls), 30 s partial curl-up, push-up full, push-up knees down, sit and reach, V sit and reach, 50 m dash, 600 m run, 2 km run, boat pose, tree pose (each side). Instructions show **"Content not yet written"**.
- Templates labelled **"Template, not validated"** (cannot be used directly): countermovement jump, standing broad jump, hand grip, squat/bench maximum, 5-10-5 shuttle, 10/20/30 m sprint, sitting height, arm span, skinfolds (8 sites + sum), girths (7 + waist-to-hip ratio), bone breadths, body composition (body fat %, body mass, **method required**; fat and fat-free mass calculated).
- **Create test starts with a type:** Time (s, lower, best), Distance or height (cm, higher, best), Count (higher, last), Load (kg, higher, best), Score (higher, best), Rating (1-5, higher, last), Body measure (no direction, last). Short form: name, quality, domain (auto for body measure), optional multi-select sports (search only), unit, direction, valid range, attempts, counting rule, instructions. "More settings": protocol, safety, equipment, conditions, age limits, extra measures, main measure, sides, calculations. Preview with a sample entry row.
- Rating: scale 3-10 whole levels; 1-20 criteria; descriptions required for lowest, middle, highest; result = criterion scores + average (1 decimal).
- Validation: names 2-100 and unique; min < max; attempts 1-20; decimals 0-3; reasons min 5 characters; errors beside fields, typed values kept.
- Template or custom test: Draft > add **Collaborators** (edit only) > choose **Validator** (any staff) > Validate > Mark Ready. Self-validation shows **"Validated by creator"**. Editing key fields of a validated unused test warns and returns it to Draft. After first result, key fields lock; New version asks if comparable.

## 3. Batteries and benchmarks
- Battery: name, optional multi-sports, ordered Ready tests (each once), stations, variant by gender+age (block overlaps) or either-of, optional overall ranking (2+ tests, weights; no ratings/body measures; tests need unusual limits). Built-ins: Fit India 5-8 and 9-18 only.
- Benchmarks for every type: source required first. Forms: cut-off (at least/at most), bands, target range. Rating: cut-off or bands, per criterion and average. Body measure: bands or target range, **hidden from athletes**. Rows: sport, event, gender, ages, weight class, level (blank = any). Block gaps, overlaps, shared edges, with row messages. Draft > In review > Approved; Admin marks main (one per measure and group). Start date may be earlier, with warning; Admin **Re-check past results** with preview. Include XLSX/CSV row template download and upload with preview.

## 4. Rounds and sessions
- Round: name, purpose (Baseline, Periodic, Other), dates, lead, athletes (list saved), tests, baseline flag. Progress grid: Not scheduled, Scheduled, Submitted, Published, Not tested, Excused (reason). Edits once open need a reason; closed is read-only.
- Session form and page: **Tests** section (add test or battery, Fill from round, reorder). Not for Psychology or Rehab sessions. Show: "For performance assessment only, not rehab or return-to-play testing."
- Link: auto when exactly one non-closed round matches athlete, test version and date; choose if several; show **"Counts towards: [round]"** with Change/Remove (reason). Removed links stay removed. One result counts for one round; latest published wins.

## 5. Recording and publishing
- Entry by test or athlete; phone: one athlete and trial at a time, Save and next. Show "Availability is not checked" and closing date. Window: session start to 7 days after end, then **Request late entry** (reason + evidence; Admin decides).
- Min and sec in separate boxes. Rating uses level buttons. Conditions, method, time performed (default session start, within session only), invalid trial (reason), Ended early, At maximum, comment (warn: no medical detail). Not tested reasons: Absent, Not available to test, Declined, Pain or discomfort, Equipment, Time, Other. Bulk "Mark absent athletes" with confirmation.
- Errors: "Must be [min]-[max] [unit]". Unusual (difference from last published result above the limit): **"This result is unusual for this athlete. Please check it."** Correct or Keep value; never show the earlier value or limit here. Show save state and Retry.
- **Session file:** download template, upload, preview Ready / Needs attention / Will replace (unticked), save as drafts. XLSX sheet per test or CSV per test; one row per athlete; columns athlete_id, athlete_name, attendance, method, cond_*, m1_t1..., not_tested_reason, invalid_trials, ended_early, at_maximum, performed_time, comment. Match ID only; never replace published values; reject wrong template; max 5 MB, 5,000 rows.
- Submit; Submit and review. Review: flags, held rows, sport (switchable among athlete's sports; default roster sport if exactly one matches, else main), benchmark, athlete preview, Publish. Publishing stores level, updates round, sends one notice without values.
- After publish: Correct (after window: request, Admin approves), Void (reason), Remove and restrict (hides all content), Restore (Admin). Snapshot stores body mass only if published within 30 days, else "Cannot calculate".
- **Import past results (Admin):** pre-filled template (ID, name, birth date) > map old tests > declare no rehab/medical/psychology data > upload > preview Ready / Needs attention / Possible duplicate / Skipped with error file > publish batch; undo batch. Marked **Imported**; never ranked.
- **Export** from All results only: current published results, age not birth date, no staff names or trials; show "This file leaves AMS control and can't be recalled."

## 6. Representation
- **Never show** "Better by", "Worse by", "Within test noise" or noise bars. Show change like "0.09 s faster than 4.62 s on 12 Jan" + **"We can't yet tell if this is a real change."** Neutral colour. Ratings and body measures: Up / Down / Same value.
- Athlete profile: replace the demo Performance tab. **Performance:** Previous/Baseline switch; counts (Better direction, Worse direction, both "not confirmed"; No direction; First result); rows by quality with trend sparkline and level; missing list; test chart (real date axis, flipped for lower-is-better, baseline flag, best star, imported marker, line break on method change); History graphs/table by Dates or Rounds; All results. Admin, Coach, S&C set baselines.
- **Quality radar:** benchmark level / levels, one spoke per quality (average); main band benchmarks only; "Not on this chart" list; bars if under 3 spokes or over 8 on phone; compare one of previous/baseline. Caption: "Shows benchmark levels reached, not overall ability. The size of the shape has no meaning, and levels from different benchmarks may not be equally hard."
- New **Anthropometry** tab (all staff; athlete own): latest value cards; stacked fat + fat-free mass columns (flat, rounded tops, from zero, no 3D); lines for body fat %, mass, height, skinfold sum, waist-to-hip; small multiples per skinfold and girth; sitting height, arm span, breadths as value + sparkline. Don't join different methods. No ratings or good/bad colours. Body measures don't repeat under Performance.
- Session Results: only this session's data. Staff dot plot per test (by gender, no positions; not ratings/body measures); anthropometry column and site chart with View trend.
- **Rankings** (staff): Roster, Session, Round, Centre. Gender required; age group (Admin-defined, no overlap), weight class, event, and sport (Centre) filters; Latest/Best; period 12 months; one comparable method per ranking; minimum 5; top 10 + full list; ties share rank. Per test: Table / **Dot plot** (axis may not start at zero, direction labelled). Overall for scored battery: only athletes with all tests; points = (beaten + 0.5 x tied)/(ranked - 1) x 100, weighted; label "Position within this group on these tests". Measures need an unusual limit. Never rank ratings, body measures or imports. Preview athlete view.
- **Athlete rankings:** no graph, filters or others' values or points; top 3 names + own position; minimum 8; own gender; roster ranking within own age group, off until Admin switches on; no round or centre ranking. Session ranking appears when no result is waiting or the window closes.
- My Tests (upcoming, how-to; if version unsettled: test name + "Your version will be confirmed at the session"). My Results (list with latest, change, level, sparkline, own radar; no totals).
- Library Overview: role tiles, open rounds, Admin set-up checklist. Settings: built-ins, unusual limits, typical error with source ("stored, not used yet"), age groups, ranking switches, restricted records.
- Every screen: loading, empty, error, no-access states.

## 7. Demo data
Seed enough to show every state: at least 20 athletes with 10+ Female in one age group on one roster (so athlete rankings appear) and a small roster that shows "Too few results to rank"; a two-sport athlete; one missing recent body mass; 3-4 testing dates per athlete including a method change and an imported result; one open round with missing and excused pairs; main band benchmarks for at least 3 qualities plus a cut-off, a rating and a body-measure benchmark; a test without an unusual limit; a rating test; skinfold and body composition history; drafts, submitted, held, unusual, corrected, removed and late-entry examples; one scored battery.

## Check before finishing
Walk these five journeys end to end: (1) use a template, validate, mark Ready; (2) create a round and add its tests to a session; (3) record on screen and by file upload with one error and one unusual value; (4) publish, then correct; (5) view profile, anthropometry and rankings as Coach and as athlete.
Confirm: athlete sees no body-measure benchmark, staff names, other athletes' values or centre ranking; a Coach never sees a full birth date; no held change labels anywhere; imported results are not ranked; a missing value is never zero.

**Experience checks**
1. A simple one-measure test can be created from the short form without opening More settings (validation is still needed before Ready).
2. Leave any long task halfway and resume at the same step with nothing lost.
3. Enter 24 athletes' results by keyboard alone on desktop; on a 360px phone, enter one-handed with no horizontal scroll, including a negative value.
4. Force a failed save and a failed Continue: values stay, the problem and fix are obvious.
5. Open a row and go back from a deep screen: filters, tab and position are kept.
6. Every screen has one primary action, and every disabled primary action says why.
7. Every chart works by tap and keyboard and has a table view; nothing relies on colour alone.
