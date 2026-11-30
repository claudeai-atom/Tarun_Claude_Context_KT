# Standalone AMS — Review of the Test and Assessment Flow (v0.1, 2026-11-29)

> Part of the **Sports Science Library**. Build requirements: `FRS_sports_science_library.md` (it wins where this file differs).

**Reviewed:** `Shrey's  files/2026-11-27-ams-test-assessment-flow-context-v1.md` (v1.0, draft). The original is unchanged.
**Reviewed against:** `FRS_flow1_training_and_attendance.md` v1.3 draft (read in full), `onboarding_and_rbac.md` (read in full), and targeted searches of the other Standalone files.
**Not checked:** the draft's own sources that it cites by path (assessment decisions, master prompt, ideation, developer document, Gujarat onboarding spec, Nadiad scope) were not opened. Shrey's training and medical files were only searched. No external claim was verified.
**Status:** first review pass. Recommendations are proposals. Nothing here is decided.

---

## 1. Verdict
**Good base, not ready to build for Standalone AMS.** The testing logic is detailed and largely sound. But it sits on a different training model, and several of its rules conflict with the Flow 1 requirements or with each other.

Before reading the [PM] tags: the draft names Shrey as "Owner (PM)". Confirm whether D1 to D10 are decisions for Standalone AMS or for Gujarat AMS only.

## 2. Keep as is
- Tests are hosted by normal sessions. No separate assessment object. Locking the test list at start fits the Flow 1 rule that Ongoing sessions cannot be edited.
- No shipped norms. Each result stores the benchmark and source used.
- Missing is never zero (matches FR-LOAD-10). "Not tested" needs a reason.
- Submit and Publish are separate. Corrections never overwrite.
- A template, unit or direction change creates a new version.
- No rank, leaderboard or combined score for athletes (fits FR-ATH-03).
- Group averages need 5 or more athletes. "No clear change" avoids reading noise as progress.
- Server-side checks and acceptance tests are written in.

## 3. Blockers (resolve before the spec can be adapted)

