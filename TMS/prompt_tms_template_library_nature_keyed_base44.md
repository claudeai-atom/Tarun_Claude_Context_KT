---
name: prompt-tms-template-library-nature-keyed-base44
description: Copy-paste Base44 prompt that ADDS Phase T3 on top of T1 (Nature-first Template Library) and T2 (axes sourced from discipline) — re-keys templates to Nature with sport as an optional soft tag, groups the Template Library by Nature, adds a per-Event-Discipline Assign Template step with smart default, same-Nature "apply to all", B6 leg-template reuse, and the validations/UX guards that go with them. Self-detects T1/T2 and whether the prototype supports multiple disciplines per tournament.
metadata:
  type: project
---

# Base44 prompt — TMS Template Library: Nature-keyed, low-friction assignment (Phase T3)

**Why this phase (2026-09-20):** Figma review + design discussion found the template flow was being
thought of as "per sport", which breaks for multi-Nature sports (Athletics: 100m = Time x Field
rank, Long Jump = Distance x Best-of-attempts, High Jump = Distance x Progressive bar, Decathlon =
Aggregate legs). Resolution: **a Template is keyed to Nature only; sport is an optional soft tag
used for ranking and search, never a constraint.** Tennis and Badminton share Points x Nested units
but have different numbers, so the tag matters for discoverability but must never block assignment.
The second problem is scale: an Athletics meet with 20 Event Disciplines must not mean 20 manual
template decisions.

Spec: [[module-tms-scoring-templates]] §4, [[module-tms-scoring-axis-guardrails]] §4,
[[module-tms-scoring]]. Standing rule preserved: [[feedback-tms-never-authors-axes]] — TMS never
renders an Axis A/B picker; Nature is always read from a Sport/Event Discipline.

Depends on T1; T2 is expected but the prompt self-detects. Independent of S2.

Paste the single phase below.

---

## PHASE T3 — Nature-keyed Template Library and Assign Template step

