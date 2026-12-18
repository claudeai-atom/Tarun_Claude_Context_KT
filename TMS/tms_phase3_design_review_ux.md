---
name: tms-phase3-design-review-ux
description: UI/UX half of the TMS Phase 3 Figma review (2026-12-15). Visual findings from the frames I opened. The data-flow half comes from Winston and is merged in tms_phase3_design_review.md.
metadata:
  type: project
---

# TMS Phase 3 design review - UI/UX findings (2026-12-15)

**File:** TMS-Atom, page "Phase 3" (node 5781:76553). **Method:** ui-ux-pro-max checks (accessibility, forms and feedback, navigation, consistency) on frames I opened as images. The text of every in-scope frame went to Winston for the data-flow half.

**Coverage, stated honestly.** In scope: 7 sections, about 260 screen frames (many are repeated states). I viewed 25 key frames as images and listed all frames. I read frame text for the rest through the text dump only. I did not view every state, so state-only findings (errors, empty, loading) may be missing.
Ignored as asked: Components, New components, Rough, Double Elimination New (ON HOLD), Extra Screens, Teams.

Node IDs let you open each frame: file `t7oWwxFbOrA2yHgl2RTF7i`, node id with `:` as `-` in the URL.

## A. Create Tournament, list, Configure (section "Updated Create tournament form")

| ID | Sev | Frame | Finding | Fix |
|---|---|---|---|---|
| UX-01 | Major | 7813:188813 | "Add Event Disciplines" lists Women and Men events together (Women 50m Freestyle, Men 1500m Freestyle) while the form above has one Gender value (Men). One tournament now spans both genders in one list. The label "Women Men 10km Open Water" reads as a typo. | Filter the list by the chosen Gender, or make Gender multi-select and group the list by gender. Fix the label |
| UX-02 | Major | 7813:185357 | Dates show as `12/03/2/24` (day/month/"2/24"). A real date format bug, so the column cannot be trusted. | Use one date format, `DD/MM/YYYY`, in list, Overview and forms |
| UX-03 | Major | 7813:185357 | Status pills Upcoming and Ongoing are pale yellow text on pale yellow. Below the 4.5:1 contrast rule. | Darker text or solid pill |
| UX-04 | Minor | 7813:185357 | Filters lack the Date range filter the listing spec asks for. A Bulk Export button and row checkboxes exist but no bulk action besides export. Search placeholder says "Search by event name" on a list of tournaments. | Add Date filter; say what checkboxes do; fix placeholder |
| UX-05 | Major | 7813:186823 | The Configure page (title "Delhi Tournament") assigns "a scoring template for this event", but a tournament holds many event disciplines. Unclear which event the template applies to. Venue Cluster/Venue/Facility/Zone are also tournament level. | Make Configure per Event Discipline, or show a per-event list of template and venue |
| UX-06 | Minor | 7813:186823 | Start and End Date are required and empty with no format hint beyond `dd/mm/yyyy`. Empty "Added Locations (0)" table shows four rows of dashes instead of an empty state. | Real empty state with the next step |

## B. Overview (section "Overview")

| ID | Sev | Frame | Finding | Fix |
|---|---|---|---|---|
| UX-07 | Major | 7668:128356, 7686:60512 | On an empty event the Draw card and the Draws block below both say "No Draws Created Yet" with an Add Draw button. Same for Matches. The page repeats itself and pushes real content down. | Hide the snapshot blocks until a draw exists |
| UX-08 | Major | 7668:128356 | The Overview breadcrumb is "Tournaments > Overview" and the title is the tournament name. The spec's one breadcrumb trail down to Event Discipline is missing, so the user cannot tell which event they are in (the page is event-level). | Breadcrumb to Event Discipline; event name as page title |
| UX-09 | Major | 7668:128356 | The tab bar shows Overview, Draws, Matches, Participants, **Standings**. See the standings note in section F: the designer doc calls Standings pending. | Confirm scope, see Q1 |
| UX-10 | Minor | 7668:128356 | The coachmark ("Section-1 Draw Card ... Skip / Next") covers the Basic Detail block it sits on. Disabled "Schedule Matches" button text is pale purple on pale purple. | Place coachmarks clear of the content; raise disabled-text contrast |
| UX-11 | Minor | 7686:60512 | "Teams" card on Overview. Teams is being renamed Participants. | Rename and handle both team and individual events |

