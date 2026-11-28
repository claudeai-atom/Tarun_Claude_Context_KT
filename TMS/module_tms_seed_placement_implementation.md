---
name: module-tms-seed-placement-implementation
description: TMS Elimination — developer implementation guide for seed placement: data model, 8-step generation pipeline, pseudocode, reference tables, worked example, and test assertions.
metadata:
  type: project
---

# Seed Placement — Implementation Guide

Developer-facing companion to [[module-tms-seed-placement]] (which states the *rules*). This document states *what to build*. Where a genuine choice exists it is called out explicitly; everything else is fixed.

**Scope:** generating a Single Elimination Round 1 layout from a participant list. Losers Bracket placement is a separate fixed positional template ([[module-tms-elimination-edge-cases]]) and is not derived from this logic.

---

## 0. The contract

One pure function, called once, at draw generation:

```
generateDraw(participants[], drawSize, seedingMethod, options)
  -> { positions[], matches[], audit }
```

It must be **deterministic**: same inputs + same stored RNG seed = byte-identical output. No randomness at render time, no randomness on re-read. This is the single most important property, because draw disputes are resolved by re-running this function.

---

## 1. Data model

Persist all three of these at generation. Do not recompute any of them on read.

**`draw`**

| Field | Type | Notes |
|---|---|---|
| `draw_size` | int | power of two, 2–256 |
| `seeding_method` | enum | RANKING / SERPENTINE / CUSTOM / PARTIAL / RANDOM |
| `rng_seed` | bigint | REQUIRED whenever any random step ran; makes the draw reproducible |
| `generated_at`, `published_at` | timestamp | `published_at` non-null ⇒ structure immutable |

**`draw_entry`** — one row per bracket position, `draw_size` rows total, phantoms included

| Field | Type | Notes |
|---|---|---|
| `position` | int | 1…draw_size, top to bottom. **This is the canonical order.** |
| `seed_number` | int | 1…draw_size, unique |
| `participant_id` | FK, nullable | NULL = phantom slot. This is how a bye is represented. |

**`match`**

| Field | Type | Notes |
|---|---|---|
| `round` | int | 1 = Round 1 |
| `match_number` | int | 1…(draw_size / 2^round), top to bottom |
| `home_source`, `away_source` | ref | a `draw_entry.position` in Round 1, a `match.id` in later rounds |
| `is_bye` | bool | exactly one real entrant |
| `winner_participant_id` | FK, nullable | pre-filled at generation when `is_bye` |

> **Decision — represent byes as real match rows.** [[module-tms-elimination-edge-cases]] says a bye recipient "advances without a recorded match." Implement that as a persisted row with `is_bye = true`, `status = COMPLETED`, winner pre-set, then hide it from schedules, scoring UI, and statistics. Do **not** skip creating the row: uniform rows keep bracket rendering and advancement single-path. A missing row pushes a null check into every downstream consumer.

---

## 2. The pipeline — 8 steps

### Step 1 — Resolve seed order

Produce `seedOrder[1..P]`, an array of participant IDs indexed by seed number. **This is the only step that varies by seeding method.**

```
switch (seedingMethod):
  RANKING, SERPENTINE:
      sort participants by ranking value (best first)
      break ties by head-to-head if available, else shuffle(rng)
  CUSTOM:
      read admin-entered seed numbers; must be contiguous 1..P
  PARTIAL:
      seeds 1..N from admin; shuffle(rng) the remaining participants
      and assign them seed numbers N+1..P
  RANDOM, NO_SEEDING:
      shuffle(rng) all participants -> seed numbers 1..P
  STAGE_2_QUALIFIERS:
      band by Stage 1 finishing rank (all group winners, then all
      runners-up, then all thirds); order within each band by the
      Round Robin standings tiebreak chain
```

Every call to `rng` must come from a seeded generator whose seed is stored on `draw.rng_seed`. Never use an unseeded language-default RNG.

### Step 2 — Pad to draw size

```
for s = P+1 to drawSize:
    seedOrder[s] = null        // phantom
```

Phantoms are ordinary array members from here on. **There is no separate bye-allocation pass** — this padding *is* the bye logic.

