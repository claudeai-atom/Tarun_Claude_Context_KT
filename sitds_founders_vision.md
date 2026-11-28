---
name: sitds-founders-vision
description: SITDS founder vision and MoM notes for product ideation
metadata:
  type: memory
---

# SITDS Founder Vision

Source: User-provided MoM, 2026-09-03.

## MoM Notes

- SITDS has credentials/panel access where approved clubs and club requests are visible.
- There should be a registration form on the portal where an athlete can register or submit an enquiry.
- Once a player onboards, the club owner verifies them.
- The owner panel should generate URL invite links that can be shared for registration.
- Registration charges need to be collected; define and build the payment path.
- Later, club owners should be able to run their own public events and charge an amount from each user or team.
- The website needs a separate event-discovery panel where users can discover events, book, and pay.
- Event organizers/club owners need to manage each user by event.
- Product design must assume a single person may be handling users, teams, sponsors, and other operational stakeholders.

## Product Implications

- Prioritize a simple owner workflow: review requests, verify onboarded players, send invite links, collect fees, and track payment status.
- Public-facing flows should support both athlete registration/enquiry and event discovery/booking/payment.
- Event management should be lightweight enough for a single club owner/operator to handle without a large staff.
- User/team/sponsor management should be centralized around the event or club context, with clear status tracking and low operational overhead.
- Keep the SITDS flow distinct from broader ATOM module assumptions until integration boundaries are explicitly decided.

## MCD Delhi Mini League GTM Context

Source: User-provided GTM artifact, 2026-09-03.

### Program Shape

- GTM motion is franchise / club-ownership sales, not SaaS self-serve sales.
- Target program: MCD Delhi Mini League, recruiting individuals and institutions into franchise club owners across Delhi.
- Squads: U9B, U9G, U11B, U11G.
- Sports: Football and Cricket.
- Year 1 fee range: INR 50,000-70,000.
- Commercial/product design must stress-test the actual operating mandate: 2 sports, 4 rosters, school tie, football academy tie, cricket academy tie, RWA tie, plus upfront fee.

### Core GTM Insight

The biggest funnel leak is not awareness; it is the mandate. An unapproved applicant is expected to secure four third-party institutional commitments before owning a club that does not yet exist. This creates a chicken-and-egg problem: schools, academies, and RWAs have weak incentive to commit to an unproven applicant. The product and funnel must reduce this burden, not simply collect applications.

### Persona Fit

- Solo Coach / Entrepreneur: weak fit despite being an obvious headline audience. Usually has one-sport strength, limited capital, and weak ability to secure school + academy + RWA ties alone. Needs matchmaking or co-applicant support.
- Former Athlete: moderate fit. Strong legacy motivation and useful network, but may lack working capital and daily operating bandwidth. Should be sold a partnership/co-owner path, not necessarily a solo path.
- School: strong fit. Already owns the school leg and INR 50,000-70,000 is usually not the blocker. Main constraint is slow decision cycle through principal/trust/management.
- Academy / Corporate Foundation / NGO: strongest fit. Often has 2-3 ties already and fee is immaterial, but will demand formal MOU, governance clarity, brand rights, liability terms, and substantiated revenue assumptions.

### Funnel Stages And Risk

1. Awareness: low risk via associations, alumni networks, RWA federations, earned press.
2. Concept note download: low/normal risk.
3. Application submitted: medium risk; should capture intent and current tie status.
4. Institutional-tie verification: high risk; main funnel break.
5. Background and eligibility verification: medium risk.
6. Fee payment: high risk; trust-critical because this is first-of-its-kind and revenue claims are aspirational.
7. LMC approval: medium risk; needs a published target turnaround such as 15 working days.
8. Onboarding / activation: lower risk once approved; includes squad recruitment, kit/branding, first-season setup.

### Application Mechanics

- Do not require all four ties before application.
- Stage 1 intake should be low-barrier and capture applicant type, school/football academy/cricket academy/RWA tie status, zone/ward preference, operating role, and financial-readiness self-declaration.
- Tie status should allow: Existing formalized, Existing informal / LOI pending, None - request League matchmaking.
- Require at most one confirmed tie at application; use the rest as verification/matchmaking work.
- League should maintain a pre-vetted matchmaking directory of schools, academies, and RWAs willing to partner.
- After conditional approval, give a 30-45 day window to finalize remaining MOUs.
- Collect the main INR 50,000-70,000 fee at or after conditional approval. If any earlier payment is unavoidable, make it a small refundable token.
- Publish an LMC review SLA/target turnaround to reduce anxiety.

### Positioning

- Solo coach / entrepreneur: position as institutional backing that helps turn coaching into an owned local sports business, but only if League-side partner sourcing exists.
- Former athlete: position around legacy, recognition, and contribution to India's 2036 grassroots pipeline; avoid leading with aggressive ROI.
- School: position as an MCD/SITDS-backed multi-sport franchise and admissions/brand differentiator; use urgency around limited zone slots or rival-school interest.
- Academy / CSR / NGO: position governance as a feature: CSR-ready, government-aligned, documented grassroots investment toward 2030/2036.

### Product Risks To Preserve

- Critical: four-institution tie mandate is a chicken-and-egg problem unless League matchmaking exists.
- Critical: recruiting solo coaches as the primary audience may waste CAC and goodwill because they are least equipped to clear the mandate alone.
- Critical: PPP/MCD framing creates a legitimacy expectation; SITDS must clearly publish what MCD/SITDS formally commits to before payment.
- Watch: INR 5-20L annual revenue projection may hurt credibility unless supported by a worked unit-economic example.
- Watch: fee timing relative to LMC approval must be resolved before building payment flow.
- Watch: territorial exclusivity is undefined; applicants, especially schools, need clarity on zone/ward protection.

### Product Design Implications

- SITDS must support two related but distinct funnels: club-owner/franchise recruitment and public participant/event discovery.
- Owner panel should show club requests, approved clubs, applicant stage, tie status, documents/MOUs, verification status, payment status, and LMC status.
- Application UX should feel consultative and staged, not like a hard pass/fail compliance form.
- Matchmaking is a core workflow, not an ops afterthought: missing school/academy/RWA ties should become tasks/leads that SITDS can help resolve.
- Payment UI should only appear once trust conditions are satisfied: conditional approval, clear deliverables, fee breakdown, refund/token rules, and expected review timeline.
- Event discovery should be built for club-run public events where users or teams browse, register/book, and pay.
- Event management must support one operator managing users, teams, sponsors, payments, approvals, and communications from one compact workspace.
- Keep separate statuses for applicant, club, event, user/team registration, and payment; do not collapse them into a single status.
