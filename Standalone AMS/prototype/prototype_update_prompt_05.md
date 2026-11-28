# Prototype update 05: Injury journey part 1 - reporting, status, claiming, access (2026-11-27)

Apply after updates 01, 03 and 04. Part 2 (06) = case file, body map, medical workspace. Part 3 (07) = treatment, exercises, return plan, rehab, check-ins, downloads.
PM accepted 2026-11-27: lifting "Other" Unfit; Medical hold meaning; removal of Accept/Decline. Time limits remain demo values. Masking is visual only, not real security.

---

Update the existing AMS prototype for the start of the injury journey. Change only what is listed. Keep unchanged: Return Plan stages and controls, Physio proposals, concerns, Ask to return, I'm not ready, notes, rosters, venues, programmes, training load rules, load gauge calculation, Psychology privacy, styling, demo clock. Reuse existing components. Change existing items to match; don't duplicate. These rules replace any conflicting earlier ones. No Guardian role, view or notice.

## 1. Who can report
- Any assigned supervisor of a session, for athletes in that session: **Mark Unfit** only.
- A roster's Coach and Team Manager, for athletes in that roster, from the roster page, athlete profile or a session list: **Mark Unfit** only.
- Medic and Physio, for any athlete, from a session, athlete list or profile: **Unfit or Restricted**.
- Nobody else, including Admin and athletes, sees the action. Only Medic and Physio can ever choose Restricted. This follows the active role.

## 2. Report form (phone-first, under 30 seconds)
- Top notice: "Emergency? Follow the centre's emergency procedure first. AMS is not an emergency service."
- Fields: reason (Injury, Illness, Other); when it happened (default now); from a session: did the athlete take part, and if yes, time stopped (default demo clock, limited to session times); "What did you see or hear?" with hint "Describe only. Don't diagnose."; urgent warning-sign checklist labelled "Example, review before use" (head knock, fainted, cannot bear weight, chest pain, trouble breathing). Any tick makes the case **Urgent**.
- For Other, hide warning signs and say "Don't enter medical details".
- Remove from this form: body map, body area, "can they continue", diagnosis. A Medic or Physio choosing Restricted also fills the limits in section 4.
- If the athlete has an open case, say only "This athlete has an open case" and ask: Same problem / Different problem / Not sure. Same or Not sure adds to that case. Different creates a new one.
- A new report never eases existing availability. With several open items, the most restrictive status applies.
- A report from a Psychology session must not show that session's name or type to anyone without access to it.
- After submit, show a short confirmation. A reporter outside the care team cannot reopen the observation or warning signs.
- Injury or Illness creates a case. **Other creates no case.**

## 3. Case stages and ownership
- Stages: **Awaiting review -> Under assessment -> Under treatment -> Monitoring (optional) -> Closed**. Replace the older case states. Awaiting review with no owner is "Unclaimed". Reopening returns to Under assessment.
- Show stage separately from availability, for example **"Restricted · Under treatment"**.
- A Medic or Physio can **Claim**. Admin can assign a Medic or Physio from the athlete profile or unclaimed list, and reassign. Remove Accept/Decline. Claiming moves to Under assessment and shows "[Name] is looking after you" to the athlete. The owner or a Medic can move to Under treatment.
- Care team = Medics, the Physio owner and named Physios.
- **Medic involvement:** urgent, illness or head-knock cases notify Medics immediately and show "Medic needed". A Physio-claimed case without a Medic is flagged after a demo limit of 24 hours. A Medic is always required for Fit.
- **Inaction:** unclaimed cases alert Admin after a demo limit of 2 hours (Urgent: immediately). An owner with no action after 24 hours is alerted, then Admin 4 hours later, who can reassign. Availability never changes. Keep these limits in one config, labelled "Demo values".

## 4. Availability and limits
- **Only a Medic can set Fit** on an injury or illness case. This closes the case, or moves it to Monitoring with a review date.
- A Physio on the care team can move Unfit to Restricted, or Restricted to Unfit, and edit limits.
- **Medical hold:** only a Medic turns it on or off. While on, a Physio cannot ease availability or limits but can make them stricter.
- Restricted requires: allowed activities, not-allowed activities, competition allowed yes/no, short coach instruction ("No medical details") and next review date. Optional estimated return date range, labelled **Estimate** (also allowed while Unfit).
- A passed review date shows **Review overdue**. Nothing changes automatically.
- **Reported in error:** only after a case is claimed or assigned, and only by a Medic, with a reason. Close the case and remove only its effect on availability. List attendance it affected; on confirmation reset those rows to Not Marked. Keep history.
- Remove: Coach or Admin setting Fit, the "coach can set Fit after Ask to return" route, and coach-managed cases (update their seed data). Coaches can only **Request review** on injury or illness cases.
- **Other reason:** the original reporter (while still allowed to report on that athlete), a Medic or Admin can set Fit with a reason. If it is really injury or illness, use a new report.

## 5. Attendance and load
- Athlete took part in the current session: **Present + Left early**. Did not take part: **Unfit (derived)** for Injury or Illness.
- Sessions starting later while Unfit for Injury or Illness show Unfit (derived), counted as excused. Do not cancel them. Use availability at session start; never rewrite past sessions (except the Reported-in-error correction).
- Unfit for Other: not automatically excused; the supervisor chooses the status.
- Restricted: expected to attend and marked normally, with limits shown beside the name.
- Remove "excused, unconfirmed". Don't use In-Recovery to mean injured.
- Load minutes fill from session start and end times. For Left early through a report, use start to time stopped. Authorised staff can adjust within 1 to session duration. Athletes never enter load; existing entry permissions stay.
- On the **Weekly load vs plan** cards, show "Unfit: [dates]" or "Restricted: [dates]" when it applied that week. Don't change the calculation.

## 6. What each person sees
- **All staff:** availability, limits, competition allowed, coach instruction, case stage, return stage, next review, estimate, load.
- **Medic and care team only:** reason category (Injury/Illness), observation, warning signs, urgency, report history, body area, diagnosis, notes, files and case details.
- Admin and non-care-team Physios see no clinical details. Admin's unclaimed list shows athlete, age of case, owner and Urgent flag only.
- **Athlete:** own availability, limits, case stage, return stage, owner name, next review, estimate and released information.
- Notifications use neutral wording. Notify athlete, Medics and Physios, and coaches/supervisors of affected sessions; never reveal a private session.

## 7. Easy to use
- Athlete lists and profile header: one status line, for example "Restricted · Under treatment · Review 14 Dec", with limits one tap away.
- Staff Today rail: Medic and Physio see Urgent, Unclaimed, Medic needed and Review overdue, each with one main action. Coach and Team Manager see newly Unfit or Restricted athletes and affected sessions.
- Never use colour alone.

## 8. Demo data
Seed: an unclaimed urgent case; an unclaimed routine case; a Physio-owned "Medic needed" case; a "Restricted · Under treatment" case with full limits and an estimate; a Review overdue case; one with Medical hold; an "Other" Unfit athlete; an athlete who left a session early with adjusted minutes.

## Check before finishing
1. A supervising Nutritionist can mark only their session's athlete Unfit and cannot choose Restricted.
2. A Team Manager can report only athletes in their own roster.
3. Only a Medic can set Fit on an injury case; Coach, Admin, Physio and reporter cannot.
4. Coach, Team Manager and Admin see limits and stage, but no observation, reason category, warning signs, body area or diagnosis, including in search, notifications and audit lines.
5. A participant who leaves early stays Present with shorter load minutes; a later session shows Unfit (derived).
6. An "Other" athlete can be set Fit and creates no case.
7. A passed review date changes no status.
