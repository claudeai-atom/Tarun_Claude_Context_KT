# Standalone AMS — Roadmap by Athlete Journey, All Features, All Stakeholders (v0.2 draft, 2026-11-27)

Replaces v0.1, which covered only training and attendance plus a thin slice. This version covers **every epic and every user type**. Two tracks run in parallel: **Product** finishes the flows and specs; **Dev** builds in waves as each spec reaches build level. Features found during ideation are added to section 5.

Spec depth: **A** = build-ready (requirement IDs, rules, edge cases); **B** = draft needing verification; **C** = brief only; **0** = not started. Status below is from the current files; recheck before committing dates.

## 1. Journey, epics, spec status, dev wave

| Journey stage | Epic | Spec status | Depth | Dev wave |
|---|---|---|---|---|
| 1. Intake and access | 1. Onboarding and Access (org, roles, import, invites, audit) | Onboarding/RBAC and import written 24 Nov; guardian since removed | B | W1 |
| 1-2. Set-up and induction | 2. Centre Set-up (venues, rosters) plus Athletes page and profile | Centre set-up v0.2; Athletes page in FRS 1.2 | A/B | W1 |
| 3. Plan | 3. Training: programmes, phases, collaborators, sessions, calendar, clash checks, private Psychology sessions | FRS Flow 1 v1.2; D# defaults unconfirmed | A | W2 |
| 4. Train | 3. Attendance, leave, substitutes, unmarked list; RPE and load | FRS Flow 1 v1.2 | A | W2 |
| 5. Monitor | 4. Daily Monitoring (Hooper check, baselines) | Wellness v0.2 | B | W3 |
| 5. Monitor | 5. Readiness Board | Draft v0.1 | B | W4 |
| 5. Monitor | 6. Injury and Return to Play, 7. Medical Records | Injury v0.2, Shrey doc v1.0, roles v0.3, Flow 2 unverified | B | W3 |
| 2, 6. Baseline and assess | 10. Assessments and Benchmarking | Not designed | 0 | W5 |
| 5-6. Specialist support | 11. Sports Science (S&C, biomechanics, performance analysis) | Not designed (S&C sessions exist in Flow 1) | 0 | W5 |
| 5-6. Specialist support | 12. Nutrition | Not designed | 0 | W5 |
| 5-6. Specialist support | 13. Psychology (screening, private notes) | Private sessions in FRS; screening and notes not designed | 0/B | W5 |
| 3. Plan | 14. Training Library | Scope undefined | 0 | W5 |
| 7. Compete | Selection and availability for competition | Label only; TMS later | 0 | later |
| 8. Review | Periodic athlete review, goals, programme summary | Not designed | 0 | W5 |
| 9. Exit | Transition, release, alumni, retention | Partly (deactivation) | C | W5 |
| All | 8. Dashboards and Reports; 9. Notifications and Compliance (alerts on hold) | Admin, Coach, Team Manager v0.1; others missing; DPDP check open | B/0 | W4 |

## 2. Stakeholder coverage (what each user type gets)

| User type | Served by epics | Gap |
|---|---|---|
| Admin | 1, 2, 3, 8, 9 | Dashboard v0.1; org settings screen not specced |
| Coach | 3, 4, 5, 6 (report), 8 | Dashboard v0.1 |
| Team Manager | 2, 3 | Minimal dashboard only |
| Medic | 6, 7, 5 | Dashboard in Shrey doc; Flow 2 unverified |
| Physiotherapist | 6, 7 | Rehab plans and treatment detail not designed; delegation on hold |
| Psychologist | 13, 3 (private sessions) | Screening, notes, flagging not designed; no dashboard |
| Nutritionist | 12 | Nothing designed; no dashboard |
| S&C Coach | 3, 11, 4 | S&C programme content, load views not designed |
| Biomechanist | 11 | Nothing designed |
| Performance Analyst | 11, 10 | Nothing designed |
| Athlete | 3, 4, 5, 6, 8 | Athlete dashboard and "my plan" view thin; self-report rules still changing |

## 3. Four-day plan

| Day | Product track (finish flows and specs) | Dev track (build) |
|---|---|---|
| 1 | Confirm FRS defaults D#; align Onboarding, Centre set-up and Athletes to FRS (no Guardian, any staff create programmes); settle Flow 1 loose ends; write Exit and Review briefs | **W1** Foundation: auth, org, 12 roles and switcher, audit, venues, rosters, Athletes page |
| 2 | Verify Flow 2 (medical) end to end; lock availability, case, Return Plan and Hooper rules; write dashboards for Medic, Physio, Athlete | **W2** Training and attendance per FRS (programmes, sessions, calendar, clash checks, attendance, leave, RPE) |
| 3 | Write briefs (depth C then B) for Assessments, Sports Science, Nutrition, Psychology, Training Library; decide the shared forms engine they all use | **W3** Hooper check, availability chip, injury report and case, Medic triage |
| 4 | Dashboards for the remaining roles, reports and export, notifications and the alerts decision, one consolidated open-points list | **W4** Dashboards, reports and CSV, readiness board; W5 starts from the Day 3 briefs |

## 4. Rules for the two tracks
- Dev starts a wave only when its specs are depth A, or B with the open points listed and agreed.
- Epics 10-14 reach **depth C by Day 3** (goals, users, 5 to 8 features, open questions) so dev can size them; they reach B in the next cycle.
- The forms engine (shared by wellness, assessments, injury forms, psychology screening) is decided on Day 3, not built per module.

## 5. Ideation backlog (add here)
- Compete: nominations, selection, travel readiness (TMS link)
- Alerts and escalation digests (on hold)
- Wearables, GPS, mobile apps, analytics, API, regional languages, white-label, AI injury risk (roadmap later phases)
- *(add new ideas during ideation)*

## 6. Risks
- Spec drift: older docs, FRS and prototype prompts disagree (Guardian, who creates programmes, athlete self-report); FRS v1.2 treated as source of truth.
- Five unstarted epics in four days means briefs, not full specs.
- Flow 2 unverified while dev is scheduled to build it in W3; verification on Day 2 is on the critical path.
- DPDP consent for minors without a Guardian role is still open.

---

## Sources
See `sources_register.md`. INT-01 (roadmap sheet, status and wave rationale), INT-03 (FRS Flow 1 v1.2), INT-04 (user stories), INT-05 to INT-10 (module specs and prototype prompts), PM-01 to PM-05. Unverified: V3 (wearables as SAI requirement), V5 (origin of the 20-item list). Dates and effort are proposals, not estimates.
