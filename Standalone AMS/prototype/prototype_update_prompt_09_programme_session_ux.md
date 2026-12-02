# Prototype update 09: Programme and Session UI/UX clean-up (2026-12-02), for AI Studio

Apply after the current prototype (any time; independent of 08a to 08d). **UI/UX only. No flow, rule, permission, validation, data or wording-of-rules changes.** Paste everything below the divider. The analysis section above the divider is for you.

## Analysis (from the code and your screenshot)

Only the Schedule Session screenshot reached me; the Programmes page behind it matches `ProgrammesPage.tsx`. Findings are from reading `ProgrammesPage.tsx`, `ScheduleSessionModal.tsx` and `SessionDetailPage.tsx`.

**Programmes page**
1. **One scrolling card does everything.** The detail card stacks header, 5 actions, progress, completion summary, collaborators, participants, phases, sessions and audit log. **Sessions, the thing people come for, is fifth.**
2. **Scrolls inside scrolls.** Sessions list `max-h-60`, audit `max-h-36`, plus the page. Users lose their place.
3. **No action hierarchy.** "Add Session", "Edit/Extend / Shorten", "Cancel" and "Delete" are all the same outline button side by side; destructive actions sit next to the safest one. "Manage Collaborators" and "Edit Participants" are tiny (`h-7`, 11px) buttons far from the header.
4. **Small, low-contrast text.** Most body text is 11 to 12px; helper text uses slate-400 (fails 4.5:1 on white).
5. **List cards are thin.** Status and sport share one line of indigo text, dates show `11-14 → 12-12` without a year, "+1 collab" is cryptic. Tabs (All, Upcoming…) show no counts.
6. **Seven separate dialogs** (create, edit, collaborators, participants, cancel, delete, schedule session) with different widths; the create dialog has 7 fields of mixed weight in one list.
7. A **Deletion Audit Log** card sits under the page for Admin and competes with the programme.

**Schedule Session modal (your screenshot)**
1. **15+ inputs in one scrolling dialog** (`max-w-xl`, `max-h-[90vh]`): title, type, programme, venue, date, start, end, staff-rated load, session tests (3 dropdowns), supervisors, athletes, one-time/recurring, backdated reason, edit reason, notes.
2. **Essentials and extras have equal weight.** Planned effort, session tests and notes look as important as title, date and venue.
3. **The Validation summary and the "Commit Session" button are at the very bottom,** so conflicts are invisible while filling; the button is disabled with **no stated reason**.
4. **Nested scroll boxes** (supervisors, athletes) inside the dialog scroll.
5. **Inconsistent required marks:** Programme says "(required)", Supervisor says "(at least one required)", Title and others show nothing. The title field is focus-ringed by default with only a placeholder example.
6. **Recurring** control sits after the athletes list, far from Date and time.
7. **Dropdowns used as buttons:** "+ Add test (Ready)…", "+ Add battery…", "Fill from round…" are three native selects that read as unclear actions.
8. The same dialog serves create, edit and reschedule with the same density; "Don't enter medical details" repeats three times.

**Session detail page**
1. Header carries up to **9 equal outline buttons** (Staff-rated Load, Add Substitute, Add Athlete After Start, Edit, Stop Series, Cancel Session, Delete, Mark Not Conducted, Mark all Present).
2. **Eight cards in one column** (5 attendance counts, load card, tests card, attendance list, notes, audit) with no way to jump between them.

**Direction (journey)**
- **Programmes:** list on the left, detail on the right, **tabs inside the detail** (Overview, Sessions, People, Activity). One primary action per state; everything else in a "More" menu; destructive actions last and separated.
- **Schedule Session:** a **large two-pane form**: section list on the left, content in the middle, **a sticky "Summary and checks" panel on the right** holding the live validation results and the Commit button, with the reason shown when it can't be used. All fields kept; optional fields collapsed into one "Optional details" section.
- **Session detail:** one primary action by state, "More" menu, tabs (Overview, Attendance, Load and tests, Notes and activity).
- **Whole set:** 14px body, 12px minimum helper text, slate-600 or darker for secondary text, status = icon + word, 48px touch targets on phone, one consistent dialog and sheet pattern.

