---
name: module-tms-template-config-by-axis
description: Consolidated v1 spec of what an admin configures in a TMS Scoring Template for each Axis A value and each Axis B composition - fields, validations, tiebreak, statuses, cross-axis rules, activation gates. Single reading order over the consumer matrix, axis guardrails, and T4 v2 prompt.
metadata:
  type: project
---

# TMS Scoring Template - configuration by Axis (v1)
Written 2026-11-11. Consolidates [[module-tms-template-field-consumer-matrix]], [[module-tms-scoring-axis-guardrails]], [[module-tms-scoring]] and [[prompt-tms-template-creation-stepper-base44-v2]]. Standing rules: [[feedback-tms-never-authors-axes]] (TMS never renders an axis picker), every field has a named scoring consumer, no sport rule value is ever pre-filled.

## 0. Story and flow
As Admin I create a Template for a sport and reuse it in any tournament to score matches or heats.
1. Template Library > Create. Pick **Sport**, then **Event Discipline**. The (Axis A, Axis B) Nature is read from the Sports Library and shown read-only as a human label ("Distance - Best of attempts"). Never an axis dropdown.
2. **Configure** shows Block A (from Axis A), Block B (from Axis B), and Block C (statuses, B3/B4/B5 only). Non-played results (walkover, retired, DQ) are not template config (2026-11-21): one consistent handling at scoring.
3. **Match Tiebreak** (from Axis B) appears for **B3/B4/B6 only**; B1/B2/B5/B7 skip it (3-step stepper). 4. **Review** (with an example match summary, see section 6), then Save Draft / Activate. (2026-12-16: the rule-source block and the dry run were removed from every scoring template.)
A Template's form is a pure function of its Nature. One template has exactly one Nature; many templates per Nature.

## 1. Block A - from Axis A (what is measured)
Five slots on every Axis A except A7: **label, direction, unit, precision, rounding**. Values stored as integers in the smallest unit.

| Axis A | Direction | Units | Precision | Extra validation |
|---|---|---|---|---|
| A1 Points | higher wins (default) | whole number | integer | - |
| A2 Time | **lower wins** (default) | s, min:s, h:min:s | whole / hundredths / thousandths | rounding required: half-up or truncate |
| A3 Distance | higher wins | m, cm, mm | whole / 0.1 / 0.01 | - |
| A4 Mass | higher wins | kg | whole / 0.5 / 0.1 | - |
| A5 Count | **no default - admin must choose** | whole number | integer | Next blocked until direction chosen (archery hits higher, faults/strokes lower) |
| A6 Judged | higher wins | score scale | step | min < max, step > 0, (max - min) divisible by step |
| A7 None | - | - | - | No Block A at all; Block C and Block B7 only |

Common validations: label required (1-30 chars); overriding a defaulted direction needs a "Confirm: <opposite> wins" tick and Review prints direction in words; rounding is never pre-set; plausible range and judged-panel composition are deferred (not v1).

## 2. Block B - from Axis B (how raw values compose)
Show only the selected Nature's block. Arity per [[module-tms-scoring]] §2.4 as corrected 2026-11-11: B1/B2/B7 two-sided; **B3/B4/B5 N participants**; B6 per leg.

