# Standalone AMS — Psychology Flow (v0.2 draft, 2026-12-03)

**v0.2 (2026-12-03):** UX pass for a clear journey (ui-ux-pro-max skill, EXT-59). Added §0 (the journey in one view, each role's journey, and one state model per object), expanded §7 (screens with entry points, states, empty states and the next action), added notification wording (§7.7), new open points Y-9 to Y-14, and §13 (journey gaps found in v0.1 and how they are fixed). **No v0.1 rule was changed; section numbers are kept** so prototype prompt 10 still maps. §1 to §6 and §8 to §12 are unchanged.

Status: draft v0.1, built from `psychology_research_and_ideation.md` (INT-15). There is no Shrey context file for psychology. The PM chose research first (PM-54), then **accepted every recommendation P-1 to P-10** (PM-55). Labels: **[PM]** decided by the PM in chat; **[SETTLED]** already in an approved Standalone spec; **[DEFAULT]** my pick for a number or setting, to confirm; **[OPEN]** needs a decision; **[LEGAL]** / **[SME]** parked for a lawyer or clinical expert (section 12). **Not reviewed by a psychologist, psychiatrist, safeguarding officer or lawyer.**

Scope: a Psychologist screens athletes at induction and through the season, receives referrals, works with athletes in private sessions with private notes, uses questionnaires, and records risk actions. This is not a clinical record system, a diagnosis tool, a therapy or telehealth platform, or a crisis service. **The app never decides that someone is unwell. A positive screen means "look closer"; it is not a diagnosis.**

---

## 0. The journey in one view [v0.2]

### 0.1 Stages
Each athlete's psychology journey has seven stages. The **risk path can break in at stage 4 or 6** and always comes first.

| # | Stage | Who acts | Done when | Spec |
|---|---|---|---|---|
| 1 | **Centre ready** | Admin | Readiness checklist complete (§0.3 A) | §3.1 |
| 2 | **Consent** | Athlete; Admin for the guardian | Purpose 1 given (both parts for under-18s) | §3.2 |
| 3 | **Found** | System, staff or athlete | Athlete appears in the Psychologist's queue through induction, a round, an event prompt or a referral | §3.3, §3.4 |
| 4 | **Screened** | Athlete, or Psychologist in interview mode | Questionnaire submitted, or "Declined" | §3.4 |
| 5 | **Read and routed** | Psychologist | Result reviewed and given one route: no further action, Step 3a, or Step 3b | §3.4 |
| 6 | **Support** | Psychologist, athlete | Sessions, notes, goals and releases, while the support status is "Support in place" | §3.6, §3.7 |
| 7 | **Re-check or close** | Psychologist | A re-check date is set, or the case is closed | §3.4, Y-7 |
| R | **Risk path** (break-in) | Athlete, Psychologist, Safeguarding Lead | Risk record saved | §3.5 |

```mermaid
flowchart LR
  S1[1 Centre ready] --> S2[2 Consent] --> S3[3 Found] --> S4[4 Screened] --> S5[5 Read and routed]
  S5 -->|No further action| S7[7 Re-check or close]
  S5 -->|Step 3a or 3b| S6[6 Support] --> S7
  S7 -->|Next round or re-check| S4
  S4 -. item 9 / risk .-> R[R Risk path]
  S6 -. risk marked in session .-> R
  R --> S6
  S3 -->|No consent| S2
```

### 0.2 Each role's journey
The **next action** column is the one main button the person sees at that point. Every screen has exactly one.

**Psychologist**
| Stage | Sees | Next action | After that |
|---|---|---|---|
| First login | Readiness card if the centre isn't ready: what is missing and who fixes it | "Remind Admin" (sends a neutral notification) | Card disappears when the checklist is complete |
| Queue (home) | Sections in a fixed order (§7.1) | The top item's action | Item moves to the next section or leaves the queue |
| Athlete has no consent | "Waiting for consent" and which part is missing | "Invite to consent" (athlete gets "A check-in is ready") | Moves to "Ready to screen" when consent is given |
| Ready to screen | Age-based set already chosen (§3.4) | "Send to athlete" or "Fill as interview" | "Sent", then "To review" when submitted |
| To review | Bands per subscale, routing hint, language marker | "Choose route" | 3a: set a re-check date; 3b: open it (Clinical) or record the external referral |
| Support | Sealed record tabs (§7.2) | "Add note" / "Schedule session" | Status stays "Support in place" until closed |
| Re-check due | Date reached | "Send re-check" | Back to "Sent" |
| Close | Case summary | "Close case" (coach sees "Closed" with purpose 2) | Leaves the queue; record stays sealed |

**Athlete**
| Stage | Sees | Next action | After that |
|---|---|---|---|
| Anywhere in the psychology area | "Need help now?" card, always in the same place at the top | Call Tele-MANAS / call centre contact | Nothing is recorded |
| Consent | 3-step consent (§7.4) | "Confirm my choices" | Psychologist can screen if purpose 1 is on |
| Check-in ready | Notification "A check-in is ready" | "Start" (draft saves on every answer) | "Submitted, thank you"; nothing more is shown until a release |
| Declining | "Not now" next to "Start" | "Not now" (one tap, no reason asked) | "Declined" is recorded; no repeat until the next round |
| Result released | "Your psychologist shared something with you" | "Open" | Band in plain words and an optional note |
| Wants support | "Ask to talk to a psychologist" | Send self-referral (urgency only) | "Sent. Only the psychology team sees this." |
| Privacy | "Who opened my record", "What stays private", "My choices" | Change a choice (§7.4) | Takes effect at once |

**Coach and other staff (referrer)**
| Stage | Sees | Next action | After that |
|---|---|---|---|
| Athlete profile | "Refer to psychology" button with red-flag guidance | Fill the referral sheet (§7.5) | Chip on the profile: "Referral received" |
| Later | Chip changes to "Referral seen" | None | With purpose 2 only: support status chip, then "Closed" |
| Open referral exists | Button reads "Add to open referral" | Same sheet | Added to the same referral |

**Admin**
| Stage | Sees | Next action | After that |
|---|---|---|---|
| Psychology set-up | Readiness checklist (§7.6) | Fix the first item that is not done | Checklist shows "Ready. Screening can start." |
| Under-18 consent | List of athletes missing a guardian record, per purpose | "Record guardian consent" | Athlete's consent shows "Guardian: recorded" |
| Rounds | Round calendar per roster | "Set round dates" | Psychologist sees rounds due on the date |
| Counts | Counts per centre and roster; groups under 5 hidden | "Export report" | File for the Regional Director (Y-4) |

**Safeguarding Lead**
| Stage | Sees | Next action | After that |
|---|---|---|---|
| Escalated flag | "A risk flag needs attention": name, time raised, assigned Psychologist, time since raised | "Record action taken" (§7.8) | Flag shows "Lead acting"; the Psychologist is told |
| Closed | Risk record: actions and who was contacted, no clinical content | None | Stays in the Lead's history |

### 0.3 One state model per object
One vocabulary across all screens. Each state has a **text label**; colour is never the only cue.

**A. Centre readiness:** Not ready → Ready.
Ready needs all of:
- at least one Psychologist assigned, with a credential;
- Safeguarding Leads (2, Y-2);
- an emergency plan;
- for Performance-only centres, a supervising clinician named (Y-8).

Round dates are needed only for periodic rounds, not for induction.

**B. Consent, one per purpose:** Not asked → Waiting (athlete, guardian or both) → Given → Withdrawn. At 18: Given → Asked again.

**C. Screening, per athlete per round:**
- Due → (Waiting for consent) → Sent → In progress → Submitted → Reviewed → (Released).
- Other endings: Declined; **Not completed** when the round closes (new, Y-13).

**D. Support case** (combines v0.1's referral status and support status, with no new states):

| Underlying state | Psychologist | Referrer | Coach with purpose 2 | Athlete | Admin |
|---|---|---|---|---|---|
| None | — | — | — | — | — |
| Referred | "New referral" | "Referral received" | "Referred" | "Request sent" (self-referral only) | Counted as open |
| Seen | "Seen" | "Referral seen" | "Seen" | "Seen" | Counted as open |
| Support in place | "Support in place" | "Referral seen" (never more) | "Support in place" | "Support in place" | Not shown |
| Closed | "Closed" | "Referral seen" | "Closed" | "Closed" | Counted as closed |

**E. Risk flag:**
- Raised → Opened (**the timer stops here**) → Recorded (closed).
- If it is not opened within 4 h (Y-1): Raised → Escalated → Lead acting → Recorded.
- The Psychologist, or the supervising clinician, completes the clinical side of the risk record. The Lead records only offline actions (Y-12).


## 1. Already exists: reuse, do not rebuild

| Item | Standalone already has | Action |
|---|---|---|
| Private Psychology sessions and programmes | FRS Flow 1: FR-SES-01, FR-PVT-01..12, D13, D15 | **Reuse unchanged.** Only a Psychologist creates or supervises them. Everyone else sees "Unavailable". No load |
| Psychology tests visible to Psychologists only | FR-ACC-02, FR-ACC-04 | **Reuse.** D37 (athlete access) is now settled by P-5, see §3.6 |
| Shared test engine with separate homes | PM-07, PM-11; Sports Science Library SSL-SEP-02..05 | **Reuse the engine** for questionnaires, with Area = Psychology. Psychology data never appears in any library page, ranking, export, import or count |
| Fixed roles, Psychologist role, role switcher | `onboarding_and_rbac.md` | **Reuse.** No new role. A credential field and a Safeguarding Lead designation are added (§3.1) |
| Hooper daily check | `wellness_and_rpe.md` v0.2 | **Read only** for the assigned Psychologist. Psychology data never flows back into wellness |
| Athlete age | Onboarding date of birth (PM-45) | **Reuse** to route the under-16, 16-17 and adult rules |
| Guardian consent recorded by Admin, no guardian screen | PM-05; nutrition flow | **Reuse the pattern**, with one consent per purpose |
| Access log, neutral notifications | Medical and RBAC specs; alerts rule | **Reuse.** Every open of the sealed record is logged |
| Counts-only Admin view, hiding groups under 5 | Nutrition flow §4 | **Reuse** |

## 2. Not in v1

- Telehealth and messaging with athletes.
- Group workshops content.
- Anonymous suggestion channel (SAI asks for one; not a psychology-record feature).
- Licensed or permission-pending questionnaires: SWEMWBS, ABQ, SAS-2, SMTQ, CSAI-2R, TOPS, ACSI-28 (P-8).
- MTQ48 and PSIS (not planned).
- Diagnosis codes.
- Medication.
- Psychology input to readiness, selection or rankings: **never**.
- A Psychologist request to hide calorie numbers in nutrition (nutrition v0.2 has no psychologist panel).

Section 10 gives the reasons.

## 3. What is new in v1

### 3.1 Set-up: credentials, Safeguarding Lead, emergency plan
- **Credential on the Psychologist user [PM P-1].** Admin records one of two types:
  - **Clinical:** RCI-registered clinical psychologist or psychiatrist, with registration number and expiry date.
  - **Performance:** sport or performance psychologist, or counsellor.
  - When a Clinical credential expires, that user is treated as Performance until it is renewed, and they are told.
- **Safeguarding Lead [PM P-3].**
  - A designation Admin gives to an existing user, such as Admin, Medic or a Psychologist. It is not a new role.
  - At least one per centre; two **[DEFAULT]**, so that one can cover for the other.
  - They see risk and safeguarding records only: who, when, actions taken. They never see clinical content.
- **Emergency plan [IDEA, from the IOC consensus].** Admin fills one form per centre:
  - Safeguarding Lead(s);
  - the Regional Director's contact;
  - nearest emergency and psychiatric service;
  - local police station and SJPU (Special Juvenile Police Unit);
  - Tele-MANAS 14416 / 1800-891-4416.
- **Screening cannot start at a centre until there is a Safeguarding Lead and an emergency plan.** The Psychologist sees what is missing.

### 3.2 Assignment and consent
- **Assignment:** Admin assigns Psychologist(s) to a roster or athlete, using the staff-to-roster pattern. Only assigned Psychologists can open an athlete's sealed record.
- **Limits-of-confidentiality notice.** Shown before any screening or care, in plain words:
  - what stays private;
  - what can be shared, and only with consent;
  - when the law requires sharing (risk to life, harm to others, a court order, abuse of a child) **[LEGAL L-P3, L-P4]**;
  - who can see the support status.
- **Consent purposes, recorded separately [PM P-4, P-6]:**
  1. screening and care;
  2. coach can see the support status;
  3. coach can see shared performance goals.
- **Adults** accept each purpose in the app. **No purpose is pre-selected.**
- **Under-18s:**
  - Admin records guardian consent for each purpose: date, who, reference;
  - the athlete gives their own **assent** in the app;
  - both are needed.
- **At 18** nothing switches on by itself, and the athlete is asked for fresh consent.
- **Withdrawal** stops new screening and care and removes the coach's view at once. What happens to old records is parked **[LEGAL L-P6]**.
- **What still works without consent:**
  - the crisis screen (§3.5), which is always available;
  - a referral can be received, but it opens no record until consent exists.

### 3.3 Referral with a closed loop [PM]
- **Who can refer:** Coach, Team Manager, Medic, Physio, Nutritionist, S&C Coach, or the **athlete themselves**.
- **What a referral holds:**
  - the athlete;
  - urgency, "Routine" or "Soon";
  - an optional note of 200 characters or fewer that only the Psychologist reads.
- **No reason field.**
- **A referral gives the referrer no access.**
- Next to the Refer button, staff see **SMHRT-1 red-flag guidance**:
  - what to look for;
  - "if someone talks about harming themselves, stay with them and call the Safeguarding Lead or Tele-MANAS now".
- **Self-referral** is private. The coach is not told.
- **Statuses:** Received, Seen, Support in place, Closed.
  - The **referrer sees "Received" and "Seen" only.**
  - "Support in place" is visible only to a coach who has consent purpose 2 (§3.7).
- One open referral per athlete; a second one is added to it.

### 3.4 Screening rounds [PM P-2, P-8, P-9]
- **Round types:**
  - **Induction:** the SAI mandate. A new athlete appears in the Psychologist's queue at onboarding.
  - **Periodic:** start of season, mid-season and end of season. Admin sets the dates for each roster.
  - **Event prompts:** a new injury case, an athlete exit or retirement, or the end of a major competition prompts the Psychologist. **The prompt carries no detail**, only "consider a check-in". **[OPEN Y-5]**
- **Questionnaire sets by age:**

| Age | Set | Notes |
|---|---|---|
| 16 and over | SMHAT-1 Step 1 APSQ, then Step 2: GAD-7, PHQ-9, ASSQ, AUDIT-C, CAGE-AID, BEDA-Q | IOC wording kept exactly, with IOC attribution; not sold as a separate item |
| Under 16 | Youth set: PHQ-A in place of PHQ-9, plus GAD-7, ASSQ and BEDA-Q. AUDIT-C and CAGE-AID only if the Psychologist adds them | **Contents need clinical SME approval before real use [SME L-P5]** |

- **Step 2 for everyone by default.** The Psychologist can choose "Step 2 only after a positive APSQ" for each round.
- **Language:** English, plus the **existing Hindi** versions of PHQ-9 and GAD-7 [PM P-9].
  - No in-house translation.
  - APSQ and the other forms are English only.
  - Each result stores language and instrument version.
  - A screen warns that results in different languages may not compare.
- **How it is filled in:**
  - the athlete fills it on their phone, with a draft save;
  - or the Psychologist fills it as an interview;
  - the mode is stored with the result.
- **Who acts on the result [PM P-1]:**
  - **Performance** Psychologists may run Steps 1-2 only with a **named supervising clinician** on the case. That is a Clinical user, or an external clinician recorded by name and registration number.
  - **Step 3b**, clinical assessment, is opened and closed only by a Clinical user. Otherwise it is recorded as "Referred for clinical assessment" to the external clinician: who, when.
- **Results show:**
  - a band plus the raw score, and per subscale, for example "Moderate (12)";
  - routing per SMHAT-1: Step 3a brief support and re-check, or Step 3b clinical assessment;
  - **never one overall score, never pass or fail, never a diagnosis.**
- **Declined:** an athlete can decline a round. It is recorded as "Declined", without pressure.

### 3.5 Risk path [PM P-3, adjusts PM-54]
The trigger is PHQ-9 or PHQ-A item 9 scored 1 or more, a PHQ-A suicide question answered yes, or a Psychologist marking a risk in a session.
1. **Crisis screen for the athlete, at once.** It shows Tele-MANAS 14416 / 1800-891-4416 and the centre's emergency contact, in calm wording. It works with or without consent.
2. **Risk flag** to the assigned Psychologist. It cannot be dismissed without a **risk record**:
   - action taken, from a list: spoke with the athlete, safety plan made, contacted the Safeguarding Lead, contacted emergency services, referred to a psychiatrist, other;
   - who was contacted: role and name;
   - **what minimum information was shared, with a "necessary only" check under MHCA s.23**;
   - date and time.
   - **No clinical text leaves the record [PM-54].**
3. **Fallback.** If the Psychologist has not opened the flag within **4 hours [DEFAULT, Y-1]**, it goes to the Safeguarding Lead(s).
   - They see only: athlete name, "risk flag raised", time, assigned Psychologist.
   - **They never see the item answers.**
   - This is the **only timer in the psychology flow**, an exception to the no-timers pattern (nutrition D18).
4. **Telling a guardian about a minor's risk** happens offline, led by the Psychologist. The risk record has a field "Guardian informed: yes, no (reason), not applicable" **[LEGAL L-P3]**.

### 3.6 Case notes and athlete access [PM P-5]
- **Sealed record**, a new data class `psychology`, stricter than `medical`. It holds:
  - screening responses and results;
  - case notes;
  - session notes;
  - risk records.
- **Visible only to the assigned Psychologist(s)** and to the supervising clinician on that case.
- **Case notes:**
  - free text, with an optional structure: presenting concern, plan, review date;
  - versioned: corrections add a new version, nothing is overwritten;
  - linked to private Psychology sessions.
- **Results the athlete sees [PM P-5]:**
  - the Psychologist **releases** a result one at a time, as a band in plain words with an optional note;
  - item answers and risk records are **never** released;
  - this settles D37.
- **Access you can see [IDEA, from EXT-43]:** the Psychologist and the athlete can both see **who opened the sealed record and when**. Opening by the supervising clinician or the Safeguarding Lead also shows.

### 3.7 What other people see
- **Support status:** None, Referred, Seen, Support in place, Closed.
  - A coach sees it **only with consent purpose 2** (adult consent, or guardian consent plus assent) [PM P-4].
  - Without consent, the coach sees nothing.
  - **Psychology never changes availability.** That stays with the Medic, and a Psychologist who has a concern tells the Medic offline.
- **Shared performance goals [PM P-6]:**
  - the Psychologist publishes goals one at a time, for example "pre-race routine";
  - only with consent purpose 3;
  - goals hold no clinical content.
- **Counts for Admin [PM P-10]:** per centre and roster:
  - induction screening done %;
  - rounds due and completed;
  - referrals open;
  - sessions held;
  - Declined counts.
  - **Groups under 5 are hidden.**
  - Exportable as a report for the Regional Director, who has no role in Standalone **[OPEN Y-4]**.
  - No names, scores or bands.

### 3.8 Safeguarding disclosure [PM P-7]
- A **shared feature for all roles, to be written as its own flow.** Psychology depends on it.
- What the Psychologist's entry point records:
  - who reported;
  - which police station or SJPU, and when;
  - complaint reference;
  - Regional Director informed.
- **There is no "investigate first" step** (POCSO; Supreme Court 2026).
- Visible to the person who reported it and the Safeguarding Lead(s).
- Kept separate from case notes.

## 4. Access (psychology data only)

| Role | Sees | Can do |
|---|---|---|
| Psychologist, Clinical (assigned) | Sealed record, Hooper trends and session attendance for their assigned athletes, referrals to them, their own access log | Everything in §3, including Step 3b; supervise Performance colleagues |
| Psychologist, Performance (assigned) | Same | Same, **except** Step 3b; Steps 1-2 only with a supervising clinician named |
| Supervising clinician | Sealed record of the cases they supervise | Step 3b, notes on those cases |
| Safeguarding Lead (designation) | Risk flags after the fallback time (name, time, Psychologist), risk records (actions, who was contacted), safeguarding disclosures | Act and record offline action. **No clinical content** |
| Coach | Support status with consent purpose 2; goals with consent purpose 3; "Unavailable" for private sessions | Refer; see Received/Seen on their own referrals |
| Medic, Physio, Nutritionist, S&C, Team Manager, others | "Unavailable" for private sessions | Refer; see Received/Seen on their own referrals |
| Admin | Assignments, credentials, consent records, the emergency plan, **counts only** | Assign, record credentials and guardian consent, set round dates, name Safeguarding Leads. **Never sees content, bands or who is in support** |
| Athlete | Released results, shared goals, their own support status, their own access log, the crisis screen | Fill screens, decline, self-refer, consent and assent, withdraw |

Every action is checked on the server, not just hidden on screen. Psychology data never appears in Sports Science Library, readiness, rankings, exports or search (SSL-SEP).

## 5. Safety rules that stay
- No overall mental score.
- No pass or fail.
- No diagnosis wording.
- No automatic advice.
- No rank or comparison between athletes.
- Notifications carry no content ("You have a new item", "A check-in is ready").
- Psychology data is never used for selection, readiness, benchmarks or retention decisions.
- The crisis screen is always reachable from the athlete's psychology area.

## 6. New records
- PsychAssignment
- Credential (type, registration number, expiry)
- SafeguardingLeadDesignation
- EmergencyPlan
- PsychConsent (purpose, giver, assent)
- Referral
- SupportStatus
- ScreeningRound
- InstrumentVersion (language, licence note, attribution)
- ScreeningResponse
- ScreeningResult (band, subscale, routing)
- ClinicalAssessmentRecord (Step 3b or external referral)
- CaseNote (versioned)
- ResultRelease
- SharedGoal
- RiskFlag
- RiskRecord
- SealedRecordAccessEvent
- SafeguardingDisclosure (shared feature)

Reused, not recreated: Psychology session, programme, test engine, Hooper entry, attendance, athlete age.

## 7. Screens [v0.2: entry points, states, next action]

The same list as v0.1, now with how each screen is reached, what it shows when empty or blocked, and its one main action.

Rules for every psychology screen:
- **One main action per screen.**
- **Text labels on every status.** Colour is never the only cue (WCAG 1.4.1).
- **No red/amber/green on bands.** Bands use neutral styling and plain words, because a traffic light reads as pass or fail (§5).
- **Every empty state** says why it is empty and what happens next.
- **Every save** shows a short confirmation that says who can see it.
- **Confirmation dialogs only** for actions with real consequences: release, withdraw, close case, retract release. They name the effect ("Stop psychology screening and care") instead of asking "Are you sure?".
- **The crisis card keeps the same place and wording on every athlete psychology screen** (WCAG 3.2.6, consistent help).
- **Psychology uses the existing AMS design system.** Calm tone comes from wording and spacing, not a separate visual style. Low-contrast soft styles such as neumorphism are rejected because they fail 4.5:1 contrast.

### 7.1 Psychologist queue (home)
- **Reached from:** Psychologist nav, first item; every psychology notification links here.
- **Sections, always in this order.** Each section header shows a count with a text label.
  1. **Risk flags:** pinned, cannot be collapsed or hidden. Action "Open". After opening: "Write risk record".
  2. **New referrals:** urgency shown as text, "Soon" before "Routine". Action "Mark seen".
  3. **To review:** submitted questionnaires. Action "Review".
  4. **Inductions and rounds due:** split into "Ready to screen" and "Waiting for consent". Actions "Send" and "Invite to consent".
  5. **Re-checks due.** Action "Send re-check".
  6. **Consider a check-in:** event prompts with no detail. Actions "Send check-in" and "Not now".
- **Empty queue:** "Nothing needs you right now. New referrals, check-ins and flags will show here."
- **Centre not ready:** a readiness card sits above the sections, naming what is missing. Sections 3 to 6 are disabled, with the reason given. Risk flags and referrals still work.
- **Performance Psychologist without a supervising clinician:** "Send" and "Fill as interview" are disabled with the reason "Name a supervising clinician to start screening" and a link to do it.

### 7.2 Sealed record (one athlete)
- **Reached from:** a queue item or the Athletes list. Every open writes an access event (§3.6).
- **Header:**
  - name, age group (Under 16 / 16-17 / 18+);
  - consent per purpose as three text chips;
  - support status;
  - credential note if Step 3b needs a clinician.
- **Tabs:** Results, Notes, Sessions, Shared with athlete (releases and goals), Access log.
- **Results tab:** one card per submission showing:
  - instrument and version;
  - language marker;
  - mode (self or interview);
  - band plus raw score per subscale;
  - routing hint;
  - action "Choose route".
  - **No trend line across languages.**
- **Release:** "Share with athlete" opens a preview of exactly what the athlete will see. Confirm "Share", then the toast "Shared. Only [athlete] can see it." A shared item can be retracted (Y-11).
- **Notes:** new version on edit; "Edited" label with version history; no delete.

### 7.3 Fill a questionnaire (athlete, or Psychologist in interview mode)
- **Progress:** "Question 4 of 9" plus the set name; one question per screen on a phone.
- **Saving:** a draft saves after each answer. Coming back resumes at the first unanswered question.
- **Risk item answered at or above the threshold:**
  - **Self mode:** a supportive in-flow panel appears straight away, not a blocking modal. It shows Tele-MANAS and the centre contact as tap-to-call buttons, with "Continue the questions" below. The risk flag is raised when that answer is saved (Y-9).
  - **Interview mode:** no crisis panel, because the Psychologist is present. After submit, the risk record opens at once.
- **Submit:**
  - "Submitted. Thank you." then "Your psychologist will look at this. You may not see a result; they will talk to you if needed."
  - **No score is shown to the athlete on submit.**
- **"Not now"** sits beside "Start", records "Declined", and asks for no reason.

### 7.4 Athlete psychology area and consent
- **Layout, top to bottom:**
  1. "Need help now?" crisis card (fixed);
  2. To do (consent, check-ins);
  3. From your psychologist (released results, goals);
  4. Ask to talk to a psychologist;
  5. Privacy: what stays private, my choices, who opened my record.
- **Empty "From your psychologist":** "Nothing shared yet. Your psychologist decides what to share with you."
- **Consent, 3 steps with a "Step n of 3" indicator:**
  1. **What stays private:** the limits-of-confidentiality notice in plain words (§3.2). Always re-readable from Privacy.
  2. **Your choices:** three switches, all off, one per purpose. Each has one sentence and an example, such as "Your coach would see: Support in place. Never what you talk about."
  3. **Review:** a summary of on and off; "Confirm my choices".
- **Under-18s:** each purpose also shows the guardian part: "Guardian: recorded on [date]" or "Guardian: not yet recorded. Admin will arrange this." A purpose is active only when both parts exist. Either can come first (Y-10).
- **Withdraw:** turning off purpose 1 shows a confirmation naming the effect: "Stop psychology screening and care? Your coach will stop seeing your support status now. You can turn this back on later." Buttons: "Stop" and "Keep".
- **Who opened my record:** list of role, name and date-time. Plain explanation at the top; no clinical content.

### 7.5 Refer to psychology (all staff)
- **Reached from:** "Refer to psychology" on the athlete profile. Self-referral uses the same sheet from the athlete area.
- **Sheet:**
  - red-flag guidance at the top, compact, with "If someone talks about harming themselves, stay with them and call the Safeguarding Lead or Tele-MANAS now" always visible;
  - urgency: two options, "Routine" and "Soon", **neither pre-selected**;
  - optional note with a counter "0/200" and the label "Only the psychologist reads this";
  - privacy line: "You won't see why, or what happens in sessions."
- **After send:** "Referral sent. You'll see when it has been seen." The profile chip shows "Referral received".
- **Open referral exists:** the button reads "Add to open referral". The sheet says one is already open.

### 7.6 Admin psychology set-up
- **Readiness checklist per centre:**
  - Psychologist assigned;
  - credential recorded;
  - Safeguarding Leads (n of 2);
  - emergency plan;
  - supervising clinician (if needed);
  - round dates.
  - Each line shows "Done" or "Missing" in text, plus "Fix".
- **When complete:** "Ready. Screening can start." The Psychologist's readiness card disappears.
- **Guardian consent:** a worklist of under-18 athletes missing a guardian record, per purpose. The record form has date, who and reference.
- **Credentials:** the expiry date shows "Expires in n days" from 30 days ahead. On expiry, the user is treated as Performance and is told (§3.1).
- **Admin never sees content, bands or who is in support.** Consent records show purpose and state only.

### 7.7 Notification wording (neutral, no content)
| Event | To | Text |
|---|---|---|
| Check-in sent or re-check due | Athlete | "A check-in is ready" |
| Consent invite | Athlete | "Please review your psychology choices" |
| Result released or goal shared | Athlete | "Your psychologist shared something with you" |
| New referral, submission or event prompt | Psychologist | "You have a new item" |
| Risk flag raised | Psychologist | "Urgent: an item needs your attention" |
| Risk flag escalated | Safeguarding Lead(s) | "A risk flag needs attention" |
| Lead recorded an action | Psychologist | "A Safeguarding Lead recorded an action" |
| Referral seen | Referrer | "Your referral has been seen" |
| Centre not ready (Remind Admin) | Admin | "Psychology set-up needs attention" |
| Guardian consent missing | Admin | "Guardian consent needed for an athlete" |

Lock-screen and email previews show only these texts. **No athlete name in any notification**, except to the Safeguarding Lead inside the app after sign-in.

### 7.8 Safeguarding Lead: risk flags
- **List:** open flags first. Each row shows:
  - athlete name;
  - "Risk flag raised" and the time;
  - time since raised;
  - assigned Psychologist;
  - state: Escalated, Lead acting or Recorded.
  - **Never item answers.**
- **"Record action taken":**
  - action from the §3.5 list;
  - who was contacted (role and name);
  - time.
  - No free text about the athlete's condition.
- **Empty:** "No risk flags need you. You will be notified if one is escalated."

### 7.9 Other screens (unchanged from v0.1)
- Screening round set-up.
- Risk record (§3.5).
- Safeguarding disclosure (§3.8, shared flow to come).
- Supervision list (Clinical only): their supervised cases, with Step 3b items first.
- Coach view: support status and goals chips on the athlete profile, only with consent purposes 2 and 3; otherwise nothing, and **no "hidden" placeholder that hints something exists**.

## 8. Edge cases that matter

| Situation | Handling |
|---|---|
| Risk item at night, Psychologist offline | Athlete sees the crisis screen at once; after 4 h the flag goes to the Safeguarding Lead |
| Psychologist is also the only Safeguarding Lead | The fallback goes to the second Lead; set-up asks for two [DEFAULT] |
| No Clinical user at the centre | A Performance Psychologist names an external supervising clinician; Step 3b recorded as an external referral |
| Clinical credential expires | Treated as Performance; open Step 3b cases show "needs a clinician" |
| Athlete turns 16 between rounds | The next round uses the 16+ set; past results stay with their version |
| Athlete turns 18 | Nothing switches on by itself; fresh consent for each purpose |
| Psychologist leaves or is unassigned | Admin assigns a new one without seeing content; the new Psychologist gets the record; the handover is logged |
| Athlete moves roster or coach | The old coach loses the support status and goals at once |
| Consent withdrawn | New screening and care stop, and the coach's view goes at once; old records parked (L-P6) |
| Athlete declines a round | "Declined"; no repeat prompt until the next round |
| Coach refers, athlete does not consent | The referral stays "Received"; the Psychologist may speak with the athlete; nothing else opens |
| Hindi and English results for the same athlete | Shown with a "different language" marker; no trend line across languages |
| Licence for an instrument withdrawn | Version retired; past results kept and readable |
| Small roster (under 5) | Counts hidden |

## 9. Changes needed in other documents
1. **FRS Flow 1:**
   - FR-ACC-04 / D37 settled by §3.6;
   - Refer button on the athlete profile;
   - no other change to private sessions.
2. **`onboarding_and_rbac.md`:**
   - Psychologist credential field;
   - Safeguarding Lead designation;
   - guardian consent per purpose for psychology;
   - the Psychologist role becomes assignable with this flow.
3. **`wellness_and_rpe.md` §7.1:** the assigned Psychologist reads Hooper trends, read only.
4. **Sports Science Library:**
   - Area = Psychology instruments live in the psychology home;
   - add the PHQ/GAD/IOC instrument versions there, not in the library.
5. **Medical / injury flow:** only an event prompt when a new injury case opens. **Whether this counts as an injury-flow change under PM-53 is [OPEN Y-5].**
6. **New flow needed:** Safeguarding disclosure, shared across all roles (P-7).
7. **Prototype prompt 10** (`prototype/prototype_update_prompt_10_psychology.md`) was written from v0.1. It needs §0.3, §7 and Y-9 to Y-14 added before it is pasted [v0.2].

## 10. Later or parked (not v1), with reasons

| Item | Reason |
|---|---|
| ABQ, SAS-2, SMTQ, CSAI-2R (mental performance) | Written permission not yet obtained (V11); add when cleared [PM P-8] |
| SWEMWBS wellbeing scale | Paid Warwick commercial licence |
| Hindi APSQ and the other SMHAT-1 parts | Needs IOC working-group approval; no validated version |
| Psychologist asks the Nutritionist to hide calorie numbers | Nutrition v0.2 has no psychologist panel; revisit with nutrition |
| Messaging and telehealth | Needs a safeguarding policy for messages with minors |
| Anonymous suggestion channel (SAI) | Not a psychology-record feature; separate centre feature |
| Validation with Indian athletes | None exists for any instrument; a research partner is needed |

## 11. Open points

| # | Question | State |
|---|---|---|
| Y-1 | Risk fallback time | **4 h [DEFAULT]**, confirm; same-day is the benchmark (EXT-42) |
| Y-2 | Number of Safeguarding Leads required | **2 [DEFAULT]**, confirm |
| Y-3 | Emergency plan fields | As in §3.1, confirm |
| Y-4 | Regional Director: report export, or a role later | Export in v1 [DEFAULT] |
| Y-5 | Event prompt from a new injury case: allowed under PM-53 (no injury-flow change)? | Open |
| Y-6 | Default "Step 2 for everyone" vs "Step 2 after a positive APSQ" | Everyone [DEFAULT] |
| Y-7 | Re-check timing after Step 3a | Psychologist sets it; no default |
| Y-8 | Can a Performance Psychologist run Step 1-2 with no supervising clinician named? | No in v1 (P-1); confirm with SME (L-P2) |
| Y-9 | Raise the risk flag when the risk answer is **saved** (draft) or only on **submit**? | **On save [DEFAULT]**, so that an unfinished form still raises it |
| Y-10 | Under-18: must guardian consent come before the athlete's assent? | **Either order; active when both exist [DEFAULT]** |
| Y-11 | Can a released result be retracted? | **Yes, logged, and the athlete sees "No longer shared" [DEFAULT]** |
| Y-12 | Can a Safeguarding Lead close an escalated flag if the Psychologist does not respond? | **No.** The Lead records offline actions; the clinical side waits for the Psychologist or the supervising clinician [DEFAULT]; SME to confirm |
| Y-13 | What happens to "Sent" check-ins when a round closes? | **"Not completed"**, counted apart from Declined, with no reminder [DEFAULT] |
| Y-14 | Re-check with no date set after Step 3a (links to Y-7) | Psychologist must pick a date or "No re-check" to finish routing [DEFAULT] |

## 12. Parked: legal and clinical flags (clear before real use)
None of these block the prototype.

| # | Flag | Why it matters |
|---|---|---|
| L-P1 | **DPDP and minors:** verifiable guardian consent; whether a healthcare or education exemption applies; whether Hooper trends and repeat screening count as "behavioural monitoring" of children | Child-data provisions reportedly apply from around May 2027; SAI/HPC status unclear |
| L-P2 | **Who may give and interpret** APSQ, PHQ-9 and GAD-7 in India (non-RCI sport psychologists, counsellors) | Decides whether the P-1 gate is enough |
| L-P3 | **16-17-year-olds' confidentiality vs guardian;** when a guardian must be told about risk | Where MHCA, DPDP and POCSO meet |
| L-P4 | **POCSO reporting steps** and who owns them at a centre; when to escalate to the Regional Director | Feeds the shared Safeguarding flow |
| L-P5 | **Youth screening set (under 16)** needs clinical approval | SMHAT-1 is not validated under 16 |
| L-P6 | **Retention and withdrawal:** how long to keep records, and what happens on withdrawal | APA's figure is US guidance only |
| L-P7 | **SAI Framework PDF** not read; NSGA 2025 Safe Sport rules not read | May add or change requirements (V8) |
| L-P8 | **Licences:** IOC terms inside a paid product; permissions for the performance instruments | Blocks P-8 phase (b) |
| L-P9 | **Credential verification:** Admin types the RCI number; the system cannot check it | Liability if wrong |

## 13. Journey gaps found in v0.1 and the v0.2 fix

| # | Gap in v0.1 | Effect on the journey | Fix in v0.2 |
|---|---|---|---|
| G-1 | Screening blocked until set-up is done, but only the Psychologist is told, and only Admin can fix it | Psychologist stuck with no way forward | Admin readiness checklist (§7.6) plus "Remind Admin" (§0.2) |
| G-2 | Nothing asks the athlete to consent; an induction athlete just waits | Induction silently stalls | Queue splits "Ready to screen" and "Waiting for consent"; "Invite to consent" (§7.1) |
| G-3 | Referral statuses (Received/Seen/...) and support statuses (None/Referred/...) were two vocabularies | Same case labelled differently on different screens | One support-case model with a per-viewer label table (§0.3 D) |
| G-4 | Risk timer runs until "opened", but opening without recording had no defined state | Flag could be opened and left | Opened stops the timer; the flag stays pinned until the record is saved (§0.3 E, §7.1) |
| G-5 | When the risk flag fires inside a half-filled questionnaire was undefined | Risk could be missed if the athlete never submits | Flag on save (Y-9); in-flow help panel, not a blocking modal (§7.3) |
| G-6 | Interview mode had no risk handling | Crisis screen shown to the wrong person | Interview mode opens the risk record straight after submit (§7.3) |
| G-7 | What the athlete sees after submitting was unspecified | Anxiety while waiting; may expect a score | Fixed submit message, no score shown (§7.3) |
| G-8 | Guardian and assent order for under-18s undefined | Unclear which part is missing | Per-purpose "Guardian: recorded / not yet" line; either order (Y-10) |
| G-9 | Release had no preview or retraction | Psychologist can't check what the athlete sees | Preview before share; retraction (Y-11) |
| G-10 | Lead's role after escalation ended at "act offline" | Escalated flag had no end state | "Record action taken" and the Lead acting state; Psychologist completes the record (Y-12) |
| G-11 | Unfinished check-ins at round close not handled | Counts mix "declined" and "never finished" | "Not completed" state (Y-13) |
| G-12 | Step 3a with no re-check date could leave a case with no next step | Athlete falls out of the journey | Routing needs a date or "No re-check" (Y-14) |
| G-13 | Notification wording given only as two examples | Risk of content leaking into lock-screen previews | Full wording table (§7.7) |
| G-14 | A coach without consent could notice a missing or blank chip | Absence itself hints at support | Nothing rendered, no "hidden" placeholder (§7.9) |

## Sources
- EXT-59: ui-ux-pro-max skill UX guideline database (progress indicators, empty states, confirmation vs undo, colour-not-alone, consistent help, submit feedback; Mental Health App product row). Used in §7 rules and §13. The neumorphism suggestion was rejected for contrast.
- INT-15: `psychology_research_and_ideation.md` v0.1 (research basis; P-1..P-10).
- INT-03 (FRS Flow 1: FR-SES-01, FR-PVT, FR-ACC-02/04, D13, D15, D37), INT-05 (roles), INT-07 (`wellness_and_rpe.md`), INT-13 (Shrey nutrition: no-reason referral, "support in place"), INT-14 (nutrition FRD: counts-only Admin, guardian consent pattern, D18 no timers).
- PM-05 (Guardian removed), PM-07, PM-11 (separate homes), PM-45 (age), PM-53, **PM-54** (scope, minimal risk record), **PM-55** (P-1..P-10 accepted).
- External: EXT-33 and EXT-44 (IOC consensus and toolkit: emergency plan), EXT-34 and EXT-35 (SMHAT-1 steps, ages, licence, bands), EXT-36 to EXT-38 (SAI Framework coverage, NSNIS), EXT-39 to EXT-43 (product patterns, PMA study), EXT-45 and EXT-46 (MHCA), EXT-47 and EXT-48 (DPDP), EXT-49 (POCSO), EXT-50 (NSGA), EXT-51 (APA retention), EXT-53 (PHQ/GAD), EXT-54 (SWEMWBS), EXT-55 (performance instruments), EXT-56 (Tele-MANAS), EXT-57 (SAI staffing).
- Unverified claims: V7 to V11.
