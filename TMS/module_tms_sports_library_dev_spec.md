# Sports Library: Developer Guide (End to End)

**Version:** 2026-10-04, revision (c)
**Audience:** developers and QA building the Sports Library and anything that reads from it.
**Source of truth for decisions and history:** `module_tms_sports_library.md` (full PRD). This guide restates the same rules in plain language and adds data flow, edge cases and acceptance criteria. If the two ever disagree, ask the product owner and fix both.
**Flow companion:** `module_tms_sports_library_flow_v2.md` (how data moves between stages).

**Status key**
- **Decided**: confirmed by the product owner.
- **Proposed**: a suggested rule, not confirmed yet. Build it only after confirmation.
- **Parked**: deliberately not designed or built this phase.

### What changed in revision (c)
After reviewing the Event Disciplines screen:
1. **Scoring Nature is no longer a default plus override.** Step 3 now holds a **list** of Scoring Natures (Axis A × Axis B pairs). Each Event Discipline is **associated** with exactly one. There is no override.
2. **A sport has one Category Type** (Format, Weight or None), not several. The Format column on weight rows is gone.
3. **The ED screen** has five independent fields and a table. Category is one dropdown with a **Sport Type capsule tag**.
4. **ED code** is auto-generated and unique per ED.
5. **Participants per entry** shows as a read-only column on the ED table.
6. **Save & Exit** is the exit button on every step.
7. **Officiating step is hidden** this phase. The stepper shows five steps.
8. Belt Rank UI is ignored (parked).

---

## 1. What the Sports Library is

The Sports Library is a **Master Admin** screen. A platform admin creates each sport **once**, globally. Nobody re-types a sport for each event.

For each sport the admin defines:
1. Basic details (name, code, image, rulebook, Sport Types).
2. Who can play: **Age Groups**, **Categories**, **Genders**.
3. How many players make one entry: from the **Sport Type**.
4. How results are measured and who wins: one or more **Scoring Natures**.
5. The **Event Disciplines**: the actual events people enter.

TMS and Registration only **read** this data. They never write to it.

---

## 2. Key terms

| Term | Meaning |
|---|---|
| **Sport Type** | How many people make one entry. **Individual** = 1, **Pair** = 2, **Team** = a number the admin enters. |
| **Category Type** | The one kind of category a sport uses: **Format**, **Weight**, or **None**. |
| **Format category** | A named way to play. Examples: Singles, Doubles, 11v11, 4x100 Relay. |
| **Weight category** | A weight class with a min and max in kg. |
| **Age Group** | A name plus a min age and a max age. Example: "U14, 10 to 13". The name is only a tag. |
| **Gender** | Male, Female, or Mixed. **Mixed is a gender value only**, never a Sport Type. |
| **Participants per entry** | Players in one entry. Playing count only. Quota and roster size are set in ATOM. |
| **Scoring Nature** | The pair **Axis A** (what is measured, which way wins) and **Axis B** (how the measurement becomes a result). Written "A1 * B1". |
| **Event Discipline (ED)** | The final event a tournament attaches dates and draws to. Example: "Men's 100m". |
| **ED code** | An auto-generated unique identifier for an ED. |
| **Entry** | One participant, pair or team competing in an event. |

---

## 3. How data flows

### 3.1 The four stages

```
Master Admin            Project                 Registration            Tournament
Sports Library  ─────▶  Configuration  ─────▶   (Athletes, Teams) ─────▶ Creation (TMS)
(global, once)          (picks a subset)        (reads the subset)       (reads the subset)
```

| Stage | Who | What happens |
|---|---|---|
| 1. Sports Library | Master Admin | Defines the sport. Everything in this guide. |
| 2. Project Configuration | Industry (event organiser) | Picks which sports, categories and EDs this Project uses. A selection, not a copy. |
| 3. Registration | Athlete, Team or Industry | Registers into a Sport → Event Discipline, limited to the Project's selection. |
| 4. Tournament creation | TMS Admin | Builds the tournament from the same Project subset. |

### 3.2 Flow rules

- **F1. One direction only.** Each stage reads from the one before it. Nothing writes back.
- **F2. The library is the single owner.** No other module can create a sport, category or ED.
- **F3. Only complete sports travel.** A sport is not offered to Project Configuration until it is Active (Section 11).
- **F4. Edits never rewrite history.** Editing a sport later does not change Projects, registrations or tournament events that already used it.
- **F5. Scoring Nature freezes at tournament event creation.** Later library edits never reach into a running tournament.
- **F6. Participants per entry** is read by Registration to check entry size. Read-only there.

### 3.3 What each consumer reads

| Consumer | Reads from the library | Uses it for |
|---|---|---|
| Project Configuration | Active sports, their categories and EDs | Choosing the Project subset |
| Registration | Gender, Category, Age Group, ED, participants per entry | Checking an athlete or team fits the event |
| TMS Create Tournament | Sport → Gender → Category → Age Group → ED, plus the ED's Scoring Nature | Building events and choosing legal formats |
| Scoring engine | Axis A and Axis B of the ED | Deciding how scores are entered and compared |

---

## 4. Data model

### 4.1 How the pieces connect

```
Sport
 ├─ Sport Types (set: Individual / Pair / Team)
 ├─ Category Type (one: Format / Weight / None)
 │    └─ if None: Sport Type (one) + Participants per entry live on the Sport
 ├─ Age Groups (required)
 ├─ Categories: Format categories OR Weight categories (never both)
 │    └─ each has a Sport Type (shown as a capsule)
 ├─ Scoring Natures (a list of Axis A × Axis B pairs; B6 also has legs)
 └─ Event Disciplines ── each has: name, Gender, Age Group, Category,
                         ONE Scoring Nature from the list, auto ED code,
                         and a derived (read-only) Participants per entry

 [Officiating: parked and hidden this phase]
```

