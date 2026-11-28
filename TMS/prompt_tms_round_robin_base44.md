---
name: prompt-tms-round-robin-base44
description: Copy-paste Base44 prompts for a front-end-only TMS admin prototype — Part 1 Round Robin (config, position-slot allocation board, Berger bye preview), Part 2 Elimination (derived draw size, Custom/Random/Seeded allocation, Serpentine placement, phantom-propagation byes, Double Elimination WB/LB/bracket reset).
metadata:
  type: project
---

# Base44 prompts — TMS admin flow (front-end only)

Two parts, one prototype. **Part 1 (Round Robin)** below; **Part 2 (Elimination)** follows it and replaces Part 1's "Not implemented" stub in Step 1.

Paste **Phase 1** first. Get it working. Then paste Phase 2, then Phase 3. Do not paste all three at once — Base44 degrades badly on prompts this long in a single shot. Same rule applies to Part 2.

Related spec: [[module-tms-format-round-robin]], [[module-tms-round-robin-edge-cases]], [[module-tms-round-robin-bye-allocation]], [[module-tms-format-elimination]], [[module-tms-elimination-edge-cases]], [[module-tms-double-elimination-and-placement-matches]].

---

# PART 1 — ROUND ROBIN

---

## PHASE 1 — Config + allocation board

```
Build a front-end-only React prototype: a tournament admin flow for creating a Round Robin
competition. NO backend, NO database, NO entities, NO auth. All state lives in React state.
Mock data is hardcoded in the source. Nothing persists on refresh — that is intentional.

This is a functional prototype of a real product spec, not a mockup. The scheduling maths
must be correct and verifiable. Follow the algorithms exactly as written below.

=== MOCK DATA ===

Hardcode an array of 16 teams. Each: { id, name, seed, club, region }.
Use realistic names, e.g. "Northside Rovers", "Kestrel FC", "Harbour United"...
Seeds 1-16, unique. Regions drawn from: North, South, East, West (roughly 4 each).
Add a control in the header to change the active team count between 3 and 16
(slice the array) so all group-size and parity cases can be tested quickly.

=== SCREEN STRUCTURE ===

A 4-step wizard with a persistent step indicator across the top:
  1. Competition Setup
  2. Round Robin Rules
  3. Group Allocation
  4. Review & Publish

Back/Next at the bottom. Next is disabled with an inline reason when the step is invalid.
Never silently disable a button — always render the blocking reason next to it.

=== STEP 1 — Competition Setup ===

Fields: Competition Name (text, required), Sport (select: Football, Basketball, Cricket,
Badminton, Volleyball), Format (select: Round Robin, Single Elimination, Double Elimination).

Only "Round Robin" is implemented. If the user picks an Elimination format, show an inline
notice "Not implemented in this prototype" and disable Next.

=== STEP 2 — Round Robin Rules ===

Fields, with LIVE validation as described:

1. Number of Groups (number, min 1)
   - Reject if groups > participant count. Message: "Number of groups cannot exceed total
     participants."
   - On change, show the resulting distribution as a live chip row, e.g. for 11 teams in
     2 groups: [Group A · 6] [Group B · 5 (odd — byes)]

2. Group size is NOT a user input. It is derived. Show it read-only.
   DISTRIBUTION ALGORITHM (exact):
     base = floor(N / G); remainder = N % G
     The first `remainder` groups get (base + 1) members; the rest get `base`.
   This guarantees largest and smallest group differ by at most 1. Never allow any other
   distribution. Reject any config where a group would have fewer than 2 members.

3. Participants Play Each Other: radio — "Once (Single RR)" | "Twice (Double RR)"
   Live match count, computed per group and summed:
     Single: n*(n-1)/2 per group.  Double: n*(n-1) per group.
   Show total matches and total rounds. If total matches > 60, show an amber warning:
   "Competition duration may increase significantly."

4. Group Allocation Method: radio — Random | Seeded | Manual
   Show a one-line helper under each:
     Random  — "Draw is randomised. Reproducible from a stored draw seed."
     Seeded  — "Teams distributed by seed ranking."
     Manual  — "You place each team into a specific group position."

5. Seeding Method: select — No Seeding | Ranking Based | Serpentine (recommended) | Custom
   VISIBLE ONLY when Allocation Method = Seeded. It must disappear entirely otherwise,
   not just grey out.

6. Direct Qualifiers Per Group (number, min 1)
   - Reject if > smallest group size. Message: "Cannot advance more teams than the
     smallest group contains."
   - Warn if == smallest group size: "No elimination will occur in this stage."
   - Show derived: "Total qualifying: X teams"

7. Bye Points: radio — "None (0)" [default, pre-selected] | "Winner Credit"
   VISIBLE ONLY when at least one group will be odd. Under "Winner Credit" show a red
   helper: "Not recommended — distorts cross-group comparison. In Round Robin every team
   still plays every opponent, so a bye is not a missed match."

8. Tiebreaker Rules: a reorderable list, default order —
   Points, Head-to-Head, Goal Difference, Goals Scored, Fair Play, Toss.
   Drag to reorder. Display as a numbered priority cascade.

=== STEP 3 — GROUP ALLOCATION BOARD (the centrepiece) ===

CRITICAL CONCEPT: teams are never dropped into a group "container". Every group renders as
a fixed column of NUMBERED POSITION SLOTS — Position 1, Position 2, ... Position N — where N
is that group's derived size. The slots always exist. A team occupies a slot. This makes
capacity structural: there is no extra slot to overfill.

Position number matters: it determines which round that team sits out (see Phase 2).

Layout: a left "Unassigned Teams" panel, and a responsive grid of group cards to the right.

Each group card header shows:
  Group A · 6 positions · 4 filled
  and a parity pill: "EVEN — no byes" (grey) or "ODD — byes active" (amber)

Each position slot renders as a row:
  [ 3 ]  Kestrel FC          seed 7 · North        [x]
  [ 4 ]  Empty                                      (dashed border, muted)

--- THE UI MUST REACT TO ALLOCATION METHOD ---

MANUAL:
  - Unassigned panel is populated with all teams. Sort control: by name / by seed / by region.
  - Drag a team from the panel onto any empty slot.
  - Drag a team from a slot back to the panel to unassign.
  - Drag a team onto an OCCUPIED slot => SWAP the two teams. Do not reject, do not stack.
    Show a brief "Swapped" toast naming both teams.
  - Drag a team between two slots (same or different group) => also a swap.
  - MANDATORY: also implement a click-to-place fallback for every drag interaction —
    click a team to select it (highlighted), then click a slot to place it. Click a selected
    team again to deselect. HTML5 drag and drop is unreliable on touch and in some
    embedded previews; the click path must do everything drag does.
  - Keyboard: slots and team chips are focusable, Enter selects/places, Escape deselects.
  - "Clear All" and "Auto-fill remaining randomly" buttons.
  - Next is blocked while any slot is empty. Show "3 positions still empty."

RANDOM:
  - Unassigned panel is REPLACED by a draw panel showing a "Draw Seed" (a random 8-char
    string) and a large "Generate Draw" button.
  - On click: animate teams filling slots sequentially, ~60ms apart, group by group.
  - Slots are NOT draggable. Each slot shows a small lock icon.
  - After drawing, show "Re-draw" (generates a new seed) and display the seed prominently
    with a copy button and the caption "Reproducible from this seed."
  - Add a secondary link "Override manually" — switches the board into Manual behaviour
    and stamps an amber banner: "Draw manually modified — no longer reproducible from seed."

SEEDED:
  - Unassigned panel is REPLACED by a read-only summary of the seeding method in effect.
  - Slots auto-fill immediately and re-fill whenever config changes. Not draggable.
  - Each occupied slot shows the seed number as a prominent badge.
  - PLACEMENT ALGORITHM:
      Ranking Based: seed 1 -> Group A, seed 2 -> Group B, ... wrapping around.
      Serpentine:    snake order. For 4 groups: A=1,B=2,C=3,D=4, then D=5,C=6,B=7,A=8,
                     then A=9,B=10,... Reverse direction every pass.
      No Seeding:    same as Random.
      Custom:        behaves as Manual.
  - POSITION ORDER WITHIN A GROUP — add a toggle above the board:
      [ ] Randomise position order within odd groups (recommended)
    OFF: position order = seed order, so the group's top seed occupies Position 1.
    ON:  group membership stays seed-driven, but positions within each odd group are shuffled.
    When OFF and any group is odd, show an amber note:
    "The top seed in every odd group will sit out Round 1. This is a predictable pattern."
    This toggle exists to make a real open design question testable — keep it visible.

--- LIVE REACTIVITY (all methods) ---

  - Changing group count or team count on an earlier step rebuilds the board. If any
    placement exists, confirm first: "Changing the group count will clear all placements."
  - Parity pills update instantly as slots fill.
  - Nothing about the board may be computed only on Next — everything recomputes on change.

=== STEP 4 — REVIEW & PUBLISH ===

Read-only summary: all Step 2 settings, final group tables with position numbers, total
match and round counts, draw seed if Random.
A "Publish" button that just sets a `published` flag in state, then renders every earlier
step read-only with a "Published — structure locked" banner and disables all editing.
Add a "Reset prototype" button in the header to clear state.

=== VISUAL STYLE ===

Clean, dense, data-first admin tool. Not a marketing page. Neutral greys, one accent colour,
amber for warnings, red for errors. Compact rows, clear typographic hierarchy, generous but
not wasteful spacing. Works down to tablet width; the group grid collapses to one column on
mobile and the click-to-place path becomes the primary interaction there.

=== VERIFY BEFORE YOU FINISH ===

Manually check each of these and fix anything that fails:
  1. 11 teams, 2 groups => 6 and 5. Group B pill reads ODD.
  2. 12 teams, 3 groups => 4/4/4. No ODD pills. Bye Points field is hidden.
  3. 16 teams, 5 groups => 4/3/3/3/3. Drift is 1, never more.
  4. 3 teams, 2 groups => rejected (a group would have fewer than 2).
  5. Manual: dropping a team on an occupied slot swaps, never stacks or rejects.
  6. Manual: every drag action is also achievable by clicking only.
  7. Random: re-draw changes both the seed and the arrangement.
  8. Seeded + Serpentine, 8 teams 4 groups => A:1,8  B:2,7  C:3,6  D:4,5.
  9. Switching allocation method swaps the left panel and slot interactivity correctly.
 10. Advance-per-group of 4 with a smallest group of 3 is rejected.
```