**Guidance used (ui-ux-pro-max searches, Read):** required indicators, inline error placement with `aria-describedby`, modal focus (move in, trap, restore), progress indicators, empty states, "colour only" rule, undo for reversible actions, back-button behaviour, deep linking, submit feedback. **No database match** for master-detail layout, so that part is general practice (fallback).
One result you may want to weigh later: a submit button disabled until valid hides what is missing. I have **not** changed that behaviour (no functionality change); I only show the reason beside it.

---

Update the existing AMS prototype: **clean up the UI and UX of the Programmes page, the Create Programme dialog, the Schedule Session dialog (create, edit and reschedule) and the Session Detail page.** Desktop first; they must also work on a tablet and a 375px phone.

## Rules for this change (follow strictly)
1. **Change layout, grouping, order, spacing, type size and visual hierarchy only.** Do not change any flow, state, store action, permission check, validation rule, conflict rule, enabled/disabled condition, data field, status, calculation, audit entry, toast or redirect.
2. Every control that exists today must still exist and do exactly what it does today, under the same conditions and for the same roles. Nothing is removed. Nothing is added except what is listed here (tabs, menus, summary panel, counts, headings, helper lines).
3. Use quoted text exactly. Existing labels keep their current wording unless a quoted replacement is given below.
4. Reuse the existing design system, Tailwind tokens, icons, Card, Button, Dialog, Tabs, StatusBadge and the 07a shared components (PageHeader, StatusChip, DetailSheet, EmptyState, ErrorSummary, SaveIndicator, ConfirmDialog). No new theme, hue, font or emoji icon. No decorative animation.
5. Front end only. Do not touch the store, seed data, rules files or types.
6. If something is unclear, do not guess: list it under "Questions" and keep today's behaviour.

# Global UI rules
- **Type:** body 14px, labels 14px medium, helper text minimum 12px, no text below 12px (replace the existing 10px and 11px text). Secondary text slate-600 (dark mode slate-300) or stronger; never slate-400 for readable text. Contrast 4.5:1 for text, 3:1 for icons.
- **Status = icon + word,** never colour alone, same icon and word everywhere (Upcoming clock, Ongoing play-circle, Completed check-circle, Cancelled ban). Chips stay on one line.
- **Actions:** **one primary button** per area. Everything else is outline or text. Destructive actions (Cancel, Delete, Stop Series, Mark Not Conducted) live at the bottom of a "More" menu, separated by a divider, with danger-coloured text and icon plus word. Keep their current confirm dialogs.
- **"More" menu:** a button labelled "More" with a chevron, keyboard operable, items with icon and word; unavailable items are hidden exactly as today.
- **Touch:** 44px minimum height for buttons and rows on desktop touch screens, 48px on phone, 8px gaps.
- **Scroll:** at most one scroll area per screen. Remove the inner `max-h` scroll boxes for sessions, audit, supervisors and athletes; the page or the dialog scrolls instead. Long lists show the first 8 rows and a "Show all (n)" text button (display only; same data).
- **Dialogs:** focus moves in on open, stays inside, Escape closes, focus returns to the opener. Sticky footer with the actions so they never scroll away. One dialog width per kind: small (confirmations) 440px, medium (forms up to 8 fields) 560px, large (Schedule Session) 960px.
- **Required fields:** mark every required field with "Required" text under the label hint, show a one-line legend "Required fields are marked *", and use `*` with the visible label. Errors appear under the field and in the summary with identical text, and clear as soon as the value is valid.
- Respect reduced motion; visible focus rings; 200% zoom; labels on icon-only buttons.

# What it does

