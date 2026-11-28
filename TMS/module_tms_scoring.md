---
name: module-tms-scoring
description: TMS Scoring & Results — restarted 2026-08-20 on a nature-first model. Holds the two-axis scoring taxonomy, the Scoring Nature ownership problem (GMS masters only Sport; Gender/Category/Event Discipline are created per project), the locked Round Robin tiebreaker cascade, and defects found in the previous Match Outcome contract.
metadata:
  type: project
---

# TMS Scoring and Results — nature-first rebuild

> **STATUS: in progress, restarted 2026-08-20.** The previous template-first version of this
> document was discarded on Tarun's instruction. A copy survives only in the session scratchpad as
> `module_tms_scoring.ARCHIVED.md` — it is not in this repo and is not authoritative. This
> document currently holds *structural thinking and locked decisions only*; it does not yet
> respecify state machines, validations or UX. Pick up at §7.
>
> **Rebuilt 2026-08-22** after accidental deletion, from the project memory, the graphify
> knowledge-graph extraction of the 2026-08-20 file, and the archived predecessor. The locked
> decisions, the open queue and §8 are faithful; the prose of §2–§6 is restated rather than
> byte-identical to the lost original.

Scoring is still the missing link in [[module-tms]]: draws publish, matches generate, schedules
exist, but no participant can advance because no match can be scored. Related:
[[module-tms-sport-taxonomy-cascade]], [[module-tms-format-round-robin]],
[[module-tms-format-elimination]], [[module-tms-round-robin-edge-cases]],
[[module-tms-sports-library]] (Nature ownership, resolves N-1), [[module-tms-scoring-templates]]
(win-condition parameter layer, resolves N-4/N-7/D1-D3).

---

## 1. Why this restarted

The discarded version was **template-first**: it picked three scoring templates for MVP
convenience (`single_value` / `set_based` / `winner_only`) and treated the nature of the sport as
something to be accommodated later. Three consequences made that unrecoverable:

- The Round Robin tiebreaker cascade was written in **football vocabulary** — "goal difference" —
  inside a multi-sport product that also has to rank swimmers, archers and judoka.
- Structural constraints became open items. Whether a format is even *legal* for a sport is a
  property of how that sport produces a result; template-first had nowhere to say so, so it
  deferred the question.
- Adding a sport meant arguing about which of three templates it could be squeezed into — the
  opposite of the configuration-over-hardcoding rule [[module-tms]] sets out.

**Nature is now the root.** What a sport measures determines what is recorded, which direction
wins, how values compose into a result, which formats are even offerable, and which tiebreakers
mean anything. A *template* is an instance of a nature with concrete metric names and limits — it
sits below nature, not above it.

Tarun's framing: *"I like to align towards the nature of the sport for scoring."*

---

## 2. Scoring Nature — definition and taxonomy

### 2.1 What Scoring Nature is

**Scoring Nature is the declaration of how a contest produces a result.** It answers exactly one
question — *given a completed contest, what numbers exist, and how do they become a ranking?* —
and it answers it in a form the engine can execute **without ever knowing the sport's name**.

Formally:

```
Nature := (axis_a, axis_b, metrics[], composition_rule)
metric := (name, quantity_type, direction, precision)
```

Only `axis_a` and `axis_b` are *chosen*. `metrics[]` and `composition_rule` are supplied by the
template beneath the nature, and everything else in §2.4 is **derived** — never declared twice.

**Cardinality and scope: exactly one nature per Event Discipline.** Not per sport (Athletics spans
several), not per tournament, not per stage. The ED is the declaration unit because the ED is the
smallest thing a participant actually competes in.

### 2.2 The axes are independent

*What you measure* and *how measurements compose into a result* vary separately. A sport can
measure time as a single value (100m final) or time composed across legs (4×100m relay,
triathlon) — same Axis A, different Axis B. That independence is the whole reason for two axes
rather than one flat list of templates.

### 2.3 Composite natures are recursive

Two compositions **contain other natures**, and they differ in kind. This is the distinction the
discarded `set_based` template collapsed, and it is why that model could express neither a relay
nor a triathlon:

- **B2 nested units — homogeneous.** Every unit is scored like its siblings; a tennis set is
  scored like every other set. Declares a unit hierarchy (sets → games → points) plus a win
  condition at each level.
