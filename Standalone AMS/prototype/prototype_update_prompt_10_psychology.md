# Prototype update 10: Psychology flow (2026-12-03), for Claude Code in VS Code

Apply after updates 01-09 (Nutrition is already built). Source of truth: `Standalone AMS/psychology_flow.md` **v0.2** (section numbers in brackets; v0.2 added §0 journeys and state models, §7 screen states and notification wording, and Y-9 to Y-14) and PM-55. **Prompt revised 2026-12-03 for flow v0.2:** if you already built from the earlier version of this prompt, apply only the parts marked **[v0.2]**. Defaults that are not confirmed are marked "Default". Paste everything below the divider into Claude Code, opened at the `ams-prototype-new` folder.

---

You are extending the existing AMS prototype (React + TypeScript + Vite + Tailwind, Zustand store in `src/store/useAmsStore.ts`, types in `src/types/ams.ts`, seeds in `src/data/`, access helpers in `src/lib/privacy.ts`). Build the **Psychology flow**: screening, referrals, consent, private case notes, risk path and limited sharing. It is front end only with made-up data. Permission masking happens in the UI and store, but **write it as if it were the server rule**: one rule function per permission, and every screen and action goes through it.

## 0. Before writing code (required)
1. Read and follow these existing patterns. **Copy their structure; do not invent a parallel one:**
   - `src/components/nutrition/*`: queue page, athlete tab, Admin page, request modal, consent and starter-form wizard, primitives;
   - `src/lib/nutritionRules.ts` and `src/data/nutritionSeed.ts`;
   - `nutritionAccessLog` in the store;
   - `src/lib/privacy.ts`: private Psychology sessions, `Psychologist` programmes, "Unavailable";
   - `src/components/shell/AppShell.tsx`: role nav and role switcher;
   - `src/components/shared/AthleteProfilePage.tsx`: tabs;
   - `src/lib/monitoring.ts`: Hooper;
   - notification creation in the store: it never leaks private session details;
   - shared UI in `src/components/ui/*`.
2. Write a short plan:
   - files to add or change;
   - new types;
   - store slices;
   - rule functions;
   - a seed list.
   Then build in the stage order in §9. After each stage run `npm run lint` and `npm run build` and fix the errors.
3. If anything here is missing, unclear or conflicts with existing code, **do not guess**. Add it to a "Questions" list at the end of your reply, and show "Not specified" in the UI at that spot.

## 1. Rules for this change (follow strictly)
1. Build only what is written here. No extra features, roles, statuses, scores, calculations or messages.
2. **Do not change existing behaviour.** Training, attendance, Sports Science Library, Nutrition, Medic, injury and return-to-play flows stay as they are. The only additions to existing screens are listed in §8.
3. Private Psychology sessions and programmes keep their current rules in `privacy.ts`. Reuse them; do not duplicate them.
4. **No new role.** `Psychologist` already exists. "Credential" and "Safeguarding Lead" are attributes on users, not roles.
5. Text in quotes is used exactly as written.
6. **Never show:**
   - an overall mental score, pass or fail, diagnosis wording, or red/amber/green colours for psychology results;
   - a ranking or comparison between athletes;
   - psychology data in Sports Science Library, readiness board, rankings, search, command palette, exports, dashboards (except §6.9 counts) or notifications.
7. **[v0.2]** Notifications carry no content and **no athlete name**. Use only these, exactly:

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
   | "Remind Admin" pressed | Admin | "Psychology set-up needs attention" |
   | Guardian consent missing | Admin | "Guardian consent needed for an athlete" |
8. All sample data is labelled "Demo data". Questionnaire item wording: use the real public wording for PHQ-9, PHQ-A, GAD-7, AUDIT-C, CAGE-AID, ASSQ and BEDA-Q **only if you are certain of it**. Otherwise use "Item 1 (demo wording)" placeholders with the right item count and answer scale. Never invent clinical cut-offs beyond those in §6.4.
9. Accessibility and layout:
   - athlete screens work at 375px with no sideways scroll and 48px tap targets;
   - status is always an icon plus a word;
   - one primary button per screen;
   - empty states say why and offer one action;
   - forms autosave drafts ("Saved 07:42") and show inline errors.
10. **[v0.2]** Journey rules [flow §0, §7]:
    - every save shows a short toast naming who can see it, for example "Shared. Only {athlete} can see it.";
    - confirmation dialogs are used **only** for: share a result, retract a share, withdraw consent, close case. Each names the effect in the title and on the buttons. Never "Are you sure?";
    - the athlete's "Need help now?" crisis card has the **same position and wording on every athlete psychology screen**;
    - use the existing design system. No new visual style for psychology.

