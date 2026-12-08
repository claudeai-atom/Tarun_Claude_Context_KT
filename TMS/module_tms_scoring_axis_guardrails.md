---
name: module-tms-scoring-axis-guardrails
description: TMS Scoring — the Axis A x Axis B legality matrix (which Nature combinations are structurally valid), the tie-break rule catalogued per Axis B composition (resolves N-2), and the Template Setup flow in TMS that both guardrails feed into. Continues module_tms_scoring and module_tms_scoring_templates.
metadata:
  type: project
---

# TMS Scoring — Axis Guardrails, Tie-Break Catalogue & Template Setup
**PRD Section — V1 (2026-09-17)**
*Continues [[module-tms-scoring]] (Axis A/B taxonomy, RR cascade) and [[module-tms-scoring-templates]]
(per-composition template schema, match-level vs standings-level tie split). Resolves
[[module-tms-scoring]] N-2. Feeds [[module-tms-sports-library]] FR-SL-11/FR-SL-12 and
[[module-tms-scoring-templates]] §4 Template Library.*

---

## 1. Scope

Three things were still missing before a Sports Library admin or a tournament organizer could
actually set up scoring end-to-end:

1. **A guardrail** — nothing today stops an admin picking Axis A = None with Axis B = Nested
   Units, a combination that cannot produce a result. FR-SL-11 currently offers both dropdowns
   with no cross-constraint.
2. **A tie-break rule per Nature** — §3 of [[module-tms-scoring]] locks the *standings-level*
   cascade and §3 of [[module-tms-scoring-templates]] splits match-level vs standings-level ties,
   but neither document says, cell by cell, what actually happens when a B3 tie needs countback
   vs a B4 tie needs a jump-off vs a B7 nature has no metric to fall back on at all (**N-2**, still
   open).
3. **A concrete Template Setup flow** — the per-composition schema (templates §2) and the
   per-Nature entry-screen bodies ([[module-tms-scoring]] §9) exist, but nothing yet says *where*
   the guardrail is enforced (Sports Library vs Create Tournament) or what the actual Template
   Library authoring screen looks like.

This section answers all three. It does not reopen Nature/Template ownership (settled) or the
RR standings cascade (locked).

---

## 2. The Axis A x Axis B legality matrix

**Governing principle:** a cell is legal only if Axis B's composition rule has something coherent
to compose *given* Axis A's quantity type. This is a structural test, not a popularity test — a
cell can be legal with no current sport in the library sitting in it.

| Axis A ↓ / Axis B → | B1 Single value | B2 Nested units | B3 Best-of-attempts | B4 Progressive bar | B5 Single metric, whole field | B6 Aggregate legs | B7 Direct outcome |
|---|---|---|---|---|---|---|---|
| **A1 Points** | ✅ football, basketball, compound archery match | ✅ tennis, volleyball | 🟡 rare | 🚫 | ✅ archery ranking round (moved from A5, 2026-12-08) | ✅ multi-round archery (moved from A5, 2026-12-08) | 🚫 |
| **A2 Time** | 🟡 rare (corrected 2026-12-07: races and time trials are B5, never two-sided) | 🟡 rare | ✅ bobsled, luge | 🚫 | ✅ swim heats, track races, road race, time trial | ✅ relay, triathlon | 🚫 |
| **A3 Distance** | 🟡 single-throw contests | 🚫 | ✅ long jump, javelin | ✅ high jump, pole vault | ✅ field-event qualifying | ✅ decathlon leg | 🚫 |
| **A4 Mass** | 🟡 single-lift contests | 🚫 | ✅ powerlifting, weightlifting | 🟡 see note below | ✅ multi-lifter field | ✅ powerlifting total (3-lift sum) | 🚫 |
| **A5 Count** | ✅ total hits | 🟡 rare | 🟡 rare (archery end removed 2026-12-08: a sum, not a best attempt) | 🟡 rare | ✅ golf stroke play | 🟡 rare (archery moved to A1) | 🚫 |
| **A6 Judged** | ✅ single routine score | 🟡 rare, see note | ✅ gymnastics vault | 🚫 | ✅ diving, all-around | ✅ gymnastics all-around | 🚫 |
| **A7 None** | 🚫 | 🚫 | 🚫 | 🚫 | 🚫 | 🚫 | ✅ submission, forfeit, walkover |

**Correction 2026-12-08:** archery moved from A5 Count to A1 Points - its rules call arrow and end values a score (library rule of 2026-11-23). Recurve set-system match play fits no Nature yet (register C-7).

**Legend:** ✅ Valid, canonical example exists · 🟡 Structurally coherent, no library example yet —
allow, don't hide · 🚫 Invalid — block at Sports Library authoring time.

