---
name: module-tms-scoring-templates
description: TMS Scoring Templates — the win-condition parameter layer beneath Scoring Nature (Axis A/B). Per-composition template schema for all seven Axis B shapes, the TMS-owned reusable Template Library, the match-level vs standings-level tiebreak split, and the rebuilt Match Outcome contract that resolves module_tms_scoring's D1-D3 defects and N-4/N-7 open items.
metadata:
  type: project
---

# TMS Scoring Templates — Win-Condition Parameter Layer
**PRD Section — V1 (2026-08-25)**
*Continues [[module-tms-scoring]] §7 — resolves N-4 and N-7, rebuilds the Match Outcome contract (§4, D1–D3). Answers [[module-tms-sports-library]] O4 (the Templates field, previously acknowledged but undesigned).*

---

## 1. Scope

[[module-tms-sports-library]] defines **Nature** (Axis A × Axis B) per Event Discipline — *what* is measured and *how* it structurally composes. It deliberately stops short of the actual numbers: points to win a set, deuce rule, time limits. Those numbers are what this section defines, per your decision (2026-08-24): **win-condition parameters are configured in TMS at tournament creation, not stored as GMS master data.**

A **Template** is a Nature with concrete parameters bolted on. Many templates per nature; exactly one nature per template — unchanged from [[module-tms-scoring]] §2.5.

