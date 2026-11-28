# Standalone AMS — Injury & Return to Play (Monitoring core, v0.2 draft, 2026-11-25)

Status: **v0.2 (2026-11-25): PM accepted the proposals in section 2, decided Return to Play ships in Phase 1, and decided to keep both the Medic and Physio roles; their responsibilities are defined in `medical_roles_and_responsibilities.md`.** Fourth monitoring module. Shrey's `2026-11-24-ams-medical-and-injury-cli-context-v1.md` (v1.0, "Shrey doc") is already a full build spec for reporting, cases, routing, notes, files and release. **This document does not redo it.** It does three things: (1) states what we adopt from it unchanged, (2) fixes the three blockers B1-B3 and the conflicts that appeared once monitoring existed, (3) designs **Return to Play (RTP)**, which the Shrey doc defers to Phase 2 and reduces to "Coach or Medic sets Fit".

Items **[PROPOSED]** await PM confirmation; **[LOCKED]** are decisions in the Shrey doc or earlier PM decisions; **[CLINICAL REVIEW]** need a clinician before real use; **[OUR]** are our own inferences, not yet validated by an SME. Inputs: `readiness_board.md`, `wellness_and_rpe.md`, `training_and_attendance.md`, `athlete_lifecycle_flow.md` (blockers B1-B3), `athlete_journey_reference.md`. Alerts (`alerts_and_notifications.md`) are **on hold** (PM 2026-11-25), so Medical keeps its own notifications as in Shrey §12.

Hard rule inherited from Shrey §0: **this is a record-keeping and workflow system. It never diagnoses, prescribes, advises or ships clinical thresholds, protocols or reference ranges as authoritative.** Clinicians own every list; the system stores, routes and enforces who may decide.

---

## 0. Decisions and what changed (PM, 2026-11-25)

**Accepted by PM:** B1, B2, B3, the single morning check (C1), dropping the manual "Medically Unavailable" attendance status (C3), and the Return Plan design. **Return to Play is in Phase 1** (the Shrey doc had it in Phase 2). **Roles:** the PM briefly chose Medic-only to avoid Medic and Physio conflicts, then reversed it the same day: **both roles stay**, and their responsibilities are defined in `medical_roles_and_responsibilities.md`. Delegated progression (section 6.4, O-M3) stays **on hold** until the PM confirms the open points in that document. Shrey must still agree to the changes to his doc.

### What changed or was adapted, and why
| # | Change | Was (source) | Now | Why |
|---|---|---|---|---|
| 1 | **B1** excused absence | Any Unfit excuses attendance, no check (Shrey R24, attendance rule) | Only Injury/Illness Unfit excused; "Other" is not; unconfirmed self-reports shown "excused, unconfirmed" | The attendance % can be gamed by self-reporting Unfit, which would undermine the figure coaches and reviews rely on |
| 2 | **B2** coach overriding an athlete | Coach can set Fit over a self-reported Unfit with no hold; Q14 "allowed for now" (Shrey D3, R4, Q14) | Coach sets Fit only after the athlete's "Ask to return" or a Medic review; otherwise "Request review" | A minor's or athlete's own report could be silently overruled by a coach; this removes the main coach-pressure route while keeping athlete reports non-refusable (D2) |
| 3 | **B3** retroactive status | A backdated Unfit could rewrite a completed session's attendance | Attendance derives from an availability snapshot frozen at session start; corrections only by Medic/Admin with reason, audited | Completed attendance and percentages must not change silently after the fact |
| 4 | **Single morning check** | Separate daily "How is it today?" prompt for open cases (Shrey D9, section 7.5) | One morning form: the Hooper check plus an injury follow-up block (Better/Same/Worse, pain, note) when a case is open | Two daily prompts double the athlete's burden and notification load; one form keeps completion high and still meets D9 |
| 5 | **Dropped manual "Medically Unavailable"** | Manual attendance status set by Medic/Admin (`training_and_attendance.md` section 4) | Derived from Fit/Restricted/Unfit via the snapshot | Two sources of truth for the same fact would drift; availability stays Medical's single source |
| 6 | **Return to Play in Phase 1** | Phase 2 staged return; v1 only "Coach or Medic sets Fit" (Shrey section 22, D3) | Lean Return Plan in v1: stages, approvals, history, return period (slice H-S8) | The buyer is SAI HPCs and return decisions are where monitoring data is used; a single flip to Fit is too thin and exposes the athlete to coach pressure |
| 7 | **Coach and Admin cannot advance a stage** | Coach could set Fit when no hold (Shrey D3) | Coach and Admin may only request review once a Return Plan exists | Separates selection (Coach) from medical clearance (clinician); the Bern 2016 consensus recommends defining and documenting each team member's role |
| 8 | **Return period** | Not in Shrey doc | Medic-set window after final stage; readiness board excludes it and Unfit days from baseline | Closes readiness open point O-R5 and gives surveillance after return a defined place |
| 9 | **Hooper pain flag handoff** | Not in Shrey doc | "Tell the medical team" opens Shrey's athlete self-report, pre-filled | Joins the monitoring flag to the existing report path without storing clinical data in Hooper |
| 10 | **Medic and Physio responsibilities defined; delegated progression held** | Physio on the care team, treatment notes, proposes return; gaps and conflicts K1-K9 (Shrey sections 4, 5.2, 10) | Both roles kept; decision rights per activity in `medical_roles_and_responsibilities.md`; Physio proposes stage advances, delegation **on hold** | The roles conflict in nine places; defining one accountable role per decision resolves them without removing a role. Medic-only was considered and reversed by the PM |

