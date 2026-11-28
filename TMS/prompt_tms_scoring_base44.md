---
name: prompt-tms-scoring-base44
description: Copy-paste Base44 prompts for adding Scoring & Results to the existing front-end-only TMS admin prototype — result entry drawer, three scoring templates, derived Match Outcome, publish-triggered bracket advancement and standings recompute, amend with cascade blast radius.
metadata:
  type: project
---

# Base44 prompts — TMS Scoring & Results (Part 3)

**This is Part 3.** It extends the prototype built by [[prompt-tms-round-robin-base44]] (Part 1
Round Robin, Part 2 Elimination) and the scheduling phase built after it. It does not stand alone
and it must never rebuild what is already there.

Paste **Phase S1** first and get it working. Then S2, then S3. S4 is optional polish. Do not paste
more than one phase at a time — Base44 degrades badly on long single-shot prompts.

Spec: [[module-tms-scoring]]. Related: [[module-tms-elimination-edge-cases]],
[[module-tms-round-robin-edge-cases]], [[module-tms-format-round-robin]],
[[module-tms-stage-architecture]].

**Phase S3 deliberately replaces the result-type enum introduced in Part 2 Phase E4.** E4 shipped
`Played | Walkover | Forfeit | No-show | Admin Decision`, which mixes outcomes with reasons. If E4
was built, S1 supersedes it; if it was not, nothing is lost.

---

## PHASE S1 — Result entry drawer, templates, derived outcome

