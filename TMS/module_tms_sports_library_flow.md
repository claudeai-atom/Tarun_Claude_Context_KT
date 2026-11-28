---
name: module-tms-sports-library-flow
description: PRD section — the end-to-end Sports Library journey in plain language, from a Sport's creation at Master Admin, through Project Configuration (a flow-builder step, deliberately not detailed here), into Athlete/Team registration, and finally into Tournament creation in TMS. Flow, rules, validations, and edge cases for each handoff.
metadata:
  type: project
---

# Sports Library — End-to-End Flow (Master Admin → Project → Registration → Tournament)
**PRD Section — V1 (2026-09-07)**

> **SUPERSEDED on 2026-10-04 by v2: `module_tms_sports_library_flow_v2.md`.** Kept unchanged below for history. Do not build from this version. Parts now out of date: Sport Type "Mixed"; Belt Rank and "Match Format" category types; the separate Participant Nature / "Participants-per-Side" step; the sport-completeness rule (R2); the roster-size check in Registration; and the freeze point. v2 opens with a change log (C1 to C16) listing each difference and the reason.

*Companion to [[module-tms-sports-library]] (the detailed GMS field schema and Master Admin panel spec) and [[module-tms-sport-taxonomy-cascade]] (the exact Create Tournament picker mechanics). Where those two documents specify **what the data looks like**, this document specifies **how the data moves** — the journey a single Sport takes from being authored once, globally, to being used by a real registrant and a real tournament. Written for anyone who needs to understand the flow without reading GMS field tables.*

---

## 1. The idea in one paragraph

A Sport is defined **once**, centrally, by a Master Admin — nobody re-types "Badminton" or its rules for every event. Before any specific Project (e.g. "11th Asian Games") can use that Sport, someone configures **which parts of the Sports Library apply to that Project** — a Project usually only runs a handful of the sports the platform knows about, not all of them. Only after that configuration step does the Sport data become real and usable inside the Project: Athletes and Teams can now register against it, and a Tournament can now be created against it. Nothing downstream — registration or tournament creation — can ever see a Sport the Project hasn't been configured with.

---

## 2. The four stages at a glance

| Stage | Who does it | Where it happens | What goes in | What comes out |
|---|---|---|---|---|
| **1. Initiation** | Master Admin (platform-level) | Sports Library (GMS) — see [[module-tms-sports-library]] §4 | Sport definition decisions | A Sport, fully defined, sitting in the **global** library |
| **2. Project Configuration** | Industry (event organizer), inside a Project | Project Configuration → a flow-builder step *(mechanics out of scope here)* | The global Sports Library | A **Project-scoped subset**: only the Sports/categories/event disciplines this Project actually needs |
| **3. Registration** | Athlete / Team (via Apply) or Industry (via Invite) | TMS Registration, inside the Project | The Project-scoped subset from Stage 2 | Registered Athletes and Teams, each tied to a specific Sport → Event Discipline |
| **4. Tournament creation** | TMS Admin | TMS Create Tournament — see [[module-tms-sport-taxonomy-cascade]] | The same Project-scoped subset from Stage 2 | A Tournament with Event Disciplines, ready for draws/scheduling |

**The one rule that governs all four stages:** data only ever flows *forward*, one direction, and each stage can only use what the stage before it produced.

```
Master Admin              Project                  Registration              Tournament
 Sports Library    ─────▶  Configuration    ─────▶  (Athletes & Teams) ─────▶  Creation (TMS)
 (global, once)            (flow builder,           (reads Project's           (reads Project's
                            per-Project subset)       enabled sports)            enabled sports)
```

No stage writes back upstream. Registration never edits the Project's sport configuration; Tournament creation never edits the Sports Library. Each stage only *reads* what the one before it produced.

---

## 3. Stage 1 — Initiation at Master Admin

### 3.1 What happens, in plain language

