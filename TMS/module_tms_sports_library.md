---
name: module-tms-sports-library
description: TMS/GMS PRD deliverable — the Sports Library master-data schema (GMS column headers), the Scoring Nature Axis A/B logic definitions the scoring engine builds against, the sport-default + per-Event-Discipline override model, and the Master Admin panel spec for authoring a Sport end-to-end so it flows correctly into TMS.
metadata:
  type: project
---

# Sports Library — GMS Master Data & Master Admin Panel
**PRD Section — V1 (2026-08-24) · Rev 2026-10-04 (Category Type step re-analysis)**

> **Rev 2026-10-04 summary** — (1) Age is **not** a Category Type; it is a mandatory, separate dimension: every category resolves to exactly one Age Group, and "Open" is an Age Group with a min/max cap. (2) Category Type enum is now {Format-based, Weight-based, None}; Belt-Rank dropped for v1 (not applicable to any tournament flow); "Match-Format-based" renamed **Format-based**. (3) **Mixed** is a Gender value only — removed from Sport Type; Mixed Doubles = Doubles Format value × Gender Mixed. (4) Participants per Side renamed **Participants per Entry**, now keyed to the Format value (or Sport, when no Format type) and the per-ED override is removed; Participant Nature (Single/Pair/Team) becomes derived. (5) The "Category Type templates" shared master never existed and is removed. (6) Rubber/tie structure, quota, roster size and age reference date are explicitly out of scope (§1).
>
> **Rev 2026-10-04 (b)** — Sport Type values are now **Individual / Team / Pair** (Mixed removed) and the type is **associated with each Format category** (Badminton: Singles = Individual, Doubles = Pair; Football 11v11 = Team, 11). This replaces the separate Participant Nature / Participants-per-Entry step: Individual = 1 and Pair = 2 are fixed, only Team takes a number. **Step 4 loses its participant half; the Officiating half stays but is parked** pending the ATOM-roles decision (O11). With Category Type = **None**, the type and count stay at **Sport level**.
>
> **Rev 2026-10-04 (c) — Step 3 and Step 5 changed after the Event Disciplines screen review.** (1) **Scoring Nature is no longer "sport default + per-ED override".** Step 3 now lets the admin add **several Scoring Natures (Axis A × Axis B pairs)** to a sport, and each Event Discipline is **associated with exactly one** of them. A sport can therefore have many Axes, one per kind of event. There is no default and no override toggle. (2) **A sport has one Category Type**: Format, Weight, or None (single-select, not multi). The Event Discipline screen therefore has one Category dropdown, which lists the categories with a **Sport Type capsule tag**. (3) **ED code is auto-generated** as `ED-<name>-<sequence>` and is unique per ED. (4) The Event Discipline screen is five independent fields on one row (ED name, Gender, Age Group, Category, Scoring Nature) with a table below that shows a derived **Participants per entry** column. (5) The stepper hides the parked **Officiating** step for this phase, so the UI shows five steps. (6) Every step's exit button is **Save & Exit**. (7) Belt Rank UI is ignored (parked).
*Answers [[module-tms-scoring]] §7 N-1 (Scoring Nature ownership) and fills the `[[module-tms-sports-library]]` wiki-link that [[module-tms]] (line 27) and [[module-tms-scoring]] (§6) have referenced without a target.*

---

## 1. Scope of This Section

This section specifies **what GMS must master about a Sport** for TMS to run a tournament against it correctly, **what each Scoring Nature (Axis A × Axis B) combination structurally requires** of the scoring engine, and **the Master Admin panel** — the Sports Library — where this data is authored.

**Governing principle — P1: GMS masters the shape, TMS configures the numbers.** Anything true of a sport *regardless of which tournament it's played in* (what it measures, how results compose, roughly how many compete per side) is GMS master data. Anything that varies *per tournament* (points to win a set, tie-break method, draw format) is TMS configuration. Section 2 and the "out of scope" list below exist to keep that line from drifting — it drifted in the discarded pre-2026-08-20 scoring spec (see [[module-tms-scoring]] §1) and is the single most common way this kind of taxonomy rots.

