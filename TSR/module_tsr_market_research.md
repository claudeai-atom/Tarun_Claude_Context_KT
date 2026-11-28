---
name: module-tsr-market-research
description: Market research for the proposed TSR (Timing, Scoring & Results) hardware segment — new org vertical to procure/integrate competition-capture hardware, pitched to investors/partners, 2026-09-28
metadata:
  type: project
---

**Status:** research-only, pre-pitch. Feeds an investor/partner pitch deck (not yet built) whose ask is capital to procure TSR hardware. Not yet an approved initiative.

## What TSR actually is

TSR = **Timing, Scoring and Results** — an established, formally tendered category in Indian government sport, not a term Khelo Tech is coining. SAI, NSNIS Patiala, the National Games Secretariat, state sports departments, and individual National Sports Federations (NSFs) all issue "hiring of TSR system/services" tenders for their events.

Typical tender scope bundles four things together:
1. **Sport-specific capture hardware** — photofinish cameras, RFID/chip timing, touchpads, electronic scoring targets/protectors, scoreboards.
2. **Supporting AV/IT infra** — LED walls, PA systems, cameras, printers, UPS, generators, internet.
3. **A Games Management System (GMS) software layer** — accreditation, registration, entries, scheduling, live results publishing.
4. **Trained on-ground crew** for the event duration.

Critically, it is delivered as a **per-event service/rental contract** ("hiring of TSR system") — the vendor owns or leases the equipment, deploys crew, runs the Games, and decommissions after. This is recurring service revenue tied to the Games calendar, not a one-time hardware sale.

## Demand signal (India)

Khelo India alone now runs **six** distinct annual/biennial national Games brands, each independently tendering TSR: Youth Games, University Games, Winter Games, Para Games, Beach Games, Water Sports Festival — plus a new Tribal Games (2026). Add to that: National Games (biennial, state-hosted), State Games, School Games Federation of India events, and individual NSF championships (fencing, badminton, kabaddi, etc.) that tender TSR separately.

Tenders are sometimes split **per sport within a single Games** — e.g. a standalone "TSR for Badminton" lot at Khelo India Youth Games 2025, Bhagalpur — not just one Games-wide contract. This matters: a new entrant doesn't need to win an entire Games to get in; single-sport/single-federation lots are a real, lower-capital wedge.

**Scale reference:** the 2010 Commonwealth Games TSR contract alone was valued at Rs 115.33 crore, awarded to Swiss Timing over a competing Spanish bid (MSL, Rs 90.15 crore) — a decision that became the centre of the Suresh Kalmadi/CBI corruption case (~Rs 95 crore alleged loss to the exchequer). This confirms both the money that moves through a single Games-wide TSR contract and a live appetite/political need for a credible, transparent, cost-competitive domestic alternative.

**Global category context (directional, not India-specific):** Sports Technology market ~$28B (2026) → ~$120B (2033), ~23% CAGR; Wireless Sports Timing System sub-segment ~$340M (2024) → $460M (2032); Electronic Scoreboard sub-segment ~$1.95B (2026) → $3.2B (2034).

## Competitive landscape

- **Domestic incumbent, effectively a near-monopoly:** ProTSR (Innovations eSolutions LLP) — operating since 1989, official AFI timekeeper since 1995, "Director TSR" for CWG 2010, 1,000+ events across 40+ sports, current default vendor across nearly every Khelo India Games edition, National Games, School Games Federation, and multiple NSFs. Their bundle (timing + results + video replay + venue display + a "Games Management System") is conceptually the exact same stack ATOM+TMS+GMS already covers in software — they've simply also built the hardware+crew layer around it, and have no real domestic competitor.
- **Global elite tier:** Swiss Timing (Omega/Longines joint venture) — Olympics, FIG gymnastics, FEI equestrian; MSL (Spain) — CWG 2010 bidder. Operates at Olympic/Asian Games/CWG-hosting scale; not realistically addressable near-term, but is the evidence this is a legitimate multi-hundred-crore services category, not a niche.
- **Hardware OEMs (component suppliers, not services bidders):** ALGE-Timing and FinishLynx/Lynx System (athletics photofinish, timing gates), MYLAPS (RFID/chip timing for running/cycling/motorsport), Colorado Time Systems (swimming touchpads/timing), Daedo and KPNP (taekwondo electronic scoring — electromagnetic vs RFID approaches, each favoring different fighting styles), Favero/Stramatel/FSL (multi-sport combat/martial-arts scoreboards). None of these bid directly into Indian government tenders as prime contractors — they sell hardware to integrators, who bundle it into service contracts. **This is the open lane**: become the systems integrator, not the sensor manufacturer.

