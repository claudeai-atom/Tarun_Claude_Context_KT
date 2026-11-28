---
name: module-bms
description: Booking Management System (BMS) — Sports Platform module for discovering, reserving, and paying for facilities. Architecture, decisions, known issues, open questions.
metadata:
  type: project
---

**BMS** lets users discover, reserve, and pay for sports facilities/infrastructure managed by [[module-fms]] (FMS). Supports Pay & Play, membership/subscription access, online payments, slot management, availability, booking lifecycle, and reporting. Targets govt sports complexes, academies, stadiums, and private facilities.

**Flow:** Project → FMS (Venue→Facility→Zone) → create bookable Slots → publish availability → user searches → selects slot → conflict validation → payment → confirmation → receipt → booking history.

**Architecture layers:**
- **Slot layer:** Admin/Venue Manager creates a Slot Master (facility, zone, date, time window, capacity, price, booking type). Recurring slots generate child slot instances; bookings always occur against child slots, never the recurring template.
- **Booking layer:** stores user, slot, payment, status, timestamp. Statuses: Pending Payment, Confirmed, Cancelled, Expired, Failed (extended list also includes Available, Reserved, Blocked, Maintenance).
- **Payment layer:** Booking → payment request → gateway → success → confirmed → receipt. Failed payment must auto-release the slot.
- **Booking lifecycle:** Available → Selected → Locked (temporary) → Payment → Confirmed | Payment Failed → Released/Cancelled.

**Roles:** System Admin (full config/override/reports), Venue Manager (manage own venue's slots/bookings/reports, no cross-venue access), End User (search/book/pay/cancel per policy).

**Data ownership:** FMS owns Venue/Facility/Zone/infra. BMS owns Slots/Bookings/Payments/Receipts/Availability/booking reports. Finance module owns Transactions/Settlement/Refunds.

**Key decisions already taken:**
1. Never duplicate Venue/Facility/Zone from FMS.
2. Online payment only — "Pay at Venue" removed.
3. Availability must always be real-time; no cached availability shown during booking.
4. Recurring slots generate child slots; bookings never happen on the template directly.
5. Conflict detection happens before payment — two users can't reserve the same slot simultaneously.
6. Booking history is permanent, including cancelled bookings (audit trail).

**Known product issues (unresolved):**
- Duplicate subscription plans appear when one plan covers multiple zones — needs plan-level dedup.
- Capacity deduction must be transactional to avoid overbooking under concurrent requests — this is the actual fix for double booking (CX-2 in the end-user edge-case catalog); a UI-level hold only reduces how often the race happens.
- No temporary slot lock during payment yet — two users could reach payment simultaneously for the same slot. The lifecycle diagram below names a "Locked" state that has never been designed (no hold entity, TTL, renewal, or release trigger) — see CX-1 in [[module-bms-end-user-booking-edge-cases]].
- Payment succeeds at the gateway but the confirmation webhook/callback is delayed or lost — money taken, no booking written. Not previously tracked anywhere; surfaced 2026-09-18 as C4.2 in the same catalog.
- ~~Cancellation policy undefined~~ — cancel/reschedule flow exists in product already; refund flow spec now written (2026-09-15), see [[module-bms-cancellation-refund-flow]].
- ~~No refund policy currently~~ — refund flow (Razorpay execution, Venue/Facility-configurable cancellation-window policy, dual-side tracking) drafted 2026-09-15; open decisions remain (policy scope level, Finance-module hand-off timing, Route vs single-merchant confirmation).

**Open product questions:** slot-lock duration during payment, partial payments, group bookings, overlapping bookings by one user, waitlisting, user-purchasable recurring bookings, admin capacity override, dynamic/day-time pricing, how maintenance blocks interact with existing bookings. First full pass at these now exists as a 40+ case end-user booking-flow edge-case catalog (2026-09-18) — see [[module-bms-end-user-booking-edge-cases]]; it reframes most of this list as blocked on 5 foundational gaps (CX-1–CX-5: no hold entity, non-atomic capacity decrement, undefined group-booking quantity, undefined subscription hold scope, holds unprotected by the existing price/capacity immutability rule).

**Integrations:**
- FMS (mandatory) → venue/facility/zone/availability hierarchy.
- ATOM → user profile, role, permissions.
- Payment Gateway → online payment, verification, transaction status.
- Notifications → booking confirmation/cancellation/payment success-failure/reminders.
- Reporting → booking data, revenue, utilization, occupancy.
- AMS → **not connected today, in either direction.** BMS holds *slots* and no other entity, so there is nothing for AMS to consume. The vision is to open scheduled training to end users for booking, but **which module would surface that is undecided** — do not assume BMS is the answer, and do not treat AMS↔BMS as an existing or planned dependency.
- TMS → can reserve facilities for matches/warm-up/practice; tournament bookings should block public bookings for that time.
- GMS (Games/Event Mgmt) → reserves competition/practice venues, meeting rooms, conference halls as system-generated bookings.
- Ticketing → **separate system, not integrated.** BMS books a *venue*; Ticketing books an *event*. Both draw Venue / Facility / Zone from FMS and both carry price, capacity and venue fields — that is surface similarity only, not a relationship. Different actions, different flows.

**Guiding principles:** never duplicate FMS infra data; keep booking transactions atomic (race-condition safety); separate slot templates from bookable instances; treat payment as source of truth for confirmation; full audit trail; design APIs reusable by AMS/TMS/GMS; keep BMS scoped to booking logic only, delegating infra/identity/finance to their own systems.

**Recommended next priorities (from handoff doc):** finalize booking state machine, implement slot-locking/concurrency handling, define cancellation & refund policy, complete reporting/exports, validate cross-module booking scenarios (AMS/TMS/GMS), harden payment reconciliation APIs/webhooks.

Related: [[module-fms]], [[module-bms-id-formats]], [[module-bms-cancellation-refund-flow]], [[module-bms-end-user-booking-edge-cases]]. Handoff doc dropped 2026-07-07.