- **B6 aggregate legs — heterogeneous.** Each leg carries **its own leaf nature**, and they need
  not match: triathlon is three A2/B1 legs summed as time, while decathlon is ten legs spanning
  A2 and A3, each converted through a points table before summing. Declares an ordered list of leg
  natures plus the aggregation rule (sum of times / sum of converted points / sum of stage ranks).

**B1, B3, B4, B5 and B7 are leaf natures** — they terminate. Only B2 and B6 recurse, and only B6
recurses into *different* natures.

### 2.4 What is derived from nature, never declared separately

These follow mechanically from the declared pair, so they cannot drift out of sync with it:

| Derived property | Rule |
|---|---|
| Participant arity | B3, B4, B5 → N per event (whole field, no "vs"); B1, B2, B7 → 2-sided; B6 → per its legs. *(Updated 2026-11-11: was B5-only, which wrongly made high jump / weightlifting 2-sided. Legal-format exclusion below still B5-only — see [[module-tms-format-field]] FF-O11.)* |
| Comparator | direction per metric, defaulted from Axis A, overridable per metric |
| Draw / dead heat admissible | A7 & B7 → only where the format permits a draw; B5 → dead heats always possible; B1–B4, B6 → possible whenever measured values are equal |
| Legal formats | B5 excludes bracket and RR pairing (§2.6); A7 & B7 exclude every metric-based tiebreaker step |
| Tiebreaker chain candidates | §3 step 3 may only select metrics this nature declares |
| Match Outcome shape | 2-sided pair vs per-participant rank row (D2, §4) |

### 2.5 What Scoring Nature is *not*

Each of these was conflated with nature at some point in the discarded model:

- **Not a template.** A template is a nature with concrete parameters — "best of 5 sets to 25, win
  by 2, deciding set to 15". Many templates per nature; every template has exactly one nature.
- **Not a sport.** Sports map many-to-one onto natures, and a single sport can span several
  (Athletics: track A2, throws A3, jumps A3/B4).
- **Not a format.** Format is the draw structure — elimination, Round Robin. Nature *constrains
  which formats are legal*; it does not choose one.
- **Not a rule set.** Nature says a set exists. It does not say what a let is, or how long the
  interval lasts.
- **Not inferable** from an Event Discipline name (§5).

### 2.6 Freeze point

Nature is resolved from the ED **when a tournament's event is created, and snapshotted onto that
event**. Payload shape, comparator, legal formats and standings are all built against the
snapshot. Editing the ED's nature afterwards must never retro-change matches that are already
scored — the same snapshotting discipline used for BMS subscriptions. **Open: N-7.**

### Axis A — what raw quantity is recorded

| | Nature | Direction | Examples |
|---|---|---|---|
| A1 | **Points** | higher better | football, basketball, tennis, volleyball |
| A2 | **Time** | **lower better** | athletics track, swimming, cycling TT |
| A3 | **Distance** | higher better | long jump, javelin, shot put |
| A4 | **Mass** | higher better | weightlifting, powerlifting |
| A5 | **Count** | declared per metric | archery hits (higher), show-jumping faults (**lower**), golf strokes (**lower**) |
| A6 | **Judged** | higher better | gymnastics, diving, figure skating |
| A7 | **None** | — | outcome-only; the result is a winner, nothing is measured |

### Axis B — how raw values compose into a result

| | Composition | Shape | Examples |
|---|---|---|---|
| B1 | **Single value** | one number per participant | 100m, shot put final mark |
| B2 | **Nested units** | sets → games → points; you win the units, not the total | tennis, volleyball, table tennis |
| B3 | **Best-of-attempts** | N attempts, best valid one counts | long jump, javelin, weightlifting |
| B4 | **Progressive bar** | success/failure against a rising threshold, plus countback | high jump, pole vault (+ para equivalents) |
| B5 | **Single metric, whole field** *(renamed 2026-11-11 from "Field rank" — ranking the field is the Leaderboard format's job, not this nature's)* | one raw metric per participant across a whole field in one event | athletics finals, swimming heats, cycling road race |
| B6 | **Aggregate legs** | result composes across stages | relays, triathlon, multi-day cycling, decathlon |
| B7 | **Direct outcome** | no measurement; winner declared | outcome-only fallback |

### Direction of better is a declared property, never an assumption

