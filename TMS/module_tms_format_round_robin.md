---
name: module-tms-format-round-robin
description: TMS Round Robin competition configuration — groups, group size, play-count, allocation, seeding, qualification, tiebreakers, draw/participant-modification rules, edge cases.
metadata:
  type: project
---

**Round Robin configuration** in [[module-tms]], part of [[module-tms-stage-architecture]]. Available only after Competition is created, participants approved via GMS, and participant list populated into TMS.

**Prerequisites:**
| ID | Requirement |
|---|---|
| PRE-1 | Competition must exist |
| PRE-2 | Format must be Round Robin |
| PRE-3 | Approved participants/teams available from GMS |
| PRE-4 | Participant count ≥ 2 |
| PRE-5 | Competition not yet published |

**Configuration parameters:**

1. **Number of Groups** — GRP-1: min 1. GRP-2: max = total participants. GRP-3: group count ≤ participant count. GRP-4: largest/smallest group size differ by ≤1. Negative validation: groups > participants → reject ("Number of groups cannot exceed total participants"). When N does not divide evenly by G, *which* group receives the extra participant is governed by GRP-5 below.

2. **Group Size** — GS-1: min 2. GS-2: total participants ≤ total capacity. GS-3: group size is derived, never entered by the admin — `base = floor(N/G)`, `remainder = N mod G`, and `remainder` groups receive `base + 1` (see GRP-5 for which ones). Reject if any group size < 2 or participants > capacity.

3. **Participants Play Each Other** — Once (Single RR): formula N×(N-1)/2, e.g. 6 teams → 15 matches. Twice (Double RR): formula N×(N-1), e.g. 6 teams → 30 matches. Warn if estimated match count exceeds operational capacity ("Competition duration may significantly increase").

4. **Group Allocation Method** — Random (grassroot/recreational, must stay balanced), Seeded (by ranking), Manual (federation mandate, geographic separation, special rules). Validation: group capacity cannot be exceeded.

5. **Seeding Method** — No Seeding (random), Ranking Based (imported/internal/manual rankings, seed 1→A, seed 2→B...), **Serpentine (recommended)**: snake order, e.g. 4 groups: A=1,B=2,C=3,D=4, then D=5,C=6,B=7,A=8. Custom (admin manual assignment). Validation: duplicate seeds not allowed.

6. **Qualification Type**:
   - **Top N Teams**: qualification count = Advance Per Group × Number of Groups.
   - **Top N + Best Losers** (used by FIFA World Cup, Olympics): Step 1 — top N per group qualify directly. Step 2 — collect next-ranked participants (e.g. all 3rd-placed teams). Step 3 — compare using tiebreakers. Step 4 — top performers qualify. Example: 4 groups' 3rd-placed teams score 7/6/7/5 pts → A and C's 3rd-place teams qualify (tie between A and C would need tiebreaker cascade).

7. **Direct Qualifiers Per Group** — reject if Advance Per Group > Group Size; warn if Advance Per Group = Group Size ("No elimination will occur").