---

## PHASE 2 — Berger bye schedule preview

Paste after Phase 1 works.

```
Add a fifth step between "Group Allocation" and "Review & Publish", called
"Schedule & Byes". It renders the full round-by-round fixture list per group, computed
from the position numbers on the allocation board.

=== BERGER TABLE ALGORITHM — implement exactly, do not improvise ===

This is the FIDE-standard round robin pairing table. For a group of N teams:

  Let n = N if N is even, else N + 1.
  If N is odd, slot number n is a PHANTOM — the team drawn against it sits out (bye).
  Rounds per leg = n - 1.

  Round 1 pairings, by slot number:
    (1, n), (2, n-1), (3, n-2), ... (n/2, n/2 + 1)

  To produce round r+1 from round r, apply this mapping to every slot number p:
    if p == n:  p stays n   (the fixed slot never moves)
    else:       p -> ((p - 1 + n/2) mod (n - 1)) + 1

  Apply the mapping to both members of every pair. That is the whole algorithm.

VERIFY the algorithm against the published FIDE 5/6 table before building the UI:

  Round 1: 1-6, 2-5, 3-4
  Round 2: 6-4, 5-3, 1-2
  Round 3: 2-6, 3-1, 4-5
  Round 4: 6-5, 1-4, 2-3
  Round 5: 3-6, 4-2, 5-1

  With N=5 (slot 6 = phantom), the bye sequence by position MUST be: 1, 4, 2, 5, 3.
  If your output differs, the implementation is wrong. Fix it before continuing.

DOUBLE ROUND ROBIN: Leg 2 repeats the same table with home/away reversed. Label rounds
continuously (Leg 1 Round 1..n-1, then Leg 2 Round 1..n-1) and show a clear leg divider.

=== THE SCREEN ===

One expandable card per group. Header: group name, size, parity, total rounds, total matches.

Inside, a round-by-round table:

  Round 1
    Kestrel FC        v   Harbour United
    Northside Rovers  v   Fenwick Athletic
    ---- BYE: Riverside Town (Position 1) ----

Byes render as a distinct full-width amber row, never as a match row. They must NOT be
clickable, must have no result-entry affordance, and must carry a tooltip:
"Not a match. Every team still plays every opponent — this team simply has no fixture
this round."

Also render a compact BYE TIMELINE per odd group — a horizontal strip of round numbers
with the resting team's name under each, so bye timing is readable at a glance:

  R1        R2        R3        R4        R5
  Riverside Kestrel   Harbour   Fenwick   Northside
  (pos 1)   (pos 4)   (pos 2)   (pos 5)   (pos 3)

=== HARD RULES ===

  - There is NO draggable "BYE" token anywhere in this app. Byes are not objects that can
    be moved. They are computed output.
  - There is NO control to reassign a bye to a different team. Moving a single bye would
    corrupt the pairing set — it would duplicate one fixture and delete another. If a user
    tries anything that implies it, show: "Bye timing is determined by position order.
    To change it, reorder positions on the Group Allocation step and the schedule will
    regenerate."
  - Editing a position on Step 3 must regenerate this entire schedule. Never patch it.
  - After Publish, this step is read-only.

=== VERIFY ===
  1. Group of 5 => bye order by position is exactly 1, 4, 2, 5, 3.
  2. Group of 7 => bye order by position is exactly 1, 5, 2, 6, 3, 7, 4.
  3. Group of 3 => bye order by position is exactly 1, 3, 2.
  4. Group of 6 => zero byes, 5 rounds, 15 matches.
  5. Every group: each team appears exactly once per round (as a fixture or as the bye).
  6. Every group: every possible pair of teams appears exactly once per leg.
  7. Odd group: every team byes exactly once per leg.
  8. Swapping two teams' positions on Step 3 changes who byes when, but never changes
     WHICH ROUND NUMBERS have byes.
```

