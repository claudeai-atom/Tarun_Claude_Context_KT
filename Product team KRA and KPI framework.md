# Product Team KRA / KPI Framework

Version 1.1 (draft), 2026-10-30. Owner: Product Manager. Companion files: `Product review checklists (spec and design).md`, `Product tracking fields and logs.md`.
Team: 2 APMs (Abhijeet, Tarun), 2 Senior Product Associates (Shrey, Shail), 5 Product Designers (4 named in the org chart: Ashutosh, Ayush, Riyanka, Shivangi). Plus 1 intern (Harsh), not covered here.

## 1. Design principles

- **Purpose:** formal half-yearly appraisal (rating drives promotion and pay) plus growth. A monthly scorecard keeps the half-year review free of surprises.
- **Structure:** KPIs belong to the person, not the module. The org chart gives each person a primary module set, but work moves: designers cover for each other, take new modules, and several managers can work on one product. Section 2A sets the rules for this.
- **Weighting:** 70% output and quality, 30% outcome. Adoption is not tracked yet, so the outcome half uses client satisfaction (state sports departments, National Games bodies) and release defects. Outcome weight moves up as modules go live (see section 8).
- **Data:** mostly manual today. Every KPI below names a source that can be kept in one shared sheet. Nothing needs analytics tooling on day one.
- **Pair every speed metric with a quality metric.** On-time delivery is never scored alone. It is scored alongside rework or defects, so nobody games it.
- **Rating scale:** 1 Below, 2 Partial, 3 Meets, 4 Exceeds, 5 Outstanding. Each KPI has a target that equals "3 Meets".

## 2. Who owns what (from the Product Team Org Chart sheet, read 2026-10-30)

| Owner (strategy) | Role | Modules owned |
|---|---|---|
| Abhijeet Kumar Ghosh | APM | Platform: Organisation Mgmt, Project Mgmt, Communication, Credential, Flow + Event Builder |
| Tarun Uniyal | APM | Logistics and Operations: Venue Mgmt, Booking Mgmt, Ticketing, TMS, Live Streaming. Athlete Mgmt and Talent Scouting (co-owned with Shrey) |
| Shrey Prakash | SPA | CMS, ETL Engine, Expense Mgmt, Digital Certificate, Sponsorship Mgmt, Grant Schemes, Fan Engagement. Athlete Mgmt and Talent Scouting (co-owner with Tarun). Membership and Contract Mgmt (with intern Harsh). Portals: Meghalaya USP, Goa USP (with Shail), Khelo Tech website (with Kunal) |
| Shail Shrivastav | SPA / PA | Workforce Mgmt, Service Provider. Portals: Meghalaya NGS, Goa USP (with Shrey) |
| Kunal Kohli | PM | Inventory Mgmt, Hospitality and Hostel. Khelo Tech website (with Shrey) |

| Designer | Level | Modules |
|---|---|---|
| Ashutosh Shukla | Senior Product Designer | Organisation, Project, Credential, Flow + Event Builder; Goa USP website |
| Ayush Bhandari | Associate Product Designer | Communication, Venue, Booking, Ticketing, Workforce |
| Riyanka Bhadwal | Associate Product Designer | CMS, Digital Certificate; Meghalaya USP portal |
| Shivangi Maurya | Product Designer | TMS, Live Streaming, Grant Schemes, Fan Engagement, Inventory |
| Ayush Singh | Associate Product Designer | Portals and websites: Khelo Tech website, Meghalaya NGS website |

Portal / Websites vertical (added to the sheet): Goa USP website (Shail/Shrey, Ashutosh), Meghalaya NGS website (Shail, Ayush Singh), Meghalaya USP (Shrey, Riyanka), Khelo Tech website (Kunal as PM with Shrey as SPA, Ayush Singh).

Gaps in the sheet:
- Two designers are named Ayush (Bhandari and Singh), so use full names everywhere.
- Sheet updated 2026-10-30: most strategy-owner TBDs are now filled. Still TBD with no owner: Substance Identification and Education System, Learning Mgmt, Footfall Analysis, all marked "not priority". Several modules still have no designer (ETL, Expense, Membership, Contract, Talent Scouting, Sponsorship, Service Provider, Hospitality, Athlete Mgmt until V2). Until owners are named, whoever actually does the work gets the credit under the rules in section 2A.
- Service Provider sits with a PA (Shail), not an APM.

