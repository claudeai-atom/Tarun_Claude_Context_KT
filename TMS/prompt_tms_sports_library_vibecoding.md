---
name: prompt-tms-sports-library-vibecoding
description: Paste-ready vibe-coding prompt (v0 / Base44 / Google Stitch) for a high-fidelity, frontend-only Sports Library prototype — in-built sport catalog, stepper-driven create/edit with Axis A/B education built into the UI, and a per-Project Event Discipline availability toggle table. Derived from module_tms_sports_library.md.
metadata:
  type: project
---

> **How to use:** paste everything below the line into v0, Base44, or Google Stitch as a single prompt. Frontend-only, mock data, no backend. Derived from [[module-tms-sports-library]].

---

# Build a frontend-only prototype: Sports Library (Master Admin)

Build a **high-fidelity, clickable prototype** for the Sports Library — the Master Admin (GMS) module where a platform admin defines every Sport that a downstream Tournament Management System (TMS) can run. This is master-data authoring software, not a marketing page: it must feel like **Linear or Vercel's dashboard** — dense, precise, neutral greys, one accent colour, generous pills/badges, no gradients, no illustrations, no hero sections. **Frontend only** — all data lives in memory as mock data (React state is fine). No backend, no database, no auth, no real API calls. State may reset on refresh.

Use React + Tailwind.

---

## 1. The domain in one paragraph

A **Sport** (e.g. Badminton) is the root entity. Each Sport carries: basic info, a **Sport Type** (Individual/Team/Mixed), one or more **Category Types** (how this sport further subdivides — by age, weight, match format, or belt/rank), a default **Scoring Nature** (an Axis A × Axis B pair describing *what* is measured and *how* it composes into a result), default **Participant Nature** (Single/Pair/Team) and **Participants per Side**, a default **Officiating Requirement** (role types + min/max counts), a **Rulebook** link, and a list of **Event Disciplines** — the actual leaf-level competable units (e.g. "Men's 100m", "Women's Doubles"), each of which inherits every default above but can individually override any of them. Downstream, TMS reads this data to run tournaments; a separate page controls which Event Disciplines are available to which Project.

---

## 2. Screens

Four screens/views, in this navigation order:

```
Sports Library (List)  →  Sport Detail  →  Create/Edit Sport (Stepper)
Event Discipline Availability (separate top-level page)
```

### Screen 1 — Sports Library (List)

A table of all in-built sports. Columns:

| Column | Notes |
|---|---|
| Sport | Icon/emoji + Sport Name, with **Sport Code** (e.g. `BDM-001`) shown underneath in monospace as its unique ID |
| Sport Type | pill: `Individual` / `Team` / `Mixed` |
| Category Types | small pills, one per selected type, e.g. `Match-Format` `Age-based` |
| Scoring Nature (default) | pill reading like `A1 Points × B2 Nested Units` |
| Event Disciplines | integer count, e.g. `12 EDs` |
| Rulebook | link icon if set, `Not linked` in muted text if not |
| Olympic | small flag/medal icon if true |
| Status | `Active` / `Inactive` pill |
| Updated | relative date |

Top bar: `+ Add New Sport` primary button (opens the stepper, §4), search box (name/code), filter dropdowns for Sport Type, Category Type, Status, Olympic flag. Clicking a row opens Screen 2 (Sport Detail). A newly created or edited sport must appear/update in this list **immediately**, no reload.

### Screen 2 — Sport Detail

**Header:** icon, Sport Name, Sport Code badge, Status pill, Olympic flag, `Edit Sport` button (reopens the stepper pre-filled, §4.6).

**Tabs:**
1. **Overview** — Basic info, Sport Type, Rulebook (rendered as a clickable link card, or "No rulebook linked" empty state), the Scoring Nature default rendered as a readable sentence (see §4.3), Participant/Officiating defaults.
2. **Category & Values** — the Category Type(s) selected and their defined values (weight ranges table / belt ladder / match-format list / age groups used).
3. **Event Disciplines** — table, columns: Gender | Sport Category | Age Group | Event Discipline | Axis A | Axis B | Participant Nature | Participants/Side | **Override** (badge showing which fields are overridden vs inherited, or "All defaults" if none) | Status. Clicking a row opens a read-only detail slide-over.
4. **Rulebook** — the linked document/URL, with a version/last-updated note if present.

