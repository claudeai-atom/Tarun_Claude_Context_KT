---
name: module-ams-attendance-reporting
description: AMS PRD — Attendance Reporting (P1), dev-ready. Report schema, Training/Off Day computation, three entry points (Program/Session/Athlete), customization, permissions, acceptance criteria.
metadata:
  type: project
---

# PRD — AMS Attendance Reporting (P1)

| | |
|---|---|
| **Module** | Athlete Management System (AMS) |
| **Feature** | Attendance Reporting |
| **Phase** | P1 |
| **Status** | Ready for engineering scoping |
| **Version** | 1.1 |
| **Date** | 2026-09-14 (§4A, §7.4, §8, §10, §12 revised 2026-09-22) |
| **Depends on** | Attendance Marking (status model, session status gate), AMS RBAC (permission grid), ATOM (athlete identity) |

**Changelog (v1.1):** Added §4A — Export now opens a filter dialog scoped to the entry point and produces a session-level Detail Report, replacing the flat "export what's on screen" behavior in v1.0. §7.4, §8, §10 revised accordingly. Added Q4 (Total Hours source) and Q5 (Location source).

---

## 1. Overview

Coaches, Institution Admins, and athletes currently have no way to see attendance **trends** — only individual session records. This feature adds a reportable view over existing attendance data: for a given athlete, session, or training program, show how many days they trained versus missed in a given month, alongside identity and location fields, with the ability to customize and export the view.

This is **one report surfaced at three entry points** — Program, Session, and Athlete — not three separate reports. All three open the same table, pre-filtered to their context, so the numbers and definitions never diverge depending on where you opened it from.

---

## 2. Goals

1. Give coaches and admins a monthly, at-a-glance view of who is training consistently and who isn't, without reading through individual sessions.
2. Make the report available from wherever it's naturally needed — an athlete's own profile, a specific session, or a whole training program — without re-implementing it three times.
3. Let users reshape the view (columns, sort, filters) and take it out of the platform (export) for sharing with parents, academies, or external stakeholders.

**Out of scope for P1:** scheduled/emailed reports, drill-down from a day-count into the underlying session list, Excel (`.xlsx`) export, multi-column sort. See §11.

---

## 3. Entry Points

