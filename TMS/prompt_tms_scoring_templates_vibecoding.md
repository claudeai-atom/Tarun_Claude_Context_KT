---
name: prompt-tms-scoring-templates-vibecoding
description: Paste-ready vibe-coding prompt (v0 / Base44 / Google Stitch) for a high-fidelity, frontend-only TMS Scoring Template Library prototype — adaptive per-Nature parameter editor across all 7 Axis B shapes, the match-level vs standings-level tiebreak split rendered as clearly separate panels, and a Nature-matched Template Picker used from Create Tournament. Derived from module_tms_scoring_templates.md.
metadata:
  type: project
---

> **How to use:** paste everything below the line into v0, Base44, or Google Stitch as a single prompt. Frontend-only, mock data, no backend. Derived from [[module-tms-scoring-templates]].

---

# Build a frontend-only prototype: TMS Scoring Template Library

Build a **high-fidelity, clickable prototype** for the Scoring Template Library inside a Tournament Management System (TMS). A **Template** is a saved, reusable set of win-condition rules (points to win a set, deuce rule, time limits, tiebreak mechanism) attached to a **Scoring Nature** (an Axis A × Axis B pair — *what* is measured and *how* it composes). The hard problem this prototype must solve is **navigational, not visual**: seven Axis B compositions require seven genuinely different parameter forms, and an admin configuring one must never be confused about which shape they're looking at, never see irrelevant fields from the other six, and never lose track of which sport/Nature they're building against. **Clear navigation and legible information architecture are the primary design goal here — more important than decoration.**

Visual style: **Linear or Vercel's dashboard** — dense, precise, neutral greys, one accent colour, generous pills/badges, no gradients, no illustrations, no hero sections. Use React + Tailwind. **Frontend only** — all data lives in memory as mock data (React state). No backend, no database, no auth, no real API calls. State may reset on refresh.

---

## 1. The domain in one paragraph

A **Scoring Nature** (Axis A × Axis B — e.g. "Points × Nested Units") is already defined per Event Discipline elsewhere in the platform (Sports Library / GMS) — this prototype **consumes** Nature as a given, it does not let the admin invent one. A **Template** takes a Nature and adds the concrete numbers underneath it: for a Nested-Units nature, that means points-to-win, win-by-margin, and best-of-N sets; for a Best-of-Attempts nature, that means number of attempts and countback rules — each Axis B value implies a **completely different form**. A Template also separately declares two different kinds of tiebreak: a **match-level tiebreak** (how one drawn result gets resolved, e.g. extra time + penalty shootout) and a **standings-level metric chain** (which metrics, in order, break a tie in a league table — feeding a tiebreaker cascade that lives elsewhere in TMS). Templates are saved to a reusable **Template Library**, keyed to their Nature, and picked (or configured fresh) when an admin adds an Event Discipline to a tournament.

---

## 2. Screens

Three screens/views, in this navigation order:

```
Template Library (List)  →  Create / Edit Template (Adaptive Editor)
Template Picker (embedded — reached from a mocked "Add Event Discipline" step)
```

### Screen 1 — Template Library (List)

A table of every saved template. Columns:

| Column | Notes |
|---|---|
| Template | Name (e.g. "BWF Badminton Singles"), with Sport name + icon underneath in muted text |
| Nature | A pill combining both axes, e.g. `A1 Points × B2 Nested Units`, plus a small **shape icon** (see §3.6 — the same icon must appear consistently on this list, the editor, and the picker so admins learn to recognise composition by shape, not just by reading text) |
| Match Tiebreak | short summary, e.g. `Extra Time + Shootout`, or `—` if the composition resolves on its own (e.g. Best-of-3 always produces a winner) |
| Standings Metric Chain | count, e.g. `3 metrics`, with the ordered list on hover |
| Used in | integer count of tournaments/Event Disciplines currently using this template |
| Status | `Active` / `Archived` |
| Updated | relative date |

Top bar: `+ New Template` primary button, search box (name/sport), filter dropdowns for **Sport** and for **Axis B shape** (using the same 7 shape icons as chips). Clicking a row opens the editor (Screen 2) in edit mode. A saved template must appear/update in this list **immediately**, no reload.

### Screen 2 — Create / Edit Template (Adaptive Editor)

