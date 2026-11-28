---
name: module-tms-round-robin-edge-cases
description: TMS Round Robin failure-mode matrix - edge cases, breakpoints, expected system behavior, validations, admin messaging, Stage 2 impact, and audit requirements.
metadata:
  type: project
---

# TMS Round Robin Edge Cases and Failure Segments

This document identifies where Round Robin competitions in [[module-tms]] can break, especially for group creation, seeding, match generation, byes, standings, tiebreakers, and Stage 1 to Stage 2 progression. It expands the edge-case notes in [[module-tms-format-round-robin]] and should be used for PRD writing, QA scenario design, UX review, and developer handoff.

## Failure-Mode Matrix

| Segment | Edge Case / Breakpoint | Expected System Behavior | Validation / Backend Rule | Admin Message / UX State | Impact on Stage 2 | Audit Required |
|---|---|---|---|---|---|---|
| Participant setup | Only 1 approved participant/team exists | Block Round Robin draw generation | Participant count must be >= 2 | "At least 2 approved participants are required to generate a Round Robin draw." | Stage cannot start; Stage 2 blocked | No |
| Participant setup | Duplicate participant/team received from GMS/registration sync | Block draw generation until duplicate is resolved | Unique participant identity per Event Discipline | "Duplicate participant detected. Resolve duplicates before generating groups." | No qualifiers can be derived | Yes, if admin manually resolves duplicate |
| Participant setup | Participant added after group generation but before publication | Allow review workflow: regenerate groups or manually place participant | Changes allowed only pre-publication; require group capacity validation | "Participant list changed after group generation. Review groups before publishing." | None if resolved pre-publication | Yes |
| Participant setup | Participant added after draw publication | Reject structural addition in V1 | Published draws are immutable | "Published draws cannot accept new participants. Create an admin note or handle outside the draw." | No change; Stage 2 qualification remains from published draw | Yes, attempted action |
| Participant setup | Participant withdraws before publication | Allow removal and require draw regeneration/review | Pre-publication participant removal allowed; generated groups become stale | "Participant removed. Regenerate or review groups before publishing." | None if resolved pre-publication | Yes |
| Participant setup | Participant withdraws after publication but before playing any match | Mark remaining matches as walkover/admin decision based on policy | Post-publication structural removal prohibited | "This participant is already in a published draw. Choose walkover or admin decision for affected matches." | Standings/qualification affected | Yes |
| Participant setup | Participant withdraws after some matches are played | Keep completed results; resolve future matches by walkover/admin decision | Completed matches remain immutable unless result-edit permission used | "Participant has completed matches. Future matches need a walkover/admin decision." | Standings and best-loser comparison may change | Yes |
| Group creation | Number of groups exceeds participant count | Reject configuration | group_count <= participant_count | "Number of groups cannot exceed total participants." | Stage cannot start | No |
| Group creation | Group size less than 2 | Reject configuration | Minimum group size = 2 | "Each group must contain at least 2 participants." | Stage cannot start | No |
| Group creation | Groups are uneven beyond allowed threshold | Block or require explicit override if business permits | Largest and smallest group size should differ by <= 1 | "Group distribution is uneven. Adjust groups or confirm override." | Unequal groups create best-loser/tiebreaker risk | Yes, if override allowed |
| Group creation | Manual allocation overfills a group | Block save | Group capacity cannot be exceeded | "Group A exceeds its configured capacity." | Stage cannot start | No |
| Group creation | Manual allocation leaves a participant unassigned | Block publication | Every approved participant must be assigned to exactly one group | "1 participant is not assigned to any group." | Stage cannot start | No |
| Group creation | Same participant placed in two groups | Block publication | Participant can belong to only one group within an Event Discipline draw | "Participant appears in multiple groups. Remove duplicate placement." | Stage cannot start | Yes, if caused by manual edit |
| Group creation | Remainder exists (N % G ≠ 0) and no rule says which group receives the extra participant | Derive the larger group(s) from the selected allocation method's own fill order; never from a fixed positional default | GRP-5: remainder placement = f(allocation_method). Ranking Based → first r groups; Serpentine → per GRP-6; Random/No Seeding → lot from `rng_seed`; Manual → lot-derived starting layout, admin may reassign with reason. GRP-4 spread ≤ 1 still enforced | "Group E is the larger group (4 teams) — determined by Serpentine allocation order." | Sets which group has lower qualification odds; changes the best-runner-up pool | Yes, method and resulting larger group persisted at generation |
| Group creation | Serpentine allocation with a remainder — the extra lands in a different group depending on `base` parity | Compute the landing group from the direction of the final partial pass; never hardcode "first" or "last" | GRP-6: pass k runs L→R iff k is odd. Extras are placed on pass `base + 1`, so `base` even → first r groups, `base` odd → last r groups. (11 in 2 → Group B; 12 in 5 → Groups A and B) | No separate message — surfaced through the derived distribution chips | None directly; feeds the GRP-5 outcome | No |
| Group creation | Allocation fill needs a group larger than its pre-derived slot count — Serpentine on 16 in 5 wants Group E to hold 4, but the board was built with Group A at 4 | Build the slot board **from** the fill. Group sizes are an output of allocation, never an input to it | GRP-7: `group_sizes` resolved only after the allocation method runs; no fill may encounter a full group mid-pass. Condition must be unreachable by construction | If detected at runtime: "Group allocation could not be completed for this configuration. Contact support." (block generation) | Stage cannot start if it occurs | Yes, system error log |
| Group creation | Manual allocation produces a size spread greater than 1 once sizes are derived from placement rather than pre-built slots | Block save | GRP-8: largest − smallest ≤ 1 enforced on **every** Manual save, not only at board construction | "Groups must be within 1 participant of each other. Group A has 8, Group B has 3." | Stage cannot start | No |
| Group creation | Remainder "Draw by lot / Choose manually" control rendered while allocation method is Seeded or Ranking Based | Hide the control entirely; replace with a read-only derived statement | GRP-9: remainder control visible only when `allocation_method ∈ {Random, No Seeding, Manual}` | "Group E is larger — set by Serpentine order. Change the allocation or seeding method to alter this." | None | No |
| Seeding/allocation | Duplicate seed numbers | Block seeded allocation | Seed values must be unique | "Duplicate seed number found." | None until resolved | No |
| Seeding/allocation | Seeded allocation selected but ranking data is missing | Block or downgrade only after admin confirmation | Ranking Based requires valid ranking source for all seeded entries | "Ranking data is missing for selected participants. Add rankings or choose another seeding method." | None until resolved | Yes, if admin changes method |
| Seeding/allocation | Partial seeding: top N fixed, remaining random | Lock seeded slots; shuffle only unseeded participants pre-publication | Partial seeding should not move locked seeds | "Seeded participants are locked. Shuffle will only affect unseeded participants." | None if pre-publication | Yes, each shuffle/regeneration |
| Seeding/allocation | Admin expects serpentine but selected random/no seeding | Preview must clearly show allocation method before publish | Allocation method must be visible in confirmation summary | "Groups will be generated using Random allocation." | None | No |
| Seeding/allocation | Seeded participant withdraws after draw generation but before publication | Require regeneration/re-seeding review | Pre-publication seeded withdrawal invalidates seed layout | "A seeded participant was removed. Review seeding before publishing." | None if resolved | Yes |
| Seeding/allocation | Admin changes allocation method after the distribution preview is shown, and the larger group moves | Recompute distribution and larger-group assignment immediately; confirm before clearing if placements exist | GRP-5 recomputes reactively on `allocation_method` change; nothing computed only on Next | "Changing the allocation method will re-derive group sizes and clear all existing placements." | Qualification odds shift between groups | Yes, if placements are cleared |
| Seeding/allocation | `rng_seed` must reproduce group placement, the remainder draw, and position order, but currently governs placement only | One persisted seed driving three named draw streams; a re-draw re-rolls all three together | RRB-11 amended: `rng_seed` governs streams `placement`, `remainder` (GRP-5) and `position_order` (RRB-15); each independently replayable | "Draw reproducible from seed A7K2M9QX (placement + larger-group draw + playing order)." | None | Yes, seed stored at generation |
| Match generation | Matches generated before groups are finalized | Block match generation | Match generation requires valid group assignment | "Finalize group setup before generating matches." | Stage cannot progress | No |
| Match generation | Single RR match count exceeds operational capacity | Allow with warning, not hard block unless scheduling rules require | Match count = N * (N - 1) / 2 per group | "This setup creates X matches. Check venue and date capacity before publishing." | May delay Stage 2 start | No |
| Match generation | Double RR match count overloads schedule | Strong warning; require admin confirmation | Match count = N * (N - 1) per group | "Double Round Robin will significantly increase match count and scheduling load." | High risk of Stage 2 delay | Yes, if admin confirms |
| Match generation | Same participant pair generated more/less than expected | Block publication; show generation error | Pair uniqueness count: Single RR = 1, Double RR = 2 | "Match generation failed. Pairing count is inconsistent." | Stage cannot start | Yes, system error log |
| Match generation | Admin regenerates matches after publication | Reject | Published draw/match structure is immutable | "Published matches cannot be regenerated." | Stage 2 calculations remain tied to published matches | Yes, attempted action |
| Bye handling | Odd participant count in a group | Generate exactly one bye per round for that group | Use round-robin rotation/circle method with phantom participant | "Group A has an odd participant count. One participant will receive a bye each round." | Bye points may affect standings | No |
| Bye handling | Same participant receives unfair extra byes in one leg | Block schedule publication | Equal bye count per leg where mathematically possible | "Bye distribution is uneven. Regenerate schedule." | Standings fairness risk | Yes, if manual schedule edit caused it |
| Bye handling | Bye treated as a match | Prevent result-entry screen and opponent assignment | Bye is not a match entity; no score/result | "Bye round has no opponent and no result entry." | Bye points only affect standings if configured | No |
| Bye handling | Bye increments games played | Prevent standings miscalculation | Bye never increments games played | No visible message unless standings explanation shown | Best-loser normalization affected if wrong | Yes, if corrected after calculation |
| Bye handling | Admin changes bye-points setting after matches start | Block or require full standings recalculation with confirmation | Bye-points setting must lock at publication or Stage Active | "Bye points affect standings and cannot be changed after publication." | Qualification output could change | Yes |
| Bye handling | Manual allocation used, admin never orders the group table | Block schedule generation; do not fall back to data-entry order | RRB-10: explicit position order required under Manual, containing every group member exactly once | "Set the playing order for Group A before generating the schedule. This order determines which participant rests in each round." | Stage cannot start | No |
| Bye handling | Admin edits a single bye after the round schedule is generated | Reject; only a full position-order change + rotation regeneration is permitted, pre-publication only | RRB-12: spot-editing a bye breaks pairing uniqueness — the displaced pair is never played and a prior pair is duplicated | "Byes cannot be reassigned individually. Change the group's playing order and regenerate the schedule." | Prevents an invalid match set reaching Stage 2 qualification | Yes, attempted action |
| Bye handling | Random allocation used, admin disputes who received the Round 1 bye or which group was made larger | Reproduce both the bye schedule and the larger-group draw from the stored seed | RRB-11 amended: allocation draw order feeds rotation order; `rng_seed` replays the `placement`, `remainder` and `position_order` streams | "Bye schedule and larger-group assignment generated from draw seed A7K2M9QX." | None | Yes, seed stored at generation |
| Bye handling | Bye schedule not visible until after publication | Show round-by-round bye schedule in the pre-publish preview alongside group distribution | RRB-13: bye preview mandatory, same standing as group-distribution preview | "Preview the bye schedule before publishing." | Reduces post-publish fairness disputes | No |
| Bye handling | Seeded allocation makes the group's top seed bye in Round 1 in every odd group | **RESOLVED 2026-08-10** — randomize position order independently of seed order; seed order continues to determine group *placement* only | RRB-15: allocation assigns participants to GROUPS by seed; position order **within** a group is drawn separately and persisted. RRB-8's sequence still always starts at pos1, but pos1 is no longer the top seed | "Playing order within each group is drawn separately from seeding (reference: rng_seed)." | None — bye counts stay equal | Yes, position-order draw persisted |
| Bye handling | Participant withdraws mid-leg before their scheduled bye round | Bye count becomes unequal for that leg; remaining fixtures resolve as walkover, not as new byes | Byes are computed once at schedule generation and never recomputed post-publication | "Bye schedule is fixed. This participant's remaining fixtures will be resolved as walkovers." | Standings comparison affected if Bye Points = Winner Credit | Yes |
| Bye handling | Double RR leg 2 rotation places a bye in its first round for the participant who byed in the last round of leg 1 | **OPEN 2026-08-07** — decide whether leg offsets must avoid back-to-back byes across the leg boundary | RRB-3 makes leg rotations independent but sets no cross-leg constraint | Pending product decision | None | No |
| Scheduling | Unequal groups where the **larger** group size is odd — round counts desynchronise across groups | Warn at config time and surface per-group round counts before publish | RRB-16: rounds/leg = n − 1, where n = size (even) or size + 1 (odd). Sizes 2k and 2k−1 share n → aligned; sizes 2k+1 and 2k differ by 2 rounds. Flag whenever max(rounds) ≠ min(rounds). (9 in 2 → 5 rounds vs 3) | "Group A runs 5 rounds, Group B runs 3. Group B finishes 2 rounds early — check the calendar and Stage 2 start date." | Stage 2 start gated on the longer group; early finishers sit idle | No |
| Scheduling | Participant scheduled for overlapping matches | Block schedule publication | Participant conflict detection across all groups/matches | "Participant has overlapping matches. Adjust schedule." | Stage completion delayed | No |
| Scheduling | Rest time between matches not respected | Block or warn based on configured policy | Minimum rest-time rule per sport/stage | "Minimum rest time is not met for this participant." | Stage completion delayed | No |
| Scheduling | FMS venue/facility/zone disabled after schedule created | Flag affected matches and require rescheduling | TMS must consume FMS status changes | "Assigned court is unavailable. Reschedule affected matches." | Stage completion and Stage 2 start may be delayed | Yes |
| Scheduling | TMS match schedule conflicts with BMS public booking | Block or create system reservation that blocks BMS | Tournament reservation should block public bookings | "Selected slot is unavailable due to booking conflict." | Stage completion delayed | Yes |
| Results | Invalid score format for the sport | Block result submission | Use sport scoring template from Sports Library/GMS | "Score format does not match this sport's rules." | Standings not updated | No |
| Results | Walkover/forfeit/no-show not modeled | Provide explicit result type, not fake score | Result type enum must include walkover/forfeit/no-show/admin decision | "Select result type: Played, Walkover, Forfeit, No-show, Admin Decision." | Standings/tiebreakers must account for result type | Yes |
| Results | Admin edits result after standings calculated | Allow only with permission; recalculate standings | Result edits trigger standings recalculation | "Changing this result will update standings and qualification." | May invalidate Stage 2 if already generated | Yes |
| Results | Two admins submit conflicting results | Use concurrency control and latest-state check | Match result version/updated_at check | "This match was updated by another admin. Review latest result before saving." | Prevents incorrect standings | Yes |
| Results | Match abandoned/postponed | Separate match status from result status | Match status must support Postponed/Abandoned/Rescheduled | "This match has no final result. Standings will remain pending." | Stage cannot finalize until resolved | Yes |
| Standings/tiebreakers | Two-way tie on points | Apply configured tiebreaker cascade | Tiebreaker order must be locked before publication | Show "Ranked higher by Head-to-Head" or relevant reason | Qualification may depend on tie result | Yes, standings calculation log |
| Standings/tiebreakers | Three-way circular head-to-head tie | Use mini-table logic, then fall through to next tiebreaker | Pairwise head-to-head alone is insufficient for circular ties | "Tie resolved using mini-table among tied participants." | Qualification may depend on tie result | Yes |
| Standings/tiebreakers | Head-to-Head inconsistency in spec | Product decision required before build | One authoritative tiebreaker order only | "Tiebreaker rules are not configured. Finalize before publishing." | Stage 2 qualification unsafe | No, until configured |
| Standings/tiebreakers | Unequal group sizes with best losers | Normalize standings before cross-group comparison | Product must choose formula: points-per-game, adjusted points, or exclude lowest-ranked results | "Best-loser comparison uses normalized standings due to unequal group sizes." | Directly affects Stage 2 qualifiers | Yes |
| Standings/tiebreakers | Double RR head-to-head split 1-1 | Use aggregate head-to-head score or fall through, based on configured rule | Double RR tiebreaker rule must be explicit | "Head-to-head is tied; applying next tiebreaker." | Qualification may depend on tie result | Yes |
| Standings/tiebreakers | Tie persists after all automated tiebreakers | Require toss/manual admin decision | Final fallback must be manual/admin decision | "Tie cannot be resolved automatically. Admin decision required." | Stage 2 blocked until resolved | Yes |
| Qualification | Top N per group exceeds group size | Reject qualification rule | advance_per_group <= group_size | "Qualifiers per group cannot exceed group size." | Stage 2 cannot be configured | No |
| Qualification | Advance per group equals group size | Allow with warning | Warn: no elimination occurs | "All participants qualify from each group. No one will be eliminated in Stage 1." | Stage 2 draw may be too large | No |
| Qualification | Uniform Direct Qualifiers Per Group applied across unequal group sizes creates unequal qualification difficulty | Compute and display the advance rate per group at config time; allow, but never hide | GRP-10: `qualifiers_per_group` applies to all groups; render `advance_rate = qualifiers ÷ group_size` per group in the distribution area and Step 4 review | "Group A: 2 of 6 advance (33%). Group B: 2 of 5 advance (40%). Qualification is harder in the larger group." | Directly determines who reaches Stage 2; compounds the unequal-group normalization gap | No |
| Qualification | Best-loser slots create unresolved tie | Block finalization until tie resolved | Best-loser rank must be deterministic | "Best-loser tie requires tiebreaker/admin decision." | Stage 2 blocked | Yes |
| Qualification | Qualified count does not match Stage 2 draw size | Auto-suggest next power-of-two draw and byes; block if qualifiers exceed selected draw | Stage 2 draw size >= qualifier count | "8-player knockout suggested. 5 qualifiers will create 3 byes." | Direct Stage 2 sizing issue | Yes, when confirmed |
| Qualification | Admin wants wildcard/manual Stage 2 participant | Reject in V1 unless product changes rule | Stage 2 participants auto-derived from Stage 1 only | "Manual Stage 2 participants are not supported in V1." | Stage 2 remains derived-only | Yes, attempted action |
| Qualification | Stage 1 standings edited after Stage 2 generated | Invalidate Stage 2 and require regeneration decision | If Stage 1 changes after Stage 2 generation, mark Stage 2 stale | "Stage 1 results changed. Regenerate Stage 2 bracket?" | Directly invalidates Stage 2 | Yes |
| Publication/locking | Admin tries to publish incomplete setup | Block publish and list missing items | Publish checklist: participants, groups, settings, tiebreakers, bye setting, qualification | "Complete required setup before publishing." | Stage cannot start | No |
| Publication/locking | UI allows structural edit after backend locks draw | UI must hide/disable action; backend remains source of truth | Structural edits blocked post-publication | "This setting is locked because the draw is published." | Prevents accidental Stage 2 drift | Yes, attempted backend rejection |
| Publication/locking | Stage 2 configured but Stage 1 never finalized | Keep Stage 2 in locked/draft state; show guidance | Stage 2 generation blocked until Stage 1 Finalized | "Stage 1 is not finalized yet. Go to Stage 1 to complete results." | Stage 2 cannot generate | No |
| Admin UX | Tiebreaker outcome is not explainable | Show ranking reason and calculation trail | Store tiebreaker calculation metadata | "Qualified because: 7 pts, goal difference +4, fair play better." | Builds trust in qualifiers | Yes, calculation log |
| Admin UX | Group imbalance hidden until after publish | Preview distribution before publish | Group preview mandatory | "Preview group distribution before publishing." | Reduces qualification disputes | No |
| Admin UX | Which group is larger — and *why* — is never stated at config time | State the larger group and the mechanism that selected it, in the distribution area and again in the Step 4 review | Larger-group assignment plus its source (method-derived / lot / admin choice + reason) persisted and rendered | "Group E is larger (4 teams) — Serpentine order." / "— drawn by lot (seed A7K2M9QX)." / "— chosen by admin: hosts require a 4-team group." | Reduces post-publish qualification disputes | Yes, when admin-chosen |
| Admin UX | Match count not visible during setup | Show match-count estimate before publish | Calculate total matches from group sizes and play-count | "This setup will create X matches." | Helps Stage 2 planning | No |
| Admin UX | Best-loser logic hidden | Show cross-group comparison table | Best-loser ranking explanation required | "Best losers are ranked using: Points per game -> Goal Difference -> Goals Scored." | Directly affects Stage 2 qualifiers | Yes |

