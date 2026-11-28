---
name: prompt-tms-template-creation-stepper-base44-v2
description: SUPERSEDED by prompt_tms_template_creation_stepper_base44_v3.md. Base44 prompt Phase T4 v2 - 4-step Create Template stepper matching the Figma screen (Nature, Configure, Match Tiebreak, Review). Supersedes prompt_tms_template_creation_stepper_base44.md. Fields limited to those with a v1 scoring consumer. Depends on T1 and T3.
metadata:
  type: project
---

# Base44 prompt - Phase T4 v2: Template creation stepper (4 steps)

Written 2026-11-09. Basis: [[module-tms-template-field-consumer-matrix]], [[module-tms-scoring-templates]], [[module-tms-scoring-axis-guardrails]], [[source-register-scoring-rules]]. Standing rule: [[feedback-tms-never-authors-axes]].
Changes from v1 draft: 4 steps to match the Figma screen; scoring-events and match-ending tables cut; B3 phases/passing, B4 increment schedule, B5 finer precision, plausible range, judged panel, B2 fixed-count/deciding-unit/unit points removed; non-played rules moved into Configure; dry run is two-sided for B1/B2/B7, whole-field (N participants) for B3/B4/B5, and per-leg for B6 (per module_tms_scoring §2.4 as corrected 2026-11-11; the earlier "B5 only" arity was wrong for B3/B4); versioning by effective date added (PROPOSED, not yet confirmed).

