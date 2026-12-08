# Standalone AMS — Psychologist Flow: Research and Ideation (v0.1, 2026-12-03)

Status: **research and ideation only. Update 2026-12-03: PM accepted all P-1..P-10 recommendations (PM-55); the flow is in `psychology_flow.md`. Not a flow spec and not requirements.** The PM asked for research first, then ideas (PM-54). Nothing here has been reviewed by a psychologist, psychiatrist, safeguarding officer or lawyer. Labels: **[PM]** decided by the PM in chat; **[SETTLED]** already in an approved Standalone spec; **[IDEA]** my proposal for discussion; **[OPEN]** needs a PM decision; **[LEGAL]** / **[SME]** needs a lawyer or clinical expert.

v1 scope set by the PM (PM-54): induction screening; referral with a "support in place" flag; private case notes; questionnaires and tests. For risk, the PM chose a **minimal record**: the Psychologist logs that action was taken and who was contacted, and no clinical text leaves the record.

---

## 1. What Standalone already settles [SETTLED]

| Rule | Where |
|---|---|
| Psychology sessions are always private. Only a Psychologist creates or supervises them. They can't be converted to or from another type. They carry no load. | FRS Flow 1 FR-SES-01, FR-PVT-01..04, FR-LOAD-16 (INT-03) |
| Psychologist-owned programmes are visible only to the owner, collaborators and athletes. Others see "Unavailable". | FR-PVT-12, D15 |
| Psychology tests and results are visible to Psychologists only. Athlete access to their own results is undecided. | FR-ACC-02, FR-ACC-04, D37 |
| Psychology data never appears in the Sports Science Library: no lists, rankings, exports, imports, counts or session Tests. Separation is enforced on the server. | SSL-SEP-02..05, SSL-SCH-01, SSL-IMP-02 |
| Psychology shares the test engine but has its own home and access. | PM-07, PM-11 |
| Admin never sees psychology notes. Psychology notes are never shared with the Nutritionist. | `onboarding_and_rbac.md`; FRD nutrition FR-NUT-PRO-02 (INT-14) |
| Fixed roles; Psychologist is one of them; no custom roles. | `onboarding_and_rbac.md` (INT-05) |

## 2. Research findings

### 2.1 The buyer now requires screening
- SAI's **Athlete Psychological Wellbeing and Support Framework** (20 June 2026) is mandatory for NCOEs and STCs. It requires:
  - psychological screening **at induction**;
  - then regular "non-invasive" Wellbeing Assessments;
  - a counsellor panel for each Regional Centre that coordinates with nutritionists, sports scientists and coaches;
  - escalation of unresolved concerns to the **Regional Director**;
  - anonymous channels;
  - POCSO and sexual-harassment training. (EXT-36, EXT-37)
- What we have not read: the policy PDF itself would not load. The coverage we read says **nothing about confidentiality, records, consent for minors or crisis handling**. **We must get the PDF before writing the flow** (V8).
- Current SAI practice at NSNIS Patiala: psychology "data analysis and report making are discussed with the players **and coaches**" (EXT-38). Today's SAI norm is therefore **more open** than our "Psychologist only" rule.
- SAI staff: around 7 sports psychologists in NCOEs (2022). A 2023 SAI psychologist post asked for a Bachelor's in Psychology plus 5 years' experience, with **no RCI (Rehabilitation Council of India) clinical licence** required (EXT-57). Many SAI psychologists are probably not licensed clinicians.

### 2.2 The international screening standard: IOC SMHAT-1
SMHAT-1 is the IOC's Sport Mental Health Assessment Tool 1 (EXT-34, Read):
- **Step 1, triage:** APSQ (Athlete Psychological Strain Questionnaire), 10 items; a score of 17 or more is positive.
- **Step 2, six screeners:** GAD-7 (anxiety), PHQ-9 (depression), ASSQ (sleep), AUDIT-C (alcohol), CAGE-AID (drugs), BEDA-Q (eating).
- **Step 3a:** positive triage but all screeners negative leads to a brief intervention and a re-check.
- **Step 3b:** any positive screener, or **PHQ-9 item 9 (self-harm thoughts) scored 1 or more**, leads to clinical assessment.

