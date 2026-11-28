---
name: module-tms-double-elimination-and-placement-matches
description: TMS Double Elimination full definition and system logic (bracket structure, slot allocation, bracket reset, round naming, byes, match-count impact) plus detailed per-option, per-format Placement Matches behavior (None/Bronze/Top 8/Full Classification) for Single vs Double Elimination.
metadata:
  type: project
---

**Context:** this doc resolves the "Double Elimination is severely underspecified" gap flagged in [[module-tms-format-elimination]] and [[module-tms]], and gives a precise, per-option breakdown of Placement Matches behavior requested as a follow-up to [[module-tms-draws-flow-clarifications]] and [[module-tms-bronze-medal-match]].

## Double Elimination — definition and system logic

**Definition:** a knockout format where a participant is eliminated only after two losses, not one — reduces the damage of a single bad match and gives a second path to the title.

**Core structure — two brackets in parallel:**
- **Winners Bracket (WB):** everyone starts here per initial seeding. A WB loss drops the participant into the Losers Bracket rather than eliminating them. WB Final produces the Winners Bracket Champion (0 losses).
- **Losers Bracket (LB):** populated over time by WB losers plus internal LB advancement. An LB loss is loss #2 → real elimination. LB Final produces the Losers Bracket Champion (1 loss, survived the LB gauntlet).
- **Grand Final:** WB Champion vs LB Champion. If WB Champion wins, tournament over (they finish undefeated). If LB Champion wins, that is only the WB Champion's first loss — under "2 losses = eliminated" they are not yet out, so a **second game (bracket reset)** must be played; whoever wins Game 2 wins the tournament.

**Bracket reset is not optional flavor** — without it, the format silently becomes "single elimination with one bonus life for the LB path," a different and weaker format than what "double elimination" is defined to mean. This should be a deliberate, stated product decision, not an omission.

**Slot allocation (resolves the "does admin decide LB placement" question):** fully automatic, not admin-decided. At draw generation (Draw Size, a power of two ≥ participant count, plus Seeding Method), the system computes the entire WB *and* LB slot structure in one pass — every "Loser of WB-RoundX-MatchY → LB-RoundA-MatchB" mapping is fixed before any match is played, using a standard deterministic double-elimination template. Admin's only lever is the initial seeding; everything downstream is mechanical, not reactive.