### Step 3 — Build the seed-to-position map

The core algorithm. Method-independent: every seeding method uses it unchanged.

```
function slotSeeds(drawSize):
    a = [1, 2]
    while length(a) < drawSize:
        m = length(a) * 2
        b = []
        for each s in a:
            b.append(s)
            b.append(m + 1 - s)
        a = b
    return a          // a[i] = seed number occupying position i+1
```

Five lines. Generate the tables, do not hand-code them, and do not write a special case per draw size.

*Why it works, if you need to reason about it:* each doubling replaces every seed `s` with the pair `s` and its complement `m + 1 − s` — exactly the "split each block in half and snake the seeds into the two halves" method used to draw brackets by hand. Reading the output top to bottom yields correct halves, quarters, and eighths automatically.

### Step 4 — Place participants

```
for pos = 1 to drawSize:
    seedNo = slotSeeds[pos]
    insert draw_entry(position       = pos,
                      seed_number    = seedNo,
                      participant_id = seedOrder[seedNo])   // may be null
```

### Step 5 — Build Round 1 matches

```
for m = 1 to drawSize/2:
    home = draw_entry at position (2m - 1)
    away = draw_entry at position (2m)
    isBye = exactly one of (home.participant_id, away.participant_id) is null
    insert match(round = 1, match_number = m,
                 home_source = home.position, away_source = away.position,
                 is_bye = isBye,
                 winner = isBye ? the non-null participant : null)
```

### Step 6 — Build later rounds as empty shells with pointers

```
roundCount = log2(drawSize)
for r = 2 to roundCount:
    for m = 1 to drawSize / 2^r:
        insert match(round = r, match_number = m,
                     home_source = match(r-1, 2m-1).id,
                     away_source = match(r-1, 2m).id)
```

Advancement at match completion then reduces to one line: **the winner of round `r` match `m` goes to round `r+1` match `ceil(m/2)`** — home slot if `m` is odd, away slot if `m` is even.

### Step 7 — Cascade byes

Immediately after generation, walk rounds ascending. A match whose two feeders both resolve to "no participant" is itself empty; a match with exactly one real entrant is a bye and resolves immediately. Under the validation in §6 this loop only ever fires in Round 1 — implement it as a loop anyway, so an oversized draw degrades gracefully instead of producing a broken bracket.

### Step 8 — Validate, then persist atomically

Run every assertion in §5 **before** committing. A draw that fails one is a generation defect: roll back the transaction and raise an internal error. Never persist a partially-valid bracket.

---

## 3. Reference tables

Use these as fixtures. They are the expected output of `slotSeeds()`.

| Draw | Seed by position (1 → N) |
|---|---|
| 2 | 1, 2 |
| 4 | 1, 4, 2, 3 |
| 8 | 1, 8, 4, 5, 2, 7, 3, 6 |
| 16 | 1, 16, 8, 9, 4, 13, 5, 12, 2, 15, 7, 10, 3, 14, 6, 11 |
| 32 | 1, 32, 16, 17, 8, 25, 9, 24, 4, 29, 13, 20, 5, 28, 12, 21, 2, 31, 15, 18, 7, 26, 10, 23, 3, 30, 14, 19, 6, 27, 11, 22 |

Draw 16 seen structurally:

| Level | Contents |
|---|---|
| Top half | 1, 16, 8, 9, 4, 13, 5, 12 |
| Bottom half | 2, 15, 7, 10, 3, 14, 6, 11 |
| Quarters | {1,8,9,16} · {4,5,12,13} · {2,7,10,15} · {3,6,11,14} |
| Round 1 | 1v16, 8v9, 4v13, 5v12, 2v15, 7v10, 3v14, 6v11 |

### Display convention

Store the canonical order above. If the bracket should show Seed 2 on the **bottom** line (the familiar hand-drawn look), reverse the lower half **in the renderer only** — it is a pure display transform that changes no pairing and no result. Do not persist a mirrored order; two orderings in the database will eventually disagree.

---

## 4. Worked example — 13 participants, draw size 16

`byes = 16 − 13 = 3`. Seeds 14, 15, 16 are phantom.