## Highest-Risk Segments

1. **Unequal groups + best-loser qualification** - raw points become unfair if groups have different match counts. Product must define a normalization rule before build. Two further consequences were added 2026-08-10: uniform qualifiers make the larger group harder to escape (GRP-10), and the round calendar desynchronises whenever the larger group size is odd (RRB-16).
2. **Tiebreaker order inconsistency** - [[module-tms-format-round-robin]] currently notes Head-to-Head appears in one list and is absent in another. This must be resolved into one authoritative cascade.
3. **Three-way and circular ties** - simple head-to-head logic can produce wrong rankings. A mini-table approach is needed.
4. **Stage 1 qualifier count vs Stage 2 draw size** - if 5 teams qualify into an 8-player knockout, bye allocation must be defined; if qualifiers exceed draw size, generation must be blocked.
5. **Participant withdrawal after publication** - completed results, future walkovers, standings, and qualification all need consistent handling.
6. **Bye points and games played** - bye points may affect points, but byes must never count as played matches.
7. **Result edits after Stage 2 generation** - any Stage 1 result change can invalidate Stage 2 bracket structure.
8. **Double Round Robin match volume** - match count can exceed available venue/court/time capacity and delay the competition.

## Product Decisions Still Needed

| Decision | Why It Matters | Recommended Direction |
|---|---|---|
| Final Round Robin tiebreaker order | Prevents inconsistent standings and disputes | Lock one cascade before publish: Points -> Head-to-Head -> Score/Goal Difference -> Score/Goals For -> Fair Play -> Toss/Admin Decision |
| Three-way tie handling | Pairwise head-to-head breaks in circular ties | Use a mini-table among tied participants, then fall through to next tiebreaker |
| Unequal-group normalization | Best-loser ranking can become unfair | Choose one method: points-per-game, adjusted points, or excluding results vs lowest-ranked teams |
| Double RR split head-to-head | Two matches can split 1-1 | Decide whether aggregate score resolves it or system falls through to goal difference |
| Bye points lock timing | Changing bye points after matches start can reorder standings | Lock bye-points setting at publication |
| ~~Bye allocation vs Group Allocation Method~~ | ~~Unclear whether Random/Seeded/Manual allocation changes who receives byes~~ | **RESOLVED 2026-08-07** — allocation method never allocates byes. Byes attach to positions in the group table via a fixed circle-method sequence (RRB-8); allocation only decides who occupies each position (RRB-9). Manual = admin explicitly orders the table (RRB-10); Random = reuse draw order + persist `rng_seed` (RRB-11); Seeded = seed order. Post-generation bye edits rejected (RRB-12) |
| ~~Seeded allocation → top seed byes Round 1~~ | ~~Structural, repeats in every odd group of every tournament; neutral on bye counts but a standing fairness-optics risk~~ | **RESOLVED 2026-08-10** — randomize position order independently of seed (RRB-15); seed order still governs group *placement*. The Berger sequence always begins at pos1, so the correlation was structural rather than statistical. Separating the two costs nothing — bye counts are equal either way per RRB-14 |
| Bye timing constraints | Final-round bye lets rivals chase a known total; cross-leg byes can create two consecutive idle rounds | Decide whether Double RR leg offsets must avoid back-to-back byes across the leg boundary, and whether final-round byes need any constraint at all |
| Bye Points = Winner Credit vs points-per-game normalization | Both exist to compensate for fewer matches played; running both double-compensates and can rank a weaker record higher in best-loser comparison | Pick one. Recommend Bye Points = None as default, with cross-group fairness handled solely by PPG normalization (byes excluded from the denominator per RRB-6) |
| ~~Winner Credit permitted under mixed group sizes~~ | ~~Whether Winner Credit is merely inadvisable or actually invalid when groups differ in size~~ | **RESOLVED 2026-08-08** — hard-block, not a warning. Worked example below is decisive: it inverts the ranking of two winless teams |
| ~~Which group receives the remainder participants~~ | ~~GRP-4 forces one larger group whenever N doesn't divide by G; defaulting it to the first group makes an implementation detail decide who plays more matches~~ | **RESOLVED 2026-08-10** — derive it from the allocation method's own fill (GRP-5), rather than applying an independent positional rule. Ranking Based → first r groups; Serpentine → parity-dependent (GRP-6); Random/No Seeding → lot from `rng_seed`; Manual → lot-derived start, admin may reassign with a recorded reason. Note the earlier "never by list order" prohibition is now narrower: under Ranking Based the first group is the *correct* answer because the wrap produces it — what is banned is an independent list-order rule that overrides the method |
| Should Round Robin drop Ranking Based / No Seeding to match Elimination? | Part 2 of `prompt_tms_round_robin_base44.md` fixes Elimination's Seeded mode to **Serpentine only**, while Round Robin still offers four seeding methods. This forces GRP-5 to carry four cases instead of two and leaves the two formats behaving differently for no stated reason | Decide deliberately. Aligning on Serpentine-only simplifies GRP-5 to the parity rule plus lot-for-Random, and removes a cross-format inconsistency |
| Config-time guidance against mixed group sizes | Nothing currently prevents an admin choosing a group count that produces unequal match counts when an even, uniform option exists | Surface a group-count recommender at config time, tiered on uniformity of group size (not on presence of byes) |
| Stage 2 bye allocation | Qualifier count may not be a power of two | Auto-suggest next power-of-two draw; allocate byes using qualification rank/seed |
| Post-publication withdrawal policy | Affects results, standings, and qualification | Completed results remain; future matches become walkover/admin decision |
| Stage 1 edit after Stage 2 generation | Stage 2 bracket can become invalid | Mark Stage 2 stale and require regeneration before continuing |