Every metric carries its own direction flag. Time, faults, penalties and golf strokes are
**lower-is-better**; a hardcoded higher-wins comparator ranks them backwards **silently** — no
error, no empty screen, just a wrong podium. This is the most dangerous default in the whole
feature, and it is why D1 (§4) is a defect rather than a nice-to-have.

### B5 single metric, whole field is the structural break

B5 is where the previous model actually breaks, not merely gets awkward. A field-rank event
produces **one result row per participant across an N-participant event** — it fits neither a
two-sided bracket match ([[module-tms-format-elimination]]) nor a Round Robin pairing table. Every
existing TMS structure assumes results arrive as *A vs B*.

**Consequence — illegal formats should be unofferable, not merely unsupported.** If a sport's
nature is B5, offering "Round Robin" at tournament creation offers something that can never be
scored. The format list in the create-tournament cascade
([[module-tms-sport-taxonomy-cascade]]) should be filtered by scoring nature so the impossible
combination cannot be chosen at all. Blocking at score-entry time is far too late — by then the
draw is published and the schedule exists. **Wired 2026-09-14 — see
[[module-tms-stage-architecture]]** "Format list is filtered by the ED's Scoring Nature."

### Coverage

Seven natures × seven compositions is a **7×7 grid**. The discarded MVP's three templates covered
**three cells**, and did so by flattening real distinctions (`set_based` conflated B2 nesting with
B6 aggregation). The grid is not a promise to build 49 things; it is the map that tells us which
cells we are *choosing* to defer (N-5), instead of discovering later that we never modelled them.

---

## 3. Locked decision — Round Robin tiebreaker cascade

**LOCKED 2026-08-20.** This closes the old **OI-6** blocker.

| Step | Rule | Why |
|---|---|---|
| 1 | **Points** | Competition points from the group table, per the format's win/draw/loss values |
| 2 | **Head-to-Head mini-table** among the tied set | Rebuild a table using only the matches played between the tied participants; rank by the same points rule |
| 3 | **The template's declared metric chain**, each metric with **its own direction** | Sport-specific ordering (sets differential then points differential; or total time ascending) declared by the template, not hardcoded |
| 4 | **Fair Play** | Disciplinary points; lower is better |
| 5 | **Toss** | Explicit, auditable, recorded as an administrative act — never a hidden array order |

**Why the mini-table sits at step 2.** It resolves the two cases that previously needed bespoke
rules:

- **3-way circular ties** (A beat B, B beat C, C beat A) — the mini-table ranks them on their
  results against each other, and only falls through to step 3 if it is itself level.
- **Double Round Robin 1–1 splits** — a plain "who won the head-to-head" test is undefined when
  each participant won once; a mini-table is not, because it aggregates both legs.

Step 3 is the **only** sport-aware step, and it reads metric names and directions from the
template — that is what removes "goal difference" from the engine's vocabulary. The standings
engine ([[module-tms-rankings]]) implements the cascade once; templates supply the chain.

**Not yet propagated.** [[module-tms-format-round-robin]] and [[module-tms-round-robin-edge-cases]]
still carry the old football wording and the contradiction it created. That is **N-6** — a pending
edit, not an open question.

---

## 4. Defects in the previous Match Outcome contract

**The principle survives.** Every scored match writes two records: a **score payload** (sport-
specific detail, read only by the entry UI and the match card) and a **normalized Match Outcome**
(read by *everything* downstream — bracket advancement, standings, tiebreakers, qualification, GMS
medals, reporting). **No downstream consumer ever reads the score payload.** Standings do not know
what a set is; the bracket does not know what a goal is.

**The fields do not survive.** The previous shape was:

| Field | Status |
|---|---|
| `match_id`, `result_type`, `reason_code` | Keep |
| `winner_participant_id`, `is_draw` | Keep, but insufficient for B5 (see D2) |
| per participant → `outcome` (Win / Loss / Draw / No Result) | Keep |
| per participant → `units_won` | Keep |
| per participant → `score_for` / `score_against` | **D2** |
| per participant → `margin` (`score_for − score_against`) | **D1** |
| `counts_as_played` | Keep — drives the games-played denominator (RRB-6) |
| `result_status`, `version`, `published_at`, `published_by` | Keep |