---

## PHASE 3 — Constrained draw (optional, highest product value)

Paste only after Phases 1 and 2 are solid. This is the mechanism real federations actually
use — the admin declares constraints and the system draws within them, rather than
hand-placing teams and inviting accusations of manipulation.

```
Add a "Draw Constraints" panel to the Group Allocation step, available when Allocation
Method is Random or Seeded.

The admin adds constraint rules from a small set:
  - "Keep apart"          — two named teams must NOT share a group
  - "Keep together"       — two named teams MUST share a group
  - "Separate by region"  — no group may contain more than X teams from the same region
  - "Pin to position"     — a named team must occupy a specific group and position

Render active constraints as removable chips.

On "Generate Draw": attempt up to 500 randomised draws, keeping the first that satisfies
every constraint. Show a progress indicator during the attempt.

  - Success: fill the board and show "Draw satisfies all 4 constraints (found on attempt 37)."
  - Failure: do NOT fill the board. Show "No valid draw found after 500 attempts. These
    constraints may be mutually unsatisfiable:" and list the constraints, each with a
    "Remove" action. Detect the obvious impossible case up front — e.g. "Keep apart" on two
    teams when there is only one group — and block adding it with an inline reason.

The point of this feature: the admin never chooses who sits out. They state a requirement,
the draw stays random within it, and the result is defensible.
```

---

## PHASE 1 AMENDMENT — mixed group sizes

Added 2026-08-08 after the built prototype produced 4/3/3/3/3 for 16 teams in 5 groups. The
distribution was correct per spec; the **configuration** was bad and nothing in the UI said so.
Paste this against a working Phase 1.

```
Amend Step 2 (Round Robin Rules) and Step 3 (Group Allocation) with five changes.
Do not rebuild what already works — these are additions and modifications.

=== 1. GROUP COUNT RECOMMENDER ===

Above the "Number of Groups" input, add a recommender strip. For the current team count N,
evaluate every group count G from 1 to floor(N/2), compute the distribution using the
existing algorithm (base = floor(N/G), remainder = N % G, first `remainder` groups get
base+1), and classify each option into one of three tiers:

  TIER 1 — RECOMMENDED (green)
    All groups the same size AND that size is even AND size is between 4 and 6 inclusive.
    Label: "4 groups of 4 — no byes, every team plays 3 matches"

  TIER 2 — ACCEPTABLE (neutral grey)
    All groups the same size, but the size is odd, or outside the 4-6 range.
    Label for uniform odd: "5 groups of 3 — byes, but every team plays 2 matches"
    Label for oversized:   "2 groups of 8 — no byes, but 7 matches per team"

  TIER 3 — NOT RECOMMENDED (amber)
    Group sizes are mixed.
    Label: "5 groups — 4/3/3/3/3, teams play 3 or 2 matches (unequal)"

CRITICAL DISTINCTION — encode this correctly: the problem is NOT byes. Uniform odd groups
are fine — every team byes once and every team plays the same number of matches, so nothing
is distorted. The problem is MIXED GROUP SIZES, because that makes matches-per-team unequal
across groups. Do not warn about byes as such. Warn about mixed sizes.

Bonus marker: if (Direct Qualifiers Per Group x G) is a power of two, append a small
"clean bracket" badge to that option. If it is not, append "needs best-losers comparison".

Render the top 3 options as clickable chips that set the group count. Then a collapsible
"Show all options" list. Sort Tier 1 first, then Tier 2, then Tier 3.

=== 2. SHOW MATCHES PER TEAM, NOT JUST GROUP SIZE ===

Change the live distribution chip row so each chip shows matches per team, which is the
figure that actually matters and is currently invisible until the schedule step:

  [ Group A · 4 teams · 3 matches each ]
  [ Group B · 3 teams · 2 matches each · 1 bye ]

When any two groups have different matches-per-team values, render a persistent amber
callout under the chip row:

  "Unequal match counts: teams in Group A play 3 matches, teams in Groups B-E play 2.
   Cross-group comparison for best runners-up will not be directly comparable —
   6 points from 3 matches is not the same achievement as 6 points from 2."

Use the same chip format on the Step 3 group card headers and in the Step 4 review summary.

=== 3. THE REMAINDER GROUP IS CHOSEN, NOT DEFAULTED ===

When remainder > 0, the extra team(s) must no longer land silently in Group A by list order.
Add a control immediately below the distribution chips:

  Larger group(s):  ( ) Draw by lot   ( ) Choose manually
                    [ Group A v ]   ← multi-select if remainder > 1

  - "Draw by lot" picks the larger group(s) randomly from the stored draw seed and displays
    the outcome: "Group C drawn as the 4-team group (seed: A7K2M9QX)."
  - "Choose manually" lets the admin pick, and requires a short free-text reason field
    (max 120 chars, required) captured and shown in the Step 4 review as
    "Larger group: Group C — reason: hosts require 4-team group for calendar."
  - Default the radio to "Draw by lot".
  - Re-drawing the main allocation draw also re-draws this if "Draw by lot" is selected.

Rationale to surface as a tooltip on the control: which group is larger must be assigned for
a declared reason or by lot — never by alphabetical position, since it decides who plays more
matches.

=== 4. HARD-BLOCK WINNER CREDIT ON MIXED GROUP SIZES ===

The "Bye Points" field currently warns on Winner Credit. Change to a hard block whenever
group sizes are mixed:

  - Disable the "Winner Credit" radio option entirely.
  - Force "None (0)" selected.
  - Render this red explanatory block beneath it:

      "Winner Credit is unavailable because group sizes are unequal.
       Teams in Groups B-E each receive one bye; teams in Group A receive none. With
       Winner Credit at 3 points, a team that LOSES BOTH its matches in Group B finishes
       on 3 points, while a team that loses all three matches in Group A finishes on 0 —
       so the winless team would outrank the winless team in the best-runners-up table.
       To enable Winner Credit, use equal group sizes."

  - When group sizes are uniform, restore the previous behaviour: Winner Credit selectable
    with the existing amber recommendation against it. (In uniform groups it adds the same
    constant to every team in the stage, so it is harmless but pointless.)

=== 5. WARN ON ANY GROUP OF 3 ===

Whenever any group has exactly 3 teams, show an amber note in the distribution area:

  "Groups of 3: each team plays only 2 matches. Three-way ties are common and head-to-head
   is frequently circular (A beats B, B beats C, C beats A), which makes your first
   tiebreaker unusable and drops resolution straight to goal difference."

Show it once per configuration, not once per group.

=== VERIFY ===
  1. 16 teams => recommender's top chip is "4 groups of 4", green, with "clean bracket"
     badge when Advance Per Group = 2.
  2. 16 teams, 5 groups => Tier 3 amber, chips read 4 teams/3 matches and 3 teams/2 matches,
     unequal-match callout visible, Winner Credit disabled and unselectable, group-of-3
     warning visible.
  3. 15 teams, 5 groups => 3/3/3/3/3, Tier 2 neutral (NOT amber — sizes are uniform),
     no unequal-match callout, Winner Credit selectable again, group-of-3 warning still shown.
  4. 12 teams, 3 groups => 4/4/4, Tier 1, no warnings, no remainder control rendered.
  5. Remainder control is hidden entirely when N % G == 0.
  6. "Choose manually" blocks Next until the reason field is filled.
  7. "Draw by lot" produces a different larger group on re-draw.
  8. The group chosen as larger is the one that actually receives the extra team on the
     Step 3 board — verify the board and the chips agree.
```