### 4.2 Sport

| Field | Type | Required | Notes |
|---|---|---|---|
| Sport Name | Text, unique | Yes | |
| Sport Code | Text, unique | Yes | |
| Image | Upload | Open question | O3 |
| Rulebook | Upload | Open question | O3 |
| Sport Types | Multi-select: Individual, Pair, Team | Yes | **Decided.** |
| Category Type | **Single-select**: Format, Weight, None | Yes | **Decided** (rev c). Belt Rank dropped. |
| Sport Type (single) | One of the selected Sport Types | Only if Category Type = None | **Decided.** |
| Participants per entry | Whole number | Only if None and the type is Team | **Decided.** |
| Scoring Natures | List of pairs | Yes, at least one | **Decided** (rev c). Replaces "default + override". |
| Olympic Flag | Yes/No | Open question | O2 |
| Status | Draft / Active / Inactive | System | Section 11 |

### 4.3 Age Group

| Field | Type | Required | Notes |
|---|---|---|---|
| Name | Text | Yes | Tag only. Examples: "U14", "Junior", "Open". |
| Min age | Whole number | Yes | |
| Max age | Whole number | Yes | |
| Source | Global / Sport-specific | System | |
| Master request status | None / Requested / Approved / Rejected | System | For "Request to add to master" |

### 4.4 Format category

| Field | Type | Required | Notes |
|---|---|---|---|
| Name | Text | Yes | Unique within the sport |
| Sport Type | One of the sport's Sport Types | Yes | |
| Participants per entry | Whole number | Yes | Individual = 1, Pair = 2 (read-only). Team = entered (Proposed: 3 or more). |
| Genders | One or more | Yes | Male, Female, Mixed |
| Age Groups | One or more | Yes | From this sport's age groups |

### 4.5 Weight category

| Field | Type | Required | Notes |
|---|---|---|---|
| Label | Text | Yes | |
| Min (kg) | Number | Yes | |
| Max (kg) | Number | Yes | |
| Gender | One | Yes | From the sport's genders |
| Age Group | One | Yes | From this sport's age groups |
| Sport Type | One | Yes | Inherited when the sport has one Sport Type. Otherwise the admin picks one on the row. Shown as a capsule. |

### 4.6 Scoring Nature (one entry in the sport's list)

| Field | Type | Required | Notes |
|---|---|---|---|
| Axis A | Enum | Yes, except for B6 | Section 8.1 |
| Axis B | Enum | Yes | Section 8.2 |
| Legs | Ordered list of (Axis A, Axis B) | Only for B6 | Each leg is itself a pair |
| Aggregation rule | Sum of times / sum of converted points / sum of ranks | Only for B6 | |

### 4.7 Event Discipline

| Field | Type | Required | Notes |
|---|---|---|---|
| ED code | Text, generated | System | `ED-<name>-<sequence>`, unique per ED, read-only |
| Name | Text | Yes | Typed by the admin. Example: "100m" |
| Gender | One | Yes | |
| Age Group | One | Yes | |
| Category | One (Format or Weight category) | Yes, unless Category Type = None | Hidden when None |
| Scoring Nature | One from the sport's list | Yes | **Association, not override** |
| Participants per entry | Derived | System | From the category's Sport Type, or the sport's if None. Read-only. **No override.** |

---

## 5. The stepper (this phase)

| # | Step | Status |
|---|---|---|
| 1 | Basic Details | Build |
| 2 | Category Type | Build |
| 3 | Scoring Nature | Build |
| 4 | Event Disciplines | Build |
| 5 | Review & Publish | Build |
| (hidden) | Officiating | **Parked.** Commented out this phase. |

Exit button on every step: **Save & Exit**. It saves the sport as Draft and leaves the screen. Next is blocked until the step's required fields are valid. Back and Reset Changes stay as designed.

---

## 6. Step 1: Basic Details

### Rules
- **R1.** Sport Name and Sport Code are unique (case-insensitive).
- **R2.** Sport Type is a multi-select (Individual, Pair, Team). At least one is required.
- **R3.** Every category's Sport Type must be one of the sport's selected types.
- **R4.** Every selected Sport Type must be used by at least one category. Not needed when Category Type = None.

### Validations
- Name and code cannot be blank or only spaces.
- Uploads accept only the allowed file types and sizes (limits to be set, O12).

### Edge cases
| Scenario | Behaviour |
|---|---|
| Admin removes a Sport Type that a category uses | **Proposed:** block, name the categories. |
| Admin adds a Sport Type with no category | Allowed while editing. Step 5 blocks publishing (R4). |
| Name matches an existing sport only by case | Rejected as duplicate. |
| Save & Exit with required fields blank | Saves as Draft. |

### Acceptance criteria
- **AC-1.1** Sport Type options are Individual, Pair and Team. Mixed is not shown.
- **AC-1.2** Two Sport Types can be selected and are saved.
- **AC-1.3** Given a name or code already in use, when Next is clicked, then an error shows and Step 2 does not open.
- **AC-1.4** Given a required field is empty, when Next is clicked, then the field is highlighted and Next does not proceed.
- **AC-1.5** Save & Exit with required fields blank saves the sport as Draft.

---

## 7. Step 2: Category Type

The screen has three parts: **Age Groups** (always shown), the **Category Type cards**, and the **section for the selected card**.