| ID | Problem | Why it matters | Recommendation |
|---|---|---|---|
| **AR-B1** | **Wrong base model.** The draft uses Batch, hidden Batch of one, a roster snapshot 30 minutes before start, a "Start pressed" action, attendance Present/Late/Absent/Excused with a lock at end + 24 h, linked reschedule and session plan blocks. Flow 1 has Programmes, participants, collaborators and Rosters. The athlete list freezes **at start** (FR-ATT-02). Statuses differ (10.1), Late is a label, marking never closes (FR-ATT-08), a session is edited in place, and sessions have objectives but no plan blocks. | "Own athlete", who is tested, cut-offs, cancel and make-up, and the training library all depend on these. | Rebase on Flow 1. Test list locks at start time. Tested athletes = the session's list, including athletes added after start. Drop the attendance-lock wording. Results move with an edited session; there is no linked new session. |
| **AR-B2** | **Visibility conflicts with FR-ACC-01 and 03.** Flow 1 says all staff see performance results. The draft hides values from Team Manager and Psychologist, limits Coach analysis to own athletes, Nutritionist to body measurements and Physio to assigned cases. | Two documents give opposite permission rules. | Decide once. Recommended: follow Flow 1 for **reading published results**, and restrict **actions** by role. Define separately who sees unpublished results (recommended: those who can enter them, plus Admin). If any result type should be narrower (body weight and composition for minors is the likely one), change FR-ACC explicitly. |
| **AR-B3** | **Many testers cannot enter results.** Entry is limited to the session coach or Admin. The role table gives S&C Coach and Biomechanist test creation, but only "Read published" for results. In Flow 1 any staff role can create and supervise a session (FR-SES-01, 05). | An S&C Coach running their own fitness test session could not record it. Our story E10-01 is exactly that. | Result entry, submit and publish follow supervision, as attendance does (FR-ATT-04): assigned supervisors of an allowed role, plus Admin. Add substitutes (FR-ATT-18). State which roles are allowed. |
| **AR-B4** | **Psychology privacy not handled.** Any session type accepts tests, including private Psychology sessions. The draft gives Admin full result rights. The Rating and Score templates allow a coach to build a psychological test. | Due items, test tabs, reports or notifications could reveal a private session (breaks FR-PVT-06 to 10). Psychology tests must be Psychologist-only (FR-ACC-02, 04, D37). | In this version, block tests on Psychology sessions and state that psychological testing is out of scope. Design it later with the Psychology module. |
| **AR-B5** | **Guardian and minors.** The draft gives Guardian a role, optional result access and consent for minor video. Flow 1 removed Guardian from all flows (PM-05, 26 Nov). Onboarding (24 Nov) still has a guardian check. D10 "12 fixed roles" includes Guardian; without it there are 11, plus Master Admin. | Upload is blocked without consent, with nobody in the system to give it. Consent for test data itself is also open. | Remove Guardian login, notices and settings. If video or test data of minors needs parental consent, store a consent record entered by staff with proof, without a Guardian role. **Legal must confirm this is acceptable.** |
| **AR-B6** | **Biomechanics measures have nowhere to be saved.** Measures are "Biomechanics tests", every result needs a session test, tests can only be added before a session starts, and the Biomechanist cannot add them. The biomechanics tables have no measure field. | Video analysis happens after capture, so the E2 flow cannot complete as designed. | Either give biomechanics measures their own records under the request, or defer E2 (recommended, section 6). |
| **AR-B7** | **Results can get stuck or be lost after 7 days.** Submit needs no open flags. After the window, nothing can be edited, and only empty rows are excused. So one flagged row appears to block the whole test for everyone. A value never entered also has no late route: a correction needs an existing result. | One typo, or a score sheet found on day 8, loses data. | At close, turn unresolved flags into "Not entered, window closed" (keep the raw value for audit). Add a late-entry request approved by Admin, using the correction flow. |
| **AR-B8** | **Safety gate timing is undefined, and availability is not available yet.** The draft does not say which moment's Fit/Restricted/Unfit status applies. Entry stays open for 7 days. It also depends on Flow 2, which is unverified; Flow 1 ships without availability. | If the gate reads current status, an athlete injured the day after testing has valid results blocked. | Judge by status **at the time of the test**; allow values performed before a mid-session change to be entered. Decide whether testing may ship before Flow 2. If it does, there is no safety gate, and the screen must say that availability is not checked. |

## 4. Major issues