- **D1 — `margin` assumes higher-is-better.** `score_for − score_against` is meaningless for a
  lower-is-better metric and actively wrong once sorted. **Resolved 2026-08-25 — see
  [[module-tms-scoring-templates]] §7.** Direction-aware by construction.
- **D2 — `score_for` / `score_against` is a two-participant shape.** It cannot express an
  **N-participant whole-field metric** (B5): there is no "against". **Resolved 2026-08-25 — see
  [[module-tms-scoring-templates]] §7.** Split into a Pairwise Outcome shape and a separate Field
  Result shape.
- **D3 — no `units_margin`.** Sets differential — a real and common step-3 metric in nested-unit
  sports — has nowhere to live; `units_won` alone cannot express it. **Resolved 2026-08-25 — see
  [[module-tms-scoring-templates]] §7.** Sourced from the Template's declared unit hierarchy.

---

## 5. Where Scoring Nature lives — the ownership problem

**This is the blocking constraint discovered during the restart.**

GMS/ATOM masters **only Sport**. Gender, Category and **Event Discipline are created per project
as free text by the client admin**. Therefore:

- **Event Discipline IDs are project-scoped, not global.** A nature registry keyed on ED **cannot
  be pre-seeded by Khelo Tech** and **never accumulates** — every new project starts empty, and
  the same real-world discipline gets a fresh ID in every project.
- **Nature can never be inferred from the ED name.** Free text produces "100m Men", "Men's 100
  Metres", "100 M - Boys U14". Any string-matching heuristic is a silent-wrong-answer machine of
  exactly the kind D1 already illustrates.

So the open question is not *what shape the nature record takes* — §2 answers that. It is **which
module owns the declaration**, and today there is no field anywhere that can hold it.

---

## 6. Recommended shape — sport default, ED declaration

1. **Khelo Tech sets a default Scoring Nature on the Sport master** (in GMS). Global, curated
   once, and it accumulates — Swimming defaults to A2/B5, Football to A1/B1, Tennis to A1/B2.
2. **The ED creation form carries a Scoring Nature field, pre-filled from the sport default**,
   which the client admin can override.

Override matters for a narrow but real set: **Athletics** (track is A2, field events are A3/B3 or
A4/B4 under one sport), **Cycling** (road race, time trial and track sprint differ), and
**Triathlon / Pentathlon** (B6 aggregate across differently-measured legs). For most sports the
inherited default is simply correct and the admin never touches it — the same pattern as draw-size
autosuggestion in [[module-tms-format-elimination]]: a sensible inherited default, overridable
exactly where the variation actually lives.

**Both fields live in GMS, not TMS.** This is a cross-module ask on
[[module-tms-sports-library]] / the ED creation form, and it is **unanswered** (N-1). A TMS-local
table would be precisely the master-data coupling [[module-tms-master-data-consumption]] says to
avoid — TMS consumes masters, it does not shadow them.

**Fallback if GMS cannot move in time:** a TMS-local mapping table on
`(project_id, event_discipline_id)` with a just-in-time prompt the first time a discipline is
used in a tournament; unmapped falls back to outcome-only so nothing ever blocks. Workable, but
it is a shim with its own admin surface.

---

## 7. Open — resume here