## 2. Users and what they can do [§4]
| User | Condition | Can see | Can do |
|---|---|---|---|
| **Psychologist – Clinical** | `credential.type = 'Clinical'`, not expired, **assigned** to the athlete | Sealed record of assigned athletes: screening results, item answers, case notes, risk records, releases, goals, access log; Hooper trend and attendance (read only) | All of §6, including open/close **Step 3b**; can be named supervising clinician |
| **Psychologist – Performance** | `credential.type = 'Performance'` (or Clinical expired) and assigned | Same | Same, **except** Step 3b. Can start Steps 1-2 **only when a supervising clinician is named** on the case |
| **Supervising clinician** | Clinical user named on a case, or an external clinician (name + registration number, no login) | Sealed record of supervised cases only | Step 3b, notes on those cases |
| **Safeguarding Lead** | Admin-set flag on any existing user (e.g. Admin, Medic, Psychologist) | Risk flags **after fallback** (athlete name, "Risk flag raised", time, assigned Psychologist); risk records (actions, who contacted, time); safeguarding disclosures | Record "Action taken offline". **Never** item answers, results, bands or notes |
| **Coach** | Coach of the athlete's roster | Support status only if consent purpose 2; shared goals only if consent purpose 3; "Unavailable" for private sessions | Refer; on own referrals sees only "Referral received" / "Referral seen" [v0.2] |
| **Medic, Physio, Nutritionist, S&C, Team Manager, Performance Analyst, Biomechanist** | — | "Unavailable" for private sessions; nothing else | Refer; on own referrals sees only "Referral received" / "Referral seen" [v0.2] |
| **Admin** | — | Assignments, credentials, Safeguarding Leads, emergency plan, consent records (status, guardian reference), **counts only** (§6.9) | Assign, record credentials, record guardian consent, set round dates, name Safeguarding Leads, fill emergency plan. **Never** content, bands, item answers, notes, risk records or who is in support |
| **Athlete** | Self | Released results, shared goals, own support status, own access log, crisis help (always) | Consent/assent, withdraw, fill screens, decline a round, self-refer |
| **Unassigned Psychologist** | Not assigned to that athlete | Nothing for that athlete | Nothing |

**Access needs both** an active assignment **and** consent purpose 1. Without both, the assigned Psychologist sees the athlete as "Consent pending" with no data. One exception: a referral is visible to them as "Received".

## 3. Data model (add to `src/types/ams.ts`; new store slice `psychology`)
Use the same naming style as Nutrition. Minimum fields:
- `PsychCredential`: userId, type `'Clinical' | 'Performance'`, registrationNo?, expiresOn?, recordedBy, recordedAt.
- `SafeguardingLead`: userId, centreId, setBy, setAt.
- `EmergencyPlan`: centreId, leadUserIds[], regionalDirectorContact, emergencyService, psychiatricService, policeStation, sjpuContact, helpline (fixed "Tele-MANAS 14416 / 1800-891-4416"), updatedBy, updatedAt.
- `PsychAssignment`: id, psychologistId, target (`{rosterId}` or `{athleteId}`), startOn, endOn (required), status `'Active' | 'Ends soon' | 'Ended'`.
- `PsychConsent`: athleteId, purpose `'Care' | 'CoachStatus' | 'CoachGoals'`, state `'Given' | 'Pending' | 'Withdrawn'`, giver `'Athlete' | 'Guardian'`, guardianName?, guardianReference?, guardianDate?, athleteAssent (bool, under-18 only), recordedBy, at.
- `Referral`: id, athleteId, referrerId, referrerRole, isSelf, urgency `'Routine' | 'Soon'`, note? (≤200), createdAt. **No reason field. No status of its own [v0.2]:** its status is the athlete's SupportCase state.
- **[v0.2]** `SupportCase` (replaces `SupportStatus`): athleteId, state `'None' | 'Referred' | 'Seen' | 'Support in place' | 'Closed'`, referralIds[], recheckOn? or noRecheck (bool). **This is the only support vocabulary.** Labels per viewer come from `supportLabelFor` (§4).
- `CaseSupervision`: athleteId, supervisor `{userId}` or `{externalName, registrationNo}`.
- `InstrumentVersion`: id, code (`APSQ | GAD7 | PHQ9 | PHQA | ASSQ | AUDITC | CAGEAID | BEDAQ`), language `'English' | 'Hindi'`, version, items[], scale, bands[], attribution, retired (bool).
- `ScreeningRound`: id, type `'Induction' | 'Periodic' | 'Event'`, label, rosterId or athleteId, dueFrom, **closesOn [v0.2]**, step2Mode `'All' | 'AfterPositiveAPSQ'`, createdBy.
- `ScreeningResponse`: id, roundId, athleteId, instrumentVersionId, answers[], mode `'Self' | 'Interview'`, language, state `'Not started' | 'Draft' | 'Submitted' | 'Declined' | 'Not completed'` (**[v0.2]** "Not completed" is set when the round closes with the response not submitted; it is counted apart from Declined, with no reminder), submittedAt.
- `ScreeningResult`: responseId, rawScore, band, subscales?, routing `'None' | 'Step 3a' | 'Step 3b'`, riskItemPositive (bool).
- `ClinicalAssessmentRecord`: athleteId, kind `'Internal' | 'External referral'`, openedBy, closedBy?, externalClinician?, dates.
- `CaseNote`: id, athleteId, authorId, versions[{text, presentingConcern?, plan?, reviewOn?, at}], linkedSessionId?.
- `ResultRelease`: resultId, releasedBy, plainWords, note?, at, **retractedAt?, retractedBy? [v0.2]**.
- `SharedGoal`: id, athleteId, text, publishedBy, at, withdrawnAt?.
- `RiskFlag`: id, athleteId, source `'Item' | 'Session'`, raisedAt, openedByPsychAt?, escalatedToLeadAt?, leadActions[{leadId, action, contacted{role, name}, at}] **[v0.2]**, closedByRiskRecordId?. **[v0.2] Derived state:** Raised, Opened, Escalated, Lead acting, Recorded.
- `RiskRecord`: id, flagId, actions[] (fixed list in §6.5), contacted[{role, name}], minimumInfoShared (text), necessaryOnlyConfirmed (bool), guardianInformed `'Yes' | 'No' | 'Not applicable'`, guardianReason?, at, by. **No clinical text field.**
- `SafeguardingDisclosure`: id, athleteId, reportedBy, policeStationOrSjpu, reportedAt, complaintRef, regionalDirectorInformed (bool), at.
- `PsychAccessLogEntry`: athleteId, viewerId, viewerRole, what (`'Record' | 'Result' | 'Note' | 'RiskRecord'`), at.