## Cost anchors (hardware CAPEX, indicative — needs direct vendor quotes before the pitch finalizes unit economics)

- Photofinish camera systems: entry/school-tier $7.5K–$11K; mid-tier (university/national) $14K–$22K; elite/Olympic-tier $35K+ per unit, plus $800–$1,500/yr calibration.
- Swimming touchpads, RFID chip-timing kits, and electronic combat-sport scoring consoles: pricing not found in this pass — flagged as a follow-up (direct vendor RFQ) before building a unit-economics slide.

## Strategic fit with the existing stack

TSR hardware is the missing **physical-capture layer** for what TMS/GMS/ATOM already model in software: the Axis A/B sport-nature taxonomy, per-sport scoring templates, match/result state machine, standings/rankings engine, and GMS Sports Library (see [[module-tms-sports-library]], [[module-tms-scoring]]). A generic hardware vendor's bundle has no native tie to a configurable, sport-agnostic competition engine. Khelo Tech's software can turn "capture the number" (what OEM hardware does) directly into "run the draw, cascade the standings, publish the certificate, feed the athlete's GMS/Achievers record" (see [[module-gms-grants-achievers-national-rbac]]) — an end-to-end pipeline no current competitor, including ProTSR, has, because ProTSR's GMS is a bolted-on event-ops tool, not a persistent athlete/competition data platform.

This also reframes TMS/GMS from a pure SaaS licensing product into a bid-eligible, government-tenderable **services + hardware segment** — a genuinely new organizational P&L, not a TMS feature.

## Recommended entry posture (for the pitch to validate, not yet decided)

- **Systems-integrator model, not hardware manufacturing**: procure/lease OEM hardware (ALGE/FinishLynx-class photofinish, MYLAPS-class chip timing, Daedo/KPNP-class combat scoring, standard scoreboards) rather than building proprietary sensors. Lower capital risk, faster time-to-first-tender; differentiation comes from the software+services wrap, not the sensor.
- **Entry wedge = single-sport/single-federation TSR lots**, not a full Games-wide bid on day one — the Badminton-only KIYG lot is a real precedent. Lower capital ask, lower execution risk, builds the track record needed to credibly bid a full Khelo India Games or National Games contract later.
- The investor/partner ask should be capital sized to build an initial owned+leased hardware inventory sufficient to **win 2–3 smaller tenders in year one**, not a manufacturing plant.

## Primary source: a real single-sport TSR tender (FAI, Khelo India University Games 2023, Guwahati)

Fetched and read the actual bid document (Fencing Association of India, Tender 2023-24/002, "Hiring of TSR for Khelo India University Games 2023, Guwahati"). This is the single most concrete artifact found and should anchor every downstream estimate:

- **Scope was tiny in physical footprint**: a 5-day event, 5 fencing piste. Hardware line items: complete networking + auto-scoring system across all 5 piste, six 43" player-facing scoring displays, two 10x12ft main LED scoring displays aggregating all piste, plus commodity IT (pen drives, HDMI, USB extensions, a 2TB hard disk, Cat5 cabling/crimping/jacks, 8 walkie-talkies).
- **Cost structure (BOQ, rate-fill-in, no disclosed total)** has exactly four buckets: (A) sport-specific hardware, (B) software, (C) transportation, (D) manpower including accommodation (Operation Staff + Technical Support Staff) — then GST, then Grand Total. This is the real COGS shape for any single-sport TSR bid.
- **Software line B has two distinct items**: "API Integration with GMS" and "Legal Fencing Software of International standard/FIE approved" — i.e. the tender itself separates (i) a certified, federation-approved per-sport scoring engine from (ii) the games-management integration layer. That second item is exactly Khelo Tech's existing strength; the first is a real licensing barrier (see Gaps below).
- **Eligibility bar**: bidder must have delivered 2-3 national-level games and one national-level fencing event; must be a single Indian-registered entity — **joint ventures/consortiums are explicitly disallowed**. Selection is QCBS (quality-cost based), not pure lowest-price-wins.
- **Implication for sizing**: given the modest equipment count (a handful of displays/scoring units, 8 days-equivalent of a small crew, local transport for one city), a single-sport TSR lot at a national Khelo India Games tier is very unlikely to be crore-scale — it reads as a **lakhs-scale** contract (estimated ₹8-25 lakh order of magnitude; no price was disclosed, this is inferred from the equipment/crew quantities, not sourced). This is the realistic entry-tier number to plan against, not the ₹115.33 crore CWG 2010 figure, which reflects an Olympic-hosting-tier mega-event with far higher production values.