A platform-level admin opens the Sports Library and defines a new Sport (or extends an existing one with a new Event Discipline). In plain terms, they answer:
- **What is it called**, and is it Individual, Team, or Mixed?
- **Does it split into categories** — by age, by weight, by match format (Singles/Doubles/Team), by belt rank — or not at all?
- **How is a result measured and who wins** — the Scoring Nature (e.g. "highest points," "lowest time," "best of three attempts").
- **How many people play per side**, and roughly how many officials does a match need?

This is authored **once, globally** — it does not belong to any Project. The full field-by-field detail (Sport Type, Category Type, Axis A/B Scoring Nature, Participant Nature, Officiating Requirement, and the Gender → Category → Age Group → Event Discipline cascade) is already specified in [[module-tms-sports-library]] §2–§4 and is not repeated here.

### 3.2 Scoring Nature — Axis A and Axis B, in plain terms

Every Sport (and, if needed, every individual Event Discipline under it) carries one more decision the Master Admin makes at this stage: **how is a result actually measured, and how does that measurement turn into a winner?** This pair of decisions is called the **Scoring Nature**, and it's made of two independent axes. It matters enough to the rest of the flow that it needs its own explanation here, not just a link out — it's the one piece of a Sport's definition that reappears, load-bearing, all the way down in Stage 4.

**Axis A answers one question: "What are we measuring, and which direction wins?"**

| Axis A option | What's measured | Which way wins | Example |
|---|---|---|---|
| Points | A score | More is better | Football, Basketball, Tennis |
| Time | A duration | **Less is better** | Athletics track, Swimming |
| Distance | A length | More is better | Long jump, Javelin |
| Mass | A weight lifted | More is better | Weightlifting |
| Count | A tally | Declared per case | Archery hits (more wins), golf strokes (**fewer wins**) |
| Judged | A rubric score | More is better | Gymnastics, Diving — needs its own scoring rubric, not a plain number |
| None | Nothing | — | Outcome-only, no measurement at all (e.g. a walkover) |

**Construct — direction is always declared, never assumed.** "More is better" cannot be hardcoded as a blanket rule, because Time, faults, and golf strokes all go the other way. Every metric explicitly states its own winning direction.

**Axis B answers a second, independent question: "How does that measurement turn into a result?"**

| Axis B option | How it composes | Example |
|---|---|---|
| Single value | One number settles it | A sprint time, a shot-put mark — and, perhaps surprisingly, a football match's final score too (see note below) |
| Nested units | Win smaller units to win the whole | Tennis (points → games → sets), Volleyball |
| Best-of-attempts | Several tries, only the best counts | High Jump, Javelin, Weightlifting |
| Progressive bar | Pass/fail against a rising bar, decided by countback if tied | High Jump, Pole Vault — **not** the same thing as a live-updating scoreboard, a common mix-up |
| Field rank | A whole field ranked at once — no head-to-head "vs" | Athletics finals, Swimming heats |
| Aggregate legs | Several stages stitched together, each with its own Axis A/B pair | Triathlon (three time-based legs), Decathlon (ten legs of mixed natures, converted to points and summed) |
| Direct outcome | No measurement — a rule declares the winner | Walkover, forfeit, submission |

**Construct — only two of these seven shapes recurse.** "Nested units" and "Aggregate legs" both contain smaller instances of the same problem inside them (a set is itself scored; a leg is itself a full Axis A/B pair). The other five are dead ends — once you have the number, the result is decided.

**Note on team sports:** a football or basketball match's final score is "Single value," not a distinct live-scoreboard category — the score climbing in real time during play is just how the number is *displayed*, not a different way of composing a result.

**Construct — Axis A × Axis B together = one Scoring Nature, set the same way as everything else in this library.** It gets a **default at the Sport level**, with an **optional override per Event Discipline** — identical to how Participant Nature and Officiating Requirement work (§2 of [[module-tms-sports-library]]). Athletics as a whole doesn't need one Scoring Nature forced across every event; "Men's 100m" (Time × Single value) and "Men's High Jump" (Distance × Progressive bar) can each carry their own.

