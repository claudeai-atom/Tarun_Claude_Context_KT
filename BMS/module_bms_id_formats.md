---
name: module-bms-id-formats
description: BMS Booking ID and Invoice ID format specification — venue/date-coded booking sequence with subscription parent/child split, GST-compliant sequential invoice numbering.
metadata:
  type: project
---

Related: [[module-bms]].

## Booking ID

`BK-{VenueCode}-{YYMMDD}-{Seq}`

Example: `BK-DLNS01-260912-000482`

- **VenueCode** — short code copied from [[module-fms]] at the moment of booking creation. This is a snapshot, not a live reference: if the venue is later renamed/recoded in FMS, historical Booking IDs must not change. Matches the existing rule that BMS never duplicates FMS data as a *live* dependency, but a point-in-time copy for an immutable ID is fine.
- **YYMMDD** — date the booking was *created*, not the slot date. Booking-creation date is stable and unambiguous; slot date can be edited/rescheduled.
- **Seq** — zero-padded, monotonic **per venue per day**, resets at midnight. Chosen over a single global counter to keep IDs short and to let ops staff read approximate daily volume off the ID itself (support/FOP lookup use case). Trade-off accepted: the counter is now scoped per (venue, day) instead of one global increment — the generator must guarantee this scoping is atomic per venue to avoid duplicate sequence numbers under concurrent bookings.

### Subscription parent/child split

Per [[bms_subscription_flow_design]] and [[bms_slot_edit_delete_impact_model]], a subscription booking must support per-occurrence tracking (individual cancellation, individual impact rollup when admin edits/deletes a slot).

- **Parent ID** (the subscription itself): `BK-DLNS01-260912-000482`
- **Occurrence IDs** (each dated instance under the subscription): `BK-DLNS01-260912-000482-01`, `-02`, `-03`, …

The parent ID is what appears on the invoice line item and in the subscriber's top-level booking history. Occurrence IDs are what get individually cancelled, refunded, or flagged in the per-subscriber impact rollup — they always resolve back to their parent for reporting.

A single Pay & Play (non-subscription) booking has no children; its own ID is both parent and occurrence.

## Invoice ID

`INV/{ModuleCode}/{FY}/{Seq}`

Example: `INV/BMS/2526/000117`

- **ModuleCode** — `BMS`, `TKT` (Ticketing), etc. Keeps each module's invoice numbering as its own sequential series, so GST reconciliation per revenue stream stays clean even though all modules share one ID format. This anticipates Ticketing and any future billing module (GMS, AMS) reusing the same scheme rather than inventing their own.
- **FY** — Indian financial year shorthand, e.g. `2526` for FY 2025–26 (Apr 1 – Mar 31). The sequence resets on April 1, not January 1.
- **Seq** — strictly sequential, **no gaps**, within a (ModuleCode, FY) series. This is a GST legal requirement, not a style preference: invoice numbers must be unique and sequential within a financial year. A cancelled/reversed invoice must be voided in place (kept in the sequence, marked cancelled) — never deleted or skipped.

### Ownership note

[[module-bms]] currently attributes Transactions/Settlement/Refunds to a Finance module that hasn't been scoped yet. Invoice generation should live there (or in a shared Payment layer), not inside BMS itself — BMS should only ever *reference* an Invoice ID, never mint one. This spec defines the format now so it doesn't need retrofitting once Finance is built, per the decision to design for GST compliance from the start rather than starting with an opaque ID.

### Booking ↔ Invoice relationship

One invoice can cover many bookings (cart checkout across multiple slots, or a subscription paid upfront covering all its occurrence IDs). Booking ID and Invoice ID are never derived from one another and are never reused — matching the principle already established in [[module_ticketing]] (Ticket ID and Invoice ID are separate, Invoice IDs never reused).

## Open questions

- Who owns the atomic per-(venue, day) sequence counter — BMS's own service, or a shared ID-generation service used across modules? Needs to be decided before implementation to avoid race conditions on concurrent bookings at the same venue.
- Does a partially-refunded subscription (some occurrences cancelled, not all) need its own credit-note ID, or does it just adjust the existing invoice? Not yet designed — flagged for when refund policy (open question in [[module-bms]]) is resolved.