## P1. Programmes page: list and detail
- **Header:** page title "Programmes" with **"New Programme"** (primary, unchanged condition) top right. Under it the status tabs show a **count on each tab**, e.g. "Upcoming 3" (count of the same filtered data).
- **List (left, 340px, sticky, its own scroll only on desktop):** each card shows: **status chip** (icon + word), **sport**, **programme name** (up to 2 lines), **dates with year** ("14 Nov 2026 – 12 Dec 2026"), **owner and role**, and collaborator count as "{n} collaborators" (hide when 0). The selected card has a visible left bar and a "selected" aria state. Keep the lock icon for private programmes. Clicking selects and opens it exactly as today.
- **Detail (right):** sticky header with: name, status chip, dates, owner, schedule pattern, then the actions:
  - **Primary** (one only, by state): **"Add Session"** when allowed (same condition as today).
  - **Secondary:** "Complete" when the programme is Ongoing and allowed (outline, check icon).
  - **More menu:** "Edit" (shown as "Extend / Shorten" for Ongoing, as today), "Manage Collaborators", "Edit Participants", divider, "Cancel" (Upcoming only), "Delete" (Upcoming only, danger). Same conditions as today.
- **Tabs inside the detail, URL-linked** (`…/programmes/{id}?tab=sessions`), default tab "Overview":
  1. **Overview:** the **Session Delivery Progress** bar with the text "{done} of {total} sessions delivered" (same numbers; keep the existing percentage text), the **Completion Summary** if present (as a quiet note with a check icon), and the **Phases** as a horizontal timeline of cards (name, dates, focus) that wraps on small screens.
  2. **Sessions ({n}):** an "Add Session" button at the top (same action), then the sessions **grouped by month** with date, time, title, type chip; locked ones keep their "Unavailable" row with the lock icon. No inner scroll; first 8 rows then "Show all ({n})". Empty state: "No sessions scheduled under this programme yet." with the "Add Session" button when allowed.
  3. **People:** two sections, **Collaborators ({n})** and **Participants**, each with its own section heading and its existing edit button at the heading's right ("Manage Collaborators", "Edit Participants"; same conditions). Names appear as chips with name and role. Empty text unchanged.
  4. **Activity ({n}):** the audit log as a clean list (actor and role, field, old → new, reason, time), newest first, first 8 then "Show all". For Admin, the **Deletion Audit Log** moves here as a collapsed section "Deleted programmes and sessions ({n})". Remove it from the page bottom.
- Tab counts (Sessions, Activity) are display only.
- Mobile and tablet (below 1024px): the list is the first screen; opening a programme shows the detail full screen with a "‹ Programmes" back link; browser Back returns to the list with the same status tab and scroll position.
- Empty state when no programmes match: title "No programmes match this filter", same description, same button.

## P2. Create Programme dialog (medium)
Same fields, same validation, same submit. Group under three headings with a short purpose line each:
1. **Basics:** Programme name*, Sport*, Start date*, End date* (dates side by side; the existing date error message appears directly under the dates).
2. **Who takes part:** Rosters (checkbox list, two columns), Individual athletes (optional), shown as a collapsed section "Individual athletes (optional): {n} selected" that opens on click.
3. **Structure:** Initial phase, Schedule pattern, each with a one-line helper ("Name of the first block of this programme." / "How often sessions usually happen, for example Mon, Wed, Fri.").
Sticky footer: "Cancel" (outline) and **"Create Programme"** (primary). When disabled (same conditions), show the reason beside it, e.g. "Enter a programme name" or "End date must be on or after start date." (use the existing messages).

## P3. Schedule Session dialog (create, edit): large two-pane layout
Same fields, same validations, same conflicts, same submit; **one dialog, one Commit button**, nothing becomes a wizard gate (any section can be opened in any order).

**Header:** the existing title and description, plus the **programme chip** ("Programme: {name}") when opened from a programme. Add the legend "Required fields are marked *".

**Left rail (desktop, 200px):** section list with state icon and word: Basics, When and where, People, Optional details. Each shows Done (check), Needs attention (filled dot), or To do (dash) from the same validation data; clicking jumps to the section. On phone this becomes accordions with the same states.