**Implications for the KPIs**
- The PAs are module owners, not pod support. Shrey and Shail carry the PA KRAs in section 4, plus a module-ownership KRA (see there). The "PA reports to APM" assumption is dropped.
- Load is uneven. Tarun's pod has 5 modules with a heavy one (TMS). Ayush covers 5 modules. Judge each person on the work they actually committed to in the period (see 2A), not on the module list in the org chart.
- Designers differ in level (Senior, Associate, Associate, Designer). Section 5 adds level-based adjustments.
- The PM (Kunal) owns cross-module consistency (RBAC, shared FMS entities, notifications).

## 2A. Fluid assignment: how KPIs follow the work

Org-chart ownership is the default, not a boundary. Work shifts when someone is unavailable, a new module starts, or a product needs more than one manager. The KPIs follow the work item, not the module.

**1. Work log is the unit of measurement.** Every spec, design or release item carries two names in the tracker: the **owner of record** (who did the work) and the **module owner** (org chart). KPIs in sections 3-5 are computed from items the person owned in the period.

**2. Three kinds of assignment**

| Kind | Example | Treatment |
|---|---|---|
| Primary | Ayush Bhandari on Venue, Booking | Full KPI weight, as in sections 3-5 |
| Cover | Ayush covers a TMS design while Shivangi is on leave | Counts in the cover person's delivery and quality KPIs like any other item. Add a "cover" tag. Extra credit is noted in the narrative review, not in the score |
| New module | Designer or PA starts a module not yet owned | Counts the same as primary work. After 2 months it becomes primary unless reassigned |

**3. Fairness rules for cover work**
- A cover item is judged against the standard of the item, not against the original owner's history.
- The module owner's outcome KPIs (client satisfaction, release defects) are not penalised for a cover person's defects, and vice versa. Defects are attributed by the root-cause tag plus the owner of record.
- Cover assignments must be in the tracker within 2 working days. Unrecorded cover work cannot be credited at review time.
- Target adjustments: if more than 30% of a person's time went to cover or new work, adjust their targets (and any module-dependent outcome KPI) in proportion. The manager records the adjustment in the half-year review.

**4. Several managers on one product.** Where an APM, PA or PM share a module (for example Athlete Mgmt, Goa USP, Khelo Tech website):
- **Split by work item.** Each spec, release or decision has one owner of record. That person gets the output KPIs (A1, A2, P1, P2) for it.
- **Shared outcomes.** Module outcome KPIs (A6, A7, P6, P7) are shared. Each co-owner is scored on the module outcome, weighted by their share of items (default 50/50 if the split is not logged).
- **Roadmap and priority (A3).** One lead owner per module is named for roadmap decisions. The others contribute and are not scored on A3 for that module.
- **Handoffs.** When an item moves from one manager to another, the new owner takes it over from the handoff date. Both are accountable for the quality of the handoff itself (spec readiness at handoff).

**5. Designers across managers.** A designer who serves more than one APM or PA is scored on the same KPIs. Each manager inputs on collaboration and stakeholder feedback (A4, D5), and the PM calibrates when feedback differs.

## 2B. Client satisfaction (CSAT): how it is measured

Clients are mostly state sports departments (USP) and National Games bodies, so the measure must be light for them: a pulse of 5 questions, sent after each release, milestone or event, to the client's named contact. Scored 1-5. **The account manager present at the project site sends the pulse and records the answers** (including verbal feedback).

| # | Question | Used by |
|---|---|---|
| 1 | Did the delivered solution meet what we agreed? | A7, P7 |
| 2 | How easy was it for your team to use? (usability) | A7, P7, D6 |
| 3 | How well does the design and look meet your expectations? (design) | A7, P7, D6 |
| 4 | How responsive and clear were we during delivery and issues? | A7, P7 |
| 5 | How likely are you to recommend us to another department? | Reported separately, not scored in any KPI |

Rules:
- **Attribution:** each pulse is tied to the release or milestone and its owners of record (and the module owner). Shared items split the score 50/50 unless a split is logged.
- **Minimum responses:** a person needs at least 3 pulses in the period to be scored on the CSAT KPI. Fewer than 3 → rated on the narrative from client check-ins instead.
- **Non-response:** if the client does not answer in 7 days, the account manager records a one-line verbal feedback and a score from it, flagged "verbal". Verbal scores cap at 4.
- **Event-critical periods:** for National Games or USP launches, a second pulse is taken within 3 days after the event, because a good build can still fail on the day.
- **Scores are not shown to the client contact's team as ratings of individuals.** The pulse is about the delivery, not about named people.
- **Fairness:** client-caused delays or scope changes the client requested do not count as a miss. The reviewer notes them in the log.

## 3. APM: pod owner (2 people)