## Mixed group sizes — the real cost of unequal groups (found 2026-08-08)

Surfaced by a working front-end prototype configured with 16 teams in 5 groups. The distribution
was correct per GRP-4; the configuration was bad and nothing in the UI said so.

**16 teams, 5 groups is forced to 4/3/3/3/3.** GRP-4 caps largest-vs-smallest spread at 1, so no
other split is legal (4/4/4/2/2 spreads by 2; 5/3/3/3/2 by 3). The counts are not a design choice
— only *which* group takes the extra team is, and that must not be decided by list order.

| | Group of 4 | Group of 3 |
|---|---|---|
| Matches in group | 6 | 3 |
| Rounds | 3 | 3 |
| **Matches per team** | **3** | **2** |
| Byes per team | 0 | 1 |
| **Qualification odds** (2 advance) | **2 of 4 — 50%** | **2 of 3 — 67%** |

The rounds align at 3 for both, so the schedule *looks* clean. Matches per team differ by 50%.

**Why the rounds align here, and when they won't (RRB-16).** This is not a coincidence to be relied
on. Rounds per leg = `n − 1` where `n` = group size if even, size + 1 if odd — so consecutive sizes
`2k` and `2k−1` share the same `n` and always run the same number of rounds. That covers 4/3 here,
and 6/5 for 11 teams in 2 groups. But sizes `2k+1` and `2k` differ by **two** rounds: 9 teams in 2
groups gives 5 and 4, which is 5 rounds against 3 — the smaller group finishes two full rounds early
and sits idle while Stage 2 waits. The rule: unequal groups desynchronise the calendar **iff the
larger group size is odd.**