### Screen 3 — Create / Edit Sport (Stepper)

A full-page (or large right-side panel) **6-step stepper**, numbered steps in a left rail showing completion checkmarks. `Back` / `Next` navigation; `Next` is blocked with inline validation messages until the current step's required fields are valid — never a silent block.

**Step 1 — Basic Info**
- Sport Name (text, required)
- Sport Code — auto-suggested from the name (e.g. "Badminton" → `BDM`), editable, shows a live uniqueness check against existing codes (green check / red "already in use")
- Sport Icon — an emoji picker (mock is fine)
- Olympic Flag — toggle
- Sport Type — segmented control: `Individual` / `Team` / `Mixed`
- Rulebook — a URL input **and** a mock "Upload PDF" button (uploading just shows a fake filename chip, no real upload)

**Step 2 — Category Types & Values**
- Category Type — multi-select chips: `Age-based` `Weight-based` `Match-Format-based` `Belt-Rank-based` `None`. Selecting `None` deselects and disables every other chip; selecting anything else disables `None`.
- For each selected type, show its own value editor beneath, in the order selected:
  - **Age-based** → a multi-select from a shared global Age Group list (`Sub-Junior`, `U14`, `U17`, `Junior`, `Senior`, `Masters`) — do not let the admin free-type new age groups here, that list is managed elsewhere (mock it as fixed).
  - **Weight-based** → a repeatable table: Min (kg), Max (kg), Label, Gender, Age Group. e.g. `–60kg`, `48–52kg`.
  - **Match-Format-based** → a repeatable flat list: value name (Singles/Doubles/Team/Mixed Doubles) + optional Gender restriction (e.g. Mixed Doubles → Mixed only).
  - **Belt-Rank-based** → an **ordered**, drag-reorderable list (White, Yellow, Orange, … Black), add/remove rows.

**Step 3 — Scoring Nature Default** *(the most important screen — this must teach, not just collect)*

Two large side-by-side single-select cards, **Axis A** and **Axis B**. Each option in each picker shows its label plus a one-line description and example on hover/selection — embed these exact definitions verbatim so nobody misreads them:

Axis A options:
- `A1 Points` — higher is better. e.g. Football, Basketball, Tennis, Volleyball
- `A2 Time` — **lower is better**. e.g. Athletics track, Swimming, Cycling time trial
- `A3 Distance` — higher is better. e.g. Long jump, Javelin, Shot put
- `A4 Mass` — higher is better. e.g. Weightlifting, Powerlifting
- `A5 Count` — direction declared per metric (hits=higher, faults/strokes=lower). e.g. Archery, Show-jumping, Golf
- `A6 Judged` — scored by a rubric/panel, not a plain comparator. e.g. Gymnastics, Diving, Figure skating
- `A7 None` — nothing is measured; only a winner is declared

Axis B options:
- `B1 Single value` — one number per participant/side. e.g. 100m time, shot put mark, **and a football/basketball/hockey final score — a live-accumulating scoreboard is still just one final number**
- `B2 Nested units` — a hierarchy that bubbles up (sets → games → points); you win the units, not the raw total. e.g. Tennis, Volleyball, Table Tennis
- `B3 Best-of-attempts` — N independent attempts, the best valid one counts. e.g. High jump, Javelin, Weightlifting
- `B4 Progressive bar` — **success/failure against a rising threshold, plus countback — NOT a live-accumulating scoreboard.** e.g. High Jump, Pole Vault (bar height rises each round; eliminated by consecutive misses)
- `B5 Field rank` — a whole field of N participants ranked in one event; no "versus". e.g. Athletics finals, Swimming heats, Cycling road race
- `B6 Aggregate legs` — result composes across stages, which may each carry a *different* nature. e.g. Relays, Triathlon, Decathlon
- `B7 Direct outcome` — no measurement; winner declared by rule. e.g. Submission, forfeit, walkover

Below the two pickers, render a live plain-English preview sentence built from the selection, e.g.: *"This sport's result is a **Points** total that composes as **Nested units** — points build into games, games into sets, sets decide the match."* This preview must update live as either axis changes.

