---
name: module-tms-sports-library-flow-v2
description: PRD section v2 — the end-to-end Sports Library journey in plain language (Master Admin → Project Configuration → Registration → Tournament creation), updated for the 2026-10-04 Category Type / Sport Type / Participants-per-entry decisions. Supersedes module_tms_sports_library_flow.md (v1). Starts with a change log.
metadata:
  type: project
---

# Sports Library — End-to-End Flow, Version 2
**PRD Section — v2 (2026-10-04)** · supersedes v1 (2026-09-07), kept unchanged in `module_tms_sports_library_flow.md` with a "superseded" banner.

*Companion to [[module-tms-sports-library]] (field schema and decision history), `module_tms_sports_library_dev_spec.md` (developer guide with acceptance criteria) and [[module-tms-sport-taxonomy-cascade]] (Create Tournament picker). Those say **what the data looks like**. This document says **how the data moves**.*

---

## 0. What changed from v1

Everything below came from the 2026-10-04 re-analysis of the Category Type step. Sections not listed here are unchanged apart from wording.

| # | Where | v1 said | v2 says | Why |
|---|---|---|---|---|
| C1 | §3.1 Sport Type | Individual, Team, or **Mixed** | **Individual, Pair, Team**, multi-select. "Mixed" removed. | "Mixed" clashed with the Mixed *gender* value. Pair was missing. |
| C2 | §3.1 Categories | Split by age, weight, match format, **belt rank**, or none | Age is **always required** and is not a category type. Category types are **Format**, **Weight**, or **None**. Belt Rank removed. "Match Format" renamed **Format**. | Age applies to every category. Belt rank is not used in any tournament flow for this version. |
| C3 | §3.1 / §3.3 | "How many people play per side" set as a separate Participant Nature step | Sport Type is set **on each Format category**. Individual = 1, Pair = 2, Team = a number. The separate step is removed. | One source of truth. Badminton needs Singles = 1 and Doubles = 2 in the same sport. |
| C4 | §3.1 | (not mentioned) | Field renamed **Participants per entry**. Playing count only. Quota and roster size are set in ATOM. | A 100m has lanes, not sides. A relay is four people in one entry. |
| C5 | §3.1 | (not mentioned) | Age Groups are a **name plus a min and max age**. They can **overlap**. Sport-specific groups are allowed, with a "request to add to master" action. | The name is only a tag. |
| C6 | §3.1 | Officiating decided at the same step | Officiating kept, but **parked** until it is decided whether roles come from ATOM. | Open decision. |
| C7 | §3.2 / §3.3 | Scoring Nature had no combination rules | Added the **allowed-combination rules** (A7 and B7 go together; B6 leaves Axis A "defined per leg"). Renamed derived "Participant arity" to **Sides**. | The guardrails document (2026-09-17) came after v1. "Sides" avoids confusion with Participants per entry. |
| C8 | §3.4 R2 | A sport is complete with Sport Type, one ED and a Scoring Nature | Also needs **at least one Age Group** and the right category data. **Officiating is not required** while parked. | Matches the new model. |
| C9 | §3.5 / §3.6 | Few validations | Added Mixed + Individual block, Age Group required, Team count required, overlap allowed. | New rules. |
| C10 | §5 R8 | Participant Nature (Single / Pair / Team) decided by the Sport | **Sport Type on the category** decides it. | Participant Nature is merged into Sport Type. |
| C11 | §5.3 | Team roster must fit a "Participants-per-Side range" | Team entry must have **at least the participants per entry**. Maximum roster comes from the ATOM quota. | Participants per entry is the playing count only. **Proposed.** |
| C12 | §5.3 / §5.4 | (not mentioned) | Registration checks the **men/women split** in a mixed team of more than 2. Registration also decides which age group an athlete enters when several match. | Decided: not a Sports Library job. |
| C13 | §5.4 | Judo and Taekwondo "weight-based or belt-rank-based" | Weight-based only. | Belt rank removed. |
| C14 | §6 | (not mentioned) | Cascade order when both Format and Weight are used. **Proposed.** | New case from the new model. |
| C15 | §7 Freeze | Only Scoring Nature frozen | **Proposed:** category and participants per entry frozen too. | A later edit must not change a running tournament. |
| C16 | §3.7, §8 | — | Added "out of scope" list and new open items. | Keeps TMS, ATOM and Registration jobs clear. |