**Why this matters downstream, not just here:** Scoring Nature is not something a Project customizes (Stage 2 never touches it) and registration doesn't validate against it (Stage 3 only checks Gender/Age/Category fit). It becomes load-bearing at **Stage 4, Tournament creation** — it decides which tournament formats are even legal to pick for that event (a Field-rank sport can't run a bracket, an Aggregate-legs sport can't be scored round-by-round like a Nested-units one), and it's the exact value that gets frozen the moment a tournament event is created (§6.2, R13) — so a later edit to a Sport's axis in the library never reaches back into a tournament that's already running.

### 3.3 What Scoring Nature decides automatically — derived logic

Once Axis A and Axis B are set, four more things follow **automatically** from that pair — they are never entered as separate fields, because storing them separately would let them drift out of sync with the axes they actually come from. This is the concrete "logic" behind Scoring Nature — the part that actually gates what an admin can do later, not just a label.

1. **How many sides compete (Participant arity).** Every Scoring Nature is 2-sided by default (one participant/team vs. another) — **except Field rank** (Axis B), which is a whole field of N participants ranked together with no "vs" at all. This is why an Athletics final or a Swimming heat has no "opponent," while a Football match always does.

2. **Which way the numbers compare (the comparator).** This defaults straight from Axis A's declared winning direction (Time → lower wins, Points → higher wins) and can be overridden per metric only for genuine exceptions — the system never hardcodes "higher always wins" anywhere.

3. **Whether a draw or dead heat is allowed.**
   - **Outcome-only** Sports (Axis A = None, Axis B = Direct outcome) can only end in a draw where the tournament *format* explicitly permits one.
   - **Field rank** (Axis B) can always produce a dead heat — two athletes can legitimately tie for the same rank.
   - Every measured Scoring Nature (Single value, Nested units, Best-of-attempts, Progressive bar, Aggregate legs) can produce a tie whenever the underlying values come out genuinely equal.

4. **Which tournament formats are even legal to pick.** Field rank rules out brackets and Round Robin pairings entirely — there's no opponent to seed a 100m final against in a knockout draw. Outcome-only Sports rule out every tie-break step that depends on a measured value, since nothing was measured to break a tie with in the first place.

Put together: an admin never manually decides "does this sport allow a bracket" or "does this sport allow a draw" — those answers are computed from Axis A × Axis B the moment the axes are set, and it's exactly this computed set of answers that Stage 4 (§6) reads when it decides what a TMS Admin is allowed to configure for a tournament.

*Full technical field definitions (F10/F11) and the source derived-property table live in [[module-tms-sports-library]] §3.1–§3.4; this section restates the same logic in plain language for flow purposes and is not a second source of truth for it.*

### 3.4 Rules

- **R1 — Sports Library is the single source of truth.** No other module (Project Configuration, Registration, TMS) is ever allowed to define a new Sport, category, or Event Discipline on its own. They can only select from what already exists here.
- **R2 — A Sport must be "complete" before it can go further.** Per [[module-tms-sports-library]] FR-SL-21, a Sport needs a Sport Type, at least one Event Discipline, and a resolvable Scoring Nature before it is eligible to be picked up in Stage 2. An unfinished Sport simply doesn't show up as an option for Project Configuration.
- **R3 — Editing a Sport here never rewrites history.** If a Sport's definition changes after Projects, registrations, or tournaments already used the old version, those are not retroactively changed (the "freeze point" — see §7).
- **R3a — Scoring Nature follows the same default/override pattern as the rest of the Sport's definition.** A Sport-level Axis A/B default applies to every Event Discipline unless that specific Event Discipline overrides it (§3.2).
- **R3b — The four derived properties (§3.3) are never stored or edited as their own fields.** They're always computed live from the current Axis A/B value, so they can never fall out of sync with it.

### 3.5 Validations

- Sport Name and Sport Code must be unique.
- Every required field from [[module-tms-sports-library]] §2.1 must be filled before the Sport can be marked Active.
- A Category Type of "None" cannot be combined with any other Category Type on the same Sport.
- An Event Discipline that overrides Axis A or Axis B must set **both** together, not one in isolation — a Scoring Nature is the pair, not either axis alone.
- Setting Axis B to Aggregate legs requires declaring the ordered list of legs (each its own Axis A/B pair) and how they add up — a bare "Aggregate legs" selection with no legs defined is not a valid save.

