---
name: module-tms-phase3-frd
description: FRD v0.5 (DRAFT) for the TMS Phase 3 push to development - Sports Library integration, age group, Participants pipeline from ATOM, stages and draws, scoring templates, score entry, Leaderboard, Overview and UX enhancements. Functional requirements, flows, logic, edge cases, acceptance criteria, data flow, open decisions.
metadata:
  type: project
---

# TMS Phase 3 - Functional Requirements Document (FRD)

| | |
|---|---|
| **Version** | v0.5 DRAFT, 2026-12-28. v0.5: scoring-screen behaviour of fouls and statuses (section 10.6, D-25, D-26). v0.4: fouls and statuses are created in the template for Whole field and Best of attempts (P3-E6-14 to 16); replaces the fixed DNS/DNF/DQ list. v0.3: B2 uses one "Number of games" value (odd or even); a level match is settled by an extra game or a draw. Replaces v0.2's "Play all games" match type. v0.1: 2026-12-23. |
| **Owner** | PM, TMS |
| **Audience** | Development (push-over), Design, QA |
| **Status** | Ready for PM review. Not yet reviewed by Winston or the designer. Open decisions are in section 12, each with a lean default marked **(to confirm)**. |
| **Naming note** | The PM called this push "Phase 2.5" on 2026-12-21. The roadmap tab and this brief still say "Phase 3". This FRD uses **Phase 3**. Phase 1 (creation to scheduling) and Phase 2 (Master Admin sports setup, RBAC) are already built. Phase 3 enhances Phase 1 screens. It does not rebuild them. |

**How to read the tags.** `[Spec]` = already decided in a TMS spec. `[Design]` = from the designer's Phase 3 Figma or the "TMS - Feature Update" doc. `[PM]` = PM instruction in this brief. `[Proposed]` = my proposal, needs PM confirmation. Priority (P0 must ship, P1 should ship, P2 can slip) is my proposal.

---

## 1. Purpose and scope

### 1.1 Purpose
Take TMS from "create a tournament and schedule it" (Phase 1) to "run an event end to end": create from the Sports Library, receive participants from ATOM, draw, schedule, score by the sport's scoring nature, advance, and rank.

### 1.2 In scope (Phase 3)
| # | Area | Summary |
|---|---|---|
| E1 | Sports Library integration and Tournament creation | Cascade Sport > Gender > Sport Category > Age Group > Event Discipline; Configure (scoring template, dates, venue); Phase 1 tournament mapping |
| E2 | Event Discipline list, Overview, navigation | Guided Overview; Pending/Done configuration; one breadcrumb; tab set; delete rules; tournament status |
| E3 | Participants and ATOM pipeline | Teams renamed Participants; entries and rosters from ATOM Registration (open and closed event flow); Edit Rank |
| E4 | Stages, formats and draws | Stage model; Single Elimination, Round Robin, Round Robin + Elimination, Leaderboard; edit draw before publish; allocation and seeding; publish creates matches |
| E5 | Matches and scheduling enhancements | Match fields; age group inherited from the Event Discipline; statuses; scheduling card |
| E6 | Scoring Template Library | 3-step stepper for the confirmed axes; Example match summary; assign to event; freeze |
| E7 | Score entry, results and advancement | Entry body per axis combination; level scores; non-played results; publish; amend; advancement |
| E8 | Leaderboard format | Whole-field (B5) and best-of-attempts (B3); heats; qualification; ties |
| E9 | Standings | Round Robin group standings logic (screen is design-pending) |
| E10 | Cross-cutting UX | Naming, dates, status colours and icons, empty/error/no-access states, User Guide, audit |

### 1.3 Out of scope (Backlog, do not build)
Double Elimination (design is ON HOLD); League and Hybrid; Judged scoring (A6); A7, B4 progressive bar, B6 aggregate legs, B7; per-sport attempt marks and status lists (v1 uses a fixed set); mixed group sizes in Round Robin; constrained draw; match cancellation and rescheduling flow; BMS venue block; schedule notifications; tie record; saved standings snapshot; ELO and rankings engine; reduced points and extra-time capture; cross-tournament "Browse by Discipline"; public tournament page and ticketing; sports whose scoring natures are not yet in the register (10 of the 39-sport focus list). `[Spec]`

### 1.4 Dependencies
| Module | What TMS needs | Direction |
|---|---|---|
| Sports Library (set up in GMS, Master Admin panel) | Sports, genders, categories, age groups, Event Disciplines, Scoring Nature (Axis A x Axis B), axis legality matrix, participants per entry | TMS reads only |
| ATOM Project | Project's sport subset, Registration Mode (Open/Closed), roster quota, projects, permissions | TMS reads only |
| ATOM Registration | Entries, rosters, status, age group chosen | TMS reads only |
| AMS | Athlete profile (gender, date of birth, organisation) behind a registration | TMS reads only |
| FMS | Venue, facility, zone, court | TMS reads only |
| RBAC (Phase 2) | Permissions for create, configure, publish, score, amend, finalize | TMS enforces |
| GMS / Reports | Consume results, medals, standings | Downstream, not in Phase 3 |

---

## 2. Global rules (apply to every epic)

| ID | Rule | Tag |
|---|---|---|
| G-1 | **TMS never authors master data.** It never creates or edits a sport, gender, category, age group, Event Discipline, axis, venue, athlete or team. | Spec |
| G-2 | **TMS never shows an Axis A or Axis B picker.** The Scoring Nature is shown read-only as a plain label with an icon (for example "Time - Whole field"). Axis codes appear only in tooltips. Axis legality is enforced only in the Sports Library. | Spec |
| G-3 | **Snapshot, not live link.** Each downstream object keeps a copy of what it read: tournament event keeps the Nature snapshot; stage keeps the template snapshot; draw keeps the participant snapshot. Upstream edits never rewrite them. | Spec |
| G-4 | **A published draw is immutable.** Publishing locks the draw, creates all matches, and enables scheduling. Scheduling never changes the draw. | Spec |
| G-5 | **Final score only (V1).** No scoring events, extra time or shoot-out scores. Exception: B3 records every attempt. | Spec |
| G-6 | **Every metric carries its own direction** (higher or lower wins). Never assume higher wins. | Spec |
| G-7 | **No rule value is pre-filled** in a template form. Required choices start unselected. | Spec |
| G-8 | **Each field has a named consumer.** A field that feeds nothing on scoring, standings or display is not built. | Spec |
| G-9 | **Naming.** "Participants" (not Teams or entries). Gender labels "Male / Female / Mixed" (not Men / Women). Round names: Round of 16, Quarter Final, Semi Final, Final. "Group A" style group names. "Template Library" everywhere (not "Scoring Template"). Remove "My Teams" from the side menu. "Seed" and "Rank" are different words (see E3). | Design |
| G-10 | **One date format**, `DD/MM/YYYY`, in lists, Overview and forms. One match has one date and one start time. | Design review UX-02, UX-20 |
| G-11 | **Audit log** records: result publish, amend (with reason), manual winner on a level score, extra game started or match ended as draw (B2 level match), manual order on a tie, draw publish, stage transition, template assignment change, participant add/withdraw, ATOM sync. Entries carry user, time, before and after. | Spec + Proposed |
| G-12 | **Permission-denied state.** Every action button (publish, score, amend, finalize, configure) must have a defined no-access state, because RBAC is live from Phase 2. | Design review |

---

## 3. Actors

Permissions are primitives and roles are presets (Phase 2 RBAC). The FRD names the capability, not the role. Exact permission names to be aligned with the RBAC spec before build. `[Proposed]`

| Capability | Typical holder | Used in |
|---|---|---|
| Create / configure tournament and Event Discipline | Tournament Admin | E1, E2 |
| Manage participants (admit, withdraw, Edit Rank) | Tournament Admin | E3 |
| Build and publish draw | Tournament Admin | E4 |
| Schedule matches | Tournament Admin | E5 |
| Create and activate scoring template | Template author (Admin) | E6 |
| Enter and save result as Draft | Scorer / Technical Official | E7 |
| Publish result | Publisher (Admin until the split is built) | E7 |
| Amend published result | Elevated permission | E7 |
| Publish Results (stage) and Finalize Stage | Elevated permission | E4, E9 |

---

## 4. E1 - Sports Library integration and Tournament creation

### 4.1 Flow
1. Admin opens **Create Tournament**: enters Tournament Name; picks **Sport** (only sports assigned to the current ATOM Project). Sport locks on the first Event Discipline saved. `[Spec]`
2. Admin clicks **Add Event Discipline**. The cascade runs **per Event Discipline**: **Gender > Sport Category > Age Group > Event Discipline**. Each step is fetched live from the Sports Library and filtered by every earlier choice and by the Project subset. `[Spec]`
3. The row is added with a composed label: Gender - Sport Category - Age Group - Event Discipline. Repeat for more events (for example Male U17 100m and Female U19 200m under one tournament).
4. The Event Discipline row shows status **Pending** until configured (E2). Admin opens it, completes **Configure** (template, dates, venue), and lands on the Overview.

