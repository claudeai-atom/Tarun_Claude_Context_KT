---
name: module-tms-sport-taxonomy-cascade
description: TMS Create Tournament flow redesign — Sport/Gender/Category/Age Group/Event Discipline sourced from GMS via a cascading picker (Sport Discipline dropped as a separate step 2026-08-05), replacing the tournament-level Gender field and the two conflicting legacy Event Discipline pickers.
metadata:
  type: project
---

**Context:** during TMS↔ATOM integration, sport master data (Sport, Gender, Sport Category, Age
Group, Sport Discipline, Event Discipline) gets set up in GMS at the Project-configuration layer
in ATOM, not owned or entered by TMS. This decision replaces TMS's own ad-hoc taxonomy handling
(flagged as broken in [[module-tms-figma-ui-review]] findings #2, #3, #4) with a live cascade
sourced from GMS. Related: [[module-tms]], [[module-tms-stage-architecture]],
[[module-tms-figma-ui-review]], [[module-tms-draws-flow-clarifications]].

## Decision

**Taxonomy chain — REVISED 2026-08-05, Sport Discipline dropped as a separate step:**
`Sport → Gender → Sport Category → Age Group → Event Discipline`

Sport Discipline is no longer a distinct picker step. Event Discipline is now the single leaf
node picked directly after Age Group (e.g. under Athletics: "Men's 100m", "Women's 100m"),
collapsing what were previously two sequential levels (Sport Discipline, then Event Discipline)
into one. Rationale: for most sports the Sport Discipline level added a click without a real
independent filtering purpose once Gender + Sport Category already narrow the list enough that
Event Discipline is directly browsable/searchable.

This refines [[module-tms]]'s finalized hierarchy line (`Project → Competition → Sport → Sport
Discipline → Event Discipline → ...`) by making explicit that Gender, Sport Category, and Age
Group are real cascade levels sourced from GMS — not tournament-level fields, not name-prefixes
baked into Event Discipline strings. "Sport Category" and "Age Group" were already listed as
Sports Library attributes in [[module-tms]] (line 27) but never wired into the creation flow as
sequential dependent steps; this decision does that.

**"Sport Category" is not one consistent concept across sports — it's a per-sport label for
whatever the real second filtering dimension is:**
- Racket/team-format sports (Badminton, Table Tennis): Category = match format — Singles,
  Doubles, Team.
- Combat sports (Judo, Boxing, Wrestling): Category = weight class (Men's -60kg, Women's -48kg),
  and for Wrestling a second category-like dimension, Style (Freestyle / Greco-Roman), where
  Greco-Roman is Men-only at Olympic level.
- Athletics: Category = event group — Track, Field, Road, Combined, Relay. Combined Events are
  not "Men's/Women's Combined" — they're entirely different competitions by gender (Men's
  Decathlon vs Women's Heptathlon), not a shared name with a gender prefix.
- Team sports with no sub-format (Football): no Category dimension at all — Gender goes straight
  to Event Discipline ("Men's Football").

Because of this, **GMS must store only the Gender × Sport Category × Age Group × Event Discipline
combinations that are actually valid per sport — TMS must never assume a cross-product of all
values is valid.** Concretely this rules out combinations like Mixed + Singles (Badminton),
Greco-Roman + Women (Wrestling), or a weight-class value under a sport where Category means
match-format. The cascade's job is to walk whatever GMS returns at each step, not to enforce
validity itself.

**Auto-collapse rule extended:** in addition to the existing rule (exactly one option → auto-
select, render read-only), if GMS returns **zero** applicable options for a step given prior
selections (e.g. Football has no Category dimension at all), skip that step entirely rather than
showing an empty control.

**Cascade scope — repeats per Event Discipline, not once per tournament:**
Sport is chosen once at the tournament's Basic Details step and applies to the whole tournament.
Everything below Sport (Gender → Sport Category → Age Group → Sport Discipline → Event
Discipline) is a cascade that runs **each time the admin adds an Event Discipline** — preserving
today's ability to bundle multiple event disciplines (different genders, age groups, disciplines)
under one tournament (e.g. a Swimming Championship with Men's 100m Butterfly and Women's 200m
Freestyle both under one tournament). This was confirmed explicitly over the single-chain-per-
tournament alternative specifically to avoid regressing that capability.

## Revised Create Tournament flow

**Basic Details:**
1. Tournament Name (free text).
2. Sport — single-select. Options = Sports already assigned to the current ATOM Project (per
   [[module-tms]]: "TMS owns lifecycle after Project + Sports are configured in ATOM"), not a
   global GMS catalog. Required.
3. **Sport locks** as soon as the first Event Discipline is successfully added — consistent with
   TMS's existing "never mutate config after downstream artifacts exist" principle (per
   [[module-tms]] guiding principles) and with the correct half of the two conflicting Edit
   patterns flagged in finding #5 of [[module-tms-figma-ui-review]].

**Add Event Discipline (repeatable; replaces both legacy pickers from finding #4):**
Each field is fetched live from GMS, filtered by every prior selection in the chain:
1. **Gender** — options = genders GMS has configured for this Sport (e.g. Men/Women/Mixed).
2. **Sport Category** — filtered by Sport + Gender (meaning varies by sport — see below).
3. **Age Group** — filtered by Sport + Gender + Sport Category.
4. **Event Discipline** — the leaf node, picked directly (Sport Discipline no longer a separate
   step — see revised chain above); this is the entity TMS actually stores and attaches
   dates/config to (same attachment point as today).
5. **Configure Scoring** *(new — 2026-09-14, closes a gap: this step was designed piecemeal in
   [[module-tms-scoring]] and [[module-tms-scoring-templates]] but never placed in the actual
   Create Tournament flow)*. This is where "the scoping part on basis of axis" — Tarun's own
   framing — actually lives:
   - **Scoring Nature (Axis A / Axis B)** renders **read-only**, inherited from the Sport default
     with this ED's override already applied (F10/F11 in [[module-tms-sports-library]]). Nothing
     to configure here — it was decided upstream in GMS, this step only surfaces it.
   - **Scoring Template** — required single-select from the Template Library
     ([[module-tms-scoring-templates]] §4), pre-filtered to templates keyed to this exact Nature.
     Admin picks an existing template (e.g. "Best of 5 sets to 25, win by 2") or configures one
     inline and optionally saves it back to the Library. **Cannot be skipped** — an ED with no
     Template attached cannot proceed to Configure Date, because Nature + Template freeze
     together at this point ([[module-tms-scoring-templates]] §5, resolves N-7) and there is
     nothing to snapshot without both.
6. **Configure Date** (existing Start/End Date modal) — unchanged mechanism, still per-Event-
   Discipline. Runs *after* Configure Scoring, not before — the freeze snapshot needs the
   Template locked in before dates (and therefore scheduling eligibility) are set.

**Auto-collapse rule:** if GMS returns exactly one option for a given cascade step (e.g. a sport
with only "Mixed" or no age-group split), auto-select it and render it as a read-only chip rather
than forcing a click through a single-option dropdown.

**Row display:** an added Event Discipline row shows the full composed label — Gender · Sport
Category · Age Group · Event Discipline — instead of a single gender-prefixed name string. This
removes the need to bake Gender into the Event Discipline display name, which was the direct
cause of finding #2's contradiction (tournament-level Gender field vs. gender-prefixed discipline
names).

**Duplicate prevention:** the exact same (Gender, Sport Category, Age Group, Event Discipline)
combination cannot be added twice to one tournament.

## What this resolves

- **Finding #2 (Gender self-contradiction) — resolved.** The standalone tournament-level Gender
  field is removed entirely. Gender only ever comes from the per-Event-Discipline cascade, never
  a single tournament-wide value, so the "tournament Gender = Women but disciplines include Men's
  events" contradiction can no longer occur structurally.
- **Finding #4 (two Add Event Discipline pickers) — resolved.** Both Picker A (flat gender-
  prefixed list) and Picker B (the copy-pasted admin-assignment-module screen) are replaced by
  this one cascade. Picker A's flat "..." row-management list (Configure Date / Delete) survives
  as the post-add management view — only its *selection* mechanism changes.
- **Finding #3 (inconsistent date handling) — partially resolved.** Configure Date stays
  mandatory per Event Discipline since multi-discipline tournaments are preserved. Still open:
  whether End Date should become required (currently optional) — flagging as a v1 tightening
  decision, not yet made.

## Open items

- **GMS naming reconciliation needed.** [[module-tms]] (line 35) currently documents GMS as a
  *downstream* consumer of TMS output ("GMS (Games Mgmt) → consumes TMS schedules, results,
  medals, standings"). This decision treats GMS as the *upstream* source of Sport/Gender/Category/
  Discipline taxonomy. Neither the ATOM context doc (`context/atom-context.md`) nor its backlog
  currently mention GMS at all as of the 2026-07-29 pull. Treating this as one bidirectional
  module (supplies master taxonomy to Projects, aggregates results/medals back) rather than a
  naming collision — but this should be confirmed with whoever owns GMS/ATOM integration, and the
  ATOM context doc should eventually document GMS if it's a real module boundary.
- **Sport-lock exact trigger** — proposed "locks on first Event Discipline saved" above; not yet
  validated against whether Draws/Stages (per [[module-tms-stage-architecture]]) attach at the
  Event Discipline or Competition Format level in the actual data model.

Related: [[module-tms]], [[module-tms-stage-architecture]], [[module-tms-figma-ui-review]],
[[module-tms-draws-flow-clarifications]].