### 2.1 The two hard locks

- **LOCK G-1 — A7 and B7 are a mutually exclusive pair.** Every other row's B7 cell is invalid
  (a measured quantity with no way to use it), and A7's only legal cell is B7 (no measurement,
  nothing for any other composition to compose). This was already the *implicit* assumption in
  [[module-tms-scoring]] §2.4 and §2.6 ("A7 & B7" is written as a single joined condition
  everywhere it appears) — this section makes it an explicit, enforced rule rather than a
  pattern a reader has to notice.
- **LOCK G-2 — B4 is A3-only in the current library.** Canonical B4 (rising threshold + countback)
  is High Jump / Pole Vault — both A3 (height is a distance). A4×B4 is flagged 🟡, not 🚫, because
  Olympic weightlifting's "athlete nominates an increasing bar weight" shape is a genuine reading
  of Progressive Bar — but per [[module-tms-nature-matrix-b4-correction]] and
  [[module-tms-scoring]]'s own B3 example list, weightlifting is currently modelled as **A4×B3**
  (three attempts, best valid counts), not B4. Keep A4×B4 selectable but unused rather than
  blocking it — do not silently force weightlifting into B4 without an explicit decision, and do
  not block a future combat-sport-style progressive-weight event either.

### 2.2 B6's parent Axis A is structurally moot — schema gap

**Finding, not yet in [[module-tms-sports-library]]:** when Axis B = B6, the *legs* each carry
their own full Nature (their own Axis A/B pair — [[module-tms-scoring]] §2.3). The parent ED's
own Axis A selection does no work in that case: a decathlon's top-level "Axis A" has no single
answer (its legs span A2 and A3). But FR-SL-11 currently requires *both* F10 (Axis A) and F11
(Axis B) as plain single-selects with no B6 exception, so today's form forces an admin to pick a
meaningless top-level Axis A for every B6 sport.

**Proposed fix — FR-SL-11a:** when Axis B = B6 is selected, Axis A (F10) is replaced by a
disabled field reading "Defined per leg" and is not required. The matrix in §2 should be read as
"row = N/A" for the B6 column — every A-row's B6 cell being 🟡/✅ above describes what a *leg*
can be, not what the parent selects.

### 2.3 Where the guardrail is enforced

The matrix gates **both** places Axis A/B are chosen, using the same lookup function:

- **Sports Library, Sport-level default** (F10/F11) — the dropdowns cross-filter live: picking
  Axis A first hides 🚫 Axis B options and vice versa, order-independent.