```
This EXTENDS an existing React prototype. Before writing anything, read the current code and
find: the match objects produced by the draw/bracket step, the Round Robin fixture list, the
Elimination bracket renderer, and the scheduling step that assigns court and time.

DO NOT rebuild the competition wizard, the allocation board, the bracket, the Berger schedule,
or the scheduling screen. DO NOT rename existing state or props. Extend the existing match
objects in place and reuse whatever field names already exist for court, time, round, group,
and participants. Still front-end only: no backend, no database, no auth, all state in React,
nothing persists on refresh.

=== EXTEND THE MATCH OBJECT ===

Add these fields to every match, defaulted for existing matches:

  matchStatus:   'Scheduled' | 'Live' | 'Completed' | 'Postponed' | 'Cancelled' | 'Abandoned'
  resultStatus:  'NotEntered' | 'Draft' | 'Published' | 'Amended'
  resultType:    null | 'Played' | 'Walkover' | 'Retired' | 'Disqualified' | 'NoResult'
                      | 'AdminDecision'
  reasonCode:    null | string
  scorePayload:  null | template-shaped (below)
  declaredWinnerId: null | participantId     // used by non-Played types only
  outcome:       null | Match Outcome (below)
  version:       integer, starts at 0, increments on every save
  history:       array of { at, action, note, snapshot }

These are TWO INDEPENDENT STATE MACHINES. matchStatus is where the match is in the real world.
resultStatus is how authoritative the recorded result is. A match can be 'Completed' with
resultStatus 'NotEntered'. Never collapse them into one field.

=== SCORING TEMPLATES ===

Hardcode three templates:

  single_value  { shape:'single', drawPermitted: <per sport> }
      One number per participant. Higher number wins.

  set_based     { shape:'sets', bestOf, pointsToWin, winBy, cap, drawPermitted:false }
      Rows of two numbers. Most sets won wins the match.

  winner_only   { shape:'winner', drawPermitted:false }
      No numeric score at all. Admin selects the winner directly.

Map the sports already in Step 1 of the wizard:

  Football    -> single_value  { drawPermitted: true }
  Basketball  -> single_value  { drawPermitted: false }
  Badminton   -> set_based     { bestOf:3, pointsToWin:21, winBy:2, cap:30 }
  Volleyball  -> set_based     { bestOf:5, pointsToWin:25, winBy:2, cap:null }
  Cricket     -> NOT MAPPED — deliberately absent

Any sport with no mapping falls back to winner_only. Do not block result entry for an unmapped
sport and do not show an error — the fallback is the designed behaviour, so Cricket must score
and advance normally using winner selection alone.

=== THE MATCH OUTCOME (the important part) ===

Write ONE pure function:

  deriveOutcome(match, template) -> outcome | null

It is the ONLY place in the codebase where a winner is determined. It returns:

  {
    winnerId:        participantId | null,
    isDraw:          boolean,
    countsAsPlayed:  boolean,
    resultType:      string,
    sides: {
      [participantId]: {
        outcome:      'Win' | 'Loss' | 'Draw' | 'NoResult',
        unitsWon:     integer,       // sets won; 0 for single_value and winner_only
        scoreFor:     number,
        scoreAgainst: number,
        margin:       scoreFor - scoreAgainst
      }
    }
  }

Derivation by template:
  single_value -> higher value wins; equal values => isDraw (only if drawPermitted).
                  scoreFor/scoreAgainst = the two values. unitsWon = 0.
  set_based    -> unitsWon = sets won by each side; more sets wins.
                  scoreFor/scoreAgainst = TOTAL points across all sets.
  winner_only  -> winner = declaredWinnerId. All numbers 0.

Non-Played result types:
  Walkover, Retired, Disqualified, AdminDecision -> winner = declaredWinnerId,
      countsAsPlayed = true. Retired keeps whatever partial score was entered;
      Walkover / AdminDecision carry no score; Disqualified voids the loser's score to 0.
  NoResult -> winnerId null, isDraw false, countsAsPlayed FALSE, both sides 'NoResult'.

HARD ARCHITECTURAL RULE, state it in a code comment: nothing outside deriveOutcome may read
scorePayload. The bracket, the standings table, and every future consumer read `outcome` only.
The standings code must never know what a "set" is.

=== RESULT ENTRY DRAWER ===

Every match card gets an "Enter Result" action opening a RIGHT-SIDE DRAWER (not a modal, not a
new page) so the bracket / fixture list stays visible behind it. One drawer component serves
every format.

Drawer contents, top to bottom:

  1. HEADER: round or group name, match number, court and time from the scheduling step,
     and a result-status pill: Not Entered / Draft — Live / Published / Amended.

  2. PARTICIPANTS: two chips with seed numbers. Once a winner is derived, highlight it.

  3. RESULT TYPE: a segmented control with all six values, ABOVE the score area because it
     governs what renders below.
       - Nothing is preselected on a match that has never been touched.
       - Typing any score value auto-selects 'Played'.
       - Selecting Walkover / Retired / Disqualified / AdminDecision collapses the score area
         (except Retired, which keeps it) and reveals a required winner picker plus an optional
         free-text Reason field.
       - Selecting NoResult hides the winner picker entirely.

  4. SCORE AREA, driven by the template:
       single_value -> two labelled number inputs side by side.
       set_based    -> a grid, one row per set, two number inputs per row, an "Add set" button
                       capped at bestOf. Validate each set against pointsToWin / winBy / cap and
                       show the violation inline under that row. Stop accepting sets once one
                       side has won a majority of bestOf.
       winner_only  -> two large selectable cards, one per participant.

  5. OUTCOME STRIP: render the live result of deriveOutcome as plain text, updating on every
     keystroke. Example: "Winner: Kestrel FC · Sets 2–1 · Points 60–55". If no winner can yet be
     derived, say why: "Enter a score to determine the winner."

  6. ACTIONS: [Save draft] and [Publish result]. Publish is wired in Phase S2 — for now it is
     visible and disabled with the note "Publishing lands in the next phase."

=== DRAFT = LIVE SCORE ===

Saving a draft on a 'Scheduled' match sets matchStatus 'Live' and resultStatus 'Draft'. There is
NO separate live-scoring system — the draft score IS the live score, saved as many times as the
scorer likes. The match card then shows the provisional score in amber with the label
"LIVE — not final". Never show a draft score in the same style as a published one.

=== CARD STATES ===

Match cards must visibly distinguish: Not Entered, Live (amber provisional score), Published
(final score), Blocked, and Bye.

  BLOCKED: if either participant is still TBD, disable "Enter Result" and render the reason
  beside the button, e.g. "Waiting on Quarter Final 2 result." Never silently disable a button.

  BYE: a bye is not a match. No "Enter Result" action at all, no drawer, no outcome. If bye
  rounds already render in the Round Robin schedule from Part 1, leave them exactly as they are.

=== VERIFY ===
  1. A Badminton match accepts 21-19, 18-21, 21-15 and the outcome strip reads Sets 2–1,
     Points 60–55, winner correct.
  2. A fourth set cannot be added to a best-of-3 once one side has two sets.
  3. A Cricket match falls back to winner_only, scores by winner selection, and shows no error.
  4. A Football 2-2 is accepted as a draw; the same 2-2 in Basketball is rejected.
  5. Selecting Walkover hides the score inputs and requires a winner before the drawer can save.
  6. Saving a draft flips the card to amber LIVE and the match to 'Live' status.
  7. A match whose opponent is still TBD shows a disabled action with the reason visible.
  8. Searching the codebase for scorePayload returns hits only inside deriveOutcome and the
     drawer's score inputs — nowhere else.
```