### 3.6 Edge cases

| Scenario | What happens |
|---|---|
| Admin saves a Sport with a Sport Type but zero Event Disciplines | Sport is saved as **Draft/Inactive** — it exists in the library but cannot be picked up by Stage 2 yet (R2). |
| Admin edits Scoring Nature on a Sport that a Project has already configured and athletes have already registered against | The edit is allowed at the library level, but it does not retro-change anything already configured or registered — see the freeze point in §7. |
| Admin deactivates an entire Sport | It disappears from what new Projects can configure (Stage 2); Projects that already configured it before deactivation are unaffected. |
| Admin picks an Axis A/B combination that doesn't make sense together (e.g. "Judged" measurement with "Field rank" composition, for a sport with no real precedent) | The taxonomy is deliberately generic — it doesn't hard-block unusual combinations, since a new/hybrid sport may legitimately need one. The admin is responsible for the combination being sensible; the system only enforces that both axes are set together (§3.5). |
| A sport genuinely needs different Scoring Natures for different Event Disciplines under it (e.g. Athletics: "Men's 100m" is Time × Single value, "Men's High Jump" is Distance × Progressive bar) | Expected and supported — set a Sport-level default for the common case, override per Event Discipline for the exceptions (R3a). |

---

## 4. Stage 2 — Project Configuration (the flow-builder step)

### 4.1 What happens, in plain language

Once a Sport exists in the global library, it is not automatically available to every Project. When an Industry sets up an Event Project (e.g. a specific championship), they go through a **Project Configuration** step — built as a flow-builder tool — where they pick which Sports (and, within them, which categories / event disciplines) this particular Project actually needs.

**Deliberately out of scope here:** exactly how the flow-builder screen works, what it looks like, or how the picking interaction is built. This document only cares about what goes into that step and what comes out of it — the mechanics of the flow builder itself are a separate design.

**What goes in:** the full global Sports Library from Stage 1.
**What comes out:** a **Project-scoped subset** — e.g. "11th Asian Games" ends up configured with Swimming, Athletics, and Badminton only, even though the global library might hold fifty sports.

This lines up with what's already locked in [[module-tms]] and [[module-tms-sport-taxonomy-cascade]]: TMS's own Create Tournament screen already only offers "Sports already assigned to the current ATOM Project," never the full global catalog — this stage is *where* that assignment actually happens, sitting in ATOM's existing `Configure Project` step (§7.3 of `atom-context.md`).

### 4.2 Rules

- **R4 — A Project can only use what it has been configured with.** Neither registration (Stage 3) nor tournament creation (Stage 4) can reference a Sport, category, or Event Discipline that wasn't selected into this specific Project.
- **R5 — Configuring a Sport into a Project never changes the global library.** This is a selection/assignment, not a copy or an edit — the Sports Library stays the single owner of the definition (R1). Two Projects can enable the same Sport with entirely different subsets of Event Disciplines without interfering with each other.
- **R6 — Removing a Sport from a Project after it's in use is a soft block, not a rewrite.** Consistent with the freeze point (§7): it stops *new* registrations/tournament use, it does not undo anything already registered or created.

### 4.3 Validations

- A Sport can only be added to a Project's configuration if it passed R2 (Active/complete in the library).
- The Project cannot be moved past the "Configure Project" step (per `atom-context.md` §7.3's `Configure Project → Configure Functional Areas → ...` sequence) with zero Sports configured, if the Project is sport-driven (i.e. intends to run registration or a tournament) — an events-only Project with no competitive component is not required to configure any Sport.

### 4.4 Edge cases

| Scenario | What happens |
|---|---|
| Industry tries to enable a Sport that's still Draft/Inactive in the library | Not offered as a selectable option — same gate as R2. |
| Industry configures only 2 of a Sport's 10 Event Disciplines (e.g. only Men's 100m and Women's 100m from Athletics' full slate) | Fine — only those 2 are usable downstream in this Project; the other 8 simply never appear for this Project's registration or tournament creation. |
| Industry wants to add a Sport to the Project *after* registration has already opened | Should be allowed (new athletes can now register into the newly-added Sport going forward); it must not disturb athletes already registered under the Sports that were configured earlier. Flagged as **OF1** below — not yet explicitly confirmed. |
| Two Projects under the same Industry configure the same Sport differently | Fully independent — R5 guarantees no cross-Project bleed. |

