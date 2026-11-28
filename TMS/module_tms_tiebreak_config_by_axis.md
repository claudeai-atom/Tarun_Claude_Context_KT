---
name: module-tms-tiebreak-config-by-axis
description: How a TMS Scoring Template's tie-break rules are configured per Axis - typed step library gated by Axis A (metric/direction) and Axis B (mechanism), terminal-step validation, applies-to scope, decider outcome recording, and the boundary with Format-level ties. Extends the tie-break catalogue in module_tms_scoring_axis_guardrails section 3.
metadata:
  type: project
---

# Tie-break configuration by Axis (v1 draft)
> **SUPERSEDED for B1/B2 on 2026-11-21 (Points lock).** B1/B2 templates carry NO tie config: no decider library (extra time, shootout, sudden death, golden point, replay, draw stands), no canKnockout, no per-template metric chain. Standings use a fixed chain at Round Robin stage level (points -> H2H -> score difference -> score for; B2: units difference -> score difference -> score for -> fair play -> toss) plus a stage setting "Draws allowed". A level B1 score with draws not allowed = required Winner + optional free-text "Decided by" note on the scoring screen. Sections below still apply to B3/B4/B6 (not yet reviewed); read B1/B2 rows as historical.

Written 2026-11-11. Extends [[module-tms-scoring-axis-guardrails]] §3 (what happens per Axis B) into *how the admin configures it*. Inputs: [[module-tms-template-config-by-axis]] §4, [[module-tms-scoring-templates]] §3, [[module-tms-format-field]] FF-6/FF-13. Standing rules: no rule pre-selected, every step has a scoring consumer, TMS never renders an axis picker.

## 1. Three kinds of tie, three owners
| Tie | Example | Owner | Configured where |
|---|---|---|---|
| **Result tie** | 2-2 football; equal best jump; equal decathlon total | **Template** (this doc) | Template step 3 "Match Tiebreak" |
| **Standings tie** | Two teams level on points in a Round Robin table | **Format** (locked RR cascade: points, H2H mini-table, template metric chain, fair play, toss) | Template supplies only the *metric chain* (step 3 of the cascade) |
| **Cutoff tie** | Two athletes level at the last qualifying place | **Format** (FF-6/FF-13: all tied advance) | Format config, not the Template |

Only the first is authored per template. The Template's standings metric chain is a list of metrics the cascade may read; it is not a decider.

## 2. The model: typed steps, gated by axis
A tie-break is an **ordered list of steps**. Each step is a typed library item with (a) the Axis A x Axis B combinations it is legal for, (b) parameters, (c) whether it is **resolving** (always produces a winner) or **narrowing** (may leave a tie).

- **Axis B picks the mechanism family** (what can break a tie at all).
- **Axis A picks which steps and metrics are legal** and their direction (a step that reads a metric is direction-aware from Axis A; time-based steps never appear for Points).
- The admin sees only the legal steps for the template's Nature and builds the order. Nothing is pre-selected.

### 2.1 Step library
| Step | Legal for | Params | Type |
|---|---|---|---|
| Draw stands | B1, B2 (Format must permit draw) | - | Resolving (as "tie stands"); sets canKnockout=false |
| Extra play (extra time / overtime) | B1 with Points/Count | periods >= 1, period length > 0, **repeat until decided** (yes/no), **included in standings score** (yes/no, empty by default), display label | Narrowing (Resolving if repeat = yes) |
| First-to-score (sudden death / golden point) | B1 Points/Count; B2 deciding unit | **included in standings score** (yes/no, empty by default), display label | Resolving |
| Separate contest (penalty shootout and equivalents) | B1 Points/Count | rounds >= 1, then first-to-score after rounds; always **does not count toward score**; display label | Resolving |
| Replay | B1, B2 | - | Resolving |
| Run-off / re-race | B1 Time; B5 only if the sport defines one | - | Resolving |
| Next-best attempt countback | B3 | depth (2nd, 3rd... or all) | Narrowing |
| Fewest attempts at final cleared height | B4 | - | Narrowing |
| Fewest total failures | B4 | - | Narrowing |
| Jump-off / throw-off / additional attempt | B3, B4 | start height or attempts | Resolving |
| Best single-event score | B6 | - | Narrowing |
| Leg wins / rank in named leg | B6 | leg picker | Narrowing |
| Admin decision | all except B5, B7 | - | Resolving, flagged in audit |

## 3. Rules per Axis B
| B | Applies to | Typical build | Validation |
|---|---|---|---|
| **B1** | Tie in a two-sided result | Extra time, then shootout / sudden death; or Draw stands | Last step Resolving, or Draw stands. Extra-time params required. Time-metric B1 never offers extra time |
| **B2** | None inside a unit or the match (race to N units, win-by/cap make a unit tie impossible; tiebreak-at removed 2026-11-21). Unit-level rules (win-by, cap, deciding-unit override) live in Block B | Standings metric chain only; see config-by-axis open decision 4 on whether the match-level decider list is redundant for B2 | - |
| **B3** | Ties between participants | Countback, then throw-off | "Applies to" (first place only / all places) required. If first place only, lower places share a rank (tie_group_id). Last step Resolving when first place is covered |
| **B4** | Ties between participants | Fewest attempts at final height, fewest total failures, then jump-off | Same applies-to rule. Order of the two countback steps is admin-ordered, never defaulted |
| **B5** | None | Dead heats stand | Info only; precision comes from Axis A |
| **B6** | Aggregate ties | Best single-event score, leg wins, named leg rank | Required, non-empty; each leg keeps its own tie rule |
| **B7** | None | - | Skipped entirely |