---

## PHASE S2 — Publish, advancement, standings recompute

```
Wire up publication. This is the phase that makes the tournament actually progress.

=== PUBLISH GUARDS ===

The Publish button is enabled only when all of these pass. When blocked, render every failing
reason next to the button — never a silently disabled control.

  G1. Score is valid for the template (shape, set count, win condition).
  G2. A winner exists, UNLESS the stage permits draws AND the template permits draws.
  G3. ELIMINATION ONLY: no draw and no NoResult. A tied score is rejected with
      "This match cannot end in a tie. Enter a tiebreak or overtime result."
      NoResult is rejected with "An elimination match must produce a winner."
  G4. Neither participant is TBD.
  G5. matchStatus is not Postponed / Cancelled / Abandoned.
  G6. Version check: if the match version changed since the drawer opened, block with
      "This match was updated elsewhere. Review the latest result before saving."

=== CONSEQUENCE PREVIEW ===

Above the actions, before anything is committed, render a "Publishing will…" panel listing the
real effects, computed by the SAME functions that publication uses — never a hardcoded string.

  Elimination: "Advance Kestrel FC to Quarter Final 2" and "Eliminate Harbour United"
               (Double Elimination: "Harbour United drops to Losers Round 2")
  Round Robin: "Group A standings update — Kestrel FC moves 3rd → 1st"

=== ON PUBLISH ===

Set resultStatus 'Published', matchStatus 'Completed', write the outcome, increment version,
append to history. Then, and only then, run progression. Nothing progresses on a draft and
nothing progresses merely because a match is 'Completed'.

  SINGLE ELIMINATION: outcome.winnerId populates the next-round slot. The loser is eliminated.
      If a Bronze Medal Match is configured and BOTH semi finals now hold published results,
      auto-generate it from the two losers. Never generate it from one.

  DOUBLE ELIMINATION: winner advances in the current bracket; loser drops into the fixed LB slot
      already mapped at generation time. Do not recompute LB mapping. If this is Grand Final
      Game 1 and the LB champion won, auto-generate the bracket-reset Game 2 exactly as Part 2
      Phase E3 specifies.

  ROUND ROBIN: recompute standings (below). No advancement until the stage finalizes.

=== STANDINGS: FULL RECOMPUTE, NEVER INCREMENTAL ===

Write computeStandings(groupId) that rebuilds the table FROM SCRATCH by reading every published
outcome in that group. Never adjust a stored total in place. Call it after every publish and
every amend. Add a code comment saying why: incremental updates make result edits nearly
impossible to reverse correctly, and full recompute is idempotent.

It reads ONLY: outcome, unitsWon, scoreFor, scoreAgainst, margin, countsAsPlayed.

  Points: Win / Draw / Loss values from the existing Round Robin config step.
  Bye points: reuse the existing "Bye Points: None | Winner Credit" setting from Part 1.
  Games played: countsAsPlayed only. Byes NEVER increment games played, regardless of the bye
      points setting — a bye is a points allocation, not a played match.
  Tiebreakers: apply the cascade already configured in the Round Robin rules step. Show which
      tiebreaker separated any two tied rows, as a tooltip or a small note under the table.

=== STAGE COMPLETION ===

When every non-bye match in a stage holds a published result, show a banner: "All results
published. Stage can now be finalized." Wire the existing stage lifecycle if it exists; if it
does not, the banner alone is enough for this prototype.

=== VERIFY ===
  1. Publishing a Round of 16 result puts the winner into the correct Round of 8 slot, and the
     bracket shape is otherwise unchanged.
  2. Saving a draft on that same match beforehand did NOT move anyone.
  3. Publishing both semi finals auto-generates the Bronze Match; publishing only one does not.
  4. Publishing the Grand Final with the LB champion winning generates bracket-reset Game 2.
  5. A Round Robin publish updates standings, and the consequence preview shown beforehand
     matched the movement that actually happened.
  6. A bye-heavy group shows correct games-played counts with Bye Points set to Winner Credit.
  7. Attempting to publish a 2-2 in a Basketball knockout is blocked with the tie message.
```

---

## PHASE S3 — Amend, cascade blast radius, audit trail

