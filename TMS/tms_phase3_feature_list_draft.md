---
name: tms-phase3-feature-list-draft
description: DRAFT list of TMS features proposed for the Phase 3 push to development, grouped by epic, with backlog items. Built from the specs in the TMS folder, not from the built code. Needs correcting against the PM's implemented-changes list.
metadata:
  type: project
---

# TMS Phase 3 - features for the dev push (DRAFT, 2026-12-15)

**How to read this.** Layout follows the "TMS Roadmap" tab of the TMS RESEARCH & Roadmap sheet: Sno, Epic, Feature, Sub-features, Feature Description, Priority, Phase, Notes. One column added: **Status**.

- **Phase 3 - Push** = proposed to go to dev in this push.
- **Backlog** = not covered yet. It does not go in this push.
- **Confirm** = the specs say little about it. The PM's implemented-changes list will decide the status.

**Already pushed (not repeated here):** Phase 1 Sports Library, Phase 2 RBAC.

**Source of this draft:** the TMS spec files, plus the designer's "TMS - Feature Update" doc (2026-12-15). Rows marked "Designer doc" in Notes come from it. I did not read the built code, so the designer doc describes design, not confirmed builds. I could not open the roadmap sheet's own rows, only its column headers, so the Priority scale (P0/P1/P2) is mine.

---

## Epic 1 - Tournament Setup and Navigation

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 1.1 | Create Tournament | Sport, Gender, Sport Category, Age Group, Event Discipline picked in one cascade | Admin builds a tournament by picking from the Sports Library. TMS never creates sports. | P0 | Phase 3 - Push | Cascade is read from the Sports Library pushed in Phase 1 |
| 1.2 | My Tournaments list | One row per tournament; filters by Sport, Gender, Status, Date | Admin sees all their tournaments and finds one fast. | P0 | Phase 3 - Push | |
| 1.3 | Tournament View page | Gender tabs with counts; filters for Category, Age Group, Discipline; searchable Event Discipline table | Admin moves between the events of one tournament without digging through menus. | P0 | Phase 3 - Push | |
| 1.4 | Event Discipline page (Overview) | Tabs: Overview, Draws, Matches, Teams/Participants; one breadcrumb trail; Draw card and Scheduling card; scheduling unlocks only after a draw exists; required actions highlighted; tournament details and scoring template shown together | One home for running a single event. The page now tells the admin what to do next instead of only showing information. | P0 | Phase 3 - Push | Designer doc: Overview redesigned as a guided flow |
| 1.5 | Edit and delete rules | Date and format editable until the draw is published; delete only before a draw exists | Stops edits that would break a live bracket. | P1 | Phase 3 - Push | |
| 1.8 | User Guide | In-product help for the tournament flow | Short guide that walks a new admin through setup, draws, matches and scoring. | P1 | Phase 3 - Push | Designer doc |
| 1.6 | Tournament status | Draft, Upcoming, Ongoing, Completed, Cancelled | A badge showing where the tournament stands. | P1 | **Backlog** | Open: admin-set or worked out from the events underneath. Needs a PM decision |
| 1.7 | Cross-tournament "Browse by Discipline" | - | One view across all tournaments by discipline. | P2 | **Backlog** | Said not to build now |

## Epic 2 - Stages and Formats

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 2.1 | Stage model | Competition > Stage > Round > Match; max 2 stages; Draft, Active, Completed, Results Published, Finalized | Each event runs in stages. The stage lifecycle controls what can be edited. | P0 | Phase 3 - Push | |
| 2.2 | Single Elimination | Draw size, seeding, byes, round names the admin can edit | Knockout bracket. Loser is out. | P0 | Phase 3 - Push | |
| 2.3 | Bronze / placement matches | Optional switch; built from the semi-final losers | Third-place match, made automatically after the semi-finals. | P1 | Phase 3 - Push | |
| 2.4 | Round Robin | Groups, group size, play count, qualification (top N), bye schedule | Everyone plays everyone in a group. Top teams go on. | P0 | Phase 3 - Push | |
| 2.5 | Leaderboard draw format (B5) | Heats, heat capacity, whole-field ranking | A fourth draw format for races and field events where many compete at once and each gets one value. | P1 | Phase 3 - Push | New in Phase 3 per designer. B5 only in v1 |
| 2.11 | Second Stage flow | Add and set up Stage 2 after Stage 1 | Admin can add a second stage to an event, for example a knockout after a group stage. | P0 | Phase 3 - Push | New in Phase 3 per designer. Qualifier-count rule is still open (2.8) |
| 2.6 | Double Elimination | Winners, Losers, Final, Grand Final brackets | Knockout where you must lose twice. | P1 | **Backlog** | Bracket-reset and Grand Final 2 not decided |
| 2.7 | League, Group+Knockout, Hybrid | - | Combined and extra formats. | P2 | **Backlog** | Listed in the module spec; not detailed |
| 2.8 | Stage 1 to Stage 2 qualifiers | Handling when qualifier count is not a power of two | Fills the Stage 2 bracket with byes or wildcards. | P1 | **Backlog** | Not addressed in the specs |
| 2.9 | Stage 1 freeze | Lock Stage 1 once any Stage 2 match is published | Protects Stage 2 from late changes in Stage 1. | P1 | **Backlog** | Open item |
| 2.10 | Template copied onto stage | Scoring template is copied to the stage when it goes Active | Later template edits cannot change a running stage. | P1 | **Backlog** | Open item |