8. **Tiebreaker Rules** — recommended priority: Points → Head-to-Head → Goal Difference → Goals Scored → Fair Play → Toss. (Note: the qualification-type section's example uses Points → Goal Difference → Goals Scored → Fair Play → Toss, i.e. **omits Head-to-Head** — inconsistent with the recommended list here; flag as a spec gap to resolve.)

**Remainder assignment — resolved 2026-08-10:**

Group sizes and participant placement were previously two independent mechanisms: sizes were fixed
first (`remainder` extras defaulted to the first groups by array index), then teams were filled in.
The two disagree — ranking-based wrap naturally lands the extra in the first groups, serpentine
does not — so the fixed default silently overrode the allocation method's own logic.

- GRP-5: **Which group receives the extra participant is derived from the allocation method's own fill order**, never from a fixed positional default. Group sizes are an *output* of allocation, not an input to it.

  | Allocation method | Larger group(s) | Basis |
  |---|---|---|
  | Ranking Based | First `remainder` groups | The A→B→C wrap deposits the leftover there naturally |
  | Serpentine | Per GRP-6 (parity-dependent) | Direction of the final partial pass |
  | Random / No Seeding | Drawn by lot from `rng_seed` | No seeding principle to inherit |
  | Manual | Lot-derived starting layout; admin may reassign with a recorded reason | Admin is the authority, but GRP-8 still binds |

- GRP-6: **Serpentine's landing group alternates with the parity of `base`.** Pass k runs left→right iff k is odd. The leftover participants are placed on pass `base + 1`, therefore: `base` even → first `remainder` groups; `base` odd → last `remainder` groups. Worked cases: 11 in 2 (`base`=5, odd) → Group B is the 6-team group. 16 in 5 (`base`=3, odd) → Group E holds 4. 12 in 5 (`base`=2, even) → Groups A and B hold 3. Never hardcode "first" or "last".

- GRP-7: **The slot board is built from the fill, not before it.** No allocation pass may encounter a full group mid-sequence. Under the previous ordering, serpentine on 16 in 5 wanted Group E to hold four while the board had already given four slots to Group A — an undefined collision. Deriving sizes after the method resolves makes the condition unreachable by construction; if detected at runtime, block generation and log it as a system error.

- GRP-8: **The ≤1 spread (GRP-4) is enforced on every save, not only at board construction.** Once sizes derive from placement, Manual allocation could otherwise produce 8/3. Validate largest − smallest ≤ 1 on each Manual save.

- GRP-9: **The remainder lot/manual control is visible only when `allocation_method ∈ {Random, No Seeding, Manual}`.** Under Ranking Based and Serpentine the larger group is already determined by the method; render a read-only statement instead ("Group E is larger — set by Serpentine order"), never an editable control that appears to offer a choice the method has already made.

- GRP-10: **Uniform qualifiers across unequal groups produce unequal qualification difficulty.** Direct Qualifiers Per Group is a single value applied to every group, so a remainder split makes the larger group measurably harder to escape — 11 in 2 with 2 qualifiers each is 2-of-6 (33%) versus 2-of-5 (40%). Compute and display `advance_rate = qualifiers ÷ group_size` per group at config time. This is the substantive reason GRP-5 matters at all.

**Bye Management (Round Robin):** distinct mechanism from elimination byes — rotation-based, not bracket-slot-based.

**Prerequisites:**
| ID | Requirement |
|---|---|
| PRE-RRB-1 | Round Robin format selected (or Round Robin as Stage 1 in a multi-stage competition) |
| PRE-RRB-2 | Evaluated per group independently — that group's participant count is odd |
| PRE-RRB-3 | Round-by-round schedule generation has been triggered (byes are computed during scheduling, not at initial group draw) |

**Rules:**
- RRB-1: Even group size → no byes; every participant plays every round.
- RRB-2: Odd group size → exactly one bye per round within that group. Standard round-robin rotation (circle method with a phantom participant filling the odd slot) guarantees every participant receives exactly one bye across a single leg (N rounds for N odd participants).
- RRB-3: Double Round Robin — bye rotation resets **independently per leg** (confirmed decision). Each participant gets one bye in Leg 1's rotation and one bye in Leg 2's rotation (2 total across the competition if group size stays odd); Leg 2 need not repeat the same round-number pattern as Leg 1.
- RRB-4: **Bye-round points are admin-configurable per competition/stage**, not hardcoded — setting has two options: "Bye Points: None (0)" or "Bye Points: Winner Credit" (full match-win points as if the participant won that round). Admin selects one at competition/stage setup; applies uniformly to all bye rounds in that stage.
- RRB-5: A bye round is not a match — no result-entry screen, no opponent, no walkover flag. It is a schedule/standings artifact only.
- RRB-6: Games-played denominator — for any tiebreaker/normalization logic (e.g. the points-per-game normalization already flagged as an open gap above for unequal groups), bye rounds must **never** increment "games played," regardless of the Bye Points setting chosen. Winner Credit is a points allocation, not a played match.
- RRB-7: **A bye is a scheduling artifact, not a missing opponent.** Every participant still plays every other participant in the group — the full match set is unchanged. The bye exists only because a participant can play at most one match per round: with an odd group size, each round has one participant left over after pairing. Group of 5 → 10 matches, max 2 pairs per round → 5 rounds, 1 leftover each round. Group of 6 → 15 matches, 3 pairs per round, 5 rounds, zero leftovers.
- No byes when: group size is even; Round Robin used as Stage 2 (not permitted — Stage 2 is knockout-only per [[module-tms-stage-architecture]], so N/A there).

**Bye allocation — resolved 2026-08-07:**

- RRB-8: **Byes are allocated to positions in the group table, never to participants directly.** For a group of odd size N, the circle-method rotation (fixed slot 0, phantom rotating through the remaining slots) yields a bye-by-position sequence determined solely by N. For N=5 that sequence is always pos1 → pos4 → pos2 → pos5 → pos3:

  | Round | Matches | Bye |
  |---|---|---|
  | 1 | pos2–pos5, pos3–pos4 | pos1 |
  | 2 | pos1–pos5, pos2–pos3 | pos4 |
  | 3 | pos1–pos4, pos5–pos3 | pos2 |
  | 4 | pos1–pos3, pos4–pos2 | pos5 |
  | 5 | pos1–pos2, pos4–pos5 | pos3 |

- RRB-9: **Group Allocation Method does not allocate byes.** It determines group membership (and therefore which groups are odd and have byes at all), and it determines which participant occupies which position — nothing more. The rotation itself is identical under Random, Seeded, and Manual. Position order by method:

  | Group Allocation Method | Position order source | Reproducibility |
  |---|---|---|
  | Seeded (Ranking Based / Serpentine / Custom) | Drawn separately from seed order — see RRB-15 | Reproducible from the stored `rng_seed` (`position_order` stream) |
  | Random | The allocation draw order itself, reused as rotation order | Reproducible from the stored `rng_seed` |
  | Manual | Admin explicitly orders the group table as part of Manual setup | Stored explicit position order |

- RRB-10: **Under Manual allocation, ordering the group table is a required setup step**, not optional. The system must never fall back to data-entry order — doing so lets an incidental action (who the admin typed first) silently decide who rests in Round 1. Validation: the submitted order must contain every member of that group exactly once. Manual ordering makes bye timing an intentional, auditable lever (federation mandate, travel, broadcast slots).
- RRB-11: **Random allocation reuses the allocation draw order** as the rotation order rather than re-randomizing separately; the `rng_seed` must be persisted so the bye schedule is reproducible for dispute resolution and audit. The same seed now drives three named streams — `placement`, `remainder` (GRP-5) and `position_order` (RRB-15) — each independently replayable. A re-draw re-rolls all three together.
- RRB-12: **Post-generation bye reassignment is rejected.** Editing a single bye does not merely move who sits out — it corrupts the leg's pairing set. Worked example, N=5 Round 3 (pos1–pos4, pos5–pos3, bye pos2): moving the bye to pos5 produces pos1–pos4, pos2–pos3, bye pos5 — but pos2–pos3 was already played in Round 2, and pos5–pos3 now never happens. The admin's only lever is to change the position order and regenerate the entire rotation, permitted pre-publication only per DR-2/DR-5.
- RRB-13: **Bye schedule preview is mandatory before publish.** Since position order now determines bye timing under all three allocation methods, the round-by-round bye schedule must be shown in the pre-publish preview alongside group distribution, so bye timing is reviewed rather than discovered after publication.
- RRB-14: Bye **count** is equal by construction and is not a policy choice — odd group of N → N rounds, one bye per round, each participant exactly once per leg; even group → zero byes for all. Only bye **timing** varies by position order. Equal count breaks in exactly three cases, all handled elsewhere: mid-leg withdrawal before the participant's bye comes up, Double RR legs rotated inconsistently (see RRB-3), and manual post-generation edits (prohibited by RRB-12).

- RRB-15: **Position order within a group is drawn independently of seed order — resolved 2026-08-10.** Seeding continues to determine which *group* a participant lands in; it no longer determines which *position* they occupy inside it. RRB-8's sequence always begins at pos1, so tying position to seed made the top seed sit out Round 1 in every odd group of every tournament — structural, not incidental. Drawing position order separately costs nothing (bye counts are equal either way per RRB-14) and removes a recurring fairness-optics problem. The draw is persisted via the `position_order` stream of `rng_seed`.

- RRB-16: **Unequal groups desynchronise the round calendar iff the larger group size is odd.** Rounds per leg = `n − 1` where `n` = group size if even, size + 1 if odd. Consecutive sizes `2k` and `2k−1` therefore share the same `n` and run the same number of rounds; sizes `2k+1` and `2k` differ by two rounds. 11 in 2 → 6 and 5 → both 5 rounds, aligned. 9 in 2 → 5 and 4 → 5 rounds versus 3, so the smaller group finishes two full rounds early. Flag at config time whenever max(rounds) ≠ min(rounds) across groups, since it gates Stage 2 start and leaves early finishers idle.

**Draw generation rules:**
| ID | Rule |
|---|---|
| DR-1 | Draw generation allowed only after participant approval |
| DR-2 | Draw regeneration allowed only before publication |
| DR-3 | Participant changes after draw generation trigger review workflow |
| DR-4 | Admin may manually modify groups or regenerate draws |
| DR-5 | Published competitions lock structural changes |

**Participant modification:**
- Before publish: add/remove participants, change seeds, regenerate draws all allowed.
- After publish: participant/group/seeding changes restricted; match operations, result updates, permission-based rescheduling still allowed.

**Edge cases:**
| Edge Case | Behavior |
|---|---|
| One participant only | Competition cannot start |
| Participant withdraws after publication | Remaining matches become walkover/admin decision |
| Entire group withdraws | Admin review mandatory |
| Tie persists after all tiebreakers | Toss/manual decision |
| Unequal groups with best losers | Normalize standings before comparison |
| Additional participants added pre-publication | Trigger review workflow |
| Draw regeneration requested after publication | Reject |

**Open fault-finding angles:**
- Tiebreaker priority inconsistency noted above (Head-to-Head present in one list, absent in the qualification example) needs resolution before build.
- "Normalize standings before comparison" for unequal groups (best-losers case) — no formula given. Standard approaches (points-per-game vs raw points) should be specified since GRP-4 already allows group-size drift of 1, making this a near-certain real scenario.
- No rule stated for Double Round Robin tiebreakers when head-to-head is split 1-1 (each side won once) — does it fall through to goal difference immediately, or use aggregate score across both legs?
- Interaction with [[module-tms-stage-architecture]]: if Round Robin is Stage 1 and qualifier count doesn't match Stage 2 draw size (power of two), no bye/wildcard rule is defined here — see stage-architecture doc.
- ~~**Seeded allocation leaves a visible seed→bye correlation (open).**~~ **RESOLVED 2026-08-10 — see RRB-15.** Position order is now drawn independently of seed order under Seeded allocation; seed order still governs group *placement*. Resolved for all three methods: Manual (RRB-10), Random (RRB-11), Seeded (RRB-15).
- **Bye timing fairness is not modelled at all.** A final-round bye means that participant's fixtures end early and rivals play the last round knowing the exact total to chase; a bye in the last round of Leg 1 plus the first round of Leg 2 creates two consecutive idle rounds. RRB-8 through RRB-16 make timing *deterministic and visible*, but define no constraint against these patterns. Decide whether Double RR leg offsets must avoid back-to-back byes across the leg boundary.
- **Should Round Robin drop Ranking Based / No Seeding, matching Elimination? (open).** Part 2 of `prompt_tms_round_robin_base44.md` records a decision that Elimination's Seeded mode uses **Serpentine only**. Round Robin still offers all four seeding methods, which forces GRP-5 to carry four cases instead of two and leaves the two formats behaving differently for no stated reason. Decide deliberately rather than letting them drift.

**Bronze Medal Match / placement matches do not apply to Round Robin-only competitions** — see [[module-tms-bronze-medal-match]] (applicability table) and VAL-BM-2 (Stage format = Round Robin → hide Bronze Match option). League table standings (via the tiebreaker cascade above) already rank 1st/2nd/3rd directly. This only changes when Round Robin is Stage 1 of a League + Knockout competition — see [[module-tms-stage-architecture]].

Related: [[module-tms]], [[module-tms-stage-architecture]], [[module-tms-format-elimination]], [[module-tms-bronze-medal-match]].