**RESOLVED 2026-08-05 — seeding does not run a second time on the Losers Bracket.** Seeding Method (Serpentine/Ranking/Random/No Seeding/Custom) only ever determines WB Round 1 slot placement — it runs once, at draw generation. Where a loser lands in the LB is never a seeding calculation; it is a fixed *positional* mapping ("loser of WB Match Y → LB slot Z") baked into the same deterministic template referenced above, independent of the seed values involved. This is exactly why Re-seeding Between Rounds is WB-only (decision #1 below) — there is no equivalent "LB seeding" concept to scope it against.

The LB template itself is adopted as the **standard seed-position-aware interleave** used by major federations (NCAA/USTA-style double-elimination brackets): it's designed so two strong seeds who both lose early in WB don't immediately rematch in LB. **This one template is used unconditionally, regardless of Seeding Method** — with real seeding, it delivers that rematch-avoidance benefit; with No Seeding/Random, the same template still runs, it simply has no seed rank to protect (which is expected and fine). This avoids building two different LB structures for seeded vs. unseeded tournaments — "how are losers placed if seeding is off" has the identical answer as "how are losers placed if seeding is on": the fixed template, keyed on bracket position, not seed value.

**Byes:** only in Round 1 (Draw Size > participant count), same as Single Elimination. A WB Round 1 bye produces no loser, so the matching LB Round 1 slot is empty/skipped, never backfilled with a placeholder.

**Round naming:** WB rounds reuse the standard Single Elimination naming (Round of X → ... → WB Final). LB needs its **own separate naming convention** (e.g. "Losers Round 1... Losers Final") since LB has close to double the rounds of WB for the same draw size and the two sides don't map 1:1 — this is a genuine spec gap, the existing round-naming table in [[module-tms-format-elimination]] is Single-Elimination-shaped only.

**Two decisions the product needs to make explicit:**
1. **Re-seeding Between Rounds** (Field 4 in [[module-tms-format-elimination]]) should be scoped to WB only — re-seeding LB independently would break the deterministic slot mapping computed at generation time.
2. **Match-count impact:** Double Elimination needs roughly double the matches of Single Elimination for the same participant count (WB needs Draw Size − 1 matches; LB adds nearly as many again). Should be surfaced to admins at configuration time, the same way Double Round Robin already warns about match-count increases, since it directly affects venue/court/scheduling capacity.

**Edge cases to add to the existing table:**
| Case | Behavior |
|---|---|
| Participant withdraws pre-publication | Regenerate draw (same as Single Elimination) |
| Participant withdraws after publication, still in WB | Opponent gets walkover in WB; if the withdrawn participant would have dropped to LB, that LB slot is removed, not filled |
| Participant withdraws after publication, already in LB | Opponent gets walkover; tournament continues normally |
| LB Champion wins Grand Final game 1 | System auto-triggers bracket-reset Game 2 — not an admin-initiated action |

## Placement Matches — per-option, per-format system behavior

**Core insight:** Single Elimination has no built-in ranking below the Final — everything below 1st/2nd is undetermined until placement matches are explicitly added. Double Elimination's Losers Bracket already produces most of a ranking as a side effect of normal play — placement matches there mostly fill small gaps rather than building a ranking system from scratch.

| Option | Single Elimination | Double Elimination |
|---|---|---|
| **None** | 3rd/4th (and below) stay undetermined/tied — SF losers are just "SF losers," no order between them | 3rd place is already decided — the LB Final loser — even at "None," because the LB Final is a required bracket step, not a placement match |
| **Bronze Medal Match** | Clean and well-defined: the two SF losers play each other, auto-generated once both Semifinals report results; winner=3rd, loser=4th | Does not map onto the bracket topology — there is no "two SF losers" cohort in Double Elimination. This is why it is supported-but-not-recommended (per [[module-tms-bronze-medal-match]] applicability table): enabling it doesn't have an obvious pair of participants to place in the match |
| **Top 8 Classification** | Needs a real mini-bracket built from the 4 QF losers (its own 2 rounds: a semifinal pair, then a final) to sort 5th-8th. This also has to resolve 3rd/4th, so "Top 8 Classification" should be treated as **including** Bronze-Match-equivalent logic for 3rd/4th, not stacked as a separate toggle alongside it | Mostly already exists via LB elimination order; the real work is only breaking ties **within** an LB round when 2+ participants are eliminated in the same round, not building a parallel structure |
| **Full Classification** | Requires a full shadow bracket mirroring the main bracket's shape, generating a new classification match every time any match concludes, down to last place — roughly **doubles total match count**, the same order-of-magnitude scheduling/venue impact as switching to Double Elimination outright. Should carry the same kind of admin warning as the Double Round Robin match-count warning | Nearly redundant — LB elimination order already classifies almost everyone; only same-LB-round ties need a small tie-break match |

**RESOLVED 2026-08-05:** the standalone "Add Bronze Medal Match" toggle is removed. Bronze Medal Match exists only as one option within the single Placement Matches field (None / Bronze Medal Match / Top 8 Classification / Full Classification) — confirming the bug flagged below: having both a dropdown AND a separate toggle visible at once (as seen in the Figma Elimination Settings modal, flagged in [[module-tms-figma-ui-review]]) was a real overlap-in-scope bug, not just a UI nit, since "Top 8 Classification" already subsumes Bronze-equivalent 3rd/4th resolution.

**Two rules worth locking down:**
1. Placement Matches should only ever appear as a config option when the active stage's format is Elimination (Single or Double) — never for a Round Robin stage, since Round Robin already ranks everyone via its standings table.
2. Full Classification's match-count cost should be shown to the admin before they enable it, the same way Double Round Robin already warns about match-count increases.

**V1 scope note:** [[module-tms-format-elimination]] already recommends scoping V1 to just None / Bronze Medal Match, deferring Top 8 / Full Classification. This doc documents what "later" needs to look like so the engine isn't redesigned from scratch when that day comes.

Related: [[module-tms]], [[module-tms-format-elimination]], [[module-tms-bronze-medal-match]], [[module-tms-stage-architecture]], [[module-tms-draws-flow-clarifications]], [[module-tms-figma-ui-review]].