## TAM / SAM / SOM (modeled estimate — no dedicated "India TSR market size" report exists publicly; this is built bottom-up from the data points above and should be validated against 5-10 more real tender BOQs before it goes in front of an investor)

**TAM — total current annual electronic-TSR spend across Indian sport, ~₹55-90 crore/year**, built from six segments:
- Khelo India Games ecosystem (6 annual/biennial brands × ~20-28 disciplines each × an estimated ₹10-15 lakh per single-sport lot, blended) ≈ ₹16-20 cr/yr.
- National Games (biennial, larger multi-sport, higher production values than Khelo India tier) ≈ ₹5-8 cr/yr amortized.
- State Games across 28 states + 8 UTs (uneven adoption — most still part-manual) ≈ ₹8-20 cr/yr today, the single largest headroom segment.
- NSF standalone national championships (of 56 recognized federations, an estimated 25-30 run annual/biennial nationals needing electronic TSR) ≈ ₹3-6 cr/yr.
- School Games Federation of India + state school games — largest volume, lowest current electronic-TSR penetration (mostly manual stopwatch/scoreboard) — small current spend, largest future headroom.
- Private/commercial mass-participation running events (Procam-tier marathons, city runs; Timing Technologies alone has timed 1M+ runners) ≈ ₹15-30 cr/yr — a parallel, non-government-tender market with a different buyer/sales motion.

