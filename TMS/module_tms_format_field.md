---
name: module-tms-format-field
description: TMS Field Format ("Leaderboard") — heats-based round structure for N-participant, non-2-sided competitions. Heat Capacity as the round-reduction unit (Field Format's equivalent of Elimination's power-of-two), admin-defined round plan, Top N + Best Losers advancement reused from Round Robin, round naming, tie handling. Heats are a property of the Format, not of Axis A/B; advancement rules are Nature-aware (§10, 2026-11-11). Build scope so far: B5 only (F3 prompt).
metadata:
  type: project
---

**Field Format** ("Leaderboard") in [[module-tms]], part of [[module-tms-stage-architecture]]. Covers competitions where a match is not 2-sided — a field of N participants is ranked against a measured value, not against each other pairwise. Established by [[prompt-tms-athletics-field-format-base44]] (Phase F1-F2, prototype-scoped) as a fourth format alongside Round Robin/Single Elimination/Double Elimination, filtered in by Nature (B3/B4/B5/B6, disabled for B1/B2/B7) and producing one `Session` object per heat (not `Match` — no Walkover/Retired/Disqualified vocabulary, a no-show is just an absent entry in the ranked result).

That prototype spec deliberately shipped **single-round only**, with a disabled "Heats → Final" toggle noting multi-round progression was out of phase. This doc builds that phase.

**Revised 2026-11-11 — heats are a Format property, not a Nature property.** The 2026-08-26 decision ("heats apply to B5 only") was a *build-scope* cut, not a conceptual rule, and is superseded as a rule. Whether heats run is decided by the Leaderboard format config for any N-participant Nature (B3/B4/B5). What the Nature still decides is **what advancement can mean** — per-heat Top N only makes sense when each heat is a ranked race (B5); for B3/B4 (Long Jump, High Jump, Pole Vault) a heat is a logistics group and advancement is across-groups or against a qualifying standard. See **§10 (Nature-aware advancement)**. B6 (Combined events) still doesn't heat — legs run as scheduled. Sections §1–§9 below are written for B5 and remain accurate for it; §10 extends them to B3/B4. **The F3 build prompt implements B5 only; §10 is specified, not built.**

**Extended same day (2026-08-26): Leaderboard is no longer Nature-gated at the Format-selection level.** Tarun's ask: an admin should be able to pick Leaderboard for *any* sport purely to rank and publish, not only sports whose Nature is B3/B4/B5/B6. Resolved as **two input modes**, selected per Event Discipline once Format = Leaderboard:
- **Mode 1 — Template-driven.** Default when Nature ∈ {B3,B4,B5,B6}. Everything below (§1–§9) applies unchanged — Template shapes the input, Heat Capacity/rounds work exactly as specced.
- **Mode 2 — Generic ranking.** Default when Nature ∈ {B1,B2,B7} (i.e. sports normally played as matches — Football, Badminton, Wrestling). Admin manually defines a Value field (Label, Unit as free text, Direction, Precision) instead of picking a Template. Heats (§2–§7, Heat Capacity/Distribution Method/Qualification/tie-expansion) apply identically in this mode — only the per-entrant input field differs. **A Mode 2 Leaderboard produces a ranked display result only — it never writes a Match Outcome / Field Result contract**, and must not be confused with a scored competition. Admin can override the suggested default Mode in either direction (open item, not yet confirmed as intended — see below).
- Running actual matches (Round Robin/Elimination/League) for any sport is **unaffected** — that path still always enforces Axis/Template rules exactly as before. Leaderboard is an additional, display-oriented path, not a replacement.
- Full flow (prerequisites, admin config steps, allocation-into-heats, validation) diagrammed on the **TMS Flow** FigJam board, "Leaderboard Format - Admin Configuration Flow" section (node `2132:1203`) — that board is currently the source of truth for Mode 2 mechanics; this doc has not been rewritten to prose-spec Mode 2 in full yet (tracked as FF-O6 below).

---

## 1. Prerequisites