Data class `'psychology'`, stricter than `'medical'`. Nothing in this slice is read by any non-psychology selector.

## 4. Rule functions (new `src/lib/psychologyRules.ts`)
Pure functions, each unit-test-shaped. **Every screen and store action calls them; nothing checks the role inline.**
- `canOpenSealedRecord(user, activeRole, athlete)`: true only if one of these holds:
  - assigned Psychologist in the Psychologist role, with Care consent given and the assignment Active;
  - **or** the named internal supervising clinician.
- `canRunStep12(user, case)`: Clinical; **or** Performance with a supervision record present.
- `canOpenStep3b(user)`: credential Clinical and not expired.
- `canSeeSupportStatus(viewer, athlete)`: the athlete themselves; assigned Psychologist; the athlete's Coach **only if** CoachStatus consent is given (for under-18s: guardian consent **and** assent).
- `canSeeSharedGoals(viewer, athlete)`: same, with CoachGoals.
- **[v0.2]** `supportLabelFor(viewer, supportCase)` replaces `referrerVisibleStatus`. Use exactly this table (flow §0.3 D); `null` means nothing is rendered:

  | State | Psychologist | Referrer (staff) | Coach with CoachStatus | Athlete | Admin |
  |---|---|---|---|---|---|
  | None | null | null | null | null | null |
  | Referred | "New referral" | "Referral received" | "Referred" | "Request sent" (self-referral only, else null) | counted as open |
  | Seen | "Seen" | "Referral seen" | "Seen" | "Seen" | counted as open |
  | Support in place | "Support in place" | "Referral seen" | "Support in place" | "Support in place" | null |
  | Closed | "Closed" | "Referral seen" | "Closed" | "Closed" | counted as closed |

  If a viewer is both the referrer and the coach, the coach column applies only when `canSeeSupportStatus` is true. Otherwise the referrer column applies.
- **[v0.2]** `centreReadiness(centre)`: returns a checklist with `done` per item:
  - Psychologist assigned;
  - credential recorded;
  - Safeguarding Leads (n of 2);
  - emergency plan;
  - supervising clinician (only if the centre has no valid Clinical user);
  - round dates (needed only for Periodic rounds).
  `canStartScreeningAtCentre` reads from it.