### 7.1 Category Type cards
- Cards: **Format Based**, **Weight Based**, **None**. **Decided.**
- **Only one can be selected** (rev c). Choosing another asks for confirmation if the current one has data.
- **Belt Rank is removed.** Ignore any Belt Rank block still in the design.
- Unchecking or switching a card that already has data shows a confirm message. Confirming deletes that data.

### 7.2 Age Groups (required for every sport)

Age is **not** a Category Type. Every sport has Age Groups, and every category resolves to one. **Decided.**

- **R5.** Each Age Group has a name, a required min age and a required max age.
- **R6.** Min must be less than or equal to max. "Open" is an Age Group with a min and a max (for example max 100).
- **R7.** Age Groups **can overlap**. No overlap check. **Decided.** The name (even "U14") is only a tag.
- **R8.** The admin can tick global age groups from the shared master, or add a sport-specific one.
- **R9.** A sport-specific group is tagged "Sport-specific". The admin can send **Request to add to master**. The request does not change the sport's own group.
- **R10.** The tick boxes and the table must show the same groups at all times.
- **R11.** Global age groups are read-only in the table (delete only). Sport-specific ones can be edited and deleted.
- **R12.** The "age as of" date is **not** set here. It is set per tournament.
- **R13.** At least one Age Group is required before Next.

### 7.3 Format category (when Format Based is selected)

- **R14.** Each Format category has a name, a Sport Type, Genders, Age Groups, and participants per entry (Section 4.4).
- **R15.** The Sport Type dropdown offers only the Sport Types selected in Step 1.
- **R16.** Individual shows 1 (read-only). Pair shows 2 (read-only). Team shows a required number box.
- **R17.** Every category row shows its Sport Type as a **capsule** and the count, for example "Pair · 2 per entry". **Decided.**
- **R18.** **Mixed gender is not allowed on an Individual category.** Disable it in the UI and reject it on save. **Decided.**
- **R19.** Mixed Doubles is a Doubles (Pair) category with Gender = Mixed.
- **R20.** The men/women split inside a mixed team of more than 2 players is checked by Registration, not here. **Decided.**

### 7.4 When Category Type = None
- There are no categories. The sport holds one **Sport Type** and, for Team, **Participants per entry**.
- Age Groups are still required (R13).
- **Decided.** Football can stay on None with Team and 11.

### 7.5 Weight category (when Weight Based is selected)

- **R21.** Each weight row has a label, min kg, max kg, Gender, Age Group and Sport Type.
- **R22.** Min must be less than Max.
- **R23.** The Age Group dropdown shows only this sport's age groups. The Gender dropdown shows the sport's genders.
- **R24.** Sport Type is inherited when the sport has one Sport Type. Otherwise the admin picks it on the row. Shown as a capsule.
- **R25.** There is no Format column. A sport cannot be Format and Weight at the same time (rev c).

**Proposed, not confirmed. Build only after sign-off:**
- **P1.** Within one Gender + Age Group, a gap or overlap between weight ranges is an error.
- **P2.** Allow an open-ended top class, for example "+100 kg".
- **P3.** Fill the label from min and max (for example "60 to 80 kg"). The admin can edit it.
- **P4.** Block deleting an Age Group that weight rows use.

**Consequence to confirm (O14):** because a sport has only one Category Type, a sport whose events combine a style and a weight (Wrestling Freestyle and Greco-Roman, Karate Kata and Kumite) must carry the style in the ED name, or be set up as separate sports. The library cannot stop an ED named "Greco-Roman" from using a Freestyle-only weight class.

### Edge cases
| Scenario | Behaviour |
|---|---|
| Admin deletes an Age Group that a category uses | **Proposed:** block, list the categories. |
| Admin deletes a category that EDs use | **Proposed:** block, list the EDs. |
| Admin switches from Format to None | Confirm. Categories are deleted. Sport-level Sport Type and count are then required. |
| Admin switches from None to Format or Weight | The sport-level Sport Type and count are cleared. Each category sets its own. |
| Admin switches from Format to Weight | Confirm. Format categories are deleted. |
| Admin changes a category from Team to Pair | The Team number is cleared. The count becomes 2. |
| Two age groups share a name | **Proposed:** block duplicate names within a sport. |
| A global age group is later edited in the master | Sports that already ticked it keep their copy (F4). |
| Admin enters a Team count of 1 or 2 | **Proposed:** reject. Use Individual or Pair. |

### Acceptance criteria
- **AC-2.1** Step 2 shows cards Format Based, Weight Based and None, with no Belt Rank card.
- **AC-2.2** Selecting one card deselects the others.
- **AC-2.3** Switching a card that has data shows a confirm message. Cancel keeps the data. Confirm deletes it.
- **AC-2.4** For every Category Type (including None), the Age Group section is visible.
- **AC-2.5** An age group with min greater than max cannot be saved.
- **AC-2.6** Two age groups with overlapping ranges both save with no error.
- **AC-2.7** A ticked global age group appears in the table. Unticking removes it.
- **AC-2.8** A sport-specific age group shows a "Sport-specific" tag and a "Request to add to master" action.
- **AC-2.9** Sport Type Individual shows count 1, not editable.
- **AC-2.10** Sport Type Pair shows count 2, not editable.
- **AC-2.11** Sport Type Team requires a number before save.
- **AC-2.12** On an Individual category, the Mixed gender option is disabled.
- **AC-2.13** Sport Type Pair with Gender Mixed saves ("Mixed Doubles").
- **AC-2.14** Each category row shows a Sport Type capsule and the count, for example "Pair · 2 per entry".
- **AC-2.15** A weight row has no Format column.
- **AC-2.16** When the sport has more than one Sport Type, each weight row requires a Sport Type.
- **AC-2.17** With None and Sport Type Team, a participants-per-entry number is required at sport level.
- **AC-2.18** With no Age Group, Next is blocked with an error.

