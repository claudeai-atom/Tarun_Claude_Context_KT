---
name: prompt-ams-attendance-prototype
description: Paste-ready vibe-coding prompt (v0 / Base44 / Lovable / Bolt) for the AMS Attendance frontend-only prototype — sessions list, session view, mark attendance screen
metadata:
  type: project
---

> **How to use:** paste everything below the line into v0, Base44, Lovable, or Bolt as a single prompt. Frontend-only, mock data, no backend. Derived from [[module-ams-attendance]].

---

# Build a frontend-only prototype: Athlete Attendance Marking

Build a **clickable prototype** for the Attendance module of an Athlete Management System used by sports academies. **Frontend only** — all data lives in memory as mock data. No backend, no database, no auth, no API calls. State resets on refresh; that is fine.

Use React + Tailwind. Clean, dense, data-table-driven admin UI — not a marketing page. Think Linear or Vercel dashboard: neutral greys, one accent colour, generous use of pills and badges, no gradients, no illustrations, no hero sections.

---

## 1. The domain in one paragraph

An academy runs **Training Sessions**. Each session happens at a **Zone** (a training center) on a date and time. Athletes are allotted to a session either through a **Roster** (a named training group) or individually. **Supervisors** (coaches / support staff) are allotted to run it. After a session starts, a supervisor who holds the *Mark Attendance* permission opens the session and records each athlete's attendance status.

---

## 2. Screens

Three screens, in this navigation order:

```
Sessions List  →  Session View  →  Mark Attendance
```

### Screen 1 — Sessions List

A table of sessions. Columns:

| Column | Notes |
|---|---|
| Session | Name + session ID underneath, e.g. `U16 Football — Skill Development` / `S-1042` |
| Date & Time | e.g. `14 Aug 2026 · 06:00–07:30` |
| Zone | e.g. `Training Center A` |
| Roster(s) | pills, e.g. `U16 Football – Core` `+1` |
| Athletes | integer count |
| Status | status pill — see §3 |
| Attendance | marking-state pill — see §4 |

Clicking any row opens Screen 2. Add a simple filter bar above the table: **Status** dropdown and a search box (session name / ID). No pagination needed.

### Screen 2 — Session View

**Header:** session name, session ID, status pill, and two CTAs on the right — `Edit Session` (secondary) and `Mark Attendance` (primary).

**Overview card** — four stat blocks in a row:
- **Date** — `14 Aug 2026`
- **Time** — `06:00 – 07:30`
- **Venue** — `Training Center A, Kanteerava` (label it Venue, value is the Zone)
- **Total Athletes** — `24`

**Athlete list**, grouped by roster with a subheading row per roster (`U16 Football – Core · 14 athletes`). Athletes allotted individually appear in a final group titled `Individually Allotted`. Columns:

| Column | Notes |
|---|---|
| ATOM ID | e.g. `ATM-100234`, monospace |
| Athlete Name | |
| Attendance | **view-only** status pill (§5). Not clickable on this screen |
| Roster | roster name, or `—` for individually allotted |
| Notes | the remark text if one exists, else `—`. Truncate long text with a tooltip |

### Screen 3 — Mark Attendance

Reached only via the `Mark Attendance` CTA. Header shows session name, date/time, Zone, and a `Back to session` link.

**Toolbar row:** a `Mark all Present` button on the left; on the right a live counter — `19 marked · 5 unmarked`. It must update as the user marks.

Table columns:

| Column | Notes |
|---|---|
| ATOM ID | monospace |
| Athlete Name | |
| Sport | e.g. `Football`, `Cricket` |
| Roster | roster name, or `—` |
| Attendance | **clickable capsule** — this is the interaction, see §6 |

Below the table: a `Save Attendance` primary button and a `Cancel` secondary. Saving returns to Screen 2 with the new values reflected.

---

## 3. Session status

Five values. Only two of them permit marking.

| Status | Pill colour | Mark Attendance CTA |
|---|---|---|
| `Upcoming` | grey | **Disabled** |
| `Ongoing` | green | Enabled |
| `Completed` | blue | Enabled |
| `Cancelled` | red | **Disabled** |
| `Not Conducted` | amber | **Disabled** |

When the CTA is disabled it must stay **visible but greyed**, with a tooltip giving the reason:
- Upcoming → `Session has not started yet`
- Cancelled → `Session was cancelled`
- Not Conducted → `Session was not conducted — Weather`

Never hide the button. The user must be able to see that the action exists and why it is unavailable.

> `Not Conducted` is a session-level outcome, distinct from `Cancelled`: cancelled = called off in advance, not conducted = abandoned on the day. Show it as its own status value in this prototype.

---