## Epic 3 - Participants and Registration (Confirm)

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 3.1 | Participants / Teams panel | Add and remove participants; count; dedicated Teams button that does not take space when closed | Admin manages who is in the event. The Teams panel is easier to find and leaves more room for the draw. | P0 | Phase 3 - Push | Designer doc: Teams panel redesigned |
| 3.2 | Registration window | Open, close, eligibility | Controls who can join and until when. | P1 | **Confirm** | |
| 3.3 | Data from AMS | Athletes, teams, eligibility | Players come from AMS, not typed again. | P1 | **Confirm** | |

## Epic 4 - Draws and Seeding

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 4.1 | Draw generation | Three formats from Phase 1: Elimination, Round Robin, Round Robin + Elimination; Leaderboard added in Phase 3 | Builds the bracket or groups from the participant list. | P0 | Phase 3 - Push | |
| 4.7 | Edit draw before publishing | Change the format settings after choosing a format | Admin can still adjust a draw until it is published. | P0 | Phase 3 - Push | Designer doc |
| 4.8 | Group allocation: Random + Seeding | New allocation option | Seeded teams are placed first, the rest are placed at random. | P1 | Phase 3 - Push | Designer doc |
| 4.9 | Seeded / Random labels in fixtures | Label on each participant | Shows how each participant got their spot. | P2 | Phase 3 - Push | Designer doc |
| 4.10 | Round navigation | Easier movement between rounds in the draw | Admin switches rounds quickly while managing the draw. | P1 | Phase 3 - Push | Designer doc |
| 4.2 | Seed placement | Method-specific seed order, one slot map, no manual drag | Seeds land in fixed bracket spots, so the same input gives the same draw. | P0 | Phase 3 - Push | |
| 4.3 | Byes | Auto-placed in elimination; Round Robin odd-group bye schedule | Gives a free pass when the count is uneven. | P0 | Phase 3 - Push | |
| 4.4 | Publish draw | Draw locks; matches are created automatically | After publishing the draw cannot change. Matches and scheduling start from here. | P0 | Phase 3 - Push | |
| 4.5 | Round Robin: mixed group sizes | Fix for groups of different sizes | Makes bye positions work when groups are uneven. | P1 | **Backlog** | Marked as the real defect in the bye design |
| 4.6 | Constrained draw | Keep chosen teams apart | Lets the admin set draw rules, for example same-club teams in different groups. | P2 | **Backlog** | Optional, highest product value in the RR prompt |

## Epic 5 - Matches and Scheduling (Confirm)

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 5.1 | Match list | Round Robin by group; knockout by round; match cards with five statuses: Draft, Not scheduled, Scheduled, Completed, Overdue; Scoring opens from the Matches screen | Shows every match and where it stands. The scorer reaches scoring from the same screen. | P0 | Phase 3 - Push | Designer doc: Matches screen redesigned |
| 5.2 | Scheduling | Scheduling card on Overview; venue, court, time slot; only after a draw exists | Puts matches into slots at venues taken from FMS. | P0 | Phase 3 - Push | Rest time and clash check not mentioned by the designer: confirm |
| 5.3 | Officials assignment | Assign referees and judges | Admin attaches officials to matches. | P1 | **Confirm** | Editable at any time |
| 5.4 | Match cancellation and rescheduling | Cancel, postpone, court change, rain delay, venue change | Moves or cancels a match after the draw is published. | P1 | **Backlog** | Rules not decided. UX flow still pending per designer |
| 5.5 | Venue block in BMS | Tournament slots block public bookings | Keeps public users from booking a reserved court. | P2 | **Backlog** | Only TMS to BMS link |
| 5.6 | Schedule notifications | Notify players and officials | Alerts when matches are scheduled or moved. | P2 | **Backlog** | Not scoped |

