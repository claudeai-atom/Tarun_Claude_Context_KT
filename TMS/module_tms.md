---
name: module-tms
description: Tournament Management System (TMS) — Sports Platform module for running competitions end-to-end. Architecture, hierarchy, decisions, open questions.
metadata:
  type: project
---

**TMS** owns the full lifecycle of a sports competition after Project + Sports are configured in ATOM — from small local tournaments to multi-stage state/national championships. Configuration-driven and sport-agnostic by design philosophy: avoid sport-specific hardcoded logic wherever configuration can solve it. TMS never owns master data (sports, venues, officials, players, teams) — it consumes those from ATOM, Sports Library, [[module-fms]], and AMS.

**Finalized hierarchy:** `Project (ATOM) → Competition → Sport → Sport Discipline → Event Discipline → Competition Format → Draw → Matches → Results`. The actual Create Tournament UI cascade sourced from GMS is `Sport → Gender → Sport Category → Age Group → Event Discipline` — Sport Discipline is not a separate picker step (dropped 2026-08-05; Event Discipline is picked directly, e.g. Athletics "Men's 100m") — see [[module-tms-sport-taxonomy-cascade]] for the full Create Tournament flow this drives.

**Functional areas:**
- **Competition creation:** Project → Competition → basic details → select sports → configure event disciplines → assign venues → configure format → registration → publish.
- **Formats supported:** Single Elimination, Double Elimination, Round Robin, League, Group+Knockout, Hybrid, **Field Format** ("Leaderboard" — heats-based, for non-2-sided N-participant competitions like Athletics; see [[module-tms-format-field]]) (extensible via config).
- **Registration:** individual/team, invite-only or open, eligibility criteria, validation against project data, status tracking.
- **Draw management:** manual/automatic/seeded/random draws, serpentine seeding, byes, pool/group generation, publishing workflow. **Key rule: once published, draws are immutable** — publication triggers match generation and enables scheduling.
- **Scheduling:** auto/manual, venue/facility/court assignment, time slots, rest time, conflict detection, publishing. Requires published draws; must never mutate draw structure.
- **Match management:** matches generated only after draw publication. Round Robin shown group-wise; Knockout shown round-wise (Round of 32 → ... → Final); Double Elimination shown by bracket (Winner Bracket / Loser Bracket / Final / Grand Final, not plain round numbers). Match cards: participants, court, venue, status, officials, score, result, walkover, bye, forfeit.
- **Results / Scoring:** manual entry, winner selection, scoring templates, validation, automatic next-round progression. Full spec: [[module-tms-scoring]] (MVP-scoped, 2026-08-18) — match/result state machines, Result Type x Reason taxonomy, the normalized Match Outcome contract, three MVP scoring templates, publish-triggered progression, standings full-recompute, amend cascade.
- **Rankings:** position tables, standings, points, qualification now; ELO/federation ranking engine integration is future.

**Multi-stage competitions:** a Competition can contain multiple stages (e.g. League→QF→SF→Final, or District→State→National). Max stages currently planned as **2** (configurable later). Each stage has its own name, format, qualification rule, venue, schedule.

**Notable design decisions:**
- Round names are admin-definable, not just auto-generated (Round of 64, Qualifier, Preliminary, Bronze Medal Match, Gold Medal Match) — supports federation-specific terminology.
- Bronze Medal Match is optional, configurable (Enable Bronze Match: Yes/No); when enabled, system auto-creates it from the two semifinal losers after SF completion.
- Sports Library (owned outside TMS, set up in GMS at ATOM Project-configuration layer) holds Sport, Sport Discipline, Event Discipline, Age Group, Gender, Participant Nature, Scoring Nature, Sport Type, Sport Category, Olympic Flag, Rules, Templates — TMS never creates sports, only consumes. Sport/Gender/Sport Category/Age Group/Event Discipline are fetched as a live cascade during Create Tournament, not entered by the TMS admin — see [[module-tms-sport-taxonomy-cascade]].
- Published draws cannot be edited from the Match screen; navigation is Competition → Published Draw → Matches.
- Scheduling dependencies: published draw, venue, facility, court, officials (optional), average match duration, gap between matches, operating hours.