- **[v0.2]** `riskFlagState(flag)`: derives Raised, Opened, Escalated, Lead acting or Recorded. Only `openedByPsychAt` stops the 4 h timer. **A Safeguarding Lead can never close a flag (Y-12).**
- `screeningSetFor(athlete)`: age ≥16 gives APSQ + GAD7 + PHQ9 + ASSQ + AUDITC + CAGEAID + BEDAQ. Age <16 gives the youth set PHQA + GAD7 + ASSQ + BEDAQ; AUDITC and CAGEAID are optional, added by the Psychologist. Show the banner "Youth set: demo only, needs clinical approval" (L-P5).
- `canStartScreeningAtCentre(centre)`: needs ≥1 Safeguarding Lead **and** an EmergencyPlan. Default: needs 2 Leads; if only 1, show a warning but allow.
- `canSeeRiskFlag(user, flag)`: assigned Psychologist always. Safeguarding Lead only after `escalatedToLeadAt`.
- `adminCounts(centre)`: hides any group under 5.
- `logAccess(...)`: called on every open of a record, result, note or risk record by anyone.

## 5. Data flow (who writes, who reads)
1. **Onboarding** creates the athlete (age from date of birth). If they are covered by an assignment, they appear in the Psychologist queue as "Induction due"; screening opens only after consent.
2. **Admin** sets credentials, Safeguarding Leads, the emergency plan and assignments, and records guardian consent. Admin writes **metadata only**.
3. **Referral** (any staff or the athlete) creates a Referral and sets the SupportCase state to Referred [v0.2]. The assigned Psychologist sees it in the queue. The referrer sees only the `supportLabelFor` label.
4. **Consent** (athlete, or guardian via Admin plus athlete assent) opens the sealed record for the assigned Psychologist.
5. **Screening round:**
   - the Psychologist creates it, then the athlete fills it (phone) or the Psychologist fills it (interview);
   - a ScreeningResult is computed;
   - routing is set;
   - if a risk item is positive, see step 6.
6. **Risk item positive** **[v0.2: on save, not on submit (Y-9)]**:
   - the RiskFlag is created **when the risk answer is saved**, including a draft autosave, so an unfinished form still raises it;
   - in self mode the athlete sees the in-flow help panel at that question (§6.5); in interview mode the risk record opens after submit;
   - a RiskFlag is created for the assigned Psychologist;
   - after **4 h** (Default) without being opened, `escalatedToLeadAt` is set and the Safeguarding Lead(s) see the flag, without item answers;
   - the flag closes only through a RiskRecord.
   For the demo, add a "Simulate 4 h passing" button on the risk flag. It is visible to the Psychologist and the Safeguarding Lead and labelled "Demo control".
7. **Release:** the Psychologist releases a result. The athlete sees the band in plain words and an optional note. Item answers and risk records are never released.
8. **Shared goals** go to the Coach only with CoachGoals consent. Support status goes to the Coach only with CoachStatus consent.
9. **Hooper and attendance** are read **into** psychology, read only. **Nothing flows out** of psychology to any other module.
10. **Every open** writes a PsychAccessLogEntry, which the athlete and the Psychologist can both read.

## 6. Screens and behaviour

### 6.1 Navigation
- **Psychologist** sidebar: add "Psychology queue". Add a "Psychology" tab on the athlete profile. Keep the existing Calendar, Athletes and Programmes items.
- **Admin** sidebar: add "Psychology" with tabs "Assignments", "Credentials", "Safeguarding", "Consent", "Rounds" and "Counts".
- **Athlete**: add "Psychology". If the phone bottom nav would exceed 5 items, put it under "More".
- **Safeguarding Lead** (any role with the flag): add "Safeguarding" to that user's sidebar in every role they switch into.
- **Coach and other staff**: no new sidebar items. Add the Refer button on the athlete profile (§8).

### 6.2 Admin set-up [§3.1, §3.2]
- **Credentials**: a table of Psychologist users with type, registration number and expiry. An expired Clinical credential shows "Expired: acting as Performance". Add the note "The system cannot verify registration numbers" (L-P9).
- **Safeguarding**:
  - pick existing users as Leads;
  - emergency plan form, all fields required except the SJPU contact;
  - status line "Screening can start" or "Screening blocked: {missing items}".
- **Assignments**: copy the Nutrition assignment table and modal. End date is required. When someone joins an assigned roster, show the prompt "{name} joined {roster}. Add to psychology support?" with "Add" and "Not now".
- **Consent**: one row per athlete × purpose showing the state only. "Record guardian consent" (under-18) needs date, who gave it and a reference. **Admin never sees anything else.** **[v0.2]** Put a worklist at the top: "Guardian consent needed", listing under-18 athletes missing a guardian record, per purpose, with "Record guardian consent" as the row action.
- **Rounds**: create Induction or Periodic rounds for a roster with a start date and **a close date [v0.2]**. Default step-2 mode is "All".
- **[v0.2] Readiness checklist:** the first thing on the Admin Psychology page, per centre, from `centreReadiness`.
  - Each line shows "Done" or "Missing" as an icon plus a word, with a "Fix" link to the right tab.
  - When everything is done: "Ready. Screening can start."
