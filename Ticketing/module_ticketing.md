---
name: module-ticketing
description: Ticketing System — Sports Platform module for event ticket sales, QR validation, and entry management. Architecture, decisions, open questions, roadmap.
metadata:
  type: project
---

**Ticketing System** is the centralized platform for ticket sales and access control across sports events, tournaments, ceremonies, conferences, and other Khelo Tech events. Covers the full lifecycle: event configuration, inventory, pricing, online sales, payment, e-ticket/QR generation, entry validation, reporting, financial reconciliation. Designed as a **reusable, configurable platform** (not a fixed sports-only app) — same module should serve sports competitions, opening/closing ceremonies, concerts, conferences, government events, exhibitions.

**Entity hierarchy:** `Project → Event → Venue → Facility → Zone → Ticket Category → Inventory → Order → Ticket → Payment → Scan Log`. Future additions: Seating Layout, Reserved Seats, Promo Codes, Discount Rules, Membership Pass, Corporate/Sponsor Allocation.

**Functional scope:**
- **Admin:** create event, configure details, select venue/zones, create ticket categories, configure pricing/capacity/sale dates, publish tickets.
- **Sales flow:** browse events → select event → choose category → quantity → payment → ticket generation → email/SMS → QR code.
- **Entry validation:** venue manager scans QR → validate → allow/reject entry → record scan.
- **Reporting:** ticket sales, revenue, category-wise sales, payment status, attendance, validation logs; exportable (CSV/Excel/PDF).

**Key product decisions:**
1. Tickets are event-specific — cannot be reused across events.
2. Every ticket has a unique Ticket ID; Invoice IDs are separate and never reused.
3. QR code = one unique ticket; duplicate scans must be rejected.
4. Validation depends on event timing: too-early (reject), during event (valid), already-scanned/expired/cancelled/refunded (all reject).
5. Validation logs must always be persisted — no scan action can be lost.
6. Reports must be exportable in CSV/Excel/PDF.

**Roles:** Platform Admin (full access), Project Admin (project-level config), Ticketing Admin (tickets/pricing/inventory/reports), Venue Manager (scan tickets, view attendance), Finance (payments/revenue/settlement), Customer (purchase/download/view orders).

**Current assumptions:** online payments only, digital tickets only, QR-based real-time validation, central inventory, no offline ticket generation (offline scanner is a future item).

**Integrations:**
- ATOM (mandatory) → project, event, organization, user.
- [[module-fms]] (mandatory) → venue, facility, zone, capacity — for ticket allocation and validation.
- [[module-tms]] → match/event schedule, used when ticketing individual matches or competition sessions.
- [[module-bms]] → **not integrated. BMS and Ticketing are separate systems that happen to share an upstream source.** BMS books a *venue*; Ticketing books an *event*. Both consume Venue / Facility / Zone from [[module-fms]], and both carry fields named price, capacity and venue — that surface similarity is the only overlap. The actions and flows are entirely different. Do not infer a relationship between them from shared field names. Shared payment components remain a *possible* future convenience, not a current or planned dependency.
- Notification service → ticket confirmation, payment confirmation, event reminders, cancellation notices.
- Payment Gateway → online-only; expected to return Payment ID, status, transaction reference.

**Open questions:** reserved seating support, dynamic pricing, promo codes, membership tickets, group booking, ticket transfer, detailed refund workflow (only basic reporting planned so far), waiting list, offline scanner.

**Known edge cases not yet handled:** payment succeeds but ticket generation fails; ticket generated twice; duplicate/screenshotted QR codes; partial payment failures; payment timeout; gateway callback delay; event cancellation; venue capacity reduced after tickets sold; category sold out; simultaneous scans by multiple scanners; no internet during scanning; already-refunded or transferred ticket scanned; scan attempted after event closure.

**Roadmap:** Phase 1 (MVP) — event creation, ticket categories, inventory, pricing, online sales, payment integration, QR generation, validation, reports/export. Phase 2 — reserved seating, promo codes, discounts, bulk ticketing, corporate/sponsor allocation, cancellation, refund workflow. Phase 3 — dynamic pricing, membership/season passes, wallet, loyalty, offline validation, self-service kiosk, mobile scanner app.

**Recommended priorities for next work:** finalize the data model; design the admin event-creation flow; decide inventory model (category-based vs seat-based); build a comprehensive validation engine covering all scan/failure scenarios; document payment reconciliation/settlement; design reporting/export architecture; write detailed PRDs/APIs/schema/wireframes per feature; nail down ATOM/FMS/TMS/payment-gateway/notification integration contracts.

**Current status:** vision and integration strategy well-defined; most remaining work is detailed product design (data models, workflows, edge cases, APIs, UI) rather than architecture. Intentionally depends on ATOM for project context and FMS for venue hierarchy so it stays reusable beyond sports tournaments.

Related: [[module-fms]] (venue/facility/zone/capacity source), [[module-tms]] (match/event schedules for per-match ticketing), [[module-bms]] (potential shared payment/reporting components). Handoff doc dropped 2026-07-07.