**Out of scope here:**
- The result-entry UI screens themselves (next phase, once this is settled)
- The standings recompute engine implementation (reads the contract in §8, doesn't change it)
- Official multi-event scoring tables (IAAF combined-events points tables, etc.) — referenced by B6 templates, not reproduced

---

## 2. Template schema, by Axis B composition

The parameter set is genuinely different per composition — this is not one generic form with optional fields, it's seven distinct shapes sharing a common wrapper (name, Nature reference, metric list, tiebreak declaration).

| Axis B | Template must declare |
|---|---|
| **B1 Single value** | Metric name/unit/precision; direction (defaulted from Axis A, overridable); match duration if timed; the **match-level tiebreak rule** (§3) for when the format doesn't permit the raw result to stand as a draw |
| **B2 Nested units** | The unit hierarchy itself (Match→Set→Game→Point, or Match→Set→Point — sport-shaped, not fixed depth); for the **leaf level**: points-to-win, win-by-margin, cap; for each **outer level**: best-of-N sub-units; per-level tiebreak (e.g. a set tiebreak at 6-6 exists in tennis, does not exist in badminton); deciding-unit variants (a Grand Slam 5th set may run no-ad or a 10-point breaker instead of the standard set rule) |
| **B3 Best-of-attempts** | N attempts; valid/foul criteria; pass-an-attempt option; countback rule when the best recorded values tie across competitors — **an ordered comparison of each competitor's next-best valid attempt** (2nd-best, then 3rd-best, etc.), since B3 events (Long Jump, Shot Put, Discus, Javelin) have no pass/fail concept, only a measured value or a foul |
| **B4 Progressive bar** | Starting threshold; increment schedule; attempts permitted per threshold; elimination rule (3 consecutive misses, or template-declared count); pass-to-a-later-threshold option; countback, falling through to a jump-off/decider if countback also ties |
| **B5 Single metric, whole field** | The metric itself (same shape as B1 — one value per participant); dead-heat handling; the precision that actually separates competitors (hundredths of a second, not whole seconds) |
| **B6 Aggregate legs** | An **ordered list of legs, each carrying its own full Nature + Template** (recursive — a leg can itself be B1, B3, whatever its own event actually is); the aggregation rule: sum of raw values (triathlon sums times) vs. sum of **converted points via a scoring table** (decathlon converts each leg's raw performance, then sums) vs. sum of per-leg ranks; **plus `aggregate_tiebreak_rule`** — declares how a tie in the *aggregate* total is broken once every leg's own tie is already resolved (e.g. IAAF combined-events precedent: best single-event score among the tied athletes). **Added 2026-09-17 — see [[module-tms-scoring-axis-guardrails]] §3/G-4**, not yet reflected elsewhere this schema is referenced. |
| **B7 Direct outcome** | No numeric parameters. Declares which Reason Codes apply (Submission / Forfeit / Disqualified / Retired) and whether a partial score is retained for `Retired` |

---

## 3. Two kinds of tie — kept structurally separate

These get conflated easily and must not be:

1. **Match-level tie** — a single B1 football match ends 2–2. Resolved by the **Template's own** extra-time / penalty-shootout / golden-point / jump-off rule — or the raw tie simply stands as the recorded result if the tournament **Format** permits a draw at all (League: yes; Knockout: no, so the Template's tiebreak mechanism activates).

2. **Standings-level tie** — three teams finish a Round Robin group on equal points. Already locked in [[module-tms-scoring]] §3: Points → Head-to-Head mini-table → **the Template's declared metric chain** (each metric with its own direction) → Fair Play → Toss.

**Decision (2026-08-25): the Template declares the match-level tiebreak mechanism; the Format only decides whether an unresolved draw is allowed to stand.** A Knockout format never invents its own tiebreak rule independent of the sport — it triggers whatever the Template already specifies for this nature/sport. This keeps a sport's tiebreak behavior consistent across every tournament it appears in, rather than letting it vary by which format happened to be chosen.

The RR standings-level metric chain (item 2) is a **separate declaration** from the match-level tiebreak (item 1) — a Template exposes both independently. Nothing about resolving one drawn match tells you how to break a tie in a league table, and vice versa.

---

## 4. Template Library — TMS-owned, not GMS

**Decision (2026-08-25): Templates are reusable, saved by the organizer, not re-typed per tournament.**

- **Owned by TMS, not Sports Library/GMS.** A Template is not master data *about* the sport (that's Nature, owned by GMS) — it's tournament rule *configuration*, which is squarely TMS's job per its own charter ([[module-tms]]: "TMS never owns master data... it consumes those"; a Template is not consumed, it's authored here).
- **Keyed to a Nature.** A template built for A1×B2 cannot be attached to an Event Discipline whose Nature is A2×B5 — the picker filters to templates matching the ED's resolved Nature, exactly as Sports Library filters Sport Category options by Gender.
- **Where it's configured:** at Create Tournament → Add Event Discipline, immediately after the cascade resolves that ED's Nature ([[module-tms-sport-taxonomy-cascade]]), a new step offers: pick a matching saved Template from the library, **or** configure one inline. Inline configuration can optionally be saved back to the library under a name (e.g. "BWF Badminton Singles") for reuse on the next tournament.
- **Open item T-1 — Template Library visibility/ownership scope is not decided here.** Likely candidates, by precedent: owned by the creating organisation and visible only within it, project-wide for Industry (mirrors [[module-bms-rbac-prd-section]] FR-RB-41's custom-role visibility pattern) — but this needs its own confirmation before build, not assumed from precedent alone.

---

## 5. Freeze point — resolves N-7

**Nature and Template freeze onto the tournament event together, at the same moment, by the same mechanism** — Event Discipline creation, per [[module-tms-scoring]] §2.6. This is one freeze event, not two: a tournament's scored matches are built against a single immutable (Nature, Template) snapshot pair, never against a live-editable pair that could drift independently.

Editing a Template *after* scoring has begun (wrong template picked, admin correction) requires an explicit re-freeze action on the event — out of scope to design the exact UX here, but the governing rule carries over unchanged: **never silently retro-change a match that has already been scored.**

---

## 6. Direction flag — resolves N-4

**Decision: every metric in a Template carries an explicit direction (higher-is-better / lower-is-better), defaulted from its Axis A, overridable per metric — stored explicitly on the contract, never normalized to higher-is-better at write time.**

Normalizing at write time was rejected: it destroys the raw recorded value's real-world meaning. A swimmer's actual 47.2 seconds becoming some derived, direction-flipped number is bad for display, bad for record-keeping, and bad for admin trust in what the system actually stored. The direction flag travels with the metric; every downstream consumer (margin calculation, standings, tiebreak) reads it rather than assuming.

---

## 7. Rebuilt Match Outcome contract — resolves D1, D2, D3

[[module-tms-scoring]] §4 flagged three defects in the previous contract. All three are resolved by fields the Template now supplies:

**D2 first, because it forces a structural split.** B5 (Single metric, whole field) has no "versus" — it produces one measured-value-plus-rank row per participant across a whole field, not a mirrored two-sided pair. The contract therefore needs **two outcome shapes**, selected by the event's Nature:

| Shape | Used for | Structure |
|---|---|---|
| **Pairwise Outcome** | B1, B2, B3, B4, B6, B7 (two-sided) | Per participant: `outcome` (Win/Loss/Draw/NoResult), `units_won`, `metric_value`, `margin`, `units_margin` |
| **Field Result** | B5 (N-participant) | Per participant: `metric_value`, `rank`, `tie_group_id` (participants sharing a rank share a `tie_group_id`) |

**D1 — `margin` fixed.** Direction-aware by construction: `margin = own_value − opponent_value` when the metric is higher-is-better, `margin = opponent_value − own_value` when lower-is-better. Either way, `margin` always reads as "how much I won by" — never a raw subtraction that goes negative-but-winning for a lower-is-better metric.

**D3 — `units_margin` added.** Exists only where the Nature is B2 (Nested units), and is sourced directly from the Template's declared hierarchy — e.g. `sets_margin`, and `games_margin` computed within the winning set specifically. A B1 football match has no `units_margin` at all; it simply doesn't apply, and the field is absent rather than zero.

Every other field from the original contract (`match_id`, `result_type`, `reason_code`, `winner_participant_id`/`is_draw`, `counts_as_played`, `result_status`, `version`, `published_at`, `published_by`) carries forward unchanged.

---

## 8. Open items

| # | Item | Position taken |
|---|---|---|
| **T-1** | Template Library ownership/visibility scope (org-owned vs project-wide) | Not decided — flagged in §4, precedent exists but not confirmed |
| **T-2** | Exact UX for re-freezing a Template after scoring has begun (§5) | Governing rule stated (never silently retro-change), UX undesigned |
| **T-3** | B6 aggregate-legs points-conversion tables (decathlon-style) — where do official scoring tables live, and can an organizer define a custom one for a non-standard combined event? | Not designed — referenced only |
| **T-4** | Does a Field Result's `tie_group_id` (D2) feed into qualification/advancement identically to how a Pairwise Outcome's `is_draw` does, or does B5 need its own advancement rule? | **Resolved 2026-08-26 — see [[module-tms-format-field]] FF-6/FF-7.** B5 gets its own rule, not a reuse of `is_draw`: a tie at the last qualifying position advances every tied participant (never an arbitrary cut), and the next round's heat math simply absorbs the larger field. |
| **T-5** | Full Axis A × Axis B legality matrix, tie-break mechanism per Axis B composition, and the Template Setup authoring flow (which Nature pairs are even offerable, and where) | **Resolved 2026-09-17 — see [[module-tms-scoring-axis-guardrails]].** Also resolves [[module-tms-scoring]] N-2 and adds `aggregate_tiebreak_rule` to this document's B6 row (above). |

---

**Related:** [[module-tms-scoring]] (Axis A/B taxonomy this section builds on; §4 D1–D3, §7 N-4/N-7 resolved here) · [[module-tms-sports-library]] (Nature ownership, O4 Templates field this section designs) · [[module-tms-sport-taxonomy-cascade]] (where the Template picker sits in Create Tournament) · [[module-bms-rbac-prd-section]] (custom-role visibility precedent cited in T-1) · [[module-tms-format-field]] (resolves T-4)