When to screen:
- before the season, mid-season and at the end of the season;
- after major injury or surgery, unexplained performance problems, suspected harassment or abuse, a major competition, the end of a cycle, or retirement.

Limits that matter for us:
- **Ages 16 and over only.**
- Must be given by sports physicians or licensed health professionals. **A psychologist without clinical training may use it only under a physician, who stays responsible.**
- Licence: free to copy, but **no rebranding, no selling it for commercial gain, and no edits or translations without the IOC working group** (EXT-34).
- A clinician guide warns that APSQ misses cases, so it suggests giving Step 2 regardless of the APSQ score (EXT-35).

The IOC also expects each organisation to have a **mental health emergency action plan**: what counts as an emergency, who is called and when, and when a minor's parents are told (EXT-33, EXT-44). The coach and allied-staff counterpart is **SMHRT-1**, a recognition tool that is not scored: spot red flags, then refer.

### 2.3 How products do it
| Pattern | Evidence |
|---|---|
| SMHAT-1 is a configurable form module, not a core feature, and is limited to licensed practitioners. Non-licensed staff use SMHRT-1. Athlete access must be requested "because of the sensitivity". | AIS AMS on Smartabase (EXT-40, Snippet); Teamworks library (EXT-41, Snippet) |
| Alerts go to the clinician, never the coach. AIS has a "critical alert" flag and an email. | EXT-40 (Snippet) |
| Risk item leads to a clinician alert and a **same-day safety plan** (126 of 1,275 athletes flagged, all seen the same day). | Sharpen DTX (EXT-42, Read, vendor) |
| Partial sharing: a consult shares selected notes or part of a form, not the whole record. | AIS (EXT-40, Snippet) |
| Notes are tiered by discipline. | HPSNZ (EXT-58, Snippet) |
| Kitman markets stress, mood and anxiety variables **to coaches**. | EXT-29 |

**Failure seen in the field** (Premier League academies, youth players; EXT-43, Read):
- Psychologists **didn't know who could read their notes**, and the league did access them.
- One psychologist stopped recording anything.
- A manager judged a psychologist's output by "nothing's on the PMA".

So hidden access and using note volume as a performance measure both push psychologists to record less.

**Gaps no product documents** (Model, from absence of evidence):
- a content-free "support in place" signal;
- closing the referral loop (referred, then seen, then support in place);
- guardian consent and guardian emergency contact for minors;
- an access log the psychologist and the athlete can see.

### 2.4 Indian law (needs a lawyer; see §5)
- **Mental Healthcare Act 2017 (MHCA), s.23** sets a duty of confidentiality (EXT-45). Disclosure is allowed only:
  - to the nominated representative;
  - to other health professionals for care;
  - to prevent harm to others or a threat to life (**only what is necessary**);
  - on a Board or court order;
  - for public safety.
- **MHCA s.2:** a "mental health professional" includes an RCI-registered clinical psychologist or a psychiatrist. "Counsellor" and a general "psychologist" are not regulated titles (EXT-46).
- **POCSO s.19 and s.21:** anyone who knows of a sexual offence against a child **must report it to the police or the SJPU (Special Juvenile Police Unit)**, and failing to report is an offence. The Supreme Court (July 2026) held that an institution **cannot run its own inquiry before reporting** (EXT-49, Snippet).
- **National Sports Governance Act 2025** requires a Safe Sport policy that protects minors (EXT-50, Snippet).
- **DPDP Act s.9 and Rule 10:** under-18 data needs **verifiable** parental consent. **Tracking and behavioural monitoring of children are prohibited.** (EXT-47, EXT-48)
  - Exemption: healthcare professionals and mental-health establishments are exempt, but **only for health services to the child, to the extent necessary**.
  - The child-data provisions reportedly start around **13 May 2027** (Snippet).