| ID | Question | Status |
|---|---|---|
| N-1 | Can the GMS ED-creation field get on the roadmap, or is the TMS-local fallback the MVP path? | **Proposed — see [[module-tms-sports-library]]**, written 2026-08-24: sport-default + per-ED-override fields live in GMS (F10/F11), authored via a new Master Admin Sports Library panel. Not yet signed off. |
| N-2 | Outcome-only tie policy — accept toss as the honest answer, or require a configured fallback when that nature is chosen? | **Resolved 2026-09-17 — see [[module-tms-scoring-axis-guardrails]] §3.** No dedicated policy needed: the RR cascade's steps 1/2/4/5 are Format-level, not Nature-level, so they already degrade correctly when step 3 (metric chain) has nothing to read for an A7×B7 nature. |
| N-3 | Walkover and Retired metric defaults — template-declared, or one global "writes zeros" rule for MVP? Reframed: the question is what a template writes into *its own* metrics when no play happened, not what "goal difference" it records. | Open |
| N-4 | Does the rebuilt contract carry a per-metric direction flag, or normalize everything to higher-is-better at write time? | **Resolved 2026-08-25 — see [[module-tms-scoring-templates]] §6.** Explicit per-metric direction flag, never normalized. |
| N-5 | Which natures ship in MVP, now that selection is driven by nature rather than template convenience? | Not yet revisited |
| N-7 | Nature freeze point (§2.6) — snapshot nature onto the event at creation, or keep reading the live ED value? Snapshot is strongly implied (a scored match cannot survive its comparator changing under it), but the edit path for a nature declared *wrongly* and caught after scoring has begun is unspecified. | **Resolved 2026-08-25 — see [[module-tms-scoring-templates]] §5.** Nature and Template freeze together at Event Discipline creation; re-freeze-after-scoring UX still open (T-2). |
| N-6 | Apply the locked cascade to [[module-tms-format-round-robin]] and [[module-tms-round-robin-edge-cases]] — remove football wording and the contradiction | Pending edit — confirmed still present 2026-09-11 (`module_tms_format_round_robin.md` line 37 still reads "Goal Difference") |
| N-8 | Stage-level lifecycle wiring — what drives Draft/Active/Completed/Results Published/Finalized, and how does match-level Publish roll up into it? | **Resolved 2026-09-11 — see [[module-tms-stage-architecture]]** "Lifecycle transitions — driven by scoring." Raises two new open items there (SL-1 permission tier for Publish Results, SL-2 no-timeout-on-stuck-match). Advancement logic itself (how RR/Single Elim/Double Elim/Field Format each *consume* a published result to move participants) is still unwritten — separate follow-up. |

**Also stale:** `prompt_tms_scoring_base44.md` was written entirely against the template-first
model. Regenerate it once the nature model settles; do not build from it as-is.

---

## 8. What probably survives from the discarded version

Recorded so it is not re-derived. These were decisions largely independent of scoring nature, and
are candidates to carry forward rather than rethink:

- Match status vs result status — **resolved 2026-09-11, see [[module-tms-stage-architecture]]**
  "Lifecycle transitions — driven by scoring": not two independent machines after all. Result
  Status (Draft → Published → Amended) is primary; Match Status (Scheduled → Completed) is a pure
  derivation of it. Only `Published` fires progression, and that document also wires the stage-level
  rollup (Draft → Active → Completed → Results Published → Finalized) that this section never
  specified.
- **Draft result = the live score.** No separate live-scoring system in V1; one Publish action.
- **Result Type × Reason Code** — Played / Walkover / Retired / Disqualified / No Result / Admin
  Decision, replacing an enum that mixed outcomes with causes.
- Standings **recompute in full** on every publish or amend, never incremental — makes result
  edits safe by construction, and makes the tiebreaker cascade cheap to change later (re-sort, no
  migration).
- Single-step Tournament Admin entry at MVP, state machine pre-shaped for a later RBAC
  Scorer/Publisher split.
- Amend-with-cascade: elevated permission, mandatory reason, downstream invalidation, full audit.
- Result entry as a **right-side drawer**, one component for all formats, Result Type above the
  score, live outcome strip, and a "Publishing will…" preview computed by the same functions
  publish uses.

---

## 9. Result entry screen — one drawer frame, seven bodies

**Added 2026-09-14**, resolving the gap in §8's carried-forward "one component for all formats" —
that survives as the *frame*, not the *fields*. Under the nature-first model the frame is
identical for every match; what's inside it is generated from the ED's frozen Template
([[module-tms-scoring-templates]]), so there are seven distinct bodies, one per Axis B.

**The frame, always:**
1. **Result Type × Reason Code** at the top (§8, unchanged). Anything other than "Played" skips
   the axis-specific body entirely — the template's walkover/retired-value rule (N-3, still open)
   governs what gets written instead.
2. **The axis-specific body** (below), only rendered when Result Type = Played.
3. **A live outcome strip** — winner/loser, rank order, or margin, computed continuously as values
   are entered, using the Nature's declared comparator/direction. Never a separate "calculate"
   step; the strip is just the same function Publish will call, run on draft values.
4. **Draft/Publish**, unchanged from §8.

**The seven bodies, by Axis B:**

