---
name: prompt-tms-template-b3-best-of-attempts-base44
description: Base44 prompt Phase T5 (2026-12-11) - B3 Best of attempts end to end - template stepper (attempts + extra attempts for leaders), template per stage, stage settings (countback, tied cut), B3 in Leaderboard / Elimination / Round Robin, attempt-by-attempt scoring, and the play-off option on a leaderboard tie.
metadata:
  type: project
---

# Base44 prompt - Phase T5: B3 Best of attempts

Written 2026-12-11. **B3 LOCKED by PM 2026-12-11.** PM confirmed all items 2026-12-11 (session 2026-12-09..11): B3 fields; Format holds tie-break rules; record every attempt; extra attempts in V1; B3 legal in Leaderboard, Elimination, Round Robin; play-off is an option on a tie and attaches to the stage where the tie happened; template chosen per stage (option A). Builds on [[prompt-tms-template-creation-stepper-base44-v4]]. Rule: [[feedback-lovable-prompt-credit-optimization]].

## Paste below this line

Implement **B3 Best of attempts** end to end. Applies only where the event's Nature has Axis B = B3, except Part B (template per stage), which applies to every Nature.

DO NOT TOUCH: B1, B2, B4, B5, B6, B7 forms and scoring; Axis A blocks (reuse the existing Block A for Distance, Mass, Time, Points, Count as built); Library list, Rule source block, autosave, unsaved-changes guard, stepper component; Round Robin standings chain. Never add an Axis A/B picker - Nature stays read-only.

### Part A - Create Template stepper (B3)
1. B3 uses 3 steps: 1 Nature, 2 Configure, 3 Review. Remove the Match Tiebreak step and the Block C "fouls and statuses" section for B3.
2. Step 2, Block B "Attempts" below Block A:
   - **Attempts per athlete** - number, required, starts empty, integer >= 1.
   - **Extra attempts for leaders** - toggle, Off by default. Helper: "Used only in the final round of a Leaderboard. Ignored in qualifying rounds, Elimination and Round Robin. This is not qualification: every athlete keeps a final place and marks carry over."
   - When On, one sentence with two inline inputs: "After **{A}** attempts, the best **[ M ]** get **[ X ]** more attempts." {A} is read-only and mirrors Attempts per athlete ("-" while empty). M, X required, start empty. Turning Off clears M and X. Never use the words "qualify" or "N" here.
   - Inline validation (icon + text, focus first error, Next disabled): A >= 1; M >= 2; X >= 1.
   - Info box: "The best valid attempt counts. Foul, Pass, No mark, DNS and DQ are always on the scoring screen. Tie-breaks and qualifying cuts are set on the stage."
3. Step 3 Review: summary card - "**{name}** · {Axis A label} x Best of attempts · Source: {rule source}. Each athlete gets {A} attempts. [After attempt {A}, the best {M} get {X} more attempts (final round only).] The best valid attempt counts; {higher/lower} {metric label} ranks first." (Time = lower; Count = chosen direction; others = higher.)
   - Dry run: 4 editable sample rows, one cell per attempt (value, "F" = Foul, "P" = Pass). Live: best valid attempt, rank, "No mark" (unranked, last), equal bests share a place (1, 1, 3). If extra attempts On, after attempt A grey out later cells for athletes outside the top M (all tied at place M continue). Activate needs rule source + dry run run once; Save Draft needs nothing.
4. Template data: `attempts_per_athlete`, `extra_attempts_enabled`, `extra_attempts_top_m`, `extra_attempts_more_x`. Drop old B3 tiebreak / Block C values silently.

### Part B - Template per stage (all Natures)
- The event keeps a **Default template**. Each stage gets a **Template** picker, pre-filled with the event default, listing only Active templates of the same Nature. Changing it shows "Uses a different template from the event default".
- Locked once the stage has any published result.
- Data: `stage.template_id` (falls back to event default).

### Part C - Format: B3 allowed formats and stage settings
- B3 may use **Leaderboard, Elimination and Round Robin** (previously Leaderboard only).
- Add to the stage config when the template is B3:
  - **Break ties by next-best attempt** - Yes / No, required, starts empty (all three formats).
  - **Tied qualifying cut** - Advance all tied / Resolve manually, required, starts empty (Leaderboard stages that advance athletes).
- Existing Round Robin fields (Draws allowed, Win/Draw/Loss points) stay as built.
- **Tied qualifying cut is the only rule for ties at an advancement cut** (replaces the old "all tied always advance" behaviour, also for B5).
- **Rounds:** a B3 qualification and its final are rounds inside one Leaderboard stage (a Leaderboard is not offered as Stage 2 in V1). B3 Leaderboard rounds run as one group (no heats for B3 yet). Marks never carry between rounds or stages: each round starts from zero.

### Part D - Scoring screens (B3)
**Leaderboard:** one row per athlete, one cell per attempt (value / Foul / Pass), status menu DNS / DQ. Best valid attempt and rank update live, marked "Preview", official on Publish. No valid attempt = "No mark", unranked. Extra attempts apply only in the final round: after every athlete has A attempts, rank them using the stage's countback setting; open X more cells only for the best M (athletes still tied at place M all continue); others' places are fixed. In a qualifying round show A cells only. Store every attempt.
- Ties: compare best; if countback = Yes compare 2nd best, 3rd best... Still level = shared place. On a shared place the row shows **Resolve tie** with three choices: **Tie stands** (default, nothing to do), **Set order** (drag + optional "Decided by" note, 40 chars), **Create play-off**.
- If the tie is at the stage's qualifying cut, follow "Tied qualifying cut": Advance all tied = all advance; Resolve manually = Publish blocked until Set order or play-off done.

**Elimination / Round Robin (head-to-head):** match card with two athletes, A attempt cells each (extra attempts ignored). Best valid attempt wins; if level and countback = Yes, compare next-best. Still level: Elimination = required Winner + optional "Decided by" note; Round Robin = draw if Draws allowed = Yes, else required Winner + note. Neither athlete with a valid attempt = treat as level. Round Robin standings: score for = sum of the athlete's best marks per match; difference = own best minus opponent's best (direction from Block A).

### Part E - Play-off
- **Create play-off** opens a panel: tied athletes (read-only), Template (default = stage template; any Active template of the same Nature, e.g. a 1-attempt jump-off), format auto-set: 2 athletes = one match; 3+ = Elimination with byes.
- The play-off is a **tie-break match attached to the stage where the tie happened** - not a new stage in the stage list. Show it under the tied rows as "Play-off: {athletes} · {status}".
- Its result only orders the tied athletes among themselves; leaderboard marks and other places do not change. The leaderboard shows the play-off order with "Decided by: Play-off".
- The stage cannot be Finalized while a play-off is unfinished.
- Data: `tie_playoff {stage_id, tied_athlete_ids, template_id, matches, result_order}`.