**Revision (c), same day, after the Event Disciplines screen review.** These rows change v2 itself. Earlier rows are still true unless noted.

| # | Where | Earlier in v2 | Now | Why |
|---|---|---|---|---|
| C17 | §3.1 / §3.2 / R3a | Scoring Nature = a **sport default** with an **override per ED** | A sport holds a **list of Scoring Natures**. Each ED is **associated** with exactly one. **No default, no override.** | One sport can need several Axes, one per kind of event (Athletics). |
| C18 | §3.1 / C2 | Category types: Format, Weight, or both, or None | A sport has **one Category Type**: Format, Weight, or None. | Decided. Consequence for style × weight sports (Wrestling) is flagged as an open item. |
| C19 | §3.1 / §6 | ED = Gender, Category, Age Group, name | ED screen has **five independent fields** (name, Gender, Age Group, Category, Scoring Nature). Category lists categories with a **Sport Type capsule**. Dropdowns only offer valid combinations in any order. | Matches the built screen. |
| C20 | §6 R14 | Cascade order for Format + Weight proposed | **Removed.** There is no two-dimension case any more. | Follows C18. |
| C21 | §3.1 / §6 | (not mentioned) | Every ED gets an **auto-generated, unique ED code** (`ED-<name>-<sequence>`). | Decided. The exact name part is an open item. |
| C22 | §6 R15 | Participants per entry read-only on the ED | Same, now shown as a **Participant(s) column**: "Individual · 1 per entry". Wording "per side" is dropped. | UI to implement. |
| C23 | §3.1 / §8 | Officiating parked | The Officiating step is **hidden this phase**. The stepper shows five steps. | Decided. |
| C24 | §3.4 R2 | Needs a resolvable Scoring Nature | Needs **at least one Scoring Nature, and every ED must have one**. | Follows C17. |
| C25 | §3.1 / new §3.3a | Event Disciplines were only one bullet in §3.1. The step had **no section of its own**. | Added the five-step overview table in §3.1 and a full section for **Step 4: Event Discipline creation** (what the admin does, data flow, rules ED1 to ED7, validations, edge cases). | The step was missing from the flow document. Flagged by the product owner. |

---

## 1. The idea in one paragraph

A Sport is defined **once**, centrally, by a Master Admin. Nobody re-types "Badminton" or its rules for every event. Before a specific Project (for example "11th Asian Games") can use a sport, someone chooses **which parts of the Sports Library apply to that Project**. A Project usually runs only a few of the sports the platform knows. After that step the sport data becomes usable inside the Project: Athletes and Teams can register against it, and a Tournament can be created against it. Nothing downstream can see a sport the Project has not been configured with.

---

## 2. The four stages at a glance

| Stage | Who does it | Where | What goes in | What comes out |
|---|---|---|---|---|
| **1. Initiation** | Master Admin | Sports Library (GMS), see [[module-tms-sports-library]] §4 | Decisions about the sport | A complete sport in the **global** library |
| **2. Project Configuration** | Industry (event organiser), inside a Project | Project Configuration (a flow-builder step, mechanics out of scope) | The global library | A **Project subset**: only the sports, categories and EDs this Project needs |
| **3. Registration** | Athlete or Team (Apply) or Industry (Invite) | TMS Registration | The Project subset | Registered Athletes and Teams, each tied to a Sport → Event Discipline |
| **4. Tournament creation** | TMS Admin | TMS Create Tournament, see [[module-tms-sport-taxonomy-cascade]] | The same Project subset | A Tournament with Event Disciplines, ready for draws and scheduling |

**One rule governs all four stages:** data flows **forward only**, and each stage uses only what the stage before produced.

```
Master Admin              Project                  Registration              Tournament
 Sports Library    ─────▶  Configuration    ─────▶  (Athletes & Teams) ─────▶  Creation (TMS)
 (global, once)            (flow builder,           (reads Project's           (reads Project's
                            per-Project subset)      enabled sports)            enabled sports)
```

No stage writes back. Registration never edits the Project configuration. Tournament creation never edits the Sports Library.

---

## 3. Stage 1: Initiation at Master Admin

### 3.1 What happens, in plain language *(changed: C1 to C6)*

The admin builds a sport in a **five-step flow** (Officiating is hidden this phase):