**Unequal groups also make qualification unequal (GRP-10).** Direct Qualifiers Per Group is one
value applied to every group, so the larger group is measurably harder to escape — the row added
above, and 33% vs 40% for 11 teams in 2 groups advancing 2 each. This is the substantive reason
*which* group takes the extra participant matters at all, and it is the figure that should be shown
at config time rather than raw group size.

**The distinction that matters: the defect is mixed group sizes, not byes.** 15 teams in 5 groups
of 3 has byes in every group and is perfectly sound — every team byes once and every team plays 2.
16 in 5 has byes in four groups and is broken. Any validation, warning, or recommender that keys on
"does this config produce byes" classifies on the wrong variable.

**Winner Credit becomes rank-inverting, not merely inadvisable.** With a 3-point win and Bye Points
= Winner Credit under 4/3/3/3/3:

- A team that **loses both** its matches in a 3-team group finishes on **3 points** (0 + 0 + bye).
- A team that **loses all three** of its matches in the 4-team group finishes on **0 points**.

In the best-runners-up comparison the winless team outranks the winless team. This is the concrete
case the RRB-6 cross-group warning previously lacked, and it is why the setting must be blocked
rather than warned on whenever group sizes are mixed. (Under *uniform* group sizes Winner Credit is
a no-op — same constant added to every team in the stage — so it is harmless but pointless there.)

