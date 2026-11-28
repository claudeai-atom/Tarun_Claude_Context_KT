# Tracking Fields and Logs

Version 1.0, 2026-10-30. Supports every KPI in `Product team KRA and KPI framework.md`. Tool-agnostic: build it in whatever the team already uses (Excel/Sheet, Jira, Linear, ClickUp). Three logs: **Work Item Log**, **Review Log**, **Bug Log**. Plus a short **Assignment Change Log** for cover and handoffs.

## Principles
- Only the fields below are required. Do not add more until they are in use.
- One row per work item (or bug, or review). No person-level data is typed twice. Everything else is looked up.
- Dropdowns, not free text, for every field that feeds a KPI. Free text breaks monthly counts.
- A field left blank at the review date cannot be credited.

---

## 1. Work Item Log (one row per spec, design or release item)

| Field | Type | Rule | Feeds |
|---|---|---|---|
| Item ID | auto | Unique | all |
| Title | text | Short | |
| Type | dropdown | Spec / Design / Release / Research / UAT / Other | |
| Module | dropdown | From the org chart list (including the portals) | |
| Module owner | auto-filled | Looked up from the org chart for Module | 2A |
| Owner of record | dropdown | The person who actually does the work. Set at creation | A1-A2, P1-P2, D1-D3 |
| Collaborators | multi | Optional, for shared items. Share of items is by owner of record | |
| Assignment kind | dropdown | Primary / Cover / New module. Auto-suggest Cover if Owner of record ≠ Module owner (or paired designer) | 2A |
| Covering for | dropdown | Required if Cover. The person who was unavailable | 2A |
| Priority | dropdown | P0 / P1 / P2 / P3 | A3 |
| Created date | auto | | |
| Committed date | date | Set at sprint planning. Changing it after sprint start records a scope-change entry | A2, P2, D3 |
| Completed date | date | Set when the item is accepted (review passed), not when submitted | |
| Sprint | dropdown | | A2 |
| Added after sprint start | yes/no | Yes if created after the sprint began | A2 (scope change) |
| Linked spec / design | link | Required for design and release items | D1 (S24) |
| Status | dropdown | Backlog / In progress / In review / Rework / Accepted / Released | |

**Rules**
- Owner of record is set when work starts, not at the end. Cover work must be recorded in the tracker within 2 working days (section 2A). A late edit is allowed only with the manager's approval.
- If work passes between people, do not overwrite. Add a row to the Assignment Change Log (section 4) and the new person becomes owner of record from the handoff date.
- Delivery KPIs count only items with a Committed date. Items without one are treated as unplanned.

---

## 2. Review Log (one row per review round)

| Field | Type | Rule |
|---|---|---|
| Review ID | auto | |
| Item ID | link | Work Item Log row |
| Checklist | dropdown | Spec / Design / Design + portal addendum |
| Submitted by | auto | Owner of record |
| Reviewer | dropdown | APM for PA and designer work. PM for APM work and cross-module |
| Submitted date | date | |
| Reviewed date | date | Reviewer's turnaround = Reviewed − Submitted. Target 2 working days |
| Round | number | 1 for first submission, 2+ for rework |
| Result | dropdown | Pass / Rework |
| Must items failed | multi | Item numbers, e.g. S8, S14 |
| Should items failed | multi | Item numbers |
| Comments | text | |

**Derived KPIs**
- First-pass rate = Round 1 reviews with Result = Pass ÷ all Round 1 reviews, per person per period (A1, P1, D1).
- Rework rounds per item = max Round − 1 (D3, P2).
- Pass rule: no Must failed and ≤ 2 Should failed (checklist document).
- Reviewer turnaround is reported per reviewer. It is the reviewer's KPI and is not charged to the submitter.

---

## 3. Bug Log (one row per defect)

| Field | Type | Rule | Feeds |
|---|---|---|---|
| Bug ID | auto | | |
| Title | text | | |
| Module | dropdown | | A6, A7, P6, D7 |
| Related work item | link | The spec/design/release item the bug came from, if known | |
| Severity | dropdown | P0 / P1 / P2 / P3 (definitions below) | A6, P6, D7 |
| Found in | dropdown | Dev / QA / UAT / Production | |
| Release | dropdown | The release it was found in or after | A6 |
| Root cause | dropdown | **Spec gap / Design gap / Dev defect / Environment or data / Not a bug (as designed) / Unknown** | A6, P6, D7 |
| Root-cause owner | auto-filled | Owner of record of the related work item when cause is Spec or Design gap | A6, P6, D7 |
| Root cause confirmed by | dropdown | Reviewer who agreed the root cause (APM or PM) | |
| Reported date | date | | |
| Fixed date | date | | |