| KRA | Weight | KPI | Target (3 = Meets) | Source |
|---|---|---|---|---|
| **A1. Spec quality** (output) | 25 | Specs passing PM review checklist on first submission (edge cases, RBAC, cross-module impact, VMS/BMS data ownership, error states) | ≥ 70% first pass | Review log |
| | | Dev clarification questions per spec after handoff | ≤ 5 per spec | Tracker comments |
| **A2. Delivery** (output) | 20 | Sprint commitment hit rate | ≥ 80% | Sprint tracker |
| | | Unplanned scope change after sprint start | ≤ 15% of items | Tracker |
| **A3. Roadmap and prioritisation** (output) | 10 | Roadmap kept current; priority and risk swaps documented using the swap rule | Updated every sprint, 100% swaps logged | Product ops tracker |
| **A4. Cross-module and stakeholder** (output) | 10 | Cross-module conflicts caught at spec stage vs found in dev or QA | ≥ 80% caught early | Review log |
| | | Stakeholder feedback (business, dev, design) | ≥ 4/5 average, quarterly pulse | Survey |
| **A5. Team growth** (output) | 5 | Mentoring PA or designer. Documented feedback and growth plan | Monthly 1:1 notes, one growth goal per mentee | 1:1 notes |
| **A6. Release outcome** (outcome) | 15 | Post-release P0/P1 defects traced to spec gaps | 0 P0, ≤ 2 P1 per release | Bug log with root-cause tag |
| **A7. Client satisfaction** (outcome) | 15 | Client satisfaction (CSAT) score from the client contact after each release, milestone or event, averaged over the period. Clients are mainly state sports departments (USP) and National Games bodies | ≥ 4.0 / 5 average | Client pulse form (see section 2B) |
| | | Client escalations traced to the person's work (spec gap, missed commitment, unresolved issue) | ≤ 1 per half-year | Escalation log |
| | | Client UAT sign-off on first presentation | ≥ 80% of releases | Review log, sign-off record |

## 4. Product Associate (2 people)

**Shrey and Shail are rated at 80% of the APM standard.** They own whole modules (see section 2), so they are scored on the APM KRAs A1-A7 in section 3, with every numeric target set at 80% of the APM target. Examples: first-pass spec rate ≥ 56% (APM 70%), sprint commitment hit ≥ 64% (APM 80%), scope change ≤ 19% (APM 15%), CSAT ≥ 3.2 / 5 (APM 4.0), P1 defects ≤ 3 per release (APM 2). P0 stays at 0 for everyone. A "Meets" for them is a 3 against these scaled targets. Same weights and 70/30 split as APMs.

The table below applies to anyone in a PA role who does not own modules (for example a junior PA or a future hire). Shrey and Shail use it only for the artefact KPIs that A1-A7 do not cover: edge-case catalog coverage (P1) and UAT execution (P3).

| KRA | Weight | KPI | Target | Source |
|---|---|---|---|---|
| **P1. Spec and doc quality** (output) | 30 | Specs or feature docs passing APM review on first submission | ≥ 60% first pass (growing to 70%) | Review log |
| | | Edge-case catalog coverage (cases found by PA vs cases found later by dev or QA) | ≥ 75% found by PA | Catalog vs bug log |
| **P2. Delivery** (output) | 20 | Assigned tasks done on time | ≥ 85% | Tracker |
| | | Rework requests per deliverable | ≤ 2 | Review log |
| **P3. Backlog and UAT hygiene** (output) | 15 | Stories groomed and estimate-ready before sprint planning | ≥ 90% | Tracker |
| | | UAT executed per release; defects logged with repro steps | 100% of releases | UAT sheet |
| **P4. Research and data** (output) | 5 | Competitive or user research briefs delivered, each with a recommendation | 1 per quarter minimum | Doc links |
| **P5. Learning and ownership** (output) | 0 | Tracked as a growth conversation, not scored, for the first two cycles | n/a | 1:1 notes |
| **P6. Release quality** (outcome) | 15 | P0/P1 defects traced to PA-authored spec content | 0 P0, ≤ 1 P1 per half-year | Bug log |
| **P7. Client satisfaction** (outcome) | 15 | CSAT on releases or milestones the PA owned (client pulse), averaged over the period | ≥ 3.6 / 5 average | Client pulse form |

## 5. Product Designer (5 people)

