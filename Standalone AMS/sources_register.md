# Standalone AMS — Sources Register (v0.1, 2026-11-27)

One place for every source the Standalone AMS documents lean on, with how it was accessed and how far to trust it. **Rule going forward:** every new md ends with a short "Sources" section that cites IDs from this register (and adds any new source here first). Reliability labels are honest about how the source was read, not about the source's quality.

**Reliability key**
- **Read** — opened and read in full or in the relevant part.
- **Snippet** — only a search-result summary was seen; the page itself was not opened. Treat as a lead, not a fact.
- **PM** — a statement or decision from the PM in chat; authoritative for decisions, not for external facts.
- **Model** — written from the assistant's general knowledge, no source checked. Must be verified before anyone relies on it.

## 1. Internal sources

| ID | Source | Used for | Access | Reliability |
|---|---|---|---|---|
| INT-01 | Google Sheet "AMS Roadmap" (id 1ZdKa3JGtnVPlqOwfijsDiXl_kJ3cGAaWTF4j0X5H5yg), Roadmap tab, 35 rows, 4 phases | Phase order, priorities, "why" notes (e.g. wearables as SAI deal requirement) | Drive CSV export, read 2026-11-26 | Read. The "Why" column is the roadmap author's assertion, not evidence |
| INT-02 | Same sheet, other tabs (Backlogs, Dummy, AMS V1, Dummy 2, Sheet5) | Background, RFP-style 8-phase list | Drive text read; sample view only | Snippet (sample rows) |
| INT-03 | `FRS_flow1_training_and_attendance.md` v1.2 (2026-11-26) | Training, attendance, load, athletes page build requirements; the build source of truth | Read (header and structure) | Read in part; open defaults tagged D# |
| INT-04 | `user_stories_training_and_medical.md` v0.2 | Flow 2 stories MED-1 to MED-11; Guardian removed | Read | Read; Flow 2 marked unverified |
| INT-05 | `onboarding_and_rbac.md`, `import_design.md` | Roles, onboarding, import | Read | Read; dated 24 Nov, partly superseded |
| INT-06 | `training_and_attendance.md`, `athlete_lifecycle_flow.md`, `centre_setup_flow.md`, `dashboards_admin_coach.md` | Training, journey, set-up, dashboards | Authored and edited this project | Read |
| INT-07 | `wellness_and_rpe.md`, `readiness_board.md`, `alerts_and_notifications.md`, `injury_and_return_to_play.md`, `medical_roles_and_responsibilities.md` | Monitoring, readiness, injury and return to play | Written in other sessions; headers and selected sections read by me | Read in part |
| INT-08 | `Shrey's  files/` medical and training context docs | Injury case model, files, notes | Selected sections read | Read in part; training doc conflicts with later decisions |
| INT-09 | `athlete_journey_reference.md` | Journey stages, role needs, SAI/AIS references | Selected rows read | Read in part; carries its own source tags |
| INT-10 | `prototype/` prompts (v1.1 and updates 01 to 03) | Prototype scope and later rule changes | First lines read | Read in part |
| INT-11 | Figma board hvwbC9xwv4vah2ncrSKZJ5 (AMS journey by stakeholder) | Journey map | Built from INT-03 to INT-10 and PM-04 | Derived, not an independent source |
| INT-12 | `Shrey's  files/2026-11-27-ams-test-assessment-flow-context-v1.md` v1.0 | Subject of `review_test_assessment_flow.md` | Read in full 2026-11-29; the files it cites were not opened | Read; draft, mostly proposals, labelled Gujarat AMS |
| INT-14 | `nutrition_flow.md` v0.2 and `FRD_nutrition_flow.md` v1.0 (2026-12-02) | Nutrition requirements, permissions, data flow, edge cases, dependencies | Authored this project from INT-13 and PM-52, PM-53 | Read; model-authored, defaults D1-D12 unconfirmed |
| INT-13 | `Shrey's  files/2026-12-02-ams-nutrition-flow-context-v1.md` v1 | Source of `nutrition_flow.md` | Read in full 2026-12-02; the decision, ideation, research and prototype files it cites were not opened | Read; draft, labelled Gujarat AMS, not clinically or legally reviewed |
| INT-15 | `psychology_research_and_ideation.md` v0.1 (2026-12-03) | Psychologist flow research and ideas | Authored this project from three research passes | Read; model-authored, not clinically or legally reviewed |
| INT-16 | `psychology_flow.md` v0.2 (2026-12-03; v0.2 adds journeys and screen states) | Psychology flow draft | Authored from INT-15 and PM-55 | Read; model-authored, not clinically or legally reviewed |