| Step | Name | What the admin does | Where it is explained |
|---|---|---|---|
| 1 | Basic Details | Name, code, image, rulebook, Sport Types | §3.1 |
| 2 | Category Type | Age Groups, then Format, Weight or None categories | §3.1 |
| 3 | Scoring Nature | Adds the Axis A × Axis B pairs the sport needs | §3.2, §3.3 |
| 4 | **Event Disciplines** | **Creates each event and ties it to a Gender, Age Group, Category and Scoring Nature** | **§3.3a** |
| 5 | Review & Publish | Checks everything and publishes | §3.4 R2 |

In simple terms they answer:

- **What is it called, and which Sport Types does it support?** Individual (1 person per entry), Pair (2), Team (a number). A sport can support more than one. Badminton supports Individual and Pair. Football supports Team.
- **Who can play?** **Age Groups are always required.** Each is a name plus a min and max age, and groups can overlap. Genders are Male, Female and Mixed. **Mixed is a gender, not a Sport Type.**
- **Does it split into categories?** By **Format** (Singles, Doubles, 11v11, Freestyle, 4x100 Relay), by **Weight** (a weight class with min and max kg), or not at all (**None**). A sport has **one** of these, not several. *(changed: C18)*
- **How many people are in one entry?** Set by the **Sport Type on each Format category**. Individual = 1 and Pair = 2 are fixed. Team takes a number (Football 11). With **None**, the Sport Type and the Team number sit on the sport itself.
- **How is a result measured and who wins?** One or more **Scoring Natures** (Section 3.2). A sport can have several, for example Athletics has one for track and one for jumps. *(changed: C17)*
- **Who officiates?** *Parked and hidden this phase.* It is not decided whether officiating roles come from ATOM roles or stay here. The stepper shows five steps. *(C23)*
- **Which events exist?** The **Event Disciplines**. For each, the admin types a name and picks Gender, Age Group, Category and **one** of the sport's Scoring Natures. The system generates a unique **ED code** and shows the participants per entry from the category's Sport Type. *(changed: C19, C21, C22)*

This is authored **once, globally**. It does not belong to any Project. Field-by-field detail is in [[module-tms-sports-library]] and the developer guide.

### 3.2 Scoring Nature: Axis A and Axis B in plain terms

Every sport carries one more decision: **how is a result measured, and how does that become a winner?** This is the **Scoring Nature**, made of two independent axes. A sport can hold **several** Scoring Natures, and each Event Discipline picks one.

**Axis A: "What are we measuring, and which direction wins?"**

| Axis A | What's measured | Which way wins | Example |
|---|---|---|---|
| Points | A score | More | Football, Basketball, Tennis |
| Time | A duration | **Less** | Athletics track, Swimming |
| Distance | A length | More | Long jump, Javelin |
| Mass | A weight lifted | More | Weightlifting |
| Count | A tally | Declared per case | Archery hits (more), golf strokes (**fewer**) |
| Judged | A rubric score | More | Gymnastics, Diving |
| None | Nothing | — | Outcome only (walkover) |

Direction is always declared, never assumed.

**Axis B: "How does that measurement turn into a result?"**

| Axis B | How it composes | Example |
|---|---|---|
| Single value | One number settles it | Sprint time, shot-put mark, a football match's final score |
| Nested units | Win smaller units to win the whole | Tennis, Volleyball |
| Best-of-attempts | Several tries, best counts | High Jump, Javelin, Weightlifting |
| Progressive bar | Pass or fail against a rising bar, then countback | High Jump, Pole Vault (**not** a live scoreboard) |
| Single metric, whole field | A whole field ranked at once, no "vs" | Athletics finals, Swimming heats |
| Aggregate legs | Stages added up, each with its own Axis A/B | Triathlon, Decathlon, Relay |
| Direct outcome | No measurement, a rule names the winner | Walkover, forfeit |

Only "Nested units" and "Aggregate legs" contain smaller instances of the same problem. The other five end once you have the number.

**Team sports:** a football or basketball final score is "Single value". The score climbing during play is a display matter, not a different shape.

**Several Scoring Natures, one per ED** *(changed: C17)*: the admin adds each Axis A × Axis B pair the sport needs (for example Athletics: Time × Single value for the 100m, Distance × Progressive bar for High Jump). Each Event Discipline is **associated** with exactly one of them. There is no sport default and no override. A Scoring Nature that EDs use cannot be edited or deleted (**proposed**).

