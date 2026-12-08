---
name: module-tms-a6-judged-proposal
description: PROPOSAL (2026-12-01, not confirmed) for TMS Scoring Template Axis A6 Judged - definition test separating judged score from judges' verdict, template fields, scoring behaviour, impacts on existing specs, and open decisions.
metadata:
  type: project
---

# A6 Judged - proposal (NOT CONFIRMED)

Written 2026-12-01. Use cases and sources: [[module-tms-judged-use-cases]]. Baseline: [[module-tms-template-config-confirmed-axes-designer-handoff]]. Standing rules apply (no axis picker in TMS, every field has a consumer, no pre-filled rule values, V1 records the final score only).

## 1. Definition (proposed)
**A6 applies only when the number produced by judging is itself what gets compared.**
- Diving total: A6.
- Kata, boxing on points: judges give marks, but the result is a **majority of judges**. Not A6. Proposed Nature: **A5 Count x B1**, label "Votes", More is better.
- Judo, wrestling: points for defined actions in play. A1 Points.

The Sports Library applies this test when it assigns a Nature. TMS only reads it.

**Why not winner-only (A7 x B7) for verdicts:** it drops the tally, and kata's published tie order uses votes (WKF 5.11 step 3, 5.13).
**Why not a "verdict mode" inside A6:** it would put two result shapes behind one Nature, against "a template's form is a pure function of its Nature".

## 2. Template fields (Block A)
| Field | Rule | Consumer |
|---|---|---|
| **Metric label** | Required, 1-30 chars (e.g. "Total points", "Percentage") | Entry field, result and table headers |
| **Decimal places** | Required, no default: whole / 1 / 2 / 3 | Input mask; stored as integer in the smallest unit |
| **Maximum possible score** | Optional, > 0, within chosen decimals; blank = no limit | Rejects a typed score above it |

Fixed, not shown: higher wins; lowest allowed value 0.

**Changes from the earlier "min, max, step" rule:**
- **Step removed.** Steps belong to a judge's individual award (diving half points, kata 0.1). A computed result need not follow them: the diving rulebook's example dive score is 59.64. The check "(max - min) divisible by step" guards nothing TMS records.
- **Minimum removed.** 0 is the floor. A per-sport floor such as kata's 5.0 is a judge-mark rule.
- **Maximum made optional.** Totals that depend on difficulty or number of performances may have no fixed ceiling (Model; diving totals scale with degree of difficulty, Read).

## 3. Out of V1
Individual judge marks, panel size, dropped marks, difficulty/execution split, degree of difficulty, penalties, multiple performances. The official computes the final score in their judging sheet or system; the TMS scorer types it.

**Product consequence:** TMS cannot show how a score was reached or re-check it. The audit log shows who typed the number, not what the judges gave. Say this plainly to any client running a judged sport.

## 4. Scoring behaviour
**Two-sided (A6 x B1):** one score per side; higher wins; no "Timed?". A level score follows the confirmed B1 rule (draw if the stage allows it; otherwise required Winner + optional "Decided by" note). Round Robin uses the fixed chain: points, head-to-head, score difference, score for, fair play, toss.

**Verdict sports (A5 x B1):** votes per side, using the confirmed Count form. Two limits:
- No panel-size check: Count has no maximum, so "5-3" from a 5-judge panel would be accepted.
- KO / RSC / DSQ wins have no votes. Needs a result method on the scoring screen (not designed).

**Whole field (A6 x B5):** expected ranking by score, equal score = shared place (as diving declares). **B5 is not confirmed, so this must not be designed yet.**

## 5. What confirming A6 unlocks
Only A6 x B1 forms. Most judged-score sports rank a whole field (Model), so **B5 is the next dependency** for them to run end to end.

## 6. Impacts on existing specs (not yet edited)
1. [[module-tms-template-config-by-axis]] A6 row and [[module-tms-template-field-consumer-matrix]]: replace scale min/max/step.
2. [[module-tms-scoring-axis-guardrails]] matrix, A6 row: "diving" is listed as an example under B5 and B6; a diving final is a sum over dives, so the cell it sits in depends on decision D4. "Gymnastics vault" as B3 best-of-attempts is unverified (vault finals may average two vaults - Model).
3. Sports Library: kata, boxing, breaking should carry the verdict Nature, not A6.
4. Sum of attempts: already logged as a gap for archery; diving confirms it from primary text.
5. Tie-break doc: "A6 ties use only replay / admin decision" matters only for B3/B4/B6.

## 7. Decisions needed
| ID | Decision | Recommendation |
|---|---|---|
| D1 | Does A6 mean only "the judged number is the result"? | Yes |
| D2 | How are verdict sports recorded? | A5 Count x B1, label "Votes" |
| D3 | A6 fields: label, decimals, optional max (no min, no step)? | Yes, with decimals extended to 4 (revised 2026-12-07) |
| D4 | V1 for sum / best-N sports (diving, surfing) | Typed final total, whole field (B5); log sum-of-performances as a Sports Library gap |
| D5 | Panel-size check and KO/RSC result method for verdict sports | Defer both, but settle result method before offering boxing |

**PM answers 2026-12-05:**
- **D1 + D2 CONFIRMED** as recommended. A6 = the judged number is the result. Verdict sports (kata, boxing on points, breaking) = A5 Count x B1, label "Votes", More is better.
- **D3 open:** PM wants the fields checked sport by sport before locking. **Checked 2026-12-07** (12 sports, 11 with primary text; [[module-tms-judged-use-cases]] §2b). **Revised recommendation:**
  - Metric label: keep.
  - Decimal places: **whole / 1 / 2 / 3 / 4**. 4 is needed for artistic swimming and yogasana.
  - Maximum: keep optional, never pre-filled. It is fixed only in surfing, skateboarding, dressage and poomsae. Wushu's nominal 10 can be exceeded by bonus, so the value must come from the rule source.
  - Floor 0 and higher wins: keep.
  - No minimum, no step: confirmed. No sport needs them on the final score.
- **D6 new (from D3):** tied A6 finals. Only diving and ski jumping share the place. Everyone else breaks ties with sub-scores, a rematch or a judges' vote, which TMS cannot compute from a final total. **Recommendation:**
  - Whole field (B5): a tie is a shared place by default. The scorer may set an order manually, with a required "Decided by" note (e.g. "Higher E score"). This mirrors the confirmed B1 level-score rule.
  - Head-to-head (poomsae, A6 x B1): the existing B1 level-score rule applies as is.
  - Belongs with the B5 review (D4).
- **D4 open:** PM wants B5 reviewed again first, and the sports it applies to checked.
- **D5 open:** to discuss.

## Sources
- WKF Kata Competition Rules v2026.0 (Read), World Boxing Competition Rules Nov 2024 (Read), World Aquatics Competition Regulations Jan 2025, Diving (Read): full entries [S1]-[S3] in [[module-tms-judged-use-cases]].
- Internal: handoff 2026-11-26, config-by-axis 2026-11-11, consumer matrix, axis guardrails 2026-09-17.
- Sport-by-sport field check 2026-12-07: [S16]-[S28] in [[module-tms-judged-use-cases]] (Read). Diving now cites the February 2026 World Aquatics edition (S16).
- Statements marked **Model** are not sourced. PM decisions: D1 and D2, 2026-12-05.