## 4. Marking state (Sessions List, Attendance column)

| State | Display |
|---|---|
| No athlete marked | `○ Not marked` — grey |
| Some marked | `⚠ 5 unmarked` — amber |
| All marked | `✓ Marked (24/24)` — green |
| Session not conducted | `— Excluded` — muted |
| Session upcoming/cancelled | `—` |

---

## 5. Attendance statuses

Seven selectable statuses plus one system state. Colour-code the pills:

| Status | Colour | Remark required |
|---|---|---|
| `Present` | green | No |
| `Absent` | red | **Yes** |
| `Leave` | amber | **Yes** |
| `Holiday` | slate | **Yes** |
| `In-Competition` | purple | **Yes** |
| `In-Recovery` | orange | **Yes** |
| `In Strength & Conditioning` | teal | **Yes** |
| `Not Marked` | neutral, **dashed outline** | n/a — system state |

`Not Marked` must look visibly different from every marked status — dashed border, muted text. It represents "nobody has recorded this yet", never "absent".

---

## 6. The core interaction — the attendance capsule

On Screen 3, the Attendance cell is a clickable capsule showing the current status (initially `Not Marked`).

1. Clicking it opens a **popover** listing all seven statuses, each as a coloured pill. The current one is checked.
2. Selecting **`Present`** → popover closes immediately, capsule turns green. No remark.
3. Selecting **any other status** → the popover stays open and reveals a **required remark textarea** with placeholder `Reason (required)` and a `Save` button that is **disabled until at least 3 characters** are entered.
4. On save, the popover closes, the capsule takes the new status colour, and the **remark text renders directly beneath the capsule** in small muted type, truncated to one line with a tooltip for the full text.
5. Clicking the capsule again reopens the popover with the current status and remark **pre-filled and editable**. Changing status away from Present must demand a remark again.
6. `Mark all Present` sets every `Not Marked` row to Present. It must **not** overwrite rows that already carry a non-Present status.

---

## 7. Permission simulation

Put a **role switcher** in the top navigation bar (a simple dropdown) with three options:

| Role | Behaviour |
|---|---|
| `Coach — Ravi (can mark)` | Full access. Mark Attendance CTA enabled on Ongoing/Completed sessions |
| `Coach — Meera (view only)` | Mark Attendance CTA disabled with tooltip `You do not have the Mark Attendance permission` |
| `Admin — Priya` | Same as Ravi, plus the `Edit Session` CTA is enabled (disabled for both coaches) |

This exists to demonstrate that marking attendance and editing a session are **two separate permissions**. A user can hold one without the other.

---

## 8. Audit display

Once a row has been marked, show below the capsule on **Screen 2** (Session View) in tiny muted text:

```
Marked by Ravi Kumar · 14 Aug, 08:12
```

If a status has been changed after first being set, show instead:

```
Updated by Ravi Kumar · 14 Aug, 09:40  ·  was Absent
```

Hovering reveals a small popover with the full change list. Mock two or three of these into the seed data so the behaviour is visible without the user having to edit anything.

---

## 9. Attendance summary strip

On Screen 2, directly under the overview card, show a summary strip for the session:

```
Present 13   ·   Absent 1   ·   Leave 1   ·   Excused 4   ·   Not Marked 5
Attendance 87%          Engagement 89%
```