Test case 3 is the discriminating one: 15 in 5 groups of 3 has byes everywhere and is sound;
16 in 5 has byes in four groups and is broken. An implementation that flags both identically
has classified on the wrong variable.

---

## Notes on choices made in this prompt

- **Numbered position slots, not group containers.** Capacity and the ≤1 size-drift rule
  become structural rather than validation — there is no extra slot to overfill, and no
  arrangement that violates the distribution rule is even representable.
- **Click-to-place is mandatory alongside drag.** Generated drag-and-drop is frequently
  broken on touch and inside preview iframes; without the fallback the whole demo can appear
  non-functional.
- **The Seeded position-order toggle is deliberately exposed.** Whether a group's top seed
  should systematically sit out Round 1 is still an open decision in the spec — the prototype
  is the cheapest place to feel the difference.
- **Bye Points defaults to None and warns hard on Winner Credit**, matching both the spec
  recommendation and standard practice.
- **No bye token, no bye reassignment, anywhere.** Rendering one invites an edit that
  silently corrupts the fixture set.

---
---

# PART 2 — ELIMINATION

Added 2026-08-09. Extends the same prototype — it replaces the "Not implemented in this
prototype" stub that Part 1 Phase 1 put on the Elimination format options in Step 1.

Paste **Phase E1** first, get it working, then E2, then E3, then E4. Do not paste them together.

Spec basis: [[module-tms-format-elimination]], [[module-tms-double-elimination-and-placement-matches]],
[[module-tms-elimination-edge-cases]], [[module-tms-draws-flow-clarifications]].

Four decisions taken since those docs were written are baked into this prompt — see
"Notes on choices made in Part 2" at the end for why:

1. Allocation Mode has exactly three values: **Custom | Random | Seeded**.
2. Seeded uses **Serpentine only** — Ranking Based / No Seeding are gone as separate options.
3. **Draw size is derived, not chosen.**
4. **One phantom-propagation rule** covers every bye in both brackets.

---

## PHASE E1 — Elimination rules + draw allocation board