| ID | Requirement |
|---|---|
| PRE-FF-1 | Competition/Event Discipline exists, Nature resolved to B3, B4 or B5 for heats (B6 never heats) (per [[module-tms-sport-taxonomy-cascade]] + [[module-tms-scoring-templates]]) |
| PRE-FF-2 | Format = Field Format (only selectable for B3/B4/B5/B6 per the existing format-legality filter; heats configurable for B3/B4/B5, with the advancement options legal for that Nature — §10; build currently B5 only) |
| PRE-FF-3 | Template assigned (defines direction, precision, dead-heat handling — see [[module-tms-scoring-templates]] §2 B5 row) |
| PRE-FF-4 | Participants/entries available via approved registration |
| PRE-FF-5 | Competition not yet published |

---

## 2. The core mechanism: Heat Capacity, not power-of-two

Elimination halves the field every round because pairing forces a fixed base (2). A heat doesn't pair anyone, so there's no fixed base — instead, the real-world constraint is **how many can compete in one heat at once** (lanes on a track, or an equivalent per-heat entry cap for whatever the field-event's logistics allow). That number is admin-set, not derived, because it's a physical/venue fact, not a competition-design choice.

- **FF-1 — Heat Capacity** is an admin-entered field per round (defaults to the previous round's value, overridable — a competition might move from an 8-lane heat venue to a different final-round venue). Not auto-sourced from FMS in V1 — see Open Items.
- **FF-2 — Round termination rule:** for a round with `N` entrants and Heat Capacity `C`: if `N ≤ C`, that round is a single heat and **is the Final** — its ranked Field Result is the competition's final placings, nothing advances further. If `N > C`, the round is a **Heat round**, split into `ceil(N / C)` heats.
- **FF-3 — Heat sizing:** heat sizes within a round follow the exact same ≤1-spread rule as Round Robin group sizing ([[module-tms-format-round-robin]] GRP-3/GRP-4) — `base = floor(N/heats)`, `remainder` heats get `base + 1`. Which heats get the extra entrant is derived from the Distribution Method (§3), never a fixed positional default — same reasoning as RR's GRP-5.

This is Field Format's structural equivalent of Elimination's "power-of-two draw size" — the thing that makes round count derivable rather than arbitrary. The difference is the divisor is a venue fact (Heat Capacity) instead of a fixed constant, and the "loser" concept doesn't exist — every round narrows the field by qualification, not by elimination.

**Worked example** (Heat Capacity = 8 throughout): 40 entries → Round 1 is `40 > 8` → 5 heats of 8. Admin sets Advance Per Heat = 2 direct + Best-Losers target of 16 total for Round 2 → Round 2 is `16 > 8` → 2 heats of 8 (auto-labeled Semifinal, §5). Admin sets Advance Per Heat = 4 → 8 qualifiers exactly fill Round 3 → `8 ≤ 8` → Round 3 is the Final, one heat, ranked result stands as 1st through 8th.

---

## 3. Round Plan — admin-defined, system-suggested

**FF-4 — The admin explicitly builds the round plan, round by round; the system proposes each next round from the FF-2 math as a default, exactly like Elimination's Draw Size is auto-suggested but admin-overridable ([[module-tms-format-elimination]] Field 2).** This is the direct answer to "I should be able to define rounds, admin might want to run heats again" — the math gives a *default* qualifier target per round, not a mandatory one. An admin may:
- Accept the suggested plan (fastest path to Final).
- Set a smaller qualifier target than Heat Capacity would allow, deliberately inserting an extra round (e.g. Heats → Heats → Semifinal → Final for a very large field, or simply to add a rest day between rounds even when the field would already fit in one heat).
- Never set a target *larger* than the round's own entrant count, and never smaller than that round's Advance-Per-Heat total (validation, mirrors RR's "Advance Per Group > Group Size" rejection).

**FF-5 — A round is only ever added, not retroactively removed once its heats are generated** — same "structural changes lock after generation" principle as Round Robin (DR-2) and Elimination (draw regeneration rejected after publication).

---

## 4. Configuration parameters, per round

Each round configures independently — a competition's Heat round and Semifinal round can use different values.

1. **Heat Capacity** (§2, FF-1).
2. **Distribution Method** — which entrants land in which heat for *this* round's first assignment. Reuses [[module-tms-format-round-robin]]'s Group Allocation Method vocabulary exactly (Random, Seeded, Manual) — same validation, same remainder-handling table (FF-3).
3. **Seeding Method** (only meaningful when Distribution Method = Seeded) — reuses RR's options: Ranking Based, **Serpentine (recommended)**, Custom. Serpentine matters more here than in RR: it's what prevents the fastest qualifiers from a previous round being stacked into the same next-round heat (e.g. seeds 1-8 from Round 1's combined results spread A,B,C,D,D,C,B,A across 4 heats, not dumped 1-4 into Heat A).
4. **Qualification Type** — reuses RR's Top N Teams / **Top N + Best Losers** exactly (your decision above). Per round: **Advance Per Heat** (direct qualifiers, same slot per heat) + optional **Best-Losers Target** (total qualifiers for the next round, backfilled from next-fastest times across all heats after direct qualifiers are removed, tiebreak per §6).
5. **Lane/Order assignment within a heat** — cosmetic per the existing F1 spec ("Randomise Lane/Order"), unaffected by this doc; still B5-only, still display-only.

---

## 5. Round naming

Reuses Elimination's pattern (auto-generated, admin-overridable, propagated system-wide — [[module-tms-format-elimination]] Round Naming):

| Position in plan | Default name |
|---|---|
| Any round where `N > C` and it is not the round immediately before a terminal round | Heat 1, Heat 2, ... (or "Round 1", "Round 2" if the admin prefers non-heat-specific language — configurable label) |
| The round immediately preceding the Final, when at least one Heat round precedes it | Semifinal |
| The terminal round (`N ≤ C`) | Final |

A field small enough that Round 1 is already terminal (`N ≤ C` from the start) has no Heat or Semifinal round at all — Round 1 **is** the Final, identical to the existing single-round F1/F2 behavior. This doc is additive: it does not change that case.

---

## 6. Qualification ties — resolves [[module-tms-scoring-templates]] T-4

T-4 asked whether a Field Result's `tie_group_id` feeds advancement the way a Pairwise Outcome's `is_draw` does. Answer, now that advancement is a concrete mechanic:

- **FF-6 — A tie at the last qualifying position (direct or best-loser) advances every tied participant, never a coin-toss cut.** If the Template's dead-heat handling (already declared per [[module-tms-scoring-templates]] §2 B5 row) cannot separate them — e.g. two sprinters recorded at the same hundredth and the timing system has no finer precision — the qualifier count for the next round expands by the size of the tie rather than forcing an arbitrary exclusion. This mirrors real meet practice (a dead heat for the last qualifying spot advances both) and is the only behavior consistent with FF-4's "never smaller than Advance-Per-Heat total" validation, since shrinking the field to break a genuine tie isn't possible without inventing a result that wasn't run.
> **SUPERSEDED 2026-12-11** (handoff s9): cut ties now follow the stage setting "Tied qualifying cut: Advance all tied / Resolve manually"; this rule is its "Advance all tied" option.
- **FF-7 — A resulting oversized next round is handled entirely by FF-2's normal math** — it just means that round's heat count is `ceil((N+1) / C)` instead of `ceil(N/C)`; no special-casing needed elsewhere.

---

## 7. Draw / round-generation rules

| ID | Rule |
|---|---|
| DR-FF-1 | A round's heats cannot be generated until the previous round is Published (mirrors [[module-tms-stage-architecture]]'s stage-progression gate, applied at round granularity) |
| DR-FF-2 | Heat regeneration (Distribution Method re-run) allowed only before that round is published |
| DR-FF-3 | Published rounds lock structural changes — heat membership, Heat Capacity, and Qualification Type for that round become immutable |
| DR-FF-4 | If a previous round's result is amended after the next round's heats are already generated, block the amendment or prompt "This round's qualifiers were used to build Heat Round 2. Amending will invalidate it — regenerate?" (same unresolved tension already flagged for Bronze Medal Match [[module-tms-bronze-medal-match]] EC-3/EC-4; not newly resolved here) |

---

## 8. Edge cases

| Edge Case | Behavior |
|---|---|
| N ≤ Heat Capacity from the start | No Heat/Semifinal round generated — Round 1 is the Final (existing F1/F2 behavior, unchanged) |
| Entrant withdraws before a round's heats are generated | Removed from entry list, no special result (Sessions carry no Walkover concept per F1/F2) |
| Entrant withdraws after heats generated but before that heat's Session is published | Heat proceeds with the remaining entrants; if it drops the heat below 2 entrants, admin review required (mirrors RR's "one participant only" case) |
| Entrant withdraws after qualifying, before the next round | Next round proceeds with one fewer entrant than planned; does not trigger best-loser backfill by default — flagged as an open item (§9) since real meets do sometimes promote the next-fastest loser to fill the gap |
| Tie at the last qualifying position | FF-6 — all tied entrants advance, next round's math absorbs the larger field |
| Admin sets a Best-Losers Target smaller than Advance-Per-Heat total | Reject (mirrors RR's "Advance Per Group > Group Size" validation) |
| Admin inserts an "unnecessary" round (target ≤ Heat Capacity but more rounds remain in the plan) | Allowed (FF-4) — warn, don't block; some federations run an extra round deliberately (rest, broadcast scheduling) |

---

## 9. Open items

| # | Item | Position taken |
|---|---|---|
| **FF-O1** | Heat Capacity sourcing — admin-entered only in V1, or should it ever default from an FMS venue/facility record (lane count)? | Not decided — kept as pure admin input for now, consistent with not silently cross-defaulting capacity fields across module boundaries |
| **FF-O2** | Withdrawal-after-qualification promoting the next-fastest loser to backfill — real meets sometimes do this, not modeled here | Flagged, not designed |
| **FF-O3** | B3/B4 heat/qualifying-round support (distance/height standard or top-12-across-groups, not per-heat Top N) | **Specified 2026-11-11 in §10** (Nature-aware advancement). Not yet built — F3 prompt is B5-only |
| **FF-O4** | [[module-tms-stage-architecture]]'s "Supported formats per stage" table doesn't yet list Field Format for either stage slot — needs adding for Stage 1 at minimum; Stage 2 applicability (can a Field Format follow a Round Robin stage the way Elimination does?) undecided |
| **FF-O5** | Lane assignment seeded by previous-round time (fastest gets center lanes) — currently only cosmetic "Randomise" per F1; a seeded-lane option is a plausible V2 addition, not designed here |
| **FF-O6** | Mode 2 (Generic ranking) is currently specced only on the FigJam board, not in this prose doc — needs a proper write-up (Value field schema, Mode override UX, whether Mode 2 + Heats needs its own tie-break declaration since there's no Template to declare one) |
| **FF-O7** | Whether the admin-facing Mode default (Template-driven for B3/B4/B5/B6, Generic for B1/B2/B7) can be overridden in *either* direction is represented as allowed on the board but not confirmed as an intended product decision |
| **FF-O8** | Where a published Leaderboard (either mode) is actually surfaced for public/website display — which module or surface owns that feed — is undesigned |
| **FF-O9** | Source of the qualifying standard (§10, FF-11) — per-tournament admin input vs. ED/Template default. Leaning per-tournament (standards change by meet), not decided |
| **FF-O10** | Whether qualification results carry into the final for B3/B4 (athletics default: no, final restarts from zero — FF-12). Needs confirmation it should be a fixed rule vs. a toggle |

> **SUPERSEDED 2026-12-11** (handoff s9): FF-O10 closed - marks never carry between rounds or stages (fixed rule). FF-O11 closed - B3 is legal in Leaderboard, Elimination and Round Robin. FF-13 is replaced by the stage setting "Tied qualifying cut". FF-12 "athletics practice" is unsourced (Model).

| **FF-O11** | Participant arity and legal-format exclusions in [[module-tms-scoring]] §2.4 were B5-only. Arity row updated 2026-11-11 to B3/B4/B5; **the "excludes bracket and RR" rule is still stated for B5 only** — B3/B4 events (high jump, weightlifting) are equally non-head-to-head, so likely need the same exclusion. Not changed pending decision |
| **FF-O12** | F3 build prompt ([[prompt-tms-field-format-heats-base44]]) gates heats to B5; needs a follow-up prompt for §10 once the open items above are settled |

---

## 10. Nature-aware advancement (added 2026-11-11)

### 10.1 Who owns what

| Layer | Owns | Pole Vault example |
|---|---|---|
| **Axis A** | What is measured; which direction wins | A3 Distance, higher better |
| **Axis B (Nature)** | How raw entries become **one ranking value per participant** (+ tie-break data) | B4: Pass/Fail/Skip per bar height → highest cleared height; countback on fewest attempts at it |
| **Format (Leaderboard)** | Whether heats run, round plan, who advances, how ranks are published | Single round, or Group A/B qualification → Final |

The Leaderboard consumes the per-participant ranking value and sorts it by Axis A direction. It never inspects *how* the value was produced. The only Nature-specific thing a user sees in Leaderboard is the **score-entry body** inside each heat's Session (B3 attempt rows, B4 bar-height rows, B5 single metric field).

| Nature | Raw entry | Ranking value handed to the Leaderboard | Tie-break data |
|---|---|---|---|
| B3 Best-of-attempts | N attempts, Foul/Fail allowed | Best valid attempt | 2nd-best attempt (countback) |
| B4 Progressive bar | Pass/Fail/Skip per threshold | Highest cleared threshold | Fewest attempts at that threshold, then fewest total misses |
| B5 Single metric, whole field | One metric per participant | The metric | Template dead-heat rule (§6) |

### 10.2 What a "heat" means per Nature

| Nature | A heat is… | Heats are ranked against each other? |
|---|---|---|
| B5 | A real race/session whose result is ranked | Per-heat ranks feed Top N per heat (§4) |
| B3 / B4 | A logistics **group** (runway/pit/bar availability). Group members compete on the same attempt/bar schedule | No — group results are pooled; a per-group rank is not a placing |

Default heat label for B3/B4 is **Group A, Group B…** (admin-overridable, same propagation as §5).

### 10.3 Advancement options legal per Nature

| Option | B5 | B3 | B4 |
|---|---|---|---|
| Top N per heat (+ Best Losers) — §4 | ✅ default | 🚫 | 🚫 |
| Top N across all groups, pooled and ranked by the Nature's value + tie-break data | 🟡 (Best-Losers-only variant) | ✅ default | ✅ default |
| Qualifying standard (value ≥ mark; B4: bar height cleared) with minimum-fill N | 🟡 time/mark standard allowed | ✅ | ✅ |

The Format shows only the options legal for the event's Nature — same pattern as the existing format-legality filter — rather than hard-coding B5.

### 10.4 Rules

| ID | Rule |
|---|---|
| **FF-8** | Heats/groups are a Format property for every N-participant Nature; the Nature never decides *whether* to heat, only which advancement options are offered (§10.3). |
| **FF-9** | **Pooled ranking (B3/B4).** All groups' ranking values are merged into one list, sorted by Axis A direction with the Nature's tie-break data, and the cut is taken from that list. Group membership has no effect on who qualifies. |
| **FF-10** | **Heat Capacity for B3/B4 is the group size cap** (runway/pit logistics). FF-2/FF-3 math is reused unchanged for splitting into groups; the "N ≤ C is the Final" rule applies the same way. |
| **FF-11** | **Qualifying standard with minimum fill.** Advance every participant meeting the standard; if fewer than the declared minimum (e.g. 12) meet it, fill up to the minimum from the pooled ranking. Standard and minimum are admin inputs per round (source: FF-O9). |
| **FF-12** | **No carry-over by default.** A qualification round's marks/heights do not count in the final; the final restarts from zero (athletics practice). Toggle vs. fixed rule: FF-O10. |
| **FF-13** | **Cutoff ties (B3/B4)** that remain after the Nature's countback advance every tied participant (extends FF-6/FF-7). |

### 10.5 What does not change
Session-per-heat output, round-plan building (§3), Distribution/Seeding methods (§4 — Serpentine still recommended for group splitting), round naming (§5), draw/round-generation rules (§7). Only the advancement step (§4 item 4) becomes Nature-aware.

---

**Related:** [[module-tms]], [[module-tms-stage-architecture]], [[module-tms-format-round-robin]] (Distribution Method, Qualification Type, remainder-sizing all reused directly from here), [[module-tms-format-elimination]] (Draw Size auto-suggestion / admin-override pattern, Round Naming pattern, both reused), [[module-tms-scoring-templates]] (Nature/Template this format consumes, T-4 resolved here), [[prompt-tms-athletics-field-format-base44]] (the Phase F1-F2 prototype spec this doc extends into multi-round), [[prompt-tms-field-format-heats-base44]] (Phase F3 — the base44 build prompt implementing this doc).