**Axis A effects:** direction decides what "next-best" and "fewest" mean (lowest time best; highest mark best). A5 Count has no default direction, so a countback template cannot be saved until direction is chosen. A6 Judged ties use only the Resolving steps (replay, admin decision) until the judged-panel composition is built (deferred).

## 4. Validations (save time)
1. Every B1-B4 and B6 template has a non-empty tie-break list.
2. The list ends in a Resolving step, or in "Draw stands" (B1/B2 only).
3. No step twice; narrowing steps cannot follow a Resolving step.
4. Step params complete; a step illegal for the Nature cannot be added.
5. B3/B4 "applies to" chosen.
6. Elimination availability is **derived**: "Draw stands" as the last step means canKnockout=false and Elimination is hidden in the Assign picker; any Resolving step keeps it available.
7. Leaderboard (B3/B4) with "first place only" is legal; a tournament that needs every place resolved must use a template with "all places".

## 4a. The system does not know "football" - the Template does
The system only knows the generic mechanics in §2.1 and the Nature (A1 Points x B1 Single value). Sport vocabulary and numbers live in the **Template data**, entered by the admin with a rule-source citation. A step's mechanic is typed; its **display label** ("Overtime", "Golden goal", "Super over") is free text for operators.

| Template | Nature | Tie-break list (admin-entered) |
|---|---|---|
| Football, knockout | A1 x B1 | Extra play (2 periods, repeat no, included in standings score = no) then Separate contest (rounds = 5, then first-to-score) |
| Football, league | A1 x B1 | Draw stands (canKnockout = false) |
| Basketball | A1 x B1 | Extra play (1 period, repeat until decided = yes, included in standings score = yes). No draw step, so a tie can never stand |
| Hockey / Kabaddi / Cricket | A1 x B1 | Same three mechanics with different counts and labels (shootout, golden raid, super over = Separate contest) |
| Tennis / Volleyball | A1 x B2 | No tie-break list; unit rules (win-by, cap, deciding-unit override) in Block B |

Period lengths and round counts above illustrate shape, not defaults: the fields start empty. A faster route is **clone an existing template** and edit, which keeps the source-citation prompt. A new sport needs no code, only a template built from these mechanics. A genuinely new mechanic (not expressible as extra play, first-to-score, separate contest or replay) is a library addition, i.e. a product change.

## 5. Recording the outcome
Extra play and first-to-score are captured separately from the full-time score; standings read the full-time score unless the step is marked "included in standings score" (see §5a). A separate contest never changes the score (football 2-2 then penalties stays 2-2 for goal difference). A jump-off winner does not change anyone's cleared height.

## 5a. Automatic standings from score (decision 2026-11-11)

> **V1 SCOPE (decision 2026-11-11, supersedes the capture provisions below): scoring records only the FINAL score, which defines win / loss / draw.** No extra-play period rows, no separate-contest (shootout) scores, no "included in standings score" flag, no reduced points for extra-time/shootout results. If the final score is level and the format cannot let a draw stand, the admin selects the winner and which tie-break step decided it (label only, no scores). Standings use that final score and the winner/draw it defines. The fuller capture model below is the **deferred (post-V1)** design; the 3-2-1-0 reduced-points case is parked in memory.
**Standings read the full-time score.** Extra play is captured at scoring time as a separate, optional section and does not change the full-time score used by standings, unless the template's extra-play step is marked "included in standings score" (admin-entered, empty by default; needed for sports like basketball where overtime points are part of the score). This replaces the earlier "counts toward final score" wording.

**Result record (stored per match):** `fullTimeScore {sideA, sideB}`; `extraPlay [{period, sideA, sideB}]` (only if captured); `separateContest {sideA, sideB, rounds}` (only if fired); `decidedBy` (step id or "full time" or "draw"); `winner` or `draw`.

**Scoring-time provision (result drawer):** enter the full-time score. If the scores are level and the template cannot let a draw stand (knockout format, or no "draw stands" step), the drawer opens the template's tie-break steps in order: add extra play (period rows), then separate contest, then admin decision. The match cannot be published until a winner exists. If a draw may stand (league, "draw stands"), publish as a draw. Extra play can also be added voluntarily when the format allows a draw but the organiser played it.

**How standings are built automatically (Round Robin):**
1. Outcome per match: higher standings score wins; level = draw if permitted, else decided by the template's steps. Basketball-style templates never produce a draw.
2. Points table from the **Format** (win / draw / loss values, entered by the admin; draw value hidden when the template has no draw). This resolves the "where are standings points declared" open item in favour of the Format, because one template can serve league and knockout.
3. Columns are generated from the Nature: played, won, drawn, lost, score for, score against, difference, points. B2 adds units won, units difference, then leaf difference.
4. Order via the locked cascade: points, H2H mini-table among tied teams, the template's **metric chain** (admin orders the generated metrics: difference, score for, units difference...), fair play, toss.
5. Recomputed on every publish or amendment. Teams still level after the cascade share a rank flagged "Level" until the toss is recorded.
6. A match decided by extra play or shootout counts as a win/loss for points (same values as a full-time win). Separate win/loss values for such results (3-2-1-0 style) are not in v1.

## 6. Open decisions
0. Reduced points for a win/loss after extra play or shootout (hockey-style 3-2-1-0): not in v1; confirm.
1. B4 countback order and the "first place only vs all places" default are federation-specific; Athletics source (World Athletics) still unread, so the B3/B4 steps above are the standard shape, not source-verified.
2. Whether the admin can attach a per-step source citation (the rule-source register currently attaches one source per template).
3. A6 Judged tie rules wait on the judged-panel composition (deferred).
4. Whether a Resolving "admin decision" is allowed as the only step (it makes a template always legal but moves the decision off-system).
