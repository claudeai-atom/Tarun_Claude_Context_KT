---
name: module-tms-template-config-confirmed-axes-designer-handoff
description: Designer handoff, 2026-11-26. Requirement and configuration for the TMS Scoring Template axes confirmed so far - A1 Points, A2 Time, A3 Distance, A4 Mass, A5 Count, B1 Single value, B2 Nested units, B5 Whole field (added 2026-12-07) - plus the Format and scoring-screen behaviour that goes with them. Lists what is NOT confirmed so it is not designed by accident.
metadata:
  type: project
---

# TMS Scoring Template - confirmed axes (designer handoff)
Status date 2026-11-26. Supersedes the per-axis text in [[module-tms-template-config-by-axis]] where they differ. Consumer detail: [[module-tms-template-field-consumer-matrix]].

## 0. Standing rules (apply to every screen)
1. **TMS never shows an axis picker.** The admin picks Sport, then Event Discipline. The Nature (Axis A x Axis B) is read from the Sports Library and shown **read-only** as a human label with an icon, for example "Points - Single value". Axis codes appear only in tooltips.
2. **A Template's form is a pure function of its Nature.** One template has exactly one Nature; one Nature has many templates.
3. **No sport rule value is ever pre-filled.** Fields start empty (labels are free text; required choices start unselected).
4. **Every field has a named consumer.** If a field feeds nothing in the scoring screen or standings, it is not in V1.
5. **V1 records the FINAL score only.** No scoring events, no reduced points, no extra-time or shootout scores.
6. Values are stored as integers in the smallest unit.

## 1. Template stepper (B1, B2 and B5 templates)
Three steps: **1 Nature - 2 Configure - 3 Review**. Linear, completed steps clickable, Next disabled until the step is valid, inline errors (icon + text) with focus on the first error, autosave Draft on Next, unsaved-changes guard on Cancel/Back.
(B5 also uses these three steps - it has no tiebreak config. Templates for B3/B4/B6 have an extra Match Tiebreak step; those are not confirmed yet and are out of this handoff.)

### Step 1 - Nature
| Field | Rule |
|---|---|
| Template name | 3-60 characters, unique within the Nature |
| Sport | single-select |
| Event Discipline | single-select, disabled until Sport is chosen; choosing it reveals the read-only Nature label |
| Rule source (collapsible) | Federation, Document title, Edition, Effective from, Clause, URL (optional). Optional to save Draft, **required to Activate**. Library rows without it show a "No rule source" chip |

### Step 3 - Review
- Left: plain-English summary of every setting (direction printed in words, e.g. "Fewer wins"), rule source at top, missing items flagged.
- Right: **dry run** using the same entry body and compute path as the real scoring screen (section 5): a sample two-sided match, shows derived winner and margin. **B5:** a sample field of 4-6 participants with typed values, one tie and one DNF, shows the derived ranks (1, 1, 3 ...) and the unranked row. Buttons: Reset.
- Save as Draft always allowed. **Activate requires**: all steps valid, rule source complete, one dry run completed this session.
- Drafts do not appear in the Assign picker.

## 2. Step 2 - Configure, Block A (from Axis A: what is measured)
| Axis A | Admin fields | Fixed (not shown as fields) |
|---|---|---|
| **A1 Points** | **Metric label** (1-30 chars, required; e.g. Goals, Points, Games) | Higher wins; whole number |
| **A2 Time** | **Metric label** (required). **Format and precision**, one control, required: seconds, min:s or h:min:s, each at whole / hundredths / thousandths | **Lower wins**; stored in smallest unit; scorer types at the chosen precision (no rounding step) |
| **A3 Distance** | **Metric label** (required; e.g. Long jump distance, Throw distance). **Unit and precision**, one control, required: metres 2 decimals / metres 1 decimal / centimetres whole / millimetres whole | **Higher wins**; stored as an integer in the smallest unit; scorer types at the chosen precision (no rounding step) |
| **A4 Mass** | **Metric label** (required). **Precision**, required: whole / 0.5 / 0.1 kg | Unit is kg only; **higher wins** |
| **A5 Count** | **Metric label** (required). **Direction**, required, **no default**: "More is better" / "Fewer is better" | Whole number |

Rules:
- Direction is not overridable for A1 (higher), A2 (lower), A3 (higher), A4 (higher).
- A3: the unit chosen here later also sets the unit of the B4 bar (start height, increment), once B4 is confirmed.
- A5: **Next stays blocked until Direction is chosen**; Review prints it in words.
- Rounding, unit choice (except A2 format and A3 unit), plausible range: not in V1.
- Out of this phase: attempt-order rule for weightlifting/powerlifting (next attempt not lighter); wind reading for long and triple jump (parked to the Athletics source work).