```
Extend the existing tournament admin prototype to support the Elimination formats. Do not
rebuild the Round Robin flow — it stays exactly as it is. Same constraints as before:
front-end only, NO backend, NO database, NO entities, NO auth, all state in React state,
hardcoded mock data, nothing persists on refresh.

Reuse the same 16-team mock array and the same header control for changing the active team
count, but widen its range to 2-16 (Elimination is valid from 2 participants; Round Robin
still requires 3).

In Step 1, "Single Elimination" and "Double Elimination" are now implemented. Remove the
"Not implemented in this prototype" notice and stop disabling Next for those formats.

When the format is an Elimination format, Step 2 renders "Elimination Rules" instead of
"Round Robin Rules", and Step 3 renders the "Draw Allocation" board instead of the
"Group Allocation" board. The 4-step wizard shell, step indicator, and Back/Next behaviour
are unchanged. Keep the rule that Next is never silently disabled — always render the
blocking reason beside it.

=== STEP 2 — ELIMINATION RULES ===

Let P = active participant count.

--- FIELD 1: Elimination Type ---
Radio: "Single Elimination" | "Double Elimination". Pre-set from the Step 1 format choice;
changing it here changes it there too.

Under Double Elimination show this permanent helper text (not a dismissible tooltip):
  "Participants are eliminated after two losses. A Winners Bracket loss drops them into
   the Losers Bracket. If the Losers Bracket champion wins the Grand Final, a second
   Grand Final game is played automatically."

--- FIELD 2: Draw Size — DERIVED, NOT CHOSEN ---

This is the most important validation in the whole Elimination flow. Render draw size as a
row of selectable chips for every power of two from 2 to 256, but compute validity for each:

  N < P            => DISABLED. Reason chip: "Too small — cannot hold P participants."
  N >= 2 x P       => DISABLED. Reason chip: "Half the bracket would be empty. Use N/2."
  P <= N < 2 x P   => ENABLED.

For any P there is EXACTLY ONE enabled value — the smallest power of two >= P. Auto-select
it and make that visible rather than hiding it. Under the chip row render:

  "Draw size 16 is derived from 11 participants. It is the only valid size:
   8 cannot hold 11, and 32 would leave more than half the bracket empty."

WHY THE UPPER BOUND IS A HARD BLOCK, NOT A WARNING — implement this reasoning, do not
soften it: byes are given to seed order positions 1..B where B = N - P. That placement is
only coherent while B <= N/2, which is exactly the condition P > N/2, i.e. N < 2P. At
N >= 2P the bye rule asks for more byes than there are pairings and the round degenerates.
So an oversized draw is not "allowed but wasteful" — it is arithmetically undefined.

Show live: "Draw size 16 · 11 participants · 5 byes in Round 1."

--- FIELD 3: Placement Allocation Method ---
Radio with exactly three values, each with a one-line helper:

  Custom   — "You place each participant into a specific bracket slot."
  Random   — "Slots are drawn at random. Reproducible from a stored draw seed."
  Seeded   — "You assign seed numbers. The system places them by Serpentine."

There is no fourth option. Do not add "No Seeding", "Ranking Based", or "Partial Seeding"
as separate values — partial seeding is a variant INSIDE Seeded (see Step 3).

--- FIELD 4: Re-seeding Between Rounds ---
Toggle, default OFF.
VISIBLE ONLY when Allocation Method = Seeded. When Allocation Method is Random or Custom,
render it GREYED OUT AND STILL VISIBLE (do not hide it, unlike Part 1's Seeding Method
field) with this tooltip on hover:

  Custom: "Re-seeding needs seed numbers. Custom placement does not create any."
  Random: "Re-seeding needs a meaningful seed order. A random draw order is arbitrary."

The difference in treatment is deliberate: this field must teach the dependency, so it stays
on screen in a disabled state rather than disappearing.

When ON, show an amber note: "With re-seeding on, later rounds cannot be drawn in advance.
The bracket will render round by round, not as a full tree."

--- FIELD 5: Placement Matches ---
Select with four options:
  None                      [enabled]
  Bronze Medal Match        [enabled, requires draw size >= 4]
  Top 8 Classification      [DISABLED — "Not in V1 scope"]
  Full Classification       [DISABLED — "Not in V1 scope"]

Validations:
  - Draw size < 4 => Bronze Medal Match disabled: "Bronze Medal Match requires a draw size
    of at least 4. There are no Semi Finals in a 2-slot draw."
  - Elimination Type = Double Elimination + Bronze Medal Match selected => allow, but show
    an amber confirm-style note: "Double Elimination already determines 3rd place via the
    Losers Bracket. A Bronze Medal Match is usually redundant here."

There is NO separate standalone "Add Bronze Medal Match" checkbox anywhere. Exactly one
control governs placement matches.

--- LIVE MATCH COUNT PANEL ---
Always visible at the bottom of Step 2:

  Single Elimination:  total matches = P - 1
  Double Elimination:  total matches = 2P - 2, or 2P - 1 if the bracket reset is played
  Bronze Medal Match:  +1

Render as: "This setup creates 10 matches (Single Elimination, 11 participants)."
For Double Elimination add an amber line: "Double Elimination creates roughly twice the
matches of Single Elimination. Confirm venue and schedule capacity."

=== STEP 3 — DRAW ALLOCATION BOARD ===

CRITICAL CONCEPT, same principle as Part 1's position slots: the board is always exactly
N numbered bracket slots, rendered as N/2 Round 1 pairings. The slots always exist. A
participant occupies a slot. An unoccupied slot is a PHANTOM, and a phantom is not a
participant, not a token, and not draggable — it is the absence of one.

Layout: Round 1 pairings stacked vertically, each pairing a bordered card containing its two
slots and labelled with its match number M1..M(N/2):

  M1   [ 1 ]  Kestrel FC         seed 1              <- slot number in brackets
       [16 ]  — empty —                              (dashed, muted)
       BYE: Kestrel FC advances

  M2   [ 8 ]  Harbour United     seed 8
       [ 9 ]  Fenwick Athletic   seed 9

Left panel content changes by allocation method, exactly as in Part 1.

--- SEEDED ---
  - Left panel is replaced by a seed list: participants ordered 1..P with an editable seed
    number field on each row, plus "Auto-number by current order" and "Shuffle unseeded".
  - PARTIAL SEEDING is a variant here, not a separate mode. The admin may fill seed numbers
    for only the top k participants and leave the rest blank; the system randomly orders the
    blanks into positions k+1..P. Seeded rows show a lock icon, auto-filled rows a shuffle
    icon, and "Shuffle unseeded" re-randomises ONLY the blank ones.
  - Slots auto-fill immediately and re-fill on any change. Not draggable.
  - SERPENTINE PLACEMENT ALGORITHM — implement exactly:

      P(2)  = [1, 2]
      P(2n) = for each x in P(n), emit x, then (2n + 1 - x)

      P(4)  = 1, 4, 2, 3
      P(8)  = 1, 8, 4, 5, 2, 7, 3, 6
      P(16) = 1, 16, 8, 9, 4, 13, 5, 12, 2, 15, 7, 10, 3, 14, 6, 11

      The array IS the slot order. Slot i holds seed P(N)[i]. Round 1 pairings are
      consecutive pairs of the array, so the invariant is always: seed x meets seed
      (N + 1 - x) in Round 1.

    Do not improvise a different ordering. Verify P(8) and P(16) against the arrays above
    before building the UI.

  - Show a "Placement guarantees" read-only strip above the board, computed live:
      "Seeds 1 and 2 are in opposite halves.
       Seeds 1-4 are in separate quarters.
       Seeds 1-8 are in separate eighths."
    Render only the lines that apply at the current draw size.

--- RANDOM ---
  - Left panel is replaced by a draw panel: an 8-char "Draw Seed" string and a large
    "Generate Draw" button, same pattern as Part 1.
  - On click: shuffle the participants into an order 1..P, then run THE SAME Serpentine
    placement over that random order. Do not write a second placement code path. A random
    draw is Serpentine applied to a shuffled order.
  - Slots not draggable, small lock icon on each.
  - "Re-draw" generates a new seed and a new arrangement.
  - DRAW INTEGRITY CONTROL — required, not optional: count re-draws in state and display
    "Draw generated 4 times" beside the seed, plus a running audit list below the board:
      "14:32:07 · Draw generated · seed A7K2M9QX"
    An admin who re-draws until the bracket looks favourable must leave a visible trace.
  - "Override manually" link switches to Custom behaviour and stamps an amber banner:
    "Draw manually modified — no longer reproducible from seed."

--- CUSTOM ---
  - Left panel is populated with all participants. Sort by name / seed / club.
  - Drag a participant onto any empty slot. Drag from a slot back to the panel to unassign.
    Drag onto an OCCUPIED slot => SWAP, never stack, never reject. "Swapped" toast.
  - MANDATORY click-to-place fallback for every drag interaction, same as Part 1: click a
    participant to select, click a slot to place, click again to deselect. Keyboard focusable,
    Enter selects/places, Escape deselects.
  - "Clear All" and "Auto-fill remaining randomly".
  - In Custom, BYES ARE NOT DERIVED. Whatever slots the admin leaves empty are the byes.
    Show a live counter: "5 of 5 byes placed" / "2 byes still unplaced."

  CUSTOM-ONLY VALIDATIONS — these do not exist in the other two modes:
    VAL-C-1  Every participant placed exactly once.
             "3 participants are not yet placed."
    VAL-C-2  No slot holds two participants. Enforce at drop.
    VAL-C-3  Empty slot count == B.
             Cannot be violated if VAL-C-1 holds, but assert it anyway.
    VAL-C-4  NO ROUND 1 PAIRING MAY HAVE BOTH SLOTS EMPTY.  <-- the important one
             Render the offending pairing card with a red border and block Next:
             "M4: slots 5 and 12 are both empty. This creates a match with no participants
              and a dead slot in Round 2."
             HARD BLOCK. Do not auto-correct — there is no way to infer which slot the
             admin meant. This is impossible by construction in Seeded and Random, because
             phantoms are the highest seed numbers and land one per pairing. It is entirely
             possible in Custom, which is why Custom needs a structural validation and the
             others only need completeness checks.

--- MODE SWITCHING ---
Changing the allocation method DISCARDS the current layout. Confirm first:
  "Changing the allocation method will clear the current draw. Continue?"
Custom placements cannot be back-derived into seed numbers, and seed numbers cannot be
inferred from a random draw, so there is no migration path between modes. Pre-publish only.

--- BYE DERIVATION (Seeded and Random) ---
B = N - P. Byes go to SEED ORDER POSITIONS 1..B. Do not implement a separate bye-assignment
pass — it falls out of the placement automatically, because phantom slots hold seeds
N, N-1, ... P+1 and those are exactly the Round 1 opponents of seeds 1..B.

Render a bye summary strip above the board:
  "5 byes. Seeds 1, 2, 3, 4, 5 advance to Round 2 without a match."

PARTIAL SEEDING EDGE CASE — implement this warning: if the admin seeded only k participants
and B > k, some byes land on randomly-ordered participants. Amber note:
  "Only 2 participants are seeded but this draw creates 5 byes. 3 byes will fall on
   randomly-placed participants."

=== STEP 4 — REVIEW & PUBLISH ===
Reuse the existing Step 4. For Elimination show: all Step 2 settings, the Round 1 pairing
list with byes marked, draw size derivation line, bye list, total match count, draw seed and
re-draw count if Random, and the placement-guarantee strip if Seeded.
Publish sets the same `published` flag and locks every earlier step read-only.

=== VERIFY BEFORE YOU FINISH ===
  1. P=11 => only draw size 16 is enabled; 8 and 32 are disabled with distinct reasons.
  2. P=16 => only 16 enabled; 32 disabled ("half the bracket would be empty").
  3. P=8, Seeded => slot order is exactly 1,8,4,5,2,7,3,6 and pairings are 1v8, 4v5, 2v7, 3v6.
  4. P=11, draw 16, Seeded => 5 byes, going to seeds 1,2,3,4,5; exactly 3 real Round 1
     matches, which are 6v11, 7v10, 8v9.
  5. P=16, draw 16 => 0 byes, 8 real Round 1 matches, no bye strip rendered.
  6. Allocation = Random or Custom => Re-seeding toggle is visible, greyed, with its tooltip.
     Allocation = Seeded => it is enabled.
  7. Custom: leaving both slots of one pairing empty blocks Next with the VAL-C-4 message.
  8. Custom: every drag action is also achievable by clicking only.
  9. Random: re-draw changes seed and arrangement, and increments the visible draw count.
 10. Switching allocation method prompts for confirmation and clears the board.
 11. Draw size 2 => Bronze Medal Match option is disabled with its reason.
 12. Single Elimination, P=11 => match count panel reads 10 matches.
```