**Step 4 — Participant & Officiating Defaults**
- Participant Nature — segmented control: `Single` / `Pair` / `Team`. Selecting `Pair` locks Participants per Side to `2`. Selecting `Team` reveals a numeric input for Participants per Side.
- Officiating Requirement — a repeatable row list: Role Type (dropdown from a shared global list: Referee, Umpire, Judge, Scorer, Timekeeper, Line Judge, Technical Delegate…), Min count, Max count (nullable = uncapped). `+ Add Role` button. Min must be ≤ Max when both are set.

**Step 5 — Event Disciplines**
- A repeatable "Add Event Discipline" flow that walks a mini-cascade **in order**: Gender (Men/Women/Mixed) → Sport Category value (from Step 2, filtered by Gender) → Age Group → Event Discipline name (free text, e.g. "100m"). Reject and highlight duplicate (Gender, Category, Age Group, ED name) combinations.
- Each added ED appears as a row in a table below the cascade form, showing its resolved Axis A/B, Participant Nature, Participants/Side, and Officiating — all shown as **inherited from the Sport default**, greyed, with a small `Override` toggle next to each field. Toggling Override on reveals an editable control for that field and requires a value before the row can be saved — never allow "override on, value empty."
- Rows are removable/editable inline before finishing the step.

**Step 6 — Review & Publish**
- A read-only summary of every step above, grouped by section, each with an `Edit` link that jumps back to that step without losing later-step data.
- Status selector: `Active` / `Inactive` (default Active).
- `Publish Sport` primary button. On publish: generate a unique Sport ID (e.g. `SPT-0001`, incrementing), close the stepper, and the sport appears at the top of Screen 1's list with a brief highlight animation.

### 4.6 Edit mode

Opening `Edit Sport` from Screen 2 loads the same 6-step stepper pre-filled with the sport's current data (Event Disciplines pre-populated with their inherited/overridden state intact). If the admin changes a Step 3 or Step 4 default and any Event Disciplines exist, show a banner **before saving**:

> *"3 Event Disciplines inherit this default and will update automatically. 2 have their own override and will not change."*

Compute these counts from the actual override state of that sport's Event Disciplines — never a static or placeholder number.

### Screen 4 — Event Discipline Availability (per Project)

A separate top-level page (its own nav item, not nested under Sports Library).

**Header:** a Project selector dropdown (mock 2–3 projects, see seed data). An explanatory note under it: *"Every Event Discipline is available to every Project by default. Turn one off below to restrict it for the selected Project only — this never affects other Projects."*

**Table**, one row per Event Discipline across every sport (group rows by Sport with a collapsible section header, e.g. `▾ Athletics (14 EDs)`), columns:

| Column | Notes |
|---|---|
| Sport | |
| Gender | |
| Sport Category | value, or `—` |
| Age Group | |
| Event Discipline | e.g. `100m` |
| Availability (this Project) | a toggle switch — **default ON (green)** for every ED unless the seed data says otherwise for the selected Project |
| Last changed | `—` if never touched for this Project, else a mock `by Admin · 2d ago` |

Toolbar: search box (Sport/ED name), a Sport filter dropdown, an Availability filter (`All` / `Enabled` / `Disabled for this Project`), and per-Sport-group buttons `Enable all` / `Disable all` that toggle every ED under that sport for the currently selected Project only.

**Switching the Project selector must re-render every toggle to that Project's own state** — toggling an ED off for Project A must never affect Project B. Seed at least one ED that is disabled for one project and enabled for another, to make this visibly demonstrable without the user touching anything first.

---

## 5. Seed data

Ten in-built sports, chosen to exercise every Axis combination and both override and no-override cases.