- **[v0.2] Credentials:** show "Expires in {n} days" from 30 days before expiry.

### 6.3 Consent and assent (athlete) [§3.2, §7.4]
**[v0.2] Athlete Psychology area layout, top to bottom:**
1. "Need help now?" crisis card (fixed);
2. "To do": consent, check-ins;
3. "From your psychologist": released results, goals. When empty: "Nothing shared yet. Your psychologist decides what to share with you.";
4. "Ask to talk to a psychologist";
5. "Privacy": what stays private, my choices, who opened my record.

**[v0.2] Consent is a 3-step stepper** with "Step {n} of 3":
1. the notice;
2. the three choices;
3. review, with "Confirm my choices".

The notice stays re-readable from Privacy. Under each choice add one sentence with an example, for example "Your coach would see: Support in place. Never what you talk about."

Step 1 shows the notice "What stays private and what can be shared" in plain words, covering:
- notes and answers stay with your Psychologist;
- your coach sees only what you allow;
- by law, information may be shared without asking when there is a risk to your life or someone else's, a court order, or harm to a child;
- you can see who opened your record.

Then three separate choices, **none pre-selected**:
- "Care and check-ins";
- "My coach can see that support is in place";
- "My coach can see goals my psychologist shares".

For under-18s **[v0.2: either order (Y-10)]**:
- the athlete can give assent ("I agree") **before or after** Admin records guardian consent;
- a purpose becomes active only when **both** exist;
- under each choice show the guardian part: "Guardian: recorded on {date}" or "Guardian: not yet recorded. Admin will arrange this.";
- if assent exists but the guardian record doesn't, the choice shows "Waiting for your centre to record guardian consent".

At age 18:
- all purposes go to Pending;
- prompt: "You are now 18. Please review your choices."

On "Withdraw":
- **[v0.2]** first show a confirmation:
  - title "Stop psychology screening and care?";
  - body "Your coach will stop seeing your support status now. You can turn this back on later.";
  - buttons "Stop" and "Keep";
- new use stops at once and the Coach view goes;
- text: "Your earlier records are kept until your centre decides how to handle them." (L-P6; do not decide this).

### 6.4 Screening [§3.4]
- **[v0.2] Psychologist queue:** sections in this fixed order, oldest first within each section. Each section header shows a count with a text label. Each row has **one** action button.

  | # | Section | Row action |
  |---|---|---|
  | 1 | Risk flags: pinned, cannot be collapsed | "Open", then "Write risk record" |
  | 2 | New referrals: "Soon" rows before "Routine" | "Mark seen" |
  | 3 | To review (submitted) | "Review" |
  | 4a | Ready to screen | "Send to athlete" (secondary: "Fill as interview") |
  | 4b | Waiting for consent: shows which part is missing (athlete, guardian or both) | "Invite to consent" |
  | 5 | Re-checks due (re-check date reached) | "Send re-check" |
  | 6 | Consider a check-in (event prompts, no detail) | "Send check-in" (secondary: "Not now") |

  - Columns: athlete, roster, age group, item, "Waiting since {date}".
  - **No overdue states** except the risk flag.
  - Empty queue: "Nothing needs you right now. New referrals, check-ins and flags will show here."
  - **Centre not ready:** a readiness card above the sections lists what is missing, with the button "Remind Admin". Sections 3 to 6 are disabled with that reason; risk flags and referrals still work.
- **Starting a round for a case:**
  - if `canRunStep12` is false, block with "Name a supervising clinician first" and a picker (internal Clinical user, or an external name plus registration number);
  - block at centre level with the `canStartScreeningAtCentre` message.
- **Athlete fills it:**
  - one instrument per step in a stepper;
  - draft save;
  - language picker only where a Hindi version exists (PHQ-9, GAD-7); every other instrument shows "English only";
  - "Decline this check-in" records Declined with no pressure text. **[v0.2]** The button reads "Not now", sits beside "Start", and asks for no reason;
  - **[v0.2]** progress "Question {n} of {total}" plus the set name, one question per screen at 375px; coming back resumes at the first unanswered question;
  - **[v0.2]** on submit: "Submitted. Thank you." then "Your psychologist will look at this. You may not see a result; they will talk to you if needed." **No score or band is shown.**
