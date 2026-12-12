---
name: module-tms-stage-architecture
description: TMS stage-based competition architecture — Competition > Stage > Round > Match, single/multi-stage config, stage lifecycle, progression rules.
metadata:
  type: project
---

**Stage-based architecture** for [[module-tms]]: a Competition is built from one or more Stages, each with its own format. Supports single-stage (Round Robin only, Knockout only) and multi-stage (Round Robin → Knockout, League → Finals) competitions under one common model.

**Hierarchy clarification:** `Competition → Stage → Round → Match`. Rounds exist only for formats that inherently have them (Quarter Final/Semi Final/Final for knockout; Round 1/2/3 for round robin). This refines the earlier hierarchy note in [[module-tms]] (`Project → Competition → Sport → Sport Discipline → Event Discipline → Competition Format → Draw → Matches → Results`) — Stage sits at the Competition Format level, Draw/Match sit under Stage/Round.

**Max stages in V1: 2** (matches existing multi-stage note in [[module-tms]]).

**Supported formats per stage:**
- Stage 1: Round Robin, Single Elimination, Double Elimination, **Field Format** (heats-based, B5-only in V1 — see [[module-tms-format-field]], FF-O4: added here, Stage 2 applicability below is still undecided)
> **SUPERSEDED 2026-12-11** (handoff s9): B3 Best of attempts is also legal in Leaderboard, Elimination and Round Robin; B5 is no longer the only Nature with a format rule (B4/B5/B6 stay Leaderboard only).
- Stage 2: Single Elimination, Double Elimination (knockout only — Stage 2 cannot be Round Robin; whether Field Format can be Stage 2 is unresolved, tracked as [[module-tms-format-field]] FF-O4)

**Format list is filtered by the ED's Scoring Nature — added 2026-09-14.** This is the fix for
[[module-tms-scoring]] §2.6's "illegal formats should be unofferable, not merely unsupported"
principle, which was stated as a recommendation but never wired into an actual step (and pointed
at a wikilink, `module-tms-create-tournament-cascade`, that doesn't match any real document —
corrected to [[module-tms-sport-taxonomy-cascade]] where Configure Scoring §5 now locks the Nature
before format selection is reached). Concretely: **B5 (single metric, whole field) EDs never show Round Robin or
either Elimination option** — only Field Format — because a field-rank result has no "versus" to
pair. Every other Axis B composition offers the full format list unfiltered; B5 is the only
composition with a structural format restriction in V1. This filter runs at Stage format
selection, which is always after Configure Scoring, so the Nature needed to filter by is always
already known.

**Functional requirements:**
| ID | Requirement |
|---|---|
| FR-CF-1 | System shall support up to two stages within a competition. |
| FR-CF-2 | Admin may configure Stage 2 during any phase of Stage 1. |
| FR-CF-3 | Stage 2 bracket generation blocked until Stage 1 is finalized. |
| FR-CF-4 | Stages configured independently. |
| FR-CF-5 | Stage 2 participants auto-derived from Stage 1 qualification rules — no manual addition permitted in V1. |

**Validation rules:**
| ID | Rule |
|---|---|
| VAL-CF-1 | Max stages = 2 |
| VAL-CF-2 | Stage 2 cannot exist without Stage 1 |
| VAL-CF-3 | Stage 2 bracket generation disabled until Stage 1 Status = Finalized |
| VAL-CF-4 | Once Stage 2 bracket generated: Stage 1 qualification rules and standings become locked |
| VAL-CF-5 | If Stage 1 standings modified after Stage 2 generation → invalidate Stage 2, prompt "Stage 1 results have changed. Regenerate Stage 2?" |

**Stage lifecycle:** Draft → Active → Completed → Results Published → Finalized. Progression to next stage is only enabled once a stage reaches Finalized.

**Progression rule:** Participants progress automatically Stage 1 → Stage 2 based on Stage 1 qualification rules (e.g. 4 groups, top 2 each → 8 teams → Quarter Finals). No manual participant addition permitted in V1 — this is a hard constraint worth stress-testing (e.g. late replacement/injury scenarios).

### Lifecycle transitions — driven by scoring

**Added 2026-09-11.** This closes a gap between this document and [[module-tms-scoring]]: the stage
lifecycle above was declared but never wired to anything that actually moves a stage through it.
[[module-tms-scoring]] §8 separately names "two independent state machines" (match status, result
status) without stating their values. Both gaps close together here.