| Axis B | Body | How winner/rank is decided |
|---|---|---|
| B1 single value | One numeric field per side | Direction-aware comparator on the two values; equal → draw if the tournament Format permits one, else the Template's own match-tiebreak mechanism activates ([[module-tms-scoring-templates]] §3) |
| B2 nested units | Repeating unit rows (Set 1, Set 2, …), each a sub-form scored to the unit's own win condition | System auto-advances to the next unit row once a row's win condition is met, and stops once the match's win condition (best-of-N units) is met; `units_won` and `units_margin` (D3) are derived, never entered directly |
| B3 best-of-attempts | N attempt rows per participant; each marked with a value or Foul/Fail | System takes the best valid attempt automatically; ties trigger countback against the 2nd-best attempt, computed, not entered |
| B4 progressive bar | One row per declared threshold, each marked Pass/Fail/Skip per participant | System finds the highest cleared threshold per participant; ties trigger countback on fewest attempts taken at that threshold |
| B5 single metric, whole field | **One row per participant** (not two columns — this is the structural break §2 already flags), each with a raw metric field | System sorts the whole field by direction in one pass; dead heats flagged per the already-declared rule (§2.4) |
| B6 aggregate legs | One sub-block per leg, **each sub-block is one of the other six bodies**, recursively, per that leg's own declared nature | System sums per the Template's aggregation rule (raw sum vs. points-table conversion, T-3 still open for the table source) once every leg's sub-block is complete |
| B7 direct outcome | No numeric fields — a single Winner select | Nothing computed; the admin's selection *is* the outcome, matching "no measurement, winner declared" |

**Why this table matters beyond documentation:** it's the answer to "where do I put in values and
decide who won" — the entry surface is generated per-match from the Template locked in at
Configure Scoring ([[module-tms-sport-taxonomy-cascade]] §"Add Event Discipline" step 5), so the
admin is never asked to fill in fields that don't apply to that ED's nature, and never asked to
manually pick a winner where a comparator can decide it (B1–B6) — only B7 genuinely has no
computation to run.

---

## 10. Round advancement — how a Published result moves a participant forward

**Added 2026-09-14.** §3–§8 specify how one match's result is computed and published; this section
is the missing link to "move to next round, score again until finalist" — what consumes that
published result to actually advance someone.

- **Round Robin — no per-round advancement inside the stage.** The full rotation (every round,
  every match) is generated at draw-publish time via the circle method
  ([[module-tms-format-round-robin]] RRB-2); publishing a match only ever updates the live
  standings table (§3's locked cascade), never generates or unlocks a new match. The only
  "advancement" event is the stage-level qualification read at [[module-tms-stage-architecture]]'s
  Results Published step, which reads the final standings once, not round-by-round.
- **Elimination, fixed bracket (Re-seeding = No).** Every round's match shells exist in full at
  draw-publish time, each with unresolved "Winner of Match X" participant slots
  ([[module-tms-format-elimination]] Field 4). The instant Match X's Result Status becomes
  Published, the system writes its `winner_participant_id` into that slot automatically — no
  admin action, no new match record. This is the same "Published fires progression" rule as
  everywhere else in this document, applied at slot-fill granularity.
- **Elimination, re-seeding (Field 4 = Yes).** Only the current round's matches are concrete. The
  next round's pairings cannot be computed until every match in the current round is Published —
  once it is, the system generates that round's pairings fresh (highest remaining seed vs. lowest
  remaining seed) and creates its match shells at that point, needing schedule/venue assignment
  the same way Round 1 did. This is a genuinely different mechanism from the fixed-bracket case,
  not a variation of it — worth keeping distinct in any implementation.
- **Double Elimination** — the same fixed-vs-re-seed split applies independently to the Winners and
  Losers brackets, and a WB round's losers drop into the corresponding LB round the same way a WB
  winner slots into the next WB round. Full WB/LB routing and bracket-reset behavior remain the
  pre-existing open item in [[module-tms-double-elimination-and-placement-matches]] — not resolved
  by this section.
- **Field Format (B5).** Heat-to-heat advancement is [[module-tms-format-field]] FF-6/FF-7,
  already resolved — ties there absorb into the next round's field size rather than an arbitrary
  cut.
- **The terminal round is not special-cased.** The Final's (or the last heat's) Publish is simply
  the last event the stage's Completed rollup ([[module-tms-stage-architecture]] "Lifecycle
  transitions — driven by scoring") is waiting on — same mechanism, nothing different happens at
  the end.
