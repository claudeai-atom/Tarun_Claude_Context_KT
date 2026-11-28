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

## 2. PM statements and decisions

| ID | Statement | Date | Notes |
|---|---|---|---|
| PM-01 | Buyer is primarily SAI High Performance Centres, then state sports departments | 2026-11-24 | |
| PM-02 | Monitoring-first accepted; roadmap Phases per sheet | 2026-11-24 | |
| PM-03 | Venues stay; Rosters created by Admin only; coaches attach to sessions; venue clash is an overridable warning | 2026-11-24 | Team Manager member rights interpreted, not stated |
| PM-04 | 20-item requirement list pasted (items 15 and 16 missing); origin of the list not stated | 2026-11-27 | Not confirmed to be an RFP |
| PM-05 | Guardian removed from all flows until requested | 2026-11-26 | Recorded in INT-04; not witnessed directly |
| PM-06 | PM interned at ATIUM Sports in 2022 | 2026-11-24 | Dated first-hand recall; not a current spec |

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

## 4. Claims that need verification

| # | Claim | Where it appears | Status |
|---|---|---|---|
| V1 | India's earlier data protection bill (PDPB) was withdrawn and the law is now the DPDP Act 2023; minors' consent must come from a parent or guardian | `build_roadmap` notes, chat | Model knowledge. Verify with legal before any compliance statement |
| V2 | Competitor feature lists (ATIUM, AthleteMonitoring, Smartabase, Kitman) | `market_benchmark_and_gap_analysis.md` | Snippets only. Verify hands-on or from vendor pages before using in sales material |
| V3 | "Wearables are a deal requirement for SAI centres" | INT-01 Why column | Roadmap author's assertion; ask SAI |
| V4 | ACWR and Hooper cut-offs as evidence-based | `wellness_and_rpe.md` | Flagged there as needing SME or literature check |
| V5 | The 20-item list is an official SAI or tender requirement | Gap map doc | Not stated by PM; confirm origin |

## 5. How to add a source
1. Add a row here with the next ID and an honest reliability label.
2. Cite the ID at the end of the md in a "Sources" section (ID plus a few words of where it was used).
3. If a claim comes only from model knowledge, put it in section 4 until verified.