---

## 5. Stage 3 — Registration: Athletes and Teams

### 5.1 What happens, in plain language

Once a Project has its Sports configured (Stage 2), registration can open. This is TMS's own **Registration** functional area (`individual/team, invite-only or open, eligibility criteria, validation against project data, status tracking` — [[module-tms]]). An Athlete applies (or is invited, per `atom-context.md` §7.7) and, as part of registering, picks the same taxonomy chain a tournament uses: **Sport → Gender → Sport Category → Age Group → Event Discipline** (per [[module-tms-sport-taxonomy-cascade]]) — except the options offered are always filtered down to what *this Project* configured in Stage 2, not the whole library.

A **Team** registers the same way, but additionally submits its **squad/roster** — the set of individual Athletes making up the team for that Event Discipline.

### 5.2 Rules

- **R7 — Every registration is validated against the Project's configuration, not the global library.** An Athlete can only register into a Sport/Event Discipline this Project actually enabled (R4).
- **R8 — Individual Nature vs. Team Nature is decided by the Sport, not by the registrant.** If the Event Discipline's Participant Nature (per [[module-tms-sports-library]] F8) is Single, only an individual can register. If it's Pair or Team, a roster is required.
- **R9 — A registrant's Gender and Age must fit the Event Discipline they're registering into.** The Event Discipline already carries a specific Gender and Age Group (from the cascade); registration checks the Athlete's own profile against that, it does not re-derive it.
- **R10 — Registration never edits Sports Library or Project Configuration data.** It only reads and validates against it — same one-directional rule as everywhere else in this flow (§2).

### 5.3 Validations

- Sport / Gender / Category / Age Group / Event Discipline selected during registration must exist in the Project's Stage 2 configuration (R7).
- For a Team registration, roster size must fit the Event Discipline's Participants-per-Side range (F9 in [[module-tms-sports-library]]) — e.g. a "6-a-side" event cannot accept a 4-person or 9-person roster.
- Duplicate registration prevention: the same Athlete cannot register twice into the same (Sport, Gender, Category, Age Group, Event Discipline) — mirrors the duplicate-prevention rule already locked for the library itself (FR-SL-19).
- If the Project's Registration Mode is Closed (per `atom-context.md` §7.2), only Invitation/Command registrations are accepted — open self-registration is rejected outright.

### 5.4 Edge cases

| Scenario | What happens |
|---|---|
| Athlete tries to register for a Sport/Event Discipline the Project hasn't configured | Blocked — it simply isn't offered as an option (R7). |
| Team roster is short of the minimum Participants-per-Side at submission time | Blocked at submission (hard validation) — proposed, **not yet confirmed**, see **OF2**. |
| An Athlete's age falls right on a boundary between two Age Groups (e.g. turns 18 mid-tournament) | Which date the age is calculated *as of* (registration date vs. tournament start date vs. a fixed cutoff date) is not yet decided — flagged as **OF3**. |
| Sport is removed from the Project's configuration (§4.4) after Athletes already registered under it | Existing registrations are honored (freeze point, §7); no *new* registrations are accepted into that Sport for this Project going forward. |
| A weight-based or belt-rank-based Sport (e.g. Judo, Taekwondo) needs an actual weigh-in or grading check before confirming eligibility | Out of scope of this document — registration here only validates the *declared* Category value the Athlete selects; any physical verification step is a separate, undesigned process. Flagged as **OF4**. |

---