**Out of scope here (confirmed 2026-08-24):**
- **Win-condition parameters** — points to win a set, deuce rule, time per period, sudden-death trigger. Set up in TMS **when Sport + Category + Event Discipline are selected** at tournament creation, not stored in GMS. See §3.4.
- **Tie-break / countback rules** — defined in TMS at tournament creation. Interacts with, but does not replace, the already-locked Round Robin cascade in [[module-tms-scoring]] §3 (Points → H2H mini-table → template metric chain → Fair Play → Toss); a sport-specific tie-break configured here is what step 3 of that cascade reads.
- **Quota Allocation logic, quota and roster size** — quota and roster size are managed in **ATOM at sporting-project creation**, per event requirement. The Sports Library owns only the rules that do not change between events (Participants per Entry, Officiating Requirement). How these gate registration/staffing is a downstream feature, undesigned.
- **Rubber / tie structure** (a team tie composed of several individual matches, e.g. Thomas Cup, Davis Cup) — **TMS scope** (confirmed 2026-10-04), not Sports Library.
- **Age reference date** (age "as of" date) — set per tournament/project, not in the Sports Library.
- **Format Structure** (pools, heats, straight knockout) — the same sport can legally run different formats in different tournaments; this is a TMS tournament-configuration choice, filtered by legal-formats-per-nature (see [[module-tms-scoring]] §2.4), not GMS master data.

---

## 2. GMS Master Data Schema — Sports Library

### 2.1 Field inventory

Reconciles the field list already named in [[module-tms]] (line 27) — `Sport, Sport Discipline, Event Discipline, Age Group, Gender, Participant Nature, Scoring Nature, Sport Type, Sport Category, Olympic Flag, Rules, Templates` — against what this PRD adds: an explicit **Category Type** mechanism, a **Participants-per-Entry** count, and an **Officiating Requirement** group. Nothing below invents a parallel field where an existing one already does the job.

| # | Field | Level | Type | Default / Override | Required | Notes |
|---|---|---|---|---|---|---|
| F1 | **Sport Name** | Sport | Text, unique | — | Yes | e.g. "Badminton" |
| F2 | **Sport Code** | Sport | Short code, unique | — | Yes | Integration/reporting identifier |
| F3 | **Olympic Flag** | Sport | Boolean | — | Yes | Existing field, unchanged |
| F4 | **Sport Type** | Sport (declared set) and Format category (selected value) | Enum: Individual / Pair / Team | At Sport: multi-select of the types the sport supports. At category: single value, must be in the Sport's set. No ED override. | Yes | **Rev 2026-10-04 (b): "Mixed" removed** (collided with Mixed *gender*, F15) **and "Pair" added.** The type is **associated with each Format category** — Badminton: Singles = Individual, Doubles = Pair; Football 11v11 = Team. It *is* the participation nature, so the separate Participant Nature step is eliminated. Validation: every category's type ∈ the Sport's declared set, and every declared type has ≥1 category. **Assumption (declared set vs derived read-only) — see O12.** |
| F5 | **Sport Discipline** | Sport (grouping) | Text/Enum, sport-scoped | — | No | Existing field. **Not a Create-Tournament cascade step** — [[module-tms-sport-taxonomy-cascade]] dropped it as a picker on 2026-08-05, folding its role into Sport Category (F6) for sports like Athletics. Retained here only as an optional internal grouping/reporting attribute. **Flag:** [[module-tms-tournament-listing-and-view]] still shows Sport Discipline in its breadcrumb order — that doc predates or missed the 2026-08-05 revision and needs reconciling; not resolved in this document. |
| F6 | **Category Type** | Sport | **Single-select** (Rev 2026-10-04 c): Format-based / Weight-based / None | — | Yes (may resolve to None) | **New in this PRD.** Formalizes what [[module-tms-sport-taxonomy-cascade]] called "Sport Category means something different per sport" into an explicit typed field. **Rev 2026-10-04:** Age-based removed (Age is a mandatory separate dimension, F17); Belt-Rank-based dropped for v1; "Match-Format-based" renamed **Format-based** because its values (Singles, Doubles, Freestyle, Greco-Roman, Foil, Relay…) are formats/variants, not only match formats. |
| F7 | **Sport Category values** | Sport | List, per selected Category Type | — | Conditional | The actual values (Singles/Doubles; -60kg/-66kg…). §2.2. |
| F8 | **Participant Nature** | — | — | **Merged into F4 (Rev 2026-10-04 b).** Sport Type (Individual / Pair / Team) at the category *is* the participation nature. | — | No separate field, step, or per-ED override. |
| F9 | **Participants per Entry** | Format category (or Sport, when Category Type = None) | Integer | **Derived for Individual (1) and Pair (2); entered only for Team.** No per-ED override. | Yes | Renamed from "Participants per Side" (the 100m has lanes, not sides; a relay is four people in one entry). Football 11v11 = 11; ODI Cricket = N; a 4×100 relay = Team, 4. **Playing count only**; quota and roster size are ATOM (§1). UI: show the derived count on every category row (e.g. "Pair · 2 per entry") for clarity. |
| F10 | **Scoring Natures (list)** | Sport | List of (Axis A, Axis B) pairs; Axis A from §3.1, Axis B from §3.2. B6 pairs also carry the leg list and aggregation rule. | **No default and no override.** Each ED is associated with exactly one pair from this list. | Yes (at least one) | **Rewritten Rev 2026-10-04 (c).** Previously F10/F11 were a single sport-level Axis A/B default with per-ED override ([[module-tms-scoring]] §6). Now a sport holds many pairs (Athletics: A2×B1 for 100m, A3×B4 for High Jump) and each ED picks one. |
| F11 | **Axis A / Axis B per ED** | Event Discipline | One pair chosen from F10 | Required on every ED | Yes | The ED shows the pair as "A1 * B1". It cannot be a pair that is not in the sport's list. |
| F12 | **Officiating Requirement (default)** | Sport, ED-overridable | List of (Role Type, Min count, Max count) | Default at Sport, override per ED | Yes | Decision: "Role types and upper and lower count is scope of ATOM/GMS in Quota allocation." Overridable per ED because e.g. Athletics field events need different officiating from track. |
| F13 | **Rules** | Sport | Document/reference link | — | No | Existing field. Out of scope to design further here. |
| F14 | **Templates** | Sport | Reference | — | No | Existing field. Out-of-scope win-condition parameters (§1) are the eventual content of a Template; the Template *slot* is acknowledged here, not designed. |