**Best-loser comparison has no defensible answer here.** Two runners-up both on 6 points, one from
3 matches and one from 2: raw points call it a tie, points-per-game favours the smaller group
(3.00 vs 2.00), and neither reading is justifiable. This is the existing unequal-group
normalization gap, reached by a config an admin can pick with two clicks.

**Groups of 3 carry their own defect independent of parity.** Two matches per team, and three-way
ties are both common and frequently circular (A beats B, B beats C, C beats A), which makes
head-to-head — the recommended *first* tiebreaker — unusable and drops resolution straight to goal
difference. With four such groups this will occur regularly, not rarely.

**Upstream fix:** 16 teams wants **4 groups of 4** — even groups, zero byes, 3 matches for every
team, and 4 winners + 4 runners-up = 8 for a clean quarter-final with no best-loser maths at all.
The gap is that nothing at config time says so. See the Phase 1 Amendment in
`prompt_tms_round_robin_base44.md` for the implemented recommender, remainder-by-lot control, and
Winner Credit block.

**Amendment item 3 is now superseded (2026-08-10).** The Amendment's "Draw by lot / Choose manually"
radio was written when group sizes were fixed before allocation ran. Under GRP-5 the larger group is
derived from the allocation method itself, so that control must render only for Random, No Seeding
and Manual (GRP-9) — under Ranking Based and Serpentine it is replaced by a read-only statement of
what the method already decided. The prototype needs this change before its behaviour matches spec.

