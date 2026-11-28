---
name: prompt-tms-template-creation-stepper-base44
description: Copy-paste Base44 prompt for Phase T4 - replaces the Template editor shell with a 5-step creation stepper (Basics, Scoring structure by Axis B x Axis A, Ties, Non-played results, Review + dry run). No rule value is pre-filled; every template carries a rule-source citation. Depends on T1 and T3.
metadata:
  type: project
---

# Base44 prompt - Phase T4: Template creation stepper

**SUPERSEDED 2026-11-09 by prompt_tms_template_creation_stepper_base44_v2.md (4-step, trimmed fields).** Do not paste this one.

Written 2026-10-12. Spec basis: [[module-tms-scoring-templates]] §2-§3, [[module-tms-scoring-axis-guardrails]] §3-§4, [[source-register-scoring-rules]]. Standing rule kept: [[feedback-tms-never-authors-axes]] - no Axis A/B picker anywhere.

Open spec question this prompt does NOT settle: dry-run participant arity for B3/B4/B6 (see chat note). Dry run follows field-style entry for B3/B4/B5/B6 and two-sided for B1/B2/B7, which differs from module_tms_scoring §2.4 for B3/B4/B6.

```
This EXTENDS an existing React prototype. First read the code and confirm Phase T1 (Template Library
+ adaptive editor) and T3 (Nature-keyed library, Assign picker) exist. If not, STOP and say so.
Front-end, React state only. DO NOT touch deriveOutcome, result drawer, match cards, wizard format
paths, draw generation, the Library list, or the Assign Scoring Template picker.

GOAL: replace the T1 editor shell (left rail) with a 5-step stepper. Reuse the existing per-shape
form sections as step content wherever they exist; add what is missing below.

HARD RULES
 - Never render an Axis A/B picker. Nature comes only from the Sport -> Event Discipline selection.
 - Never pre-fill a sport rule value (points to win, number of sets, attempts, durations, point
   values). Every rule field starts EMPTY. Placeholders may describe the field, never show a
   federation number. Existing seeded templates keep their values but get a "Rule source not
   recorded" badge.
 - Operator labels use sport/result-type language ("Distance - Best of attempts"); codes only in tooltips.

STEPPER SHELL
 Horizontal stepper: 1 Basics - 2 Scoring structure - 3 Ties - 4 Non-played results - 5 Review.
 Steps are linear but completed steps are clickable. Next is disabled until the step is valid;
 inline field errors with icon+text, focus to first error. Autosave as Draft on every Next.
 Unsaved-changes guard on exit. Existing templates open at Step 1 with all steps marked complete.
 Targets >= 40px.

STEP 1 - BASICS
 - Template name (3-60 chars, unique within Nature, as T3).
 - Sport (single select).
 - Event Disciplines (multi-select, tags): choosing the first discipline resolves and LOCKS the
   Nature (shown read-only as human label + shape icon). Later options show only disciplines of
   that sport with the SAME Nature; others are hidden with one hint: "Other disciplines of <Sport>
   use a different result type and need their own template."
 - Rule source (the citation block): Federation, Document title, Edition/version, Effective from
   (date), Article/clause reference (free text), URL (optional). Required to ACTIVATE; optional for
   Draft. Library rows without it show a "No rule source" chip.
 - After Nature locks, Step 2 content is generated from it.

STEP 2 - SCORING STRUCTURE  (two blocks, top to bottom)
 Block A - What is measured (from Axis A; read-only title, editable fields):
   Metric label (required). Direction: defaulted from Axis A (Time = lower wins; Points, Distance,
   Mass, Judged = higher wins). Count: NO default, admin must choose, validation blocks Next.
   Overriding a defaulted direction requires ticking "Confirm: <opposite> wins" and the review
   summary prints the direction in words.
   Unit + precision + rounding mode (round half up / truncate) by Axis A:
     Time: s, min:s, h:min:s; precision to hundredths/thousandths.  Distance: m, cm, mm.
     Mass: kg.  Points: integer.  Count: integer.  Judged: score scale min, max, step.
   Plausible range: soft-warn min/max and hard-reject min/max (optional).
   Judged only: Judging panel - number of judges, drop rule (none / drop highest and lowest /
   other described in text), score composition (single score / sum of components with named
   components, e.g. two components). Do not pre-name components.
   Values are stored as integers in the smallest unit at the chosen precision and compared as
   integers.
 Block B - How it composes (from Axis B). Show ONLY the block for this Nature:
   B1 Single value: Timed? (no / yes -> number of periods, period length). Scoring events table
     (optional; rows: event name, value) for sports where one action is worth different amounts.
     Match-ending events (optional; rows: event name, "ends the match" yes/no, winner = side that
     scored it).
   B2 Nested units: Unit levels, ordered, outermost first (name each, e.g. as the sport calls it;
     at least 2). For EVERY level the same fields: win type = "Race to target" (target, win-by
     margin, cap optional, tiebreak-at optional) OR "Fixed count total" (number of scoring actions
     per unit, compare totals); how many units win the parent (best-of N or first-to N);
     unit-result points awarded (win / draw / loss, optional); deciding-unit variant (optional
     override of any field for the last possible unit). Validate: cap >= target, best-of odd,
     first-to >= 1.
   B3 Best-of-attempts: Attempts per athlete; phases (optional rows: phase name, attempts, who
     advances - number); what counts (best valid attempt / other, text); foul/no-mark handling
     (checkbox: fouls recorded as no-mark); passing allowed (yes/no).
   B4 Progressive bar: Start height, increment schedule (rows: from round/height, increment),
     attempts per height, elimination rule (consecutive misses count), pass allowed (yes/no),
     minimum entry height optional.
   B5 Field rank: no extra fields beyond Block A; optional "finer precision for ties" (extra
     decimals used only to separate dead heats).
   B6 Aggregate legs: Axis A of the parent is "Defined per leg". Ordered legs (>= 2), each: leg
     discipline picker -> leg Nature, library template for that Nature (not B6, not B7) or inline
     mini-form (per T3 section 6). Aggregation rule: sum of raw values / sum of converted points /
     sum of ranks. Validation: raw sum requires all legs to share the same Axis A and unit
     (otherwise block with a message naming the mismatching legs). Points table (for converted
     points): upload/enter rows (leg, formula or lookup, source note); Next is blocked if
     "converted points" is chosen and no table is attached; show "Table source required".
   B7 Direct outcome: allowed Reason Codes (multi-select), keep partial score on Retired (yes/no).

STEP 3 - TIES
 Never pre-select a rule. Build from an ordered list builder: "Add step" from a library of named
 steps, drag to reorder, remove. Step library (names only, no embedded rule text):
   extra time, sudden death, golden point, penalty shootout, replay, next-best attempt countback,
   fewest attempts at final height, fewest total failures, jump-off, best single-event score,
   admin decision, draw stands.
 By Nature:
   B1/B2: "Match-level decider" ordered list. Last step must be an always-resolving step (shootout,
     sudden death, golden point, admin decision) OR "draw stands". Choosing "draw stands" shows
     "Knockout format will be unavailable for this template" and records canKnockout=false.
     Also "Standings metric chain" (ordered metrics from Step 2 with direction) for Round Robin.
   B3: Countback order list + final decider; "Decider applies to": first place only / all places.
   B4: Same builder; same "applies to" field.
   B5: Dead heats stand (info only, no config).
   B6: "Aggregate tiebreak" list (required) - plus note that each leg keeps its own ties.
   B7: Not applicable (info only).
 Validation: required list non-empty for B1-B4, B6; first-place/all-places required for B3, B4.

STEP 4 - NON-PLAYED RESULTS
 For all Natures except B5: Walkover award (none / fixed score - enter the score payload per
 Step 2 shape), Retired rule (keep partial / award remainder - text / none), Disqualification
 (result voided / opponent awarded - choose). B5: Did-not-start / did-not-finish / disqualified
 rank handling (rank last / unranked). No defaults.

STEP 5 - REVIEW + DRY RUN
 Left: plain-English summary of every setting, with direction stated in words, rule source shown
 at top, and any missing recommended item flagged.
 Right: Dry run panel. Enter sample values for a made-up match using the SAME entry body the
 result drawer would use for this Nature (B1 two sides; B2 unit rows with auto-advance and
 illegal-unit-score rejection; B3/B4/B5/B6 a sample field of at least 3 participants; B7 winner
 select). Show derived winner/rank, margin, tie handling triggered, and which step of the Ties
 list fired. Buttons: Reset, Load tie example (fills values that produce a tie so the admin sees
 the chain run).
 Actions: Save as Draft (always allowed), Activate (requires: all steps valid, rule source
 complete, at least one dry run completed without error this session). Activated templates
 appear in the Assign picker; Drafts do not.

DATA MODEL ADDITIONS (on template): ruleSource {...}, status Draft|Active|Archived, canKnockout,
 measurement {label, direction, directionOverridden, unit, precision, rounding, plausible{},
 panel{}}, structure {by Axis B}, ties {...}, nonPlayed {...}, dryRunPassedAt.
 Existing templates migrate with ruleSource empty, status Active, canKnockout derived from their
 current tiebreak, other new fields empty.
 Assign picker: Drafts hidden; templates with canKnockout=false are not offered when the chosen
 format is Elimination (show once: "Not available for knockout").

VERIFY
 1 Stepper replaces the old editor; existing templates open with steps complete; Library and
   Assign picker unchanged.
 2 Step 1: picking Long Jump limits the discipline tags to same-Nature disciplines of Athletics;
   Nature is read-only; no axis control exists anywhere in the codebase.
 3 Step 2: a Time template defaults to lower-wins; Count requires an explicit choice; overriding
   a default needs the confirm tick; no rule field has a pre-filled number.
 4 B2 with cap < target is blocked; "Fixed count total" and "Race to target" both save.
 5 B6 raw sum across Time and Distance legs is blocked with leg names; converted points without
   a table is blocked.
 6 Ties: "draw stands" on a B1 template removes it from Elimination in the Assign picker;
   non-terminal decider chains are rejected; B3/B4 require first-place/all-places.
 7 Dry run: an illegal unit score is rejected; Load tie example triggers the Ties chain and
   names the step that fired; Activate stays disabled until a dry run succeeds and a rule source
   exists.
 8 Judged template requires panel fields; Count template cannot proceed without direction.
```