| ID | Problem | Recommendation |
|---|---|---|
| **AR-M1** | Only template, unit and direction lock after the first result. Attempts, attempt rule, decimals, range and how-to can still change. Changing Best to Average, or a standing start to a flying start, makes old and new results non-comparable under one version. | Lock attempts and attempt rule too. For a how-to change, ask "Does this change how it is measured?"; yes creates a new version. Never recalculate stored results. |
| **AR-M2** | Versions are never compared, so a small necessary change breaks every trend. | Keep versions separate by default, but show them on one chart with a clear break. |
| **AR-M3** | Age-group and gender lists are called existing. In Flow 1, Rosters have no age group and there is no Admin age-group list. Boundaries and age reference date are not defined for Standalone. | Define benchmark rows by age range (from, to) or add an age-group list as a named prerequisite. |
| **AR-M4** | The default benchmark is copied when the test is added. A coach who schedules a term of testing and adds norms later gets "No benchmark" on all of them. | Before the first result, offer "Refresh from default" for chosen future sessions, with a preview. |
| **AR-M5** | A session override can make the same value Met in one session and Below target in another (the draft's own example). Squad gaps and trends then mix standards. | Keep overrides if wanted, but mark them on charts and squad views. Ask whether overrides are needed in the first version at all. |
| **AR-M6** | Shared tests carry the owner's default benchmarks, so other coaches inherit them and later changes. | Show who set the benchmark and when, at allocation. Consider organisation tests with Admin-owned benchmarks. |
| **AR-M7** | Nothing covers a deleted Upcoming session (D2 allows permanent delete), an athlete marked Added in error who already has results, or Not Conducted recorded after results exist (no deadline). | Delete: open Due items return to Due. Added in error: exclude the results, keep history, reversible. Not Conducted: block it, or require a decision on existing results. |
| **AR-M8** | No Unpublish. A set published against the wrong athletes can only be corrected value by value, and the correction rules do not say a value can be voided. | Allow a correction to void a result with a reason. Athlete sees "Removed". |
| **AR-M9** | Series offers "All"; Flow 1 has only "This session only" and "This and following" (FR-REC-04). Make-up needs a guest, but only the owner or Admin can add a non-participant before start (FR-COL-04, D21). | Follow Flow 1. Make-up uses sessions where the athlete is already listed, or the owner adds them. |
| **AR-M10** | D30 says "physical assessments" collect load, but with tests allowed in any session, nothing identifies a physical assessment. | Keep load tied to session type. Adding tests does not change load settings. |
| **AR-M11** | There is no **baseline**. The lifecycle (stage 2) and story E10-01 need a marked starting result. Previous and personal best are not the same thing. | Let a testing round or result be marked as baseline, and show change from it. |

## 5. Smaller points
- Notifications include guardians; remove with AR-B5.
- "Coach can create tests" is the only confirmed right in the role table. Every other cell needs sign-off.
- CSV matches on athlete ID only. Confirm Standalone athletes have a visible ID; the downloaded template should prefill it.
- Test names are unique only among tests the user can see, so two private tests with one name can both be shared. Check again at share approval.
- The fitness-set and effort-order references are secondary summaries. Do not use them in product text or sales material until verified.
- Acceptance tests are missing for AR-B4, AR-B7, AR-M7 and unpublished-result visibility.

## 6. Scope recommendation
The draft covers six epics and 14 screens, and Engineering has not sized it.

| Release | Include | Reason |
|---|---|---|
| **1** | E0 test setup (no batteries sharing workflow), session allocation, one benchmark level (test default), result entry with CSV, 7-day window, publish and corrections, baseline mark, athlete results view, Performance tab trend (FRS 12B reserves it) | Delivers record, compare, share, and see progress |
| **2** | Testing plans and Due list, squad view, gaps, sharing approval, session benchmark override | Scheduled cycles with due and overdue are journey requirement JR-11, so this should follow quickly |
| **Later** | Biomechanics (E2), training library (E5), review reports, competition results | Biomechanics needs consent, video storage and AR-B6. The library is a separate epic with undefined scope (epic 14). Review is journey stage 8, not designed. Competition handling is outside Flow 1 |

Plain batteries (an ordered list) can stay in release 1. They save coaches repeated selection.

**Forms engine:** the roadmap and gap analysis (R2) propose one shared engine. A test is a typed measure with units, versions and benchmarks, which differs from a multi-question form. Recommended: keep the native test builder and do not wait for the engine. Reuse its versioning approach when forms are designed. Engineering should confirm.

## 7. Decisions needed from the PM
| # | Question | Recommended |
|---|---|---|
| 1 | Is this draft the base for Standalone AMS, and do D1 to D10 apply here? | Use as base; confirm each D |
| 2 | Do all staff see published results (FR-ACC-03)? (AR-B2) | Yes, actions restricted by role |
| 3 | Who enters and publishes results? (AR-B3) | Assigned supervisors of allowed roles, plus Admin |
| 4 | Psychological tests? (AR-B4) | Out of this version |
| 5 | Guardian and minor consent? (AR-B5) | No Guardian role; staff-recorded consent, subject to legal |
| 6 | May testing ship before Flow 2? (AR-B8) | Yes, with a clear "availability not checked" notice, if the centre accepts that risk |
| 7 | Release 1 scope (section 6) | As listed |

## 8. Next
After the decisions, write the Standalone assessment spec in the style of the Flow 1 requirements (requirement IDs, acceptance tests). Send Shrey the blockers that are internal to the draft and apply to Gujarat too: AR-B6, AR-B7, AR-B8 timing, and AR-M1.

## Sources
See `sources_register.md`. INT-12 (draft under review), INT-03 (Flow 1 requirements, v1.3 read in full for this review), INT-05 (onboarding and RBAC), INT-06 (athlete lifecycle), INT-08 (Shrey training and medical files, searched only), INT-09 (JR-11), PM-05 (Guardian removed). Story and epic references come from `epic_feature_story_journey_map.csv`; R2 from `market_benchmark_and_gap_analysis.md`.