```
This EXTENDS an existing React prototype. First read the code and confirm Phase T1 (Template Library
+ editor) and T3 (Nature-keyed library, Assign picker) exist. If not, STOP and say so.
Front-end, React state only. DO NOT touch deriveOutcome, result drawer, match cards, wizard format
paths, draw generation, the Library list, or the Assign Scoring Template picker (except where stated).

GOAL: replace the template editor with a 4-step stepper at Template Library > Create Template:
1 Nature - 2 Configure - 3 Match Tiebreak - 4 Review. Reuse existing per-shape form sections where
they exist. A field exists ONLY if listed below.

HARD RULES
 - Never render an Axis A/B picker. Nature comes only from Sport -> Event Discipline.
 - Never pre-fill a sport rule value (points to win, sets, attempts, durations). Every rule field
   starts EMPTY; placeholders describe the field, never a federation number. Existing seeded
   templates keep values but show a "Rule source not recorded" badge.
 - Operator labels use sport/result-type language ("Distance - Best of attempts"); codes only in tooltips.

SHELL
 Linear stepper, completed steps clickable. Next disabled until the step is valid; inline errors
 (icon+text), focus first error. Autosave Draft on Next. Unsaved-changes guard on Cancel/Back.
 Existing templates open with all steps complete. Targets >= 40px.

STEP 1 - NATURE
 Template Name (3-60 chars, unique within Nature). Sport (select). Event Discipline (select, filtered
 by Sport). Choosing the discipline resolves the Nature and shows it read-only below the field as
 a human label + shape icon (e.g. "Distance - Best of attempts"). Rule source block (collapsible):
 Federation, Document title, Edition/version, Effective from, Article/clause, URL optional.
 Required to Activate, optional for Draft. Library rows without it show a "No rule source" chip.

STEP 2 - CONFIGURE (generated from Nature)
 Block A - What is measured: Metric label (required). Direction: defaulted from the result type
 (Time = lower wins; Points, Distance, Mass, Judged = higher wins); Count has NO default and blocks
 Next until chosen. Overriding a default requires ticking "Confirm: <opposite> wins"; review prints
 direction in words. Unit + precision + rounding (round half up / truncate): Time s, min:s, h:min:s,
 hundredths/thousandths; Distance m, cm, mm; Mass kg; Points and Count integer; Judged score scale
 (min, max, step). Values stored as integers in the smallest unit.
 Block B - How it composes (show ONLY this Nature's block):
  B1 Single value: Timed? no/yes -> number of periods, period length (optional, informational).
     Show "Timed?" ONLY when result type is Points (a Time-metric match has no separate duration).
  COMBINATION RULES (Block A x Block B): B4 forces metric = height (Distance), direction locked
     higher-wins, not overridable. B3 with Judged: score scale applies per attempt. B3 with Time:
     best = lowest. B6: Block A is replaced by "Defined per leg"; aggregation options filter by the
     legs' result types (raw sum only if same type + unit; converted points always; ranks always).
     A7 x B7: Block A is empty, show Reason Codes + non-played only. Uncommon pairings (marked rare
     in the legality matrix) still generate the form with a one-line "Uncommon combination" note.
  B2 Nested units: unit levels, ordered, outermost first (>= 2, named as the sport calls them). Per
     level: Race-to target, win-by margin, cap (optional), tiebreak-at (optional), best-of-N (units
     needed to win the parent). Validate: cap >= target; best-of odd; first-to >= 1.
  B3 Best-of-attempts: attempts per athlete (fouls are configured in Block C, not here).
  B4 Progressive bar: start height, single increment, attempts per height, elimination rule
     (consecutive misses), pass allowed (yes/no).
  B5 Single metric, whole field: nothing beyond Block A.
  B6 Aggregate legs: Axis A of parent shown as "Defined per leg". Ordered legs (>= 2), each: discipline
     picker -> leg Nature, library template for that Nature (not B6/B7) or inline mini-form. Aggregation:
     sum of raw / sum of converted points / sum of ranks. Raw sum requires legs to share result type
     and unit, else block naming mismatching legs. Converted points requires an attached points table
     (rows: leg, formula or lookup, source note); Next blocked with "Table source required".
  B7 Direct outcome: allowed Reason Codes (multi-select), keep partial score on Retired (yes/no).
 Non-played results, two-sided Natures (B1, B2, B7): Walkover award (none / fixed score per this
 shape), Retired rule (keep partial / award remainder - text / none), Disqualification (result voided
 / opponent awarded). No defaults.
 Block C - FOULS & NON-COMPLETION STATUSES (B3, B4, B5 only): one toggle, "Activate fouls and
  statuses", OFF and empty by default. OFF = the entry body offers no status buttons; a participant
  with no valid result is simply unranked ("No mark" for B3, "No height" for B4, blank for B5 - these
  three are derived, never configurable). ON = show the catalog below; the admin switches on only the
  statuses this sport uses and MUST define the effect of each switched-on status. A status with an
  undefined effect blocks Next ("Define what <status> does"). Nothing is pre-filled.
  Catalog (code - label - level):
   FOUL  Foul           attempt-level  B3 only (also covers no-jump/overstep, as the sport names it)
   FAIL  Failed attempt attempt-level  B4 only (miss at a height)
   DNS   Did not start  participant    B3, B4, B5
   DNF   Did not finish participant    B3, B4, B5
   DQ    Disqualified   participant    B3, B4, B5
  Per active status, structured selectors only (no free-text rules, because each one must be
  computable by scoring):
   Attempt-level (FOUL, FAIL): "Counts as a used attempt" yes/no; "Value recorded" = no valid mark
    (B3) / miss at that height (B4); B4 only: "Counts toward consecutive-miss elimination" yes/no.
   Participant-level (DNS, DNF, DQ):
    - "Result" = Unranked (listed with the code, no rank) / Ranked last (rank after all ranked
      participants, ties share) / Keep best valid result so far (B3/B4/B5 DNF only - ranked on what
      was achieved).
    - "Marks" = Keep (shown but not ranked) / Void (removed from the result).
    - "Eligible to advance" = no (locked for DNS and DQ; selectable for DNF Keep-best).
  Each active status shows a one-line plain-English consequence generated from the selectors, e.g.
  "FOUL: counts as an attempt, no mark recorded. 3 fouls in a row = no further action." (the last
  clause appears only if the template defines it). The entry body (result drawer) shows status
  buttons ONLY for active statuses; Review lists them with their consequences in words.
 B6: each leg uses its own Nature's Block C. No defaults anywhere in Block C.

STEP 3 - MATCH TIEBREAK
 Never pre-select a rule. Ordered list builder: "Add step" from a named library, drag to reorder,
 remove. Library (names only): extra time, sudden death, golden point, penalty shootout, replay,
 next-best attempt countback, fewest attempts at final height, fewest total failures, jump-off,
 best single-event score, admin decision, draw stands.
  V1: steps are NAMED LABELS ONLY, no parameters (no periods, rounds, lengths) and no scores are ever
   captured for them. In the result drawer, when the final score is level and the template has no
   "draw stands" (or the format forbids a draw), show a required "Winner" select plus a "Decided by"
   dropdown listing this template's steps in order; save winner + decidedBy label. Standings use the
   final score; the winner only resolves the level score.
  B1/B2: "Match-level decider" list; last step must always resolve (shootout, sudden death, golden
   point, admin decision) OR "draw stands" (shows "Knockout format will be unavailable for this
   template", records canKnockout=false). Plus "Standings metric chain": ordered metrics with direction.
  B3/B4: countback order list + final decider; "Applies to": first place only / all places (required).
  B5: info only (dead heats stand). B6: required "Aggregate tiebreak" list; each leg keeps its own
   ties. B7: info only.
 Validation: required non-empty list for B1-B4, B6.

STEP 4 - REVIEW + DRY RUN
 Left: plain-English summary of every setting, direction in words, rule source at top, missing
 recommended items flagged. Right: Dry run using the SAME entry body and compute path as the result
 drawer: B1 two sides; B2 unit rows with auto-advance and illegal-unit-score rejection; B3 attempt
 rows for a sample field of >= 3 participants; B4 height rows Pass/Fail/Skip for a sample field of
 >= 3 participants; B5 a sample field of >= 3 participants; B6 one sub-block per leg, each using its
 own Nature's arity; B7 winner select. For B3/B4/B5 the dry run offers one button per ACTIVE status
 and shows the resulting rank/marks per its defined effect; inactive statuses cannot be entered. Show derived winner/rank, margin, which Ties step fired.
 Buttons: Reset, Load tie example. Actions: Save as Draft (always); Activate (all steps valid, rule
 source complete, one dry run completed this session). Active templates appear in the Assign picker;
 Drafts do not.

VERSIONING (proposed)
 Editing an Active template creates a new version: requires an "Effective from" date; prior
 versions stay read-only. Assign picker uses the latest version whose effective date is on or before
 the tournament start date; the event snapshots that version at Event Discipline creation (existing
 freeze rule). Library shows version chip and history list.

DATA MODEL ADDITIONS: ruleSource{}, status Draft|Active|Archived, canKnockout, versions[{version,
 effectiveFrom, measurement{label,direction,directionOverridden,unit,precision,rounding,scale},
 structure{by Axis B}, ties{}, nonPlayed{} (B1/B2/B7), statusesEnabled (B3/B4/B5), statuses[{code,
 active, countsAsAttempt, countsTowardElimination, result, marks, eligibleToAdvance}]}], dryRunPassedAt. Existing templates migrate as version 1,
 ruleSource empty, status Active, canKnockout derived from current tiebreak.
 Assign picker: Drafts hidden; canKnockout=false templates not offered for Elimination ("Not
 available for knockout", shown once).

VERIFY
 1 Stepper has exactly 4 steps matching the labels; no axis control anywhere in the code.
 2 Step 1: choosing Long Jump shows a read-only "Distance - Best of attempts"; Event Discipline
   stays disabled until Sport is chosen.
 3 Step 2: Time defaults lower-wins; Count blocks Next until a direction is chosen; no rule field
   has a pre-filled number; no scoring-events table exists.
 4 B2 with cap < target blocked; B6 raw sum across Time and Distance legs blocked naming legs;
   converted points without a table blocked.
 5 Ties: "draw stands" on B1 removes it from Elimination in the Assign picker; non-terminal decider
   chains rejected; B3/B4 require first-place/all-places.
 6 Dry run: illegal unit score rejected; Load tie example names the step that fired; Activate stays
   disabled until a dry run succeeds and a rule source exists.
 7 B3/B4/B5 Block C: toggle starts OFF; turning ON then switching on DNF without choosing a Result
   blocks Next; an inactive status never appears as a button in the dry run; FOUL appears for B3 only,
   FAIL for B4 only; DNS/DQ cannot be set "eligible to advance".
 8 Editing an Active template requires an effective date and creates version 2; an event created
   earlier keeps its snapshotted version.
```