### 2.5 Questionnaires (detail in EXT-53..EXT-55)
| Use | Candidates | Constraint |
|---|---|---|
| Clinical screening, 16+ | SMHAT-1 set: APSQ, GAD-7, PHQ-9, ASSQ, AUDIT-C, CAGE-AID, BEDA-Q | IOC licence terms. PHQ-9 and GAD-7 need no permission. Hindi exists for PHQ-9 and GAD-7, **not for APSQ** |
| Clinical screening, under 16 | PHQ-A (11-17) in place of PHQ-9 | No youth-validated SMHAT-1. A protocol needs a clinician (V9) |
| Mental performance (periodic) | ABQ (burnout, validated 12-17), SAS-2 (sport anxiety, 9+), SMTQ (mental toughness, 14 items), CSAI-2R (pre-event) | **Licence unknown for all of them. Written permission needed before building them in** |
| Wellbeing | SWEMWBS (11+, official Hindi version) | **Paid Warwick commercial licence** |
| Avoid | MTQ48 (commercial, restricted users; Model), PSIS (weak validity), TOPS (64 items, licence unknown) | — |

None of these is validated with Indian athletes.

Display rules from the literature:
- show **bands plus the raw score**, and per-subscale results;
- **never one overall "mental score"**;
- a positive screen is **not a diagnosis**.

## 3. Ideas [IDEA]

### I-1. Two layers: a sealed record and a thin signal
- **Sealed psychology record:**
  - contents: screens, item answers, notes, session content, risk records;
  - visible to the athlete's assigned Psychologist(s) only;
  - its own data class, stricter than `medical`.
- **Thin signal** (all that leaves the record):
  - *Support status*: None, Referred, Seen, Support in place, Closed.
  - Optional *performance goals*, which the Psychologist publishes item by item with the athlete's consent. This is a middle path with the SAI/NSNIS practice of sharing reports with coaches.
- Never shared: scores, bands, reasons, diagnoses, notes.
- Psychology **never changes availability**. Availability stays with the Medic (Flow 2). If the Psychologist thinks an athlete shouldn't train, they tell the Medic offline.

### I-2. Credential type on the Psychologist role (no new role)
The role stays fixed. A **credential field** is added to the user:
- **Clinical:** RCI clinical psychologist or psychiatrist, with registration number and expiry.
- **Performance:** sport or performance psychologist, or counsellor.

What each can do:
- **Performance:** referrals, sessions, notes, mental-performance questionnaires, and SMHAT-1 Steps 1-2 **only with a named supervising clinician** on the athlete's case (the IOC rule).
- **Clinical:** additionally opens and closes Step 3b.

This fits SAI reality, where most psychologists are not RCI-licensed (EXT-57).

### I-3. Screening as a programme, not a form
- A **Screening round** reuses the test-engine round concept (separate home, PM-11).
- Rounds:
  - **Induction:** the SAI mandate; the athlete appears in the Psychologist's queue at onboarding.
  - **Periodic:** start, middle and end of season.
  - **Event-prompted:** prompts only, no data crosses modules. Prompts come from a new injury case (Flow 2), retirement or exit (lifecycle), and the end of a major competition (sessions).
- Routing:
  - SMHAT-1 for 16+;
  - a clinician-approved youth set for under-16s (PHQ-A swap; alcohol and drug items optional);
  - Step 2 given to everyone by default, with Step 2 only after a positive APSQ as an option.
- Delivery:
  - the athlete fills it on their phone in their chosen language, **only with locked, validated translations**;
  - or the Psychologist gives it as an interview;
  - the mode and language are stored with each result.