## C. Draws (Elimination, Round Robin, Leaderboard)

| ID | Sev | Frame | Finding | Fix |
|---|---|---|---|---|
| UX-12 | Major | 7740:106881, 6544:99387, 5963:98843 | The empty state says "Configure them in order to proceed with the **Elimination** draw" on the Round Robin and Leaderboard pages too. Copy bug. | Use the draw's own name |
| UX-13 | Major | all draw screens | Every participant row reads "1st Seed/Football Khelo Tech 1", including a Badminton and a Swimming event. Even as placeholder, it hides what the real row must show (seed, club, athlete). | Define the row: seed number, name, organization. Remove the sport |
| UX-14 | Major | 6327:46697, 5963:98979 | Leaderboard heats: every row shows rank "#1", and each row has a red remove icon with no confirmation. Heats show no lane or start position, which races need. | Replace the rank with position/lane; confirm before remove; ask if lanes are in scope |
| UX-15 | Major | 6327:46697 | "Public on Website" is ON while the draw is still unpublished. Elimination shows it disabled until publish. | Disable until the draw is published |
| UX-16 | Minor | 7891:225795 | Round Robin group tables show duplicate ranks (#1, #1, #3) and chips "Even-No Bye" / "Odd-Active Bye". Chips are internal jargon. | Plain labels ("Group of 4", "1 team rests each round"), a tie marker with a reason |
| UX-17 | Minor | 7891:225795 | After publishing, two "Add Draw" buttons sit side by side, one outlined and one solid. | Keep one |
| UX-18 | Minor | 7740:106881 | Title tooltip "Edit Draw Format: You can change the draw format anytime before scoring begins" conflicts with the spec that a published draw is locked. | Say "before you publish the draw" |

## D. Matches

| ID | Sev | Frame | Finding | Fix |
|---|---|---|---|---|
| UX-19 | Major | 7658:56565 | Overdue cards: white text on amber, below 4.5:1. Not Scheduled cards: white on grey gradient. Colour alone carries status (green, amber, purple, grey). | Dark text on amber; add a status icon beside the label |
| UX-20 | Major | 7658:56565 | Each card shows a **date range** ("11 March to 24 March 2024") and a six-hour window ("10:30 AM to 4:30 PM") for one match. A match has one date and one start time. | One date, one start time, optional court |
| UX-21 | Minor | 7658:56565 | Two filters for one thing: a Match Status dropdown and the chip row. Chip row shows only three of five statuses (no Draft, no Scheduled). | One control, all five statuses with counts |
| UX-22 | Minor | 7658:56565 | "Note: Lorem ipsum ... Read more" on cards. Unclear whether notes are a product field. | Confirm field exists; else remove |
| UX-23 | Minor | 5810:170529 | A Round Robin group page repeats "Group 01 - Not Scheduled" on all six cards, and every card shows the same two teams. This is the designer's own "Need clarification - Name of matches under 1 group". | Name matches by round: "G1 R1 M2" |

## E. Match scoring

| ID | Sev | Frame | Finding | Fix |
|---|---|---|---|---|
| UX-24 | Major | 7802:68659 | The first screen of a match with no schedule says "Configure Schedule First", with a tooltip and two Schedule buttons (top right and centre). A scorer on match day cannot score without leaving the page. | One Schedule button; allow scoring with a required schedule step inline (modal) |
| UX-25 | Major | 7819:199499 | Score boxes are number steppers (chevrons) from "-". Entering 21 needs 21 clicks or a keyboard path the design does not show. | Numeric text input with the template's range, Tab to move, rule errors inline |
| UX-26 | Major | 7819:199499 | "Scoring Configuration" panel shows "No. of Games 2" beside three game rows, and "Metric label Point" (template says Points). A scorer will read "2 games" as best of 2. | "First to win 2 games (best of 3)" |
| UX-27 | Minor | 7819:199499 | Banner "Game 1 is in progress" appears before any score exists. "Save as Draft" and "Publish Result" are the only actions, so there is no Retired / Walkover path visible apart from the Result Type menu. | Show the banner after the first entry; list Result Type options in a frame |
| UX-28 | Major | 7802:68659, 5810:170529 | The left menu changes between frames: some show Overview / Tournaments / Scoring Template / User Management / Audit Logs; others show Overview / Tournaments / **Template Library / My Teams / Schedule**. Scoring Template and Template Library name the same thing. | One menu and one name across all frames |

## F. Standings and results ("End Result" frames)

| ID | Sev | Frame | Finding | Fix |
|---|---|---|---|---|
| UX-29 | Major | 5817:179664 (also 5829:181486, 7876:191292) | The frames named "End Result" are in fact the **Standings** screen: breadcrumb "Standings", per-group tables, and a "Finalize Group Standings" button. They exist for Round Robin, Elimination and Leaderboard. The designer doc lists Standings as pending UX. | See Q1. Rename frames |
| UX-30 | Major | 5817:179664 | Table columns are hard-coded: Played, Won, **Drawn**, Lost, **Goals**, Pts, Status, on a badminton event. A B2 match never ends level and "Goals" ignores the template's metric label. The PM has not named the two extra metrics. | Build columns from the format and template; hide Drawn when draws are not allowed |
| UX-31 | Minor | 5817:179664 | The filter row is labelled "Match" but filters Groups. The disabled "Finalize Group Standings" button does not say what enables it. | Label "Group"; add helper text |
| UX-32 | Major | 5817:179664 | There is no place to see or record how a tie was settled (ties and tie record are Backlog by PM decision), and a "Status" column exists with no legend. | Keep Backlog, but reserve a "Decided by" cell and a legend |

## G. Scoring Template Library and stepper

| ID | Sev | Frame | Finding | Fix |
|---|---|---|---|---|
| UX-33 | Major | 7613:53477 | The Review step has only Cancel and **Create Template**. The spec requires Save as Draft always, and Activate once all steps are valid. | Add Save as Draft (always enabled) and Activate (enabled when all steps are valid). **Decided 2026-12-16:** rule source is removed from all scoring templates (extra step, easy to fake) and the dry run is replaced by an Example match summary on Review, so neither is a gate or a Review item. Example summary built on the B3 Review frame 7978:92330 |
| UX-34 | Major | 7613:53477 | "How it works" says "first side to score **20** points" but the configuration says Points to win a unit = **21**. Also "2 games game will be played". | Generate the text from the saved values; fix grammar |
| UX-35 | Minor | 7611:52049 | Number fields are pre-filled with "0" although the allowed minimum is 1, and the spec says no rule value is pre-filled. Labels "Nested Unit" and "Points to win a unit" are jargon beside the plain-sentence layout the spec asks for. | Start empty; use the sentence layout from the handoff |
| UX-36 | Minor | 7613:53477 | A "Volleyball" tag on a Badminton template. The "Deciding unit differs" option and the live valid/invalid preview are not visible in these frames. | Check tags; confirm the preview exists in another frame |
| UX-37 | Minor | 7613:53477 | The stepper's last dot is hollow while Review is the current step. Nature label uses "Points * Nested Units" (asterisk). | Fix state; use the label format from the spec |

## Cross-cutting

- **Placeholder data hides design gaps:** identical teams and dates on every card, "Lorem ipsum" notes, "1st Seed/Football" rows. Add three realistic data sets (individual, team, heats).
- **Coachmark tours** appear on most frames. Fine for first use. They hide content in the frames; check they are dismissable and remembered.
- **Missing states:** no error frame for publish blocked, no loading, no permission-denied. RBAC is live from Phase 2, so each action (publish, score, finalize) needs a no-access state.
- **Accessibility:** colour-only status, small chip text (about 11 px), no visible focus rings in static frames; the floating help button overlaps card content in several frames.

## Sources

- Read (images): 25 frames, node IDs listed above.
- Read (text): frame list and text dump of all in-scope frames, used for coverage.
- Model: severity ratings; the ui-ux-pro-max guideline mapping was applied from the skill's rule categories (accessibility, forms, navigation), no database lookup was run.