**Middle (content, one column of fields, 14px):**
1. **Basics:** Session title*, Session type*, Programme* (when the dialog is opened from a programme, show it as a read-only chip with a "Change" text button that reveals the same select; same behaviour as today).
2. **When and where:** Date*, Start time*, End time* on one row; Venue*; **Repeat** right under the date row: segmented control "One-time" / "Recurring weekly" with the "Weeks" number appearing beside it (same control, moved). When the existing "backdated" condition applies, the "Backdated session reason (flagged as "reconstructed")" field appears directly under Date in an amber callout with a warning icon and the words "Backdated session", required, same helper line.
3. **People:** **Supervisor(s)*** and **Athletes***. Selected people appear first as removable chips with a count ("Supervisors: 1", "Athletes: 18 selected"). Below, the existing checkbox lists in a two-column grid **without an inner scroll box**, grouped by role for supervisors. The existing roster select, "Programme All" and "Clear" stay as text buttons on the section header. Keep the existing wording "(at least one required)" and the private-session wording as helper text.
4. **Optional details** (collapsed by default, summary line "Staff-rated load · Tests: {n} · Notes: {none/added}", opens automatically if any of them has a value or error):
   - **Staff-rated Load (1–10 effort × minutes)** with the existing "Always ON for Training" note and the "Planned effort (optional, 1–10)" select.
   - **Session tests ({n})** with the existing helper "For performance assessment only, not rehab or return-to-play testing." and **one "Add tests" menu button** whose three items are the existing actions: "Add test (Ready)", "Add battery", "Fill from round". Each item opens the same picker as today and the added tests list below keeps its reorder and remove controls.
   - **Session notes** (same field) with a single "Don't enter medical details." helper under it.
   - In edit mode the **"Edit reason (recorded in audit log)*"** field is not optional: it stays in the right panel (below), not here.

**Right panel (sticky, 320px) "Summary and checks":**
- A short **summary** (not editable): Title, Programme, Date and time, Venue, Repeat, Supervisors count, Athletes count; each line links to its field.
- **Checks:** the existing **Validation summary** list, restyled: each item has an icon, a word ("Blocked", "Warning", "Info") and its detail; the empty state keeps "No conflicts detected for supervisor, venue, or athletes." with a check icon. Updates live as fields change (same data as today).
- **"Still needed"** list (only when the primary button is disabled): one line per unmet condition using the existing reasons, each linking to the field, for example "Add a session title", "Select at least one athlete", "Select at least one supervisor", "Resolve the blocked conflict". The conditions are exactly those that disable the button today.
- Edit mode: the **Edit reason** field sits here above the buttons.
- **Buttons:** **"Commit Session"** (create) or **"Save Changes"** (edit) as the primary; "Cancel" outline. Same disabled logic as today, **same labels**, with the blocked icon when blocked.

**Phone (below 768px):** one column, sections as accordions (first open, others show their summary), the right panel becomes a **sticky bottom bar** with the primary button and a "Checks ({n})" button that opens a bottom sheet with the Summary and checks; the "Still needed" list shows there.

**Reschedule mode:** keep today's content and logic; restyle as a compact medium dialog: a **before → after card** ("From 24 Nov, 10:00–11:30" → "To {new date and times}"), the existing edit-scope control (this session / series) as a segmented control, the existing reason field, the Validation summary, and the same buttons ("Cancel", "Confirm Reschedule").

