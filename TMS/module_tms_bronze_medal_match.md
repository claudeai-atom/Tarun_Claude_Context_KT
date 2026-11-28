---
name: module-tms-bronze-medal-match
description: TMS Bronze Medal Match / placement-match logic — eligibility, auto-generation from Semi Final losers, configuration field, edge cases, future extensibility to full placement-match model.
metadata:
  type: project
---

**Bronze Medal Match** in [[module-tms]], configured within the Elimination Stage ([[module-tms-format-elimination]]) as part of the broader [[module-tms-stage-architecture]] — not exposed as a standalone format.

**Concept:** losers of the Semi Finals play each other for 3rd place. Final winner = Gold, Final loser = Silver, Bronze Match winner = Bronze, Bronze Match loser = 4th.

**Applicability by format:**
| Format | Applicable? | Notes |
|---|---|---|
| Single Elimination (see [[module-tms-format-elimination]]) | Yes — most common | Standard in Olympics, Asian Games, Commonwealth Games, National Games |
| Double Elimination (see [[module-tms-format-elimination]]) | Supported = Yes, Recommended = No | Losers bracket already produces 1st/2nd/3rd naturally; explicit bronze match is redundant but some federations still demand it |
| Round Robin only (see [[module-tms-format-round-robin]]) | Not applicable | League table already ranks 1st/2nd/3rd via standings/tiebreakers |
| League + Knockout (Round Robin Stage 1 → Elimination Stage 2, see [[module-tms-stage-architecture]]) | Yes | Semi Final losers in the Knockout stage play Bronze Match — very common pattern |

**Configuration (within [[module-tms-format-elimination]]'s Elimination Stage config):**
| Field | Mandatory |
|---|---|
| Elimination Type | Yes |
| Draw Size | Yes |
| Seeding Method | Yes |
| Bronze Medal Match | Optional |

Bronze Medal Match is a checkbox ("☐ Conduct Bronze Medal Match"), default unchecked. When enabled: Semi Final Loser 1 vs Semi Final Loser 2 auto-generated after Semi Final completion. Rationale: Gold and Silver are already resolved by the Final; 3rd place is the only unresolved rank, hence only Semi Final losers compete for it.

**Functional requirements:**
| ID | Requirement |
|---|---|
| FR-BM-1 | Support Bronze Medal Match in elimination stages |
| FR-BM-2 | Bronze Medal Match is optional |
| FR-BM-3 | System auto-identifies eligible participants |
| FR-BM-4 | Auto-generate match after Semi Final completion |

**Eligibility / validation:**
| Rule | Detail |
|---|---|
| Rule 1 | Available only when an Elimination Stage exists |
| Rule 2 | Minimum draw size = 4 (need Semi Finals to exist) |
| Rule 3 | Cannot be enabled for Round Robin-only competitions |
| VAL-BM-1 | Draw size < 4 → disable Bronze Match |
| VAL-BM-2 | Stage format = Round Robin → hide Bronze Match option |
| VAL-BM-3 | Semi Finals not completed → do not generate |
| VAL-BM-4 | Bronze Match already exists → do not regenerate |

**Edge cases:**
| Case | Behavior |
|---|---|
| One Semi Final loser withdraws | Award Bronze by walkover |
| Both Semi Final losers withdraw | Admin decision required |
| Semi Final result modified after Bronze Match generation | Prompt: "Semi Final outcome changed. Regenerate Bronze Match?" |
| Bronze Match published, Semi Final edited | Reject modification or invalidate Bronze Match based on permissions |

**Future-extensible design (recommendation from source spec):** model internally as a general **Placement Matches** concept (None / 3rd Place / Top 8 Classification / Full Classification — this is [[module-tms-format-elimination]]'s Field 5) even though V1 UI only exposes a Bronze Medal Match checkbox — avoids re-engineering the engine later when 5th-8th place or full classification matches are needed (common in multi-sport events).

**Open fault-finding angles:**
- EC-3/EC-4 both handle "Semi Final result changed after Bronze Match exists" but give different resolutions (regenerate-prompt vs reject/invalidate-based-on-permissions) — these read as two passes at the same edge case with inconsistent resolution; needs to be collapsed into one authoritative rule tied to publication state (unpublished Bronze Match → prompt/regenerate; published Bronze Match → permission-gated reject/invalidate, per EC-4).
- No stated interaction between Bronze Match and Re-seeding Between Rounds ([[module-tms-format-elimination]] Field 4) — if re-seeding is enabled, does the Bronze Match still strictly take "Semi Final losers" regardless of their seed, or could re-seeding logic reroute them elsewhere? (Almost certainly the former, but not explicit.)
- "Recommended = No" for Double Elimination Bronze Match sets a product opinion but FR-BM-1 says "elimination stages" generically — needs explicit scoping of whether Double Elimination even shows the checkbox, or shows it with a warning, given [[module-tms-format-elimination]]'s note that Double Elimination's own losers-bracket structure is itself underspecified.
- No stated behavior for Bronze Match in the League + Knockout case if Stage 1 (Round Robin) qualifier count doesn't cleanly produce a 4-participant-minimum knockout stage — ties back to the Stage 1→Stage 2 sizing gap flagged in [[module-tms-stage-architecture]] and [[module-tms-format-elimination]].

Related: [[module-tms]], [[module-tms-format-elimination]], [[module-tms-stage-architecture]], [[module-tms-format-round-robin]].
