# Standalone AMS

Separate product (own identity, onboarding, orgs, RBAC), integrated with ATOM only later. Target: High Performance Centres (multi-sport, all ages, both genders).

**Scope rule:** work happens here only when the PM says "Standalone AMS". Otherwise "AMS" means ATOM's AMS (`../AMS/`). Do not mix the two; do not assume ATOM onboarding/identity exists here.

Source roadmap: Google Sheet "AMS Roadmap" (id 1ZdKa3JGtnVPlqOwfijsDiXl_kJ3cGAaWTF4j0X5H5yg), ATOM-aligned, used as reference only.

## Files
- `onboarding_and_rbac.md` — locked decisions, role catalog (12 roles), onboarding flows, RBAC matrix, open points.
- `import_design.md` — v0.1 (2026-11-24): staff + athlete templates, validation, duplicates/cross-org, invite lifecycle, error catalogue, 7 open points (O-I1..O-I7).
- `training_and_attendance.md` — v0.1 (2026-11-24): Programme/Pattern/Session/Attendance adapted from ATOM-era decisions + HPC additions (session types, Approved Leave, Medically Unavailable, athlete clash warning, leave flow, optional RPE load); open points O-T1..O-T9.
- `athlete_lifecycle_flow.md` — v0.1 (2026-11-24): 9-stage HPC athlete lifecycle map + detailed Plan/Train (Programme & Session) flow with availability-derived attendance; open points O-L1..O-L6.
- `2026-11-24-ams-medical-and-injury-cli-context-v1.md` — Shrey's Medical & Injury module context (reviewed; 3 blockers open).
- `centre_setup_flow.md` — v0.2 (2026-11-24): Venues (overridable clash = "Shared venue" tag), Rosters (Admin creates), coaches on sessions not athletes, set-up readiness gate; open points O-S2..O-S8.
- `dashboards_admin_coach.md` — v0.1 (2026-11-24): Admin (12 widgets), Coach (8), Team Manager (4) dashboards, metric definitions, defaults; closes roadmap P1 "Basic performance dashboard"; open points D1..D7.
- `market_benchmark_and_gap_analysis.md` — v0.1 (2026-11-24): ATIUM + AthleteMonitoring + Smartabase/Kitman benchmark, 9 market pillars, gap vs roadmap, proposed monitoring-first re-sequencing; open points B-1..B-6.
- `athlete_journey_reference.md` — v0.1 (2026-11-25): living research/reference doc: real HPC journey, stakeholder profiles, journey requirements JR-1..20, sources, competitors, SME/PM feedback log.
- `wellness_and_rpe.md` — v0.2 (2026-11-25): athlete-level daily Hooper check (athlete self-entry, morning notification, Rosters only group the heatmap), coach-entered session RPE and load, baseline signals; open points O-W1..O-W16.
- `readiness_board.md` — v0.1 (2026-11-25): coach morning board: availability chip kept separate from advisory readiness signal (In range/Deviating/Marked deviation/Insufficient data), explainable rules, acknowledgement, daily snapshots, alert event hooks; open points O-R1..O-R12.
- `alerts_and_notifications.md` — **ON HOLD** v0.1 (2026-11-25): monitoring alert catalogue A1-A9 (morning digest, pre-session prompt, Admin escalation), recipient routing for session-attached coaches, neutral templates, alert log; athlete notifications N1-N5; open points O-A1..O-A12.
- `injury_and_return_to_play.md` — v0.2 (2026-11-25, PM accepted B1-B3, RTP in Phase 1, Medic and Physio both kept; change log with reasons in section 0): adopts Shrey's injury module, resolves blockers B1-B3, one morning check with injury block, designs staged Return Plan (Medic-owned, delegated progression, return period, no auto-advance); open points O-M1..O-M14.
- `medical_roles_and_responsibilities.md` — v0.3 (2026-11-25): **PM: keep both Medic and Physio; responsibilities defined.** Conflict list K1-K9, decision-rights matrix, staffing models M1-M4, concern handling, scenarios; Medic-only was tried and reversed. Delegated progression still on hold; open points O-P1..O-P11.