**Match Status has exactly two values and is never set directly: Scheduled → Completed.** A match
becomes Completed the instant its Result Status becomes Published — for any Result Type (Played,
Walkover, Retired, Disqualified, No Result, Admin Decision). There is no tracked "In Progress"
value; whether a match is currently being played is schedule-time UI treatment on top of
Scheduled, not a stored transition. This makes Match Status a pure derivation of Result Status, so
the two "independent" machines in [[module-tms-scoring]] §8 are better described as one primary
(Result Status: Draft → Published → Amended) with one derived readout (Match Status).

**Stage-level rollup — four transitions, two automatic and two manual:**

| Transition | Trigger | Who |
|---|---|---|
| Draft → Active | Draw generated and published | Admin action |
| Active → Completed | Every required match in the stage has Match Status = Completed | **System-computed**, no admin action — same "absence-based, never admin-set" philosophy as [[module-bms-rbac-decisions]] visibility |
| Completed → Results Published | Admin clicks **Publish Results** (only enabled once the stage is Completed) | Admin action, hard-blocked if any RR tiebreaker in the final standings still needs a Toss (§3 step 5) — the Toss must happen first, so results never publish with a silent/arbitrary ordering |
| Results Published → Finalized | Admin clicks **Finalize Stage** | Admin action, elevated permission — this is the literal condition FR-CF-3/VAL-CF-3 check before Stage 2 draw generation is offered |

**"Required match" excludes structural byes.** A bye slot never carries a Result Status and is
flagged at draw-generation time (`is_structural_bye`) so the Completed-rollup count ignores it —
distinct from `counts_as_played` (RRB-6, the games-played denominator), which is about standings
math, not lifecycle. A "No Result" match still counts as Completed once an admin has explicitly
resolved it with a Result Type/Reason Code — the stage does not wait for real play, only for an
admin decision.

**What Results Published actually snapshots.** For Round Robin: one final full standings
recompute (§3's locked cascade, all the way through Toss if needed), frozen at this step — the
stage-level analog of the match-level Match Outcome snapshot. For Single/Double Elimination:
final placements (Champion, Runner-up, and any configured placement/bronze-medal result from
[[module-tms-double-elimination-and-placement-matches]]) — no tiebreak ambiguity in a bracket, but
the same explicit review step exists for symmetry and because it is what Finalize depends on. For
Field Format (B5): the "match" unit for this whole rollup is one heat; Completed fires once every
heat's Field Result is Published, no special-cased logic.

**Finalize does not itself lock amendment — VAL-CF-4 does.** VAL-CF-5 already anticipates a
post-Finalize edit to Stage 1 ("Stage 1 results have changed. Regenerate Stage 2?"), so Finalized
alone does not freeze the stage; the real lock is VAL-CF-4, which fires only once Stage 2's
bracket has actually been *generated* (not merely made eligible). Between Finalize and actual
Stage 2 generation, Stage 1 remains amendable through the normal amend-with-cascade path. This
narrows, but does not close, the existing amend-with-cascade gap — VAL-CF-5 defines the prompt but
not the invalidation scope for already-played Stage 2 matches; still open.

**New open items from this design:**

| ID | Question | Status |
|---|---|---|
| SL-1 | Does **Publish Results** need its own elevated permission tier, distinct from per-match Publish, given it's the gate that forces any pending Toss to happen first? | Open |
| SL-2 | No auto-timeout exists for a match stuck at Scheduled (e.g. a no-show admin never resolves) — a stage can never reach Completed until every match is explicitly resolved. Acceptable for V1, or does this need an escalation path? | Open |

**Open fault-finding angles (not yet resolved in source spec):**
- What happens if Stage 1 is Round Robin with best-losers qualification and the qualified count doesn't match Stage 2's required power-of-two draw size? (e.g. 5 qualifiers into an 8-draw needs 3 byes — spec doesn't say who gets them.)
- VAL-CF-5's "regenerate Stage 2" — does this cascade-invalidate any Stage 2 matches already played/scheduled? Spec doesn't define behavior if Stage 2 is already Active when Stage 1 is edited.
- No stated rule for what happens if Stage 2 is configured but Stage 1 never gets Finalized (abandoned competition).

Related: [[module-tms]], [[module-tms-format-round-robin]], [[module-tms-format-elimination]], [[module-tms-bronze-medal-match]], [[module-tms-format-field]].