| Sport | Sport Type | Category Type(s) | Axis A × B (default) | Example EDs (Gender · Category · Age Group · ED) |
|---|---|---|---|---|
| **Football** | Team | None | A1 Points × B1 Single value | Men · — · Senior · 11-a-side / Women · — · Senior · 11-a-side |
| **Badminton** | Individual | Match-Format-based (Singles, Doubles, Mixed Doubles) | A1 Points × B2 Nested units | Men · Singles · Senior · Men's Singles / Women · Doubles · Senior · Women's Doubles / Mixed · Mixed Doubles · Senior · Mixed Doubles |
| **Athletics** | Individual | Match-Format-based (Track, Field, Combined) | A2 Time × B5 Field rank *(default; overridden per ED below)* | Men · Track · Senior · **100m** (inherits default) / Women · Field · Senior · **Long Jump** — *override: A3 Distance × B3 Best-of-attempts* / Men · Combined · Senior · **Decathlon** — *override: A1 Points × B6 Aggregate legs* |
| **Swimming** | Individual | Age-based (Senior, Junior) | A2 Time × B5 Field rank | Men · — · Senior · 100m Freestyle / Women · — · Junior · 200m Butterfly |
| **Weightlifting** | Individual | Weight-based | A4 Mass × B3 Best-of-attempts | Men · –73kg · Senior · Snatch + Clean & Jerk / Women · –59kg · Senior · Snatch + Clean & Jerk |
| **Judo** | Individual | Weight-based | A1 Points × B2 Nested units | Men · –60kg · Senior · Men's –60kg / Women · –48kg · Senior · Women's –48kg |
| **Wrestling** | Individual | Weight-based **and** Match-Format-based (Freestyle, Greco-Roman — Greco-Roman restricted to Men) | A1 Points × B2 Nested units | Men · Greco-Roman –60kg · Senior · Men's Greco-Roman –60kg / Women · Freestyle –50kg · Senior · Women's Freestyle –50kg |
| **Table Tennis** | Individual | Match-Format-based (Singles, Doubles, Team) | A1 Points × B2 Nested units | Men · Singles · Senior · Men's Singles / Mixed · Team · Senior · Mixed Team |
| **Kabaddi** | Team | Age-based | A1 Points × B1 Single value | Men · — · Senior · Kabaddi Men's / Women · — · Senior · Kabaddi Women's |
| **Karate** | Individual | Belt-Rank-based **and** Match-Format-based (Kumite, Kata) | A1 Points × B2 Nested units *(Kumite)*; A6 Judged × B1 Single value *(Kata, override)* | Men · Kumite –67kg · Senior · Men's Kumite –67kg / Women · Kata · Senior · Women's Kata (override to Judged × Single value) |

Give **Athletics** the richest override state (at least 2 of its 3 seeded EDs override the sport default) to demonstrate the override badge and the edit-mode inheritance banner. Give **Football** zero overrides to demonstrate the pure-inheritance case.

Attach a mock Rulebook link to at least 6 of the 10 sports; leave the rest showing the "Not linked" empty state.

**Projects for Screen 4:** seed `Khelo Maharashtra 2026` and `State Inter-School Championship 2026`. For `State Inter-School Championship 2026`, disable Weightlifting's and Judo's Event Disciplines (age-appropriateness), and disable Athletics' Decathlon. Leave everything else enabled for both projects.

---

## 6. Behaviours to get right

1. **Axis A/B tooltips must show the exact definitions in §4 Step 3, word for word** — this is the single most important detail in the whole prototype. `B4 Progressive bar` must never be described as a live scoreboard.
2. Every Sport gets a unique, visible ID (`SPT-000N`) shown in the list, detail header, and breadcrumb.
3. Publishing or editing a Sport updates Screen 1's list **immediately**, no reload.
4. An Event Discipline's per-field Override toggle defaults OFF and cannot be saved ON with an empty value.
5. Editing a Sport's default Axis/Participant/Officiating values shows the inheritance-impact banner (§4.6), with real counts computed from that sport's EDs.
6. Category Type `None` clears and disables all other Category Type selections, and vice versa.
7. Duplicate (Gender, Category, Age Group, ED name) combinations are rejected at add-time with an inline message, not silently allowed.
8. The stepper blocks `Next` on invalid/incomplete required fields with inline messages — never a silently disabled button with no explanation.
9. On Screen 4, switching the Project selector re-renders every toggle to that Project's own independent state; toggling one Project's ED never touches another Project's state.
10. `Enable all` / `Disable all` per Sport-group only affects that Sport's EDs, for the currently selected Project.

---

## 7. Do NOT build

- Any backend, database, auth, or real file upload/persistence — the Rulebook "Upload PDF" is a fake filename chip
- Quota Allocation logic itself (how Participants-per-Side / Officiating counts actually gate registration) — those fields are captured and displayed, nothing more
- The Templates / win-condition-parameters screen — show it as a disabled/stub tab reading "Templates — configured in TMS at tournament creation" if you want a placeholder, nothing functional
- The actual TMS Create-Tournament flow — that's a separate module and out of scope here
- Reports, exports, or analytics
- Mobile app views — responsive down to tablet width is enough; phone is not required
