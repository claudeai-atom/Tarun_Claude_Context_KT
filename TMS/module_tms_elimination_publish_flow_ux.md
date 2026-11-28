# TMS Elimination: Publish Flow & Matches UX

Date: 2026-09-25. Status: UX suggestions agreed in discussion, not yet in PRD or Figma. Reference when this goes into a sprint PRD.

## Admin flow today

1. Select Elimination format.
2. Define rules via Settings button.
3. Positions created from the rules.
4. Admin places teams by hand, or the group allocation method places them.
5. Admin reviews and publishes the draw.
6. Admin goes to Matches, schedules and scores round by round.

## Problems

- **P1. No round-completion signal.** When the last match of a round is scored, nothing tells the admin the next round can now be scheduled or scored.
- **P2. Next-round access is hidden.** Admin must find the round switcher manually. The switcher lets them open a round with no matches (round is created only after the previous one ends).
- **P3. Published bracket screen is stagnant.** After publish, the only action is Settings (prefilled, locked) plus a view of winners moving forward. No interaction, no guidance. Scheduling and scoring live elsewhere (Matches), so bracket and Matches don't work together.
- **P4. No public visibility control.** No way to show or hide the published draw, matches and scores on the website. Publish currently conflates "draw is final" with "draw is public".

Root causes: bracket treated as an artifact and not a live control surface; round progress not modelled as visible state; publish overloaded.

## Decisions from the user

- Public visibility is a **separate toggle**, clearly visible and self-explanatory.
- Admin cannot hide anything yet. Hiding parts (bracket / schedule / scores separately) is a good later add.
- A round completes when the admin scores its final match.
- Bye match scoring screen must show who progresses and what they get (points or winner tag).

## Bracket suggestions

1. **Live control screen.** Every match card shows state and is clickable.

| State | Visual | Click action |
|---|---|---|
| Not scheduled | Grey outline, "Schedule" | Opens scheduling |
| Scheduled, upcoming | Blue, date and time | Reschedule / score |
| Scheduled, time passed, no score | Amber, "Overdue" + how late | Opens scoring |
| In progress | Pulsing dot (Live) | Opens scoring |
| Scored | Green, winner bold, score | Score view, Amend |
| Bye | Dashed outline, "Bye", advancing player | Bye view |
| Waiting on previous round | Faded, "Awaiting R1" | Not clickable, tooltip why |

   The "scheduled but time passed, not scored" conflict has its own state on purpose.
2. **Round progress strip + Next-action banner.** Strip above the bracket: R1 5/8, R2, Semis, Final, current round highlighted. Banner shows one sentence and one button for the highest-priority task (overdue first): "3 of 8 unscheduled. Schedule matches" / "1 match overdue. Score it" / "Round 1 complete. Schedule Round 2".
3. **Round switcher fix.** Not-ready rounds show locked with reason ("Available when all Round 1 matches are scored (5 of 8 done)"). Defaults to the current round.
4. **Round completion moment.** On last score: "Round 1 complete. 4 players advance to Quarterfinals." One button, Schedule Round 2. Next round's matches auto-created from results. Open risk: amending a score in a finished round after the next round is scheduled or scored is a cascade, belongs to the amend flow.
5. **Bye matches.** No score entry. Single statement: "Player A advances to Round 2 by bye", "Bye" and "Winner" tags, shows what they receive. Open: do byes award points? Elimination usually has advancement only.
6. **Public visibility toggle.** "Public on website" switch in the page header, always visible, with state text ("Public: On/Off"). Turning on shows a preview and a confirm. Publishing the draw does not turn it on. Design header so separate bracket / schedule / scores toggles can be added later. Open: per tournament or per stage.
7. **Settings after publish.** Read-only, "Locked after publish" with a reason, moved out of the primary position.

## Matches list suggestions

Today: flat list with columns Round, Team 01, Team 02, Start date, End Date, Venue, Configure (Schedule, Score). Problems: columns describe data and not work; no status; Configure is a dead-end column; doesn't scale (64-draw = 63 rows); a table can't show scheduling clashes.

Principle: the three views answer different questions.

| View | Question |
|---|---|
| Bracket | Where is the tournament and who goes where? |
| List (work queue) | What do I need to do now? |
| Schedule (timeline) | When and where is everything, does it clash? |

One switcher at top of Matches: List, Schedule, Bracket. Same match states and colours everywhere.

1. **List as work queue.** Status column first (same states). Group by round with collapsible headers ("Round 1 · 5/8 scored"), current round expanded, finished collapsed. Filter chips: All, Needs scheduling, Overdue, Today, Scored. Default sort: needs action first, then time. One primary action per row by state (Not scheduled: Schedule; Scheduled/Overdue: Score with Reschedule in menu; Scored: View with Amend in menu; Bye: View; Awaiting: none, greyed with reason). Team cells show seed and result, winner bold, bye reads "Bye". Merge Start and End into one "When" cell; overdue amber with "2h overdue".
2. **Schedule view.** Timeline/calendar, venues or courts as rows, time as columns, matches as state-coloured blocks, unscheduled tray with drag-and-drop. Conflicts shown: same court double-booked, team in two matches at once, match starting before its feeder ends. Largest piece of work, likely later phase.
3. **Row detail drawer.** Click row opens a side drawer with summary, schedule fields, score entry or result. Move between matches without returning to the list.
4. **Next-action banner** carries into every view.

## Suggested phasing

1. **Must:** match states + Next-action banner (fixes P1, P2, P3). List as work queue (status, grouping, filters, one primary action, merged When).
2. **Should:** round switcher locks, completion moment, bye screen, drawer.
3. **Should, separate work:** public visibility toggle.
4. **Could:** read-only Settings treatment.
5. **Later:** Schedule timeline with conflict detection and drag-and-drop.

## Open questions

- Do byes award any points?
- Public toggle scope: per tournament or per stage?
- Do matches have a court/field as well as a venue (timeline needs a resource axis)?
- Is bulk "Schedule round" (same venue, slot spacing) common? Would outrank drag-and-drop.
- Who uses the list: only tournament admins, or also scorers/officials ("my matches" filter)?
- Typical and maximum draw size (decides whether grouping and filters are enough or search is needed).
- Amending a finished-round score after the next round has progressed (cascade, belongs to amend flow).

## Related

- module_tms_format_elimination.md
- module_tms_elimination_edge_cases.md
- module_tms_stage_lifecycle_scoring_wiring (memory): Match Status derives from Result Status; stage rollup Draft, Active, Completed, Results Published, Finalized
- module_tms_score_entry_and_advancement (memory): slot-fill advancement for fixed brackets
- module_tms_figma_scoring_review.md (memory): scoring screens gaps in Figma
