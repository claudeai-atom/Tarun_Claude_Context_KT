---
name: module-tms-format-elimination
description: TMS Elimination Engine — Single/Double Elimination config, draw size, seeding, re-seeding, placement matches, bye management, round naming, edge cases.
metadata:
  type: project
---

**Elimination Engine** in [[module-tms]], part of [[module-tms-stage-architecture]]. Supports standalone knockout competitions and knockout stages following Round Robin.

**Prerequisites:**
| ID | Requirement |
|---|---|
| PRE-E-1 | Competition must exist |
| PRE-E-2 | Elimination format selected |
| PRE-E-3 | Participants available via approved registration or previous-stage qualification |
| PRE-E-4 | Competition not published |

**Field 1 — Elimination Type:** Single Elimination (1 loss = eliminated) or Double Elimination (2 losses = eliminated). FR-E-1/FR-E-2: both must be supported.

**Field 2 — Draw Size:** allowed values are powers of two: 2, 4, 8, 16, 32, 64, 128, 256 (VAL-E-1). VAL-E-2: draw size cannot be less than participant count. Auto-suggestion:
| Participants | Suggested Draw |
|---|---|
| 5–8 | 8 |
| 9–16 | 16 |
| 17–32 | 32 |
| 33–64 | 64 |
Admin may override.

**Field 3 — Seeding Method:** No Seeding (random), Random (unbiased shuffle — note the spec lists this as distinct from "No Seeding" without a clear functional difference; likely a spec redundancy to flag), Ranking Based (prevents top participants meeting early), **Serpentine (recommended)**: 1v16, 8v9, 5v12, 4v13 pattern — international standard (Olympics, World Championships), Custom (admin manual, for federation-mandated seeds). VAL-E-3: duplicate seeds prohibited. VAL-E-4: unapproved participants cannot receive seeds.

**Seed → bracket position placement:** the mapping from a resolved seed order to physical bracket slots is specified in [[module-tms-seed-placement]] (FR-E-8) — two-step model, one canonical slot-mapping algorithm shared by all methods.

**Field 4 — Re-seeding Between Rounds:** Yes/No. Without: fixed bracket. With: highest remaining seed vs lowest remaining seed each round. Some federations mandate dynamic re-seeding.

**Field 5 — Placement Matches:** None, Bronze Medal Match, Top 8 Classification, Full Classification — see [[module-tms-bronze-medal-match]] for detail (V1 scope recommended to just None/Bronze).

**Bye Management:**

**Prerequisites:**
| ID | Requirement |
|---|---|
| PRE-EB-1 | Elimination format selected, draw size set |
| PRE-EB-2 | Draw Size > Participant Count |
| PRE-EB-3 | Seeding method resolved (determines whether Rule 2 or Rule 3 applies) |

**Rules:**
- Formula: `Byes = Draw Size − Participant Count` (e.g. 14 participants, draw size 16 → 2 byes).
- Rule 1: byes generated only in Round 1.
- Rule 2 (**byes are a bracket-slot property, not a separate allocation step** — confirmed decision): run the chosen seeding method (Serpentine, Ranking Based, etc.) across the *full* draw size first, populating every seed slot including the ones with no real participant. Wherever a slot's paired opponent is one of those empty positions, the real participant occupying the other slot automatically receives a bye — there is no separate "assign byes to Seed 1, Seed 2, ..." pass. This falls out naturally because Serpentine's protected-slot placement (1v16, 8v9, 5v12, 4v13, ...) already puts the highest seeds in the positions most likely to be phantom-paired whenever draw size > participant count.
- Rule 3: if No Seeding/Random is used (no seed order to derive protected slots from), byes are allocated randomly among real participant slots.
- Re-seeding interaction (Field 4 = Yes): a bye recipient enters the next round's re-seeding pool at their **original pre-tournament seed rank, unchanged** — there is no match result to move them up or down. Re-seeding logic must special-case bye advancers this way rather than treating a missing Round 1 result as an error.
- Double Elimination propagation: a Round 1 Winners-Bracket bye produces no loser, so the corresponding Losers-Bracket Round 1 slot for that pairing is itself empty/skipped, not backfilled with a placeholder. (This is the mechanical default; still validate against bracket-reset/Grand-Final-2 design once that separately-flagged open item is resolved.)
- No byes when: participant count = draw size; Placement Matches (Bronze Medal Match is a single fixed 2-entrant match — byes don't apply); Round Robin (that format's byes are rotation-based and admin-scored, not bracket-slot-based — see [[module-tms-format-round-robin]]).

**Round advancement — added 2026-09-14, see [[module-tms-scoring]] §10 for the full cross-format
picture:**
- **Field 4 = No (fixed bracket):** every round's match shells are created in full at draw-publish
  time; a later round's match holds unresolved "Winner of Match X" slots until Match X's result
  Publishes, at which point the winner is written into that slot automatically.
- **Field 4 = Yes (re-seeding):** only the current round's matches are concrete at any time. The
  next round's pairing (highest remaining seed vs. lowest) cannot be computed, and its match
  records don't exist, until every match in the current round has Published — schedule/venue
  assignment for that round then happens the same way it did for Round 1.

**Round Naming:** auto-generated from draw size, admin-overridable, propagated system-wide (FR-E-5/6/7).
| Draw Size | Round Sequence |
|---|---|
| 2 | Final |
| 4 | Semi Final → Final |
| 8 | Quarter Final → Semi Final → Final |
| 16 | Round of 16 → Quarter Final → Semi Final → Final |
| 32 | Round of 32 → Round of 16 → Quarter Final → Semi Final → Final |

**Edge cases:**
| Edge Case | Behavior |
|---|---|
| Only one participant | Declare winner after admin confirmation |
| Participant withdraws before publication | Regenerate draw |
| Participant withdraws after publication | Opponent receives walkover |
| Participant added before publication | Trigger review workflow |
| Participant added after publication | Reject |
| Participant count exceeds draw size | Reject |
| Duplicate participant detected | Reject |
| Draw regeneration after publication | Reject |
| Stage 1 not finalized | Block Stage 2 generation |
| Qualified participants exceed bracket size | Reject |
| Seeded participant withdraws before publication | Allow re-seeding |
| Seeded participant withdraws after publication | No re-seeding; walkover applies |

**Open fault-finding angles:**
- **Double Elimination is severely underspecified here** — this doc only covers "2 losses = eliminated" at a definitional level. Missing entirely: winners/losers bracket structure, bracket-reset behavior in the Grand Final (does the loser's-bracket finalist get a "second chance" game if they beat the winners'-bracket finalist once?), how byes propagate into the losers bracket, round naming for losers bracket (spec's round-naming table is Single-Elimination-shaped only). This is flagged as an open question in [[module-tms]] already — this spec does not close it.
- "Random" vs "No Seeding" as two separate seeding options with no stated behavioral difference — likely redundant, worth collapsing or clarifying before build.
- VAL-E-2 vs draw-size auto-suggestion: nothing stops admin overriding draw size downward below what qualified-participant count from Stage 1 requires — same gap noted in [[module-tms-stage-architecture]].

Related: [[module-tms]], [[module-tms-stage-architecture]], [[module-tms-format-round-robin]], [[module-tms-bronze-medal-match]], [[module-tms-seed-placement]].