```
This EXTENDS an existing React prototype. Before writing anything, read the current code and
confirm Phase T1 exists: a Template Library screen (list + adaptive editor with left rail
Nature / shape-specific section / Match Tiebreak / Standings Metric Chain / Review & Save), a
sport-to-Nature reference map, a template object with natureAxisA / natureAxisB / sportId /
status / usedInCount / params, and an "Assign Scoring Template" sub-step in the competition
wizard that snapshots the chosen template onto the competition. If T1 is NOT present, STOP and
say so.

Also note (do not assume): 
 (a) whether Phase T2 landed (no "Advanced: pick Axis A/B" control anywhere; nine disciplines
     incl. Long Jump, High Jump, 100m Sprint, Decathlon). If T2 has NOT landed, do not build it
     here - just never add any Axis A/B picker in anything you write.
 (b) whether a single tournament/competition can contain MULTIPLE Event Disciplines, each going
     through its own Assign Scoring Template step. This decides section 5 below.

DO NOT rebuild deriveOutcome, the result drawer, match cards, the wizard's format paths, the
Berger/bracket generation, or any Phase S2 logic. Front-end only, React state only.

=== 1. RE-KEY TEMPLATES TO NATURE; SPORT BECOMES A SOFT TAG ===

Data model change:
  - Replace template.sportId (single, structural) with template.sportTags: string[] (optional,
    may be empty). Migrate existing templates: sportTags = [old sportId].
  - Nature (natureAxisA, natureAxisB) remains the ONLY structural key and stays immutable after
    the template is first saved (it is locked and shown read-only, as in T1).
  - Nothing may block assigning a template because its sportTags do not include the discipline's
    sport. Tags only affect ordering, badges and search.
  - Template names must be unique WITHIN the same Nature (case-insensitive, trimmed). Same name
    under a different Nature is allowed.

Operator-facing labels: never show raw axis codes ("A3 x B3") as the primary label anywhere.
Show a human Nature label, e.g. "Distance - Best of attempts", with a shape icon; the code may
appear only in a tooltip. Applies to the Library, editor header, wizard picker, and the
context banner on the result drawer if it currently shows codes (replace with sport +
discipline + human Nature label).

=== 2. TEMPLATE LIBRARY LIST - GROUPED BY NATURE ===

Rework the list (do not rebuild the editor):
  - Group rows under collapsible Nature headers ("Points - Nested units", "Distance - Best of
    attempts", ...), each header showing shape icon, human label and template count. Groups
    ordered alphabetically by Axis A then Axis B; groups with zero templates are not shown.
  - Row: Template name, sport tag chips (max 2 + "+N"), one-line plain-English summary of the
    params, Used in N, Status, Updated. Keep Match Tiebreak / Standings chain summaries as in T1
    but demote them to a hover/expand detail so the row stays scannable.
  - Filters: Nature (multi-select with shape icons), Sport tag, Status (Active default, Archived
    toggle). Search matches name and sport tags. "Clear filters" appears when any is active.
  - Row actions in a kebab menu: Edit, Duplicate, Archive/Restore. Duplicate creates
    "<name> (copy)" with the same Nature and opens the editor - the primary way to make a variant
    (e.g. a Badminton 21-pt template into a Badminton 15-pt one) without starting from blank.
  - Delete does not exist. Archive is blocked with an inline explanation only if the template is
    the sole Active template for a Nature that an in-progress tournament setup is currently using;
    otherwise archiving is allowed (tournaments already froze their own copy, so they are safe).
  - Empty states: no templates at all -> "No templates yet" + New Template; filters return
    nothing -> "No templates match" + Clear filters.
  - Do not create multiple sections named "Template Library" anywhere; there is exactly one
    library screen.

=== 3. EDITOR - SECTION 1 CHANGES ONLY ===

Keep every other section of the T1 editor as-is. In Section 1:
  - Discipline picker (Sport / Event Discipline) resolves the Nature, shown read-only. No axis
    control (per T2 / standing rule).
  - Add "Sport tags (optional)": multi-select seeded from the resolved discipline's sport,
    editable, so a template can be tagged to several sports if the rules genuinely fit.
  - Once the template has been saved once, the discipline picker becomes read-only (Nature
    locked); only tags stay editable.

Validations (block Save with inline, field-level messages - not a generic toast):
  - Name required, 3-60 chars, unique within Nature (message names the clashing template and
    offers "Open it" link).
  - B1: metric name required; precision 0-4; if timed, duration > 0.
  - B2: every level named; pointsToWin >= 1; winByMargin >= 1; cap (if set) >= pointsToWin;
    bestOfN must be odd and >= 1; at least one leaf level and one outer level.
  - B3: attempts 1-10. B4: threshold required, increment > 0, attempts per threshold 1-5.
  - B5: metric, unit, precision required. B7: at least one Reason Code selected.
  - B1 and B6: Match Tiebreak list non-empty ("Draw Stands" counts) - keep T2's gate if present,
    otherwise add it.
  - B6: aggregateTiebreakRule set (T2) and every leg valid (see section 6).
  Unsaved-changes guard on navigating away from a dirty editor (confirm dialog: Keep editing /
  Discard). Left-rail completion dots turn red-outlined for sections with errors after a failed
  Save attempt, and Save scrolls to and focuses the first error.

=== 4. ASSIGN SCORING TEMPLATE PICKER (per Event Discipline) ===

Rework the picker card list (mechanics of snapshot-on-continue stay):
  - Header: discipline name + human Nature label + shape icon (read-only).
  - Cards are the Active templates whose Nature EXACTLY matches. Never show other Natures, not
    even greyed out.
  - Ordering: (1) templates whose sportTags include this discipline's sport, (2) then others by
    Used-in count descending, then name. Section labels "Recommended for <Sport>" and "Other
    <Nature label> templates" only when both groups are non-empty.
  - Smart default: pre-select ONE card without the admin acting - the template most recently
    assigned in this session for the same Nature + sport; if none, the sport-matched template
    with the highest Used-in; if none, nothing is pre-selected. Pre-selected card shows a
    "Suggested" badge and the Continue action is enabled, so the common case is one confirm.
  - Card: name, plain-English summary, sport tag chips, "Used in N tournaments". A "Preview
    rules" expander shows the params read-only.
  - "+ Create new template" is always present. It opens the T1 editor with the discipline and
    Nature locked and sport tag pre-filled; on Save it returns here with the new template
    selected. Cancel returns with the previous selection intact.
  - No matching Active template: empty state "No <Nature label> template exists yet" with Create
    as the primary action; Continue disabled.
  - Continue is disabled until a template is selected. On continue, snapshot the full params onto
    the discipline exactly as T1 does (freeze point) and show the frozen state as "Locked".

=== 5. MANY DISCIPLINES: ASSIGNMENT OVERVIEW + APPLY TO ALL MATCHING ===

ONLY if (b) is true (a tournament can hold multiple Event Disciplines). If it is false, skip this
whole section and say so; do not invent multi-discipline support.

Replace one-by-one stepping with a single Assignment Overview inside the same sub-step:
  - A table, one row per discipline: Discipline, Nature (icon + human label), Template (name or
    "Needs template"), Status pill (Needs template / Suggested / Assigned).
  - Header progress: "12 of 20 assigned" with a thin progress bar and a "Jump to next unassigned"
    button. Clicking a row opens the section-4 picker as a right-side drawer, so the overview
    stays visible.
  - Bulk pre-fill on entering the overview: every discipline gets its Suggested default (section
    4 logic) but stays in "Suggested" until confirmed - defaults never silently count as assigned.
  - Apply to matching: when the admin assigns template T to a discipline, if other unassigned
    OR suggested disciplines share that exact Nature, show an inline banner in the drawer footer:
    "3 other disciplines use the same result type: Triple Jump, Javelin, Discus. Apply this
    template to all?" with a checklist (all checked by default) and buttons "Apply to selected" /
    "Only this one". Applying updates their rows to Assigned. Disciplines already explicitly
    assigned a different template are listed but UNCHECKED by default with a note.
  - Row-level "Change" re-opens the drawer; changing a discipline that was bulk-applied changes
    only that discipline.
  - Continue is disabled until every discipline is Assigned; the disabled state shows the count
    of remaining ("8 disciplines still need a template") and a link to the next one.
  - On Continue, snapshot per discipline. Two disciplines assigned the same template each hold
    their own frozen copy.

=== 6. B6: LEGS REUSE LIBRARY TEMPLATES ===

In the B6 editor, each leg row:
  - Discipline picker (the T2 Sport/Event Discipline picker, never an axis picker) to resolve the
    leg's Nature.
  - Then a template selector for that leg: a radio list of Active library templates matching the
    leg's Nature, EXCLUDING any B6 templates (legs can not be aggregates), with the same ordering
    and Suggested default as section 4, plus "Configure inline" as a fallback that reveals the
    nested mini-editor from T1.
  - On Save, the leg stores a snapshot of the chosen template's params plus a "Source: <template
    name>" label (informational only; later edits to the source template do not change the saved
    B6 template).
  - Validation: every leg must have a template or a valid inline config; leg count >= 2; leg
    order is draggable; duplicate leg disciplines allowed only with a confirm ("Two legs use the
    same discipline. Continue?").

=== 7. EDIT-AFTER-USE SAFETY (UX) ===

When opening the editor for a template with Used in > 0, show a non-blocking banner: "Used in N
tournaments. Existing tournaments keep the version they were created with; your changes apply to
new tournaments only." Nature stays locked. No re-freeze of existing tournaments in this phase.

=== 8. UI/UX RULES FOR ALL NEW SCREENS ===

  - Every interactive target at least 40px high; number steppers in editor forms at least 32px
    with a clear numeric input, not stepper-only.
  - Never rely on colour alone: status pills carry text, errors carry an icon and text and are
    associated to their field (aria-describedby), focus moves to the first error.
  - Success feedback: toast on template saved / duplicated / archived, and inline "Assigned" state
    in the overview; no silent state changes.
  - Loading/skeleton is not needed (front-end only) but empty, error and disabled states must all
    be designed as specified above.
  - Copy uses the operator's language (sport, discipline, result type); no axis codes as primary
    text.

=== VERIFY ===
  1. Existing five seeded templates (and T2's four, if present) still load; each now shows a
     sport tag and sits under its Nature group; nothing in T1 result-entry or freeze behaviour
     changed.
  2. Library is grouped by Nature with collapsible headers and counts; filters (Nature, Sport tag,
     Status) and search work together; both empty states render.
  3. Duplicating "Badminton" creates "Badminton (copy)" under the same Nature, editable, with
     Nature locked. Creating another template named "badminton " under Points - Nested units is
     rejected with an inline message; the same name under a different Nature is allowed.
  4. A template tagged only Badminton can still be assigned to a Volleyball discipline (same
     Nature) - it appears under "Other ... templates", not hidden or blocked.
  5. The picker never shows a template of a different Nature. With a Long Jump discipline it
     shows only Distance - Best of attempts templates; if none are Active, the empty state
     appears and Continue is disabled.
  6. The Suggested template is pre-selected and Continue is enabled on first open; changing the
     selection removes the badge from the old card and clears it correctly.
  7. (If multi-discipline) Adding 6 Athletics disciplines across 3 Natures: overview shows
     "0 of 6 assigned", bulk-suggested rows, assigning one Long Jump template offers to apply to
     Triple Jump and Javelin; applying moves all three to Assigned; a discipline already given a
     different template is listed unchecked; Continue stays disabled until 6 of 6, with a live
     remaining count and Jump-to-next.
  8. Decathlon B6: each leg offers matching library templates (no B6 templates listed), saving
     stores a snapshot with a Source label, editing the source template afterwards does not alter
     the saved Decathlon template, and Save is blocked if any leg has no template.
  9. Editing a template used in N tournaments shows the banner; an already-frozen tournament's
     score-entry validation is unchanged after the edit.
  10. Searching the codebase shows no Axis A/Axis B selection control anywhere, and no operator-
      facing screen uses raw codes like "A3 x B3" as its primary label.
  11. Dirty editor + navigate away triggers the unsaved-changes dialog; a failed Save focuses the
      first errored field and marks the rail section.
```

---

## Notes on choices made in Phase T3

- **Nature is the key, sport is a tag** because sport-keyed templates cannot represent Athletics and
  force duplication across Tennis/Badminton-style natures. Soft tags keep discoverability without a
  blocking rule.
- **Suggested defaults never count as Assigned** so the admin still confirms once; the friction cut
  is from 20 decisions to one confirmation plus a handful of "apply to matching" choices, not from
  silently guessing rules for a real tournament.
- **Section 5 is self-gated** on whether the prototype supports multiple disciplines per tournament,
  the same discipline T1/S2 used to avoid fabricating structure the app doesn't have.
- **B6 legs snapshot rather than link** to stay consistent with the freeze-point principle
  ([[module-tms-scoring-templates]] §5): a saved combined-event template must not change under its
  users when a leg template is edited.
- **Human Nature labels** address the Figma finding that engineering vocabulary ("A1-Points *
  B2-Nested units") leaks into operator screens.