(Those are the real numbers for session S-1041 in §10 — `13 ÷ (13+1+1) = 87%` and `17 ÷ 19 = 89%`. Compute them from the data, don't hardcode.)

Rules for the maths — **implement these exactly**:
- Let `Excused = Holiday + In-Competition + In-Recovery + In Strength & Conditioning`
- Let `Missed = Absent + Leave`
- **Attendance %** = `Present ÷ (Present + Missed)`
- **Engagement %** = `(Present + Excused) ÷ (Present + Missed + Excused)`
- `Excused` statuses are **excluded from the Attendance % denominator** — an athlete sent to a competition by the academy is not penalised for missing training
- `Absent` and `Leave` count as **missed** and **are** in the denominator
- `Not Marked` is excluded from **both** percentages and is always displayed as its own raw count
- Never display a percentage without its `Not Marked` count beside it

---

## 10. Seed data

Six sessions, chosen to exercise every state. Use these exactly.

| ID | Session | Date & Time | Zone | Roster(s) | Athletes | Status | Marking |
|---|---|---|---|---|---|---|---|
| S-1042 | U16 Football — Skill Development | 14 Aug 2026 · 06:00–07:30 | Training Center A | U16 Football – Core, U16 Football – Development | 24 | `Ongoing` | none marked |
| S-1041 | U16 Football — Conditioning | 13 Aug 2026 · 06:00–07:30 | Training Center A | U16 Football – Core, U16 Football – Development | 24 | `Completed` | 19 of 24 marked |
| S-1039 | U14 Cricket — Net Practice | 12 Aug 2026 · 16:00–18:00 | Cricket Ground B | U14 Cricket – Batting | 18 | `Completed` | all 18 marked |
| S-1045 | U16 Football — Skill Development | 16 Aug 2026 · 06:00–07:30 | Training Center A | U16 Football – Core | 14 | `Upcoming` | n/a |
| S-1038 | U14 Cricket — Fitness | 11 Aug 2026 · 16:00–18:00 | Cricket Ground B | U14 Cricket – Batting | 18 | `Not Conducted` (Weather) | excluded |
| S-1044 | U19 Athletics — Track | 15 Aug 2026 · 05:30–07:00 | Athletics Track | U19 Athletics – Sprints | 12 | `Cancelled` | n/a |

**Make S-1041 the richest session** — it is the one that demonstrates everything. Athletes for it:

**Roster: U16 Football – Core** (sport: Football)

| ATOM ID | Name | Status | Remark |
|---|---|---|---|
| ATM-100234 | Arjun Sharma | Present | — |
| ATM-100235 | Rohit Iyer | Absent | Fever, informed by parent |
| ATM-100236 | Karan Das | Present | — |
| ATM-100237 | Vikram Nair | In-Competition | State-level qualifier, Mysuru |
| ATM-100238 | Aditya Rao | Present | — |
| ATM-100239 | Nikhil Menon | In-Recovery | Physio clearance pending — ankle |
| ATM-100240 | Sameer Khan | Present | — |
| ATM-100241 | Rahul Verma | Leave | Family function |
| ATM-100242 | Imran Sheikh | Present | — |
| ATM-100243 | Tarun Pillai | **Not Marked** | — |
| ATM-100244 | Dev Anand | Present | — |
| ATM-100245 | Yash Gupta | **Not Marked** | — |
| ATM-100246 | Manav Joshi | Present | — |
| ATM-100247 | Siddharth Bose | In Strength & Conditioning | Assigned to S&C block this week |

**Roster: U16 Football – Development** (sport: Football)

| ATOM ID | Name | Status | Remark |
|---|---|---|---|
| ATM-100248 | Aryan Kulkarni | Present | — |
| ATM-100249 | Farhan Ali | Present | — |
| ATM-100250 | Nitin Reddy | Holiday | Regional festival |
| ATM-100251 | Kabir Chawla | Present | — |
| ATM-100252 | Ishaan Dutta | **Not Marked** | — |
| ATM-100253 | Zaid Ansari | Present | — |
| ATM-100254 | Pranav Shetty | **Not Marked** | — |
| ATM-100255 | Rehan Qureshi | Present | — |

**Individually Allotted** (no roster — show `—` in the Roster column)

| ATOM ID | Name | Sport | Status | Remark |
|---|---|---|---|---|
| ATM-100301 | Ananya Krishnan | Football | Present | — |
| ATM-100302 | Meher Sandhu | Football | **Not Marked** | — |

Give two of the marked rows an audit trail (§8): make **ATM-100237 Vikram Nair** show `Updated by Ravi Kumar · 13 Aug, 11:20 · was Absent`, and the rest show a plain `Marked by` line.

For the other sessions, generate athletes in the same shape — Indian names, sequential ATOM IDs, sport matching the session.

---

## 11. Behaviours to get right

These are the things that make the prototype worth showing. Do not skip them.

1. **The disabled CTA is visible, not hidden**, and always states its reason on hover.
2. **`Not Marked` never silently becomes Absent.** It is its own state, excluded from both percentages, always shown as a raw count.
3. **A remark is mandatory** for every status except Present — `Save` stays disabled until text is entered.
4. **`Mark all Present` does not overwrite** existing non-Present statuses.
5. **A `Completed` session is still fully markable.** This is deliberate and is the point of the prototype — marking never closes. Do not disable editing on completed sessions.
6. **Role switching updates the CTAs live**, without a page reload.
7. **Screen 2's Attendance column is read-only.** All editing happens on Screen 3.
8. Percentages recompute immediately as statuses change.

---

## 12. Do NOT build

- Any backend, database, auth, or API integration
- Session creation or editing forms — the `Edit Session` CTA can be a no-op or a toast reading `Edit Session — out of scope for this prototype`
- Athlete profile pages, roster management, program management, calendars
- Reports, exports, charts, or dashboards beyond the §9 summary strip
- Notifications, email, or any real RBAC system — the §7 role switcher is a mock
- Mobile app views. Make it responsive down to tablet width; phone is not required
