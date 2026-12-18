---
name: tms-phase3-design-review
description: Merged review of the TMS Phase 3 Figma designs (2026-12-15). UI/UX findings are in tms_phase3_design_review_ux.md. This file holds the data flow, mapping and logic findings from Winston plus the open questions.
metadata:
  type: project
---

# TMS Phase 3 design review - data flow, mapping, logic (2026-12-15)

UI/UX findings (UX-01 to UX-37): `tms_phase3_design_review_ux.md`.
Reviewed by Winston from a text export of every in-scope frame, checked against the TMS specs. Node IDs are in brackets. Items Winston could not check are at the end.
Winston's verdict: not ready to hand to development as a data contract. Shared components are drawn once and copied across formats, so a developer who builds them as drawn will put the wrong data model into all three formats.

## Blockers

| ID | Where | Problem | Lean fix |
|---|---|---|---|
| A5 / B1 | Configure [7813:186823], every Overview frame | Swimming events show Scoring Nature "Points * Nested Units", Unit "Count", Direction "Higher is better". Swimming is Time x Whole field, lower wins. Axis codes shown outside tooltips. The Nature is owned by the Sports Library, not the Template Library. Assigned template name is missing. | Two lines: Nature (read-only, from Sports Library) and Template: name, direction, precision |
| B2 | Overview [7688:61364] | A Swimming event is drawn as Elimination with two-sided cards and "WB-Round 16" (Double Elimination labels). Whole-field events run only in Leaderboard. | Use a Leaderboard sample for swimming |
| B3 | Overview [7688:61364], [7700:60482] | "Stage 3" shown; "add a new draw any time". Spec: max 2 stages, Stage 2 knockout only, locked until Stage 1 is Finalized. | Remove Stage 3; "Add Stage 2" locked with its reason |
| C4 | Review step [7613:53477] | Fields say first to 21; "How it works" says 20; "2 games game will be played". | Generate text from stored values; relabel N as "Games to win the match" with "Best of 3" beside it |
| D1 | Elimination draws [5781:77287], [7743:111562], [7743:113261], [7744:114648] | Advancement is manual per round (publish teams, drag) and later rounds already show seeded teams. Spec: one draw publish, winners fill the next slot when a result is published. | One publish; later rounds show "Winner of ..."; no per-round publish |
| E4 | RR next stage [5946:107053], [7891:226392] | Stage 2 after Round Robin is a Leaderboard with a football template text. Leaderboard as Stage 2 is an open spec item. | Offer only Single Elimination as Stage 2 |
| F1 | Leaderboard scoring [6300:46630], [7864:78243] | A 100m shows B3 attempt columns ("Time-min", A1-A5). A 100m is B5: one value plus DNS/DNF/DQ. | Separate B5 and B3 samples |
| F2 | Leaderboard Edit Result [6524:58013], [6327:55219] | Uses the two-sided drawer (Walkover, Set best of 5, club names). | Per-participant table with Amend and reason |
| G3 | Result edit [7819:263526], [7827:272924] | Editing allowed "till the last day of the tournament", no reason field, "Unpublish" state. Spec: Amend needs elevated permission and a reason; lock is by stage; no Unpublish state. | Replace Edit with Amend, impact preview, stage-based lock |

## Majors (grouped)

**Create and list**
- A1: Event Discipline picker is a flat list with gender in the name, not the Sports Library cascade. Counts disagree (4 selected vs 18 total).
- A2: Quick actions differ by status set (Delete on Completed and Ongoing; Edit on Cancelled). Status itself is undecided.
- A3: Cancel Tournament has no spec.
- A4: Four different column sets for the same table; Sport Discipline (dropped in August) still appears.
- A6: One template bulk-assigned across 18 EDs of mixed Natures. One template has one Nature.
- A7: Template can be changed on ongoing events; spec says freeze at first scored match.
- A8: Location set on the Configure page and again on the match scheduling modal, with no link.

**Overview**
- B4: Missing stage badge, match progress, Age Group; "Sport Category: Open Women" mixes gender into category.
- B5: Dates disagree across screens (02/07/2025 vs 01/08 - 31/12/2025; list vs View page; "20 March" tournament end).
- B6: "Industry" field is an orphan; match venue disagrees between screens.