### 4.2 Functional requirements
| ID | Requirement | Pri |
|---|---|---|
| P3-E1-01 | Sport picker lists only sports in the Project subset. Sport is single-select, required, locked after the first Event Discipline is saved. | P0 |
| P3-E1-02 | The cascade offers only combinations that exist in the Sports Library. TMS never builds a cross-product of values. | P0 |
| P3-E1-03 | **Age Group** is a cascade step after Sport Category, filtered by Sport + Gender + Category. It is a required part of every Event Discipline, because the Library requires at least one age group per sport. | P0 |
| P3-E1-04 | **Auto-collapse:** exactly one option -> auto-select and show as a read-only chip. Zero options -> skip the step (for example a sport with Category Type None goes from Gender straight to Age Group). | P0 |
| P3-E1-05 | **Duplicate prevention:** the same (Gender, Sport Category, Age Group, Event Discipline) cannot be added twice in one tournament. Message names the existing row. | P0 |
| P3-E1-06 | The Event Discipline row stores **ids and a display snapshot** of Gender, Category, Age Group, Event Discipline name, Event Discipline code, Participants per entry, Sport Type, and the Scoring Nature (Axis A, Axis B). | P0 |
| P3-E1-07 | The Nature is **read-only** on every screen. It comes from the Library with the Event Discipline's override applied. It is snapshotted when the Event Discipline is added to the tournament. | P0 |
| P3-E1-08 | Weight-class sports: choosing the weight category fills and locks Gender and Age Group (OF13). | P1 `[Proposed]` |
| P3-E1-09 | **Configure** (per Event Discipline, not per tournament): Scoring Template (required, must be Active and match the Nature), Start Date and End Date (required, End >= Start), Venue Cluster > Venue > Facility > Zone (from FMS). The page title is the Event Discipline. | P0 |
| P3-E1-10 | Gender display values are **Male / Female / Mixed** everywhere. Whether this is a display label or a changed stored Library value is open (D-9). | P1 |
| P3-E1-11 | **Phase 1 tournaments:** a one-time mapping job links each existing Event Discipline to a Library Event Discipline where Sport, Gender, Category, Age Group and name match exactly. Unmatched rows are flagged **Needs mapping**, stay readable and keep working, but cannot get a scoring template until mapped by an admin. See D-1. | P0 `[Proposed]` |
| P3-E1-12 | Delete Event Discipline: allowed only before a draw exists (see E2). | P0 |

### 4.3 Logic
- **Source of truth:** the Library holds the valid combinations. TMS asks for "options for step N given choices 1..N-1 and Project P". It does not cache beyond the session.
- **Snapshot moment:** when the row is saved. Later Library edits (rename, nature change) do not change the row. A Library edit that would orphan a used value is blocked in the Library (OF12).
- **Participants per entry** is read-only here. It comes from the category's Sport Type (Individual 1, Pair 2, Team N). It tells E3 how many people count as one entry.

### 4.4 Edge cases
| Scenario | Behaviour |
|---|---|
| Library returns no Event Discipline for a Gender/Category/Age Group path | Row cannot be added. Message: "No event exists for this combination in this Project." |
| Sport removed from the Project after tournament creation | Existing tournament keeps working. No new tournament can use the sport (R6). |
| Age group overlaps another (U14 and U17) | Both are valid Event Disciplines. Which one an athlete enters is decided at registration (E3), never here. |
| Admin needs to correct Gender/Category/Age Group on a saved row | No in-place edit. Delete the row (pre-draw only) and re-add. In-place edit while Pending and zero participants is a possible later change (D-10). |
| Library has no scoring template for the Nature | Configure shows "No Active template for this Nature" with a link to the Template Library (if the user may create). Event stays Pending. |
| Two admins add the same combination at once | The second save fails with the duplicate message. |
| ED has no Nature in the Library (data gap) | Row cannot be added. Message names the gap. TMS does not guess a Nature. |

### 4.5 Acceptance criteria
- **AC-E1-1** Given a Project with Badminton and Judo, when the admin opens Sport, then only those two sports are listed.
- **AC-E1-2** Given Sport = Badminton and Gender = Male, when the admin reaches Age Group, then only age groups configured for Badminton + Male + the chosen category are offered.
- **AC-E1-3** Given a Sport with no category dimension, when the admin picks a Gender, then the Sport Category step does not appear and Age Group is next.
- **AC-E1-4** Given an Event Discipline row already exists, when the admin adds the same four values, then the save is blocked and the existing row is named.
- **AC-E1-5** Given one Event Discipline is saved, when the admin tries to change Sport, then Sport is disabled with the reason.
- **AC-E1-6** Given an Event Discipline with Nature Time - Whole field, when the Configure page opens, then the Nature shows "Time - Whole field" with no axis picker, and only Active templates of that Nature are listed.
- **AC-E1-7** Given a Library admin renames the Event Discipline after the tournament row exists, when the admin opens the tournament, then the row still shows the original snapshot name.
- **AC-E1-8** Given a Phase 1 Event Discipline with no Library match, when the admin opens Configure, then "Needs mapping" blocks template assignment and offers the mapping action.

---

## 5. E2 - Event Discipline list, Overview, navigation

### 5.1 Flow
`My Tournaments` > open tournament (**Tournament View**) > open an Event Discipline > first open shows the **Configure form** if Pending, otherwise the **Overview**. `[Design]`

### 5.2 Functional requirements
| ID | Requirement | Pri |
|---|---|---|
| P3-E2-01 | **My Tournaments:** one row per tournament. Columns: Name, Sport, Gender chips, Status, date range, venue, Actions. Filters: Sport, Gender, Status, **Date range**. Search says "Search by tournament name". Bulk checkboxes only if a bulk action beyond export exists. | P0 |
| P3-E2-02 | **Tournament View:** Gender tabs with counts (collapse when only one gender). Facet filters Sport Category, Age Group, Event Discipline built only from values present in this tournament. Flat searchable Event Discipline table. | P0 |
| P3-E2-03 | **Event Discipline table** shows **Pending / Done** (configured). Delete button sits above the table. Row actions follow status. | P0 |
| P3-E2-04 | **Done** = Scoring Template assigned AND Start/End Date set. Venue is required before scheduling, not before Done. `[Proposed]` | P0 |
| P3-E2-05 | A Pending Event Discipline opens the **Configure form first**, then goes to Overview. Overview is unreachable until Done. | P0 |
| P3-E2-06 | **One breadcrumb** on every Event Discipline screen: Tournament > Sport > Gender > Sport Category > Age Group > Event Discipline. The Event Discipline name is the page title. | P0 |
| P3-E2-07 | **Canonical tabs:** Overview, Draws, Matches, Participants. Standings appears as a tab only when E9 ships (D-7). | P0 |
| P3-E2-08 | **Guided Overview:** a next-action banner names the single next step (Configure, Admit participants, Build draw, Publish draw, Schedule, Score, Publish results, Finalize). Required actions are highlighted. Blocks show Tournament details and the assigned Scoring Template together. | P0 |
| P3-E2-09 | **Draw card** and **Scheduling card** on Overview. Scheduling is **disabled until a draw is published** (not merely generated), with the reason shown. | P0 |
| P3-E2-10 | Overview shows: Identity (Gender, Category, Age Group, read-only), Dates, Stage badge(s) and lifecycle, Draw status, Participants count and source, Venue, Officials, Match progress ("12 of 20 completed"), Scoring Template (name, Nature label, direction, precision). | P0 |
| P3-E2-11 | **Empty states:** when no draw exists, hide the repeated Draws and Matches snapshot blocks and show one card with the next step. | P1 |
| P3-E2-12 | **Delete Event Discipline:** only before any draw exists. After that, blocked with the reason "A draw exists". | P0 |
| P3-E2-13 | **Date edit:** Start/End editable until the draw is published. After publish, date changes go through rescheduling (Backlog), so the fields are read-only with a note. | P1 |
| P3-E2-14 | **Tournament Status** on the list row is **computed** from Event Disciplines (D-2). | P1 |
| P3-E2-15 | **User Guide:** in-product walkthrough (setup, participants, draws, matches, scoring). Dismissable and remembered per user. It must not cover content on the page. | P1 |
| P3-E2-16 | Match progress, Stage badge and Age Group are visible on Overview and in the table. | P1 |

### 5.3 Logic - Tournament Status (to confirm, D-2)
| Status | Rule |
|---|---|
| Draft | Tournament has zero Event Disciplines, or none is Done |
| Upcoming | At least one Event Discipline is Done and none has an Active stage |
| Ongoing | Any stage is Active, Completed or Results Published, and not all are Finalized |
| Completed | Every stage of every Event Discipline is Finalized |
| Cancelled | Set by an admin only. Hides actions except View. Cancel Tournament spec is open (D-11). |

Recompute on every stage transition. This is separate from the per-stage lifecycle in section 8.

### 5.4 Edge cases
| Scenario | Behaviour |
|---|---|
| Tournament has one gender | Gender tabs hidden. |
| Zero Event Disciplines match a filter | "No events match" with a Clear filters action. |
| Admin deep-links to Overview of a Pending event | Redirect to Configure with the message "Finish configuration first". |
| Scheduling card clicked before draw publish | Disabled; tooltip "Publish the draw first". |
| Dates differ between list, View and Overview | Not allowed. All read the same field (UX review B5). |
| User lacks permission for the next action | Banner shows the step as "Needs [capability]" and the button is disabled with an explanation. |