## QA Scenario Starters

1. Create 5 participants in 2 groups and test uneven group distribution, match count, byes, standings, and best-loser logic.
2. Create 3 groups where the third-place teams tie on points and goal difference; verify the full tiebreaker cascade.
3. Run a 3-way circular tie where A beats B, B beats C, and C beats A; verify mini-table behavior.
4. Enable bye points as Winner Credit and confirm bye rounds add points but not games played.
5. Generate Stage 2 from 5 qualifiers into an 8-draw knockout and verify bye placement.
6. Edit a Stage 1 result after Stage 2 generation and verify Stage 2 becomes stale.
7. Withdraw a participant after completing one match and verify future matches, standings, and audit logs.
8. Run Double Round Robin for a 6-team group and verify 30 matches, two legs, pair counts, and scheduling warnings.
9. Configure 16 participants in 5 groups; verify the split is 4/3/3/3/3, that matches-per-team is surfaced as 3 vs 2 at config time, and that Bye Points = Winner Credit is blocked rather than warned.
10. Configure 15 participants in 5 groups; verify byes exist in every group but the config is **not** flagged as unequal, and Winner Credit is selectable again — the discriminating test that separates "mixed sizes" from "has byes".
11. Verify the larger group is the one the chosen allocation method's own fill produces: Ranking Based 11-in-2 → Group A; Serpentine 11-in-2 → Group B; Serpentine 12-in-5 → Groups A and B; Random → stable across two runs with the same seed and able to change on re-draw. Confirm the lot/manual control is hidden under Ranking Based and Serpentine (GRP-9).
12. Configure 16 participants in 5 groups on Serpentine; verify Group E holds 4, that the board never blocks the fill mid-pass, and that the chips and Step 3 board agree (GRP-6, GRP-7).
13. Configure 9 participants in 2 groups; verify the round-count warning fires (5 rounds vs 3). Then configure 11 in 2 and verify it does **not** fire — both groups run 5 rounds (RRB-16).
14. Configure 11 participants in 2 groups with 2 direct qualifiers each; verify advance rates render as 33% and 40% at config time (GRP-10).
15. Under Seeded allocation, generate an odd group twice and verify the top seed does **not** systematically occupy position 1 or bye in Round 1, while group *placement* still follows seed order (RRB-15).
16. Under Manual allocation with sizes derived from placement, attempt to build 8/3 from 11 participants; verify the save is blocked by the ≤1 spread rule (GRP-8).

Related: [[module-tms]], [[module-tms-format-round-robin]], [[module-tms-stage-architecture]], [[module-tms-format-elimination]], [[module-tms-draws-flow-clarifications]].