Nothing is applied to Shrey's document by this doc; section 15 lists what he would need to change.

---

## 1. What we adopt from the Shrey doc unchanged
- **Availability model:** Fit / Restricted / Unfit, reason type, permitted-activity chips, immutable status history (§5).
- **Case lifecycle** `Reported → Unclaimed/Assigned → Accepted → Triaged → Under care → Returned to Fit → Closed → Reopened` and the layers 0-10 (§6.2-6.3).
- **Hybrid routing** to Medics, pool and claim, on-duty toggle, Admin fallback, coach-managed mode when no Medic exists (§6.4).
- **Smart report fields**, body map, red-flag list owned by the Medic, auto-enrichment (§6.6, §7).
- **Medic workspace**, notes with edit window and addenda, measurements, tasks (§8).
- **Files, release, care team** (§9-10), **visibility matrix** (§14), **rules R1-R36** (§15), security and legal section (§18).
- Medical hold behaviour (D4, R5, R6), Medic-only closure (D7), self-report takes effect immediately (D2).
- Slices H-S1..H-S7 as the build order for the injury side (§20). RTP is added as H-S8 (§7 below).

Everything below is a change, an addition or a decision on top of that.

---

## 2. Conflicts and blockers (resolved by proposal, needs Shrey and PM)

### 2.1 The three blockers from the earlier review
| # | Problem in the Shrey doc | Proposal | Doc impact |
|---|---|---|---|
| **B1** | Self-reported Unfit excuses the athlete from sessions with no check, so attendance % can be gamed (R24 plus attendance rule) | Only **Injury/Illness** Unfit is excused. **"Other"** reason is not auto-excused; the supervisor decides, default Missed. Self-reported Unfit no Medic or Coach has confirmed is counted **Excused but reported as "excused, unconfirmed"** in attendance reports. | Shrey R24; our `training_and_attendance.md` (P7 table in `athlete_lifecycle_flow.md` B4) |
| **B2** | Coach can set Fit over an athlete's self-reported Unfit with no hold (R4, Q14). A minor's own report can be overruled by a coach. | A Coach may set Fit **only** when (a) the athlete has pressed **Ask to return**, or (b) a Medic has reviewed the case. Otherwise the Coach sees "Request review". This keeps the athlete's report from being silently overridden and removes the main coach-pressure route. Q14 "allowed for now" is replaced by this rule. | Shrey D3, R4, R6, Q14 |
| **B3** | A backdated Unfit can rewrite attendance of a completed session | Attendance derives from an **availability snapshot frozen at session start**. Later or backdated status entries never change a completed session's records; a **correction** by Medic or Admin with a reason is the only route, audited. | Shrey R24 and §5.5; our B4 in `athlete_lifecycle_flow.md` |