### I-4. Risk path: keep it minimal but closed (adjusts PM-54)
The PM chose a minimal record. The research says three things can't be left out:
1. **Athlete crisis screen:** shown immediately whenever a risk item is positive, with **Tele-MANAS 14416 / 1800-891-4416** (free, 24×7, many languages; EXT-56).
2. **A risk flag to the Psychologist** that can't be dismissed without a *risk record*. The record holds:
   - action taken (from a list);
   - who was contacted (role and name);
   - what minimum information was shared, the s.23 "only what is necessary" test;
   - the time.
   It holds no clinical text.
3. **A fallback when the Psychologist doesn't open the flag.** The flag goes to a named **Safeguarding Lead**, without the item answers. This conflicts with the "no timers" pattern from nutrition (D18), so it is decision **P-3**.

A **Safeguarding Lead** is a designation on an existing user, such as an Admin or Medic, not a new role. They see risk and safeguarding records only: who, when, actions. They never see clinical content.

### I-5. A separate safeguarding disclosure record (POCSO)
- A distinct record type for an abuse disclosure:
  - who reported;
  - to which police station or SJPU;
  - when;
  - the FIR or complaint reference;
  - the Regional Director informed (SAI escalation).
- **There is no "investigate first" step anywhere in the product** (EXT-49).
- Visible to the Psychologist who made it and the Safeguarding Lead.
- This applies to any role, not just the Psychologist, so it may belong to a shared safeguarding feature (P-7).

### I-6. Referral with a closed loop
- **Who can refer:** Coach, Medic, Physio, Nutritionist, Team Manager, or the athlete themselves.
- **The referral holds:** the athlete and an optional urgency. It **carries no reason** (Shrey's Phase 2 line, INT-13), but has an optional free-text note that goes only to the Psychologist.
- **What the referrer sees:** status only (Received, Seen, Support in place, Closed). **A referral never gives the referrer access.**
- **SMHRT-1** red-flag guidance for coaches and staff sits next to the Refer button.
- An athlete can refer themselves without the coach knowing.

### I-7. Make access visible
- The Psychologist and the athlete can both see **who opened the sealed record and when**.
- This answers the failure in EXT-43 and is a differentiator no product documents.

### I-8. Activity counts without content
- Admin and the Regional Director get **aggregate counts** per centre, with no names below a small-number threshold:
  - induction screening done %;
  - rounds due and completed;
  - referrals open;
  - sessions held.
- This meets SAI reporting without exposing who is in support.
- It also separates "the psychologist is working" from "notes are being written" (EXT-43).

### I-9. Consent built for minors
- At intake:
  - a **limits-of-confidentiality notice**: what stays private, what can be shared, the s.23 exceptions and POCSO;
  - athlete consent, or **guardian consent per purpose plus athlete assent** for under-18s (screening, counselling, sharing performance goals);
  - recorded by Admin, as in the nutrition flow, because Guardian has no screen (PM-05).
- At 18, fresh consent is prompted.
- Purpose limit: psychology data never feeds selection, readiness, benchmarks or rankings (this matches SSL-SEP).

### I-10. Cross-module touchpoints (keep thin)
- **Nutrition:** a Psychologist may ask the Nutritionist to hide calorie numbers for an athlete, with no reason given (INT-13). Nutrition v0.2 does not include this yet.
- **Wellness:** the Hooper mood item stays with wellness. The Psychologist may *read* Hooper trends for athletes they are assigned to. Psychology data never flows back into wellness.
- **Readiness board:** no psychology input.

## 4. Decisions needed from the PM [OPEN]

| # | Decision | Options | My lean |
|---|---|---|---|
| P-1 | Credential gate | (a) credential field with clinical and performance types (I-2); (b) any Psychologist does everything; (c) clinical-only screening | (a) |
| P-2 | Under-16 screening | (a) clinician-approved youth set (PHQ-A); (b) no clinical screening under 16, mental-performance questionnaires only; (c) SMHAT-1 as-is (not validated) | (a), with an SME |
| P-3 | Risk fallback if the Psychologist doesn't respond | (a) the flag goes to the Safeguarding Lead after a set time (adds a timer); (b) no fallback, crisis screen only; (c) flag the Psychologist and the Safeguarding Lead together | (a) |
| P-4 | Can the coach see "Support in place"? | (a) only with the athlete's (and guardian's) consent; (b) always; (c) never, only the referrer sees status | (a) |
| P-5 | Do athletes see their own results? (D37) | (a) the Psychologist chooses to release each one; (b) never; (c) always | (a) |
| P-6 | Performance-goals sharing with the coach (SAI norm) | (a) per item, with consent; (b) not in v1 | (a) |
| P-7 | Safeguarding disclosure (I-5): Psychologist-only, or a shared feature for every role | Shared / Psychology only / Park | Shared, but scoped as its own flow |
| P-8 | Questionnaire set for v1 | (a) SMHAT-1 set plus PHQ-A only (free); (b) add ABQ/SAS-2/SMTQ after permissions; (c) also licence SWEMWBS | (a) now, (b) when cleared |
| P-9 | Language | (a) English plus validated Hindi for PHQ-9 and GAD-7 only; (b) English only in v1 | (a) |
| P-10 | Aggregate counts for Admin and Regional Director (I-8) | Yes / No | Yes |