### 5.5 Acceptance criteria
- **AC-E2-1** Given a Pending event, when the admin clicks its row, then the Configure form opens; after Save, the Overview opens and the row shows Done.
- **AC-E2-2** Given a draw exists, when the admin clicks Delete on the event, then the action is blocked with "A draw exists".
- **AC-E2-3** Given a draw is generated but not published, when the admin views the Scheduling card, then it is disabled with "Publish the draw first".
- **AC-E2-4** Given any Event Discipline screen, then the breadcrumb ends with that event and the title matches the last crumb.
- **AC-E2-5** Given all stages of all events are Finalized, then the tournament shows Completed.
- **AC-E2-6** Given the list is filtered by a date range, then only tournaments overlapping that range appear.

---

## 6. E3 - Participants and the ATOM pipeline

This is new design. The specs say only that athletes and teams come from AMS and that registration and roster quota sit in ATOM. The pipeline below follows the PM's instruction: **participants come from ATOM Registration through the open and closed event flow, and individuals can take part in a team event through a roster.** `[PM]` Everything not stated by the PM is `[Proposed]`.

### 6.1 Concepts
| Term | Meaning |
|---|---|
| **Registration** | ATOM record that a person or team asked to enter one Event Discipline. Owned by ATOM. |
| **Entry** | What competes. One athlete (Individual), two athletes (Pair) or a team with a roster (Team). Size rule from the Event Discipline's Participants per entry. |
| **Participant** | TMS record created from a confirmed Registration, tied to one Event Discipline. This is what draws, matches and results reference. |
| **Roster** | The list of athletes inside a team entry. A person can be in a roster without being a separate entry. |
| **Seed** | Position set by a seeding method from Rank. Output of the draw. |
| **Rank** | A number the admin gives a participant to order seeding. TMS-owned input ("Edit Rank"). |