## Epic 6 - Scoring Templates

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 6.1 | Template Library | List of templates, filtered by sport type; Draft or Active | One place for all scoring templates. | P0 | Phase 3 - Push | |
| 6.2 | Template setup (3 steps) | Nature, Configure, Review | Admin builds a template. The form comes from what the sport measures and how scores add up. | P0 | Phase 3 - Push | Admin never picks an axis |
| 6.3 | ~~Rule source~~ | ~~Federation, document, edition, clause~~ | ~~Records which rulebook a template follows.~~ | - | **Dropped** | PM decision 2026-12-16: extra step for the admin and can be filled with anything. Removed from all scoring templates |
| 6.4 | Example match summary on Review | Sample match or field built from the saved values, badged "Sample"; tie-breaker note | Admin sees how the template scores a worked example before activating. | P1 | Phase 3 - Push | Replaces the dry run (2026-12-16). Display only; does not gate Activate |
| 6.5 | Assign template to event | Draft templates hidden; set in the Configure section of the tournament, for upcoming and ongoing tournaments | Links an active template to an Event Discipline. | P0 | Phase 3 - Push | Designer allows this on ongoing tournaments. The spec freezes the template once a stage is Active (see 2.10): decide before the push |
| 6.6 | What is measured: Points, Time, Distance, Mass, Count (A1-A5) | Labels, units, precision, direction | Sets how a score is typed and which direction wins. | P0 | Phase 3 - Push | |
| 6.7 | How scores add up: Single value (B1) | Optional periods | One final score per side, or one per period. | P0 | Phase 3 - Push | |
| 6.8 | How scores add up: Nested units (B2) | Sets or games, target, win by, cap, deciding unit | Tennis and volleyball style, first to N sets. Includes a live check of valid scores. | P0 | Phase 3 - Push | |
| 6.9 | How scores add up: Whole field (B5) | 0-2 tie-break values | Races and rankings. Everyone gets one value and the field is ranked. | P0 | Phase 3 - Push | |
| 6.10 | How scores add up: Best of attempts (B3) | Jumps, throws, lifts | Best attempt counts. Locked 2026-12-11. | P1 | **Confirm** | Per-sport attempt marks (Foul, Pass) and tie handling still open, so it may be only partly covered |
| 6.11 | Judged scoring (A6) | Judge panels, drop high and low | Gymnastics, boxing, diving and similar. | P1 | **Backlog** | Not finalized |
| 6.12 | Remaining axes: A7, B4 (progressive bar), B6 (aggregate legs), B7 | - | High jump, combined events, multi-leg totals. | P1 | **Backlog** | Not finalized. Order after the blockers: B4, B6, B7 |
| 6.13 | Template create entry | Library or tournament scope, permission, versioning | Who can create templates and where. | P1 | **Backlog** | Open design item |
| 6.14 | 10 sports missing from the scoring register | - | Brings the rest of the 39-sport focus list under templates. | P1 | **Backlog** | |

## Epic 7 - Score Entry, Results and Advancement

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 7.1 | Score entry screen | Two-sided match; whole-field table; per-set rows | Scorer types the result. Winner and ranks are worked out by the system. | P0 | Phase 3 - Push | Shape follows the template |
| 7.2 | Match and result states | Match status follows result status | Makes sure a match is only finished once its result is. | P0 | Phase 3 - Push | |
| 7.3 | Level score handling | Draw if allowed; else pick a winner with a short "Decided by" note | Keeps a knockout moving when scores are level. Logged in the audit trail. | P0 | Phase 3 - Push | |
| 7.4 | Publish result and advance | Winner moves to the next round on publish | Fills the next round automatically. | P0 | Phase 3 - Push | |
| 7.5 | Amend a published result | Changes flow through to later rounds | Fix a mistake without rebuilding the bracket. | P1 | Phase 3 - Push | |
| 7.6 | Walkover, retired, disqualified | One consistent handling on the entry screen | Records matches that were not fully played. | P1 | **Confirm** | In Round Robin: no score, counts as played. Retired keeps partial score. Rules still open |
| 7.7 | Statuses per sport (DNS, DNF, DQ and others) | Master list in Sports Library; each sport picks its own; each status has one fixed effect | Sports differ on which statuses exist. | P1 | **Backlog** | Awaiting the PM decision on the middle path |
| 7.8 | Attempt marks per sport (Foul, Pass, No mark) | Set per sport or template | Not hardcoded for every attempts event. | P1 | **Backlog** | Decided 2026-12-14; not built |
| 7.9 | Tie record | Who decided, when, why | Audit record for any tie settled by a person. | P1 | **Backlog** | |
| 7.10 | Reduced points and extra-time capture | - | Records extra time, shoot-outs and partial points. | P2 | **Backlog** | V1 is final score only |