- **Interview mode:** the Psychologist fills it, and mode is stored as "Interview".
- **Scoring** (demo bands):
  - APSQ ≥17 is positive;
  - PHQ-9 and GAD-7 bands: 0-4 Minimal, 5-9 Mild, 10-14 Moderate, 15-19 Moderately severe (PHQ only), ≥15 Severe (GAD), ≥20 Severe (PHQ);
  - ASSQ ≥8, AUDIT-C ≥4 (men) / ≥3 (women), CAGE-AID ≥2 and BEDA-Q ≥4 are "At or above threshold".
  - Display as "Moderate (12)". **No colours other than neutral.**
- **Routing:**
  - any Step 2 positive, or a risk item, gives "Step 3b: clinical assessment";
  - APSQ positive with all Step 2 negative gives "Step 3a: brief support and re-check";
  - re-check date is set by the Psychologist, with no default. **[v0.2] (Y-14)** For Step 3a, routing can't be saved until the Psychologist picks a re-check date **or** ticks "No re-check".
- **Step 3b:**
  - a Clinical user opens and closes it;
  - a Performance user can only "Record external referral" (clinician name, date).
- **Language marker:** a result in a different language from the previous one shows "Different language: do not compare". No trend line across languages.

### 6.5 Risk path [§3.5]
- **Trigger:**
  - PHQ-9 or PHQ-A item 9 scored ≥1;
  - a PHQ-A suicide question answered yes;
  - or the Psychologist presses "Mark risk" in a case.
- **[v0.2] Athlete help panel (self mode),** shown **in the form, straight after the risk answer is saved**. It is not a blocking modal and does not wait for submit:
  - title "You don't have to handle this alone";
  - tap-to-call buttons (`tel:` links): "Call Tele-MANAS 14416", "Call 1800-891-4416 (free, 24×7)", and the centre emergency contact from the plan;
  - below them, "Continue the questions" returns to the next question;
  - the "Need help now?" card stays at the top of Psychology as always;
  - **no score or band is shown.**
- **[v0.2] Interview mode:** no help panel. After submit, the risk record form opens at once for the Psychologist.
- **Psychologist:**
  - a risk flag at the top of the queue;
  - "Open" sets openedByPsychAt;
  - **"Close flag" requires a RiskRecord.** The actions are multi-select: "Spoke with athlete", "Safety plan made", "Contacted Safeguarding Lead", "Contacted emergency services", "Referred to psychiatrist", "Other";
  - contacted: role and name rows;
  - "Minimum information shared", a short text box with the helper "Only what was necessary for safety. No clinical detail.";
  - a required tick "I shared only what was necessary";
  - "Guardian informed" (Yes / No + reason / Not applicable); for under-18s Not applicable is disabled.
- **Fallback:** a flag not opened within 4 h (Default) escalates. The Safeguarding Lead sees: athlete, "Risk flag raised", time, assigned Psychologist, and "Record action taken offline".
- **[v0.2] Opened but not recorded:** the flag stays pinned at the top of the queue with the action "Write risk record". It can't be hidden.
- **[v0.2] Safeguarding Lead page:**
  - list of open flags first;
  - each row: athlete name, "Risk flag raised" and the time, time since raised, assigned Psychologist, state (Escalated, Lead acting or Recorded);
  - "Record action taken": action from the §6.5 list, who was contacted (role and name), time. **No free-text box.** Saving sets the state to "Lead acting" and notifies the Psychologist;
  - **the Lead has no close button (Y-12);**
  - empty state: "No risk flags need you. You will be notified if one is escalated."
- Risk records are visible to the Psychologist and the Safeguarding Lead. Admin sees only counts.

### 6.6 Case notes, releases and goals [§3.6, §3.7]
- **Notes:**
  - free text with optional presenting concern, plan and review date;
  - can link to a private Psychology session;
  - "Edit" creates a new version, and version history is visible to the Psychologist.
- **Release to athlete:**
  - on a result, the Psychologist writes plain words, for example "Your answers suggest some stress lately", and an optional note;
  - the athlete sees it under "My results";
  - item answers and risk records have no release button;
  - **[v0.2]** "Share with athlete" first shows a **preview of exactly what the athlete will see**, then a confirmation "Share" / "Cancel". Toast: "Shared. Only {athlete} can see it.";
  - **[v0.2] (Y-11)** "Stop sharing" on a shared item: confirmation, then the athlete sees "No longer shared" in its place. The action is logged;
  - **[v0.2]** results cards show bands in neutral styling with the band word plus raw score. A "Different language" marker where it applies.
- **Shared goals:**
  - the Psychologist publishes or withdraws a goal (short text);
  - the athlete always sees it;
  - the Coach sees it only via `canSeeSharedGoals`.