## 5. For a lawyer or clinical SME [LEGAL] [SME]
1. Can SAI or an HPC rely on a DPDP Fourth Schedule exemption to screen minors? Do the trend views count as "behavioural monitoring" of children?
2. Can non-RCI sport psychologists or SAI counsellors give and interpret APSQ, PHQ-9 and GAD-7 in India?
3. A 16-17-year-old's confidentiality against the guardian, where MHCA, DPDP and POCSO meet.
4. The exact POCSO reporting steps, who owns them at a centre, and when to escalate to the Regional Director.
5. A youth screening protocol for under-16s.
6. Retention period for Indian psychology records (the APA figure is US guidance: 7 years for adults; for minors, 3 years after they turn 18; EXT-51).
7. The full SAI Framework text and the NSGA 2025 Safe Sport provisions.
8. Licence permissions: IOC (SMHAT-1 inside a paid product), ABQ, SAS-2, SMTQ, CSAI-2R, SWEMWBS.

## 6. Suggested next step
The PM answers P-1 to P-10. I then write `psychology_flow.md` in the same shape as `nutrition_flow.md` (reuse table, v1 scope, access matrix, open and legal items, Sources), and after review the FRD. In parallel, someone gets the SAI Framework PDF.

---

## Sources
- Internal: INT-03 (FRS Flow 1), INT-05 (roles), INT-13 (Shrey nutrition: psychologist panel, no-reason referral), INT-14 (nutrition FRD); PM-05, PM-07, PM-11, PM-54.
- External: EXT-33 IOC consensus; EXT-34 SMHAT-1 paper; EXT-35 SMHAT-1 clinician summary; EXT-36, EXT-37 SAI Framework coverage; EXT-38 NSNIS; EXT-39 AIS MHRN; EXT-40, EXT-41 Smartabase/AIS and Teamworks SMHAT-1 modules; EXT-42 Sharpen; EXT-43 PMA study; EXT-44 IOC toolkit; EXT-45, EXT-46 MHCA; EXT-47, EXT-48 DPDP; EXT-49 POCSO; EXT-50 NSGA 2025; EXT-51 APA records; EXT-52 NCAA; EXT-53..EXT-55 instruments and licences; EXT-56 Tele-MANAS; EXT-57 SAI staffing; EXT-58 HPSNZ; EXT-29 Kitman.
- Claims needing verification: V7-V11 in the register.
- Research was gathered by three research sub-agents on 2026-12-03. Reliability labels are carried from their reports. They could not open the SAI policy PDF, the AIS AMS help centre (403) or the AASP, BPS and RCI ethics codes.