```
Add amendment of published results. This REPLACES the result-type enum from Part 2 Phase E4 —
'Forfeit' and 'No-show' are gone. No-show is now a Reason, not a result type.

=== AMEND FLOW ===

Opening a published match shows the drawer read-only with a banner "This result is published"
and a single [Amend result] button. Amending requires a mandatory reason before fields unlock.
On confirm, resultStatus becomes 'Amended' — never back to 'Draft'.

=== BLAST RADIUS, SHOWN BEFORE CONFIRMING ===

If the amendment changes the winner, compute every match already generated downstream of this
result and list them by name before applying:

  "Changing this result will invalidate: Quarter Final 2, Semi Final 1,
   Losers Round 3 Match 1. Regenerate affected matches?"

For Double Elimination the list MUST include the Losers Bracket slots the original result fed.
On confirm, clear those matches back to TBD and remove their results. Never silently repair the
bracket, and never leave a stale participant sitting in a downstream slot.

If any downstream match already holds a PUBLISHED result, say so explicitly and require a second
confirmation: "Semi Final 1 already has a published result. It will be cleared."

For Round Robin an amendment triggers computeStandings again. If a Stage 2 has already been
generated from those standings, prompt: "Stage 1 results have changed. Regenerate Stage 2?"

=== AUDIT TRAIL ===

Every save, publish and amend appends to match.history with timestamp, action, reason, and a
snapshot of the outcome. Render it as a collapsible "History" section at the bottom of the
drawer showing before/after for amendments. This is a prototype, so a plain list is fine — but
an amendment with no visible before/after is not.

=== VERIFY ===
  1. Amending a Quarter Final to reverse the winner lists the Semi Final before applying.
  2. Confirming clears the Semi Final to TBD rather than swapping the name in place.
  3. A Double Elimination amendment lists both the WB and the LB matches it fed.
  4. An amendment with a published downstream result requires the second confirmation.
  5. A Round Robin amendment recomputes standings and, if Stage 2 exists, prompts to regenerate.
  6. The history section shows the previous and new outcome for every amendment.
  7. 'Forfeit' and 'No-show' appear nowhere in the UI.
```

---

## PHASE S4 — Burst entry (optional)

```
Optional polish for entering many results in one sitting.

Add a "Results" view listing every match in the competition with: round or group, participants,
court, time, result status, and score. Filter chips for status (Not Entered / Live / Published)
and for round or group. Default sort: scheduled time ascending, unscored first.

Add [Publish & next] to the drawer: publishes, closes, and immediately opens the next match with
status Not Entered in the same round or group, without returning to the list. If none remain,
close and show "All results in this round are published."

Show a progress readout at the top: "12 of 16 results published in Round of 16."

=== VERIFY ===
  1. Publish & next walks an entire round without ever returning to the list.
  2. Filters and the progress count agree with each other.
  3. The last match in a round closes the drawer with the completion message.
```

---

## Notes on choices made in Part 3

- **`deriveOutcome` is a single pure function by design, not by tidiness.** It is the enforcement
  point for the Match Outcome contract in [[module-tms-scoring]] §1. The moment winner logic is
  inlined into the bracket renderer, adding a sport means editing the bracket. The verify step
  that greps for `scorePayload` exists to catch exactly that regression.
- **Cricket is deliberately left unmapped.** The `winner_only` fallback is the mechanism that
  guarantees no sport can block progression, and a fallback nobody exercises is a fallback that
  does not work. Mapping every sport would have hidden the most important behaviour in the phase.
- **Draft is the live score.** Modelling live scoring as a second data structure would have
  doubled the state and forced a reconciliation step at publish. One payload, one publish action,
  and "live" becomes a status rather than a subsystem.
- **Result type sits above the score.** It governs what renders below it, so placing it last —
  the usual convention — makes the admin fill in a score before discovering it was irrelevant.
- **Nothing preselected, but typing selects `Played`.** Phase E4 forbade a default result type
  and was right: a preselected `Played` gets published unread on a match that was a no-show. But
  a mandatory click before every ordinary result taxes the 95% case. Entering a score is itself
  the conscious choice, so it can carry the selection.
- **Full standings recompute over incremental updates.** At tournament scale the cost is
  irrelevant, and it converts result amendment from a hard unwind problem into a re-run. This is
  the difference between an amend feature that works and one that quietly corrupts a points
  table.
- **The consequence preview reuses the publish functions.** Rendering a hand-written description
  of what publishing will do guarantees drift between the promise and the behaviour; deriving it
  from the same code makes the preview a test of the progression logic on every single match.
- **Blast radius is listed, never auto-repaired.** Consistent with Phase E4 and with
  [[module-tms-elimination-edge-cases]]: a bracket that silently heals itself after a result edit
  is indistinguishable, to the admin, from one that lost their data.