## 2. PM statements and decisions

| ID | Statement | Date | Notes |
|---|---|---|---|
| PM-01 | Buyer is primarily SAI High Performance Centres, then state sports departments | 2026-11-24 | |
| PM-02 | Monitoring-first accepted; roadmap Phases per sheet | 2026-11-24 | |
| PM-03 | Venues stay; Rosters created by Admin only; coaches attach to sessions; venue clash is an overridable warning | 2026-11-24 | Team Manager member rights interpreted, not stated |
| PM-04 | 20-item requirement list pasted (items 15 and 16 missing); origin of the list not stated | 2026-11-27 | Not confirmed to be an RFP |
| PM-05 | Guardian removed from all flows until requested | 2026-11-26 | Recorded in INT-04; not witnessed directly |
| PM-06 | PM interned at ATIUM Sports in 2022 | 2026-11-24 | Dated first-hand recall; not a current spec |
| PM-07 | Classify tests with five labels (domain, quality, sport relevance, result form, access); keep medical and psychological separate; make the quality list more diverse (e.g. agility, mobility); provide default tests ready to use | 2026-11-29 | The quality list and test selection themselves are not yet confirmed |
| PM-08 | Agreed: tests may be added after a session starts; 7-day entry window with Admin-approved late entry; flipped axis for lower-is-better. Athletes see benchmark levels; rank top athletes in rosters, sessions and assessments; all test data and overall changes on the athlete profile; a session shows only that session's data | 2026-11-29 | Athlete visibility of rankings and an overall cross-test ranking were not stated |
| PM-09 | Athletes see option 3 (top athletes' names and positions plus own) for sessions and rosters they are involved in; athlete portal page "My Rosters"; overall ranking across several tests; provision to create test batteries; go ahead with built-in ready-made tests based on the research | 2026-11-29 | Scoring method, round rankings for athletes, My Rosters contents and sports-science sign-off were not specified |
| PM-10 | The module is named "Sports Science Library"; that name shows in the product sidebar and everything sits under it | 2026-11-29 | Sidebar sub-items and what stays on other screens were not specified. Assessment documents moved to `Sports Science Library/` |
| PM-11 | Adopt the recommended structure (shared test technology, separate homes and access); keep performance, medical and psychology tests separate; add the rehabilitation test rule and past results import to the requirements | 2026-11-29 | Detailed rules of both additions are proposals (S23-S26 and the requirement text) |
| PM-12 | Deprioritise medical tests for now; only Medic and Physio can move incorrectly placed results, based on their case; go ahead with Sports Science Library | 2026-11-29 | Behaviour when no injury case exists was not specified |
| PM-13 | Restrict the voided record as recommended; then review the screens | 2026-11-29 | Who may restrict, view and restore were not specified (S28-S31) |
| PM-14 | Add Rehab as a type of session; agreed that only Medics and Physios create it, with S&C Coaches and Coaches able to help supervise (and so enter its load), and that the Physio and Medic confirmation is removed, with the rehab reminder moved to test setup | 2026-11-29 | The detailed supervisor and type-change rules came from the proposal the PM agreed (type change) or restate it as requirements |
| PM-15 | Agreed: unusual-result warning that does not show earlier values, and the ranking rule (limit set per test; recorded but not ranked until set) | 2026-11-29 | Who sets limits, the comparison result, and handling of past results and later changes are proposals (S32-S35). No limit values are sourced |
| PM-16 | Accept all six result entry improvements (RV-03 to RV-08) | 2026-11-29 | Detailed behaviour (what stays visible, bulk action scope, who sees unsaved values) is written as requirements SSL-REC-16 to 21. Not tested with users |
| PM-17 | The By athlete result entry layout works | 2026-11-29 | Not tested with users |
| PM-18 | Agree all three athlete performance fixes (AP-01 to AP-03) | 2026-11-29 | Same value, target-range counting, excused pairs and one-side-only changes are further proposals (S36-S38). Wording not tested; no sports science review |
| PM-19 | Agree the athlete view, phone chart and baseline proposals (AP-04 to AP-06) | 2026-11-29 | How baseline rounds, corrections and voids affect baselines are proposals (S39, S40). No safeguarding review yet |
| PM-20 | Agreed the athlete results list, History views and baseline rules; show this data in graphical format; add a radar chart showing assessments by element, such as strength, agility, mobility and speed | 2026-11-29 | The radar scale and combining rules are proposals (S41-S44); no external source or sports science review for them |
| PM-21 | Agreed: radar uses benchmark levels and averages several tests for each quality | 2026-11-29 | Bar fallback and comparison rules (S43, S44) were described but not part of the question. No sports science review |
| PM-22 | Agree the three ranking fixes; capture athlete age with the athlete's other information; age groups are not defined anywhere | 2026-11-29 | Age captured as date of birth (S45) and the default comparable group (S46) are proposals. Age group definition not yet decided |
| PM-23 | Agree the age group proposal: Admin-created lists, optional sport list replacing the general one, no overlap, age on 31 December by default with another date per list, used on profiles and ranking filters, benchmarks keep their own ages | 2026-11-29 | Gaps, which list a ranking uses, roster-year rule and effect of changes are proposals (S47-S50). Federation age rules not checked |
| PM-24 | Agree all three remaining ranking proposals (RK-04 to RK-06) | 2026-11-29 | No safeguarding review. S47-S50 (age group details) were listed but not part of the question |
| PM-25 | Agree both ranking screen choices (staff phone cards; message without an age group); review the set-up screens next | 2026-11-29 | Not tested with users |
| PM-26 | Organisation can set up benchmarks for built-in tests itself; agree with everything else (set-up review) | 2026-11-29 | Read as agreeing SU-01 to SU-07 and the SU-08, SU-09 actions. S51-S53 are further proposals |
| PM-27 | Agreed the set-up details and layouts; review the remaining screens | 2026-11-29 | Built-in test content still unwritten |
| PM-28 | Agree all three: pre-filled import template, correction requests, export rules | 2026-11-29 | Proposed-value visibility, mismatch warning and no ranking or athlete export are further proposals (S54-S56). No legal review of exports |
| PM-29 | Agree all: S54-S56, publishing reminders, Settings page and the remaining screen proposals | 2026-11-29 | Not tested with users |
| PM-30 | Accepted: remaining screen layouts, U14, U15 with two fixes, roster ranking period starting at 12 months | 2026-11-30 | The 12-month reason is model reasoning; no source or centre data. Not tested with users |
| PM-31 | Test creation starts with one of seven test types; optional link to one or more sports | 2026-11-30 | The seven types are a model proposal, partly modelled on Shrey's draft templates; not reviewed by a sports scientist. Type fields not yet specified |
| PM-32 | Benchmarking for all test types, including Rating | 2026-11-30 | Rating benchmark form not specified; no sports science or safeguarding review |
| PM-33 | Accepted type fields, rating set-up, rating and body-measure benchmark rules; no rating rankings in this version (model reading of "no rating in this version"); anthropometric tests must be included | 2026-11-30 | Anthropometric list is a model proposal; methods unverified; no sports science, safeguarding or legal review |
| PM-34 | Anthropometry section on the athlete profile with graphs over time, including body fat %; monitoring per athlete, not comparison; graphs left to be selected | 2026-11-30 | Graph choices, body fat entry by method and section placement are model proposals; not tested with users |
| PM-35 | All stakeholders can see the data in their profile and in the session where taken, including all graphs (model reading: all staff, plus each athlete for their own data) | 2026-11-30 | Replaces the restricted visibility the model recommended. No safeguarding, sports medicine or legal review |
| PM-36 | Supervision is the organisation's responsibility; it adds collaborators and validates tests itself | 2026-11-30 | Whether this changes the method check for draft built-in tests is not decided. No legal review of what responsibility can be placed on the organisation |
| PM-37 | Accepted: draft tests as templates; collaborator and validation set-up, including creator self-validation | 2026-11-30 | Template contents for DT-20 to DT-50 are unverified; usage rights unchecked; layouts not drawn |
| PM-38 | Accepted all five battery recommendations | 2026-11-30 | Official source on the curl-up conflict not yet rechecked |
| PM-39 | Accepted all five benchmark proposals | 2026-11-30 | Main sport field also affects onboarding and athlete import, not yet updated there |
| PM-40 | Accepted the testing-round link rule | 2026-11-30 | Not tested with users. Handling of Planned rounds and existing session tests added as defaults |
| PM-41 | Accepted all five remaining journey fixes | 2026-11-30 | The 30-day body mass limit is a model placeholder with no source |
| PM-42 | Accepted S10-S13 and S15 as recommended | 2026-11-30 | No safety, safeguarding or legal review |
| PM-43 | Accepted S5-S9 and sports links on built-in tests (S59) | 2026-11-30 | Quality groups not reviewed by a sports scientist |
| PM-44 | S14 held from release pending sports science review; S36-S38, S43, S44 confirmed | 2026-11-30 | The false-label percentages are a model statistical calculation under stated assumptions, not tested on data or cited to a source |
| PM-45 | Agreed all ranking and age-group defaults, with full date of birth limited to Admin | 2026-11-30 | Flow 1, onboarding and prototype documents not yet checked for date-of-birth display. No safeguarding or legal review |
| PM-46 | Accepted S25, S26, S28-S35 | 2026-11-30 | No privacy or legal review of restricted records or imports |
| PM-47 | Accepted S1-S4, S58, S62, S64-S69 | 2026-11-30 | Anthropometry list and methods unverified; main-sport edit rights still to be set in athlete setup |
| PM-48 | Accepted S70-S75 and the testing-round set-up; rename not decided | 2026-11-30 | S75 temporary; no sports science review |
| PM-49 | Agreed the five missing-view recommendations | 2026-11-30 | Detail rules added as defaults S76-S77. Not tested with users |
| PM-50 | Accepted all inputs and validation proposals (G2-G8), the temporary prototype gender rule, S76 and S77 | 2026-11-30 | Gender rule is not a release decision. Prototype tool is Google AI Studio with updates 01-06 applied (PM) |
| PM-51 | Add the roster Performance tab now (testing progress, latest results, top 5 per test) | 2026-11-30 | Detail rule S78 is a model default. Not tested with users |
| PM-52 | Remove from Shrey's nutrition flow what Standalone already has and pick only what is needed | 2026-12-02 | The picks in `nutrition_flow.md` (v1 slice, adult-only calories, coach view default Off) are model proposals awaiting confirmation. No nutrition, medical or legal review |
| PM-53 | Nutrition: ignore Medic pause (no change to Medic or injury flow for now); flag legal points and park them; park the clinical review flow; coach view on; Admin or Nutritionist approves templates; ignore the unknown-age rule because age is captured at onboarding | 2026-12-02 | "Clinical review flow" read as the Medic plan-review flow and the clinician sign-off. Parked items L-1 to L-9 in `nutrition_flow.md` §12. Removing Medic review leaves a safety gap for athletes with a medical condition (L-6). N-6 (coach weight via PM-35) still undecided |
| PM-54 | Psychologist flow (Standalone): research first, then ideate. v1 scope = induction screening, referral + support flag, private case notes, questionnaires/tests. Risk = minimal record (action taken and who contacted; no clinical text leaves) | 2026-12-03 | No Shrey file for psychology. Ideas and P-1..P-10 in `psychology_research_and_ideation.md` await decision |
| PM-55 | Psychologist flow: accept all recommendations P-1 to P-10 (credential gate; clinician-approved youth set; risk fallback to Safeguarding Lead with a timer; coach sees support status and goals only with consent; Psychologist releases results to athlete, settling D37; safeguarding disclosure as a shared flow; free questionnaire set now, others when cleared; English plus existing Hindi PHQ-9/GAD-7; counts-only Admin view) | 2026-12-03 | Numbers and settings in `psychology_flow.md` (4 h fallback, 2 Leads, Step 2 for all) are model defaults, Y-1..Y-8 |

## 3. External sources (competitor and market)

All external pages below were seen only through search-result summaries unless marked Read. **None of these pages was opened in full.** Pricing and feature claims are vendor marketing.

| ID | Source | Used for | Reliability |
|---|---|---|---|
| EXT-01 | ATIUM Sports features page https://www.atiumsports.com/features | Injury workflow, SOAP, RTP claims | Snippet |
| EXT-02 | ATIUM help centre: Hooper Index dashboard, coach wellness questionnaire, AssessPro (atiumsuccess.freshdesk.com) | Wellness and assessment features | Snippet |
| EXT-03 | G2 listing for ATIUM Sports https://www.g2.com/products/atium-sports/reviews | Feature categories | Snippet; auto-generated summary |
| EXT-04 | Indian government technology listing for ATIUM (indiascienceandtechnology.gov.in) | Positioning | Snippet |
| EXT-05 | AthleteMonitoring.com: home, pricing, team dashboard, alert and risk scoring, sport testing, health/EMR pages | Traffic-light board, alerts, testing, EMR | Snippet |
| EXT-06 | Smartabase / Teamworks AMS pages; Sports Intel (AIS) software platform page | Configurable forms, dashboards, integrations | Snippet |
| EXT-07 | Kitman Labs platform pages (performance optimisation) | Availability, risk, workload | Snippet |
| EXT-08 | Third-party listicles (guideflow, gitnux, zipdo, intuitionlabs) | Context only | Snippet; low reliability, SEO-style |
| EXT-09 | Hooper Index studies cited in `wellness_and_rpe.md` (reference-global, PMC7534939) | 4-item, 7-point scoring | Cited by another session; not opened by me |
| EXT-10 | Khelo India & NCOE Induction and Weeding Out Protocols, Boxing https://www.kheloindia.gov.in/assets/uploads/notifications/1720a17f-31c4-44fb-8257-17a792b1bb88.pdf | Batteries, age bands, weights, measure types | Text extracted and read 2026-11-29; tables scrambled | Read (structure only; values unverified; version date not found) |
| EXT-11 | Criteria for Induction and Weedout of KIA/NCOE Athletes, Rowing https://www.kheloindia.gov.in/assets/uploads/notifications/2472d381-e492-488b-aa50-8a3e4a798dd0.pdf | Points tables, benchmark dimensions, review use | Same | Read (structure only; same limits) |
| EXT-12 | Shooting Induction / Retention and weed-out protocol https://www.kheloindia.gov.in/assets/uploads/notifications/41fbc829-4546-4693-8eed-4cb4b59c0cd1.pdf | Qualifying scores, aggregation | Same | Read (structure only; same limits) |
| EXT-13 | Hopkins, How to Interpret Changes in an Athletic Performance Test, Sportscience 8, 2004 https://sportsci.org/jour/04/wghtests.pdf | Smallest worthwhile change, typical error | PDF holds the abstract and introduction, both read; its Sept 2011 and Feb 2018 notes say it was partly updated or outdated | Read (abstract and introduction only) |
| EXT-14 | Till et al., Enhancing the Evaluation and Interpretation of Fitness Testing Data within Youth Athletes, Strength and Conditioning Journal 40(5), 2018 (accepted version, Leeds Beckett repository) | Age and maturity comparison | Read in full | Read; method shown on hypothetical data |
| EXT-15 | Hand vs electronic 40-yard timing study https://pubmed.ncbi.nlm.nih.gov/20072055/ | Timing method comparability | Search summary | Snippet |
| EXT-16 | AthleteMonitoring help, support.en.athletemonitoring.com articles 13000084025, 13000084028, 13000009419, 13000070230, 13000084859, 13000010562, 13000092622 | Test fields, batteries, standards, restrictions, grading | Fetched 2026-11-29, summarised by a fetch agent; article 13000105236 returned 404 | Read (via fetch summary; vendor documentation) |
| EXT-17 | https://www.athletemonitoring.com/sport-testing-assessment/ | Testing module claims | Same | Read (marketing) |
| EXT-18 | Kitman Labs: /blog/league-wide-benchmark-testing/, /platform/performance-medicine/, /gb/platform/performance-optimisation/ | Benchmarks, medical screening | Same | Read (vendor marketing) |
| EXT-19 | Teamworks AMS help (help.teamworks.com/ams: create-a-form, performance-history, SMHAT-1) | Forms, standards, restrictions | Search summaries; pages returned an empty shell | Snippet |
| EXT-20 | https://valdperformance.com/news/not-all-norms-are-created-equal (updated 2026-06-08) | Norm construction | Fetch summary; support.vald.com returned 403; groups claim from search summary of the VALD Hub page | Read (vendor article); groups: Snippet |
| EXT-21 | https://assesspro-web.atium.in/ | School assessment product; Indian norms claim from a search summary | Fetch summary; atiumsports.com/features returned no content | Read (marketing); Indian norms: Snippet |
| EXT-22 | https://www.outputsports.com/ | Categories, norms | Fetch summary | Read (marketing) |
| EXT-23 | TeamBuildr: /goal-and-standard-setting, /evaluations-performance-testing | Evaluations, goals | Fetch summary | Read (marketing) |
| EXT-24 | Fit India, Fitness Protocols and Guidelines for 5-18 Years, v1 https://fitindia.gov.in/public/pdf/Fitness%20Protocols%20for%20Age%2005-18%20Years%20v1%20(English).pdf | Default tests, school batteries | Text extracted 2026-11-29; battery list and test descriptions (pages 17-28) read | Read in part; benchmark values not checked; publication date not checked |
| EXT-25 | Fit India, Fitness Protocols and Guidelines for 18-65 Years, v1 https://fitindia.gov.in/public/pdf/Fitness%20Protocols%20for%20Age%2018-65%20Years%20v1%20(English).pdf | Default tests, adult battery | Same; component list and test descriptions (pages 14-24) read | Read in part; same limits |
| EXT-26 | NCSA and NCSF material on agility, change of direction and test components | Quality list | Search summaries | Snippet |
| EXT-27 | Y-Balance Test Kit trademark mention (Functional Movement Systems), from a research article | Default exclusions | Search summary | Snippet; licence terms not checked |
| EXT-28 | AthleteMonitoring help articles 5000547168 (user types, modified 2022) and 13000105234 (data access, modified 2024) | Medical and role separation | Fetch summary 2026-11-29; article 13000046928 returned 404 | Read (via fetch summary); the two differ on some roles |
| EXT-29 | Kitman Labs /electronic-medical-records-solutions/ and /blog/more-than-a-sports-emr/ | Medical as a solution, access, rehab | Fetch summary | Read (vendor marketing) |
| EXT-30 | https://explore.teamworks.com/teamworks-sports-emr (footer 2024); search summaries on restriction policies | AMS and EMR presentation | Fetch summary; restriction policies from search summary | Read (marketing); restriction policies: Snippet |
| EXT-31 | Stamatis et al., mental health screening and mental performance in collegiate sport, Discover Mental Health, 2026, https://pmc.ncbi.nlm.nih.gov/articles/PMC13661828 | Access model for psychology data | Fetch summary, partly truncated | Read in part; perspective article, not validated |
| EXT-32 | Web search on ISAK anthropometry profiles; results included https://www.ais.gov.au/performance-support/anthropometry and https://www.leedsbeckett.ac.uk/carnegie-school-of-sport/health-and-performance-hub/isak-body-composition-assessment-courses/ | A restricted and a full profile exist, covering skinfolds, girths and breadths | Snippet (search summary; pages not opened; site lists came from unofficial copies) |
| EXT-33 | Reardon et al., IOC consensus statement on mental health in elite athletes, BJSM 2019 (copy: https://www.psychiatry.wisc.edu/wp-content/uploads/2023/10/2019-Mental-health-in-elite-athletes-International-Olympic-Committee-consensus-statement-2019.pdf) | Emergency action plan, confidentiality as barrier, screening after injury | Read (full text via PDF copy, 2026-12-03) |
| EXT-34 | Gouttebarge et al., IOC SMHAT-1 and SMHRT-1, https://pmc.ncbi.nlm.nih.gov/articles/PMC7788187 | Screening steps, cut-offs, ages 16+, who administers, licence terms, timing | Read (2026-12-03) |
| EXT-35 | Blueprint help article on SMHAT-1, https://ebchelp.blueprint.ai/en/articles/9588861-sport-mental-health-assessment-tool-1-smhat-1 | Severity bands, PHQ/GAD notice, APSQ misses cases | Read (vendor help page) |
| EXT-36 | ThePrint/PTI, SAI athlete wellbeing policy, 20 June 2026, https://theprint.in/sport/there-should-be-zero-stigma-around-mental-health-sports-minister-unveils-athlete-wellbeing-policy/2965365/ | Mandatory induction screening, counsellors | Read (news); SAI policy PDF itself not read (TLS failure) |
| EXT-37 | Fox Mandal, SAI Athlete Psychological Wellbeing and Support Framework, https://foxmandal.in/news/sai-introduces-athlete-psychological-wellbeing-and-support-framework/ | Dual-layer screening, counsellor panels, Regional Director escalation, POCSO training | Read (law-firm summary) |
| EXT-38 | NSNIS Patiala Department of Sports Psychology, https://nsnis.org/sports-sciences/department-of-sports-psychology | Current SAI practice; reports discussed with players and coaches | Read |
| EXT-39 | AIS Mental Health Referral Network, https://ais.gov.au/MHRN | Self-referral, consent-only sharing, safety exception | Read |
| EXT-40 | AIS AMS help articles on SMHAT-1 (support.sportsintel.ausport.gov.au articles 15082268564623, 16401857436303) | SMHAT-1 module, critical alert, consult sharing, licensed-only | Snippet (403) |
| EXT-41 | Teamworks/Smartabase help article 26148671393172 | SMHAT-1 module on request | Snippet |
| EXT-42 | Sharpen DTX integrated clinical triage white paper (emhicglobal.com) | Risk item to clinician alert, same-day safety plan | Read (vendor white paper) |
| EXT-43 | Feddersen et al. 2022, JASP, psychologists and the Premier League PMA, https://researchonline.ljmu.ac.uk/18184 | Access opacity; note volume used to judge psychologists | Read |
| EXT-44 | IOC Mental Health in Elite Athletes Toolkit (FIS-hosted copy; exact URL not recorded) | MHEAP, minors' guardian contact policy, consent before involving entourage | Read via research agent; URL to be recorded |
| EXT-45 | Mental Healthcare Act 2017 s.23, https://www.advocatekhoj.com/library/bareacts/mentalhealthcare/23.php | Confidentiality and its exceptions | Read |
| EXT-46 | CMHLP, MHCA key terms, https://cmhlp.org/wp-content/uploads/2021/06/MHCA-Key-Terms-Definitions.pdf | Mental health professional, clinical psychologist, minor | Read |
| EXT-47 | DPDP Rule 10 and Fourth Schedule, https://dpdpa.com/dpdparules/rule10.html, https://www.dpdpa.com/schedule/schedule4.html | Verifiable parental consent; healthcare and education exemptions | Read (unofficial site; verify against gazette) |
| EXT-48 | DPDP Act s.9 (https://dpdpa.com/dpdpa2023/chapter-2/section9.html); DSCI FAQ on children's data | Behavioural monitoring ban; commencement around 13 May 2027 | Snippet |
| EXT-49 | POCSO s.19, s.21; Supreme Court 2026 (LiveLaw 2026 SC 659; India Legal Live) | Mandatory reporting; no internal inquiry before reporting | Snippet |
| EXT-50 | National Sports Governance Act 2025, https://www.indiacode.nic.in/bitstream/123456789/22045/1/a202525.pdf | Safe Sport policy for minors | Snippet (text not read) |
| EXT-51 | APA Record Keeping Guidelines, https://www.apa.org/practice/guidelines/record-keeping | Retention 7 yrs adult / majority + 3 | Snippet (page did not load); US guidance |
| EXT-52 | NCAA Mental Health Best Practices, https://www.ncaa.org/sports/2016/5/2/mental-health-best-practices.aspx | Licensed provider for evaluation | Snippet |
| EXT-53 | PHQ-9, PHQ-A, GAD-7 licence and Hindi versions (hhs.nd.gov PDF; hub.salford.ac.uk; PMC5761030; AAFP 2019; Mendeley jfypy7x7nb) | Free use, cut-offs, Hindi availability, item 9 | Snippet |
| EXT-54 | WEMWBS commercial licence and translations (warwick.ac.uk) | Paid licence; Hindi version; 11+ | Snippet |
| EXT-55 | Performance instruments: ABQ (PMC9377218), SAS-2 (Bath), SMTQ (Hogrefe), TOPS (Bangor), PSIS, ACSI-28, CSAI-2R, LEAF-Q | Ages, items, validity | Snippet; licences unknown |
| EXT-56 | Tele-MANAS, https://findahelpline.com/organizations/tele-manas | Crisis line 14416 / 1800-891-4416 | Snippet; verify on government site |
| EXT-57 | SAI psychologist job post 2023 (psychologs.com); Rajya Sabha answer 2022 on NCOE psychologists | Staffing; no RCI licence required | Read (post) / Snippet (RS answer) |
| EXT-58 | HPSNZ EHR user guide, bookdown.org/hpsnz/ehr_user_guide | Discipline-tiered notes | Snippet (403) |
| EXT-59 | ui-ux-pro-max skill (user-level, local CSV databases: ux-guidelines, products) | UX rules for `psychology_flow.md` v0.2 §7 and §13 | Read (local database, generic guidance, not psychology-specific research) |

## 4. Claims that need verification

| # | Claim | Where it appears | Status |
|---|---|---|---|
| V1 | India's earlier data protection bill (PDPB) was withdrawn and the law is now the DPDP Act 2023; minors' consent must come from a parent or guardian | `build_roadmap` notes, chat | Model knowledge. Verify with legal before any compliance statement |
| V2 | Competitor feature lists (ATIUM, AthleteMonitoring, Smartabase, Kitman) | `market_benchmark_and_gap_analysis.md` | Snippets only. Verify hands-on or from vendor pages before using in sales material |
| V3 | "Wearables are a deal requirement for SAI centres" | INT-01 Why column | Roadmap author's assertion; ask SAI |
| V4 | ACWR and Hooper cut-offs as evidence-based | `wellness_and_rpe.md` | Flagged there as needing SME or literature check |
| V5 | The 20-item list is an official SAI or tender requirement | Gap map doc | Not stated by PM; confirm origin |
| V6 | Finer quality list and athlete field tests DT-20 to DT-46 (selection, qualities, result units) | `assessment_default_library.md` | Model knowledge except test names marked (B)/(R). Verify with a sports scientist and primary protocols before release |
| V7 | MTQ48 is commercial and restricted to licensed users | `psychology_research_and_ideation.md` §2.5 | Model knowledge |
| V8 | SAI Framework content (screening cadence, escalation) beyond news coverage; confidentiality and minors not covered | Same, §2.1 | Policy PDF not read; obtain it |
| V9 | No youth-validated SMHAT-1; PHQ-A swap suitable for under-16 | Same, §2.5 and P-2 | Needs clinical SME |
| V10 | No AMS product offers a content-free "support in place" signal or referral loop closure | Same, §2.3 | Inferred from absence of public docs |
| V11 | Licences for ABQ, SAS-2, SMTQ, CSAI-2R, TOPS, ACSI-28 | Same, §2.5 | Unknown; get written permission |

## 5. How to add a source
1. Add a row here with the next ID and an honest reliability label.
2. Cite the ID at the end of the md in a "Sources" section (ID plus a few words of where it was used).
3. If a claim comes only from model knowledge, put it in section 4 until verified.