**Severity definitions**
- **P0:** system down, data loss or corruption, wrong money movement, security breach, or blocker for all users of a module.
- **P1:** a main flow is broken or gives a wrong result, and there is no usable workaround.
- **P2:** a flow is impaired, a workaround exists.
- **P3:** cosmetic or minor.

**Rules**
- Root cause is set by the developer who fixes it and confirmed by the APM within 3 working days of the fix. Unconfirmed = "Unknown". Unknown is not charged to anyone, but the share of Unknown is reported. If it exceeds 20%, the process needs review.
- "Spec gap" is used only when the spec was silent or wrong on something that it should have covered (checklist item reference helps). If the spec was clear and the developer deviated, it is Dev defect.
- "Not a bug (as designed)" is for expected behaviour that surprised the reporter. Count these, as they often show UX or documentation gaps, but they do not count against anyone.
- Defects on cover work are attributed to the cover person (the owner of record). The module owner's outcome KPI is not charged (section 2A).
- A P0 caused by a spec or design gap requires a short postmortem (what, why, what changes) within 5 working days. This is the guardrail in the framework's section 7.

---

## 4. Assignment Change Log (one row per change)

| Field | Type | Rule |
|---|---|---|
| Date | date | |
| Module or item | link | |
| From | dropdown | Person releasing the work (blank for new module) |
| To | dropdown | Person taking it |
| Kind | dropdown | Cover (temporary) / Handoff (permanent) / New module / Co-owner added / Lead owner change |
| Reason | dropdown | Leave / Capacity / New work / Skills / Other |
| Expected end date | date | For Cover only |
| Handoff readiness | dropdown | Ready / Gaps noted | for Handoff |
| Approved by | dropdown | APM or PM |

**Uses**
- Time spent on cover or new work, for the 30% target adjustment (section 2A).
- 2-month rule: a "New module" row converts to primary after 60 days unless reversed.
- Co-owner rows set the default 50/50 split for shared outcome KPIs. If the split differs, log it here.
- One lead owner per module is recorded in "Lead owner change" rows (A3 roadmap accountability).

---

## 4A. Client Pulse Log (one row per pulse)

| Field | Type | Rule |
|---|---|---|
| Pulse ID | auto | |
| Client | dropdown | State department, National Games body or other client |
| Sent by | dropdown | Account manager at the project site |
| Client contact | text | Named contact who answered |
| Module / project | dropdown | |
| Release or milestone | link | Work Item Log row |
| Event pulse | yes/no | Yes for post-event pulses (National Games, USP launch) |
| Date sent / date answered | date | Non-response after 7 days triggers verbal feedback |
| Q1-Q4 scores | numbers 1-5 | Scored. Question list in the framework, section 2B |
| Q5 (recommend) | number 1-5 | Reported separately. Not used in any KPI |
| Source | dropdown | Form / Verbal (verbal capped at 4) |
| Owners of record | auto | From the linked work item |
| Comments | text | What the client said |

## 4B. Escalation Log (one row per client escalation)

| Field | Type | Rule |
|---|---|---|
| Escalation ID | auto | |
| Client, module | dropdown | |
| Description | text | |
| Cause | dropdown | Spec gap / Design gap / Dev defect / Missed commitment / Client-caused / Unclear |
| Owner of record | dropdown | Person whose work it traces to. Empty if client-caused |
| Severity | dropdown | P0-P3, as the bug scale |
| Opened / resolved dates | date | |

## 5. Fields NOT to add yet
Time sheets, story points per person, lines of spec written, number of Figma frames. They are easy to game and are not tied to a KPI.

## 6. Setup steps and owner
| # | Step | Owner | Done when |
|---|---|---|---|
| 1 | Create the four logs in the team tracker, with dropdowns loaded from the org chart | APM (one volunteer) | Logs exist and dropdowns work |
| 2 | Back-fill the current sprint's items with Owner of record and Committed date | Each person | 100% of open items filled |
| 3 | Add Root cause to the existing bug log. Back-fill the last 30 days of bugs | APMs with dev lead | Bugs from last 30 days tagged |
| 4 | 30-minute walkthrough for the team: what each field means, and how cover work is recorded | PM | Done once per team |
| 5 | Dry-run month: collect data and compute KPIs without rating anyone | PM | One month complete, gaps list written |

## Open items for you to confirm
1. Which tool is the tracker (Sheet/Excel, Jira, Linear, ClickUp)? Field types above are generic and I can adapt them.
2. Is there a dev lead or QA owner who can confirm bug root cause with the APM, or should the APM alone decide?
3. Are the P0-P3 definitions right for your clients, especially "wrong money movement" as P0?