This base TAM excludes the forward-looking effect of the newly approved **Khelo India Mission (₹36,441 crore, 2026-27 to 2030-31, ~8x the prior scheme's outlay)** and the **₹500 crore (2026-27) earmarked specifically for sports-goods-manufacturing promotion** — both are policy tailwinds that should expand the number of formally-tendered, electronically-timed events over the pitch's investment horizon, not a number to bake into today's TAM.

**SAM — realistically serviceable given a systems-integrator posture, ~₹30-38 crore/year.** Excludes the Olympic/Asian Games/CWG-hosting tier (Swiss Timing-only territory) and, initially, the private running-events segment (different sales motion — a later diversification, not a day-one target). Includes: the full Khelo India Games ecosystem, National Games, the ~40% of State Games in states where Khelo Tech already has a GMS/ATOM/BMS relationship, NSF nationals for TOPS-priority sports specifically, and an initial slice of the School Games layer.

**SOM — obtainable in the first 1-3 years via the single-sport-wedge entry strategy:**
- Year 1: 2-4 single-sport TSR lots (leveraging existing state relationships to get shortlisted) at an estimated ₹8-15 lakh each ≈ ₹20-50 lakh revenue — sized specifically to clear the "2-3 national level games" eligibility bar seen in the real FAI tender.
- Year 2: a multi-sport bundle at one Games edition, or 1-2 State Games contracts, on the strength of Year 1's track record ≈ ₹1.5-3 crore revenue.
- Year 3: a full Khelo India Games-wide bid or 2-3 State Games plus an expanded NSF roster ≈ ₹4-7 crore revenue — roughly 12-20% of estimated SAM, a defensible three-year capture target for a new entrant with a real distribution edge (vs. 0% today).

## Market gaps

1. **Distribution/procurement gap**: every sport-specific timing/scoring hardware brand identified (ALGE, FinishLynx, MYLAPS, Colorado Time Systems, Daedo, KPNP) is imported, with no strong Indian distributor network, local spares/calibration, or rental-ready inventory — import lead times and after-sales service are a real client pain point. The new ₹500 crore sports-goods-manufacturing allocation is a direct government signal this gap is recognized at the top; positions a domestic integrator-with-inventory as riding a named policy priority, not just a market opportunity.
2. **Software integration gap (the biggest one)**: the real tender required "API Integration with GMS" as its own line item — meaning hardware vendors and even the domestic incumbent (ProTSR) treat games-management integration as a bolt-on per-event cost, not a native capability. ProTSR's "Games Management System" is scoped as event-ops software (registration/accreditation/scheduling for that one event) — it is not a persistent, sport-taxonomy-aware, athlete-record platform. This is the single structural advantage a TMS/GMS/ATOM-native TSR provider has that no current competitor can match without rebuilding a software platform from scratch.
3. **Certified/"legal" software barrier**: individual-sport federations require federation-approved scoring software (e.g. "FIE approved" for fencing; analogous approval exists for World Athletics, World Aquatics, etc.). This is a genuine entry barrier, not a gap to exploit directly — the practical answer is to license/partner for these certified per-sport modules while keeping owned IP concentrated in the cross-sport orchestration layer (GMS integration, scheduling, standings, results publishing), which every tender also requires and which carries no certification barrier.
4. **Manpower/training gap**: every TSR contract bundles trained Operation Staff and Technical Support Staff for the event duration — this is a recurring services gap. Khelo Tech's existing BMS academy/venue client base is a ready-made pipeline to train and certify TSR field crew ahead of bidding, something a hardware-only new entrant would have to build from zero.
5. **Grassroots/State-level underpenetration**: State Games and School Games (SGFI) events are the largest-volume, lowest-current-electronic-TSR-penetration segment — mostly manual stopwatch/scoreboard today. This is genuine white space below the Khelo India/National Games tier that ProTSR already dominates, and it's exactly where Khelo Tech's existing state-government GMS relationships (see [[gms-state-public-page-requirements]], [[team-prep-org-permission-gaps]]) already have a foot in the door.
6. **Structural JV/consortium restriction**: tenders like FAI's explicitly disallow joint-venture or consortium bids — a single Indian-registered entity must own the full stack (hardware + software + manpower) end to end. This raises the bar against a pure hardware-reseller strategy but rewards exactly the vertically-integrated model being proposed here (procure hardware, own the software layer already, be the single bidding entity).

## Top Olympic sports to target first, and potential clients

Prioritization logic: (a) TOPS high-priority status (India's Olympic medal-focus sports get the most federation funding and the most frequent, best-resourced events), (b) whether Khelo India Games already runs the discipline at meaningful scale, and (c) whether a concrete electronic-TSR requirement already exists (reduces the "convince them electronic timing matters" sales step).

Government's own TOPS high-priority list (current core group): **Athletics, Badminton, Hockey, Shooting, Tennis, Weightlifting, Wrestling, Archery, Boxing** — with the broader TOPS umbrella also covering Table Tennis, Swimming, Fencing, Equestrian, Rowing, Sailing, Golf, and Para variants of most of the above.

Recommended first-wave sports and their federation/client targets:
- **Athletics** — largest Khelo India event count by far, highest TOPS priority, clearest hardware need (photofinish + timing gates + wind gauges). Client: Athletics Federation of India (AFI) — note ProTSR is AFI's incumbent official timekeeper since 1995, so this is a displacement play, not a greenfield one.
- **Shooting** — India's strongest recent Olympic medal sport (Paris 2024); requires precision electronic target systems, high per-unit value. Client: National Rifle Association of India (NRAI).
- **Archery** (Compound & Recurve) — TOPS priority, World Archery-certified electronic scoring targets increasingly standard. Client: Archery Association of India (AAI).
- **Badminton** — TOPS priority, strong federation infrastructure, and a TSR tender for this exact sport was already found live at KIYG 2025 Bhagalpur (direct precedent). Client: Badminton Association of India (BAI).
- **Fencing** — smaller federation, but the one sport with a fully-read real tender in hand (this research), making it the lowest-risk, best-understood pilot sport to bid first. Client: Fencing Association of India (FAI).
- **Wrestling and Boxing** — TOPS priority, boxing has federation-approved electronic scoring systems (a real hardware requirement, not just timing). Clients: Wrestling Federation of India (WFI), Boxing Federation of India (BFI).
- **Weightlifting and Table Tennis** — TOPS-adjacent, weightlifting's automatic referee/lighting systems and TT's electronic scoreboards are established, lower-complexity entry categories. Clients: Indian Weightlifting Federation, Table Tennis Federation of India (TTFI).
- **Swimming/Aquatics** — touchpad timing is a distinct, higher-value hardware category (Colorado Time Systems-class) worth a second-wave entry once athletics/combat-sport credibility is established. Client: Swimming Federation of India (SFI).

Beyond individual NSFs, the recurring institutional buyers to target directly are: **SAI/NSNIS Patiala** (issues the Khelo India Games TSR tenders), the **National Games Secretariat**, **State Sports Departments** (especially states where GMS/ATOM/BMS already has a live relationship), and the **School Games Federation of India (SGFI)** as the grassroots long-term play.

## Competitive edge from Khelo Tech's existing multi-state footprint

This is the actual thesis for why a new entrant can dent ProTSR's near-monopoly, not just theory:

1. **Warm government relationships vs. cold tendering.** ProTSR only shows up at event time, as a vendor. Khelo Tech's GMS state-portal work already gives it a standing relationship with state sports directorates and federations (Haryana named specifically; a national-map rollout implies more states — see [[gms-state-public-page-requirements]], [[module-gms-grants-achievers-national-rbac]]). Pitching TSR hardware to an existing state software client is a warm cross-sell, not a cold response to an open tender — a structural advantage no hardware-only or event-only competitor can replicate without years of relationship-building.
2. **One data pipeline, not two.** Because TMS/GMS/ATOM already own registration, sport taxonomy (Axis A/B), and the athlete record, plugging TSR hardware directly into that stack means results flow straight into standings, GMS Achievers, and future CSC benchmarking without the manual reconciliation a hardware-only vendor's output still requires the client to do. This is a genuine total-cost-of-ownership and operational-simplicity argument, not just a technical one.
3. **Faster path through the eligibility bar.** Tenders like FAI's require 2-3 prior national-level games as a bidding prerequisite. Existing BMS academy/venue clients are low-risk sites to pilot hardware and build that track record before ever bidding a government tender — a new entrant with zero existing relationships has to build this from nothing.
4. **Bundling leverage on total cost.** No competitor currently offers software + hardware as one contract — ProTSR sells hardware/event services only; it has no persistent multi-tenant platform to amortize costs across. Khelo Tech can bundle TSR hardware into an existing state Games/Federation software relationship and structure pricing around total cost of ownership already partly amortized elsewhere, something ProTSR structurally cannot match without building an equivalent software platform first.

## Open items to resolve before building the pitch deck

1. **Audience**: financial investor (equity/VC) vs. strategic/hardware partner (an OEM's India distributor, or a PPP-style government/federation partner)? This changes the ask, the financial model, and which proof points lead.
2. **Capital/scope**: what hardware inventory is actually being proposed — a single-sport starter kit (e.g. athletics photofinish + timing) vs. a multi-sport inventory from day one?
3. **Target first tender**: is there a specific upcoming Games/tender window this is timed against (next Khelo India Games edition, a state Games, an NSF championship)?
4. **CWG 2010 narrative**: use it explicitly ("credible, transparent, cost-competitive alternative to a scandal-prone incumbent model") or avoid referencing it given its political sensitivity?

Related: [[module-tms]] (competition engine this hardware would feed), [[module-tms-sports-library]] (Axis A/B taxonomy that maps to per-sport hardware needs), [[ams-research-findings-hardware-benchmarks]] (sibling hardware-research effort for AMS, different hardware category — athlete fitness/benchmarking devices, not competition timing/scoring), [[gms-state-public-page-requirements]] and [[module-gms-grants-achievers-national-rbac]] (existing multi-state GMS relationships that form the distribution edge over ProTSR).
