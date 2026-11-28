# Graph Report - .  (2026-10-16)

## Corpus Check
- 90 files · ~269,293 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 576 nodes · 759 edges · 45 communities (34 shown, 11 thin omitted)
- Extraction: 87% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- AMS Access & Calendar
- TMS Sports Library Flow
- TMS Brackets & BMS Link
- GMS Team Prep & Scope
- Bracket Byes & Draws
- AMS Scheduling & BMS Conflicts
- BMS IDs & Policy PRD
- Dataset Musts & Draw Templates
- AMS Attendance Lifecycle
- GMS Scope Hierarchy
- Squad & Team Trials
- MCD Segment Fit
- RR Tiebreakers
- BMS Cancellation Policy
- Bulk Import & Library Rules
- Capacity & Buffer Policy
- Churn & Risk Classes
- Ticketing & RBAC
- TMS Data Vision
- TMS Sports Library PRD
- Platform Access Concepts
- Axis Legality Matrix
- ATOM PM Agent & Milestones
- Priority Tracker Sheets
- Sport Taxonomy Cascade
- State Public Page
- Decision Log & Escalation
- Scoring Axes
- Slack & Priority Board
- Risk Register
- Intake & Priority Score
- Cross-Module Risk
- Reviewer Agents
- MCD Funnel Vision
- Invitations
- Memory Principles
- GMS Long List Handoff
- Public Visibility Toggle
- Misc: ATOM (Unified Sports Ecosystem
- Misc: Default Project
- Misc: Event Project
- Misc: Master Admin
- Misc: Task
- Misc: ATOM Backlog (document)
- Misc: PR4 Cancelling is never blocke

## God Nodes (most connected - your core abstractions)
1. `Sports Library (GMS master data)` - 21 edges
2. `AMS Access, Scope & Ownership PRD (V2)` - 16 edges
3. `TMS (Tournament Management System)` - 14 edges
4. `AMS RBAC PRD (V1)` - 12 edges
5. `Bronze Medal Match` - 12 edges
6. `Elimination engine` - 12 edges
7. `AMS (Athlete Management System)` - 11 edges
8. `AMS Attendance PRD (V1)` - 11 edges
9. `Double Elimination format` - 11 edges
10. `Elimination failure-mode matrix` - 11 edges

## Surprising Connections (you probably didn't know these)
- `BMS roles: Venue Manager, Admin, Super Admin` --semantically_similar_to--> `AMS RBAC PRD (V1)`  [INFERRED] [semantically similar]
  BMS/bms-slot-management-research/Book&Play V2(Tarun).md → AMS/module_ams_rbac_prd_section.md
- `Cluster/Venue scope model (granted, never earned)` --semantically_similar_to--> `P1 Capability comes from a grant, never from org type`  [INFERRED] [semantically similar]
  BMS/module_bms_rbac_prd_section.md → GMS and market/module_gms_team_prep_org_permission_prd.md
- `Central Sports Cerebrum (CSC)` --conceptually_related_to--> `BMS (Booking Management System)`  [AMBIGUOUS]
  .claude/agents/csc-steward.md → BMS/module_bms.md
- `Session lock rule (date-based, Phase 1 interim)` --semantically_similar_to--> `Delete slot with bookings (disable recommended)`  [INFERRED] [semantically similar]
  AMS/module_ams_training_program_lifecycle.md → BMS/bms-slot-management-research/failure-mode-flows.md
- `End-date edit removing booked instances` --semantically_similar_to--> `Ongoing program shrink floor`  [INFERRED] [semantically similar]
  BMS/bms-slot-management-research/failure-mode-flows.md → AMS/module_ams_training_program_lifecycle.md

## Hyperedges (group relationships)
- **AMS access-control PRD stack (scope, RBAC, attendance reporting)** — ams_module_ams_access_scope_ownership_prd_section, ams_module_ams_rbac_prd_section_prd_section, ams_module_ams_attendance_reporting_prd_section, ams_module_ams_attendance_prd_section [EXTRACTED 0.95]
- **BMS slot failure handling (overlap, end-date, delete, concurrency, bulk)** — bms_bms_slot_management_research_failure_mode_flows_creation_conflict, bms_bms_slot_management_research_failure_mode_flows_end_date_edit_risk, bms_bms_slot_management_research_failure_mode_flows_delete_with_bookings, bms_slot_management_research_failure_mode_flows_multi_admin_concurrency, bms_bms_slot_management_research_failure_mode_flows_bulk_edit_dry_run [EXTRACTED 0.95]
- **MCD Mini League recruitment funnel analysis** — claude_agent_memory_gtm_strategist_project_mcd_mini_league_mcd_delhi_mini_league, claude_agent_memory_gtm_strategist_icp_mcd_mini_league_segments_segment_fit_analysis, claude_agent_memory_gtm_strategist_risks_mcd_mini_league_funnel_funnel_risks [EXTRACTED 0.95]
- **BMS policy-snapshot to refund pipeline** — bms_module_bms_policy_refund_prd_section_forward_only_policy, bms_module_bms_policy_refund_prd_section_refund_formula, bms_module_bms_policy_refund_prd_section_refund_lifecycle, bms_prompt_bms_cancellation_refund_flow_refund_request_entity [INFERRED 0.85]
- **Team Prep subtractive delegation permission model** — gms_and_market_module_gms_team_prep_org_permission_prd_capability_from_grant, gms_and_market_module_gms_team_prep_org_permission_prd_resource_action_grid, gms_and_market_module_gms_team_prep_org_permission_prd_non_delegable, gms_and_market_module_gms_team_prep_org_permission_prd_grant_before_credential [INFERRED 0.85]
- **BMS cancellation/refund build-prompt family** — bms_prompt_bms_cancellation_refund_flow, bms_prompt_bms_cancellation_refund_flow_scratch, bms_prompt_bms_cancellation_refund_flow_v0_frontend [EXTRACTED 1.00]
- **Bye handling across Elimination, Round Robin and implementation** — tms_module_tms_format_elimination_bye_slot_property, tms_module_tms_format_round_robin_bye_positions_rrb8, tms_module_tms_seed_placement_implementation_byes_as_match_rows, tms_module_tms_elimination_publish_flow_ux_bye_match_screen [INFERRED 0.75]
- **Nature, Template and snapshot freeze point chain** — tms_module_tms_scoring_freeze_point, tms_module_tms_scoring_templates_freeze_point, tms_module_tms_data_taxonomy_and_prediction_snapshot, tms_module_tms_sports_library_flow_freeze_rule [INFERRED 0.85]
- **Sports Library authoring to tournament consumption chain** — tms_module_tms_sports_library_sports_library, tms_module_tms_scoring_axis_guardrails_legality_matrix, tms_module_tms_sport_taxonomy_cascade_cascade, tms_module_tms_scoring_templates_template_library, tms_module_tms_scoring_scoring_nature [INFERRED 0.85]
- **TMS Base44 prompt phase chain (RR/Elim > Scoring > Templates > Athletics/Field > Heats)** — tms_prompt_tms_round_robin_base44, tms_prompt_tms_scoring_base44, tms_prompt_tms_scoring_templates_base44, tms_prompt_tms_athletics_field_format_base44, tms_prompt_tms_field_format_heats_base44 [EXTRACTED 0.95]
- **Scoring Template Library phases T1-T4** — tms_prompt_tms_scoring_templates_base44, tms_prompt_tms_axis_guardrails_base44, tms_prompt_tms_template_library_nature_keyed_base44, tms_prompt_tms_template_creation_stepper_base44 [EXTRACTED 0.95]
- **Ticketing module and RBAC documents** — ticketing_module_ticketing, ticketing_module_ticketing_rbac, ticketing_module_ticketing_rbac_prd_section [EXTRACTED 0.90]
- **District representation dashboard components** — gms_and_market_team_preparation_data_district_map, gms_and_market_team_preparation_data_overview_panel, gms_and_market_team_preparation_data_sport_breakdown_chart, gms_and_market_team_preparation_data_sport_breakdown_panel [INFERRED 0.85]
- **Five Mechanisms Form the Prioritisation Operating Model** — product_ops_prioritization_priority_board_m1_one_intake_one_queue, product_ops_prioritization_priority_board_m2_score_and_hard_date_test, product_ops_prioritization_priority_board_m3_published_capacity_buffer, product_ops_prioritization_priority_board_m4_swap_rule, product_ops_prioritization_priority_board_m5_risks_with_triggers [EXTRACTED 1.00]
- **Eight-Sheet Excel Tracker** — product_ops_prioritization_09_formulas_and_setup_intake_sheet, product_ops_prioritization_09_formulas_and_setup_master_backlog_sheet, product_ops_prioritization_09_formulas_and_setup_capacity_ledger_sheet, product_ops_prioritization_09_formulas_and_setup_module_allocation_sheet, product_ops_prioritization_09_formulas_and_setup_risk_register_sheet, product_ops_prioritization_09_formulas_and_setup_dependency_map_sheet, product_ops_prioritization_09_formulas_and_setup_swap_log_sheet, product_ops_prioritization_09_formulas_and_setup_decision_log_sheet [EXTRACTED 1.00]
- **Risk Triggers Derived From Sheet Formulas** — product_ops_prioritization_09_formulas_and_setup_utilisation_flag, product_ops_prioritization_09_formulas_and_setup_churn_flag, product_ops_prioritization_09_formulas_and_setup_dependency_slack, product_ops_prioritization_09_formulas_and_setup_days_open_formula, product_ops_prioritization_priority_board_m5_risks_with_triggers [EXTRACTED 1.00]

## Communities (45 total, 11 thin omitted)

### Community 0 - "AMS Access & Calendar"
Cohesion: 0.05
Nodes (51): Blind cross-org venue conflict check (FR-V4), D11: Calendar as CRUD resource (open), D14: Athlete visibility of peers (open), Default roles Admin/Supervisor/Athlete, Industry Admin scope, Institution Admin scope, P7: Institution scope is own-org only (D1), Organisational ownership (owning_org_id, immutable) (+43 more)

### Community 1 - "TMS Sports Library Flow"
Cohesion: 0.06
Nodes (44): TMS Sports Library Flow v2 (PRD), Event Discipline (ED) creation step, Four-stage flow: Master Admin > Project Config > Registration > Tournament, Freeze point rule, Scoring Nature (Axis A x Axis B), Sport Type (Individual/Pair/Team) and Participants per entry, TMS Stage Architecture, Format list filtered by Scoring Nature (B5 only Field Format) (+36 more)

### Community 2 - "TMS Brackets & BMS Link"
Cohesion: 0.07
Nodes (43): Memory index (TMS/modules), Memory index of module notes, TMS-BMS facility reservation blocking link, Bronze Medal Match, TMS Bronze Medal Match spec, Placement Matches generalization, EC-3/EC-4 inconsistent Semi Final change handling, VAL-BM validations (draw size >=4, not RR) (+35 more)

### Community 3 - "GMS Team Prep & Scope"
Cohesion: 0.06
Nodes (41): Cluster/Venue scope model (granted, never earned), Team Prep / GMS full flow FigJam brief, Team Prep actors (Master Admin, State Admin, Directorate, State Federation, National Stakeholder), Open risks: tenancy, minor consent, maker-checker, permission duplication, Resources (Support Staff) directory entity, FigJam visual grammar (actor lanes, trust-boundary, gated edges), Team Prep Org/Permission Gap Analysis (2026-09-26 meeting), Five root gaps (permission model, org-relationships, utilisation, publish-approval, event-agnostic prep) (+33 more)

### Community 4 - "Bracket Byes & Draws"
Cohesion: 0.08
Nodes (35): Score Payload vs Normalized Outcome, Bye match screen, Byes are bracket-slot property, Draw size (powers of two), Round naming, V1 scope B5 only, TMS Field Format (Leaderboard) spec, Field Format (Leaderboard) (+27 more)

### Community 5 - "AMS Scheduling & BMS Conflicts"
Cohesion: 0.07
Nodes (32): Session detached flag vs pattern stopped status, AMS scheduling prototype extension prompt, Known bug: generated sessions not reaching shared data, SchedulePattern entity (one-to-many under Program), BMS roles: Venue Manager, Admin, Super Admin, conflict_management parent + conflict_impacted_users child tables, V1 double-booking gap and pessimistic locking fix, Hierarchical impact action model (refund/reschedule/skip/mixed) (+24 more)

### Community 6 - "BMS IDs & Policy PRD"
Cohesion: 0.07
Nodes (27): BMS ID Formats Spec, Booking ID (BK-VenueCode-YYMMDD-Seq), Invoice ID (INV/Module/FY/Seq), Invoice generation belongs to Finance/Payment layer, not BMS, Subscription parent/child occurrence IDs, BMS Policy & Refund Management PRD Section, Abuse Cap Protection (count per rolling period), PR5 Automatic refund by default; admin approval only an exception gate (+19 more)

### Community 7 - "Dataset Musts & Draw Templates"
Cohesion: 0.09
Nodes (24): Clean dataset musts M1-M20, Client training musts C1-C10, M15 explicit cohorts for analytics, Data quality score (M20), Fixed LB slot template (seed-aware interleave), Published draws are immutable, Partial Seeding + Shuffle, No Seeding vs Random redundancy (+16 more)

### Community 8 - "AMS Attendance Lifecycle"
Cohesion: 0.14
Nodes (18): AP6: Audit trail is the only control, Marking window never closes, Cancel vs Delete (Upcoming only), Program 4-status model (Upcoming/Ongoing/Completed/Cancelled), Training Program/Session lifecycle rules, Session lock rule (date-based, Phase 1 interim), Ongoing program shrink floor, Zone-level no-overlap rule with buffer (+10 more)

### Community 9 - "GMS Scope Hierarchy"
Cohesion: 0.16
Nodes (17): Budget Tracking, Functional Area (FA), Individual, Industry, Institution, Project, Project Joining Flow, Role (Project) (+9 more)

### Community 10 - "Squad & Team Trials"
Cohesion: 0.15
Nodes (17): Create Squad flow (athlete picker reusing Athlete Listing), Export squad as CSV, Team & Trials Lovable extension prompt, GmsEvent mock data (39th/38th National Games), Send to GMS Event (Long List), Squad (grouping entity), Squad read-only after Sent, Team & Trials tab (+9 more)

### Community 11 - "MCD Segment Fit"
Cohesion: 0.22
Nodes (14): Institutions (schools, academies, CSR, NGOs) strongest fit, MCD Mini League segment fit analysis, Solo coach/individual athlete weakest fit, GTM Strategist Memory Index, Mini League Club Recruitment funnel artifact, Club mandate: 4 rosters + 4 institutional ties, MCD Delhi Mini League (franchise/PPP club-ownership program), Chicken-and-egg institutional-tie gate (+6 more)

### Community 12 - "RR Tiebreakers"
Cohesion: 0.16
Nodes (14): Round Robin tiebreaker cascade, aggregate_tiebreak_rule field, TMS Scoring axis guardrails, N-2 outcome-only tie resolved, Tie-break catalogue by Axis B, Per-metric direction flag, Result entry drawer 7 bodies, Locked RR tiebreak cascade (+6 more)

### Community 13 - "BMS Cancellation Policy"
Cohesion: 0.19
Nodes (13): PR1 Forward-only policy (policy snapshot on booking), Policy Management (cancellation, rescheduling, admin-cancel, ancillary rules), Policy resolution order (Venue then Cluster then none), Immutable policy versioning and history, Build prompt: BMS Cancellation & Refund Flow (Vercel, extend existing), Booking-time cancellation policy snapshot lock-in, refund_request entity and Razorpay pipeline, Build prompt: BMS Cancellation & Refund Flow (from scratch demo) (+5 more)

### Community 14 - "Bulk Import & Library Rules"
Cohesion: 0.18
Nodes (13): Bulk CSV import (planned), Bulk import plan and scalability, Sports Library developer guide, Flow rules F1-F6, Rules to publish (Active), Shared validation engine, Five-step stepper, Sports Library end-to-end flow (v1, superseded) (+5 more)

### Community 15 - "Capacity & Buffer Policy"
Cohesion: 0.18
Nodes (12): Buffer Percentage Policy Dial, Module_Allocation Sheet, Bus Factor Coverage, Invisible Capacity Makes Every Ask Look Free, Four-Week Rollout Plan, Escalating Costs the Requester Nothing, Leadership Mandate for Single Intake and Swap Rule, M3 Published Capacity with a Real Buffer (+4 more)

### Community 16 - "Churn & Risk Classes"
Cohesion: 0.18
Nodes (12): Churn Flag (Times Reprioritised), Risk Class Validation List (R1-R7), R1 Priority Conflict, R2 Capacity Overcommitment, R3 Key-Person Unavailability, R7 Quality Debt from Churn, Reprioritisation Rate, RSK-001 Competing Urgent Asks on One PO (+4 more)

### Community 17 - "Ticketing & RBAC"
Cohesion: 0.20
Nodes (11): Ticketing System module, BMS and Ticketing are not integrated, Ticketing entity hierarchy (Project>Event>Venue>...>Scan Log), QR ticket validation engine, Ticketing RBAC Design V2 (superseded exploration), Permissions as primitives, roles as templates, Ticketing RBAC PRD section (authoritative), Default roles Admin and Event Manager (non-manipulable) (+3 more)

### Community 18 - "TMS Data Vision"
Cohesion: 0.22
Nodes (11): Agentic AI as interface layer only, Three dataset layers raw/normalized/cross-sport, TMS data taxonomy and prediction vision, P1: GMS masters the shape, TMS configures the numbers, Talent identification prediction vision, Governing principles P1-P7, Reinforcement learning not core fit, Tournament Event Discipline snapshot (ML grain) (+3 more)

### Community 19 - "TMS Sports Library PRD"
Cohesion: 0.20
Nodes (11): Age Group mandatory dimension, TMS Sports Library PRD, ED code auto-generated, Master Admin Sports Library panel, Mixed is a Gender value only, Officiating step parked, Sports Library owns sport metadata; TMS only consumes, Participants per Entry (+3 more)

### Community 20 - "Platform Access Concepts"
Cohesion: 0.22
Nodes (10): ABAC, AMS (Athlete Management System), Module (ATOM), PBAC, Pro Membership, RBAC, Service (module-surfaced), TMS (Tournament Management System) (+2 more)

### Community 21 - "Axis Legality Matrix"
Cohesion: 0.22
Nodes (10): B6 parent Axis A moot, Axis A x B legality matrix, LOCK G-1 A7 and B7 mutual exclusion, LOCK G-2 B4 A3-only, TMS never renders axis picker, Template Setup flow, Scoring Nature ownership problem, Sport default + ED declaration (+2 more)

### Community 22 - "ATOM PM Agent & Milestones"
Cohesion: 0.28
Nodes (9): ATOM CLAUDE.md (project guidance), ATOM Product Manager Agent, ATOM Project Instructions (one-time atom-context.md generation), ATOM Ideation README, Research: How Jira and PMS Platforms Manage Progress via Milestones, Jira Milestone Modeling (Version/Release, custom issue type, Advanced Roadmaps), Linear Native Milestone Entity Model, Milestone as Zero-Duration Progress Checkpoint (+1 more)

### Community 23 - "Priority Tracker Sheets"
Cohesion: 0.33
Nodes (9): Weekly Blocked-Ownership Integrity Check, Capacity_Ledger Sheet, Cross-Sheet Integrity Lookups, Dependency_Map Sheet, Master_Backlog Sheet, Swap_Log Sheet, Utilisation OVER / AT RISK Flag, Prioritisation Workbook Setup (+1 more)

### Community 24 - "Sport Taxonomy Cascade"
Cohesion: 0.22
Nodes (9): Sport taxonomy cascade, Sport Category differs per sport, Configure Scoring step, TMS sport taxonomy cascade, Gender self-contradiction resolved, Cascade repeats per Event Discipline, Sport Discipline dropped as step, Sport locks on first ED (+1 more)

### Community 25 - "State Public Page"
Cohesion: 0.32
Nodes (8): Aggregate-only public metrics pattern, Athlete Representation By District section, Meghalaya district choropleth map (13 districts), Overview panel (1,619 athletes, 13 districts, 28 sports, district list), Sport-wise stacked bar chart colored by district, Sport Breakdown panel with All Sports filter, Team Meghalaya Success Stories section, Team Preparation public page (39th National Games Meghalaya 2027)

### Community 26 - "Decision Log & Escalation"
Cohesion: 0.29
Nodes (8): Decision Days Open Formula, Decision_Log Sheet, Blocked Work Looks Like Deprioritised Work, Escalation Call (On Trigger, 48h), The Escalation Ladder, Median Decision Age, Prioritisation Forum (Fortnightly), R5 Decision Latency

### Community 27 - "Scoring Axes"
Cohesion: 0.33
Nodes (7): Axis A (what is measured), Axis B (how values compose), Derived properties from nature, TMS Scoring (nature-first), Nature-first restart, Scoring Nature, Scoring Nature derived logic

### Community 28 - "Slack & Priority Board"
Cohesion: 0.33
Nodes (6): Dependency Slack and Negative-Slack Condition, Cross-Module Surprises, Hard-Date Claim Accuracy, PO Sync (Weekly), Khelo Tech Priority Board, Six Success Measures

### Community 29 - "Risk Register"
Cohesion: 0.40
Nodes (6): Exposure Tier and Review Cadence, Risk_Register Sheet, Severity = Likelihood x Impact, M5 Risks with Triggers, Not Adjectives, Risk Review (Monthly), Tracker Drift Discipline Note

### Community 30 - "Intake & Priority Score"
Cohesion: 0.40
Nodes (6): Hard-Date-First Ranking Rule, Intake Sheet, Priority Score Formula, M1 One Intake, One Queue, M2 Score and Hard-Date Test, Urgency Is Never Compared

### Community 31 - "Cross-Module Risk"
Cohesion: 0.50
Nodes (5): ATOM Platform, R4 Cross-Module Dependency, RSK-004 Platform RBAC Decision Unresolved, RSK-005 Shared Entities Create Invisible Coupling, Cross-Module Dependencies Slip Silently

### Community 32 - "Reviewer Agents"
Cohesion: 0.83
Nodes (4): Growth Marketing Advisor Agent, SportsTech Reviewer Agent, SportsTech Platform Module Catalog (ATOM, TMS, GMS, AMS, FMS, BMS, Ticketing, USP, RBAC, Payments, Notifications, Reports), UI/UX Reviewer Agent

### Community 33 - "MCD Funnel Vision"
Cohesion: 0.67
Nodes (4): SITDS Founder Vision and MCD GTM context, Four-institution tie mandate (chicken-and-egg funnel leak), MCD Delhi Mini League, SITDS club owner panel and single-operator principle

## Ambiguous Edges - Review These
- `Central Sports Cerebrum (CSC)` → `BMS (Booking Management System)`  [AMBIGUOUS]
  .claude/agents/csc-steward.md · relation: conceptually_related_to
- `AMS does NOT own users (ATOM boundary)` → `Blind cross-org venue conflict check (FR-V4)`  [AMBIGUOUS]
  AMS/module_ams_access_scope_ownership.md · relation: conceptually_related_to

## Knowledge Gaps
- **167 isolated node(s):** `ATOM Project Instructions (one-time atom-context.md generation)`, `User Profile: Tarun Uniyal (APM, Khelo Tech)`, `Milestone as Zero-Duration Progress Checkpoint`, `Jira Milestone Modeling (Version/Release, custom issue type, Advanced Roadmaps)`, `Linear Native Milestone Entity Model` (+162 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `Central Sports Cerebrum (CSC)` and `BMS (Booking Management System)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `AMS does NOT own users (ATOM boundary)` and `Blind cross-org venue conflict check (FR-V4)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **Why does `Sports Library (GMS master data)` connect `TMS Sports Library PRD` to `TMS Brackets & BMS Link`, `RR Tiebreakers`, `Bulk Import & Library Rules`, `TMS Data Vision`, `Axis Legality Matrix`, `Sport Taxonomy Cascade`, `Scoring Axes`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Why does `TMS (Tournament Management System)` connect `TMS Brackets & BMS Link` to `Bracket Byes & Draws`, `Dataset Musts & Draw Templates`, `TMS Sports Library PRD`, `Sport Taxonomy Cascade`, `Scoring Axes`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Why does `Elimination engine` connect `TMS Brackets & BMS Link` to `Bracket Byes & Draws`, `Dataset Musts & Draw Templates`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AMS RBAC PRD (V1)` (e.g. with `BMS roles: Venue Manager, Admin, Super Admin` and `Subscription-scoped tiers vs org-scoped RBAC tension`) actually correct?**
  _`AMS RBAC PRD (V1)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ATOM Project Instructions (one-time atom-context.md generation)`, `Module Knowledge Separation Principle`, `User Profile: Tarun Uniyal (APM, Khelo Tech)` to the rest of the system?**
  _191 weakly-connected nodes found - possible documentation gaps or missing edges._