| Entry point | Where | Pre-applied filter |
|---|---|---|
| **Athlete** | Athlete profile → **Reports** tab | `athlete = this athlete`, all Training Centers they've trained at, current month |
| **Session** | Session view → **View Report** button | This session's rostered athletes + individually allotted athletes, `Training Center = this session's Zone`, this session's month |
| **Program** | Training Program view → **View Report** button | Every athlete rostered to any session under this Program, current month, all Zones the Program used |

From any entry point, the user can broaden the filters (§7) within their permission scope (§9). There is no separate "reports" screen with no starting context — the report is always opened *from* one of these three places.

---

## 4. Report Schema — On-Screen Summary

This is the schema for the table rendered on screen at all three entry points (§3). It is monthly and one row per athlete per Training Center (§5). It is **not** the schema of the exported file — see §4A.

Default (P1) columns, in display order:

| # | Column | Type | Source | Computation |
|---|---|---|---|---|
| 1 | **Athlete Name** | text | ATOM (referenced) | Rendered live from ATOM; AMS does not store it |
| 2 | **UID** | text | ATOM ID | Existing athlete identifier (format `ATM-100234`), labeled "UID" in this report |
| 3 | **Age** | integer | ATOM (referenced) | `floor((report_date − date_of_birth) / 365.25)`, computed at report-generation time — not stored |
| 4 | **Gender** | text | ATOM (referenced) | As recorded on the athlete's ATOM profile |
| 5 | **Training Center** | text | AMS — Zone | The Zone athlete trained at. See §6.3 for athletes with more than one Zone in the period |
| 6 | **Total Training Days (Monthly)** | integer | AMS — derived | See §6.1 |
| 7 | **Total Off Days (Monthly)** | integer | AMS — derived | See §6.2 |

**Extended columns** (hidden by default, user-toggleable — §7.1):

| Column | Notes |
|---|---|
| Total Rostered Days | `Training Days + Off Days` (§6.4) — on by default even though not in the requested 7 |
| Attendance % / Engagement % | Existing formulas from the attendance marking spec — this feature does not define new percentage math |
| Roster | Roster name, or `—` for individually allotted |
| Sport | |
| Supervisor | Session's assigned coach/support staff |
| Owning Org | Industry-scope view only |

---

## 4A. Export — Filter Dialog & Detail Report

### 4A.1 Why this exists

The on-screen report (§4) is a monthly rollup — it answers "how consistent is this athlete." The export answers a different question — "show me exactly what happened, session by session" — for handing to a parent, academy, or auditor. These are different grains and are **not required to have the same columns** (this is a deliberate exception to the general "export = what's on screen" principle used elsewhere in AMS).

Export is **always** the Detail Report described in §4A.3. There is no separate "export the summary" option in P1.

### 4A.2 Trigger & Dialog

Clicking **Export** (visibility gated per §9) opens a modal, **"Export attendance report"**, instead of downloading immediately. The user sets filters, sees a live row-count preview, and downloads. Every filter **defaults to All / the full parent scope** — the user can export immediately with zero changes.

| Field | Behavior | Default |
|---|---|---|
| **Training Center** (Venue – Zone) | Multi-select, options **scoped to the entry point's parent**: from a Session, exactly one center, shown locked/read-only; from a Program, only the Zones that Program's sessions used; from an Athlete, only the Zones that athlete has trained at. Never lists centers outside the parent or outside the user's permission scope (§9). | All centers in scope selected |
| **Date range** | From/to picker, **bounded to the parent's own span** and unselectable outside it: Session → that session's single date (locked); Program → Program start to end (or today, if ongoing); Athlete → athlete's first to last rostered session date (or today). Helper text states the allowed span. | Full parent span |
| **Attendance Status** | Multi-select: Present, Absent, Leave, Excused (Holiday / In-Competition / In-Recovery / In Strength & Conditioning), Not Marked. | All selected |
| **Age** | Min/max range. Bounds default to the min/max age among athletes currently in scope. | Full range in scope |
| **Gender** | Multi-select of values present in scope. | All selected |
| **Format** | Radio: PDF or CSV. | CSV |

A **live preview line** below the fields updates as filters change, e.g. *"312 rows · 14 athletes · 2 centers · 1–30 Sep 2026."* Download is disabled and replaced with *"No records match these filters"* at 0 rows. A **"Reset to all"** control clears every filter back to default.

**Important — Attendance Status filter does not affect the two Days totals.** Total Training Days and Total Off Days (columns 11–12, §4A.3) are always computed across **all** statuses in the selected date range and centers, regardless of which statuses the user filtered the row list to. Filtering to "Present" only must not zero out Off Days. When the Status filter is not "All", show an inline note: *"Totals cover all statuses in the selected date range so they stay accurate."*

### 4A.3 Detail Report — Columns & Grain

**One row = one athlete × one session** (not one athlete × one month, unlike §4/§5).

| # | Column | Computation |
|---|---|---|
| 1 | Date | Session date |
| 2 | Training Timings | Session start–end time |
| 3 | Athlete Name | ATOM (referenced) |
| 4 | UID | ATOM ID |
| 5 | Attendance Status | As marked for that athlete, that session |
| 6 | Total Hours | Present → session duration (end − start) in decimal hours. Every other status → 0. |
| 7 | Location | City / cluster (VMS geo, via Zone) |
| 8 | Venue / Training Center | `Venue – Zone` |
| 9 | Age | Computed at export time (same method as §4) |
| 10 | Gender | ATOM (referenced) |
| 11 | Total Training Days | Per athlete, per Training Center, over the *selected* date range and centers — see note above on Status filter |
| 12 | Total Off Days | Same scope as column 11 |

Rules:
- Columns 11–12 use the **same pure counting function** as §6.1/§6.2 and respect the same Not-Marked-as-Off-Day rule (§6.2, Q1).
- Rows for `Cancelled` / `Not Conducted` sessions are **excluded entirely** from the file (same as §6.1).
- An athlete present at two Training Centers in the selected range gets rows split by center, each with its own columns 11–12 (mirrors §6.3/§5).
- **CSV**: flat table, sorted by Athlete Name → Date → start time.
- **PDF**: landscape; header block with report title, entry context, filters applied (written out, not just IDs), generated-at timestamp, generated-by; table with repeating header row per page; a per-athlete totals summary block at the end (Name, UID, Training Center, Total Training Days, Total Off Days, Total Hours).
- Filename pattern: `attendance-{entry-type}-{entry-name}-{export-date}.{csv|pdf}` (e.g. `attendance-program-summer-academy-2026-09-22.csv`).
- Row cap: **no hard cap in P1**, but show a non-blocking warning above ~5,000 rows suggesting a narrower range/filters. Export still proceeds if the user continues.

### 4A.4 Audit

Every export (regardless of format) appends one entry to the existing export audit log: actor, org, entry context (athlete/session/program), all applied filters (centers, date range, statuses, age range, genders), format, row count, timestamp. This extends the audit requirement in §7.4/§10 — it does not replace it.

---

## 5. Report Row Grain

**One row = one athlete × one Training Center × one calendar month.** (This is the on-screen grain only. The exported Detail Report uses a different grain — one row per athlete per session — see §4A.3.)

If an athlete trained at two Zones in the same month (e.g. their roster moved mid-month), the report shows **two rows** for that athlete that month — one per Zone — each with its own Training/Off Day counts. There is no combined row. This keeps "Training Center" a single, unambiguous value per row rather than inventing a "primary center" concept that doesn't exist elsewhere in AMS.

---

## 6. Business Logic

### 6.1 Total Training Days (Monthly)

> Count of **distinct calendar days** in the reporting month where the athlete has **at least one session marked Present**.

- Multiple Present sessions on the same day still count as **one** training day.
- Sessions with status `Not Conducted` or `Cancelled` are excluded entirely (never counted toward any total, on either side).

### 6.2 Total Off Days (Monthly)

> Count of **distinct calendar days** in the reporting month where the athlete had **at least one rostered session**, and was **not Present on any session that day**.

A day counts as an Off Day if every session on it was Absent, Leave, an Excused status (Holiday / In-Competition / In-Recovery / In Strength & Conditioning), or **Not Marked**.

> **Engineering note:** Not Marked deliberately counts toward Off Days here, even though it is excluded from the Attendance %/Engagement % calculations elsewhere in the platform. This is intentional for this report — every rostered day should land in exactly one bucket (Training or Off) so the two numbers always reconcile to Total Rostered Days. Flagged in §12 as worth a product sign-off before ship, since it means an unmarked session currently counts *against* the athlete.

A day with **no session scheduled at all** is not an Off Day — it simply isn't counted anywhere. Off Days measures missed rostered activity, not calendar rest days.

### 6.3 Multi-Center athletes

Computed independently per Training Center. An athlete who trained at Zone A for the first half of the month and Zone B for the second half gets two rows, each row's Training/Off Days counted only from sessions at that Zone.

### 6.4 Total Rostered Days

> `Total Training Days + Total Off Days`

Always true by construction (§6.1/§6.2 partition every rostered day into exactly one bucket). Displayed as an optional column so the other two are auditable at a glance — not one of the 7 requested columns, but trivial to compute and worth including by default.

### 6.5 Worked Example

Athlete rostered at Training Center A, 20 sessions in the month (one per weekday):

| Status | Days |
|---|---|
| Present | 15 |
| Absent | 2 |
| Excused (In-Competition) | 2 |
| Not Marked | 1 |

**Total Training Days = 15**
**Total Off Days = 2 + 2 + 1 = 5**
**Total Rostered Days = 20**

---

## 7. Customization

### 7.1 Columns

- Users can show/hide any column from §4's extended set. The 7-column P1 default is always the starting view.
- Column visibility is remembered per user (not reset each session).

### 7.2 Sorting

- Any single column, ascending or descending.
- Multi-column sort is **not** in P1 (see §11).

### 7.3 Filtering

| Filter | Values |
|---|---|
| Training Center (Zone) | Multi-select, scoped to what the user can see (§9) |
| Gender | |
| Roster | |
| Sport | |
| Age range | Min/max |
| Reporting period | Month picker (default: current month) or custom date range |
| Attendance % / Off Days threshold | e.g. "Attendance % < 70%" — for surfacing at-risk athletes |

Filter dropdowns only ever list values the user is permitted to see — a peer institution's Training Center never appears as an option.

### 7.4 Export

Superseded by **§4A** — export is a filter dialog producing the session-level Detail Report, not a snapshot of the on-screen table. Kept here only as a pointer since this subsection number is referenced elsewhere in this doc.

- **Formats: CSV and PDF.** (Excel is backlog — see §11.)
- Every export writes an audit entry — see §4A.4 for the full field list.

---

## 8. UI Requirements Per Entry Point

### 8.1 Athlete Profile → Reports Tab
- New tab on the existing Athlete Profile screen, alongside whatever tabs already exist (Overview, Attendance History, etc.).
- Loads pre-filtered to this athlete; Training Center column may show multiple rows if applicable (§5).
- Month picker defaults to current month; user can page back to prior months.
- **No export control is rendered** for an Athlete-role user viewing their own data — not disabled, simply absent (§9).
- If an Export control is rendered (i.e. viewer is not the athlete themself), its dialog (§4A) offers every Training Center this athlete has trained at, and a date range spanning their first to last rostered session.

### 8.2 Session View → "View Report" Button
- New secondary button next to the existing "Edit Session" / "Mark Attendance" actions.
- Opens report pre-filtered to this session's roster(s) + individually allotted athletes, this session's Zone, this session's month.
- Always available regardless of session status (Upcoming/Ongoing/Completed/Cancelled/Not Conducted) — it's a read surface, not gated by the marking-window rules that gate Mark Attendance.
- Export dialog (§4A): Training Center and Date are both locked to this single session — no picker interaction needed, just format choice and (rarely useful, but not removed) Status/Age/Gender filters.

### 8.3 Program View → "View Report" Button
- Same pattern as §8.2, scoped to every athlete rostered across the Program's sessions.
- If the Program's sessions span multiple Zones, all of them are included by default; user can filter down (§7.3).
- Export dialog (§4A): Training Center multi-select is limited to the Zones this Program actually used; date range is bounded to the Program's start–end span (or today, if still running).

---

## 9. Permissions & Scope

- **Viewing the report requires `Mark Attendance → Read`** — the same permission that already gates viewing individual attendance marks. No new permission resource is introduced for viewing.
- **Exporting requires an additional `Export` grant** on the same `Mark Attendance` resource, following the existing pattern on the Audit Logs resource (view and export are granted separately; export is never implied by read). This is a **grid change** — `Mark Attendance` goes from `C R U D` to `C R U D + Export` — and needs product sign-off before implementation (§12).
- **An athlete always sees their own row** via the Athlete entry point, regardless of whether their role holds `Mark Attendance`. This is metric visibility, not marking — consistent with how attendance percentages already work on the athlete profile. An athlete never sees another athlete's row and never sees an export control.
- **Scope enforcement matches every other AMS surface**: query-level filtering by owning organization. An Institution-scoped user never sees a peer institution's rows, in the table or in an export, regardless of entry point.

---

## 10. Acceptance Criteria

- [ ] Opening the report from Athlete, Session, and Program entry points shows the same columns, same computation logic, differing only in the pre-applied filter.
- [ ] Total Training Days counts distinct calendar days with ≥1 Present session, not session count.
- [ ] Total Off Days counts distinct calendar days with a rostered session where the athlete was not Present on any of them, including Not Marked days.
- [ ] Sessions with status `Not Conducted` or `Cancelled` never appear in either count.
- [ ] An athlete who trained at two Training Centers in one month produces two rows, not one.
- [ ] Total Rostered Days always equals Training Days + Off Days for every row.
- [ ] Column show/hide, single-column sort, and all §7.3 filters work and persist column choices per user across sessions.
- [ ] Clicking Export opens the filter dialog (§4A); it never downloads directly.
- [ ] From a Session, Training Center and Date in the dialog are locked to that session.
- [ ] From a Program, the Training Center list is limited to Zones that Program used, and the date range is bounded to the Program's span.
- [ ] From an Athlete, the Training Center list is limited to that athlete's Zones, and the date range is bounded to their first–last rostered session.
- [ ] All dialog filters default to All/full scope; the row-count preview updates live and Download disables at 0 rows.
- [ ] Filtering Attendance Status to a subset does not change Total Training Days / Total Off Days in the export; the info note appears when the filter is not "All".
- [ ] The Detail Report has exactly the 12 §4A.3 columns, one row per athlete per session, sorted by Athlete Name → Date → start time (CSV).
- [ ] `Cancelled` / `Not Conducted` sessions never appear in the export.
- [ ] Total Hours is the session duration for Present rows and 0 for every other status.
- [ ] An athlete with two Training Centers in the selected range produces separated rows with correct per-center totals in the export.
- [ ] Every export produces an audit log entry (actor, org, entry context, all filters, format, row count, timestamp).
- [ ] A user without `Mark Attendance → Read` cannot reach the report from any of the three entry points.
- [ ] A user with Read but not Export sees the report but no export control.
- [ ] An Athlete-role user sees only their own row(s), from the Athlete entry point, with no export control, even without any `Mark Attendance` grant.
- [ ] An Institution-scoped user never sees a peer institution's athletes, Training Centers, or rows in any filter, table, or export dialog option.

---

## 11. Out of Scope (P1) / Backlog

| Item | Why deferred |
|---|---|
| Excel (`.xlsx`) export | CSV opens in Excel already; native `.xlsx` (formatting, sheets) is real work not justified for a P1 report |
| Multi-column sort | Single-column sort + filters cover the "find at-risk athletes" use case |
| Drill-down from an Off Days count into the underlying day-by-day session list | Valuable, but needs its own spec — flagged for P2 |
| Saved / scheduled reports (e.g. auto-emailed monthly) | No requirement yet; worth designing the export shape with this future consumer in mind |
| Reporting over a custom date range that spans a month boundary | Recompute over the range using the same §6 logic; not yet explicitly speced as a requirement |

---

## 12. Open Questions — Needs Answer Before / During Build

| # | Question | Recommendation on record |
|---|---|---|
| **Q1** | Should a **Not Marked** day count as an Off Day (§6.2), or be excluded like it is in the Attendance %/Engagement % math elsewhere? | Current spec: **counts as Off Day**, so every rostered day reconciles into Training + Off. Flagged because it means an unmarked session (a supervisor's inaction) counts against the athlete's number — **needs product sign-off before this ships.** |
| **Q2** | Is the `Mark Attendance` permission resource actually extended to `C R U D + Export` in the RBAC grid, or handled a different way? | Recommend the literal grid addition (mirrors the existing Audit Logs Read/Export split) — **needs RBAC owner sign-off**, since it touches an already-shipped permission grid. |
| **Q3** | Does ATOM expose a real date-of-birth field for Age computation, or only an age band? | Confirm with ATOM's data contract before backend work starts — if only a band is available, Age must be shown as a range instead of a computed integer. |
| **Q4** | Does "Total Hours" (§4A.3, col. 6) mean *scheduled* session duration, or *actual attended* duration? AMS currently has no check-in/check-out capture. | Current spec uses scheduled duration for Present rows, 0 otherwise — **needs product sign-off**; if attended duration is actually wanted, that's a new data capture requirement on Attendance Marking, not a reporting-layer change. |
| **Q5** | Where does "Location" (§4A.3, col. 7, city/cluster) come from? | Assumed to be VMS geo data attached to the Zone (per [[bms_vms_data_ownership_boundary]] pattern: VMS owns Venue/Facility/Zone+geo) — **needs confirmation that AMS's Zone reference actually carries or can join to this field**. |

---

## 13. Related Documents
- Attendance Marking spec (status model, session status gate, Attendance %/Engagement % formulas)
- AMS RBAC spec (permission grid, `Mark Attendance` resource, scope model)
- AMS entity model (ATOM identity boundary, Zone/Training Center)