---

## PHASE E2 — Single Elimination bracket, byes, round naming

Paste after E1 works.

```
Add a fifth step between "Draw Allocation" and "Review & Publish", called "Bracket", shown
only for Elimination formats. It renders the full bracket computed from the Step 3 slots.

=== PHANTOM PROPAGATION — the single rule that produces every bye ===

Build the complete bracket tree for draw size N first, with every slot filled by either a
participant or a PHANTOM. Then resolve each pairing with exactly one rule, applied
recursively from Round 1 upward:

  real  vs  real     =>  a real match. Winner unknown until played.
  real  vs  phantom  =>  a BYE. The real participant advances. No match is created.
  phantom vs phantom =>  the pairing COLLAPSES. It propagates a phantom to the next round.

That is the entire bye system. There is no separate bye allocation step, no bye object, and
no per-round special case. The same three lines govern the Losers Bracket in Phase E3.

In Single Elimination with a valid draw size, phantom-vs-phantom cannot occur in Round 1 —
prove it to yourself with P=11/N=16 — but implement the rule anyway, because Custom mode
and the Losers Bracket can both produce it.

=== BRACKET RENDERING ===

Horizontal round columns, left to right, one column per round. Each match card:

  M2   [8] Harbour United
       [9] Fenwick Athletic
       Round of 16

Bye cards render distinctly — amber left border, no result affordance, no click target:

  M1   [1] Kestrel FC
       BYE — advances to Round 2

Byes must NOT look like matches and must NOT be clickable. Tooltip:
  "Not a match. This participant advances because the opposing slot is empty."

Collapsed (phantom vs phantom) pairings render as a muted, struck-through empty card
labelled "No pairing" — visible so the structure is legible, but clearly not a fixture.

=== ROUND NAMING ===

Auto-generate from draw size, admin-overridable inline, and propagate the name everywhere
the round is referenced:

  Draw 2   : Final
  Draw 4   : Semi Final -> Final
  Draw 8   : Quarter Final -> Semi Final -> Final
  Draw 16  : Round of 16 -> Quarter Final -> Semi Final -> Final
  Draw 32  : Round of 32 -> Round of 16 -> Quarter Final -> Semi Final -> Final
  Draw 64+ : Round of 64, Round of 128, Round of 256 prefixed onto the same tail

Render an editable round-name strip above the bracket so the admin can preview and override
the whole sequence before publishing. Show a "Reset to default names" link.

=== BRONZE MEDAL MATCH ===
If Placement Matches = Bronze Medal Match, render one extra card below the Final:
  "Bronze Medal Match — Loser of Semi Final 1 v Loser of Semi Final 2"
It is generated structurally at draw time, not after the Semi Finals are played. Label it
"3rd place playoff" in the bracket legend.

=== RE-SEEDING BETWEEN ROUNDS ===
If Field 4 is ON, the bracket CANNOT be drawn past Round 1. Render Round 1 normally, then
replace every later column with a single placeholder panel:

  "Rounds 2-4 will be drawn after each round completes.
   Re-seeding pairs the highest remaining seed against the lowest remaining seed.
   Bye recipients keep their original pre-tournament seed, since no match result exists
   to rank them by."

This is not a limitation to apologise for — it is the honest visual consequence of the
setting, and seeing it is the point of exposing the toggle.

=== HARD RULES ===
  - There is no draggable bye token anywhere in this app, in either part.
  - There is no control to move a bye to a different participant. If a user attempts
    anything implying it: "Byes are determined by seed order. To change them, change the
    seeding or slot placement on the Draw Allocation step."
  - Editing anything on Step 3 regenerates this entire bracket. Never patch it in place.
  - After Publish, this step is read-only.

=== VERIFY ===
  1. P=11, N=16, Seeded => Round 1 shows 3 match cards and 5 bye cards, zero collapsed cards.
  2. P=11 => total real matches across the whole bracket is exactly 10 (= P - 1).
  3. P=16, N=16 => 8 match cards in Round 1, no bye cards.
  4. P=5, N=8 => 3 byes to seeds 1,2,3; one real Round 1 match, which is 4v5.
  5. P=2, N=2 => one match, named "Final", no byes.
  6. Custom mode with two adjacent slots deliberately left empty => the collapsed "No
     pairing" card renders and a phantom propagates into Round 2.
  7. Round names for draw 16 read exactly: Round of 16, Quarter Final, Semi Final, Final.
  8. Overriding a round name updates it in the bracket and in the Step 4 review.
  9. Re-seeding ON => only Round 1 is drawn, placeholder panel replaces later rounds.
 10. Bronze Medal Match card appears at draw 4 and above, never at draw 2.
```