- `epic_feature_story_journey_map.csv` — v0.1 (2026-11-27): 90 user stories mapped to epic, feature, stakeholders, journey stage, priority, dev wave, spec depth and source spec; opens in Excel or Google Sheets.
- `build_roadmap_4day.md` — v0.2 (2026-11-27): all epics and stakeholders by journey stage, spec depth A/B/C/0, 4-day product and dev tracks.

- `sources_register.md` — v0.1 (2026-11-27): every source with how it was read and how far to trust it (Read / Snippet / PM / Model), PM statements, and a list of claims still to verify. **Rule: every new md ends with a Sources section citing these IDs.**

### Sports Science Library (folder `Sports Science Library/`, PM-10)
Module for tests, test batteries, benchmarks, testing rounds, results and rankings; sidebar label and parent. Older entries in this folder call it Assessments.
- `FRS_sports_science_library.md` — v1.15 draft (2026-11-29; PM-12 medical tests deprioritised; PM-13 Remove and restrict; PM-14 Rehab session type, confirmation removed; PM-15 unusual-result check; PM-16 result entry improvements; PM-18 performance overview rules; PM-19 athlete view, phone chart, baseline; PM-20 graphs and quality radar; PM-21 radar scale; PM-22 ranking rules and date of birth; PM-23 age groups; PM-24 athlete ranking views; PM-26 set-up rules, centre benchmarks for built-in tests; PM-28 import template, correction requests, export; PM-29 remaining screen decisions): **build requirements, read this first**: sidebar, SSL- requirement IDs, three separate testing areas, rehabilitation rule, past results import, permissions, 123 acceptance tests, defaults S1-S56 (S23, S24, S27 removed or resolved), Flow 1 changes.
- `screens_sports_science_library.md` — v0.14 (2026-11-29; review log: Review 1 result entry, complete, RV-01..09 closed; Review 2 athlete performance, complete, AP-01..08 closed; Review 3 rankings, complete, RK-01..08 closed; Review 4 set-up screens, complete, SU-08 content to write; Review 5 remaining screens, RS-01..06 closed, RS-07 to confirm, RS-08 open): screen-by-screen specification for staff, athlete and linked screens, mapped to SSL- requirements; UI proposals U14-U16 (U1-U13 resolved or confirmed).
- `review_test_assessment_flow.md` — v0.1 (2026-11-29): review of Shrey's Test and Assessment Flow (27 Nov, in `Shrey's  files/`) against Flow 1: blockers AR-B1..B8, major issues AR-M1..M11, release scope, 7 PM decisions pending.
- `assessment_foundation.md` — v0.1 (2026-11-29): **base for assessments and benchmarks** (Shrey's draft is research input only): terms, real-case test, result and benchmark model, data map, data classes, outline flow with testing rounds; decisions AF-1..AF-8 pending. Its release scope and benchmark rules supersede the recommendations in the review above.
- `assessment_competitor_review.md` — v0.1 (2026-11-29): how similar products organise tests and benchmarks (public pages only, no demos); proposed five-label test classification and foundation changes C1-C3; open items AC-1..AC-5.
- `assessment_default_library.md` — v0.2 (2026-11-29; PM-09: Set 1 approved to build in with system default settings in 3A; Set 2 still draft): PM-07 decisions (five labels; medical and psychology separate); proposed quality list (16 groups); default tests: 15 source-backed from Fit India (S) and 27 drafts to verify (D); starter batteries; no default benchmarks; open items DL-1..DL-6.
- `assessment_flows.md` — v0.3 (2026-11-29; PM-08 and PM-09: late test add, 7-day window, athlete benchmark levels, per-test and overall rankings, athlete limited ranking view, My Rosters, battery builder, all results on profile): detailed flows for set-up (athlete sport profile, tests, batteries, benchmark sets), scheduling (rounds, sessions, changes), recording (entry, CSV, window, safety), check and publish (partial publish, corrections, voids), and the athlete Performance tab with time-based charts (text layouts); rankings and session results view; walk-through checks FW-01..30; open decisions FL-Q1, Q6..Q8, Q10a..Q16.

## Next
- Import screen spec (upload → preview → result) or Admin dashboard, then other role dashboards.
- Role dashboards (Admin, Coach, Athlete first).
- Parked: O9 guardian dashboard / age-18 transition. Open: legal check on minor self-consent (DPDP).