## 3. Step 2 - Configure, Block B (from Axis B: how values compose)

### B1 Single value (two-sided: Side A vs Side B, one final score each)
| Field | Rule |
|---|---|
| **Timed?** | Yes / No, required choice. **Shown only when Axis A = Points.** Never asked for Time, Mass or Count |
| If Yes - **Period name** | text, e.g. Half, Quarter, Period |
| If Yes - **Number of periods** | whole number >= 1 |
| If Yes - **Period length** | optional, > 0, **display only** (feeds nothing) |

Behaviour: Timed = Yes -> scorer enters a score per period for each side; the final score is the computed sum. Timed = No -> one score per side. Extra time stays outside the template.

### B2 Nested units (two-sided: first to N units; a unit is won by racing to a target)
Exactly **two tiers**: the match and its units. No level list, no Win type selector, no tiebreak-at. The score name (Points, Games) comes from the Block A label, not asked again. Render as plain sentences:

> The match is won by the first side to win **[N]** [Unit name]s.   *(derived text beside it: "Best of 2N-1")*
> A [Unit name] is won by the first side to score **[X]** [Block A label], winning by at least **[Y]**; if the score reaches **[Z]**, that side wins.
> ☐ The deciding [Unit name] is played differently *(shown only when N >= 2)* -> first to **[X']**, winning by **[Y']**, cap **[Z']**.

| Field | Rule |
|---|---|
| Unit name | text, e.g. Set, Game, Frame |
| N units to win | whole number >= 1 |
| Target X | >= 1 |
| Win by Y | **>= 1, required**; 1 means no lead needed; never pre-filled |
| Cap Z | optional, **Z >= X** |
| Deciding unit differs | checkbox, only when N >= 2; reveals X', Y', Z' with the same rules |

Validation logic (drives entry and the live preview):
- A finished unit with the loser on **l** is legal only if the winner scores exactly **min( max(X, l+Y), Z )** (drop the min when there is no cap). A unit stops the moment it is won.
- The **deciding unit** is derived, never marked by the scorer: it is the next unit when both sides have won N-1; it uses X', Y', Z'.
- Show a **live preview** under the sentences listing generated Valid / Invalid example scores so the admin can check the rule before saving.
- A B2 match can never end level.
- Out of V1: units not won by racing to a target (snooker frames, boxing rounds); tennis 10-point deciding tiebreak; recording points inside games.

### B5 Whole field (N participants, one final value each) - confirmed 2026-12-07, tie rules updated 2026-12-09
Every participant in the event gets **one final value**; the field is ranked by Block A's direction. Examples: track races, swimming races, time trials, road race, archery ranking round (typed total), judged events once A6 is confirmed.

**Block B has one optional field: Tie-break values (0 to 2).** Each has a **label** (1-30 chars) and a required **direction** (More is better / Fewer is better; no default). Examples (archery per World Archery Book 3 art. 12.5.1, read 2026-12-09): outdoor "Xs" then "10s", both More is better; indoor 18 m "10s" then "9s"; show jumping "Time", Fewer is better. Outdoor and indoor are separate templates because the values differ. Leave empty when the sport has none (track, swimming, golf). Above it show one read-only line: "Each participant gets one final [Block A label]. [Higher/Lower] ranks first."

Fixed behaviour (not fields):
- **One typed final value.** The scorer types the total however the sport builds it (golf rounds, diving dives, archery arrows). Recording the parts is out of V1 (gap: "sum of parts").
**Final decider, in this order, only for participants level on the main value:**
1. **Tie-break values** (if the template has any): their boxes appear **only on the tied rows**; every other row keeps one box. The tied rows are re-ranked by value 1, then value 2.
2. **Manual order** if still level **and the place matters**: a **medal place**, the **last qualifying place**, or a **seeding position** when the stage feeds a seeded bracket. The scorer sets the order and an optional "Decided by" note (max 40 characters, e.g. "Shoot-off", "Jump-off", "Swim-off"). Publish is blocked until set; the audit log records it. Shoot-off scores themselves are not recorded (V1 final score only). Archery: ties for entry to elimination or the top 8 are a shoot-off; archers still equal for a match-play chart position are decided by disc toss (Book 3 art. 12.5.2, 12.5.1) - both are this manual order, "Decided by" = "Shoot-off" / "Disc toss".
3. **Otherwise the tie stands**: standard competition ranking, tied participants share the place (1, 1, 3).
- **DNS / DNF / DQ** are always available on the scoring screen, never template config. Those participants are unranked and listed below the ranked ones. There is no fouls/statuses block (Block C) for B5.
- Runs in **Leaderboard** format only, never Elimination or Round Robin. Heats are Format config.

## 4. Legal pairings for the confirmed axes
| Axis A | B1 | B2 |
|---|---|---|
| A1 Points | common (football, basketball) | common (volleyball, tennis) |
| A2 Time | rare (corrected 2026-12-07: track and swimming races are whole-field, B5, not B1) | rare |
| A3 Distance | rare (single-throw contests) | not legal |
| A4 Mass | rare (single lift) | not legal |
| A5 Count | common (total hits) | rare |

Uncommon pairings still generate the form, with a one-line "Uncommon combination" note. Illegal pairings never appear: the legality matrix is enforced only in the Sports Library. Note: A2, A3, A4 and A5 appear mostly with B3/B4/B5/B6, which are not confirmed yet, so only their B1 (and rare B2) forms can be designed now. For A3 Distance this means almost nothing beyond Block A can be designed yet: its real uses (long jump, high jump, throws) are all B3/B4/B5/B6.

## 5. Scoring screen for B1 and B2 (consumer of the template)
- Enter the **final score** for both sides. B1 Timed = Yes shows a per-period grid. B2 shows **one row per unit** (Set 1, Set 2, ...) with two score boxes; illegal unit scores are rejected inline with the rule that failed; a row that is a legal finished unit auto-advances to the next; rows stop when a side has N units.
- **Winner** is derived: higher wins for A1/A4; **lower wins for A2**; A5 follows the chosen direction.
- **Level B1 score**: if the stage has "Draws allowed" = Yes it publishes as a draw. If No, a required **Winner** select appears plus an **optional free-text "Decided by" note** (max 40 characters, e.g. "Penalties"); no scores for the decider; no library. The audit log records "winner set manually on a level score". Cannot publish until a winner exists (or a draw is legal). Elimination never allows a draw.
- **Non-played results** (walkover, retired, disqualification) are **not template config**: one consistent handling on this screen for every template. Not designed here.

## 5a. Scoring screen for B5 (confirmed 2026-12-07)
- One row per participant in the heat/event: name, **one value box** at Block A's format and precision, and a status menu (DNS / DNF / DQ). A status clears and disables the value.
- **Rank updates live** as values are typed, marked "Preview". It becomes official only on **Publish**.
- Ranking: Block A direction (A2 lower first; A5 as chosen); equal values share a place (1, 1, 3); status rows unranked at the bottom.
- **Ties:** on a tie, tie-break value boxes appear on the tied rows only and re-rank them. If still level and the place matters (medal place, last qualifying place, seeding), Publish is blocked until the scorer sets the order (drag or select) and optionally a "Decided by" note. Audit log records "order set manually on a tie". All other ties share the place.
- Publish requires every participant to have a value or a status.

## 6. Round Robin stage config and standings (Format level, not template)
| Field | Rule |
|---|---|
| **Draws allowed** | Yes / No, required, starts empty. **Hidden when the template is B2** |
| **Standings points** Win / Draw / Loss | integers >= 0, required, start empty; Win > Draw >= Loss; **Draw shown only when Draws allowed = Yes** |

Standings table columns: Played, Won, Drawn, Lost, Score for, Score against, Difference, Points (B2 adds Units won, Units difference).
**Fixed order, not configurable:** Points -> head-to-head mini-table among tied teams -> **score difference -> score for** (B2: **units difference -> score difference -> score for**) -> fair play -> toss. Metric direction follows Block A (A2 lower-is-better and A5 "Fewer is better" invert it) *- direction rule agreed in principle, to be written into the build prompt*. Recompute on every publish or amendment. Teams still level after the cascade share a rank with a **"Level"** badge and a **"Record toss"** action.

## 7. NOT confirmed - do not design yet
| Item | Status |
|---|---|
| A6 Judged | proposed (label, decimal places, optional range), awaiting confirmation |
| A7 None / B7 Direct outcome | not reviewed (only change: "keep partial score on Retired" removed) |
| B3 Best of attempts (**superseded by section 9**), B4 Progressive bar, B6 Aggregate legs | not reviewed in detail. Settled only: these run in **Leaderboard** format, never Elimination or Round Robin. Open: countback order fixed vs configurable, first place / all places. (Live rank closed by B5: live preview, final on Publish.) |
| Fouls and statuses (Block C) | removed from B5 (2026-12-07); for B3/B4 still to review - proposed fixed Foul/Pass with no settings |
| Template versioning by effective date | proposed only |
| Heats, groups, advancement | Format config, spec exists, not part of this handoff |

## 8. Notes added 2026-12-09
- **Best/Sum on Best of attempts (B3) was proposed and NOT adopted**: "No sum for now" (PM). Sum-of-parts stays a logged gap (register JN-3). The archery ranking round is one typed total (B5).
- **Archery is Points (A1), not Count.** Recurve and barebow match play (set system: end winner 2 set points, tied end 1 each, individual first to 6, team first to 5; Book 3 art. 12.1.4) is **out of V1**. V1 workaround: Points x Single value, metric label "Set points", scorer types the final set score; a 5-5 shoot-off is a level score, so Winner + "Decided by: Shoot-off". Compound match play (cumulative scoring: individual 5 ends, team 4 ends; art. 12.1.4.3-4) = Points x Single value with periods named "End". Verified against World Archery Rulebook Book 3, version 2026-01-27 (register EXT-WAR, ARC-01..05). Not verified: the arrow count of a ranking round (ARC-06).
- **Sources read 2026-12-09 (all in `source_register_scoring_rules.md` and register Sources sheet):** World Athletics Competition and Technical Rules 2026 (Book C C2.1) - EXT-WA-TR; IPF Technical Rulebook 2026 v3 - EXT-IPF; World Archery Book 3, 2026-01-27 - EXT-WAR. **IWF TCRR 2026 not read** (official PDF returns HTTP 403 to automated download); weightlifting rules remain unsourced.
- **Rule facts that shape Best of attempts (B3), verified:** World Athletics horizontal events - 3 trials, top 8 get 3 more (8 or fewer: 6); best of all trials counts; ties = second-best, third-best and so on, and if still equal **the tie remains, including first place (no jump-off)** (TR 25.22); a qualifying round = up to 3 trials, stops once the standard is reached. IPF - 3 attempts per lift, best valid counts, same total = lighter lifter, same bodyweight = lifter who made the total first.
- PM decisions 2026-12-07 and 2026-12-09 (Internal).

## 9. B3 Best of attempts - LOCKED 2026-12-11
> **LOCKED by PM 2026-12-11.** Changes need an explicit PM decision; log them in the register Change Log.
Supersedes the B3 row of section 7 and FMT-1's "B3 Leaderboard only". Build prompt: `prompt_tms_template_b3_best_of_attempts_base44.md` (Phase T5).
- **Template (3 steps, no tiebreak step, no Block C):** Block A as confirmed; Block B = Attempts per athlete (int >= 1, empty) + optional Extra attempts for leaders: "After A attempts, the top M continue to N in total" (M >= 2, N > A). Best valid attempt counts; Foul / Pass / No mark / DNS / DQ fixed on the scoring screen.
- **Every attempt is recorded** (exception to "final score only"; countback needs it).
- **Format holds tie rules** (PM 2026-12-09): stage setting "Break ties by next-best attempt" Yes/No; Leaderboard "Tied qualifying cut" Advance all tied / Resolve manually. Fair play and toss removed from the Round Robin chain.
- **Formats:** B3 legal in Leaderboard, Elimination and Round Robin. Head-to-head: best valid attempt wins, then countback if Yes; still level = Winner + "Decided by" (Elimination) or draw if allowed (RR). Extra attempts ignored head-to-head. RR score for = sum of best marks; difference = own best minus opponent's.
- **Leaderboard ties:** best, then countback; still level = shared place (incl. first, World Athletics TR 25.22). Options on a shared place: Tie stands / Set order + note / Create play-off.
- **Play-off:** an option on the tie, never pre-configured; a tie-break match attached to the stage where the tie happened (not a new stage); 2 athletes = one match, 3+ = Elimination with byes; template defaults to the stage's, any Active same-Nature template allowed; orders only the tied athletes; stage cannot Finalize until it is done.
- **Template per stage (all Natures):** event has a default template; each stage may pick another Active template of the same Nature; locked after the first published result.
- **Revised 2026-12-11 (Winston review, PM agreed):** extra attempts apply only in the **final round** of a Leaderboard; ignored in qualifying rounds, Elimination and Round Robin. Field wording: "After A attempts, the best M get X more attempts" (data `extra_attempts_more_x`). Ranking at attempt A uses the stage countback setting; ties at place M all continue. A fixed M already covers small fields (World Athletics: 8 or fewer athletes all get 6 trials, ATH-06). **No carry-over of marks between rounds or stages** (closes FF-O10). **Tied qualifying cut** is the single rule for cut ties (supersedes FF-6/FF-13 "always advance all tied" and the B5 "publish blocked" rule at the last qualifying place). Qualification + final stay rounds inside one Leaderboard stage for V1 (FF-O4 unchanged); B3 Leaderboard runs single-group until B3 heats are built.
- **Out of V1:** qualifying standard, wind readings, attempt-order changes, powerlifting bodyweight tie rule (use countback No + Set order "Decided by: Bodyweight"), sum of attempts.
- **Scale note:** built for national/international, grassroots leave extra attempts off.