**Allowed combinations** *(new in v2: C7)*:
- **None (Axis A) and Direct outcome (Axis B) only go together.** Every other pairing with either is blocked.
- The two dropdowns filter each other in any order. Because the ED only picks from the sport's list, it can never select a blocked pair.
- **Aggregate legs:** Axis A is not chosen on the parent. It shows "Defined per leg". The admin lists the legs (each with its own Axis A/B) and says how they add up.
- Unusual but possible combinations stay selectable. Combinations saved earlier are never made invalid when the rules tighten.
- Full matrix: `module_tms_scoring_axis_guardrails.md` §2.

**Why it matters downstream:** Project Configuration never touches Scoring Nature, and Registration does not check against it. It matters at **Stage 4**: it decides which tournament formats are legal, and it is the value frozen when a tournament event is created.

### 3.3 What Scoring Nature decides automatically *(changed: C7 rename)*

Four things follow from Axis A and B. They are **never entered as separate fields**, so they cannot drift.

1. **Sides.** Two sides by default (one participant or team against another), **except Single metric, whole field**, which is a whole field of N with no "vs". *(v1 called this "Participant arity". It is not the same as Participants per entry.)*
2. **Comparator.** Defaults from Axis A's direction (Time: lower wins, Points: higher wins). Overridable per metric for real exceptions.
3. **Draw or dead heat.** Outcome-only sports draw only where the format permits. Single metric, whole field can always produce a dead heat. Measured natures can tie when values are equal.
4. **Legal formats.** Single metric, whole field rules out brackets and Round Robin. Outcome-only rules out tie-breaks that need a measured value.

### 3.3a Step 4: Event Discipline creation *(new in this version: C25)*

**This is the last authoring step, after Scoring Nature and before Review & Publish.** Everything built in Steps 1 to 3 is only a menu of options. The Event Disciplines (EDs) are the real events that Project Configuration, Registration and TMS later pick from.