**Templates**
- C1: Library has no Status or Nature (rule source dropped 2026-12-16); free-text direction; Delete not blocked when in use.
- C3: Tags have no consumer.
- C5: B2 "deciding set" block appears in B1 and B3 forms.
- C6: B3 template says 5 attempts and "3 attempts in total", has no unit and precision, no "best M get X more attempts".
- C7: No B5 template screen; no Activate vs Save Draft. (2026-12-16: dry run replaced by an Example match summary and rule source removed, so a static example is now correct if it is built from the saved values.)

**Elimination**
- D2: Seed pairings break the canonical order (1v8, 4v5, 2v7, 3v6); an 8-draw labelled Round of 16; seed 1 twice and seed 12 in an 8-slot bracket.
- D3: The Round Robin settings summary appears on Elimination and Leaderboard; Draw Size never shown.
- D5: B3 head-to-head shown as a lane table.
- D6: Bronze match is a setting but never drawn.
- D7: Elimination end result is a group table, should be placements.

**Round Robin**
- E1: Fair Play and Toss offered (PM removed them 2026-12-09); metrics worded for football.
- E2: Missing Draws allowed, Win/Draw/Loss points, Bye points.
- E3: Mixed group sizes in samples; no bye preview.
- E5: "Finalize" skips the Results Published step.

**Leaderboard**
- F3: Sample ranks are wrong (best is not one of the attempts; equal values ranked differently; DNF and DQ ranked; four "#7"s).
- F4: "Recorded" status undefined; per-sport attempt marks and statuses are still open decisions.
- F5: With 16 athletes and heat capacity 8, the next round is shown as the Final; qualification and final should be rounds inside one stage.
- F6: Format lock point differs between screens ("before scoring" vs "before publishing").

**Shared**
- G1: Match status set is undefined (Cancelled, Draft, "In progress", "+5.3% vs last month").
- G2: Match stores a date range and time window; needs one date and start time.
- G4: No frame for level-score handling (Winner + "Decided by").
- G5: Result types missing Retired and No Result; the Disqualified frame is duplicated.
- G6: Scoring text hard-coded ("25 points" vs "21", "Best of 5" on a Games match).
- G7: "Publish Result" means two things; no split between Technical Official (draft) and Admin (publish).

## Naming to unify
Participants (not Teams / entries); Round of 16, Quarter Final, Semi Final, Final; Group 01 vs Group 1 vs Group A; Edit vs Configure; Template Library vs Scoring Template; remove "My Teams" from the side menu; Seed vs Rank; "Settings Required" banner must name its own format.

## Designer's sticky notes - lean answers
1. **Gaps - Tiebreaker:** two-sided level score: Winner + "Decided by" note (7.3). B3 head-to-head: best valid attempt, countback if on, then Winner + note. Format-level tie list stays Backlog.
2. **Name of matches under 1 group:** stable code "Group A - Round 1 - Match 1".
3. **CHECK THIS:** both items beside it are blocked: Leaderboard as Stage 2 (E4) and Standings (backlog).
4. **Only attempts will scroll sideways:** accept; freeze Rank, Name, BIB, Status and Best; scroll attempt columns only.
5. **Addition block:** exported no text, not reviewed.
Standings frames carry the banner "Standings - On hold - need data", which matches Backlog.

## Questions for the PM
1. Tournament status: computed from the stages, or set by an admin?
2. Result-edit lock: stage-based with Amend only and a reason, or "until the tournament's last day"?
3. Is "Unpublish result" a real state?
4. Match statuses in Phase 3: drop Cancelled and Draft?
5. Is the ordered tie-break list (8.3) in Phase 3, or ship the fixed chain without fair play and toss?
6. Can a Leaderboard be Stage 2?
7. B3 and B5 statuses: B5 fixed DNS/DNF/DQ only, B3 waits?
8. Mixed group sizes in Round Robin in Phase 3?
9. Retired and No Result result types in Phase 3?

## Not verified
- Whether the template Step 1 screens contain any axis control (text export shows none).
- Create Tournament Sport and Name fields; Configure date lock; visual differences between status views.
- Four Elimination Matches frames and four sticky notes exported no text.
- Winston did not read scoring spec sections 1-6 or the tie-break file past line 40.
- I viewed 25 frames as images; the rest only as text.