| B | Admin configures | Validations | Consumer |
|---|---|---|---|
| **B1 Single value** | Timed? (only when Axis A = Points) + periods count and length (optional) | periods >= 1, length > 0; no "Timed?" for a Time metric | Match card context only |
| **B2 Nested units** | Exactly two tiers (locked 2026-11-21; no level list). Unit name (Set / Game / Frame); score name comes from the Block A label. Units to win the match N ("best of 2N-1" derived); per unit: target X, win-by Y (required, 1 = no lead), cap Z (optional). Optional "deciding unit played differently" (X', Y', Z'; only when N >= 2; deciding unit derived = next unit when both sides have N-1). No Win type selector, no tiebreak-at (cap covers tennis 7-6) | X >= 1; Y >= 1; Z >= X; same for X'/Y'/Z'. Legal finished unit: winner = min(max(X, l+Y), Z) | Entry rows, auto-advance, illegal-score rejection, units_won / units_margin |
| **B3 Best-of-attempts** | Attempts per athlete | >= 1; with Time metric best = lowest; with Judged the scale applies per attempt | Attempt rows, best valid attempt |
| **B4 Progressive bar** | Start height, single increment, attempts per height, elimination rule (consecutive misses), pass allowed | metric locked to height (Distance), direction locked higher-wins, not overridable; start > 0, increment > 0, attempts >= 1, misses >= 1 | Pass/Fail/Skip rows, highest cleared height, elimination |
| **B5 Single metric, whole field** | Nothing beyond Block A | - | Rank sort, tie_group_id |
| **B6 Aggregate legs** | Ordered legs (>= 2); each leg = discipline > its own Nature > library template (not B6/B7) or inline mini-form. Aggregation: sum of raw / sum of converted points / sum of ranks. Points table when converting | Raw sum only if legs share result type and unit (else block naming the legs); converted points needs a points table ("Table source required", T-3 open); each leg template must itself be valid (FR-TPL-02). Block A shows "Defined per leg" | Aggregate total |
| **B7 Direct outcome** | Allowed reason codes (multi-select) | >= 1 reason code | Winner select + reason |

## 3. Block C - fouls and statuses (B3/B4/B5 only)
Toggle "Activate fouls and statuses", OFF by default. Catalog: FOUL (B3), FAIL (B4), DNS, DNF, DQ. Per active status the admin must define the effect (dropdowns, not free text):
- Attempt-level (FOUL, FAIL): counts as a used attempt (yes/no); B4 also counts toward consecutive-miss elimination (yes/no).
- Participant-level (DNS, DNF, DQ): Result = unranked / ranked last / keep best valid result so far (DNF only); Marks = keep / void; Eligible to advance = locked "no" for DNS and DQ.
- A status with no defined effect blocks Next. "No mark" (B3) and "No height" (B4) are derived and unranked, never configurable. B1/B2/B7 non-played results are handled at scoring, not in the template.

## 4. Match Tiebreak - from Axis B
Never pre-selected. Ordered step builder from a named library (extra time, sudden death, golden point, penalty shootout, replay, next-best attempt countback, fewest attempts at final height, fewest total failures, jump-off, best single-event score, admin decision, draw stands).

| B | Rule | Validation |
|---|---|---|
| B1/B2 | **None in the template (locked 2026-11-21).** No decider library, no draw stands / canKnockout, no per-template metric chain. Format owns it: Round Robin stage "Draws allowed" Yes/No (hidden for B2, which can never be level) and a fixed standings chain - points, H2H, score difference, score for (B2: units difference, score difference, score for), fair play, toss. A level B1 score with draws not allowed = required Winner + optional free-text "Decided by" note at scoring | - |
| B3/B4 | Countback order + final decider; "Applies to: first place only / all places" (required) | Non-empty list; B3 countback = next-best valid attempt, B4 = fewest attempts at highest cleared height, then fewest total failures |
| B5 | Info only: dead heats stand, tied competitors share tie_group_id | - |
| B6 | Aggregate tiebreak list (required, e.g. best single-event score); each leg keeps its own tie rule | Non-empty |
| B7 | N/A - standings step 3 skipped by construction | - |

Full step library, per-axis validations and decider recording: [[module-tms-tiebreak-config-by-axis]].

Standings-level RR cascade (points, H2H mini-table, fixed metric chain, fair play, toss) is Format-level; the metric chain is no longer a template field for B1/B2. Heats, groups, qualifying standards and advancement are **Format** config ([[module-tms-format-field]] §10), not Template config.

## 5. Cross-axis rules
- A7 and B7 are a locked pair (G-1). B4 is A3 in the current library (G-2). Uncommon (rare) pairings still generate the form with an "Uncommon combination" note.
- The legality matrix is enforced only in the Sports Library; the Template Library only ever sees legal Natures.
- Nature and Template freeze together when the event is created in a tournament (snapshot).

## 6. Activation gates
Save as Draft is always allowed. Activate requires only that all steps are valid. Drafts do not appear in the Assign picker. Versioning by effective date is proposed, not confirmed.

**Changed 2026-12-16 (PM decision).** Two earlier gates are removed:
- **Rule source** (federation, document, edition, effective-from, clause) is gone from every scoring template. It added a step for the admin and could be filled with anything, so it proved nothing. No "No rule source" chip in the Library.
- **Dry run** is replaced by an **Example match summary** on Review: a read-only worked example built from the saved values (a sample two-sided match, or for field styles a sample field with a tie, a foul or DNF, and the derived ranks), labelled "Sample", with a one-line tie-breaker note. It is display only and never gates Activate. The Review screen for B3 (Distance, best of attempts) is the reference design.

## 7. Open decisions
1. Where standings points per win/draw/loss are declared (template or tournament format) - blocks B2 unit-result points.
2. B3 "Foul = no-mark" is now covered by Block C FOUL; the old standalone B3 field is removed to avoid two places setting the same behaviour.
3. [[module-tms-scoring-templates]] D2 (two outcome shapes selected by Nature) still names only B5 as the field-style shape; B3/B4 now also produce a per-participant Field Result and the contract needs updating.
4. ~~B2 tiebreak-at validation~~ resolved 2026-11-21: tiebreak-at removed, cap covers it. New: a B2 match cannot end level (race to N units, no unit can tie), so the B2 "Match-level decider" list was redundant - removed with the Points lock (2026-11-21), along with all B1 decider config. Open: B3/B4 countback order fixed vs configurable and "first place / all places" moving to Format (proposed, not decided); B7 reason codes unchanged. Also out of V1: sports whose unit is not a race to a target (snooker frames, boxing rounds); tennis 10-point deciding tiebreak (different unit type).
5. T-1, T-2, T-3 in the templates PRD; Athletics source unread (blocks B3/B4 field-event templates).
