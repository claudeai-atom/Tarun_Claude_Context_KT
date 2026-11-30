# Prototype update 07, stage 2 of 3: Run testing (2026-11-30), for AI Studio

Apply only after stage 1 passes its checks. Everything below the divider.

---

Update the existing AMS prototype: **Sports Science Library, stage 2 of 3: Run testing.** This module is information-heavy with long tasks, so ease of use matters as much as features. Desktop first; result entry and athlete screens must work well on a phone.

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

Reuse the shared components and the rules for forms, tables, long tasks, finding work and accessibility built in stage 1.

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

# What it does

## Navigation
- Add to the Sports Science Library sidebar: Testing Rounds and Results (To record, To publish, Requests, All results, Import past results). Add the work queues and open rounds to the Overview, and restricted records to Settings. Roles are as set in stage 1.

## Rounds and sessions
- Round: name, purpose (Baseline, Periodic, Other), dates, lead, athletes (list saved), tests, baseline flag. Progress grid: Not scheduled, Scheduled, Submitted, Published, Not tested, Excused (reason). Edits once open need a reason; closed is read-only.
- Session form and page: **Tests** section (add test or battery, Fill from round, reorder). Not for Psychology or Rehab sessions. Show: "For performance assessment only, not rehab or return-to-play testing."
- Link: auto when exactly one non-closed round matches athlete, test version and date; choose if several; show **"Counts towards: [round]"** with Change/Remove (reason). Removed links stay removed. One result counts for one round; latest published wins.

## Recording and publishing
- Entry by test or athlete; phone: one athlete and trial at a time, Save and next. Show "Availability is not checked" and closing date. Window: session start to 7 days after end, then **Request late entry** (reason + evidence; Admin decides).
- Min and sec in separate boxes. Rating uses level buttons. Conditions, method, time performed (default session start, within session only), invalid trial (reason), Ended early, At maximum, comment (warn: no medical detail). Not tested reasons: Absent, Not available to test, Declined, Pain or discomfort, Equipment, Time, Other. Bulk "Mark absent athletes" with confirmation.
- Errors: "Must be [min]-[max] [unit]". Unusual (difference from last published result above the limit): **"This result is unusual for this athlete. Please check it."** Correct or Keep value; never show the earlier value or limit here. Show save state and Retry.
- **Session file:** download template, upload, preview Ready / Needs attention / Will replace (unticked), save as drafts. XLSX sheet per test or CSV per test; one row per athlete; columns athlete_id, athlete_name, attendance, method, cond_*, m1_t1..., not_tested_reason, invalid_trials, ended_early, at_maximum, performed_time, comment. Match ID only; never replace published values; reject wrong template; max 5 MB, 5,000 rows.
- Submit; Submit and review. Review: flags, held rows, sport (switchable among athlete's sports; default roster sport if exactly one matches, else main), benchmark, athlete preview, Publish. Publishing stores level, updates round, sends one notice without values.
- After publish: Correct (after window: request, Admin approves), Void (reason), Remove and restrict (hides all content), Restore (Admin). Snapshot stores body mass only if published within 30 days, else "Cannot calculate".
- **Import past results (Admin):** pre-filled template (ID, name, birth date) > map old tests > declare no rehab/medical/psychology data > upload > preview Ready / Needs attention / Possible duplicate / Skipped with error file > publish batch; undo batch. Marked **Imported**; never ranked.
- **Export** from All results only: current published results, age not birth date, no staff names or trials; show "This file leaves AMS control and can't be recalled."
- Admin **Re-check past results** against a benchmark, with preview; originals kept.
- All results: a list of published and imported records with full detail. Athlete preview shows that athlete's own values and benchmark level only (never body-measure benchmarks or staff names).
- Every screen: loading, empty, error, no-access states.

## Demo data
Reuse stage 1 data. Add one open round with missing and excused pairs, and sessions with tests; examples of draft, submitted, held, unusual, corrected, removed, imported and late-entry results; one athlete with no body mass in the last 30 days.

## Check before finishing
1. Create a round and add its tests to a session: "Counts towards" shows the right round.
2. Enter 24 athletes by keyboard on desktop; on a 360px phone, enter one-handed with no horizontal scroll, including a negative value.
3. Upload a file with one error and one unusual value: it saves drafts only and never replaces a published value.
4. Publish, then correct: the original is kept, and the athlete preview shows no reason or staff name.
5. A failed save stays visibly unsaved and nothing typed is lost.

## When you finish
For each requirement in this message, mark it Done, Partly done or Not done and say where to see it. List anything you added that was not asked for, and your Questions.
