# Prototype update 01 — paste into the AI Studio chat that built the prototype (2026-11-25)

Merged into `prototype_prompt.md` v1.1 as well, so a rebuild from scratch gives the same result.

---

Update the existing AMS prototype. **Do not touch** anything not listed here: calendar, programmes, sessions, attendance, readiness board, Return Plan, role switcher, personas, demo clock, styling. Reuse existing components (cards, tables, drawers, dialogs, forms, toasts, audit line).

### 1. Remove athlete self-marking of Unfit
- Delete the athlete "I'm not fit" report form and every entry point to it (nav item, buttons, command palette, Today rail, empty states, demo simulate action).
- The athlete can no longer mark themselves Unfit or Restricted. Keep **Ask to return**, **I'm not ready**, the daily follow-up block for athletes with an open case, and the Hooper pain/illness flag.
- The Hooper pain/illness flag no longer shows "Tell the medical team". It only stores the flag; staff see a "Reported pain/illness" chip on the readiness board and athlete page. It creates no case and changes no status.
- Add **Mark Unfit / Restricted** for **Coach, Medic and Physio** only, in two places: (a) the **Session page** next to each athlete in the attendance list, and (b) any **athlete list or profile** (row action and profile header button). Form: status (Unfit or Restricted), reason (Injury / Illness / Other), can the athlete continue (No / With limits), body area (body map, optional), permitted-activity chips for Restricted, short note. Submitting updates the availability chip everywhere immediately, creates a case routed to the Medic (pool or assigned), notifies the athlete with neutral wording only ("Your training status has been updated"), and writes an audit line. Replace every existing "Report injury" label for staff with this action. Athlete, Admin and Team Manager do not see the button.

### 2. Remove Hooper on behalf
Delete the coach "Hooper entry on behalf" grid, its nav item, Today-rail card, "staff on behalf" flag, the in-app "staff entered your check" notice, and any seed/demo data using them. Only the athlete logs their own Hooper. Admin completion view stays (counts only).

### 3. Rosters
- **Create Roster** (Admin only): name; **Sport from a predefined dropdown** (Football, Badminton, Athletics, Boxing, Hockey, Swimming, Wrestling, Kabaddi, Weightlifting; no free text); **Gender: Male or Female only** (radio); **remove age group everywhere** (form, tiles, filters, seed names, reports); **Coach: required, one or more** and **Team Manager: required, one**, picked from users holding those roles; then add members (athlete picker pre-filtered to the roster's sport and gender).
- **Roster tile** shows: name, sport, gender, Coach, Team Manager, member count, Fit/Restricted/Unfit counts (status only). Whole tile is clickable.
- **Roster detail page**: header with **Edit** and **Delete** (Admin only); assigned Coach and Team Manager; members table (add/remove: Admin and that roster's Team Manager); **Sessions** this roster is allotted to, in Upcoming / Ongoing / Completed tabs, each row opens the existing Session drawer; **Top athletes** (top 5 by Attendance % for the selected date range, with Engagement % shown; staff only, never visible to athletes; no health or readiness data in the ranking); Attendance % and Engagement % summary with the existing definition tooltips.
- **Edit**: name, Coach, Team Manager, members; Sport and Gender are locked once the roster has any session (tooltip explains why).
- **Delete**: confirmation dialog listing the Upcoming sessions the roster will be removed from; past sessions keep the roster name; the roster disappears from all lists and filters; toast with Undo.
- Permissions: Coach read-only detail; Team Manager manages members only; others cannot open edit/delete.
- Update seed data: 3 rosters, e.g. Football Squad A (Football, Male), Badminton Squad (Badminton, Female), Sprint Group (Athletics, Male), each with a Coach and Team Manager assigned; remove "U17"/"Seniors" style names. Keep Aarav and Riya in matching rosters.

### 4. Venues
Remove the **capacity** field from venue create/edit, tiles, tables, detail and any logic or copy that uses it. Venue fields: name, centre (optional), notes.

Keep all states (loading, empty, error, success, permission denied) working for the new screens and make sure nothing references the removed features (search for "not fit", "on behalf", "age group", "capacity").