| Match | Pos | Home | Pos | Away | Result at generation |
|---|---|---|---|---|---|
| R1-M1 | 1 | Seed 1 | 2 | phantom 16 | **BYE** → Seed 1 advances |
| R1-M2 | 3 | Seed 8 | 4 | Seed 9 | playable |
| R1-M3 | 5 | Seed 4 | 6 | Seed 13 | playable |
| R1-M4 | 7 | Seed 5 | 8 | Seed 12 | playable |
| R1-M5 | 9 | Seed 2 | 10 | phantom 15 | **BYE** → Seed 2 advances |
| R1-M6 | 11 | Seed 7 | 12 | Seed 10 | playable |
| R1-M7 | 13 | Seed 3 | 14 | phantom 14 | **BYE** → Seed 3 advances |
| R1-M8 | 15 | Seed 6 | 16 | Seed 11 | playable |

Byes landed on Seeds 1, 2, 3 — the top three — with no bye-assignment code anywhere. That is the expected outcome and the quickest smoke test that Steps 2–5 are wired correctly.

**Generalisation to assert in tests:** phantoms occupy seeds `P+1…D`, whose Round 1 partners are exactly seeds `1…(D−P)`. Byes therefore always fall on the top `(D−P)` seeds, in order, by construction.

---

## 5. Test assertions

Run the structural four against **every** draw size 2…256 and every seeding method:

1. `slotSeeds(D)` is a permutation of `1…D` — no duplicates, no gaps.
2. Every Round 1 pair sums to `D + 1`. *(Fastest single check that the map is correct.)*
3. Separation: for every `k` where `2^k ≤ D`, the top `2^k` seeds each sit in a different block of size `D / 2^k`. This is the formal version of "Seeds 1 and 2 can only meet in the Final, 1–4 no earlier than the Semi, 1–8 no earlier than the Quarter."
4. Match count is `D − 1`; round count is `log2(D)`; every non-final match has exactly one outbound advancement pointer.

Behavioural cases:

5. `P = D` → zero byes, zero phantoms.
6. `P < D` → bye count is `D − P`, recipients are exactly seeds `1…(D−P)`.
7. Same inputs + same `rng_seed` → identical output, across processes and machines.
8. `CUSTOM` with a non-contiguous seed list → rejected before generation, not silently repaired.
9. `RANKING` with a participant missing a ranking value → blocked, offending participants named.
10. Regenerate after a pre-publication participant change → full re-run, with every prior `draw_entry` and `match` row replaced, not patched.

---

## 6. Validation gap found during verification — needs a product decision

[[module-tms-format-elimination]] Bye Rule 1 states "byes generated only in Round 1." **That holds only when `drawSize ≤ 2 × participantCount`.**

Admin can override draw size upward, since the size table is only a suggestion. At `P = 7, D = 16`, seeds 8 and 9 are *both* phantom, so R1-M2 has no entrants at all — and Seed 8's would-be Round 2 opponent receives a **second** bye. At `P = 5, D = 16` there are three such empty matches.

Recommendation — add and enforce:

| ID | Rule | Behavior |
|---|---|---|
| VAL-SP-6 | `drawSize ≤ 2 × participantCount` | Block generation: "A draw of {D} for {P} participants would give some participants two byes. Use a draw size of {suggested}." |

This keeps Rule 1 true, keeps every bye in Round 1, and preserves competitive fairness. Step 7's cascade loop stays as a safety net regardless.

---

## 7. Do not build

- **No drag-and-drop of participants into positions.** Position is derived from seed number. To move someone, change their seed and regenerate. A manual override silently breaks the §5 assertion 3 separation guarantee, and there is no way to detect it afterwards.
- **No per-seeding-method placement code.** One `slotSeeds()` for all methods. If `if (method == SERPENTINE)` appears inside placement, Step 1 and Step 3 have been conflated.
- **No re-derivation of positions on read.** Render from `draw_entry`.
- **No structural edits once `published_at` is set.** Post-publication withdrawal produces a walkover against the existing position, never a re-placement.

Related: [[module-tms-seed-placement]], [[module-tms-format-elimination]], [[module-tms-elimination-edge-cases]], [[module-tms-draws-flow-clarifications]].