## P4. Other programme dialogs (medium or small)
Edit, Manage Collaborators, Edit Participants, Cancel, Delete: **restyle only.** Same fields and buttons; apply the global dialog rules (sticky footer, focus handling, sizes). Cancel and Delete use the small width, a title naming the programme ("Delete "{programme name}"?" using the existing titles' wording where present), the existing reason field with its error text, and a danger-coloured confirm button with icon plus word. The destructive confirm is always the right-most button; "Cancel" is outline and left of it.

## P5. Session Detail page
- **Header:** title, status chip, one line with date and time, programme, roster, venue, supervisor(s) and substitute chips (existing content), then the actions:
  - **Primary (one by state, same conditions as today):** "Mark all Present" when marking is allowed; otherwise "Edit" when allowed.
  - **Secondary:** "Staff-rated Load" (after completion), "Add Substitute", "Add Athlete After Start" as outline buttons (existing conditions).
  - **More menu:** "Edit" (if not primary), "Stop Series", "Mark Not Conducted", divider, "Cancel Session", "Delete" (danger).
- **Notice banners** keep their text, move directly under the header and use an info icon.
- **Tabs, URL-linked** (`?tab=attendance`), default depends on state: Overview for Upcoming, Attendance otherwise:
  1. **Overview:** the five **attendance count cards** (Present, Excused, Missed, Not Marked, Attendance / Engagement) as one compact summary strip (not five large cards): each shows the number, word and the existing icon; keep the existing colour meaning but **add the word and an icon** so colour is never alone. Also the session details and the programme link.
  2. **Attendance:** the existing athlete attendance list and marking controls, unchanged in behaviour, page-scroll only.
  3. **Load and tests:** the existing **Staff-rated Load** card and **Tests** card, each with its existing buttons ("Enter / Edit Staff-rated Load", "Turn Load Collection ON/OFF", "Record results"). The load status "Collection ON / OFF" and "Incomplete" use icon + word chips.
  4. **Notes and activity:** Session Notes and the Audit Trail ({n}).
- Tab labels carry counts where meaningful ("Attendance (18)", "Tests (2)", "Activity (n)"), display only.
- Tab and chosen athlete row stay when the user opens and closes a dialog.

## P6. Journey and feedback
- **Create a session from a programme:** "Add Session" opens the dialog with the programme preselected; after "Commit Session" the programme's **Sessions tab** is shown with the new session row highlighted for 3 seconds (colour plus a "New" word chip) and the existing success toast.
- **Create a programme:** after "Create Programme" the new programme opens on **Overview** with the existing toast and a line "Next: Add a session." with an "Add Session" button (shown only where the user can add one; disappears once a session exists).
- Back always returns to the same place, tab and scroll. Every save shows loading, then success or error, and blocks double clicks (same behaviour as today).

# Acceptance checks
1. **Parity:** every button, field, menu item, dialog, toast, audit entry, permission and validation that existed still exists with the same label, condition and result. Compare against the current prototype role by role (Admin, Coach, S&C, Medic, Physio, Psychologist, Nutritionist, Team Manager, Athlete).
2. Programme detail shows one primary action; Cancel and Delete are only in "More" and still ask for their reason.
3. No nested scroll boxes remain on the Programmes page, Schedule Session dialog or Session Detail page.
4. Schedule Session: all original fields present; Validation summary and Commit button visible without scrolling on desktop; the disabled button always shows its reasons; edit and reschedule modes still work and still require their reason fields.
5. Required fields are consistently marked; errors appear inline and in the summary with the same text and clear on correction.
6. Tabs and the selected programme/session are reflected in the URL; browser Back works; opening and closing dialogs restores focus and position.
7. No status relies on colour alone; no text below 12px; secondary text meets 4.5:1.
8. 375px: no sideways page scroll; 48px targets; bottom bar does not cover the focused field.
9. Calendar, Dashboard, Athletes, Rosters, Venues, Readiness, Staff-rated Load, Medical and Sports Science Library behave exactly as before.

# Questions to list in the app (do not decide)
Whether the Commit button should stay disabled until valid or validate on click (keep today's behaviour); whether the "Optional details" section should include "Session notes" for private (Psychology) sessions exactly as today; whether Admin's Deletion Audit Log needs its own page later.

## Sources
- Prototype export `AMS Prototype 01-12-26`: `ProgrammesPage.tsx` (lines 196 to 770 read), `ScheduleSessionModal.tsx` (structure and lines 598 to 640, 1170 to 1449 read), `SessionDetailPage.tsx` (lines 470 to 730 and grep outline read); one screenshot of the Schedule Session dialog supplied by the PM (2026-12-02; a second screenshot did not reach me). Read in part.
- ui-ux-pro-max searches run 2026-12-02 (UX domain: modal focus, submit feedback, required indicators, error placement, progress indicators, empty states, colour-only status, back behaviour). Master-detail layout: no database match, general practice (fallback).
- Not tested with users; layout proposals are model recommendations.