| KRA | Weight | KPI | Target | Source |
|---|---|---|---|---|
| **D1. Design quality** (output) | 25 | Designs passing UX review on first submission (flow clarity, error and empty states, edit-safety for destructive actions, accessibility) | ≥ 70% | Review log |
| | | Heuristic or usability issues found in review per screen set | Decreasing trend; ≤ 3 high-severity | UX review notes |
| **D2. Handoff quality** (output) | 20 | Dev clarification questions or design-rework tickets after handoff | ≤ 3 per feature | Tracker |
| | | Handoff completeness (all states, specs, responsive behaviour, copy) | ≥ 90% checklist | Handoff checklist |
| **D3. Delivery** (output) | 15 | Design tasks delivered by committed date | ≥ 85% | Tracker |
| | | Revision rounds per design | ≤ 2 | Review log |
| **D4. Design system and consistency** (output) | 10 | Components reused vs created new; deviations from system per module | ≥ 80% reuse; deviations logged | Figma audit, monthly |
| **D5. Collaboration** (output) | 0 | Qualitative input from the pod's APM or PA. Feeds the narrative review | n/a | 1:1 notes |
| **D6. Client acceptance of design** (outcome) | 15 | Designs accepted by the client at the first presentation, with no change request that traces to a design flaw (excludes new requirements) | ≥ 75% of designs | Review log, client feedback |
| | | Design and usability rating in the client pulse (the two design questions in section 2B) | ≥ 4.0 / 5 average | Client pulse form |
| **D7. UI defects post-release** (outcome) | 15 | UI or UX defects from the released design | ≤ 2 P1 per release | Bug log |

**Portal / website variant of D6 and D7** (Ayush Singh; also Ashutosh for Goa USP and Riyanka for Meghalaya USP). Website work is client-facing, so the outcome KPIs are:
- D6w, launch quality (15): site launched on the committed date with brand and content approved by the client or business owner without more than 2 revision rounds. Target ≥ 80% of milestones.
- D7w, post-launch quality (15): responsive and cross-browser defects found after launch (≤ 2 P1), plus page-load and mobile usability check (e.g. PageSpeed mobile score ≥ 70, to be calibrated). For the Khelo Tech site, add lead or enquiry conversion once tracking exists.
- Measure D1 (design quality) and D4 (consistency) across the sites, so the portals stay on one visual system.

**Level adjustments**
- Ashutosh (Senior): add D8 mentoring of the two Associate designers at 5%, taken from D1. Raise D1 first-pass target to ≥ 80%.
- Ayush Bhandari and Riyanka (Associate): D1 target ≥ 60% rising to 70%. Weight D4 (design system reuse) and D2 (handoff) higher as growth areas.
- Shivangi (Designer): standard targets.
- Ayush Singh (Associate, portals and websites): same Associate targets as Ayush Bhandari and Riyanka. D6 and D7 use the portal variant above.
- Delivery and quality KPIs are measured on work items the person actually did in the period, wherever they sit in the org chart (see 2A).

## 6. PM's own accountability (for transparency)

The PM is evaluated on pod outcomes, so your numbers roll up. The PM owns: review turnaround (specs and designs reviewed within 2 working days), a clear priority order, and cross-module conflict resolution.

## 7. How it runs

1. **Monthly check-in.** In the 1:1, the manager and person look at the logs for the month (the scorecard sheet itself is not built yet and will come later).
2. **Review checklists.** The first-pass KPIs use the written spec and design checklists (companion file). They are published, so the standard is visible.
3. **Logs.** Work item, review, bug (with root-cause tag), assignment-change, client pulse and escalation logs supply every number (companion file).
4. **Half-yearly rating.** Weighted score = sum of (KPI rating × weight). Then the manager adds a calibrated narrative on judgement areas such as collaboration, ownership and growth. Calibrate the rating across the whole team before sharing.
5. **Guardrail.** If any person has a P0 traceable to their own work and no postmortem was written, cap the rating at 3.

## 8. Maturity adjustments

- **Cycle 1 (first half-year):** treat as baseline. Ratings count, but targets are tuned by actuals after month 3.
- **As modules go live and analytics arrive:** add adoption and usage metrics alongside client satisfaction, and move the split toward 60/40 outcome.
- **AI-assisted work:** if the team uses AI for specs or design drafts, score the output quality. Do not score the volume. Quality is measured by the same first-pass review rate.

## 9. Open items to settle

1. Name owners for the modules still TBD (Substance ID, Learning Mgmt and Footfall are marked not priority).
2. Create the logs in the team tracker and back-fill the current sprint (setup steps in the tracking file).
3. Brief the account managers on the client pulse (when to send, 7-day verbal fallback, verbal cap of 4).
4. Decide who runs the quarterly internal stakeholder survey for A4 (business, dev, design feedback).
5. Confirm the tracker tool, who confirms bug root cause with the APM, and the P0-P3 definitions.
6. Confirm the review limits in the checklist file (at most 2 Should failing, 2-day review turnaround).
7. Brief the team and run a dry-run month before ratings count (see section 8).