## Epic 8 - Standings and Rankings

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 8.1 | Group standings (Round Robin) | Played, won, lost, points; full recompute on every change | Live points table for each group. | P0 | **Backlog** | Designer lists Standings as a pending UX item, so no screen exists yet |
| 8.2 | Whole-field ranking (B5) | Shared places (1, 1, 3); unranked list for DNS, DNF, DQ | Final order for races and leaderboards. | P0 | Phase 3 - Push | |
| 8.3 | Format-level tie-break setup | Organizer lists steps in order; last step can be "a person decides" | One tie rule list per format. The system walks through it. | P0 | **Backlog** | Decided 2026-12-14; this is blocker 1 |
| 8.4 | Extra points-table metrics | Two more columns (unnamed) | Adds columns such as score difference. | P1 | **Backlog** | PM has not named the two |
| 8.5 | Tie after the chain at a qualifying or medal place | - | What to do when a tie still stands at a place that matters. | P1 | **Backlog** | |
| 8.6 | Play-off of 3 or more | Mini-leaderboard | Settles a three-way tie. | P2 | **Backlog** | |
| 8.7 | Head-to-head scope | - | Clarifies which matches count for head-to-head. | P1 | **Backlog** | |
| 8.8 | Saved standings snapshot | Standings plus the rules used | Keeps a record of the table as published. | P1 | **Backlog** | Blocker 3 |
| 8.9 | Rankings engine (ELO, federation) | - | Long-term ranking. | P2 | **Backlog** | Future |

## Epic 9 - Publishing, Integrations and Access

| Sno | Feature | Sub-features | Description | Priority | Status | Notes |
|---|---|---|---|---|---|---|
| 9.1 | Access control | Roles and permissions | Already pushed in Phase 2. | - | Done (Phase 2) | Not repeated |
| 9.2 | Sports Library | Sports, axes, rules | Already pushed in Phase 1. | - | Done (Phase 1) | Not repeated |
| 9.3 | Elimination publish flow | Live bracket states, next-action banner, public on/off | Guides the admin through publishing. | P1 | **Confirm** | |
| 9.4 | Feeds to GMS and Reports | Results, medals, standings | Other modules read TMS data. | P1 | **Backlog** | Depends on Epic 8 being settled |
| 9.5 | Public tournament page and ticketing | - | Public view and match booking. | P2 | **Backlog** | Vision only |

---

## Backlog summary (what is not covered)

1. **Ties:** Format-level tie-break setup, tie record, ties at medal places, play-offs of 3+, head-to-head scope.
2. **Fouls and statuses:** per-sport attempt marks, per-sport status list with fixed effects, walkover and DQ rules in Round Robin.
3. **Standings:** the standings screen itself (UX pending), two extra points-table metrics, saved snapshot, qualifier-count mismatch from Stage 1 to Stage 2.
4. **Scoring axes not finalized:** A6 Judged, A7, B4, B6, B7. B3 is locked but depends on the first two groups.
5. **Formats:** Double Elimination reset rules, League, Group+Knockout, Hybrid, mixed group sizes in Round Robin.
6. **Operations:** match cancellation and rescheduling (UX pending), auto-scheduling alerts, BMS venue block, tournament status rollup.
7. **Template housekeeping:** create entry and versioning, copy onto stage, 10 sports missing from the register.
8. **Future:** reduced points and extra-time capture, ELO ranking, cross-tournament browse.

## Sources

- Read: module_tms.md, module_tms_tournament_listing_and_view.md, module_tms_template_config_confirmed_axes_designer_handoff.md, session_handoff_2026-12-14.md.
- Memory notes (as written, not re-read): the TMS entries in the memory index for stage architecture, seed placement, Round Robin bye allocation, scoring, publish and advancement, and tie decisions.
- Read via Drive: the designer's doc "TMS - Feature Update" (Phase 1 to Phase 3 improvements and pending UX items).
- Read via Drive: the column headers of the "TMS Roadmap" tab (Sno., Epic, Feature, Sub-features, Feature Description, Priority, Phase, Notes). Its rows were not readable.
- Model: the Priority values and the Phase 3 versus Backlog split are my proposal.