**Integrations:**
- ATOM → projects, sports, permissions, master config, users.
- [[module-fms]] → venues, facilities, zones, courts, infrastructure (used during scheduling); TMS never creates venues.
- AMS → athletes, teams, coaches, eligibility.
- GMS (Games Mgmt) → consumes TMS schedules, results, medals, standings.
- Reporting → consumes matches, results, participation, statistics.
- Notifications → registration, schedule published, match reminders, result published, winner announcement.
- Implicit link to [[module-bms]]: BMS notes that tournament bookings should block public bookings for the reserved time — TMS is the source of those facility reservations during scheduling. This is the *only* current TMS↔BMS link.
- **Vision, not planned:** after a tournament is created, an admin may want to list its matches — or the tournament as a whole — for end users to book. Nothing about this is designed yet, including which module would surface it. Treat any TMS↔[[module-ticketing]] or TMS↔[[module-bms]] booking relationship beyond the reservation-blocking line above as unbuilt intent, not architecture.

**Finalized decisions (should not be revisited without a business-requirement change):** hierarchy as above; Sports Library owns sports metadata; draw publication locks the bracket; scheduling starts only after draw publication; match generation is automatic post-publication; Round Robin group-wise / Knockout round-wise / Double Elimination bracket-wise display; Bronze medal match configurable; round names configurable; multi-stage competitions supported; sport-specific behavior should be config-driven where possible.

**Format-wise configuration specs (detailed logic and rules, added 2026-07-13):** [[module-tms-stage-architecture]] (Competition→Stage→Round→Match model, 2-stage max, stage lifecycle, progression), [[module-tms-format-round-robin]] (groups, group size, play-count, allocation/seeding methods, qualification incl. top-N+best-losers, tiebreakers, draw/participant-modification rules), [[module-tms-format-elimination]] (Single/Double Elimination, draw size power-of-two rule, seeding incl. serpentine, re-seeding between rounds, bye management, round naming), [[module-tms-bronze-medal-match]] (placement-match logic, auto-generation from Semi Final losers, applicability by format).

**Open product questions:** double-elimination bracket-reset handling and Grand Final 2 / optional second final are still unresolved even after the elimination spec (flagged in [[module-tms-format-elimination]] as severely underspecified); Round Robin tiebreaker list is internally inconsistent between two sections of [[module-tms-format-round-robin]] (Head-to-Head present vs absent); Stage 1→Stage 2 qualifier-count-vs-draw-size mismatch (byes/wildcards when qualifier count isn't a power of two) is unaddressed across [[module-tms-stage-architecture]], [[module-tms-format-elimination]], and [[module-tms-bronze-medal-match]]; rescheduling rules for completed/in-progress matches, court changes, rain delays, venue changes remain open.

**Known technical constraints:** draw editing after publication is intentionally blocked; match generation depends entirely on the published draw; scheduling must never modify draw structure; sport rules should be template-driven, not embedded in code; competition data must stay isolated within its parent project.

**Guiding principles for future work:** preserve configuration-first philosophy — avoid sport-specific logic unless unavoidable; respect the finalized hierarchy; treat Sports Library/ATOM/FMS/AMS as master-data sources to consume, never own; never let scheduling/results/reporting mutate published draws; keep new features modular enough to support both small tournaments and large multi-stage federation events; validate new workflows against draw publication → scheduling → progression dependencies before shipping.

Related: [[module-tms-scoring]] (scoring/results layer), [[module-fms]] (venue/facility/court source for scheduling), [[module-bms]] (tournament reservations should block public bookings), [[module-tms-sport-taxonomy-cascade]] (GMS-sourced Sport/Gender/Category/Discipline cascade for Create Tournament), [[module-tms-tournament-listing-and-view]] (My Tournaments listing, View page navigation, per-Event-Discipline Manage/Overview page), [[module-tms-format-field]] (Field Format/Leaderboard, heats-based round structure for B5 Track events). Handoff doc dropped 2026-07-07.