### 2.2 Cascade-level fields (per [[module-tms-sport-taxonomy-cascade]])

These are not standalone Sport-level attributes — they are the live cascade GMS resolves at Event-Discipline-creation time, filtered by every prior selection:

| # | Field | Cascades under | Notes |
|---|---|---|---|
| F15 | **Gender** | Sport | Options = genders GMS has configured for this sport (Men/Women/Mixed). **Mixed lives here only** (Rev 2026-10-04) — Mixed Doubles = Doubles Format value × Gender Mixed. |
| F16 | **Sport Category value** | Sport + Gender | Drawn from F7, filtered to what's valid for this Gender (rules out e.g. Greco-Roman + Women) |
| F17 | **Age Group** | Sport + Gender + Sport Category | **Mandatory and separate — decided 2026-10-04 (closes O1).** Every category resolves to exactly one Age Group; "Open" is an Age Group with min and max age, not an absence of one. Age is never a Category Type. Min and Max are both required (Open uses a high default cap). Groups come from the shared global master or are **sport-specific**, tagged as such, with a **promote-to-master request**. |
| F18 | **Event Discipline** | Sport + Gender + Sport Category + Age Group | The leaf node TMS actually attaches dates/config to. Carries an auto-generated **ED code** (`ED-<name>-<sequence>`, unique per ED), one **Scoring Nature** from F10 (F11), and the read-only Participants per Entry from its category. No overrides (Rev 2026-10-04 c). |

GMS must store only the Gender × Sport Category × Age Group × Event Discipline combinations that are actually valid per sport (per [[module-tms-sport-taxonomy-cascade]]) — TMS never assumes a cross-product is valid, and neither does this schema.

### 2.3 Entity diagram

```
Sport (F1–F14: incl. Sport Type set, Category Type, Scoring Natures list (F10),
       Officiating default)
 │     (Category Type = None → Sport Type + Participants per Entry live here)
 │
 ├─ Age Groups (F17) — mandatory; global master or sport-specific
 │
 ├─ Sport Category values (F7) — Format values and/or Weight classes
 │    └─ Format value → Sport Type (F4) + Participants per Entry (F9)
 │       Weight classes inherit the type of their scope (sport or Format value)
 │
 └─ Event Discipline (F15–F18 cascade: Gender → Sport Category → Age Group → ED)
      └─ associated with: one Scoring Nature from the sport's list (no override)
         read-only: Participants per Entry (from category) · auto ED code
```

---

## 3. Axis A / Axis B — Logic Mapping

This section turns the taxonomy already locked in [[module-tms-scoring]] §2 into the concrete contract the Sports Library and the scoring engine build against. **The definitions below are the canonical ones from that document — not the looser working definitions used earlier in this thread's chat discussion**, which is corrected explicitly in §3.3.