### 6.7 Referral [§3.3]
- **Button "Refer to psychology"** on the athlete profile, for every staff role except Admin.
  - Next to the form, a collapsible card "Signs to look for" gives short demo red-flag points, plus: "If someone talks about harming themselves, stay with them and call your Safeguarding Lead or Tele-MANAS 14416 now."
  - The form has urgency (Routine, Soon) and an optional note (≤200 characters, helper "Only your psychologist reads this. No need to give a reason.").
  - **[v0.2]** Neither urgency option is pre-selected. The note shows a live counter "{n}/200". The line "You won't see why, or what happens in sessions." sits above the send button. After sending: "Referral sent. You'll see when it has been seen."
- **Athlete:** "Ask to talk to a psychologist" in Psychology, private. The Coach is not told. **[v0.2]** After sending: "Sent. Only the psychology team sees this."
- **One open referral per athlete:** a second one is merged and the referrer sees "A referral is already open; yours was added." **[v0.2]** When one is already open, the button reads "Add to open referral".
- **[v0.2]** The referrer sees only the labels from `supportLabelFor`: "Referral received", then "Referral seen". Nothing else, ever. Show it as a chip on the athlete profile.

### 6.8 Access log [§3.6]
Athlete and Psychologist: "Who opened this record" lists who (name and role), what and when. Include Safeguarding Lead and supervising-clinician opens.

### 6.9 Admin counts [§3.7]
Per centre and roster:
- Induction screening done %;
- rounds due and completed;
- referrals open;
- sessions held;
- Declined;
- **Not completed [v0.2]**, shown apart from Declined.

Rules:
- any number from a group under 5 shows "Hidden (small group)";
- add the button "Export for Regional Director" (a demo file with the same counts);
- no names, scores or bands.

## 7. Edge cases (must work in the demo) [§8]
| # | Situation | Expected |
|---|---|---|
| E1 | Risk item at night, Psychologist offline | Crisis screen at once; after "Simulate 4 h" the flag shows for the Safeguarding Lead without answers |
| E2 | Psychologist is the only Lead | The fallback goes to the second Lead; with only 1 Lead, the set-up warning shows |
| E3 | No Clinical user at the centre | A Performance Psychologist names an external clinician; Step 3b is only "Record external referral" |
| E4 | Clinical credential expires | User acts as Performance; open Step 3b cases show "Needs a clinician" |
| E5 | Athlete turns 16 between rounds | The next round uses the 16+ set; old results keep their version |
| E6 | Athlete turns 18 | All purposes Pending; prompt shown; Coach view off until given again |
| E7 | Psychologist unassigned or replaced | Admin assigns a new one without seeing content; the new Psychologist sees the record; the handover is logged |
| E8 | Athlete changes roster or coach | The old Coach loses support status and goals at once |
| E9 | Consent withdrawn | New screening blocked, Coach view gone, records kept (L-P6 message) |
| E10 | Athlete declines a round | "Declined"; no re-prompt until the next round; counts as Declined |
| E11 | Coach refers, athlete gives no consent | Referral stays "Received"; Psychologist sees only the referral; no record opens |
| E12 | Hindi then English PHQ-9 | "Different language: do not compare"; no trend line |
| E13 | Instrument version retired | Can't be used in new rounds; past results stay readable |
| E14 | Roster under 5 | Counts hidden |
| E15 | Unassigned Psychologist opens the athlete via URL or search | "You don't have access to this record"; the attempt is logged |
| E16 | Coach opens a profile with CoachStatus consent but not CoachGoals | Sees the status only; the goals area is absent (not greyed) |
| E17 | Screening blocked (no Lead or plan) | Psychologist sees "Screening blocked: {missing}"; nothing else works around it |
| E18 | Safeguarding Lead switches role | The Safeguarding nav stays; clinical content is never visible in any role unless they are also the assigned Psychologist |
| E19 | Medic opens the athlete profile | No Psychology tab; private sessions show "Unavailable"; availability unchanged |
| E20 | Search, command palette, readiness board, rankings, exports | No psychology data or hint of it |
| E21 [v0.2] | Athlete answers PHQ-9 item 9 = 1, then closes the app without submitting | Flag raised on the draft save; help panel was shown; the flag is in the Psychologist's queue |
| E22 [v0.2] | Psychologist fills PHQ-9 in interview mode with item 9 ≥1 | No athlete help panel; the risk record opens after submit |
| E23 [v0.2] | 15-year-old gives assent before the guardian record exists | Choice shows "Waiting for your centre to record guardian consent"; becomes active when Admin records it |
| E24 [v0.2] | Psychologist opens a flag but writes no record | Timer stops; the flag stays pinned with "Write risk record" |
| E25 [v0.2] | Lead records an action on an escalated flag | State "Lead acting"; Psychologist notified; the Lead has no close button |
| E26 [v0.2] | Round closes with a check-in still "Sent" or "Draft" | Becomes "Not completed"; counted apart from Declined; no reminder |
| E27 [v0.2] | Psychologist shares a result, then stops sharing | Preview before sharing; after stopping, the athlete sees "No longer shared"; both are logged |
| E28 [v0.2] | Centre missing the emergency plan | Admin checklist shows "Missing" + "Fix"; Psychologist sees the readiness card and "Remind Admin"; screening sections disabled with the reason |
| E29 [v0.2] | Step 3a routed with no re-check date | Save is blocked until a date or "No re-check" is chosen |
| E30 [v0.2] | Coach is the referrer, and CoachStatus consent is given | Sees the coach labels (e.g. "Support in place"); without consent sees only "Referral received" or "Referral seen" |