- **Sports Library, Event-Discipline-level override** (§2.1's F8–F12 override mechanism) — same
  filter, applied to the override picker specifically, since this is exactly where Athletics-style
  per-ED divergence happens (§4.4 FR-SL-11 already anticipated the *mechanism*, just not the
  *matrix* it should be gated by).
- **Never re-enforced at Template creation.** By the time a Template is being authored
  ([[module-tms-scoring-templates]] §4), Nature is already a validated (Axis A, Axis B) pair
  inherited from the ED — the Template Library only ever sees legal Natures. This is why
  guardrail enforcement belongs upstream, not duplicated downstream.
- **Grandfathering, per the existing freeze-point discipline:** if this matrix is tightened later
  (a 🟡 cell reclassified 🚫, or vice versa), Sports/EDs already saved under the old reading are
  never retro-invalidated — same rule as [[module-tms-sports-library]] FR-SL-22 and the nature
  freeze point (§2.6 of [[module-tms-scoring]]).

---

## 3. Tie-break catalogue by Axis B — resolves N-2

[[module-tms-scoring-templates]] §3 already separates **match-level tie** from **standings-level
tie** and states the RR standings cascade (Points → H2H mini-table → template metric chain →
Fair Play → Toss) is format-level, not nature-level, for steps 1, 2, 4, 5. What was missing is
what happens at **step 3 — the template's declared metric chain — when the nature has no usable
metric**, and what the match-level mechanism is per composition. Both are catalogued here.

| Axis B | Match-level tie mechanism | Standings-level step 3 (metric chain) input |
|---|---|---|
| **B1** Single value | Draw stands if Format permits one; else the Template's own decider (extra time / sudden point / replay) — [[module-tms-scoring-templates]] §3 | The metric itself, direction-aware (e.g. points differential, time differential) |
| **B2** Nested units | Rare at the top level (nested win condition resolves a winner) but the **deciding unit itself** can tie — Template declares a per-level tiebreak (set tiebreak at 6-6, golden point, etc.) | Units differential first (e.g. sets margin), then the leaf metric differential (e.g. games margin) — both sourced from `units_margin`/`margin` per the rebuilt contract |
| **B3** Best-of-attempts | **Countback**: compare each tied competitor's next-best valid attempt (2nd-best vs 2nd-best, then 3rd-best…), direction-aware per Axis A. If every attempt is exhausted and still level, the Template must declare a named decider (jump-off / additional attempt) — do not silently leave it unresolved | The final best-valid-attempt value |
| **B4** Progressive bar | **Countback** on fewest attempts taken at the highest cleared threshold; if still level, falls to a jump-off / decider (already stated in [[module-tms-scoring-templates]] §2) | Highest cleared threshold, then fewest-attempts countback |
| **B5** Single metric, whole field | **Dead heat is always admissible** — no mechanism resolves it, tied competitors share a `tie_group_id` and both/all advance ([[module-tms-format-field]] FF-6/FF-7). A tournament *may* declare a finer-precision remeasurement (photo finish) as a Template option, but this is precision, not a new tiebreak category | N/A — B5 does not feed the RR cascade; it has its own advancement rule |
| **B6** Aggregate legs | Each leg resolves its own tie per its own leaf Nature's row above, **before** aggregation. If the aggregate total itself ties (e.g. two decathletes level on points), the Template must declare an aggregate-level decider — **gap**: [[module-tms-scoring-templates]] §2's B6 row does not yet include this field. Precedent: IAAF combined events breaks a tie by the best single-event score among the tied athletes. **New required B6 template field: `aggregate_tiebreak_rule`.** | The aggregate value (sum of times / converted points / summed ranks) |
| **B7** Direct outcome | **No mechanism exists, by construction** — there is no metric (this is the A7×B7 lock, §2.1). Two outcome-only results can only tie if the Format's win/draw/loss point values make them tie in the standings table, which is a Format-level fact, not a Nature-level one | **N/A — step 3 is skipped entirely**, not "resolved," for A7×B7. The cascade drops straight from step 2 (H2H mini-table) to step 4 (Fair Play). This is not a special case to build: it falls out of the existing cascade automatically once step 3 has zero declared metrics to read, because [[module-tms-scoring]] §2.4 already states "A7 & B7 exclude every metric-based tiebreaker step." |

**N-2 resolved:** the standings-level cascade needs **no dedicated outcome-only tie policy**.
Steps 1 (competition points), 2 (H2H mini-table), 4 (Fair Play) and 5 (Toss) are already
Format-level, not Nature-level — they work identically whether or not step 3 has anything to read.
Toss was never a fallback invented *for* B7; it is simply the step every nature falls through to
if everything above it is exhausted, and B7 exhausts it one step sooner than the rest. No new
mechanism, no new open item — this closes N-2 without adding surface area.

---

## 4. Template Setup flow in TMS

Ties together [[module-tms-scoring-templates]] §2 (schema) and [[module-tms-scoring]] §9 (entry
screen bodies) into the actual authoring flow, gated by §2–§3 above.

### 4.1 Two entry points, one underlying form

1. **From Create Tournament → Add Event Discipline** (the flow already named in
   [[module-tms-scoring-templates]] §4): once the cascade resolves the ED's frozen Nature, the
   organizer either **picks a saved Template** filtered to that exact (Axis A, Axis B) pair, or
   **configures one inline**.
2. **From a standalone Template Library screen** (new — not previously specified): an organizer
   authors a Template ahead of any specific tournament by **picking a Sport / Event Discipline**
   whose Nature is already resolved in the Sports Library — never a raw Axis A / Axis B dropdown
   pair. **Correction, 2026-09-17:** an earlier draft of this section had the standalone screen
   offer its own Axis A/Axis B pickers "cross-filtered by the §2 matrix like the Sports Library
   picker." That was wrong — it re-introduces exactly the free Nature-authoring surface §2.3
   already rules out ("never re-enforced at Template creation... this is why guardrail enforcement
   belongs upstream, not duplicated downstream"). TMS does not choose axes; it reads them. Picking
   a Sport/ED is the only Nature input this screen offers, then the same body as (1).

Both paths render **the same generated form**, because a Template's shape is a pure function of
its Nature — there should not be two independently-maintained authoring UIs.

### 4.2 Form generation rule

```
Template Form(Nature) :=
   Header: Name, Nature (read-only once Axis A/B chosen — Nature is not editable mid-form)
   + [Axis B schema block, from module-tms-scoring-templates §2, e.g.:
        B1 → metric name/unit/precision, direction, duration, match-level tiebreak
        B2 → unit hierarchy, per-level win conditions, per-level tiebreak, deciding-unit variant
        B3 → attempt count, valid/foul criteria, countback rule
        B4 → starting threshold, increment schedule, attempts/threshold, elimination rule, countback+decider
        B5 → metric, precision, dead-heat acknowledgement (no config — structural)
        B6 → ordered leg list (each leg = a full recursive Template(leg Nature)), aggregation rule,
             + aggregate_tiebreak_rule (new field, §3)
        B7 → applicable Reason Codes, partial-score-on-Retired flag ]
   + Save-to-library toggle (name it for reuse) — per module-tms-scoring-templates §4
```

- **FR-TPL-01** — The match-level tiebreak field (or countback rule, per row) is **mandatory**
  for every Axis B except B5 (structurally has none) and B7 (structurally has none, §3). A
  Template cannot be saved with this field empty for B1–B4/B6 — this was previously implied but
  not stated as a hard validation; making it explicit closes a save-time gap the same way
  [[module-tms-sports-library]] FR-SL-17 closes "override enabled, value empty."
- **FR-TPL-02** — For B6, each leg's recursive sub-Template must itself pass FR-TPL-01 before the
  parent B6 Template can be saved — a decathlon Template cannot be completed while one leg's
  tiebreak rule is unset.
- **FR-TPL-03** — **Corrected 2026-09-17** (superseded the original wording, which described Axis
  A/Axis B pickers on the standalone Template Library screen — see §4.1's correction note). The
  rule is simpler than that: **TMS never renders an Axis A or Axis B input control anywhere.**
  Every screen that needs a Nature — the ED-creation flow, the standalone Template Library, the
  Assign-Template wizard step — presents a **Sport / Event Discipline picker**, and reads that
  ED's already-validated Nature from it. The §2 legality matrix has exactly one consumer
  (Sports Library's F10/F11 and its ED-override picker) and TMS never needs its own copy of it,
  because TMS is never in a position to produce an illegal pair in the first place.

### 4.3 What this does not change

- The Template picker's filtering-to-matching-Nature behaviour ([[module-tms-scoring-templates]]
  §4) is unchanged.
- The freeze point (Nature + Template freeze together at ED creation,
  [[module-tms-scoring-templates]] §5) is unchanged.
- T-1 (Template Library visibility/ownership scope) remains open — this section does not resolve
  it, only assumes *a* library exists to save into.

---

## 5. Open items

| # | Item | Position taken |
|---|---|---|
| **G-1** | A7⟺B7 mutual exclusivity | **Locked** (§2.1) — makes an existing implicit pattern explicit |
| **G-2** | A4×B4 (weightlifting-as-progressive-bar) | **Left selectable, not chosen** — current library models weightlifting as A4×B3; not forcing a change without explicit sign-off |
| **G-3** | B6 parent Axis A field (F10) should become "Defined per leg" / non-required when Axis B = B6 | **Proposed fix to [[module-tms-sports-library]] FR-SL-11** — not yet applied to that document |
| **G-4** | B6 template schema needs an `aggregate_tiebreak_rule` field | **Proposed fix to [[module-tms-scoring-templates]] §2's B6 row** — not yet applied to that document |
| **N-2** | Outcome-only (A7×B7) tie policy | **Resolved here** — no dedicated policy needed; the existing RR cascade already degrades correctly when step 3 has no metrics to read |
| **G-5** | Whether any 🟡 cell in §2's matrix should be promoted to ✅ once a real sport is mapped to it, or demoted to 🚫 if a product review decides it's a modelling trap | Open — the matrix should be revisited whenever the Nature Matrix Google Sheet's 28-sport set expands past its current coverage |
| **G-6** | §4.1/FR-TPL-03 originally had TMS render its own Axis A/Axis B pickers (Template Library "standalone" entry point), duplicating the guardrail inside TMS | **Corrected 2026-09-17** — TMS never renders an axis picker anywhere; every Nature input in TMS is a Sport/Event Discipline picker. The matrix in §2 has exactly one consumer: Sports Library. This correction was prompted by review while writing the corresponding Base44 prompt — see [[prompt-tms-axis-guardrails-base44]]. |

---

**Related:** [[module-tms-scoring]] (Axis A/B taxonomy, RR cascade this builds on) ·
[[module-tms-scoring-templates]] (per-composition template schema, match-level/standings-level
tie split, Template Library) · [[module-tms-sports-library]] (FR-SL-11/12 this section proposes
amending) · [[module-tms-nature-matrix-b4-correction]] (the B4 reading this matrix's G-2 depends
on) · [[module-tms-format-field]] (B5 dead-heat/advancement behaviour cited in §3)