### 6.2 Registration modes (ATOM) and how TMS reads them
| Project Registration Mode | How entries arrive in ATOM | What TMS does |
|---|---|---|
| **Open event** | Athletes or teams apply themselves, picking Sport > Gender > Category > Age Group > Event Discipline within the Project subset. | Reads entries with status Confirmed (after ATOM's own approval, if any). |
| **Closed event** | Only Invitation or Command (admin-added) registrations exist in ATOM. | Reads the same way. No self-service entries can appear. |
| Either mode | A team submits a **roster**. An **individual joins a team event only by being in a roster**; an individual cannot register alone into a Team event. | Reads the roster with each team entry. |

TMS never opens or closes registration. It shows the window and mode read-only. `[Proposed - changes Phase 1 Overview text "window editable"]` (D-5)

### 6.3 Flow
1. Registration happens in ATOM against an Event Discipline. ATOM validates: gender and age fit the Event Discipline (R9), entry size (Individual 1, Pair 2, Team at least Participants per entry, at most the ATOM quota), no duplicate in the same Event Discipline, mixed-team split (R10a), and chosen age group when several fit (R10b).
2. TMS **pulls** confirmed registrations for each Event Discipline of the tournament: on first open of the Participants tab, on a **Sync** action, and automatically on a schedule until the draw is published. (A push or event feed is better if ATOM can offer it. D-4.)
3. Each registration creates a **Participant** (status **Admitted**) in TMS with a snapshot of identity data (section 6.5).
4. The admin may **Withdraw** a participant (kept as Withdrawn, not deleted) and may **Admit** a registration that ATOM holds as Confirmed but TMS has not admitted (for example added after the last sync, or withdrawn by mistake).
5. Admin may set **Rank** per participant (Edit Rank).
6. **Build draw** reads Admitted participants only. When the draw is **published**, the participant list for that stage is frozen.
7. After publish, ATOM changes do not alter the draw. They appear as a banner "ATOM changed after publish" with the difference, for admin action (substitution rules below).

### 6.4 Functional requirements
| ID | Requirement | Pri |
|---|---|---|
| P3-E3-01 | "Teams" is renamed **Participants** everywhere. The tab, card and menu handle individuals, pairs and teams. A dedicated button opens the panel and takes no space when closed. | P0 |
| P3-E3-02 | Participants are created only from ATOM Registrations. TMS does not allow free-typed athletes or teams. | P0 |
| P3-E3-03 | TMS shows registration **source** (Open / Closed-Invitation / Closed-Command), status, and last sync time. | P1 |
| P3-E3-04 | **Sync** pulls Confirmed registrations for the Event Discipline. It is idempotent: a registration id is never imported twice. New registrations are added; withdrawn ones in ATOM are marked **Withdrawn in ATOM** and flagged for admin action. | P0 |
| P3-E3-05 | **Eligibility re-check at import** (defence in depth): gender fits the Event Discipline; age at the **age-as-of date** fits the Event Discipline's age group; entry size fits. A failure imports the participant as **Needs review** (not Admitted) with the reason. | P0 |
| P3-E3-06 | **Age-as-of date** is per Event Discipline. Lean default: the tournament Start Date of that Event Discipline (D-3). TMS shows the date used. | P0 |
| P3-E3-07 | **Admit / Withdraw** with a required reason on Withdraw. Withdraw is allowed until the draw is published. After publish, see 6.6. | P0 |
| P3-E3-08 | **Edit Rank:** a whole number >= 1, unique per Event Discipline among Admitted participants, optional. Ranked participants are seeded before unranked ones. | P0 |
| P3-E3-09 | **Roster display:** a team participant expands to show members (name, gender, age). Roster is read-only in TMS. Roster edits happen in ATOM and arrive on sync. | P1 |
| P3-E3-10 | **Participant count** and minimum-to-draw check shown on Overview (needs at least 2 entries; Leaderboard needs at least 1 heat's worth, see E8). | P0 |
| P3-E3-11 | **Row definition** (replaces placeholder "1st Seed / Football Khelo Tech 1"): seed (if any), name, organisation, and for teams the roster count. No sport name in the row. | P0 |
| P3-E3-12 | A participant who fails the age or gender check in TMS is never silently dropped. They show under **Needs review** with Admit anyway (needs elevated permission and a reason) or Reject. | P1 |

### 6.5 Data TMS stores per Participant (snapshot at admit)
| Field | Source | Notes |
|---|---|---|
| participant_id | TMS | |
| registration_id | ATOM | Unique per Event Discipline |
| event_discipline_ref | TMS | |
| entry_type | ATOM / ED | Individual, Pair, Team |
| display_name | ATOM | Athlete or team name |
| organisation | ATOM | Club, school, state |
| members[] | ATOM/AMS | athlete_id, name, gender, date_of_birth (or age at as-of date), role in roster |
| age_group_chosen | ATOM | Must equal the Event Discipline's age group |
| registration_source | ATOM | Open, Invitation, Command |
| bib | ATOM or TMS | Open, D-6 |
| rank | TMS | Edit Rank |
| status | TMS | Admitted, Needs review, Withdrawn, Withdrawn in ATOM |
| synced_at, atom_version | TMS | For change detection |

Personal data minimum: TMS keeps what scoring and display need (name, gender, age at as-of date, organisation). Date of birth is read for the check; whether TMS stores it or only the computed age is for the privacy review (D-12).

### 6.6 After the draw is published
| Change in ATOM | TMS behaviour |
|---|---|
| New registration | Not added to the published draw. Shown as "New registration after publish" for information. No late add in V1. |
| Registration withdrawn | Participant stays in the draw, flagged **Withdrawn in ATOM**. The admin records a **Walkover** or **Withdrawn** on their matches (E7). |
| Roster member replaced inside the same team | Allowed on sync if the roster still meets Participants per entry and the quota. The entry identity does not change. Audit logged. `[Proposed]` |
| Team size drops below the minimum | Banner; admin decides walkover. |

### 6.7 Edge cases
| Scenario | Behaviour |
|---|---|
| Same athlete in two Event Disciplines | Allowed (ATOM rule: duplicate is per Event Discipline). Scheduling conflict check is a scheduling concern. |
| Athlete in two teams of the same Event Discipline | Blocked in ATOM. If it still arrives, TMS marks both Needs review. |
| Overlapping age groups, athlete fits U14 and U17 | TMS uses the age group on the registration. It never re-decides. If it differs from the Event Discipline, Needs review. |
| Athlete turns the next age after the as-of date | No effect. The as-of date decides. |
| Team of 4 in a Mixed event has 4 men | ATOM blocks (R10a). TMS re-checks and flags. |
| Closed event, someone self-registers | Not possible in ATOM. If a record appears with source unknown, Needs review. |
| ATOM unavailable on Sync | Last good data stays. Banner "Sync failed at [time]. Showing data from [time]." No partial import: a failed sync changes nothing. |
| Duplicate Rank | Save blocked: "Rank 3 is already used by [name]". |
| Zero participants at draw time | Draw cannot be built. Message names the count needed. |
| Registration changes while admin is building the draw | Draw builder reads a snapshot taken when "Build draw" starts. A later sync adds a banner only. |
| Weigh-in or physical check | Out of scope (OF4). Only the declared weight category is used. |

### 6.8 Acceptance criteria
- **AC-E3-1** Given a Project in Open mode with 12 Confirmed registrations in ATOM, when the admin opens Participants, then 12 participants are listed with source Open.
- **AC-E3-2** Given a Closed-mode Project with 8 Invitation registrations, then 8 participants are listed with source Invitation and no self-registered entries exist.
- **AC-E3-3** Given a Team event with Participants per entry = 5 and a team roster of 4, then the team is Needs review with reason "Roster below 5". (If ATOM blocks this earlier, the case never arrives. Test with an injected record.)
- **AC-E3-4** Given Sync runs twice with no ATOM change, then the participant count is unchanged.
- **AC-E3-5** Given a participant is Withdrawn before publish, when the draw is built, then the participant is not in it.
- **AC-E3-6** Given the draw is published, when ATOM adds a registration, then the draw is unchanged and a banner reports the new registration.
- **AC-E3-7** Given Rank 2 is assigned, when the admin assigns Rank 2 to another participant, then the save is blocked.
- **AC-E3-8** Given an athlete's age at the as-of date is outside the Event Discipline's age group, then the participant imports as Needs review.
- **AC-E3-9** Given ATOM is unreachable, when Sync is clicked, then no record changes and the banner shows the last good sync time.

---

## 7. E4 - Stages, formats and draws

### 7.1 Model
`Event Discipline > Stage (max 2) > Round > Match`. Stage 1 formats: Single Elimination, Round Robin, Leaderboard. Stage 2 formats: **Single Elimination only** (Round Robin and Leaderboard cannot be Stage 2). Format list is filtered by Nature. `[Spec]`

| Nature | Formats offered |
|---|---|
| Whole field (B5), Best of attempts (B3, V1 single group) | Leaderboard |
| B3 | Also Elimination and Round Robin (head-to-head: best valid attempt) |
| B1, B2 (two-sided) | Single Elimination, Round Robin, Round Robin + Elimination |
| B4, B6 | Leaderboard only (not built in Phase 3) |

### 7.2 Functional requirements
| ID | Requirement | Pri |
|---|---|---|
| P3-E4-01 | A Stage has: name, format, settings, status (Draft, Active, Completed, Results Published, Finalized). Max 2 stages. Stage 2 cannot exist without Stage 1. | P0 |
| P3-E4-02 | **Format list filtered by the Event Discipline's Nature** (G-2). Illegal formats are never offered. | P0 |
| P3-E4-03 | **Edit draw before publish:** format settings stay editable after a format is chosen, until publish. Tooltip says "before you publish the draw" (not "before scoring"). | P0 |
| P3-E4-04 | **Allocation / seeding methods:** Random; Seeded (by Rank); **Random + Seeding** (seeded participants placed first, the rest at random). Custom seeding and Ranking Based are **removed** from the options. See D-8 for the conflict with older specs. | P0 |
| P3-E4-05 | **Seeded / Random labels** on each participant in fixtures show how the spot was assigned. | P2 |
| P3-E4-06 | **Seed placement is fixed by method.** One slot map. No manual drag. Same input gives the same draw. Canonical 8-slot order: 1v8, 4v5, 2v7, 3v6. | P0 |
| P3-E4-07 | **Single Elimination:** draw size is the next power of two at or above the participant count; byes fill the gap and go to the top seeds; optional **Bronze match** from the semi-final losers; round names editable by the admin. | P0 |
| P3-E4-08 | **Elimination tiebreaker rule:** setting for how a level score is settled. In V1 a knockout never ends level, so the setting is the "Decided by" path (7.5). For a level B2 match (even number of games), it is always settled by one extra game (P3-E7-17) and the manual path does not apply. Elimination never allows a draw. | P0 |
| P3-E4-09 | **Round Robin settings:** number of groups, group size, play count (single or double), allocation method, qualification (top N per group), **Allow Draw** (for a B2 template, shown only when the number of games is even; otherwise hidden), **points for Win / Draw / Loss** (integers >= 0, start empty, Win > Draw >= Loss, Draw field appears only when Allow Draw = Yes), **Bye Points** (None default, or Winner Credit). | P0 |
| P3-E4-10 | **Round Robin groups must be equal in size.** If participants do not split evenly, the builder blocks and says how to fix it (change group count or participants). Mixed sizes are Backlog. | P0 |
| P3-E4-11 | **Odd-sized groups** use the circle method and a **bye schedule**: one participant rests each round. Show a plain preview ("1 team rests each round") and a bye preview before publish. | P0 |
| P3-E4-12 | **Round navigation** inside a draw: quick jump between rounds, and between groups for Round Robin. | P1 |
| P3-E4-13 | **Publish draw** is one action. It locks the draw, creates every match (all rounds), fills later elimination slots as "Winner of Match X", moves the stage to **Active**, and enables scheduling. No per-round publish. | P0 |
| P3-E4-14 | **Public on Website** toggle is disabled until the draw is published. | P1 |
| P3-E4-15 | **Add Stage 2** from the Overview or Draws tab. It can be configured while Stage 1 is in any state, but its bracket is generated only when Stage 1 is **Finalized**. The control is shown locked with its reason until then. | P0 |
| P3-E4-16 | **Stage 2 participants** are derived from Stage 1 qualification. No manual add. | P0 |
| P3-E4-17 | **Qualifier count is not a power of two:** bracket size is the next power of two; byes go to the best Stage 1 finishers by final Stage 1 position. No wildcards in V1. (D-4a) | P1 `[Proposed]` |
| P3-E4-18 | **Stage 1 lock:** once the Stage 2 bracket is generated, Stage 1 qualification rules and standings lock (VAL-CF-4). A later change to Stage 1 results shows "Stage 1 results have changed. Regenerate Stage 2?". If Stage 2 has any published result, regeneration is blocked and needs an elevated, reasoned decision (D-4b). | P1 |
| P3-E4-19 | A stage never shows "Stage 3", and no "add a draw any time" control. | P0 |
| P3-E4-20 | Participant rows follow section 6.4 (row definition), not placeholder text. Empty-state copy uses the draw's own name ("Configure them to proceed with the Round Robin draw"). | P1 |

### 7.3 Logic - draw build and publish
```
Build draw:
  inputs  = Admitted participants (snapshot), stage settings, Nature, ranks
  validate: count >= minimum for the format; settings complete; format legal for Nature
  place   : seeded first by Rank order per method; rest random (seeded RNG, seed stored)
  output  : draft draw (editable)
Publish draw:
  lock draw + store participant snapshot + store RNG seed
  create Rounds and Matches (shells with participant slots; later knockout slots = "Winner of Match X")
  mark structural byes (is_structural_bye) - they never carry a result
  stage: Draft -> Active
```
The random seed is stored so "Random" is reproducible for audit.

### 7.4 Stage lifecycle `[Spec]`
| Transition | Trigger | Who |
|---|---|---|
| Draft -> Active | Draw published | Admin |
| Active -> Completed | Every required match is Completed (byes excluded) | System |
| Completed -> Results Published | Admin clicks **Publish Results** (enabled only when Completed) | Admin, elevated |
| Results Published -> Finalized | Admin clicks **Finalize Stage** | Admin, elevated |

Stage 2 generation is offered only at Finalized. Finalized alone does not freeze amendment. VAL-CF-4 does.

### 7.5 Edge cases
| Scenario | Behaviour |
|---|---|
| Participant count is not a power of two (Single Elimination) | Byes added; shown in the preview. |
| Count is 2 | Single match (Final). No Round of 16 label. Round names derive from the draw size (an 8-slot draw is not "Round of 16"). |
| Seeded count exceeds draw size | Only ranked participants up to the draw size are seeded; the rest are rejected with a message. |
| Fewer ranked participants than seeds requested | Seeded placed first, others random. |
| Same Rank used for two participants | Blocked at Edit Rank (E3). |
| Participant withdraws after Build, before Publish | Rebuild required. Banner "Participants changed. Rebuild the draw." Publish blocked until rebuilt. |
| Participant withdraws after Publish | Walkover on their matches (E7). The draw does not change. |
| Round Robin with Bye Points and unequal groups | Blocked by P3-E4-10. |
| Stage 1 Round Robin, 5 qualifiers into an 8-draw | 3 byes go to the best 3 Stage 1 finishers. Bronze match unaffected. |
| Stage 2 configured, Stage 1 never finalized | Stage 2 stays Draft. Tournament can be Cancelled or Stage 1 Finalized. No auto-timeout (SL-2 open). |
| Admin re-opens format after choosing Elimination to switch to Round Robin before publish | Allowed. Settings reset with a confirm. |
| Round Robin participant count below 3 | Blocked ("Round Robin needs at least 3 participants"). `[Proposed]` |

### 7.6 Acceptance criteria
- **AC-E4-1** Given a B5 Event Discipline, when the admin chooses a format, then only Leaderboard is offered.
- **AC-E4-2** Given 11 participants and Single Elimination, then draw size is 16, 5 byes go to seeds 1-5, and the first-round order is 1v16, 8v9, and so on from the slot map.
- **AC-E4-3** Given a draft draw, when the admin changes the seeding method, then the draw rebuilds; after publish the same control is read-only.
- **AC-E4-4** Given Allow Draw is No, then the Draw points field is hidden. Given a B2 template with an odd number of games, then Allow Draw is hidden. Given an even number, then Allow Draw is shown.
- **AC-E4-5** Given 10 participants, 3 groups requested, then Build is blocked with options to change groups.
- **AC-E4-6** Given a published draw, then every match exists, later knockout slots read "Winner of Match 3", and the stage is Active.
- **AC-E4-7** Given Stage 1 is Finalized with 5 qualifiers, when the admin generates Stage 2, then an 8-bracket is created with 3 byes.
- **AC-E4-8** Given Stage 1 is not Finalized, then "Generate Stage 2" is locked with the reason.
- **AC-E4-9** Given the same inputs and the same stored seed, then the same draw is produced.
- **AC-E4-10** Given the draw is unpublished, then "Public on Website" is disabled.

---

## 8. E5 - Matches and scheduling enhancements

### 8.1 Age category on matches `[PM, resolved]`
**A match inherits its age group from its Event Discipline. It has no age field of its own.** The age group is shown as read-only context (card header, filters, detail) and is part of the Event Discipline snapshot. Matches are generated from the published draw. There is no manual "create match" action in Phase 3.

### 8.2 Functional requirements
| ID | Requirement | Pri |
|---|---|---|
| P3-E5-01 | Match list: Round Robin grouped by group and round; knockout by round. | P0 |
| P3-E5-02 | **Match name** is a stable code: "Group A - Round 1 - Match 2". Never the same label on every card. | P0 |
| P3-E5-03 | A match has **one date, one start time**, optional court/venue (from FMS). No date range, no six-hour window. | P0 |
| P3-E5-04 | **Match display states** (cards and one filter with counts, all states shown): **Draft, Not scheduled, Scheduled, Completed, Overdue**, defined in 8.3. Status is shown by colour **and** an icon with text. | P0 |
| P3-E5-05 | **Scoring opens from the Matches screen.** A scorer can start scoring a match without leaving the page. If the match has no schedule, scheduling is an inline step, not a dead end. | P0 |
| P3-E5-06 | Venue is set once at Event Discipline Configure and inherited by matches. A match can override court and time. The scheduling modal shows the inherited venue and does not ask for it again. | P1 |
| P3-E5-07 | **Scheduling** (card on Overview): venue, court, time slot from FMS; average match duration, gap between matches, operating hours; conflict detection (same court, same participant). Requires a published draw. Never mutates the draw. | P0 |
| P3-E5-08 | **Officials** assignment is editable at any time. | P1 |
| P3-E5-09 | Match note field only if the product owns it. Otherwise remove "Lorem ipsum" notes. (D-13) | P2 |

### 8.3 Logic - match status
Stored: **Result Status** (Draft, Published, Amended) is primary. **Match Status** is derived: Scheduled -> Completed, and becomes Completed the moment Result Status = Published. `[Spec]` The five display states are derived from these plus schedule data. `[Proposed - to confirm, D-14]`

| Display state | Rule |
|---|---|
| Not scheduled | No date/time assigned, and no result |
| Scheduled | Date/time assigned, no published result, date not passed |
| Overdue | Scheduled time has passed with no published result |
| Draft | A result has been saved as Draft but not published |
| Completed | Result Status = Published (or Amended) |

Cancelled and "In progress" are not Phase 3 states. Structural byes show no status and never count toward the stage Completed rollup.

### 8.4 Edge cases
| Scenario | Behaviour |
|---|---|
| Two matches on one court at the same time | Conflict message on save, blocking. |
| Same participant in two matches at the same time | Conflict message, blocking. |
| Rest time between a participant's matches too short | Warning, not block. `[Proposed]` |
| Match scheduled outside the Event Discipline's Start/End dates | Blocked. |
| Match whose participant is "Winner of Match X" (unresolved) | Can be scheduled. Names appear on publish of the feeder. |
| Admin changes the Event Discipline venue after matches are scheduled | New matches inherit; already scheduled matches keep theirs. |
| Match date changes after publish | Goes via the rescheduling flow (Backlog). In Phase 3 the date is editable on an unscored match with an audit entry. `[Proposed]` |

### 8.5 Acceptance criteria
- **AC-E5-1** Given a published draw, then every match shows the Event Discipline's age group read-only and no age field is editable.
- **AC-E5-2** Given an unscheduled match, when the scorer clicks Score, then a modal asks for date/time and then opens scoring.
- **AC-E5-3** Given a Scheduled match whose time has passed with no result, then it shows Overdue with an icon and label.
- **AC-E5-4** Given two matches on Court 1 at 10:00, then saving the second is blocked with the conflict named.
- **AC-E5-5** Given a Round Robin group, then no two match cards in it share the same name.

---

## 9. E6 - Scoring Template Library

### 9.1 Scope
Confirmed axis combinations only: **Axis A: Points (A1), Time (A2), Distance (A3), Mass (A4), Count (A5). Axis B: Single value (B1), Nested units (B2), Whole field (B5), Best of attempts (B3, locked 2026-12-11).** A1-A5 with B1, B2, B5 and B3 follow the legal-pairing table. Not in scope: A6, A7, B4, B6, B7. `[Spec]`

### 9.2 Functional requirements
| ID | Requirement | Pri |
|---|---|---|
| P3-E6-01 | **Template Library list:** filter by sport and Nature, status Draft/Active, shows direction, precision, in-use count. Name is "Template Library". | P0 |
| P3-E6-02 | **Stepper (3 steps):** 1 Nature, 2 Configure, 3 Review. Linear; completed steps clickable; Next disabled until valid; inline errors with icon + text and focus on the first error; autosave Draft on Next; unsaved-changes guard on Back/Cancel. | P0 |
| P3-E6-03 | **Step 1:** Template name (3-60 chars, unique within the Nature), Sport, Event Discipline. Choosing the Event Discipline reveals the read-only Nature label. No axis picker. | P0 |
| P3-E6-04 | **Step 2 Block A (what is measured)** follows the table in 9.3. | P0 |
| P3-E6-05 | **Step 2 Block B (how values add up)** follows 9.4 for B1, B2, B5, B3. The form is a pure function of the Nature. | P0 |
| P3-E6-06 | **Step 3 Review:** left, a plain-English summary of every setting (generated from stored values, direction in words). Right, **Example match summary** (read-only, badged "Sample", built from saved values; display only, not an Activate gate). | P0 |
| P3-E6-07 | **Save as Draft** always enabled. **Activate** enabled only when every step is valid. Draft templates never appear in the Assign picker. | P0 |
| P3-E6-08 | **Rule source and dry run are not built.** (Dropped 2026-12-16.) | P0 |
| P3-E6-09 | **Assign to event:** at Configure of an Event Discipline, pick an Active template of the same Nature. One template has one Nature. Bulk assignment across Event Disciplines is allowed only when they share a Nature. | P0 |
| P3-E6-10 | **Freeze:** the template is **copied onto the stage** when the stage goes Active. Library edits never change a running stage. Template assignment can change until the first published result in that stage (D-3a). | P0 `[Proposed]` |
| P3-E6-11 | A template in use cannot be deleted. It can be deactivated (no new assignments). Editing an Active template used by an event creates no change to that event (copy). Versioning is Backlog. | P0 |
| P3-E6-12 | **Tags** feed nothing in Phase 3. Remove them from the UI, or keep them as a free label with no consumer (D-15). | P2 |
| P3-E6-13 | Template creation entry point (Library vs tournament scope, who may create, versioning) is Backlog. In Phase 3 templates are created in the Template Library by users with the create permission. | P1 |
| P3-E6-14 | **Fouls and statuses (B5 and B3):** the Configure step lists DNS, DNF and DQ, which the admin ticks as the sport uses them, plus **Create New Status**. Each status has a code, a name (both unique in the template) and a **Level**: Participant, or Attempt (B3 only). An attempt-level foul only cancels that attempt and has no Result, Marks or advance setting. | P0 |
| P3-E6-15 | **Participant-level settings** (all required, nothing pre-selected): **Result** = Unranked, Ranked last, or Keep best valid result so far (B3 only, not for DNS). **Marks** = Keep or Void (hidden for DNS; locked to Keep for Keep best valid result so far). **Eligible to advance** = Yes or No, locked to No when Result is Unranked and always for DNS and DQ. | P0 |
| P3-E6-16 | The status line under each status is generated from the chosen values and shows "not set" only for a value that is missing. The "No status is active yet" message shows only when none is ticked. | P1 |

### 9.3 Block A - what is measured
| Axis A | Admin fields | Fixed |
|---|---|---|
| A1 Points | Metric label (1-30 chars, required) | Higher wins; whole number |
| A2 Time | Metric label; format and precision (seconds, min:s, h:min:s x whole/hundredths/thousandths) | **Lower wins** |
| A3 Distance | Metric label; unit and precision (m 2dp, m 1dp, cm whole, mm whole) | Higher wins |
| A4 Mass | Metric label; precision (whole, 0.5, 0.1 kg) | kg; higher wins |
| A5 Count | Metric label; **Direction**, required, no default (More is better / Fewer is better) | Whole number |

### 9.4 Block B - how values add up
| Axis B | Fields | Notes |
|---|---|---|
| **B1 Single value** | Timed? (Yes/No, shown only when Axis A = Points). If Yes: period name, number of periods (>= 1), period length (optional, display only) | Timed = Yes: per-period scores; final = sum. A level score is handled in E7. |
| **B2 Nested units** | Unit name; **Number of games** N (>= 1, odd or even); target X; win-by Y (>= 1, required); optional cap Z (>= X); "Deciding unit differs" (only when N >= 2) with X', Y', Z' | A unit is legal when the winner scores exactly min(max(X, loser + Y), Z). Live preview of valid/invalid scores. A single unit never ends level. A side wins the match once it has won more than half of N. Only an even N can end level (P3-E7-17); no extra setting is needed for it. The deciding rules apply to game N when N is odd, and to the extra game when N is even. Written as plain sentences. |
| **B5 Whole field** | 0 to 2 tie-break values (label 1-30 chars, direction required) | Everyone gets one value; ranked by Block A direction; equal values share a place (1, 1, 3). Fouls and statuses are set in the template (P3-E6-14). |
| **B3 Best of attempts** | Attempts per athlete (>= 1); optional "After A attempts, the best M get X more attempts" (M >= 2, N > A) | Best valid attempt counts. Built-in attempt-level: Foul, Pass, No mark. Fouls and statuses are set in the template (P3-E6-14). Extra attempts apply only in the final round of a Leaderboard. Every attempt is recorded. |

### 9.5 Edge cases
| Scenario | Behaviour |
|---|---|
| Admin enters X = 21, Y = 2, Z = 30 | Valid. Preview shows 21-19 valid, 22-20 valid, 30-29 valid, 21-20 invalid. |
| Z < X | Blocked inline. |
| Admin picks A5 and leaves Direction empty | Next stays blocked. |
| Template name duplicates one in the same Nature | Blocked. |
| Event Discipline's Nature differs from template's Nature | Not listed in Assign. |
| Uncommon but legal pairing (for example A3 x B1) | Form generates with a one-line "Uncommon combination" note. |
| Illegal pairing | Never offered. Enforced in the Library only. |
| Template deactivated while assigned | Existing events keep it. No new assignments. |
| Nature field label shows axis codes | Not allowed outside tooltips. |
| Wrong Nature shown (for example Swimming as Points x Nested units) | Data defect. Show the Library's value; never infer. |

### 9.6 Acceptance criteria
- **AC-E6-1** Given A2 x B5, then Step 2 shows Metric label and Format/precision, a Tie-break values block with 0-2 entries, and no direction control.
- **AC-E6-2** Given B2 with N=3, X=25, Y=2, Z=30, deciding unit differs X'=15, then the live preview lists valid and invalid unit scores and the Review text matches the stored values.
- **AC-E6-3** Given a Draft template, then it is absent from the Assign picker.
- **AC-E6-4** Given every step is valid, when Activate is clicked, then the template becomes Active; the Example match summary is shown but does not block Activate.
- **AC-E6-5** Given a stage is Active, when a Library template is edited, then the stage's copy is unchanged.
- **AC-E6-6** Given a template is used by an event, when Delete is clicked, then the action is blocked and the events are listed.
- **AC-E6-7** Given A5 and no Direction, then Next is disabled and the error names the field.
- **AC-E6-8** Given a B5 template, then Keep best valid result so far and the Attempt level are not offered.
- **AC-E6-9** Given a status with Result = Unranked, then Eligible to advance is No and read-only.
- **AC-E6-10** Given an active status with no Result chosen, then Activate is blocked and the error names the status.

---

## 10. E7 - Score entry, results and advancement

### 10.1 Flow
Matches tab > Score > entry screen (drawer) > save as **Draft** > **Publish Result** > winner or ranks written > next round filled (knockout) or standings updated (Round Robin) > match Completed > stage rollup. `[Spec]`

### 10.2 Functional requirements
| ID | Requirement | Pri |
|---|---|---|
| P3-E7-01 | **One entry frame, a body per Axis B.** Frame order: Result Type, axis body (only when Result Type = Played), live outcome strip, actions. | P0 |
| P3-E7-02 | **Result Type** values: Played, Walkover, Retired, Disqualified, No Result, Admin Decision. Each with a Reason Code. Non-played results are one consistent handling for every template. | P0 |
| P3-E7-03 | **B1 body:** one numeric field per side (a per-period grid when Timed = Yes). The winner is derived with the Nature's direction. | P0 |
| P3-E7-04 | **B2 body:** one row per unit (Set 1, Set 2...), two score boxes. Illegal scores are rejected inline with the rule that failed. A legal row auto-advances to the next. Rows stop as soon as a side has won more than half of the N games; remaining rows are disabled. The deciding unit is derived, never marked. | P0 |
| P3-E7-05 | **B5 body:** one row per participant: name, value box at the template's precision, status menu (the template's participant-level statuses). Marks = Void clears and disables the value; Keep leaves it open (10.6). **Rank updates live**, marked "Preview", official only on Publish. | P0 |
| P3-E7-06 | **B3 body:** attempt rows per athlete, each a value, Foul/Pass/No mark or a template attempt-level foul; the system takes the best valid attempt. A participant-level status is chosen per athlete and applied as set in the template. | P0 |
| P3-E7-07 | **Inputs** are numeric text inputs at the template's range and precision, not steppers. Tab moves to the next field. Errors appear inline with the rule. | P0 |
| P3-E7-08 | **Level score (two-sided):** if the stage allows draws, it publishes as a draw. If not, a required **Winner** select appears with an optional "Decided by" note (max 40 chars). No scores for the decider. Audit: "winner set manually on a level score". Publish is blocked until a winner exists (or a draw is legal). Elimination never allows a draw. | P0 |
| P3-E7-17 | **B2 level match (even N):** when all N games are entered and each side has won half, P3-E7-08 does not apply (no manual Winner select). The scoring screen shows **Play extra game** and, only if the stage's draw rule allows draws, **End as draw**. Knockout and no-draw stages show Play extra game only. Play extra game opens one more row using the deciding game rules if the template has them, otherwise the normal game rules; its winner wins the match (for example 3-2, "Decided by extra game"). End as draw publishes, for example, 2-2 "Draw" and both sides get the stage's Draw points. Publish is blocked until one of the two is completed. The choice can be changed while the result is a Draft; after Publish it changes only through Amend. | P0 |
| P3-E7-09 | **Publish Result** writes a normalized **Match Outcome** (winner, per-participant outcome, units_won, score_for, score_against, margin with direction, counts_as_played, version, published_at, published_by) and the sport-specific score payload. Downstream reads the Outcome only. | P0 |
| P3-E7-10 | **Draft = the live score.** There is one Publish action. "Publish Result" means this action only. | P0 |
| P3-E7-11 | **Advancement:** on Publish, the winner is written into the next slot automatically (fixed bracket). Round Robin updates the live standings. Leaderboard follows heat rules (E8). Terminal-round publish is not special-cased. | P0 |
| P3-E7-12 | **Amend a published result:** elevated permission, required reason, **impact preview** (which later matches, ranks or qualifiers change), full audit. Changes flow to later rounds. There is **no Unpublish state.** | P1 |
| P3-E7-13 | **Edit lock** is stage-based: results can be amended until the Stage 2 bracket is generated (VAL-CF-4) or the stage is Finalized and Stage 2 exists. Not "until the last day of the tournament". | P1 |
| P3-E7-14 | **Walkover / Retired / Disqualified** in Round Robin: no score entered; the match counts as played for standings. Rules for Retired partial scores are open (D-16). In Elimination the opponent advances. | P1 `[Proposed]` |
| P3-E7-15 | Banners: "In progress" appears only after the first value is entered. Retired/Walkover reachable from the Result Type list in the frame. | P2 |
| P3-E7-16 | Scoring text is **generated from stored template values**: "Best of 3: first to win 2 games", or for an even number "4 games: first to win 3; 2-2 is level". Never hard-coded "25 points" or "Best of 5". | P0 |

### 10.3 Logic - outcome and advancement
```
Publish(match):
  validate: required inputs present; B2 unit scores legal; level-score decision present if needed (level B2: extra game row or End as draw)
  derive  : winner / draw / ranks using the snapshot template's Nature and direction
  write   : Match Outcome + payload; Result Status = Published
  match   : Match Status = Completed
  advance : Elimination fixed bracket -> write winner into the next slot ("Winner of Match X")
            Round Robin           -> full standings recompute (never incremental)
            Leaderboard           -> heat rules (E8)
  stage   : if every required match Completed -> stage Active -> Completed (system)
```
- **Direction:** margin = own minus opponent for higher-wins; reverse for lower-wins; A5 follows the chosen direction.
- **Comparator** comes from the Nature snapshot. The engine never knows the sport name.
- **Re-seeding between rounds** (if the draw setting exists) generates the next round only when every match in the current round is Published. In Phase 3 the fixed bracket is the default. Re-seeding behaviour is as in the elimination spec. `[Spec]`

### 10.4 Edge cases
| Scenario | Behaviour |
|---|---|
| B2 score 21-20 with win-by 2 | Rejected inline: "Winner must lead by 2". |
| B2 unit at cap | Legal exactly at Z. |
| B2 one side has won more than half (2-0 of 3, 3-0 of 4) | Match is decided; remaining games are not played. |
| B2 extra game cannot be played (for example injury) | Record Result Type Walkover or Retired; the other side gets the win. (D-22) `[Proposed]` |
| B2 Amend makes a level match no longer level, or the reverse | The extra game row or draw choice is cleared or asked for again before re-publish. |
| All B5 participants DNS | Publish allowed with every row a status; no ranks. Stage still completes. `[Proposed]` |
| Keep best valid result so far, but no valid attempt | The athlete becomes Unranked and is not eligible to advance. (D-24) `[Proposed]` |
| Several athletes with a Ranked last status | They share the last place. |
| B5 publish with an empty row | Blocked: "Every participant needs a value or a status". |
| Tie at a medal place, last qualifying place or seeding position (B5) | Publish is blocked until the scorer sets the order and an optional "Decided by" note. Other ties share the place. |
| Winner withdrawn before the next match | Walkover for the next match; next slot advances their opponent. |
| Amend changes a winner whose next match is already played | Impact preview lists the played match. Amend requires the reason and re-publishes later matches as Amended; downstream scores are kept but flagged for review. Invalidation scope for already-played later matches is open (D-17). |
| Result entered twice by two users | Last Draft wins; Publish locks with an optimistic version check. The second publisher sees "Result changed by [name]". |
| Matches Completed but a Round Robin tie at a qualifying place remains | Publish Results blocked until the order is set (D-18). |
| Scorer without publish permission | Save Draft only; Publish disabled with the reason. |

### 10.5 Acceptance criteria
- **AC-E7-1** Given a B2 template (N=3, X=21, Y=2, Z=30), when a scorer enters Set 1 as 21-19, then the row is accepted and Set 2 opens; entering 21-20 is rejected with the rule.
- **AC-E7-2** Given a level B1 score in Elimination, then Publish is disabled until a Winner is chosen; the audit entry reads "winner set manually on a level score".
- **AC-E7-3** Given a B5 100m with times 10.20, 10.20, 10.35 and one DNF, then ranks preview 1, 1, 3 and the DNF is listed unranked at the bottom; ranks become official only after Publish.
- **AC-E7-12** Given a B3 status set to Keep best valid result so far, when an athlete with a best of 7.20 is given it after 3 attempts, then the athlete is ranked on 7.20 and no further attempts are required; the empty boxes stay open.
- **AC-E7-13** Given a status with Marks = Void, when it is applied, then the athlete's marks do not count and are not used for ranking or countback.
- **AC-E7-4** Given Match 1 is published, then the winner appears in the next slot with no admin action.
- **AC-E7-5** Given a published match, when a user without the amend permission opens it, then Amend is not available.
- **AC-E7-6** Given an amended result that changes a downstream participant, then the impact preview lists affected matches before the user confirms.
- **AC-E7-7** Given Result Type = Walkover, then the axis body is hidden and the match publishes with no score.
- **AC-E7-8** Given a template with 3 games, then the entry screen and Review text show "best of 3, first to win 2".
- **AC-E7-9** Given 4 games in Elimination and games 2-2, then only Play extra game is offered and Publish is disabled until the extra game is entered.
- **AC-E7-10** Given 4 games in a stage that allows draws and games 2-2, then Play extra game and End as draw are offered; End as draw gives each side the Draw points.
- **AC-E7-11** Given 4 games and one side wins 3, then the match is decided, the remaining row is disabled and neither button appears.

### 10.6 Statuses on the scoring screen (B5 and B3)

**Two levels.** An **athlete-level** status (Status/Fouls column) acts on the whole row and the rank. An **attempt-level** foul (under each value box, B3 only) acts on that one attempt.

| ID | Requirement | Pri |
|---|---|---|
| P3-E7-18 | **Attempt level (B3):** Foul, Pass, No mark or a template attempt-level foul clears and disables that one value box. The athlete status stays as it was. With no valid attempt the athlete gets no place. | P0 |
| P3-E7-19 | **Athlete level:** the status list comes from the template and each entry shows its Result and Marks setting. The scorer picks only the status; the effect applies from the template. | P0 |
| P3-E7-20 | **Statuses that keep marks** (Keep best valid result so far, Ranked last + Keep, Unranked + Keep): entered attempts stay editable, including ones marked Foul or Pass. Empty attempts stay **open and optional**, show the status code as hint text and keep the attempt dropdown. Order of entry does not matter: the status may be picked before any score. `[PM 2026-12-28]` | P0 |
| P3-E7-21 | **Marks = Void** (Ranked last + Void, Unranked + Void) and **DNS**: every value box and attempt dropdown is cleared and locked. | P0 |
| P3-E7-22 | **Whole field (B5):** the same rules apply to the single value box. Keep: editable and optional. Void: cleared and locked. `[Proposed]` | P0 |
| P3-E7-23 | **Publish:** an athlete with a status needs no value in any box. | P0 |

**Cases** (B3; the codes are examples of template statuses)

| Template setting | Example | Entered attempts | Empty attempts | Rank | Eligible to advance |
|---|---|---|---|---|---|
| Keep best valid result so far | RET | Editable | Open, optional | Normal, on the best valid attempt entered | Yes or No (template) |
| Ranked last + Keep | DNF | Editable | Open, optional | Shared last place | Yes or No (DNF); No for DQ |
| Ranked last + Void | TV | Cleared, locked | Locked | Shared last place | Yes or No (template) |
| Unranked + Keep | NC | Editable | Open, optional | No place | No |
| Unranked + Void | DQ | Cleared, locked | Locked | No place | No |
| DNS (Marks hidden) | DNS | Locked | Locked | From the template's Result | No |

In B5, Keep and Void never change the rank: each athlete has one value and all Ranked last athletes share one place. Marks only decides whether the value stays shown and recorded.

**Acceptance criteria**
- **AC-E7-14** Given no attempt is entered, when the scorer picks a Keep best valid result status, then all attempt boxes stay open and a value typed afterwards ranks the athlete.
- **AC-E7-15** Given two entered attempts, when a Keep status is picked, then both stay editable and the remaining boxes show the status code and are not required to publish.
- **AC-E7-16** Given a Void status is picked, then all values clear, every box locks and the published result shows a dash for each.
- **AC-E7-17** Given one attempt is marked Foul, then only that box is disabled and the athlete status is unchanged.

---

## 11. E8, E9 - Leaderboard format and Standings

### 11.1 Leaderboard (E8)
| ID | Requirement | Pri |
|---|---|---|
| P3-E8-01 | Leaderboard is the format for whole-field events (B5) and also legal for B3. One result per participant, ranked as a field. | P0 |
| P3-E8-02 | **Heats:** a **Heat Capacity** setting replaces the old power-of-two divisor. Participants are split into heats by Rank/Seed then random. Each heat shows lane or start position if in scope (D-19). | P0 |
| P3-E8-03 | Qualification and final are **rounds inside one Leaderboard stage** in V1. A Leaderboard cannot be Stage 2. | P0 |
| P3-E8-04 | **Heat-to-heat advancement** per the Field Format spec. A tie at the qualifying cut follows the stage setting: **Advance all tied** or **Resolve manually**. | P0 |
| P3-E8-05 | Ranking: B5 by direction; equal values share a place (1, 1, 3); participant statuses follow their Result setting: Ranked last share the last place below all ranked athletes; Unranked are listed below them with no place; Keep best valid result so far ranks on that mark. B3: best valid attempt, then countback if the stage setting "Break ties by next-best attempt" = Yes; still level = shared place (including first place) with options **Tie stands / Set order + note / Create play-off**. | P0 |
| P3-E8-06 | **Play-off** is an option on a tie, never preconfigured: 2 athletes = one match, 3 or more = elimination with byes; attached to the same stage; orders only the tied athletes; the stage cannot Finalize until it is done. | P2 (Backlog for 3+, Spec for 2) |
| P3-E8-07 | Scoring table: freeze Rank, Name, BIB, Status and Best; only attempt columns scroll sideways. | P1 |
| P3-E8-08 | Edit Result for Leaderboard is a per-participant table with Amend and reason, not the two-sided drawer. | P0 |
| P3-E8-09 | A 100m shows B5 (one value) and never B3 attempt columns. Samples and screens are separate for B5 and B3. | P0 |

Edge cases: 16 athletes with heat capacity 8 = 2 heats then a Final round. Fewer athletes than one heat = one heat. Heats of unequal size are legal for Leaderboard (capacity is a maximum). A DQ after publish goes through Amend. A heat with all DNS is Completed.

Acceptance: **AC-E8-1** Given 16 athletes, capacity 8, then two heats of 8 are created. **AC-E8-2** Given B3 with countback = No, two athletes with the same best share place 1. **AC-E8-3** Given a Tied qualifying cut = Advance all tied, then every tied athlete moves on and the next round's field is larger.

### 11.2 Standings (E9) - design pending
Designer marks Standings "On hold - need data". Logic is specified here so development can build when the screen is ready (D-7).

| ID | Requirement | Pri |
|---|---|---|
| P3-E9-01 | Round Robin group standings recompute **in full** on every publish or amend. | P0 |
| P3-E9-02 | Columns are **built from the format and template**, not hard-coded: Played, Won, Drawn (only when draws allowed), Lost, Score for, Score against, Difference, Points; B2 adds Units won and Units difference. The score label comes from the template's metric label (not "Goals"). | P0 |
| P3-E9-03 | **Tie order (fixed):** Points, then head-to-head mini-table among the tied, then score difference, then score for. B2: units difference, then score difference, then score for. Metric direction follows the template. Fair play and toss are **removed**. | P0 |
| P3-E9-04 | Participants still level share a rank with a **"Level"** badge. | P0 |
| P3-E9-05 | If the level tie sits at a **qualifying place**, the admin sets the order with a "Decided by" note before **Publish Results**. Publish Results is blocked until set. (D-18) | P0 `[Proposed]` |
| P3-E9-06 | The filter row is labelled "Group". The disabled Finalize button explains what enables it. A "Decided by" cell and a Status legend exist. | P1 |
| P3-E9-07 | Frames named "End Result" are renamed Standings. Elimination shows final **placements** (Champion, Runner-up, bronze), not a group table. | P1 |
| P3-E9-08 | Two extra points-table metrics the PM mentioned are unnamed. Not built until named (D-20). | - |

Edge cases: bye with Bye Points = None gives no points and no played count. Walkover counts as played. A draw in a template where draws are not allowed cannot be entered. Amend recomputes standings and re-evaluates qualifiers; if Stage 2 is already generated, the VAL-CF-5 prompt appears.
Acceptance: **AC-E9-1** Given three teams level on points after a circular result, then the mini-table orders them, and only if it is level does score difference apply. **AC-E9-2** Given a B2 template where draws are not possible, then Drawn is hidden and Units won is shown. **AC-E9-3** Given a B2 template with an even number of games and Allow Draw = Yes, then Drawn is shown.

---

## 12. Open decisions (lean defaults, all to confirm)

| ID | Question | Lean default | Blocks |
|---|---|---|---|
| D-1 | Phase 1 tournaments: map to Library or leave? | Map automatically on exact match; unmatched flagged "Needs mapping" and cannot get a template until mapped | E1, E6 |
| D-2 | Tournament status: computed or set? | Computed (5.3); Cancelled admin-set | E2 |
| D-3 | Age-as-of date for eligibility (OF3) | Event Discipline Start Date | E3 |
| D-3a | Change template on ongoing tournaments vs freeze at Stage Active | Editable until the first published result in the stage; stage keeps a copy when Active | E6 |
| D-4 | ATOM to TMS transport | Pull on open, manual Sync and scheduled sync before publish; switch to event feed if ATOM offers it | E3 |
| D-4a | Qualifiers not a power of two | Next power of two; byes to best Stage 1 finishers; no wildcards | E4 |
| D-4b | Regenerate Stage 2 after played matches | Blocked; elevated, reasoned exception only | E4 |
| D-5 | Registration window: editable in TMS? | Read-only (ATOM owns it) | E2, E3 |
| D-6 | Where does BIB come from? | ATOM if present; else TMS admin enters before Leaderboard publish | E3, E8 |
| D-7 | Standings tab in Phase 3? | Logic ships; tab shows only when the screen is built | E9 |
| D-8 | Remove Custom seeding and Ranking Based | Remove from UI. Update Elimination, Round Robin and seed-placement specs to match. Seeded = Rank order. | E4 |
| D-9 | Male/Female: label or stored value change? | Display label only; Library value unchanged | E1 |
| D-10 | In-place identity edit while Pending with zero participants | Not in Phase 3 (delete and re-add) | E1 |
| D-11 | Cancel Tournament spec | Admin-set; actions hidden except View; no data deleted | E2 |
| D-12 | Store date of birth in TMS? | Store age at as-of date only | E3 |
| D-13 | Match note field | Remove until a use exists | E5 |
| D-14 | Five display states vs two stored states | Derived display states (8.3) | E5 |
| D-15 | Template tags | Remove (no consumer) | E6 |
| D-16 | Retired partial score and walkover values (N-3) | Walkover/Retired write no score; counts as played; revisit when a template needs values | E7 |
| D-17 | Amend invalidation scope for already-played later matches | Preview and flag, do not delete scores | E7 |
| D-18 | Level tie at a qualifying place in Round Robin | Admin sets order + "Decided by" before Publish Results | E9 |
| D-19 | Lane/start position in heats | Not in Phase 3 unless the PM adds it | E8 |
| D-20 | The two extra metrics for the points table | Wait for PM to name them | E9 |
| D-21 | Mixed group sizes, Leaderboard as Stage 2, Retired/No Result as separate types | Not in Phase 3 | E4, E7 |
| D-22 | B2 extra game cannot be played | Walkover or Retired; the other side wins | E7 |
| D-23 | End as draw outside Round Robin (Leaderboard or other stage types) | Round Robin only | E4, E7 |
| D-24 | Keep best valid result so far with no valid attempt | Unranked | E7 |
| D-25 | A Void status picked by mistake, then removed: do the earlier values return? | Yes. Keep them stored and hidden until Publish | E7 |
| D-26 | Athlete with a Keep status who is in the top M: extra attempts? | None required; boxes stay open | E7 |

---

## 13. Non-functional requirements
- **Permissions:** every write action checks the capability server-side, not only in the UI.
- **Idempotence:** Sync, Publish and Amend are safe to retry.
- **Concurrency:** Publish and Amend use a version check.
- **Audit:** G-11 events are immutable.
- **Performance:** target figures are not set by the PM. Placeholders: Sync of 500 registrations under 10 seconds; standings recompute under 2 seconds for a 16-team group. `[Proposed - confirm with dev]`
- **Accessibility:** status never by colour alone; text contrast 4.5:1; visible focus; chips 12 px or larger; floating help does not cover content.
- **Responsiveness:** admin screens desktop-first. Scoring entry must work on a tablet.
- **Data isolation:** a tournament's data stays inside its parent Project.

---

## 14. Data ownership summary
| Data | Owner | TMS access | Snapshot point |
|---|---|---|---|
| Sport, Gender, Category, Age Group, Event Discipline, Nature, axis legality | Sports Library (GMS) | Read | When the Event Discipline row is saved |
| Project sport subset, Registration Mode, quota | ATOM | Read | At read |
| Registrations, rosters | ATOM | Read | At admit; stage snapshot at draw publish |
| Athlete profile | AMS | Read (through registration) | At admit |
| Venue, facility, zone, court | FMS | Read | At assignment |
| Tournament, Event Discipline row, Stage, Draw, Match, Result, Rank | TMS | Own | n/a |
| Scoring Template | TMS Template Library | Own | Copied to stage at Active |
| Medals, standings feed, reports | GMS / Reports | Downstream read | Not in Phase 3 |

### Data flow
```
Sports Library (GMS) --cascade, Nature--> [E1 Create Tournament / Configure]
ATOM Project --sport subset, mode, quota--> [E1, E3]
ATOM Registration (open | closed: invitation/command; roster for teams)
        --confirmed entries--> [E3 Participants (Admitted / Needs review / Withdrawn)]
                                      |
                              Edit Rank (TMS)
                                      v
Template Library --Active template (same Nature)--> [E4 Stage: format filtered by Nature]
                                      v
                          Build draw -> Publish draw (snapshot, RNG seed, matches created)
                                      v
FMS venues --> [E5 Schedule] --> Matches (age group inherited from the Event Discipline)
                                      v
                       [E7 Score entry per Nature body] -> Publish -> Match Outcome
                                      v
              advance next slot | standings recompute | heat advancement
                                      v
        Stage: Active -> Completed -> Results Published -> Finalized -> (Stage 2 generated)
                                      v
                  Tournament status (computed) ; feeds to GMS/Reports (later)
```

---

## 15. Traceability to the roadmap
Roadmap rows 69-84 (tab "Copy of Roadmap Phase 3") map as: 69 -> P3-E2-08/09; 70 -> P3-E2-03/05/12; 71 -> P3-E1-10; 72 -> P3-E2-15; 73 -> P3-E1-11; 74 -> P3-E4-15; 75 -> P3-E3-01/08; 76 -> P3-E4-03; 77 -> P3-E4-04; 78 -> P3-E4-05; 79 -> P3-E4-12; 80 -> P3-E4-04 and D-8; 81 -> P3-E4-09; 82 -> P3-E4-08; 83 -> P3-E5-04/05; 84 -> P3-E6-06. The full 80-row sheet was not re-read for this version. Rows outside 69-84 need mapping once the sheet is readable.

---

## Sources
- **Read in full this session:** module_tms.md; module_tms_stage_architecture.md; module_tms_sport_taxonomy_cascade.md; module_tms_tournament_listing_and_view.md; module_tms_scoring.md; module_tms_template_config_confirmed_axes_designer_handoff.md; tms_phase3_design_review.md; tms_phase3_design_review_ux.md; tms_phase3_feature_list_draft.md; tms_phase2_5_roadmap_rows_to_add.tsv; module_tms_sports_library_flow_v2.md (sections 5-8 and grep of the rest).
- **Read by search only (rules cited at summary level, verify before handoff):** Round Robin, Elimination, seed placement, Field Format (Leaderboard) and bronze specs; the Scoring Templates spec; the scoring axis guardrails.
- **Memory notes (as written, not re-read):** tms-release-phases-and-2-5-scope; TMS tie decisions 2026-12-09; TMS template rule source and dry run removed (2026-12-16); module_tms_stage_lifecycle_scoring_wiring; module_tms_score_entry_and_advancement.
- **Not read:** the designer's "TMS - Feature Update" doc and the 80-row roadmap sheet (Google sign-in expired). Their content is represented only through the local feature list and roadmap TSV.
- **PM, this session:** age group inherited by matches from the Event Discipline; participants come from ATOM Registration through the open and closed event flow, with individuals joining team events through a roster; open decisions to be written with lean defaults.
- **Model:** priorities; the registration-to-participant pipeline mechanics (6.2-6.6); the five display states; tournament status rules; default age-as-of date; performance placeholders; every item tagged `[Proposed]` or listed in section 12.