## 6. Stage 4 — Tournament Creation

### 6.1 What happens, in plain language

With the Project configured (Stage 2) and (typically) registration under way or complete (Stage 3), a TMS Admin creates the Tournament. The Sport picker at Basic Details, and the Gender → Sport Category → Age Group → Event Discipline cascade under "Add Event Discipline," both draw **only from the Project's configured subset** — never the global library. This mechanism is already fully specified in [[module-tms-sport-taxonomy-cascade]] and is not re-derived here; this section only places it in the bigger flow.

### 6.2 Rules

- **R11 — Same source, same rule as Registration.** Tournament creation and Registration both read from the identical Stage 2 output — a Sport/Event Discipline either shows up in both places or neither. This is what guarantees a tournament's events and its registrant pool are always talking about the same taxonomy.
- **R12 — Sport locks once the first Event Discipline is added** (per [[module-tms-sport-taxonomy-cascade]]) — consistent with TMS's broader "never mutate config after downstream artifacts exist" principle.
- **R13 — Scoring Nature is snapshotted at the moment the tournament's event is created** (the freeze point already locked in [[module-tms-sports-library]] §3.5) — a later edit to the Sport in the library, or even a later change to the Project's configuration, never retro-changes a tournament event that already exists.

### 6.3 Validations

- Already fully specified in [[module-tms-sport-taxonomy-cascade]] (auto-collapse on single option, skip on zero options, duplicate-combination prevention). Not repeated here.

### 6.4 Edge cases

Already covered by [[module-tms-sport-taxonomy-cascade]] §"What this resolves" and its Open items. The only edge case specific to *this* document's concern (Project-scoping) is:

| Scenario | What happens |
|---|---|
| TMS Admin expects to see a Sport that exists in the global library but isn't offered at Create Tournament | Expected behavior, not a bug — it means that Sport was never configured into this Project (Stage 2). Confirms R4/R11. |

---

## 7. The freeze point — one rule, four places it applies

The same underlying rule shows up at every stage boundary in this flow, so it's worth stating once instead of four times: **editing something upstream never rewrites something already committed downstream.**

- Editing a Sport in the Library doesn't change a Project that already configured the old version (§3.6).
- Removing a Sport from a Project doesn't un-register Athletes/Teams already registered under it (§4.4, §5.4).
- Editing a Sport (library) or its Project configuration doesn't retro-change a Tournament event whose Scoring Nature was already snapshotted (§6.2, R13 — the same freeze point already locked in [[module-tms-sports-library]] §3.5).

Each stage only ever locks in a **copy of what it read at the time**, not a live pointer back upstream.

---

## 8. Open items

| # | Item | Position taken |
|---|---|---|
| **OF1** | Can a Sport be added to a Project's configuration *after* registration has already opened, without disturbing existing registrations? | Assumed yes (additive); not yet explicitly confirmed. |
| **OF2** | Is an under-strength Team roster hard-blocked at registration submission, or allowed to submit and flagged for later top-up before the tournament locks? | Proposed hard block; not yet confirmed. |
| **OF3** | What date is used to evaluate an Athlete's Age Group eligibility — registration date, tournament start date, or a fixed cutoff? | Not decided. |
| **OF4** | Physical eligibility checks (weigh-in, belt grading) beyond the declared Category value an Athlete selects. | Out of scope; undesigned, same status as Quota Allocation (O5 in [[module-tms-sports-library]]). |
| **OF5** | The internal mechanics of the Project Configuration flow-builder itself — screens, interaction model, who besides the Industry can use it. | Explicitly out of scope of this document by request; needs its own PRD section. |

---

**Related:** [[module-tms-sports-library]] (the GMS field schema and Master Admin panel this Stage 1 is built on) · [[module-tms-sport-taxonomy-cascade]] (the exact Create Tournament cascade mechanics Stage 4 uses) · [[module-tms]] (Registration functional area, Project→Sports ownership line) · [[module-ams]] (adjacent but distinct — AMS is the athlete's academy/training operational record, not the competition-registration path described in Stage 3)