### 2.2 Conflicts that appeared with monitoring
| # | Conflict | Proposal |
|---|---|---|
| C1 | **Two daily prompts.** Shrey's "How is it today?" (D9, §7.5) and our morning Hooper check (`wellness_and_rpe.md`) would both ask an athlete with an open case something every morning. | **One morning check.** When an athlete has an open case, the same form adds a short **injury follow-up block**: Better / Same / Worse, pain 0-10 (optional), short note. "Worse" alerts the Medic as Shrey R28; never changes status. One notification, one form. |
| C2 | **Hooper pain/illness flag vs report.** The Hooper form offers "Tell the medical team"; Shrey's self-report is the intended target. | The shortcut opens Shrey's athlete self-report (§7.1) pre-filled with today's flag. Declining leaves the flag on the Hooper entry only (see O-A1, still open for minors). |
| C3 | **"Medically Unavailable" attendance status** in `training_and_attendance.md` §4 (manually set by Medic/Admin). | **Drop it as a manually set status.** Availability is derived from Fit/Restricted/Unfit via the snapshot; attendance pre-marks from that (B3). `training_and_attendance.md` to be updated when this is confirmed. |
| C4 | **Physio cannot change status** (Shrey §4, §5.2). In practice a physiotherapist often runs rehab and progression. | Responsibilities now defined in `medical_roles_and_responsibilities.md` (Physio sets Unfit/Restricted and permitted activity, writes treatment notes, proposes stages). Delegated progression (§6.4, O-M3) stays on hold. |
| C5 | **Team Manager sees status only** vs readiness for travel. | Keep: Team Manager sees status plus permitted activity and RTP stage name only, never criteria or notes. |
| C6 | **Readiness board** excludes Unfit athletes; baseline exclusion around injury is open (O-R5). | Resolved by the RTP **return period** (§6.6): a Medic-set window after return that the board and baseline both read. |
| C7 | **Medic bottleneck.** The doc assumes Medics own everything. Many HPCs have few doctors and more physios. | Confirm staffing assumption with SME; the Physio-led option for centres with no doctor is an open point in `medical_roles_and_responsibilities.md` (O-P2). |
| C8 | **No health screening of minors** at activation (D1). | Kept, per PM, but still reported as legal and clinical risk (Shrey §18, Q13). Not reopened here. |

---

## 3. Return to Play: what it is and what it is not

**Real-world meaning [OUR knowledge, verify with SME and sources].** Published consensus on return to sport describes a continuum rather than one moment, from return to participation (modified training) through return to sport (full training and competition) to return to performance. Some conditions, for example concussion, have stepwise graduated protocols set by clinical guidelines and federations. In practice a doctor, a physiotherapist and the coach each hold part of the decision.

**What the system does:**
- Holds a **Return Plan** per case: ordered **stages**, each with a stage name, permitted activity, optional criteria checklist, and an approval record.
- Enforces **who may advance, hold or step back** (§6.3).
- Shows coaches, athletes and Team Managers the **current stage and permitted activity** and nothing clinical.
- Records the full progression with dates, so days lost and time at each stage are computed, not typed.
- Feeds load, attendance and daily follow-ups into the Medic's view of the plan.

**What the system does not do:**
- It does not choose stages, criteria, durations, loads or tests. Clinicians define templates; starter templates ship as **"review before use"** and carry no authority [R33].
- It never advances a stage automatically from a score, a Hooper entry, a load number or elapsed time. Measurements, wellness and load are shown beside the plan; they **never trigger** anything (Shrey R28, §18).
- It does not replace clinical records or imaging; those stay in Medic notes and files.

---

## 4. Concepts