## 8. Changes to existing screens (only these)
1. `AthleteProfilePage`:
   - "Psychology" tab, visible only when `canOpenSealedRecord` is true;
   - "Refer to psychology" button (§6.7);
   - a Coach-visible "Psychology support: {status}" line and goals block, behind the rule functions.
2. `AppShell`: nav items from §6.1.
3. Athlete experience: Psychology area with crisis help pinned at the top.
4. The store's notification creation: the four neutral messages from §1.
5. **Do not** add psychology to dashboards (except the Admin counts page), the readiness board, the library, rankings or the command palette.

## 9. Build stages (stop and report after each)
- **P1 Access foundation:**
  - types, slice, `psychologyRules.ts`, seeds;
  - Admin credentials, Safeguarding Leads, emergency plan, assignments, consent;
  - athlete consent and assent;
  - access log.
- **P2 Referral and queue:**
  - referral (staff and self);
  - Psychologist queue;
  - support status;
  - Coach view behind consent.
- **P3 Screening:**
  - rounds;
  - instruments (demo-wording placeholders allowed);
  - athlete stepper and interview mode;
  - scoring, bands and routing;
  - Step 3a/3b and supervision.
- **P4 Risk and safeguarding:**
  - crisis screen;
  - risk flag, risk record, fallback with "Simulate 4 h";
  - Safeguarding Lead view;
  - safeguarding disclosure entry for the Psychologist.
- **P5 Notes, releases, goals, counts:**
  - case notes with versions;
  - releases;
  - shared goals;
  - Admin counts and export;
  - the edge-case pass E1-E30.

**[v0.2] If P1-P5 are already built from the earlier prompt,** run one stage, **P6 "v0.2 journey pass"**, which applies every [v0.2] item:
1. Replace `Referral.status`, `SupportStatus` and `referrerVisibleStatus` with `SupportCase` and `supportLabelFor`, and migrate the seeds.
2. Add `centreReadiness`, the readiness checklist and "Remind Admin".
3. Rebuild the queue sections.
4. Consent stepper and either-order assent.
5. Help panel on save, and interview-mode risk.
6. Lead "Lead acting" state.
7. Share preview and stop sharing.
8. Round close and "Not completed".
9. The Step 3a re-check rule.
10. The notification table.
11. E21-E30.

**Seed (Demo data):**
- 2 Psychologists: Dr. Clinical (Clinical, registration number, expires next year) and Performance Psych (Performance);
- 1 Admin who is also a Safeguarding Lead, and 1 Medic who is a Safeguarding Lead;
- 7 athletes:
  - an adult with all consents given;
  - an adult with Care only;
  - a 17-year-old with guardian consent and assent;
  - a 15-year-old with guardian consent pending;
  - an athlete who turns 18 this week;
  - an athlete with a positive risk item awaiting review;
  - an athlete who declined the last round;
- one roster with fewer than 5 athletes;
- one open coach referral and one self-referral;
- **[v0.2]** one centre with no emergency plan (for E28), one round whose close date has passed with one "Sent" check-in (E26), and one under-16 athlete with assent but no guardian record (E23).

## 10. Done means
- `npm run lint` and `npm run build` pass.
- Every row in §2 and §7 can be shown by switching roles with the role switcher. List the click path for each E-row in your final message.
- `grep` finds no reference to the psychology store slice outside `components/psychology/*`, `psychologyRules.ts`, `AthleteProfilePage`, `AppShell`, the athlete experience and the Admin psychology page.
- Final message:
  - files changed;
  - rule functions and where each is used;
  - the "Questions" list;
  - anything not built and why.
- Do not commit or push unless I ask.
