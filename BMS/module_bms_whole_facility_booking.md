---
name: module-bms-whole-facility-booking
description: BMS problem + working direction for booking a whole facility/venue; bundle pricing rule over zone inventory, not a new inventory type. Paused 2026-10-27, open decisions listed.
metadata:
  type: project
---

# BMS — Whole Facility / Venue Booking (paused 2026-10-27)

Source flow diagram: `BMS/Booking Management Flow.png`

## Problem
Users can book zone slots but cannot book a whole facility or whole venue. Slots exist only at Zone level; no-overlap and capacity decrement are enforced per zone; there is no hold entity and the capacity decrement is not atomic (same root cause as the double-booking / slot-hold items in the end-user edge-case catalog).

## Options considered (from the user's flow)
1. **"Whole facility" Zone created in VMS** — rejected. Zone = area where an activity is performed; a zone representing the whole facility causes operational confusion at booking time, and breaks no-overlap + VMS ownership boundary.
2. **Multi-date / slot / zone selection in cart** — works for inventory, but gives the admin no way to hold a separate price per facility/venue.
3. **Chosen direction: bundle pricing rule.** "Whole Facility" is a pricing rule + one-click select-all, NOT inventory.

## Chosen direction (user's suggested fix)
- Admin sets a **Facility Rate** (BMS-native, per time band) on the Facility.
- If a selection covers every eligible zone in that Facility for the same window, the rate replaces the sum for that window.
- Partial selection = normal cart priced at the sum.
- Zones missing a slot in that window cannot be selected; without them it is not whole-facility and gets no Facility Rate.
- Bundle = one parent booking, one child per zone, one invoice line, all-or-nothing refund.

## Gaps raised in review (to close in the PRD)
1. **Detection**: inferring from "covers every eligible zone" is fragile (inactive/maintenance/new zones). Add explicit "Book whole facility" action setting a flag on the parent; manual select-all falls through the same server-side check. Pricing always server-side. Freeze eligible-zone set at booking time.
2. **Capacity**: zones with capacity > 1 — any existing seat holder must block a bundle; bundle child consumes full slot capacity (conditional decrement `remaining = capacity`).
3. **Pricing**: rate may exceed sum (exclusivity premium) — is "replaces" always true or lower-of? Rate per hour vs per window (band-crossing windows). Venue rate > facility rate(s) > zone sum; one bundle level only, children always zone-level. Allocate bundle price pro rata across children for zone-level reporting and admin partial cancel.
4. **Reliability**: atomic multi-zone hold in one transaction, lock zones in fixed order (zone_id) against deadlock, idempotency key. Child-row count is the scale risk (venue × multi-date) — cap per request or hold per window. Depends on the missing hold entity.
5. **Lifecycle**: snapshot zone set + price on the parent; admin disabling/shrinking one child must roll up as impacting the whole bundle (edit/delete impact model); admin-initiated child cancel needs its own rule; reuse parent/child ID suffixes from the ID-formats spec; recurring whole-facility (subscription) kept out of v1.

## Existing system context added 2026-10-29 (reopened; user asked for more options without cluttering the flow)
Per the user, these already exist and must be reused, not rebuilt:
1. **Form Builder (shared Base Platform service)** — admin builds Google-Forms-style forms; module keeps submissions in its own DB pinned to schema version; one "Configure Form" CTA per module; templates scoped Project → Industry. Phase 1 has NO payment-collection fields and NO generic approval chain (Flow Builder approvals only *proposed*; D-11/D-12). Time Engine thin (windows/deadlines). Doc: `Shared service and other modules/form-builder-context-for-pms.md`.
2. **Book for Others flow** — venue manager/admin (or permitted user) selects venue, sport etc. and books for any user or institution; data comes from slots already created; whole booking done by admin. Originates in Book&Play V2 ("book for others" if registered).
3. **Pre-booking flow in Policy Management** — admin defines which user types can book selected venues; only those user types can see/book them (audience gating by visibility).
Not yet verified (ask): does Book for Others allow an admin-entered price override; how is payment collected for it given decision #2 (online payment only, no Pay at Venue).

## User's proposed direction, 2026-10-29 (supersedes self-serve rate card for v1)
Enable multi-date/slot/zone selection for end users (pay for what they use), with **caps** (x days, y slots, z zones). Beyond the cap the flow redirects to a **bulk-booking enquiry** (Form Builder: what they need, how long, how many). Admin reviews, approves, allots the venue plus any extra amenities (charged), and issues bill + invoice + payment options. Bulk price differs from the cart sum. Purpose: stop users from abusing availability and price by selecting everything. Open points raised: cap logic (OR vs AND, scale by facility size, whole-facility coverage always = bulk), rolling per-user cap to stop cart-splitting, no hold during enquiry, payment options for bulk vs decision #2 (online only), amenities as admin invoice lines not a catalog, cart-to-form prefill, cap config in Policy Management (Venue/Cluster scope).

## Open decisions (ask first thing next session)
1. Can the Facility Rate be higher than the zone sum?
2. Rate per hour or per window?
3. Venue booking: facility rate applied per fully covered facility? Behaviour when only some facilities are fully covered?
4. Zones with capacity > 1: bundle always takes full capacity?

## Next step
Write as a PRD section alongside Slot Creation and Edit/Delete: data model, pricing precedence, case catalog.

Related: [[bms-vms-data-ownership-boundary]], [[bms-subscription-flow-design]], [[module-bms-end-user-booking-edge-cases]], [[module-bms-policy-refund-prd]], [[bms-id-formats-decision]], [[bms-slot-edit-delete-impact-model]]