---

## 8. Step 3: Scoring Nature

The admin adds **one or more Scoring Natures** to the sport. Each Event Discipline later picks one of them. **Decided** (rev c): a sport can have many Axes, one per kind of event. There is no sport default and no override.

### 8.1 Axis A: what is measured and which way wins

| Code | Name | Which way wins | Examples |
|---|---|---|---|
| A1 | Points | Higher | Football, Basketball, Tennis |
| A2 | Time | **Lower** | Athletics track, Swimming |
| A3 | Distance | Higher | Long jump, Javelin |
| A4 | Mass | Higher | Weightlifting |
| A5 | Count | Declared per metric | Archery hits (higher), golf strokes (**lower**) |
| A6 | Judged | Higher | Gymnastics, Diving |
| A7 | None | None | Walkover, submission |

The winning direction is always declared. Never assume "higher wins".

### 8.2 Axis B: how the measurement becomes a result

| Code | Name | How it works | Examples |
|---|---|---|---|
| B1 | Single value | One number settles it (also a match's final score) | 100m, Football |
| B2 | Nested units | Win small units to win the whole | Tennis, Volleyball |
| B3 | Best-of-attempts | Several tries, best valid one counts | Javelin, Weightlifting |
| B4 | Progressive bar | Pass or fail against a rising bar, then countback | High jump, Pole vault |
| B5 | Single metric, whole field | A whole field ranked together, no "vs" | Athletics finals, Swimming heats |
| B6 | Aggregate legs | Several legs added up, each with its own Axis A/B | Relay, Triathlon, Decathlon |
| B7 | Direct outcome | No measurement, a rule names the winner | Walkover, forfeit |

A live-climbing scoreboard (Football) is **B1**, not B4.

### 8.3 Which combinations are allowed

✅ valid · 🟡 unusual but allowed · 🚫 blocked

| Axis A ↓ / Axis B → | B1 | B2 | B3 | B4 | B5 | B6 | B7 |
|---|---|---|---|---|---|---|---|
| **A1 Points** | ✅ | ✅ | 🟡 | 🚫 | 🟡 | 🟡 | 🚫 |
| **A2 Time** | ✅ | 🟡 | ✅ | 🚫 | ✅ | ✅ | 🚫 |
| **A3 Distance** | 🟡 | 🚫 | ✅ | ✅ | ✅ | ✅ | 🚫 |
| **A4 Mass** | 🟡 | 🚫 | ✅ | 🟡 | ✅ | ✅ | 🚫 |
| **A5 Count** | ✅ | 🟡 | ✅ | 🟡 | ✅ | ✅ | 🚫 |
| **A6 Judged** | ✅ | 🟡 | ✅ | 🚫 | ✅ | ✅ | 🚫 |
| **A7 None** | 🚫 | 🚫 | 🚫 | 🚫 | 🚫 | 🚫 | ✅ |

### 8.4 Rules

- **R26.** The sport has a **list** of Scoring Natures. At least one is required.
- **R27.** Adding a Scoring Nature picks Axis A and Axis B. Duplicate pairs are not allowed. **Proposed.**
- **R28.** **A7 and B7 only go together.** Block every other pair.
- **R29.** The two dropdowns filter each other in any order.
- **R30.** 🟡 combinations stay selectable. Do not hide them.
- **R31.** If the matrix changes later, sports and EDs already saved are never made invalid.
- **R32.** When Axis B = B6, Axis A is disabled and shows "Defined per leg". It is not required.
- **R33.** B6 requires an **ordered list of legs**, each with its own Axis A and Axis B (same matrix filter), and an **aggregation rule**.
- **R34.** A B6 entry with no legs cannot be saved.
- **R35.** A Scoring Nature that EDs use cannot be edited or deleted. **Proposed**, O13. The message lists the EDs.
- **R36.** Each Scoring Nature is shown as "A1 * B1" in the Step 4 dropdown.

### 8.5 What follows automatically (do not store these)

| Derived value | Rule |
|---|---|
| **Sides** | B5 → a field of N with no "vs". Everything else → two sides. (Not the same as participants per entry.) |
| **Comparator** | Defaults from Axis A's winning direction. Can be overridden per metric for real exceptions. |
| **Draw or dead heat allowed** | A7 and B7 → only if the tournament format allows. B5 → dead heats always possible. All measured natures → a tie is possible when values are equal. |
| **Legal formats** | B5 rules out brackets and Round Robin. A7 and B7 rule out every tie-break that needs a measured value. |

### 8.6 Where the rest of scoring lives
Win-condition numbers (points to win a set, deuce, time limits), tie-break choices and templates are set in **TMS** at tournament creation. **Decided.** The library stores only the shape.

### Edge cases
| Scenario | Behaviour |
|---|---|
| Athletics: 100m is A2 × B1 and High Jump is A3 × B4 | Add both to the list. Each ED picks its own. |
| Admin adds an unusual 🟡 pair | Allowed. |
| Admin tries to delete a Scoring Nature that EDs use | **Proposed:** blocked, EDs listed. |
| Admin switches Axis B to B6 after choosing Axis A | Axis A is cleared and disabled. |
| Admin switches Axis B away from B6 | Leg list is deleted after a confirm. Axis A becomes required. |
| The list is empty and the admin clicks Next | Blocked: at least one is required. |

### Acceptance criteria
- **AC-3.1** Given Axis A = A7, Axis B shows only B7. Given Axis B = B7, Axis A shows only A7.
- **AC-3.2** Given Axis A = A3, B2 and B7 are not offered.
- **AC-3.3** A blocked pair is rejected even if sent by another route.
- **AC-3.4** A 🟡 combination can be added.
- **AC-3.5** Given Axis B = B6, Axis A is disabled with "Defined per leg".
- **AC-3.6** B6 with no legs cannot be saved. B6 with legs and an aggregation rule saves.
- **AC-3.7** The admin can add several Scoring Natures and they appear in a list.
- **AC-3.8** Adding the same pair twice is rejected (Proposed).
- **AC-3.9** With an empty list, Next is blocked.
- **AC-3.10** Sides, Comparator, Draw and Legal formats are not stored as fields.
- **AC-3.11** A Scoring Nature used by an ED cannot be deleted or edited (Proposed).

---

## 9. Hidden step: Officiating (Parked)

- The old "Participant Officiating" step is **commented out this phase**. The stepper shows five steps.
- The participant half is removed for good. Sport Type on the category now covers it.
- Whether officiating roles (and min and max counts) come from ATOM roles or stay in the library is undecided (O1).
- Publishing does **not** require officiating data.
- Quota and roster size are not here. They are set in ATOM at project creation.

---

## 10. Step 4: Event Disciplines

### 10.1 The screen
Title: **Add Event Discipline (Mini-Cascade)**. Five required fields and an **Add** button:

| Field | Control | Notes |
|---|---|---|
| Event Discipline | Text | Typed. Example: "100m" |
| Gender | Dropdown | The sport's genders |
| Age Group | Dropdown | This sport's age groups |
| Category | Dropdown | Lists the sport's categories. Each option shows a **Sport Type capsule** (Individual / Pair / Team). Hidden when Category Type = None. |
| Scoring Nature (Axis A * Axis B) | Dropdown | Only the Scoring Natures added in Step 3, shown as "A1 * B1" |

Below the form is a table:

| Column | Shows |
|---|---|
| Discipline | Name, and the ED code underneath (for example "ED-100m-01") |
| Gender | Tag |
| Age | Age Group name |
| Category | Category name with its Sport Type capsule |
| Scoring Nature | For example "A1 * B1" |
| Participant(s) | Derived and read-only, worded "Individual · 1 per entry", **not** "1/side" |
| Action | Edit, delete |

### 10.2 Rules
- **R37.** All five fields are required (Category is hidden when None). **Add** stays disabled until they are valid.
- **R38.** The fields can be filled in **any order**. Each dropdown shows only values that still make a valid combination with what is already chosen. An invalid combination can never be selected.
- **R39.** A Format category is valid only for its own Genders and Age Groups. A weight category is valid only for its own Gender and Age Group.
- **R40.** Mixed gender is never offered with an Individual category (it follows from R18).
- **R41.** **Scoring Nature is an association.** The ED picks one from the Step 3 list. There is no default, no Override toggle and no "overridden" badge.
- **R42.** **Participants per entry is derived and read-only.** It comes from the category's Sport Type (Individual 1, Pair 2, Team the entered number), or the sport's if Category Type = None. No override.
- **R43.** **ED code** is generated as `ED-<name>-<sequence>` and is **unique per ED**. It is read-only and does not change after creation. (What exactly goes in the name part is O15.)
- **R44.** The same combination (ED name, Gender, Category, Age Group) cannot be added twice under one sport.
- **R45.** Editing an ED keeps its code.
- **Proposed (O16):** for a Weight sport, choosing a weight category fills Gender and Age Group automatically and locks them, because the weight row already fixes both.

### Edge cases
| Scenario | Behaviour |
|---|---|
| Category Type = None | No Category field. Participants come from the sport. |
| Sport has one Scoring Nature | It still has to be chosen. Nothing is pre-filled. **Proposed:** pre-select it when there is only one. |
| Step 3 list is empty | The Scoring Nature dropdown is empty. Add is blocked. Step 3 must have at least one. |
| Admin deletes a category or age group that EDs use | **Proposed:** block, list the EDs. |
| Admin deletes an ED already used by a Project or tournament | **Proposed:** block. Deactivate instead. |
| Admin changes a category's Sport Type after EDs exist | **Proposed:** allowed in the library. Tournaments already created keep their frozen copy. |
| Two EDs differ only by name casing | Treated as duplicates (R44). |
| Two different EDs generate the same code | Not possible. The sequence makes each code unique. |

### Acceptance criteria
- **AC-4.1** The form shows ED name, Gender, Age Group, Category and Scoring Nature, with an Add button.
- **AC-4.2** Add is disabled until all required fields are filled.
- **AC-4.3** The Category dropdown shows each option with a Sport Type capsule.
- **AC-4.4** For a sport with Category Type None, the Category field is not shown.
- **AC-4.5** The Scoring Nature dropdown lists only the Scoring Natures from Step 3, shown as "A1 * B1".
- **AC-4.6** Given an Individual category is chosen, the Mixed gender option is not offered.
- **AC-4.7** Given Gender is chosen first, the Category and Age Group dropdowns show only valid values. The same holds in any other order.
- **AC-4.8** Adding an ED creates a row with an ED code. The code is unique and read-only.
- **AC-4.9** Adding the same combination twice is rejected with a message.
- **AC-4.10** The Participant(s) column reads "Individual · 1 per entry", "Pair · 2 per entry" or "Team · N per entry".
- **AC-4.11** The table has no "overridden" badge and the ED form has no Override toggle.
- **AC-4.12** Editing an ED does not change its code.
- **AC-4.13** Save & Exit saves the sport as Draft with the EDs added so far.

---

## 11. Step 5: Review & Publish, and status

- Shows a read-only summary of Steps 1 to 4 with an Edit link for each.
- **Publish** makes the sport Active. **Save & Exit** keeps it as Draft.

### Rules to publish (Active)
- **R46.** Sport name, code and at least one Sport Type.
- **R47.** At least one Age Group.
- **R48.** Category data matches the Category Type: Format needs at least one Format category, Weight needs at least one weight row, None needs a sport-level Sport Type (and a count if Team).
- **R49.** Every selected Sport Type is used by a category, unless None.
- **R50.** At least one Scoring Nature.
- **R51.** At least one Event Discipline, and **every ED has a Scoring Nature**.
- **R52.** Officiating is **not** required while parked.

If any rule fails, Publish is blocked and the summary shows which step to fix.

| Status | Meaning | Visible to Project Configuration |
|---|---|---|
| Draft | Saved but incomplete | No |
| Active | Complete and published | Yes |
| Inactive | Turned off by an admin | No (new Projects only) |

- **R53.** Making a sport or an ED Inactive stops **new** use only. Existing Projects, registrations and tournaments are not changed. **Decided.**
- **R54.** Editing an Active sport is allowed. Changes apply to new use only (F4).

### Acceptance criteria
- **AC-5.1** Given no Event Discipline, Publish is blocked and the message points to Step 4.
- **AC-5.2** Given an ED with no Scoring Nature, Publish is blocked.
- **AC-5.3** Given all rules pass, Publish makes the sport Active and Project Configuration can select it.
- **AC-5.4** Given Save & Exit, the sport is Draft and Project Configuration does not list it.
- **AC-5.5** Given a Draft or Inactive sport, Project Configuration does not list it.

---

## 12. Rules that cut across steps

| Topic | Rule |
|---|---|
| Mixed | A gender value only. Mixed + Individual is invalid. |
| Age | Required for every sport and category. Overlaps allowed. |
| Category Type | One per sport: Format, Weight or None. |
| Participants per entry | Derived from Sport Type (1, 2) or entered (Team). On the category, or on the sport if None. No ED override. |
| Sport Type | Multi-select on the sport. One value per category, shown as a capsule. |
| Scoring Nature | A list on the sport. Each ED picks one. No default, no override. |
| ED code | Auto-generated, unique per ED, never changes. |
| TMS | Reads only. Never writes to the library. |
| Scoring numbers | Win-condition numbers and tie-breaks live in TMS. |
| Freeze | Editing the library never changes anything already created downstream. |
| Delete safety | Deleting anything used by another record is blocked (**Proposed** in each edge-case table). |
| Exit button | **Save & Exit** on every step. |

---

## 13. Out of scope

| Item | Lives in |
|---|---|
| Win-condition numbers (points to win a set, deuce, time limits) | TMS, at tournament creation |
| Tie-break and countback choices | TMS |
| Scoring templates | TMS (the Sports Library has none) |
| Team ties made of several matches ("rubbers", for example Thomas Cup) | TMS |
| Quota and roster size | ATOM, at project creation |
| Men/women split in a mixed team | Registration check |
| Which age group an athlete enters when several match | Registration or TMS |
| Age "as of" date | Per tournament |
| Weigh-in or physical checks | Not designed |
| Belt Rank category | Parked |
| Officiating roles and the Officiating step | Parked and hidden this phase |
| Bulk CSV import | **Planned, not V1** (Section 15). V1 only has to keep one shared validation engine (15.9). |
| Project Configuration screen design | Separate design |
| Screen gaps already commented by the designer (for example the B6 legs screen, hiding Category when None) | Design |

---

## 14. Open items

| # | Item | Owner | Status |
|---|---|---|---|
| O1 | Officiating roles: from ATOM roles or independent? | Product owner | **Parked.** Step hidden this phase. |
| O2 | Is the **Olympic Flag** field still needed on Step 1? | Product owner | Open |
| O3 | Are **Image** and **Rulebook** required or optional? | Product owner | Open |
| O6 | Weight validations and auto-label (P1 to P4). | Product owner | Proposed |
| O7 | Smallest **Team** count (Proposed: 3). | Product owner | Proposed |
| O8 | Delete and change behaviours marked **Proposed** (blocking deletes, duplicate age group names, single-option pre-select). | Product owner | Proposed |
| O10 | Anything that reads Sport Type as a single value (sport list, filters, reports) must handle several values. | Dev | To do |
| O11 | Should a tournament event also freeze the category and participants per entry, not only Scoring Nature? | Product owner | Proposed: yes |
| O12 | Allowed file types and sizes for Image and Rulebook. | Dev and design | Open |
| O13 | Editing or deleting a Scoring Nature that EDs use. | Product owner | Proposed: block |
| O14 | One Category Type per sport: Wrestling and Karate style × weight consequence (Section 7.5). | Product owner | Awaiting confirmation |
| O15 | **ED code name part.** Format is `ED-<name>-<sequence>`. Is the name the Sport Code (the screen shows `FOO-01`), the Sport Name, or the ED name? Is the sequence per sport and zero-padded? | Product owner | Open |
| O16 | Weight sports: auto-fill and lock Gender and Age Group when a weight category is chosen. | Product owner | Proposed: yes |

---

## 15. Bulk CSV import (PLANNED, NOT V1)

**Status: planned for later. Do not build in V1.** It is written down now so that V1 is built in a way that makes it cheap to add. See 15.9 for what V1 must do today.

### 15.1 What it does (decided)
- An admin can **create a sport**, or **add Event Disciplines to an existing sport**, by uploading CSV files instead of using the screens.
- **Everything an ED needs is created too.** If the files carry new age groups, categories or Scoring Natures that the ED rows use, they are created in the same import.
- **All or nothing.** If any row has an error, nothing is created.
- **A downloadable template** is provided.
- **Create only.** Import never edits or deletes anything.
- **A new sport lands as Draft.** The admin reviews it in the stepper and publishes there. Import never publishes.
- **Master Admin only.** Every import is logged: who, when, which file, the result.
- Image and rulebook are not in the files. They are uploaded in the UI.

### 15.2 One import format (merged)
There is one format for both cases. The upload is a **zip of CSV files**. Every file is optional except where noted.

| File | What it does |
|---|---|
| `sport.csv` | **Present:** a new sport is created. **Absent:** the import adds to an existing sport, chosen in the import dialog (it must exist and be Draft or Active). |
| `age_groups.csv` | Creates sport-specific age groups, and links global ones to the sport. |
| `format_categories.csv` or `weight_categories.csv` | Creates categories. Only the file matching the sport's Category Type is accepted. Neither is used for None. |
| `scoring_natures.csv` | Creates Scoring Natures. |
| `event_disciplines.csv` | Creates the EDs. Optional when `sport.csv` is present (the sport stays Draft with no EDs). |

**Simple case:** a single `event_disciplines.csv` for an existing sport, when everything it references already exists.

**Reference rule.** Every name an ED row uses (age group, category, Scoring Nature) must resolve to **either** an item in the uploaded files **or** an item already in the target sport. If it resolves to neither, it is an error. If it resolves to both (it already exists **and** is in the files), it is a duplicate error, because import only creates.

### 15.3 File formats
General: UTF-8 (a BOM is accepted), comma-separated, one header row with exactly the names below, no extra columns. Lists inside a cell use `|` (for example `Male|Female`). Names match case-insensitively with spaces trimmed. A name cannot contain `|`.

**`sport.csv`** (exactly one row)

| Column | Required | Notes |
|---|---|---|
| sport_name | Yes | Unique |
| sport_code | Yes | Unique |
| sport_types | Yes | `Individual`, `Pair`, `Team`, separated by `\|` |
| category_type | Yes | `Format`, `Weight` or `None` |
| sport_type_if_none | Only if None | One of the sport types |
| participants_if_none | Only if None and Team | Whole number |

**`age_groups.csv`**

| Column | Required | Notes |
|---|---|---|
| age_group_name | Yes | |
| source | Yes | `global` or `sport_specific` |
| min_age, max_age | Only for `sport_specific` | For `global` the range comes from the master |

**`format_categories.csv`**: `category_name, sport_type, participants_per_entry, genders, age_groups`
`participants_per_entry` is blank for Individual and Pair, and required for Team.

**`weight_categories.csv`**: `label, min_kg, max_kg, gender, age_group, sport_type`

**`scoring_natures.csv`**: `axis_a, axis_b`. Codes only (A1 to A7, B1 to B7).

**`event_disciplines.csv`**: `ed_name, gender, age_group, category, axis_a, axis_b`
- `category` is blank when the Category Type is None.
- There is **no ED code column and no participants column**. The system generates the code and derives the count. A file that contains either column is rejected.

**Example (Badminton)**
```
event_disciplines.csv
ed_name,gender,age_group,category,axis_a,axis_b
Singles,Male,U17,Singles,A1,B2
Doubles,Mixed,U17,Doubles,A1,B2
```

### 15.4 Validations
**File level**
- Not UTF-8, wrong, missing or duplicate headers, unknown column, empty file, a file that does not belong (for example both category files), or more rows than the limit.
- `sport.csv` with more than one row.
- A target sport that is missing, Inactive, or not chosen (when `sport.csv` is absent).

**Row level**
- Required fields present. Enums match (Gender Male, Female or Mixed. Sport Type Individual, Pair or Team. Axis A1 to A7 and B1 to B7).
- Min age at most max age. Min kg below max kg. Whole numbers where numbers are expected.
- Individual count blank or 1. Pair blank or 2. Team required (proposed: 3 or more).

**Rule checks (the same rules as the screens)**
- Sport name and code are unique.
- Every category's Sport Type is one of the sport's Sport Types.
- **Mixed is not allowed on an Individual category.**
- Each Axis pair is legal under the matrix (A7 only with B7). No duplicate pairs.
- Category Type None: the sport-level Sport Type is given, and a count for Team.
- An ED row is valid for its category: its gender and age group must be allowed by that category (for a weight category, equal to that row's).
- A blank category is allowed only when the Category Type is None.
- No duplicate ED (name, Gender, Category, Age Group), within the files or against EDs already in the sport.
- **B6 (Aggregate legs) is not supported in the CSV.** The row is rejected with "add this in the screen".

**Warnings only** (these block Publish later, not the import)
- A selected Sport Type that no category uses.
- Weight gaps or overlaps, once those rules (P1 to P4) are confirmed.
- Missing image or rulebook.

**All or nothing:** one error anywhere means nothing is created.

### 15.5 Procedure
1. Open Bulk import in the Sports Library and **download the template** (Section 15.6).
2. Fill it in and upload the zip (or the single ED file). Pick the target sport if `sport.csv` is absent.
3. **Dry run.** The system validates everything. Nothing is saved.
4. If there are errors, show a report: file, row, column, message and a fix hint. The admin can download it. Nothing is created.
5. If it is clean, show a summary ("1 sport, 3 age groups, 2 categories, 2 Scoring Natures, 24 EDs") and any warnings.
6. The admin confirms. Everything is created in **one transaction**.
7. The admin lands on the new sport at Review & Publish (new sport) or on its ED list (existing sport).
8. The import is written to the log.

### 15.6 Downloadable template
- **Two downloads:** "Create a sport" (all files) and "Add to an existing sport" (the ED file and the optional ones).
- Each file has the header row, one or two example rows, and a README listing the allowed values for each column.
- The template carries a **template version**. A file made from an older version is rejected with "download the latest template" (proposed).
- **Proposed:** the "Add to an existing sport" template is generated per sport and includes a read-only `reference_data.csv` listing that sport's current age groups, categories and Scoring Natures, so the admin copies exact names.

### 15.7 Edge cases
| Scenario | Behaviour |
|---|---|
| Excel saves a semicolon file | Show a clear message ("use comma-separated"). A BOM is accepted. |
| A global age group name is not in the master | Error with the hint "use sport_specific". |
| Admin double-clicks Confirm, or uploads the same file twice | The second is blocked as a duplicate. |
| The same ED name appears for two genders | Allowed. Only the full combination must be unique. |
| An ED references a category that is in the files and also already in the sport | Duplicate error (create only). |
| Adding EDs to an Active sport | Allowed (editing an Active sport is allowed). |
| The sport is being edited in the screen during an import | The import locks the sport. The screen shows a "import in progress" message. |
| A sport-specific age group is created by import | No master request is sent. "Request to add to master" stays a UI action. |

### 15.8 Acceptance criteria (for the future build)
- **AC-I.1** A clean upload creates the sport (as Draft) and every row in every file.
- **AC-I.2** Given one invalid row anywhere, then nothing is created and the report lists every error.
- **AC-I.3** Given `sport.csv` is absent and a target sport is chosen, then the files add to that sport.
- **AC-I.4** Given an ED references a new category defined in the same upload, then both are created.
- **AC-I.5** Given an ED references something in neither the files nor the sport, then it is an error.
- **AC-I.6** Given an ED file with Mixed gender on an Individual category, then it is rejected.
- **AC-I.7** Given an ED-code or participants column, then the file is rejected.
- **AC-I.8** Each created ED gets a generated, unique ED code in row order.
- **AC-I.9** Given the same file is uploaded twice, then the second import is blocked.
- **AC-I.10** Given a B6 row, then it is rejected with "add this in the screen".
- **AC-I.11** The dry run saves nothing.
- **AC-I.12** The template downloads with headers, examples and a README.
- **AC-I.13** Only a Master Admin can import. Every import is logged.
- **AC-I.14** Import never publishes. The sport stays Draft.

### 15.9 What V1 must do today so import is cheap later
1. **One validation engine.** All rules in this guide (Mixed + Individual, Axis matrix, duplicates, valid combinations) live in a shared service. The UI calls it. Import will call the same one. Do not put rules only in the screen code.
2. **Create through a service, not through the screen.** "Create sport", "create age group", "create category", "create Scoring Nature" and "create ED" are callable operations that can run inside one transaction.
3. **ED code generation** is a service that allocates the sequence inside a transaction.
4. **Names are the lookup keys** within a sport, so name matching must be case-insensitive and unique per sport (age group, category, Scoring Nature).
5. Keep a **draft** state for sports, so import has somewhere safe to land.

### 15.10 Scalability plan
| Area | Plan |
|---|---|
| **Limits** | Configurable: file size, rows per file, files per upload. Start small (proposed 500 EDs per upload) and raise as needed. |
| **Background jobs** | An import is a **job** with a status: Uploaded → Validating → Ready (or Has errors) → Importing → Done or Failed. Large files run in the background. The admin gets a notification (ATOM Notifications) when it finishes. |
| **All or nothing at scale** | Validate in memory, write into staging, then commit in one transaction. Never leave half a sport. |
| **Repeat safety** | A file fingerprint plus the target sport blocks duplicate submissions. |
| **Concurrency** | The target sport is locked while its import runs. ED codes are allocated inside the transaction so two imports never clash. |
| **Error reports** | Show the first N errors on screen and the total count. The full list is a download. |
| **Versioning** | Template and file format carry a version. Older versions work for a stated window, then are rejected. |
| **Same engine for API** | Dry-run and import are two operations that a future API can call for integrations, with the same rules. |
| **Round trip** | A future "Export sport" produces these same files, so an admin can export, edit and re-import (new sport or new EDs). |
| **Later modes** | Update by ED code, multi-sport batch, XLSX, B6 legs, an opt-in partial-import mode, locale-aware number formats. |
| **Audit** | Keep the import log (who, when, file, counts, result). Retention to be decided. |

### 15.11 Open items for bulk import
| # | Item | Status |
|---|---|---|
| BI1 | Row and size limits (proposed 500 EDs per upload). | Open |
| BI2 | Template version window (how long an older template stays accepted). | Open |
| BI3 | Whether the per-sport template with `reference_data.csv` is wanted. | Proposed |
| BI4 | Log retention period. | Open |
| BI5 | Whether Team count minimum is 3 (same as O7). | Proposed |

---

## 16. Related documents

- `module_tms_sports_library.md`: full PRD with decision history.
- `module_tms_sports_library_flow_v2.md`: the four-stage flow.
- `module_tms_sports_library_flow.md`: v1 of the flow, superseded.
- `module_tms_sport_taxonomy_cascade.md`: the Create Tournament picker. Its Singles/Doubles Sport Category examples are now covered by Sport Type on the category.
- `module_tms_scoring_axis_guardrails.md`: source of the Axis A × B matrix.