| Concept | Definition |
|---|---|
| **Return Plan** | One per case where the athlete will return, created by the Medic (the Physio drafts and proposes). Absent for minor episodes the Medic marks "no plan needed" (athlete returns directly). |
| **Stage Template** | A reusable ordered list of stages owned by the organisation's Medic(s), e.g. "Lower-limb soft tissue", "Concussion", "Illness". Authoring is Medic-only. |
| **Stage** | A step in a plan: name, **availability mapping** (Unfit / Restricted / Fit), **permitted-activity chips** (Shrey's chip list), **competition allowed?** (yes/no), optional **criteria items** (text), optional **target date**, **approver**. |
| **Criteria item** | A line of text the clinician ticks as met, with date, ticked-by and optional note. The system never evaluates it. |
| **Stage entry** | Immutable record: plan, stage, entered date, entered by, active role, approver, note. |
| **Return period** | A Medic-set window after the final stage ("Fit with surveillance"), used by the readiness board and recurrence flag (§6.6). |

---

## 5. Stage templates [PROPOSED structure, CLINICAL REVIEW for content]

- Organisation-owned, edited by Medics only; Physio may propose. Versioned; a plan keeps the template version it started with.
- A template has 3-8 stages. Each stage carries its mapping to availability:
  - Stages that cannot train in sport → **Unfit** (rest or non-sport rehab).
  - Stages with modified or reduced training → **Restricted** with permitted-activity chips.
  - The last stage → **Fit**, optionally followed by a return period.
- **Starter template** shipped neutrally (generic example only, no durations or loads): *Rest/Initial care → Modified individual training → Sport-specific individual training → Controlled team training → Full training → Cleared for competition*. Labelled "Example, review before use".
- **Illness template** (shorter, symptom-led) and **No stage plan** (direct return) are included as examples.
- Concussion and head injury: a clinician-authored template is **required** before use; the product ships none as authoritative, and the red-flag rule (Shrey R14) already forces Urgent triage. Whether to hard-require a Medic-approved concussion template before the athlete may be set Fit is a clinical and policy decision (O-M6).

---

## 6. Flow

### 6.1 Overview
```mermaid
flowchart TD
  A[Report: athlete, coach or Medic] --> B[Case opened, status Unfit or Restricted]
  B --> C[Medic triage and assessment]
  C --> D{Return Plan needed?}
  D -->|No| H[Medic or allowed role sets Fit, case follows normal close]
  D -->|Yes| E[Create Return Plan from template]
  E --> F[Stage: Unfit or Restricted + permitted activity]
  F --> G{Stage criteria met and approver agrees?}
  G -->|No| F
  G -->|Yes, next stage| F2[Advance stage, status and permitted activity update]
  F2 --> G
  F2 -->|Final stage| I[Fit + Return period starts]
  I --> J[Surveillance: load, wellness, daily follow-up, recurrence flag]
  J -->|Setback| K[Step back a stage or reopen case]
  J -->|Window ends clean| L[Case closed by Medic]
```

### 6.2 Creating the plan
- By the owning Medic after triage; also possible later while Under care.
- Choose a template (or "No plan"), set the starting stage (usually the first), optional target dates per stage (guidance, not enforced), assign the **plan owner** (Medic) and, if delegation is later enabled, a **progression delegate** (§6.4).
- Plan creation writes a status entry only if the starting stage's availability mapping differs from the current status.

### 6.3 Who may do what
| Action | Athlete | Coach | Medic (owner) | Physio (care team) | Admin | Team Manager |
|---|---|---|---|---|---|---|
| Create or edit plan, choose template | No | No | **Yes** | Propose | No | No |
| Approve **advance** to next stage | Request only | Request only | **Yes** | **No while delegation is on hold** (propose only) | No | No |
| **Hold** at current stage | No | Request review | Yes | Request / record concern | No | No |
| **Step back** a stage / regress | Report "Worse" | Request review | Yes | Request / record concern | No | No |
| Tick criteria items | No | No | Yes (clinical items) | Yes (functional items) | No | No |
| Set final stage = Fit | No | **No** while a plan is active | Yes | Propose | No | No |
| See stage name and permitted activity | Own | Own athletes and org-wide status | Yes | Yes | Counts only | Stage name only |
| See criteria, notes, files | Released only | **No** | Yes | If on care team | No | No |
- **Coach and Admin never advance a stage.** The earlier "Coach sets Fit when no hold" route (Shrey D3) stays **only for cases with no Return Plan**, subject to B2.
- The athlete can **request progression** ("I feel ready for the next step"), or flag **"I'm not ready"** for a stage the Medic is about to advance; both notify the Medic and Coach, neither changes status [matches Shrey rule on "I'm not ready"].
- The full responsibility matrix (diagnosis, treatment, notes, files, release, closure) is in `medical_roles_and_responsibilities.md` section 5.

### 6.4 Delegated progression **[ON HOLD: needs PM confirmation of O-P3 in `medical_roles_and_responsibilities.md`]**
- The Medic may, per plan, name the Physio as **progression delegate** for stages up to (but not including) the final stage, or for all stages.
- A delegate may advance, hold and step back **within the approved template**, and every delegated action is audited with "acted under delegation from [Medic]".
- The Medic can revoke delegation at any time and always sees every progression.
- The **final return to Fit stays with the Medic** by default. Whether it can be delegated, and whether the owning role should be Physio rather than Medic in physio-led centres, is O-M3 and O-P2.
- Until the PM confirms, **only the Medic advances stages** and the Physio proposes.

### 6.5 Stage change effects
When a stage becomes active, the system:
1. Writes a status entry (immutable) with the stage's availability mapping and permitted-activity chips.
2. Updates roster chips, attendance pre-marking (via snapshot at the next session start, B3), and Team Manager readiness list.
3. Notifies the athlete, Coach, and (minors) the guardian with **neutral** text, e.g. "your training status has been updated" (Shrey R19, §12); no stage name beyond what the roster chip shows.
4. For stages with **competition allowed = no**, nominations for competition are blocked (R25); Restricted stages with competition allowed = yes still need Coach or Medic confirmation.

### 6.6 Return period and recurrence
- On entering the final stage, the Medic may set a **return period** (setting default 28 days, no clinical claim; any value is the Medic's choice). During it:
  - The readiness board shows a "Return period" mark on the athlete and **excludes Unfit days and the return period from baseline** (closes O-R5).
  - **Load progression** is shown against pre-injury norms for the Medic (display only).
  - **Recurrence** flag (Shrey R27, 90 days same body area) is checked.
  - A **setback** (new report on the same area, or "Worse" follow-ups) lets the Medic step the plan back or reopen the case; the athlete's status never changes automatically.
- When the window ends clean, the case can be **closed** (Medic) with outcome and computed days lost.
- Return period is **not** an availability state; the athlete is Fit.

### 6.7 Daily follow-up inside RTP
The morning check's injury block (C1) gives the Medic: Better / Same / Worse, pain 0-10, note, and the **Hooper trend** for the same days. "Worse" for two consecutive days raises a task on the plan, a prompt for the Medic to review, not an automatic regression.
Optional (SME): a **confidence** question during the later stages. Psychological readiness is recognised in RTP practice, but any scale is clinical, so it is not in v1 (O-M7).

---

## 7. Slice H-S8: Return Plan (new, after H-S3)
| Item | Notes |
|---|---|
| Entities | `rtp_template`, `rtp_template_stage`, `rtp_plan`, `rtp_stage_entry`, `rtp_criteria_item`, `rtp_delegation` (inactive until O-P3), `return_period` |
| Screens | Template editor (Medic), Plan on case detail (Medic, Physio), Stage ladder on athlete page (Coach, Athlete, Team Manager read-only), Stage advance dialog, Progression history |
| Depends on | H-S1 status entries, H-S3 case workspace, `wellness_and_rpe.md` morning form (injury block), `readiness_board.md` return-period mark |
| Rules | R-RTP1: only the Medic creates plans; R-RTP2: no automatic advance from any metric; R-RTP3: coach and Admin cannot advance; R-RTP4: delegation, if enabled, is revocable, audited and never reaches the final stage unless the Medic enables it; R-RTP5: every stage entry is immutable, corrections add rows; R-RTP6: neutral notifications only; R-RTP7: starter templates are labelled and non-authoritative; R-RTP8: nominations respect the stage's competition flag |

Recommended build order for the Standalone AMS injury track [PROPOSED]: **H-S1 → H-S2 → H-S3 → H-S6 (daily + return request) → H-S8 (Return Plan) → H-S5 → H-S4 → H-S7.** Files (H-S4) and release (H-S5) can follow because the monitoring signal and RTP structure carry the value for a first SAI pilot.

---

## 8. Visibility (additions to Shrey §14)
| Data | Admin | Coach | Team Mgr | Medic | Physio | Athlete | Guardian |
|---|---|---|---|---|---|---|---|
| Current stage name + permitted activity | R | R | R (name only) | F | R | O | C |
| Stage history with dates | counts only | R (dates, stage names) | — | F | G | O | C |
| Criteria items and notes | — | — | — | F | G | Rel | Rel |
| Template library | — | — | — | F (edit) | R | — | — |
| Return period mark | R | R | — | F | R | O | — |
Aggregate small-group suppression (< 5) applies to any RTP report.

---

## 9. Reporting (aggregate, Admin and Medic)
Time in each stage, days lost by stage, plan completion rate, re-injury during return period, setbacks per plan, proportion of cases with a plan, time from "Ask to return" to decision. These describe workflow, not clinical quality; do not use to rank clinicians. Groups under 5 hidden.

---

## 10. Edge cases
| Case | Behaviour |
|---|---|
| Athlete self-reports Unfit, no Medic in org | Coach-managed; no Return Plan; B2 rule applies (Fit needs "Ask to return") |
| Medic joins mid-case | Case moves to Medic pool per Shrey; plan can be created then |
| Athlete turns 18 in a plan | Plan continues; guardian access ends unless re-granted |
| Athlete in two sports | One case, one plan; permitted activity applies to all sports |
| New injury in a different area during a plan | New case; the older plan can pause; combined permitted activity is the **intersection**, shown as the stricter limit [PROPOSED] |
| Coach pressure to return | Coach cannot advance; "Request review" only; the request and outcome are logged |
| Medic off duty | Plan holds at its current stage; another Medic may act after pool or transfer; the Physio continues rehab but cannot advance stages; urgent cases follow Shrey §6.4 |
| Plan owner leaves | Admin owns administratively; reassign to a Medic (Shrey R31) |
| Template edited mid-plan | The plan keeps its version; Medic can migrate with a reason |
| Athlete deactivated mid-plan | Plan stays visible to Medic; closed by the Medic |
| Stage set by mistake | Correct with a new entry and reason (never edit) |
| Competition nomination while Restricted | Respect the stage's competition flag and R25 confirmation |
| Return period crosses a session | Attendance unchanged; session RPE keeps recording modified load |
| Hooper score drops during RTP | Shown on the plan; never changes stage or status |

---

## 11. Requirement trace
| Journey requirement | Covered by |
|---|---|
| JR-8 availability with care-team-only detail | §6.3, §8 |
| JR-9 medico-legal record retention | Immutable stage history; retention still open (Shrey Q13) |
| JR-10 cross-discipline flagging without leaking detail | §6.5 neutral notices, Team Manager stage name only |
| JR-7 diary used at review | Stage history, days lost, return-period data feed the athlete record |
| JR-15 exits | Plan and case remain visible after deactivation |

---

## 12. Open points
| # | Question | Proposed answer |
|---|---|---|
| O-M1 | Confirm B1 | **ACCEPTED (PM 2026-11-25)**: as 2.1 |
| O-M2 | Confirm B2 | **ACCEPTED (PM 2026-11-25)**: as 2.1 |
| O-M3 | **Physio and delegated progression;** who owns the plan in physio-led centres; can the final Fit stage be delegated | **ON HOLD (PM 2026-11-25):** both roles kept, responsibilities defined in `medical_roles_and_responsibilities.md`; until O-P3 is confirmed, only the Medic advances stages and the Physio proposes |
| O-M4 | Confirm B3 | **ACCEPTED (PM 2026-11-25)**: as 2.1 |
| O-M5 | Drop manual "Medically Unavailable" attendance status (C3) | **ACCEPTED (PM 2026-11-25)** |
| O-M6 | Concussion: ship no template, or require a Medic-approved template before an athlete can be set Fit | Needs clinical and SAI/federation input |
| O-M7 | A confidence question in later stages (psychological readiness) | Not in v1; SME |
| O-M8 | Guardian notices on each stage change, or only on Unfit and Fit as in Shrey R23 | Only Unfit and Fit; stage changes neutral and optional |
| O-M9 | Return period default (28 days) and who may set it | Medic sets; no clinical claim from the default |
| O-M10 | Pull RTP into v1 from Shrey's Phase 2 | **DECIDED (PM 2026-11-25): Return to Play in Phase 1**, lean version (stages, approvals, history) |
| O-M11 | Combined permitted activity across two open cases | Intersection (stricter limit) |
| O-M12 | One morning check with an injury block (C1) | **ACCEPTED (PM 2026-11-25)** |
| O-M13 | Retention of medical records (JR-9, Shrey Q13) | Still open, legal |
| O-M14 | Do SAI centres have doctors on site, or physios plus visiting doctors? Determines Medic vs Physio emphasis | SME question |

---

## 13. SME questions (Medic, Physio, S&C, Coach)
1. How does an athlete move from injured to fully back at your centre, step by step, and who signs each step?
2. Who decides to return an athlete to training, to competition? Does the coach have a say, and how is disagreement handled?
3. Do you use written criteria per stage or per injury type? Who writes them?
4. How do you handle head injuries today? Is a federation protocol mandatory?
5. How do you monitor an athlete after they return, and for how long?
6. How do you record load and progress during modified training?
7. What do you do when an athlete says they are ready but you disagree, or the opposite?
8. How many doctors and physios does a typical centre have, and who does the daily rehab work?
9. What records must you keep for legal reasons, and for how long?
10. How do you handle a minor's injury information with parents and coaches?

---

## 14. Risks
1. **Clinical overreach:** any threshold, duration or protocol shipped as authoritative. Mitigation: starter templates labelled non-authoritative, Medic-owned lists, no automatic advancement.
2. **Coach pressure on return:** Mitigation: Coach and Admin cannot advance; request review route is logged; B2.
3. **Role friction and delegation confusion:** unclear who decided. Mitigation: one accountable role per decision, concern recording, audit of every action, delegation held until confirmed.
4. **Overbuilding:** pulling RTP forward adds a slice. Mitigation: lean H-S8, only stages, approvals and history.
5. **Minor privacy:** guardian and coach notices. Mitigation: neutral text, stage names hidden from guardians unless released.
6. **Single-point failure:** one Medic holds every clearance decision. Mitigation: Physio proposes and runs rehab, pool, Admin transfer, coach-managed mode.
7. **Gaming of attendance** (B1) and **backdating** (B3): handled in §2.1; needs Shrey's confirmation.
8. **Reality gap:** our model may not match how SAI centres actually run RTP. Mitigation: SME interviews before lock; log in `athlete_journey_reference.md` Section 8.

---

## 15. What changes in other docs once confirmed
| Doc | Change |
|---|---|
| Shrey doc (his to edit) | B1-B3, Q14, C1 (single morning check), Physio status rights, first contact and care-team access per the roles doc, Phase 2 staged return pulled into v1 |
| `training_and_attendance.md` | Remove manual "Medically Unavailable" status; attendance derives from snapshot; B1 "excused, unconfirmed" label |
| `athlete_lifecycle_flow.md` | Part B rules P7 already assume B1/B3 |
| `wellness_and_rpe.md` | Morning form gains the injury follow-up block when a case is open |
| `readiness_board.md` | Add "Return period" mark; baseline excludes Unfit days and return period (closes O-R5) |
| `athlete_journey_reference.md` | JR-8 status; log SME answers |

## 16. Suggested next
1. Shrey reviews the changes in section 15 (PM has accepted them).
2. PM confirms the open points in `medical_roles_and_responsibilities.md` (O-P2 to O-P5), then resolve O-M3 and finalise 6.3-6.4.
3. SME interviews with a doctor and a physio (section 13) to settle O-M6, O-M14 and the role definitions before locking RTP.
4. After the injury track, assessments, then pick up the alerts module again.