---

## PHASE E3 — Double Elimination: Winners, Losers, Grand Final, bracket reset

Paste only after E2 is solid. This is the heaviest phase.

```
When Elimination Type = Double Elimination, the Bracket step renders three sections:
WINNERS BRACKET, LOSERS BRACKET, and GRAND FINAL. Use tabs or stacked collapsible sections;
do not attempt a single combined tree layout, it will not be legible.

=== STRUCTURE — implement exactly, do not improvise ===

For draw size N = 2^k:

  WB has k rounds:   WB R1 has N/2 matches, WB R2 has N/4, ... WB Rk is the WB Final.
  LB has 2(k-1) rounds, alternating in kind:

    LB R1 (minor):  takes the N/2 losers of WB R1        -> N/4 pairings
    LB R2 (major):  LB R1 survivors + losers of WB R2    -> N/4 pairings
    LB R3 (minor):  LB R2 survivors                      -> N/8 pairings
    LB R4 (major):  LB R3 survivors + losers of WB R3    -> N/8 pairings
    ...
    LB R(2k-3) (minor): 1 pairing
    LB R(2k-2) (major): LB survivor + loser of the WB Final -> the Losers Final

  MINOR rounds halve the Losers Bracket. MAJOR rounds merge in the next batch of Winners
  Bracket losers without halving. Every LB round is one or the other, strictly alternating,
  starting with minor.

  Worked check, N=8 (k=3), 4 LB rounds:
    WB: 4, 2, 1 matches.  LB R1: 2, LB R2: 2, LB R3: 1, LB R4: 1.
    Totals: WB 7 + LB 6 + Grand Final 1 = 14 = 2N - 2.

  Worked check, N=16 (k=4), 6 LB rounds:
    WB: 8, 4, 2, 1.  LB: 4, 4, 2, 2, 1, 1.
    Totals: WB 15 + LB 14 + Grand Final 1 = 30 = 2N - 2.

=== SLOT MAPPING — fixed at generation, never seed-derived ===

Compute the ENTIRE LB slot structure at draw generation, in the same pass as the WB. Every
"Loser of WB-Rx-My -> LB-Ra-Mb" mapping is fixed before any match is played.

  LB R1 pairing rule:  pair the WB R1 losers in match order —
                       (L of M1) v (L of M2), (L of M3) v (L of M4), ...

  MAJOR round dropdown rule — REVERSE THE ORDER:
                       the batch of WB losers entering a major round is inserted in
                       REVERSED match order against the LB survivors.
                       For N=8 LB R2: LBwinner1 v (L of WB M6), LBwinner2 v (L of WB M5).

  The reversal exists to stop an immediate rematch: LBwinner1 came from the WB M1/M2 branch,
  and the loser of WB M5 also came from that branch, so pairing them directly would replay
  a match that just happened. Reversing puts them against the other half.

  BE HONEST IN THE UI ABOUT THE LIMIT OF THIS: reversal removes rematches in the early major
  rounds and reduces them later, but it does not eliminate them at every depth, and it
  cannot — the Grand Final is itself a possible rematch by design. Do not claim "no
  rematches" anywhere in the interface.

SEEDING DOES NOT RUN ON THE LOSERS BRACKET. The Step 2 Allocation Method only ever
determines WB Round 1 placement. LB position is a fixed positional mapping keyed on bracket
position, identical whether the draw was Seeded, Random, or Custom.

IN CUSTOM MODE this needs to be said proactively, not as a rejection after the fact. An
admin who just hand-placed 16 WB slots will assume they can hand-place LB slots too. Render
a permanent note at the top of the Losers Bracket section whenever mode = Custom:

  "You placed participants into the Winners Bracket. Losers Bracket positions are generated
   automatically from the bracket structure and cannot be edited."

Make LB slots non-droppable and non-draggable in every mode.

=== LOSERS BRACKET BYES ===

Apply the SAME phantom propagation rule from Phase E2 — real/phantom = bye, phantom/phantom
= collapse. Nothing new. But note the consequence and make it visible: when the WB has byes,
the WB Round 1 losers include phantoms, so the LB inherits phantoms and produces byes and
collapsed pairings of its own. These must be computed at generation, not discovered at
runtime when a round cannot be populated.

Worked example to verify against — P=11, N=16, Seeded:
  WB R1:  8 pairings -> 3 real matches, 5 byes (seeds 1-5)
  LB R1:  pairs the 8 WB R1 losers, of which 3 are real and 5 are phantom
          => 0 real matches, 3 byes, 1 collapsed pairing
  WB R2:  4 real matches (every WB R1 pairing produced a real winner)
  LB R2:  4 LB survivors (3 real + 1 phantom) v 4 WB R2 losers, reversed
          => 3 real matches, 1 bye
  Whole tournament: WB 10 + LB 9 + Grand Final 1 = 20 = 2P - 2.

Show a bye summary for BOTH brackets in the Step 4 review and in the pre-publish preview:
  "Winners Bracket: 5 byes. Losers Bracket: 4 byes, 1 collapsed pairing."
An admin must be able to see what their draw did to the Losers Bracket before publishing.

=== LOSERS BRACKET ROUND NAMING ===
The Single Elimination naming table does not fit — LB has 2(k-1) rounds against WB's k, so
they do not map 1:1. Default LB names:

  Losers Round 1 ... Losers Round (2k-4), then Losers Semi Final, then Losers Final

Editable inline, same as WB round names. Block Publish if any LB round name is blank:
  "Losers Bracket round names are not set. Set round names before publishing."

=== GRAND FINAL AND BRACKET RESET ===

Render as its own section below both brackets:

  GRAND FINAL — Game 1
    Winners Bracket Champion (0 losses)  v  Losers Bracket Champion (1 loss)

  GRAND FINAL — Game 2 (bracket reset)
    [greyed placeholder]
    "Played only if the Losers Bracket Champion wins Game 1."

The bracket reset is MANDATORY and NON-CONFIGURABLE. There must be no toggle, checkbox, or
setting anywhere that disables it. Omitting it would mean the Winners Bracket champion could
be eliminated on a single loss, which contradicts the format's own definition.

=== SIMULATE RESULTS — needed to make the reset observable ===

Add a "Simulate" mode toggle in the Bracket step header. When on, every real match card gets
two buttons naming its two participants; clicking one records that participant as the winner
and propagates:
  - winner advances in the WB (or advances in the LB)
  - WB loser drops into its pre-computed LB slot
  - LB loser is eliminated; grey their card out everywhere and mark "Eliminated (2 losses)"

Then the two Grand Final outcomes are actually reachable:
  - WB Champion wins Game 1  => tournament ends immediately.
    "Tournament complete. [Name] wins as Winners Bracket Champion, undefeated."
    Game 2 must NOT be generated.
  - LB Champion wins Game 1  => Game 2 auto-generates, no admin action required.
    "Grand Final Game 1 won by the Losers Bracket Champion. Game 2 (bracket reset) has been
     generated." Whoever wins Game 2 wins the tournament.

Add "Reset simulation" to clear all results without touching the draw.

Simulation is a prototype affordance for feeling the workflow. Label it clearly as such and
disable it after Publish.

=== VERIFY ===
  1. N=8 => WB has 3 rounds (4/2/1); LB has 4 rounds (2/2/1/1); total 14 matches at P=8.
  2. N=16, P=16 => WB 15 + LB 14 + GF 1 = 30 matches.
  3. LB rounds strictly alternate minor, major, minor, major, starting with minor.
  4. N=8, LB R2 dropdown order is reversed: LBwinner1 faces the loser of WB M6, not M5.
  5. P=11, N=16 => the worked example above reproduces exactly: LB R1 has 0 real matches,
     3 byes, 1 collapsed pairing; LB R2 has 3 real matches and 1 bye.
  6. Total matches at P=11 is 20, or 21 if the bracket reset is played.
  7. LB slots reject every drag and drop attempt in all three allocation modes.
  8. Custom mode renders the "Losers Bracket positions are generated automatically" note.
  9. Simulate: LB Champion wins Game 1 => Game 2 appears automatically.
 10. Simulate: WB Champion wins Game 1 => tournament ends, Game 2 never appears.
 11. There is no UI control anywhere that disables the bracket reset.
 12. Blank LB round name blocks Publish.
```

