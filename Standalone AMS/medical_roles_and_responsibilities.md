# Standalone AMS — Medic & Physiotherapist: Roles, Responsibilities and Decision Rights (v0.3 draft, 2026-11-25)

## Decision log
| Date | Decision |
|---|---|
| 2026-11-25 | PM raised that Medic and Physio overlap and conflict in places, and that roles must be defined first. This document was drafted (v0.1). |
| 2026-11-25 | PM briefly chose **Medic only** to avoid the conflicts (v0.2). |
| 2026-11-25 | **PM reversed it: keep both Medic and Physio, and keep their responsibilities defined (v0.3, this version).** |

The matrix in section 5 is the definition of responsibilities currently in force for the design. Items marked **[PROPOSED]** inside it still need explicit PM confirmation (open points O-P1 to O-P11). **Delegated stage progression stays on hold** (O-P3): until confirmed, only the Medic advances Return Plan stages and the Physio proposes.

Items tagged **[LOCKED]** are decisions in the Shrey doc or earlier PM decisions; **[OUR]** are our own inferences, not yet validated by an SME; **[LEGAL]** need a legal check (scope of practice, medical-legal liability).

Inputs: `2026-11-24-ams-medical-and-injury-cli-context-v1.md` (Shrey doc), `onboarding_and_rbac.md`, `injury_and_return_to_play.md`, `athlete_journey_reference.md`.

**Interim position** (applied in `injury_and_return_to_play.md`): Shrey's rules stand where this document does not change them. The Medic sets and removes the hold, advances a Return Plan stage, sets final Fit and closes a case. The Physio is on the care team, writes treatment notes, may set Unfit/Restricted and permitted activity on cases they are on (O-P4), and **proposes** stage changes. Delegated progression is switched off.

---

## 1. Why this had to be defined
Both roles touch the same cases, and the documents disagreed or left gaps. Each conflict changes what the system lets someone do.

| # | Conflict or gap | Where |
|---|---|---|
| K1 | Onboarding matrix gives "Medic/Physio: Full" medical access; Shrey gives the Physio **care-team-only** access | Shrey §3.3 A1, Q4; `onboarding_and_rbac.md` |
| K2 | **No Medic in the organisation → case is "coach-managed" and the Coach owns and closes it**, even if a Physio exists | Shrey §6.4 step 6, R13, test 18 |
| K3 | The Physio runs rehab but **cannot change status, advance, or close**; progression depends on rehab, so the Physio's judgement drives a decision they cannot make | Shrey §4, §5.2 |
| K4 | Pool, claim, accept/decline and on-duty toggle exist **only for Medics**; a Physio cannot receive first contact | Shrey §6.4 |
| K5 | A Physio sees a case only after the Medic adds them to the care team; athletes often reach a Physio first for minor complaints [OUR] | Shrey §10, R21 |
| K6 | Recurrence confirmation, closure, release, hold, red flags, file visibility are all Medic-only; nothing says what the Physio may do if the Medic is off duty | Shrey §7.4, §15 |
| K7 | Rehab plans and treatment sessions are **Phase 2 for the Physio**, yet Return to Play (now v1) depends on the rehab plan | Shrey §22; `injury_and_return_to_play.md` |
| K8 | "Assessment" is listed as a Medic activity (diagnosis, severity), but physiotherapists also assess; there is no place for a functional or movement assessment | Shrey §7.4 |
| K9 | Delegated progression in our RTP draft was unresolved (O-M3) | `injury_and_return_to_play.md` §6.4 |

---