**What the admin does.** On the "Add Event Discipline" form the admin:
1. **Types the Event Discipline name**, for example "100m" or "Singles".
2. Picks a **Gender** (from the sport's genders).
3. Picks an **Age Group** (from the sport's Age Groups, Step 2).
4. Picks a **Category** (from the sport's categories, Step 2). Each option shows a **Sport Type capsule** (Individual, Pair or Team). This field is hidden when the sport's Category Type is None.
5. Picks a **Scoring Nature** (from the list the admin built in Step 3, shown as "A1 * B1").
6. Clicks **Add**.

The row appears in a table with: Discipline (name and **ED code**), Gender, Age, Category, Scoring Nature, **Participant(s)** and Action (edit, delete).

**How the data flows through this step**

| | |
|---|---|
| **Reads** | Genders, Age Groups, categories and their Sport Types (Step 2), and the Scoring Natures list (Step 3) |
| **Writes** | One Event Discipline record per row: name, Gender, Age Group, Category, Scoring Nature, ED code |
| **Works out by itself** | The **ED code** (`ED-<name>-<sequence>`, unique per ED) and **Participants per entry** (from the category's Sport Type: Individual 1, Pair 2, Team the entered number, or the sport's own value when Category Type is None) |
| **Read later by** | Project Configuration (to pick EDs for a Project), Registration (athletes register into an ED), TMS Create Tournament (the Gender → Category → Age Group → ED cascade) |

**Rules**
- **ED1.** Every field on the form is required. Category is skipped when the Category Type is None.
- **ED2.** The fields can be filled in any order. Each dropdown shows only values that still make a valid combination with what is already chosen, so an invalid ED can never be created. Example: Mixed gender is never offered with an Individual category.
- **ED3.** The ED is **associated** with exactly one Scoring Nature from the Step 3 list. There is no sport default and no override.
- **ED4.** **Participants per entry** is read-only. It cannot be changed on the ED.
- **ED5.** The **ED code** is created by the system, is unique per ED, and never changes, even if the ED is edited.
- **ED6.** The same combination (name, Gender, Category, Age Group) cannot be added twice under one sport.
- **ED7.** A sport needs **at least one ED** to be published, and every ED needs a Scoring Nature.

**Validations**
- The Add button stays disabled until the required fields are filled.
- The Scoring Nature dropdown can only show what Step 3 contains. If Step 3 is empty, no ED can be added.
- Duplicate combination: rejected with a message.

**Edge cases**

| Scenario | What happens |
|---|---|
| Sport has Category Type None | No Category field. Participants per entry comes from the sport itself. |
| Step 3 has no Scoring Nature | The dropdown is empty and Add is blocked. The admin goes back to Step 3. |
| Admin deletes a category, age group or Scoring Nature that EDs use | **Proposed:** blocked, with the EDs listed. |
| Admin deletes an ED already used by a Project or tournament | **Proposed:** blocked. Deactivate it instead. Deactivating stops new use only (Section 7). |
| Weight sport: the weight category already fixes Gender and Age Group | **Proposed:** picking it fills and locks those two fields (OF13). |
| Admin edits an ED | The ED code stays the same. Tournaments already created keep their frozen copy (Section 7). |
| Admin leaves with Save & Exit midway | Saved as Draft with the EDs added so far. |

*Full field list and acceptance criteria are in `module_tms_sports_library_dev_spec.md` Section 10.*

### 3.4 Rules *(changed: C8)*

- **R1. The Sports Library is the single source of truth.** No other module can create a sport, category or Event Discipline. They can only select from it.
- **R2. A sport must be complete before it goes further.** It needs: a name and code, at least one Sport Type, **at least one Age Group**, category data matching its Category Type (Format categories, weight rows, or a sport-level Sport Type and Team number for None), **at least one Scoring Nature**, and at least one Event Discipline, **with every ED associated with a Scoring Nature**. **Officiating is not required while it is parked.** An unfinished sport does not appear in Project Configuration.
- **R3. Editing a sport never rewrites history** (freeze point, Section 7).
- **R3a. Scoring Nature is an association, not a default plus override.** The sport holds a list. Each ED picks one. *(changed: C17)*
- **R3d. Every ED has a unique, auto-generated ED code** (`ED-<name>-<sequence>`). It never changes. *(new: C21)*
- **R3b. The four derived properties (Section 3.3) are never stored.** They are computed live.
- **R3c. Participants per entry is read-only downstream.** It comes from the category's Sport Type (or the sport, if None). It has no per-ED override. *(new)*

### 3.5 Validations *(changed: C9)*

- Sport Name and Sport Code are unique.
- Every required field must be filled before the sport can be Active.
- A sport has **one Category Type**: Format, Weight, or None.
- **At least one Age Group.** Min is at most max. Groups may overlap.
- **Mixed gender is not allowed on an Individual category.**
- A Team category (or a Team sport with None) must have a participants-per-entry number.
- Every category's Sport Type must be one of the sport's selected Sport Types, and every selected Sport Type must be used by a category (unless None).
- At least one Scoring Nature, and every ED picks one from that list.
- The same ED (name, Gender, Category, Age Group) cannot be added twice.
- Aggregate legs needs the ordered leg list and the aggregation rule.

### 3.6 Edge cases *(changed: C9)*

| Scenario | What happens |
|---|---|
| Admin saves a sport with no Event Discipline | Saved as **Draft**. It cannot be picked by Project Configuration yet (R2). |
| Admin edits Scoring Nature on a sport that Projects and tournaments already use | Allowed in the library. Nothing already created changes (Section 7). |
| Admin deactivates a sport | It disappears for new Projects. Projects already using it are unaffected. |
| Admin picks an unusual Axis combination | Allowed unless it is a blocked pair (Section 3.2). |
| A sport needs different Scoring Natures per event (Athletics: 100m is Time × Single value, High Jump is Distance × Progressive bar) | Add both to the sport's list. Each ED picks its own. |
| A sport has events that are both a style and a weight (Wrestling Freestyle / Greco-Roman) | One Category Type only, so the style goes in the ED name or the styles are separate sports. Open item OF6. |
| Two age groups overlap | Allowed. Which one an athlete enters is decided at registration or tournament, not here. |
| Football needs only one team size | Category Type = None, Sport Type Team, number 11 on the sport. Format categories are only needed for variants (5v5, 7v7). |
| Admin switches Format to None after adding categories | Confirm. Categories are deleted. Sport-level Sport Type and number are then required. |

### 3.7 Not decided in the Sports Library *(new: C16)*

| Item | Where it lives |
|---|---|
| Win-condition numbers (points to win a set, deuce, time limits), tie-break choices, scoring templates | TMS, at tournament creation |
| Team ties made of several matches ("rubbers", e.g. Thomas Cup) | TMS |
| Quota and roster size | ATOM, at project creation |
| Men/women split in a mixed team | Registration |
| Age "as of" date | Per tournament |
| Officiating roles | Parked |

---

## 4. Stage 2: Project Configuration (the flow-builder step)

*(Unchanged from v1 except wording.)*

### 4.1 What happens

A sport in the global library is not automatically available to every Project. When an Industry sets up a Project, a **Project Configuration** step (a flow-builder tool) lets them pick which sports, and within them which categories and Event Disciplines, this Project needs.

**Out of scope here:** how the flow-builder screen looks or works.

**In:** the full global library. **Out:** a **Project subset**, for example "11th Asian Games" with Swimming, Athletics and Badminton only.

This matches [[module-tms]] and [[module-tms-sport-taxonomy-cascade]]: Create Tournament already offers only "Sports already assigned to the current ATOM Project". This stage is where that assignment happens, in ATOM's `Configure Project` step.

### 4.2 Rules

- **R4. A Project can only use what it was configured with.** Registration and tournament creation cannot reference anything outside the subset.
- **R5. Configuring never changes the library.** It is a selection, not a copy or an edit. Two Projects can enable the same sport with different subsets.
- **R6. Removing a sport from a Project after use is a soft block.** It stops new registrations and tournament use. It does not undo anything already created.

### 4.3 Validations

- A sport can be added only if it is Active (R2).
- A sport-driven Project cannot move past "Configure Project" with zero sports. An events-only Project is not required to configure any.

### 4.4 Edge cases

| Scenario | What happens |
|---|---|
| Industry tries to enable a Draft or Inactive sport | Not offered (R2). |
| Industry configures only 2 of a sport's 10 EDs | Only those 2 are usable in this Project. |
| Industry adds a sport after registration opened | Allowed (OF1, assumed yes). Must not disturb existing registrations. |
| Two Projects configure the same sport differently | Fully independent (R5). |

---

## 5. Stage 3: Registration (Athletes and Teams)

### 5.1 What happens

Once sports are configured, registration can open. An Athlete applies (or is invited) and picks **Sport → Gender → Category → Age Group → Event Discipline**, limited to what **this Project** configured. A **Team** also submits its **roster**.

### 5.2 Rules *(changed: C10, C12)*

- **R7. Every registration is checked against the Project configuration**, not the global library.
- **R8. Who can register is decided by the Sport Type of the category, not by the registrant.** *(changed)*
  - **Individual:** one person.
  - **Pair:** two people.
  - **Team:** a roster.
- **R9. The registrant's Gender and Age must fit the Event Discipline.** The ED already carries a Gender and Age Group. Registration checks the athlete's profile against it.
- **R10. Registration never edits the library or Project configuration.**
- **R10a. Mixed teams:** registration checks the men/women split for a Mixed team of more than 2. The library only stores "Mixed" and the number. *(new, decided)*
- **R10b. Overlapping age groups:** if an athlete's age fits several groups, registration (or the tournament) decides which one they enter. The library does not. *(new, decided)*

### 5.3 Validations *(changed: C11)*

- The chosen Sport, Gender, Category, Age Group and ED must exist in the Project subset (R7).
- **Team entry size:** the roster must have **at least the participants per entry** (the playing count). The maximum roster comes from the ATOM quota, not the library. *(Proposed.)*
- **Pair entry:** exactly two people. **Individual:** exactly one.
- No duplicate registration: the same athlete cannot register twice into the same (Sport, Gender, Category, Age Group, ED).
- If the Project's Registration Mode is Closed, only Invitation or Command registrations are accepted.

### 5.4 Edge cases *(changed: C12, C13)*

| Scenario | What happens |
|---|---|
| Athlete registers for something the Project did not configure | Not offered (R7). |
| Team roster is smaller than the participants per entry | Blocked at submission. **Proposed**, see OF2. |
| Athlete's age fits two overlapping groups (13-year-old fits U14 and U17) | Registration or tournament decides. Not a library job (R10b). |
| Athlete turns the next age mid-tournament | The "age as of" date is **per tournament**. Which date registration uses is still open, see OF3. |
| A Mixed team of 4 has 4 men | Blocked by the registration check (R10a). |
| Sport is removed from the Project after athletes registered | Existing registrations stay. No new ones (Section 7). |
| A weight-based sport (e.g. Judo) needs a weigh-in | Out of scope. Registration only checks the **declared** weight category. See OF4. |

---

## 6. Stage 4: Tournament creation

### 6.1 What happens

A TMS Admin creates the tournament. The Sport picker and the **Gender → Category → Age Group → Event Discipline** cascade draw **only from the Project subset**. The mechanics are in [[module-tms-sport-taxonomy-cascade]].

### 6.2 Rules *(changed: C14)*

- **R11. Same source as Registration.** A sport or ED shows up in both places or neither.
- **R12. Sport locks once the first ED is added** (per [[module-tms-sport-taxonomy-cascade]]).
- **R13. Scoring Nature is snapshotted when the tournament event is created** (Section 7).
- **R14. One category kind per sport.** The cascade has a single Category step. A step with one option fills itself. A step with none is skipped. *(changed: C18, C20: the two-category-kinds case no longer exists.)*
- **R15. Participants per entry is read-only** on the ED. It comes from the category (or the sport, if None).

### 6.3 Validations

Already specified in [[module-tms-sport-taxonomy-cascade]]: auto-collapse on one option, skip on zero options, duplicate prevention.

### 6.4 Edge cases

| Scenario | What happens |
|---|---|
| TMS Admin cannot see a sport that exists in the library | Expected. It was never configured into this Project (R4, R11). |
| Sport has Category Type None | No category step. Gender goes straight to Age Group. |
| An ED's Scoring Nature | It is the one the ED was associated with in the library. It is frozen on the tournament event when the event is created (R13). |
| Sport is Individual-only | Every ED has 1 per entry. No team fields are shown. |

---

## 7. The freeze point

One rule applies at every stage boundary: **editing something upstream never rewrites something already created downstream.** Each stage keeps a **copy** of what it read, not a live link.

- Editing a sport in the library does not change a Project that configured the old version.
- Removing a sport from a Project does not un-register athletes or teams.
- Editing a sport or its configuration does not change a tournament event already created.
- **What is frozen on a tournament event:** Scoring Nature (decided). **Proposed:** also the category, Sport Type and participants per entry. *(changed: C15)*

---

## 8. Open items

| # | Item | Position |
|---|---|---|
| **OF1** | Can a sport be added to a Project after registration opened, without disturbing existing registrations? | Assumed yes. Not confirmed. |
| **OF2** | Is an undersized Team roster hard-blocked at submission, or flagged for top-up later? | Proposed hard block. Not confirmed. The minimum is now the participants per entry (C11). |
| **OF3** | Which date does registration use to check Age Group: registration date, tournament start, or a fixed cutoff? | Not decided. The date is per tournament, not in the library. |
| **OF4** | Physical checks (weigh-in) beyond the declared weight category. | Out of scope. Undesigned. |
| **OF5** | Mechanics of the Project Configuration flow-builder. | Out of scope. Needs its own PRD section. |
| **OF6** | One Category Type per sport: how Wrestling-style (style × weight) sports are modelled. | Style in the ED name or separate sports. Awaiting confirmation. |
| **OF7** | **Officiating roles:** from ATOM roles, or independent in the library? | **Parked.** The step is hidden this phase. |
| **OF8** | Is the Olympic Flag still a field on Step 1? Are Image and Rulebook required? | Open. |
| **OF9** | **ED code name part** (`ED-<name>-<sequence>`): Sport Code, Sport Name, or ED name? Sequence per sport? | Open. (The ED name itself is typed by the admin: decided.) |
| **OF12** | Editing or deleting a Scoring Nature that EDs use. | Proposed: block. |
| **OF13** | For weight sports, choosing a weight category could fill and lock Gender and Age Group. | Proposed yes. |
| **OF10** | Should a tournament event freeze the category and participants per entry, not only Scoring Nature? | Proposed yes. |
| **OF11** | Anything that reads Sport Type as a single value (sport list, filters, reports) must handle several values. | Dev check. |

---

**Related:** [[module-tms-sports-library]] (field schema, decision history) · `module_tms_sports_library_dev_spec.md` (developer guide with acceptance criteria) · [[module-tms-sport-taxonomy-cascade]] (Create Tournament cascade; its Singles/Doubles Sport Category examples are now covered by Sport Type on the category) · [[module-tms]] (Registration, Project → Sports) · `module_tms_scoring_axis_guardrails.md` (Axis combination rules) · [[module-ams]] (adjacent, distinct: AMS is the academy and training record, not the competition-registration path)