---

## PHASE E4 — Withdrawals and walkovers (optional)

Paste last. This is where Elimination diverges hardest from Round Robin, because a bracket
cannot tolerate an undetermined result the way a standings table can.

```
Add withdrawal handling to the Bracket step, available in Simulate mode.

Every participant chip gets a "Withdraw" action. Behaviour depends on publication state:

  BEFORE PUBLISH => the participant is removed and the whole draw is regenerated.
    "Participant removed. The draw has been regenerated." Structure is not yet locked, so
    there is nothing to preserve.

  AFTER PUBLISH => the structure is immutable. Never edit the bracket. Instead record a
    WALKOVER as an explicit result type on the affected pending match:
      "[Opponent] receives a walkover." Opponent advances; the bracket shape is untouched.
    Completed matches are never rewritten.

RESULT TYPE IS AN ENUM, NOT A SCORE. When recording any result, require an explicit type:
  Played | Walkover | Forfeit | No-show | Admin Decision
Never model a walkover as a fake score. Bracket advancement needs a definitive winner, so
the type is load-bearing — this is the single biggest modelling difference from Round Robin,
where an odd result only nudges a points table.

A MATCH CANNOT END IN A TIE. If a result entry would produce equal scores, block it:
  "This match cannot end in a tie. Enter a tiebreak or overtime result."

DOUBLE ELIMINATION SPECIFICS:
  - Withdrawal from a pending WB match, before any result exists => opponent gets a WB
    walkover, and the LB slot that pairing would have fed is REMOVED, not filled with a
    placeholder. A walkover produces no loser.
    "Opponent advances by walkover. No Losers Bracket entry is created for this match."
  - Withdrawal after already dropping to the LB => opponent gets an LB walkover; the WB side
    is untouched.

RESULT EDIT CASCADE: editing a completed result that changes the winner must invalidate every
match already generated downstream of it, including any LB slot it fed. Show the blast radius
before confirming:
  "Changing this result will invalidate: Round 3 Match 2, Losers Round 4 Match 1.
   Regenerate affected matches?"
Never silently repair the bracket.

=== VERIFY ===
  1. Pre-publish withdrawal regenerates the draw; post-publish withdrawal never changes shape.
  2. Post-publish withdrawal in the WB removes exactly one LB slot, and the LB renders it as
     empty rather than "TBD".
  3. Recording a result requires choosing a result type; no default is pre-selected.
  4. An equal-score entry is rejected with the tie message.
  5. Editing a Round 2 result after Round 3 exists lists every affected downstream match,
     in both brackets, before applying.
```

---

## Notes on choices made in Part 2

- **Draw size is derived, not chosen.** The spec allowed the admin to override draw size upward
  with only a warning. That is arithmetically wrong: the bye rule (byes to seed order positions
  1..B) is only coherent while B <= N/2, i.e. N < 2P. Combined with N >= P, exactly one power of
  two is ever valid. Rendering the invalid options as *disabled with reasons* teaches the
  constraint better than hiding the field, so the prototype shows all of them.
- **One phantom-propagation rule replaces the whole bye system.** Three lines — real/real,
  real/phantom, phantom/phantom — cover Round 1 byes, Custom-mode gaps, and Losers Bracket
  byes in Double Elimination. This deletes the old Bye Rule 3 ("if unseeded, allocate byes
  randomly"), which was never a distinct rule: positions 1..B of a random order *are* a random
  subset.
- **Random routes through Serpentine.** Shuffling then applying the standard placement is
  distributionally identical to random slot assignment, but gives one placement code path and
  one bye rule instead of two divergent ones.
- **Re-seeding is greyed and visible, not hidden.** Part 1 hides the Seeding Method field when
  it does not apply; Part 2 deliberately does the opposite for Re-seeding, because the point is
  to teach *why* it depends on Seeded mode. Hiding it would leave the dependency invisible.
- **VAL-C-4 is the only structural validation in the allocation board.** Custom is the sole mode
  where an admin can build an invalid draw — the other two are correct by construction. So
  Custom gets a structural check and the others get completeness checks. This mirrors Part 1,
  where numbered position slots made capacity structural rather than validated.
- **Re-draw counting is a control, not telemetry.** An admin who re-draws until the bracket looks
  favourable is the Elimination equivalent of hand-picking who sits out in Round Robin. Making
  the count visible costs nothing and removes the incentive.
- **Simulate mode exists only to make the bracket reset observable.** The Double Elimination
  Grand Final has two distinct outcomes and neither is reachable from a static bracket render.
  It is the cheapest way to feel whether the reset rule is understood.
- **The rematch claim is deliberately hedged.** Reverse-order cross-feed reduces Losers Bracket
  rematches but cannot eliminate them at every depth. The prompt says so explicitly, so nobody
  files a bug against a property the algorithm never had.
