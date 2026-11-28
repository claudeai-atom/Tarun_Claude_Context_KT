---
name: module-tms-tournament-listing-and-view
description: TMS "My Tournaments" listing design, Tournament View page navigation (Gender tabs + taxonomy facet filters), and the per-Event-Discipline Manage/Overview page — data shown and editability rules.
metadata:
  type: project
---

**Context:** follow-on decisions after [[module-tms-sport-taxonomy-cascade]] settled the GMS-sourced
Sport→Gender→Sport Category→Age Group→Sport Discipline→Event Discipline cascade for Create
Tournament. This doc covers what happens after creation: how tournaments are listed, how the View
page lets an admin navigate a multi-discipline tournament, and what the page an admin lands on
after opening one Event Discipline shows/allows. Related: [[module-tms]],
[[module-tms-stage-architecture]], [[module-tms-figma-ui-review]], [[module-tms-sport-taxonomy-cascade]].

## Decision: "My Tournaments" listing stays one row per Tournament

Considered and rejected fragmenting the listing by Gender or by Sport Discipline (both raised as
options during ideation). Rejected because a Tournament is one atomic record with one Status,
lifecycle, and owner — fragmenting it into multiple rows (per Gender, or per Discipline) either
duplicates that lifecycle data across rows or makes Edit/Delete ambiguous about which slice they
act on. Confirmed by the user: the real underlying need was **faster navigation within one
tournament's disciplines**, not a cross-tournament browse view — so the fix belongs entirely
inside the View page (below), not in list-row fragmentation. A separate cross-tournament "Browse
Events by Discipline" view was discussed as a theoretically distinct future feature but explicitly
**not** being built now — noted only so it isn't rediscovered as if new.

**Listing row columns:** Tournament Name, Sport (single value — fixed per tournament since
[[module-tms-sport-taxonomy-cascade]]), Gender (multi-value chips, e.g. "Men • Women" — a
tournament can span genders), Status (see below), overall date range, venue, Actions.

**Filters:** Sport, Gender, Status, Date range — reliable and indexable specifically *because*
Gender/Category/Age Group are now normalized GMS-sourced fields rather than baked into name
strings; this was not cleanly possible under the old model.

**Status — open question, not yet resolved:** proposed reusing ATOM's Project lifecycle vocabulary
(`Draft → Upcoming → Ongoing → Completed → Cancelled/Archived`) for the Tournament-level badge,
kept distinct from the per-Event-Discipline Stage lifecycle (`Draft → Active → Completed →
Results Published → Finalized`, per [[module-tms-stage-architecture]]). Open fork, **not yet
decided by the user**:
1. **Admin-driven** — Status is set directly (or by simple registration/date triggers),
   independent of underlying Event Discipline states. Simple, but can drift from reality (e.g.
   shows "Ongoing" after every discipline is actually Finalized).
2. **Computed roll-up** — derived from the states of all Event Disciplines/Stages underneath
   (e.g. `Ongoing` if any discipline is Active, `Completed` only once all are Finalized). More
   reliable, needs a defined precedence rule and recompute-on-change.

Recommendation given (not yet confirmed): lean toward (2) for reliability. **Needs an explicit
decision before this is built.**

## Decision: Tournament View page navigation

- **Gender as primary tabs** (Men / Women / Mixed), each with a count badge (e.g. "Men (12)").
  Auto-collapses to no tabs if the tournament only has one Gender — same auto-collapse rule
  established for the creation cascade in [[module-tms-sport-taxonomy-cascade]].
- **Sport Category / Age Group / Sport Discipline as facet filters, not nested accordions**,
  below the active Gender tab. Chosen over a rigid multi-level tree because cardinality varies a
  lot by sport (Athletics might have 10+ disciplines, Swimming 15+ events) and facets let the
  admin combine whichever dimensions matter without forcing one traversal order. Filter options
  are populated only from values actually present in that tournament, not a static global list.
- **Event Discipline as a flat, filterable, searchable table** beneath the facets — each row shows
  its Sport Category/Age Group/Sport Discipline as badges, plus dates, draw/stage status, and
  actions. A flat table + filters degrades gracefully at any scale; a deep accordion tree doesn't.
- **Sport itself is not shown as a facet here** — it's fixed for the whole tournament, so it's
  already implied by which tournament the admin is inside.
- Clicking an Event Discipline row deep-links into that discipline's Manage page (below), which is
  where Draws/Matches actually live (Stage/Draw attaches at the Event Discipline level per
  [[module-tms-stage-architecture]]).

This resolves finding #1 from [[module-tms-figma-ui-review]] (nav tab-set inconsistency, 4 tabs vs
5 tabs with a stray "Players" tab) by establishing one canonical tab set for the per-Event-
Discipline Manage page (next section) instead of drifting per screen.

## Decision: Per-Event-Discipline Manage page ("Overview and more")

Reached by clicking an Event Discipline row in the View page. Scoped to **one** Event Discipline
only — this is where the admin actually runs that event.

**Breadcrumb/header** (always visible): `Tournament Name > Sport > Gender > Sport Category > Age
Group > Sport Discipline > Event Discipline`. This directly fixes finding #1's "Mt Events" /
three-different-names nav drift by giving every screen in this flow one consistent trail.

**Canonical tab set:** `Overview | Draws | Matches | Teams/Participants`.

**Overview tab content:**

| Block | Content | Editable? |
|---|---|---|
| **Identity (ancestor path only)** | Gender · Sport Category · Age Group · Sport Discipline — **not** Event Discipline itself, since the Event Discipline is already the page's own title (last breadcrumb crumb), not additional context. Repeating it as a chip in the body is redundant. | No — never in-place. If wrong, delete this Event Discipline (only allowed pre-Draw, see below) and re-add via the cascade picker in [[module-tms-sport-taxonomy-cascade]]. |
| **Dates** | Start / End Date | Yes, until Draw is published. Post-publish date changes should route through a rescheduling flow (still an open item in [[module-tms]]), not a free edit. |
| **Format/Stage** | Stage 1 (and Stage 2 if configured) format, current Stage lifecycle badge, Placement Matches setting if Elimination | Yes, only while that Stage = Draft (pre-Draw-generation); locked once Active (VAL-CF-3, [[module-tms-stage-architecture]]). |
| **Draw status** | Generated? Published? Draw size, Seeding Method used | Read-only summary; editing happens in the Draws tab. |
| **Registration** | Participant count, registration window, open/closed state | Window/eligibility editable pre-close; add/remove participants happens in Teams tab. |
| **Venue/Scheduling** | Assigned venue/facility/court (from FMS) | Tentative pre-publish; post-publish changes route through scheduling/rescheduling, same caveat as Dates. |
| **Officials** | Count/list assigned | Editable anytime — doesn't affect draw/bracket structure. |
| **Match progress** | e.g. "12 of 20 matches completed" | Read-only rollup, links to Matches tab. |

**Delete this Event Discipline:** only available pre-Draw-generation (no registrations/results
exist yet). Once a Draw exists, deletion must be blocked or carry an explicit cascade-impact
warning — same principle as the tournament-level Delete gap flagged as a "Minor" finding in
[[module-tms-figma-ui-review]].

**Open question, not yet resolved:** whether "wrong identity value → delete and re-add" (current
recommendation) will hold up in practice for large tournaments where re-adding means re-entering
dates/settings too. Alternative, not yet decided: allow in-place edits to the identity block only
while Stage = Draft **and** zero registrations exist — same safety boundary, less re-entry cost.

Related: [[module-tms]], [[module-tms-stage-architecture]], [[module-tms-figma-ui-review]],
[[module-tms-sport-taxonomy-cascade]].