This is the screen that must get the navigation right. Structure:

**Persistent context header, pinned at the top, never scrolls away:**
```
Template Library  >  New Template  >  [Sport icon] Badminton — A1 Points × B2 Nested Units
```
The Nature portion of this breadcrumb is not editable text — it is set once in §2.1 below and then locked, rendered as a coloured pill the admin can glance at from anywhere in the form to confirm what they're building.

**Left rail** (not a numbered linear stepper — sections can be revisited in any order once §2.1 is set): section list with a completion dot per section, current section highlighted:
```
1. Nature                    ●
2. [Shape-specific params]   ○
3. Match Tiebreak            ○
4. Standings Metric Chain    ○
5. Review & Save             ○
```
Section 2's label changes based on which Axis B was picked (e.g. "Set & Game Rules" for Nested Units, "Attempts" for Best-of-Attempts, "Threshold Progression" for Progressive Bar) — **never a generic label like "Parameters."**

**Section 2.1 — Nature**
Two dropdowns: Sport (mock list) → Event Discipline (filtered to that sport, mock list) — selecting an Event Discipline resolves its Nature (Axis A × Axis B) as **read-only**, shown as a large pill with the same plain-English sentence pattern used elsewhere in this platform, e.g. *"This sport's result is a Points total that composes as Nested units — points build into games, games into sets, sets decide the match."* Below it, a small `Advanced: pick Axis A/B directly` link for building a template not yet tied to a specific Event Discipline (rare path, keep it collapsed by default). Once a Nature is set, sections 2–5 unlock; before that, they are visible in the rail but disabled with a tooltip `Set a Nature first`.

**Section 2.2 — shape-specific parameter form.** Render **exactly one** of the seven forms below, chosen by the Nature's Axis B — never show fields from another shape, never show all seven at once:

- **B1 Single value:** Metric name + unit (e.g. "Goals"), Direction (segmented control: Higher wins / Lower wins, defaulted from Axis A), Precision (decimal places), "Is this a timed match?" toggle → reveals Duration (minutes) + Overtime periods (count + length) fields.
- **B2 Nested units:** A visual hierarchy builder — start with one level ("Point"), `+ Add level above` button to stack more (Game, Set...). Each level gets: level name, and either **"Points to win" mode** (points-to-win, win-by-margin, cap) for a leaf level, or **"Best of N sub-units" mode** (an odd number picker) for a level containing others. A `Deciding-unit override` toggle on the outermost level reveals an alternate rule set for the final decider (e.g. a 10-point tiebreak instead of a full set).
- **B3 Best-of-attempts:** Number of attempts (stepper), `Allow passing an attempt` toggle, Countback rule (ordered checklist: "Fewer failures at winning mark" then "Fewer failures overall" — draggable to reorder).
- **B4 Progressive bar:** Starting threshold (value + unit), Increment schedule (either a fixed step value, or a repeatable list of explicit heights for irregular progressions), Attempts per threshold (stepper), Elimination after N consecutive misses (stepper), `Allow passing to a later threshold` toggle, Countback rule (same draggable list pattern as B3, plus a final "Jump-off" fallback toggle).
- **B5 Field rank:** Metric name + unit + precision (same fields as B1's metric, reused visually so the admin recognises it), Dead-heat handling (segmented control: `Share the rank` / `Decimal tiebreak requires re-measurement`).
- **B6 Aggregate legs:** A repeatable, **reorderable** list of legs — each leg row expands to its own **mini version of this entire editor** (its own Nature picker + its own shape-specific form, nested one level, visually indented and in a slightly muted panel so it reads as "inside" the parent). Below the leg list: Aggregation Rule (segmented control: `Sum of raw values` / `Sum of converted points` / `Sum of ranks`); selecting `Sum of converted points` reveals a "Scoring Table" reference field (mock: a dropdown of named tables like "IAAF Combined Events Table" plus a `+ Custom table` option that's a no-op in this prototype).
- **B7 Direct outcome:** No numeric fields. Just a multi-select of applicable Reason Codes (`Submission`, `Forfeit`, `Disqualified`, `Retired`) and, if `Retired` is selected, a toggle `Retain partial score if available`.

**Section 2.3 — Match Tiebreak.** Rendered in a clearly bordered, distinctly labelled panel with a one-line explainer at the top: *"How does ONE match end if the score is level? This is separate from standings tiebreakers below."* Content depends on the shape: for B2/B3/B4/B5, show it **read-only and greyed** with the text "This composition always produces a result on its own — no separate tiebreak needed" (since best-of-N, best-of-attempts, and rank all self-resolve). For B1 and B6, show an editable tiebreak-mechanism builder: an ordered, addable list of steps from a fixed vocabulary (`Extra Time`, `Golden Point`, `Penalty Shootout`, `Sudden Death`, `Jump-off`, `Toss`), each with its own small parameter (e.g. Extra Time → periods × minutes). For B7, this section doesn't apply — show "Not applicable — this composition never produces a tie" and skip it in the rail.

**Section 2.4 — Standings Metric Chain.** A **separate, distinctly labelled panel** with its own one-line explainer: *"Which metrics break a tie in a league/group table — used only when Round Robin standings need separating, never for a single match."* An ordered, draggable list of `(metric, direction)` pairs built from whatever metrics this template's shape produces (e.g. a B2 badminton template offers "Games differential" and "Points differential"; a B1 football template offers "Goal difference" and "Goals scored"). `+ Add metric` appends a row; drag handles reorder; each row shows a small Higher/Lower direction pill.

**Section 2.5 — Review & Save.** A read-only summary of every section above, each with a jump-back link. A live plain-English paragraph assembled from the actual configured values, e.g.: *"Badminton Singles: first to 21 points (win by 2, capped at 30) wins a game; first to win 2 of 3 games wins the match. No match tiebreak needed. Standings ties break by games differential, then points differential."* Template Name input (required, e.g. "BWF Badminton Singles") and a `Save to Library` primary button.

### Screen 3 — Template Picker (embedded)

Build a minimal mocked **"Add Event Discipline"** step (2–3 fields: Sport, Event Discipline — enough to resolve a Nature, nothing more; this is a stub standing in for the real Create Tournament flow, not a full rebuild of it) that, once an Event Discipline is chosen, reveals a **Template Picker** panel:

- Header states the resolved Nature as a pill, identical style to Screen 2's context header.
- A list of existing saved templates **filtered to only those matching this Nature** — each shown as a compact card (name, one-line plain-English summary, "Used in N tournaments"), radio-selectable.
- If zero templates match, show an empty state: *"No saved templates for A1 Points × B2 Nested Units yet."* with a `Configure New Template` button that opens Screen 2 pre-filled with this Nature already locked.
- A `Configure New Template` option is always available even when matches exist, for a one-off variant.
- Attempting to force a **mismatched** template in (simulate via a hidden test control or a deliberately-included mismatched template in seed data that's visible but disabled) must render **disabled with the reason stated**: *"Built for A2 Time × B5 Field Rank — doesn't match this Event Discipline's A1 Points × B2 Nested Units."* Never silently hide a mismatched template; show it disabled with why.

---

## 3. Seed data

Seven templates, one per Axis B shape, chosen so every shape-specific form in §2.2 is exercised, plus one template demonstrating an optional "early win" feature on top of its base shape.

| Template | Sport / ED | Nature | Key configured values |
|---|---|---|---|
| **BWF Badminton Singles** | Badminton — Men's Singles | A1 Points × B2 Nested units | Point: n/a (rally point system) → Game: 21 pts, win by 2, cap 30 → Match: best of 3 games. No match tiebreak (self-resolving). Standings chain: Games differential, then Points differential. |
| **FIFA Match Rules — League** | Football — Men's Senior | A1 Points × B1 Single value | Metric: Goals, higher wins, 90 min (2×45). Match tiebreak: `Extra Time (2×15 min)` → `Penalty Shootout` — **shown but explicitly noted as inactive for League format** (draws stand in this format; the mechanism is still declared on the template, just not triggered — this demonstrates the Format-vs-Template boundary from the spec). Standings chain: Goal difference, then Goals scored. |
| **Olympic High Jump** | Athletics — Men's High Jump | A3 Distance × B4 Progressive bar | Start 2.00m, increment 3cm, 3 attempts per height, eliminated after 3 consecutive misses, passing allowed. Countback: fewer failures at winning height, then fewer failures overall, then Jump-off. |
| **Olympic Weightlifting** | Weightlifting — Men's –73kg | A4 Mass × B6 Aggregate legs | Leg 1 "Snatch" (A4 Mass × B3 Best-of-attempts, 3 attempts, best valid) + Leg 2 "Clean & Jerk" (same shape). Aggregation: Sum of raw values (Total kg). |
| **Olympic 100m Freestyle** | Swimming — Women's 100m Freestyle | A2 Time × B5 Field rank | Metric: Time, lower wins, precision 0.01s. Dead-heat: Share the rank. |
| **Men's Decathlon** | Athletics — Men's Decathlon | A1 Points × B6 Aggregate legs | 10 legs (100m, Long Jump, Shot Put, High Jump, 400m, 110H, Discus, Pole Vault, Javelin, 1500m), each its own Nature (Time or Distance). Aggregation: Sum of converted points, Scoring Table = "IAAF Combined Events Table." |
| **Amateur Boxing — 3 Rounds** | Boxing — Men's –63kg | A1 Points × B2 Nested units | Round: 10-point-must scoring (mock as a simple "Judge Score" leaf) → Match: best of 3 rounds' aggregate judge score. **Early win condition (extra feature on B2):** a toggle group under the level builder — `Enable early match termination` reveals a checklist (`Knockout`, `Technical Knockout`, `Referee Stops Contest`) — when any occur, the bout ends immediately regardless of the round tally. Standings chain: n/a (Boxing is single-elimination only in this seed, so show the Standings Metric Chain section collapsed/empty with the note "Not used — this Event Discipline never runs Round Robin"). |

Seed **one mismatched template** for the Picker demo: attach the "Olympic 100m Freestyle" template (A2×B5) to a mocked Event Discipline whose actual Nature is A1×B2, so Screen 3's disabled-with-reason state is directly visible without the user configuring anything first.

---

## 4. Behaviours to get right

1. **Only one shape's form renders at a time**, chosen by the locked Nature — never show fields from more than one of the seven §2.2 forms simultaneously, and never show a generic unlabelled "parameters" section.
2. **The context header/breadcrumb showing the current Nature is pinned and always visible** while configuring a template — this is the single most important navigation guarantee in the prototype.
3. **Match Tiebreak and Standings Metric Chain are visually and physically separate panels**, each with its own one-line explainer distinguishing them — a user must never be able to confuse "how does this match end" with "how do standings break a tie."
4. B2/B3/B4/B5 render the Match Tiebreak section **read-only with an explanation**, not as an empty editable form the admin might think they forgot to fill in.
5. B7 skips the Match Tiebreak section from the rail entirely rather than showing a disabled empty one.
6. The **same 7 shape icons** appear consistently across the List (Screen 1), the Editor's rail/header (Screen 2), and the Picker (Screen 3) — an admin should be able to recognise "this is a Nested Units template" by icon alone before reading any text.
7. B6's leg editor **nests a smaller version of the same editor pattern** (its own Nature pill, its own shape-specific form) rather than inventing a different UI for "a leg" — reinforces that a leg is just another Nature+Template underneath.
8. The Review & Save plain-English paragraph (§2.5) is **assembled live from actual entered values**, not a static string — changing an earlier section updates the paragraph.
9. Editing a saved template and changing its Nature-independent values (e.g. points-to-win) should **not** be possible to save with the Nature itself changed — Nature is locked once set in §2.1, editable only via the Advanced escape hatch, never silently.
10. Saving a template updates Screen 1's list **immediately** and makes it selectable in Screen 3's picker without a reload.
11. A mismatched template in the Picker renders **visibly, disabled, with the mismatch reason stated** — never silently filtered out with no trace it exists.

---

## 5. Do NOT build

- Any backend, database, auth, or real persistence
- The actual Round Robin standings engine or match-scoring entry screens — this prototype stops at "a Template is configured and picked," not at "a match gets scored"
- The full Create Tournament flow — Screen 3's "Add Event Discipline" step is a deliberately minimal stub, not a rebuild of the real multi-field cascade
- Real IAAF/official scoring-table math for B6's "sum of converted points" — a mock reference name is enough, no actual conversion formula needs to compute
- Reports, exports, or analytics
- Mobile app views — responsive down to tablet width is enough; phone is not required