### 3.1 Axis A — what raw quantity is recorded, and which direction wins

| | Nature | Direction | Examples |
|---|---|---|---|
| A1 | Points | higher better | Football, Basketball, Tennis, Volleyball |
| A2 | Time | **lower better** | Athletics track, Swimming, Cycling TT |
| A3 | Distance | higher better | Long jump, Javelin, Shot put |
| A4 | Mass | higher better | Weightlifting, Powerlifting |
| A5 | Count | declared per metric | Archery hits (higher), show-jumping faults (**lower**), golf strokes (**lower**) |
| A6 | Judged | higher better | Gymnastics, Diving, Figure skating — needs its own rubric sub-model (e.g. difficulty + execution), not a plain comparator |
| A7 | None | — | Outcome-only; result is a winner, nothing is measured |

Direction is a **declared property per metric**, never an assumption — a hardcoded higher-wins comparator silently ranks Time/faults/strokes backwards. This is [[module-tms-scoring]] D1.

### 3.2 Axis B — how raw values compose into a result

| | Composition | Shape | Examples |
|---|---|---|---|
| B1 | Single value | One number per participant/side | 100m, shot put final mark, **and a match's final score total** — see §3.3 |
| B2 | Nested units | A hierarchy that bubbles up (sets → games → points); win the units, not the raw total | Tennis, Volleyball, Table Tennis |
| B3 | Best-of-attempts | N independent attempts; the best valid one counts | High jump, Javelin, Weightlifting |
| B4 | Progressive bar | **Success/failure against a rising threshold, plus countback** — not a live-accumulating scoreboard | High jump, Pole vault |
| B5 | Single metric, whole field | A whole field of N participants ranked in one event; no "vs" | Athletics finals, Swimming heats, Cycling road race |
| B6 | Aggregate legs | Result composes across stages, which may carry **different** leaf natures each | Relays, Triathlon, Decathlon |
| B7 | Direct outcome | No measurement; winner declared by rule | Submission, forfeit, walkover |

**B2 vs B6 — both recurse, differently.** B2 is homogeneous (every set is scored like every other set). B6 is heterogeneous: each leg carries its own leaf nature and they need not match (Triathlon = three A2/B1 legs summed as time; Decathlon = ten legs spanning A2 and A3, each converted through a points table before summing). B1, B3, B4, B5, B7 are leaves and terminate; only B2 and B6 recurse.

### 3.3 Correction to this thread's earlier working definition — and its effect on the Nature Matrix sheet

Earlier in this thread, **B4 "Progressive bar" was used to mean a continuously-accumulating live scoreboard** (Football, Basketball, Handball, Hockey, Kabaddi, Rugby, Fencing, Cycling Points Race were placed there), and the Google Sheet Nature Matrix (`Nature Matrix` tab, cells C14/G14) was filled on that basis.

**That is not what B4 means in the locked taxonomy.** B4 is specifically the *rising-threshold-with-countback* shape (High Jump/Pole Vault: bar rises each round, pass/fail per height, elimination by consecutive misses). A team sport's final score — however it accumulates in real time during play — is still, structurally, **one final number per side**. That is **B1 (Single value)**, the same shape as a 100m time or a shot put mark; the fact that it climbs live during the match is scoring-*UI* behavior, not a distinct composition category.

**Net correction:** Football, Basketball, Handball, Hockey, Kabaddi, Rugby, Netball, Fencing, and Cycling – Points Race are **A1/A5 × B1**, not `× B4`. The sheet's C14/G14 cells should move to C11/G11 (Axis A1/A5 × B1 Single value). **Not yet applied to the sheet — flag before next edit there.**

### 3.4 Derived properties — never declared twice

These follow mechanically from the declared (Axis A, Axis B) pair and must not be stored as separate fields that could drift out of sync:

| Derived property | Rule |
|---|---|
| Participant arity (structural, not F9's headcount) | B5 → N-participant event; every other composition → 2-sided |
| Comparator | Direction per metric, defaulted from Axis A, overridable per metric |
| Draw/dead-heat admissible | A7 & B7 → only where format permits a draw; B5 → dead heats always possible; B1–B4, B6 → possible whenever values are equal |
| Legal formats | B5 excludes bracket and Round Robin pairing; A7 & B7 exclude every metric-based tie-break step |
| Where win-condition parameters (§1, out of scope) attach | Inside the Template (F14) beneath a declared nature — a template is a nature with concrete parameters ("best of 5 sets to 25, win by 2"); many templates per nature, one nature per template |

### 3.5 Freeze point

Per [[module-tms-scoring]] §2.6: nature is resolved from the ED **when a tournament's event is created**, and snapshotted onto that event. Editing an ED's nature in the Sports Library afterward must never retro-change matches already scored. This PRD does not change that decision; the Sports Library is simply where the value being snapshotted is authored.

---

## 4. Master Admin Panel — Sports Library

### 4.1 Purpose and placement

The Sports Library is a **Master Admin panel** (ATOM/GMS layer, not TMS) where a platform admin defines a new Sport — or a new Event Discipline, Category value, or Officiating role — with every field in §2, so that it flows correctly into the TMS Create-Tournament cascade ([[module-tms-sport-taxonomy-cascade]]) and the scoring engine builds the right contract for it from day one.

- **FR-SL-01** — TMS shall never write to the Sports Library. It is read-only from TMS's perspective, consumed exclusively through the cascade (F15–F18) and the values each ED carries (Scoring Nature, Participants per Entry).
- **FR-SL-02** — Every field added to the Sports Library in a future release shall have an explicit default so existing Sports do not silently become invalid.

### 4.2 Screens

```
Sports Library
 ├─ Sports (list)
 │   └─ Sport Detail
 │        ├─ Basic Info (F1–F4)
 │        ├─ Age Groups (F17) — mandatory
 │        ├─ Category Types & Values (F6–F7)
 │        ├─ Scoring Natures list (F10)
 │        ├─ (Participation is set on each Format category — no separate step)
 │        ├─ Officiating default (F12)  [PARKED — step hidden this phase]
 │        └─ Event Disciplines (list, F15–F18, each tied to one Scoring Nature)
 └─ Shared masters
     ├─ Age Groups (global list, reused across sports; receives promote-to-master requests)
     └─ Officiating Role Types (global list, reused across sports)
```

- **FR-SL-03** — **Sports (list)** shall show Sport Name, Sport Type, Category Type(s), Olympic Flag, Event Discipline count, and Status (Active/Inactive).
- **FR-SL-04** — **Add Sport** shall be a single guided form covering F1–F4, in this order: Name → Code → Sport Type → Olympic Flag. Category Types, Scoring Nature default, Participant defaults, and Officiating default follow as subsequent steps/sections of the same Sport Detail screen (not a separate wizard) — consistent with the "one screen, not a wizard" pattern already used for the BMS permission editor ([[module-bms-rbac-prd-section]] FR-RB-05).

### 4.3 Category Types & Values

- **FR-SL-05** — Category Type shall be a **single-select** of {Format-based, Weight-based, None} (Rev 2026-10-04 c: a sport has one Category Type, not several). With **None** (decided 2026-10-04), the Sport Type (single value) and, for Team, the Participants per Entry number are captured **at Sport level**; no Format category is forced. **None never removes Age**: Age Group (FR-SL-09) applies to every sport. Unchecking a type that already holds values shall require confirmation, since its values are discarded.
- **FR-SL-06** — For **Format-based**, the admin defines a flat value list (Singles, Doubles, Freestyle, Greco-Roman…), each associated with a **Sport Type** (Individual / Pair / Team), the Genders and Age Groups it applies to. Individual = 1 and Pair = 2 participants per entry are fixed; Team requires an entered number (F9). **Gender rule, enforced structurally:** Mixed is valid only with Pair or Team categories — Mixed × Individual is rejected (replaces the manual exclusion in [[module-tms-sport-taxonomy-cascade]]). Mixed Doubles = Doubles (Pair) × Gender Mixed.
- **FR-SL-07** — For **Weight-based**, the admin defines value ranges (min, max, label) **per Gender and per Age Group** — weight classes are not shared across sports, gender, or age. Each weight category also carries a **Sport Type** (inherited from the sport when it has only one; otherwise picked on the row), shown as a capsule tag. Proposed validations: within each Gender × Age Group partition, gaps and overlaps are hard errors; an open-ended top class (e.g. +100 kg) must be possible; boundary inclusivity needs one stated convention; the Age Group dropdown offers only this sport's age groups, and deleting an age group referenced by weight rows is blocked, not cascaded.
- **FR-SL-08** — *Removed 2026-10-04.* Belt-Rank-based is out of v1 (not applicable to any tournament flow).
- **FR-SL-09** — **Age Group is mandatory for every sport and every category** (closes O1). The admin selects from the **shared global Age Group master** or adds a **sport-specific** group (tagged "Sport-specific"), which can be submitted as a **promote-to-master request**. Each group is a **label plus an independent required Min and Max age** (the label, e.g. "U14", is only a tag; the range is what counts); "Open" is an Age Group with a min and max cap. **Overlapping ranges are allowed** — no overlap validation (O10). The checkbox selection of master groups and the added-groups table must be one source of truth (no group in one and not the other).
- **FR-SL-10** — *Reversed 2026-10-04 (c).* A sport has **exactly one Category Type** (Format, Weight, or None). The earlier rule allowing Weight **and** Format together (Wrestling styles) is removed, and with it the "Format column on weight rows" and the two-dimension cascade. **Consequence to confirm (O14):** a sport whose events are both style and weight (Wrestling Freestyle/Greco-Roman, Karate Kata/Kumite) must carry the style in the ED name or as separate sports; the library will not stop an ED naming "Greco-Roman" from picking a Freestyle-only weight class.

### 4.4 Scoring Nature, Participant, and Officiating defaults

- **FR-SL-11a-new** — *Added 2026-10-04 (c).* Step 3 shall let the admin **add one or more Scoring Natures** to the sport (F10), shown as a list. At least one is required. Duplicate pairs are not allowed (**proposed**). A Scoring Nature that Event Disciplines use cannot be deleted or changed (**proposed**, O13).
- **FR-SL-11** — Each Scoring Nature (F10) shall be set via two single-select dropdowns using exactly the §3.1/§3.2 enums — no free text, no sport-specific vocabulary (this is the exact failure mode [[module-tms-scoring]] §1 discarded the old model over). **Amended 2026-09-17 — see [[module-tms-scoring-axis-guardrails]] §2/§2.3**: the two dropdowns cross-filter live against the Axis A×B legality matrix (invalid combinations, e.g. Axis A = None with Axis B ≠ Direct outcome, are unselectable, not merely discouraged), (The ED-level override picker no longer exists: the ED picks from the sport's Scoring Natures list, which already contains only legal pairs.)
- **FR-SL-11a** — When Axis B = **B6 (Aggregate legs)** is selected, Axis A (F10) is disabled and shown as "Defined per leg" rather than forced to a value — the parent ED's Axis A has no independent meaning when legs each carry their own Nature. **Added 2026-09-17 — see [[module-tms-scoring-axis-guardrails]] §2.2/G-3.** Not yet reconciled with FR-SL-12 below, which still names F10/F11 as a flat pair for the B6 case.
- **FR-SL-12** — Setting Axis B to **B6 (Aggregate legs)** shall require the admin to declare an **ordered list of leg natures** (each its own Axis A/B pair) and an aggregation rule (sum of times / sum of converted points / sum of stage ranks) — per §3.2's B6 definition. This is the one composition that cannot be captured by a flat Axis A/B pair alone.
- **FR-SL-13** — *Rewritten 2026-10-04 (b).* There is **no separate participant step**. Sport Type (F4) is chosen on each Format category (or at Sport level when Category Type = None) and drives Participants per Entry (F9): Individual = 1, Pair = 2 (both read-only), Team = required number (Football 11, ODI Cricket N). The derived count shall be displayed on every category row. Weight classes inherit the sport's Sport Type; when a sport declares more than one type, each weight row must pick a type. The Sport Type is shown as a capsule tag wherever categories are listed. Playing count only; quota and roster size are ATOM.
- **FR-SL-14** — **[PARKED 2026-10-04 — see O11]** Step 4 keeps the Officiating half (renamed "Officiating"); whether role types come from ATOM roles or stay Sports-Library-independent is undecided. Officiating Requirement (F12) shall be a repeatable row of (Role Type — selected from the shared global Officiating Role Types master, §4.2 — Min count, Max count). Min/Max must satisfy Min ≤ Max; Max is nullable (uncapped).

### 4.5 Event Discipline authoring (association, not override)

- **FR-SL-15** — *Rewritten 2026-10-04 (c), from the Event Disciplines screen ("Add Event Discipline (Mini-Cascade)").* The form has five required fields on one row: **Event Discipline name** (typed), **Gender**, **Age Group**, **Category**, **Scoring Nature (Axis A * Axis B)**, and an **Add** button. The fields can be filled in any order; each dropdown shows only values that still make a valid combination with what is already chosen, so an invalid combination can never be selected. Category is hidden when the sport's Category Type is None.
- **FR-SL-16** — *Rewritten.* **Category** is one dropdown listing the sport's categories (Format categories or weight categories, never both), each with a **Sport Type capsule tag** (Individual / Pair / Team). **Scoring Nature** lists only the Scoring Natures added in Step 3 (shown as "A1 * B1"). There is no default and no Override toggle: the ED is **associated** with one Scoring Nature.
- **FR-SL-17** — *Rewritten.* The **ED code** is generated automatically as `ED-<name>-<sequence>` (name token per O15) and is **unique per ED**. It is read-only and never changes after creation (**proposed:** a deleted ED's code is not reused).
- **FR-SL-18** — *Rewritten.* The ED table below the form shows: **Discipline** (name + ED code), **Gender**, **Age**, **Category** (with Sport Type capsule), **Scoring Nature** (e.g. "A1 * B1"), **Participant(s)** (derived, read-only, worded "Individual · 1 per entry", not "1/side"), and **Action** (edit, delete). The "overridden" badge is removed.
- **FR-SL-19** — Duplicate prevention: the exact same (Gender, Sport Category, Age Group, Event Discipline name) combination cannot be added twice under one Sport — carried over unchanged from [[module-tms-sport-taxonomy-cascade]].

### 4.6 Validation

- **FR-SL-20** — The Sports Library shall never allow a Gender × Sport Category × Age Group combination that was ruled invalid at the Category definition step (§4.3) to be selectable when adding an Event Discipline. Invalid combinations are prevented at authoring time, not merely un-offered downstream in TMS.
- **FR-SL-21** — A Sport cannot be marked Active (selectable in TMS's Create Tournament Sport picker, per [[module-tms-sport-taxonomy-cascade]] step 2) until it has Sport Type, at least one Scoring Nature, and at least one Event Discipline, with every Event Discipline associated with a Scoring Nature. TMS must never encounter an ED with no scoring nature.
- **FR-SL-22** — Deactivating a Sport or Event Discipline already in use by a live tournament shall not retro-affect that tournament (consistent with the freeze point, §3.5) — it only prevents new tournaments from selecting it.

### 4.7 Bulk CSV import — PLANNED, NOT V1 (added 2026-10-04)

Full detail, file formats, validations and acceptance criteria are in `module_tms_sports_library_dev_spec.md` §15. Requirements in short:

- **FR-SL-23** — An admin shall be able to **create a sport or add Event Disciplines to an existing sport** by uploading CSV files. **Everything an ED needs (age groups, categories, Scoring Natures) is created in the same import.** One format serves both cases: a zip of CSV files, where `sport.csv` present means "create a new sport" and absent means "add to the chosen existing sport".
- **FR-SL-24** — Import shall be **all or nothing**: any error means nothing is created.
- **FR-SL-25** — Import shall run the **same validation rules** as the screens (shared engine). It is **create-only**, shall not publish (a new sport lands as **Draft**), and is **Master Admin only** with a log of every import.
- **FR-SL-26** — A **downloadable template** shall be provided, with headers, examples and allowed values, and a template version.
- **FR-SL-27** — The ED code and participants per entry are **never in the file**. The system generates and derives them. Aggregate legs (B6) are not supported in the file.
- **FR-SL-28** — **V1 constraint for scalability:** all Sports Library rules shall sit in one shared validation service, and each create operation shall be callable inside a transaction, so import can be added without rework. The scalability plan (background jobs, staging then commit, repeat-safety, locking, API reuse, export round trip) is in the dev guide §15.10.

---

## 5. Open Items

| # | Item | Position taken |
|---|---|---|
| **O1** | Are Age Groups always a global shared master (FR-SL-09), or can a sport define sport-specific age brackets that don't match the shared list? | **Resolved 2026-10-04.** Age is mandatory and separate; groups are global master or sport-specific (tagged), with a promote-to-master request. |
| **O2** | `[[module-tms-tournament-listing-and-view]]` still shows Sport Discipline as a live breadcrumb/cascade step, contradicting the 2026-08-05 removal in [[module-tms-sport-taxonomy-cascade]]. | Not reconciled in this document — flagged for a follow-up edit to that file. |
| **O3** | Nature Matrix Google Sheet (`Nature Matrix` tab) cells C14/G14 currently hold sports that §3.3 shows belong in C11/G11 instead. | Correction identified, not yet applied — awaiting go-ahead to edit the sheet. |
| **O4** | Templates (F14) — the eventual home for win-condition parameters (§1) — are acknowledged as a field but not designed. Needed before scoring entry screens can be built per nature. | **Resolved 2026-08-25 — see [[module-tms-scoring-templates]].** Templates live in TMS (not GMS/Sports Library) as a reusable, Nature-keyed Template Library. |
| **O5** | Quota Allocation — how F9 (Participants per Entry) and F12 (Officiating Requirement) actually gate registration/staffing — is referenced throughout but undesigned. | Out of scope, tracked as a follow-on PRD section. Quota and roster size are set in ATOM at project creation (2026-10-04). |
| **O7** | Sport Type values / Badminton Doubles arity. | **Resolved 2026-10-04 (b).** Values are Individual / Pair / Team; type is set per Format category, so Doubles = Pair (2) with no override. |
| **O8** | Arity that varies per event — Athletics relays (4×100), Rowing boat classes. | **Resolved by the new model:** relays/boat classes are Format categories with type Team and their own count; Format-based must be selectable for Athletics/Swimming/Rowing. |
| **O11** | **Officiating roles source.** Do Officiating Role Types (F12/FR-SL-14) come from ATOM's own roles, or stay independent in the Sports Library? | **Parked 2026-10-04** until the product owner decides. Step 4 kept as "Officiating" only. |
| **O12** | Step 1 Sport Type: declared multi-select (validated against categories) vs derived read-only from categories. | **Resolved 2026-10-04: multi-select, validated against categories.** Still needs an impact check on consumers that read Sport Type as a single value (sport list FR-SL-03, filters, reporting). |
| **O9** | Category with **Gender = Mixed** and **Sport Type = Team** (N > 2), e.g. athletics mixed 4×100 relay (2M+2F) — Gender = Mixed does not say how many men and women. Mixed here is the *gender* value, not Sport Type. | **Resolved 2026-10-04: out of Sports Library scope.** It stores Mixed + Team + N only; the men/women split is checked by registration, with no Sports Library dependency and no extra fields. Mixed Doubles (Pair, 2) is unaffected. |
| **O10** | Age-group overlap rule. | **Resolved 2026-10-04: overlaps are allowed.** An Age Group is a label (a tag, even "U14") plus an independent min/max range; no overlap validation. Consequence: one athlete's age can match several groups, so which group they enter is a registration/TMS concern, not Sports Library. |
| **O6** | FR-SL-11a (B6's Axis A becomes "Defined per leg") is not yet reflected in FR-SL-12's wording, which still describes F10/F11 as a flat pair when specifying B6's leg-list requirement. | Flagged 2026-09-17, not yet edited. The B6 leg list now lives on the Scoring Natures list entry (F10); the UI gap for it is covered by the designer's comments (2026-10-04 c). |
| **O13** | Editing or deleting a Scoring Nature that EDs already use. | **Proposed:** block, and list the EDs. Not confirmed. Tournaments already created are unaffected (freeze). |
| **O14** | One Category Type per sport means Wrestling/Karate style × weight cannot be two dimensions. | **Decided single Category Type 2026-10-04 (c);** consequence (style carried in ED name or separate sports; no check that a style's ED uses that style's weights) awaiting the product owner's confirmation. |
| **O15** | ED code token: format is `ED-<name>-<sequence>`; the name token is written as "sports discipline name". Is it the **Sport Code** (the screen shows `FOO-01`), the Sport Name, or the ED name? Sequence per sport, zero-padded? | Open. |
| **O16** | Weight-sport EDs: a weight category already fixes Gender and Age Group. Should choosing it auto-fill and lock those two fields? | **Proposed yes.** Not confirmed. |
| **O17** | Officiating step is **hidden (commented out) this phase**; stepper shows five steps. Step 4 officiating work resumes with O11. | Decided 2026-10-04 (c). |

---

**Related:** [[module-tms-scoring]] (Scoring Nature taxonomy this section's §3 is sourced from; §7 N-1 is the question this document answers) · [[module-tms-sport-taxonomy-cascade]] (the GMS cascade this Master Admin panel authors) · [[module-tms]] (line 27, the original Sports Library field list) · [[module-tms-tournament-listing-and-view]] (breadcrumb inconsistency, O2) · [[module-bms-rbac-prd-section]] (UX pattern precedent — one-screen editor, override badges)