## 2. What the evidence says
The search (2026-11-25) shows a move from a physician-as-sole-gatekeeper model to **shared decision-making**; it does not assign final clearance to one profession.
- A 2002 expert panel of American orthopaedic, sports and family medicine societies named the **team physician as the gatekeeper** of return-to-sport; later work moved toward athlete-centred, team-based decisions. Sources: [BJSM, return to play: whose decision](https://www.pubmed.gov/27474390/), [BJSM consensus text](https://bjsm.bmj.com/content/bjsports/50/9/506.full.pdf).
- The [2016 Bern consensus on return to sport](https://pubmed.ncbi.nlm.nih.gov/27226389/) says return to sport is a **continuum** and that **the roles, responsibilities and actions of each decision-team member should be defined and documented**. It also notes that evidence supporting return-to-sport decisions is scarce.
- Teams may include physicians, physiotherapists, athletic therapists and the athlete, and disagreement between professions is common (the [Shrier/UTS discussion](https://uts.edu.au/sites/default/files/2024-08/Return-to-play-following-injury-whose-decision-should-it-be.pdf)).
- The [StARRT framework](https://pubmed.ncbi.nlm.nih.gov/26036678/) is one published way of structuring risk-based return decisions.
- For concussion, the [Australian graded return framework](https://www.ausport.gov.au/concussion/physiotherapists/link-listing/graded-return-to-sport) emphasises the clinical management team's judgement.

**Implication for us:** the literature supports **writing the roles down**, which is what this document does; it does not tell us which profession should hold each decision at an Indian HPC. That is an SME and legal question (section 9), so this document proposes and records rather than concludes.

---

## 3. Principles [PROPOSED]
1. **Decision rights, not job titles.** Each decision is assigned to exactly one **accountable** role; others are responsible, consulted or informed. The system enforces who may do what, never who is more senior.
2. **One named owner per case, one accountable person per decision.** Shared work is fine; shared accountability is not.
3. **Disagreement is recorded, not hidden.** A Physio (or Medic) may record a **concern** on a decision they do not own. It is visible to the case team and to the accountable person and is part of the audit.
4. **The athlete is heard.** Consistent with Shrey ("Ask to return", "I'm not ready") and the shared-decision direction in the literature.
5. **Coach decides selection; clinicians decide medical clearance.** The Coach is consulted but never advances, clears or closes.
6. **The system never diagnoses or advises** [Shrey R33]; this document assigns who records and signs, not what is clinically right.
7. **A person with both roles acts in one role at a time** and the audit shows it [Shrey R32].

---

## 4. Roles as the system defines them [PROPOSED, SME to confirm]
| | **Medic (doctor)** | **Physiotherapist** |
|---|---|---|
| Primary job in the system | Medical assessment and diagnosis, medical clearance, safety decisions, case accountability | Rehabilitation planning and delivery, functional assessment, day-to-day progression proposals, return conditioning |
| Case access | Organisation-wide clinical access | Cases where they are named on the care team, **plus first-contact cases they open** (K5) |
| Typically owns | Illness, red-flag cases, head injury, anything needing a medical decision, final medical clearance | Musculoskeletal rehab pathway: treatment, exercise progression, functional criteria |
| Cannot do | Be bypassed on red flags or medical hold | Diagnose illness, clear a red-flag case, lift a hold set by a Medic |
| Shared | Notes, tasks, measurements, files, concerns, daily follow-up review | |
Whether a Physio may hold a case lead when there is **no Medic** (physio-only centres) is the biggest open question (section 6, O-P2, [LEGAL]).

---

## 5. Responsibility matrix [PROPOSED; this is the definition in force for the design]
**A** accountable and decides, **R** does the work, **C** consulted, **I** informed, **P** may propose, **—** no role.
Column "Physio-led" shows who holds the activity in a centre with a Physio and no Medic (section 6, model M3; subject to O-P2).

| # | Activity | Medic | Physio | Physio-led (no Medic) | Coach | Athlete | Admin |
|---|---|---|---|---|---|---|---|
| 1 | Receive a report; set triage priority | A | R | A | I | R (reports) | I (unclaimed only) |
| 2 | Review red flags; Urgent handling | A | C | A **+ external medical review recorded** | I | R (ticks) | I |
| 3 | Diagnosis, severity, time-off band | **A** | P (functional findings) | A, labelled "working impression" | — | — | — |
| 4 | Set status Unfit / Restricted | A/R | **R** (own cases) | A | R (own athletes) | R (self) | — |
| 5 | Set permitted-activity chips | A | **R** | A | R (own athletes) | — | — |
| 6 | Set or remove Medical hold | **A** | I | A | request review | — | — |
| 7 | Treatment and rehab planning and delivery | C | **A/R** | A/R | I | R | — |
| 8 | Create the Return Plan (template, starting stage) | **A** | P / drafts | A | I | I | — |
| 9 | Tick criteria items | R (clinical items) | **R** (functional items) | R | — | — | — |
| 10 | Advance a non-final stage | **A** now; delegation held (O-P3) | P | A | request | request | — |
| 11 | Hold or step back a stage | A | R (can record concern, can pause, see section 7) | A | request | report "Worse" | — |
| 12 | **Final Fit under a plan** (medical clearance) | **A** | P | A + external clearance for red-flag cases | C | C | — |
| 13 | Competition clearance (stage flag) | **A** | P | A | C | heard | — |
| 14 | Closure; recurrence confirmation | **A** | P | A | — | I | — |
| 15 | Notes: assessment, medical, discharge | **R** | — | R | — | — | — |
| 16 | Notes: treatment, progress | C | **R** | R | — | — | — |
| 17 | Files: upload and visibility | R (sets visibility) | R (upload, Medic-only default) | R | — | R (pending) | — |
| 18 | Release summary to athlete or guardian | **A** | P | A | — | — | — |
| 19 | Care team grants | **A** | — | A | — | — | — |
| 20 | Referrals to outside clinicians (Phase 2) | A | P | A | — | — | — |
| 21 | Daily follow-up "Worse" review | R | R (if on care team) | R | I | R | — |
| 22 | Concussion / head injury | **A always** | R | A + external review recorded | I | I | — |
| 23 | Illness cases | **A** | R only if delegated | A + external review recorded | I | R | — |
| 24 | Selection for competition after clearance | C | C | C | **A** | heard | — |
| 25 | Case ownership change, transfer | A (with Admin) | R | A | — | — | R (admin) |

**Notes on the matrix**
- Row 4 is a change from Shrey: there the Physio can only propose a status change. Here the Physio may **set** Unfit/Restricted and permitted activity on cases they are on, because rehab decisions depend on it. The **hold** and the **final Fit** remain Medic-only (O-P4).
- "External medical review recorded" in the physio-led column is a **record check, not a clinical rule**: before Fit on a red-flag, illness or head-injury case the system asks for a recorded clearance entry (a note or file marked "medical clearance") and does not judge its content.
- Rows 10 and 11: concern recording (section 7) gives a Physio a voice without giving them a veto.

---

## 6. Staffing models and the "clinical lead" rule [PROPOSED]
Centres differ. Shrey's design handles only the doctor-present case. We need a rule that works for all four.

| Model | Description | Clinical lead of a case |
|---|---|---|
| **M1** Medic and Physio | Doctor on site, one or more Physios | Medic leads; Physio is on the care team and runs rehab |
| **M2** Medic only | A doctor, no Physio | Medic leads and does rehab records themselves |
| **M3** Physio only | Physio(s), no doctor on site (doctor visits or external) | **Physio leads** [PROPOSED, O-P2, LEGAL]; red-flag, illness and head injury require a recorded external medical review before Fit |
| **M4** Neither | No clinical staff | Coach-managed as in Shrey (status only, no Return Plan, no stage progression) |

- Replace Shrey's fallback chain "Medic → coach-managed" with **Medic → Physio-led → coach-managed** [PROPOSED]. This fixes K2 (a Physio-staffed centre being coach-managed).
- In M3 the Physio gets the Medic actions in the matrix's "Physio-led" column; the system adds the recorded-review check above for the riskier case types.
- The **clinical-lead role** is stored on the case; the audit shows the lead and the active role at each action.
- **M4** keeps the athlete safe by status alone; a Return Plan needs a clinical lead.
- A Medic joining later takes over lead; the previous lead stays on the care team.

---

## 7. Disagreement and concern handling [PROPOSED]
| Situation | Behaviour |
|---|---|
| Physio disagrees with a Medic decision (stage, hold, return) | Physio records a **Concern** (reason). It is attached to the decision, visible to the case team, notifies the Medic. The decision stands unless the Medic changes it. |
| Medic disagrees with a Physio status change | Medic can override with a reason; override logged |
| Coach disagrees with clearance | Coach may "Request review" or record a concern; cannot override |
| Athlete says "I'm not ready" or "Ask to return" | Notifies Medic and lead Physio; neither changes status |
| Medic and Physio disagree repeatedly | Admin sees a count of concerns per case with no clinical detail; a case-conference note can be added |
| Concern about patient safety (a Physio thinks the Medic cleared too early) | The Concern is a record, not a stop; urgent safety concerns are handled outside the system by policy (O-P8) |

---

## 8. Scenarios to test the definition
| # | Scenario | Expected under this proposal |
|---|---|---|
| S1 | Ankle sprain, M1: athlete reports Restricted; Physio first contact | Physio opens case, sets Restricted + chips, Medic notified; Medic assesses; plan; Physio runs rehab; Medic advances stages and gives final Fit |
| S2 | Hamstring strain with a plan, Physio believes athlete is ready for next stage | Physio **proposes**; Medic advances; delegation (if enabled later) lets Physio advance non-final stages |
| S3 | Illness with fever | Medic leads; Physio not involved unless added |
| S4 | Head injury, any model | Urgent; Medic leads; no Physio-only clearance in M1 or M2; in M3 external review must be recorded before Fit |
| S5 | Centre has only a Physio (M3) | Physio leads; not coach-managed; external review check on illness/red-flag |
| S6 | Medic off duty, Physio mid-rehab | Rehab continues; stage advances wait for the Medic or delegate; Urgent still alerts all on-duty Medics |
| S7 | Coach pushes athlete to return early | Coach can only request review; outcome logged |
| S8 | Physio and Medic disagree on readiness | Concern recorded; Medic decision stands; Admin sees only the count |
| S9 | Person holds both Coach and Physio roles | Acts in one role at a time; clinical content only in the clinical role |
| S10 | Athlete reports to Physio for a "niggle" with no report | Physio may open a case from first contact (K5) |

---

## 9. Open points
| # | Question | Proposed answer |
|---|---|---|
| O-P1 | Adopt "decision rights, one accountable role per decision" (section 3) | Yes |
| O-P2 | Do physio-only centres (M3) exist in the target market, and may a Physio lead a case there? [LEGAL] | Support M3 with external-review recording; legal check |
| O-P3 | Delegated stage progression (physio advancing non-final stages) | **Held**; revisit after SME |
| O-P4 | Physio may set Unfit/Restricted and permitted activity; hold and final Fit remain Medic-only | Yes |
| O-P5 | Physio first contact: may open a case without a Medic adding them | Yes (K5) |
| O-P6 | Where the Physio's functional assessment lives (new note type vs existing) | New note type "Functional assessment" |
| O-P7 | Closure authority when the Medic is unavailable for long periods | Admin transfer to another Medic, else clinical lead |
| O-P8 | Safety-concern escalation path outside the system | Policy, not product |
| O-P9 | Onboarding matrix "Medic/Physio: Full" must be updated to match this model | Update after decision |
| O-P10 | Other clinical roles (S&C coach, Psychologist, Nutritionist, Biomechanist) and their decision rights in RTP | Out of scope; they hold no status or stage rights |
| O-P11 | Legal scope of practice in India for physiotherapists (diagnosis, referral, clearance) | [LEGAL] check before enabling M3 or any delegation |

## 10. SME questions
1. At your centre, who is first contact for an injured athlete: doctor, physio or coach?
2. Who decides that an athlete can move to the next rehab step, and who decides full return?
3. Have you worked in a centre with no doctor on site? How were medical decisions handled?
4. When doctor and physio disagree, what happens in practice?
5. What would a physio need to be able to do in the system without waiting for a doctor?
6. What must always be a doctor's decision, in your view?
7. How are head injuries and illnesses handled in terms of who clears the athlete?

## 11. Risks
1. **Legal:** scope of practice differs by country and profession; physio-led clearance could be unlawful or uninsured. Mitigation: legal check (O-P11), recorded external review, Medic remains accountable where present.
2. **Over-engineering for rare centres:** M3/M4 add complexity. Mitigation: interim position keeps today's rules; add M3 only if SME confirms demand.
3. **Professional friction:** the system encodes a hierarchy. Mitigation: decision rights per activity, concerns recorded, SME review by both professions.
4. **Bottleneck on the Medic:** only one doctor for many athletes. Mitigation: delegation (later), Physio status rights, pool.
5. **Reality gap:** our matrix may not match how SAI centres operate. Mitigation: SME interviews before locking.

## 12. What changes once confirmed
| Doc | Change |
|---|---|
| Shrey doc (his to edit) | Physio status rights; physio first contact; fallback chain Medic → Physio-led → coach-managed; on-duty toggle for Physios; functional assessment note type; delegation rules |
| `onboarding_and_rbac.md` | Replace "Medic/Physio: Full" with the rights in section 5 |
| `injury_and_return_to_play.md` | Section 6.3 and 6.4 follow the final matrix |
| `athlete_journey_reference.md` | Stakeholder profile 2.5 and RACI updated; log SME answers |

## 13. Suggested next
1. PM confirms O-P1, O-P4, O-P5 (low risk) and whether M3 centres are in scope (O-P2).
2. SME interviews with one doctor and one physio from an HPC (section 10).
3. Legal check on scope of practice (O-P11).
4. Then settle delegated progression (O-P3) and finalise the injury and RTP doc.
