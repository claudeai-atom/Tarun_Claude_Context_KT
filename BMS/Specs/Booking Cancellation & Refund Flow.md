# Booking Cancellation & Refund Flow

Working draft feeding **§2.2** of `Book&Play V3 — Requirements.md` (flagged there as
"pending rewrite" — this is the refund half of it). Scope: what happens **after** a user
cancels via the existing end-user cancel/reschedule flow — refund eligibility, execution via
Razorpay, tracking, and triggers on both the user and venue/admin side. It does not re-design
the cancel/reschedule UI itself, which already exists.

Companion to `Slot Edit Flow — Edge Cases.md`, which already defines an **admin-initiated**
refund path (`impact_handling_log`, refund/reschedule/skip/mixed) for cases where an admin
edits or deletes a slot out from under a live commitment. This document is the **user-initiated**
counterpart: the customer cancels their own booking and a refund is owed under policy.

---

## 0. The decision that has to be made before anything else

`module_bms.md` and the RBAC PRD (**O1**) both say the same thing: **payment, refund and
settlement authority belongs to a Finance module that does not exist yet.** BMS "records the
booking; it does not authorise the money movement."

Building this flow means BMS calling the Razorpay Refunds API directly, today, because there
is nowhere else for that call to live. That is a real architecture decision, not a detail —
recommend making it explicitly rather than backing into it:

> **Recommendation:** BMS owns refund *calculation and execution* for now (calls Razorpay
> directly), but the code is structured so "compute eligible amount" and "call the payment
> gateway" are separate, swappable layers. When Finance is scoped, only the execution layer
> moves — the eligibility engine, ledger, and tracking UI don't change. Treat every Razorpay
> call in this doc as sitting behind a `PaymentGatewayAdapter` interface, not a direct SDK call
> scattered through booking-cancellation code.

**OPEN — confirm this is acceptable as an interim state**, and confirm BMS's Razorpay
integration is a single merchant account (one settlement pool) and **not** Razorpay Route /
linked accounts per venue. That fork changes everything below: Route means a refund can fail
because a *venue's* linked-account balance is insufficient, which surfaces as a venue-facing
problem, not just a gateway problem. The rest of this document assumes **single merchant
account, no Route** — flag if that's wrong.

---

## 1. Data model additions

### `refund_request` (new — user-initiated path)

```
id, booking_id | subscription_id, user_id, requested_at, cancellation_reason,
policy_snapshot (JSON: matched tier, %, window basis, policy version),
gross_amount, non_refundable_fee, promo_adjustment, tax_adjustment, refund_amount, currency,
refund_destination (original_source|wallet_credit),
razorpay_payment_id, razorpay_refund_id, gateway_speed (normal|optimum),
gateway_status (created|processed|failed), internal_status
  (requested → auto_approved | pending_review → processing → completed | failed
   | manual_review | reversed),
initiated_by (system|admin), approved_by (nullable — set only on manual_review path),
retry_count, last_synced_at, last_updated_by, last_updated_at
```

`policy_snapshot` matters for the same reason `subscription_snapshot` exists elsewhere in
BMS: if the facility edits its cancellation policy after the request is created, the already-
computed refund must not silently recompute against the new policy.

**`refund_destination`** — added per the 2026-09-16 scope pass ("wallet credits vs original
source"). Default is `original_source`; a `wallet_credit` path can be offered as a faster
alternative where the platform has a wallet construct, but original-source remains the
default since refunding to a different instrument than the one charged has its own regulatory
constraints (RBI/NPCI, for card/UPI) — this is a destination choice, not a refund-*amount*
modifier. (Deliberately **not** modeling "payment-method-specific refund %" from the scope
input — that would conflate a business eligibility rule with `gateway_speed`, which already
captures the actual payment-method-driven variable, i.e. how fast a refund settles, not how
much is owed.)

**`promo_adjustment` / `tax_adjustment`** — split out from `refund_amount` so the breakdown
shown to the user (ticket/slot amount, cancellation fee, tax, promo adjustment, final refund —
per the 2026-09-16 scope input's transparency requirement) is reconstructable from stored
fields rather than re-derived. See R11 for what "promo adjustment" means on cancellation.

**`reversed`** added to `internal_status` — a refund that completed and was later clawed back
(chargeback, gateway reversal). Previously unmodeled; the 2026-09-16 scope input's status
list surfaced the gap.

**Recommend this same entity (or the same execution pipeline behind it) is what
`impact_handling_log`'s admin-initiated refunds ultimately call**, rather than building a
second, parallel Razorpay-calling code path. Two independent refund pipelines is exactly the
kind of drift that causes "which system actually issued this refund" support tickets.

### `refund_line_item` (new — replaces the cumulative-tracking workaround for R2)

```
id, refund_request_id, booking_id, razorpay_payment_id,
line_gross_amount, line_refund_amount, line_fee_refundable_amount
```

When one Razorpay payment covered multiple slots in a single cart checkout (R2), a single
`refund_request` on one of those bookings still needs to prove its refund amount is scoped
to that booking's line-item share, and that the running total across all `refund_request`s
against that `payment_id` can never exceed what was actually paid. The original spec handled
this by summing `refund_amount` across `refund_request` rows filtered by `razorpay_payment_id`
— workable, but implicit. `refund_line_item` makes the per-booking share an explicit, stored
fact instead of something recomputed at over-refund-check time, and gives the admin refund
ledger a real join key for "show me everything refunded against this one payment."

### `cancellation_policy` (new — Facility/Admin-configurable)

```
id, scope_type (platform|facility), scope_id (null for platform),
booking_mode (per_day|subscription), tiers: [
  { window_from_hours, window_to_hours, refund_percent }
], fee_refundable (bool), tax_refundable (bool), max_cancellations_per_period
  (nullable int, abuse-limit — see R10), version, is_active,
created_by, updated_by, updated_at, is_default_fallback
```

**O-2 — RESOLVED: Facility level**, not Venue. Matches where price/capacity already live
(BMS data-ownership boundary) — a venue's swimming pool and its badminton court plausibly
want different cancellation windows. A `Venue`-level tier was considered (per the 2026-09-16
scope pass) but rejected: BMS's Venue Manager RBAC scope already governs at the venue level
operationally, and adding a second scope *layer* on top of it just for policy creates an
override-resolution problem with no BMS-specific need driving it — Facility is the one level
that actually varies (see §-precedence below). This mirrors why Ticketing-shaped concepts
like Event/show-level or Ticket-category-level policy don't get a layer here: BMS has no
event/show or ticket-category entities to attach them to.

A platform-level `is_default_fallback = true` row is required so a facility that never
configures a policy still has deterministic behaviour instead of an undefined state — this
is the same failure mode as the "no refund policy currently" gap already flagged in
`module_bms.md`.

**Precedence (only two levels, no combining):** a booking resolves its policy by looking for
a `facility`-scoped, `is_active` row matching the booking's facility + booking_mode; if none
exists, it falls back to the `platform`-scoped `is_default_fallback` row for that
booking_mode. Whichever single row matches is authoritative — there is no partial inheritance
or field-by-field merging between platform and facility policies.

**Versioning:** policy edits never mutate a row in place once any booking has snapshotted it.
An edit creates a new row (`version` incremented, old row's `is_active → false`); existing
`refund_request.policy_snapshot`s (frozen at booking-confirmation time, see §2.1) are
unaffected — this was already the rule via `policy_snapshot`, `version`/`is_active` just makes
it an explicit, auditable history instead of an implicit one.

**`fee_refundable` and `tax_refundable` are policy fields, not platform constants** — i.e.
Facility-configurable within whatever bounds the platform-level policy allows, matching the
2026-09-16 scope input's Amount Rules ("convenience fee refundable or non-refundable," "taxes
refundable according to accounting rule"). This resolves the §4 open question on fee
refundability in favor of configurable.

---

## 2. Flow

### 2.0 Refundability shown before payment, not just before cancellation

Gap in the original draft, surfaced by the 2026-09-16 scope pass: the flow below only shows
the refund estimate at *cancellation* time. A market-standard flow shows it at *booking* time
too — the user should never discover the cancellation rule only when they try to cancel.

At slot/subscription selection, resolve the applicable `cancellation_policy` (same resolution
as §2.1, just evaluated against "if cancelled right now") and surface:
- A badge: **Refundable** / **Partially refundable** / **Non-refundable**, derived from
  whether any tier in the resolved policy has `refund_percent > 0`.
- Where relevant, a concrete date: "Full refund available until 14 Sep, 6:00 PM" (the
  timestamp where the booking crosses into the next, lower-refund tier).

This reuses the same policy-resolution logic as §2.1 — no new eligibility engine, just an
earlier read of it, evaluated against "if the user cancelled right now" instead of "the user
just clicked cancel."

### 2.1 Cancellation → eligibility → confirmation

1. User initiates cancel (existing flow). Before the cancel is committed, system resolves
   the applicable `cancellation_policy` for the booking's facility + booking_mode, matches
   the time-to-slot-start (per-day) or time-to-next-occurrence/remaining-value
   (subscription — see §2.3) against the tiers, and computes `refund_amount`.
2. **User sees the computed refund amount before confirming** — "Cancelling now refunds
   ₹450 of ₹600 (75% — outside the 24h window)." This is not optional: an unexplained
   partial-refund number after the fact is the single most common source of chargeback/
   dispute traffic in booking platforms. Confirmation screen, not a toast after the fact.
3. On confirm: booking status → `Cancelled` (existing state machine), `refund_request`
   created with `policy_snapshot` frozen and `internal_status = requested`.
4. If `refund_percent > 0`: proceed to 2.2. If `refund_percent = 0`: still create the
   `refund_request` record (amount 0) for audit/history completeness — "you cancelled,
   here's why nothing is owed" — don't just silently skip it.

### 2.2 Execution against Razorpay

1. System calls Razorpay's Refunds API against the original `razorpay_payment_id`, amount
   = `refund_amount`, with an **idempotency key derived from `refund_request.id`** — never
   call it without one, since a retried request (timeout, double-submit) must not double-
   refund.
2. On synchronous success response: `gateway_status = created`, `internal_status =
   processing`. **This is not completion** — Razorpay refunds are asynchronous, especially
   for netbanking/wallet sources (can take days); UPI/card can be near-instant. Do not mark
   the booking or notify the user as "refunded" off the synchronous response.
3. Razorpay webhook (`refund.processed`, `refund.failed`, `refund.speed_changed`) is the
   source of truth for final state. Webhook handler updates `gateway_status` and
   `internal_status`, verifying the webhook signature (standard Razorpay requirement —
   stating it because a missed signature check is a real historical class of payment-webhook
   vulnerability).
4. **Reconciliation job (scheduled, e.g. every 6h):** for any `refund_request` in
   `processing` older than an expected SLA (recommend 48h), poll Razorpay's fetch-refund API
   directly rather than waiting indefinitely on a webhook. Webhooks get missed or delayed;
   a system that only reacts to webhooks will accumulate silently-stuck refunds. This is the
   single highest-leverage item for the "tracked with no flaws" requirement.
5. On `failed`: `internal_status = manual_review`, and the record surfaces in an
   admin-facing refund queue (see §2.4) — never a dead end the user can't see and admin
   doesn't know exists.

### 2.3 Subscription cancellation

Subscriptions were paid as one lump sum for a cycle; cancelling mid-cycle needs a proration
step before the window-based policy even applies:

1. Compute `unused_value` from the `subscription_snapshot` (already defined in the Edit/
   Delete impact model): `(remaining_occurrences / total_occurrences) × subscription_price`.
2. Apply the subscription-scoped `cancellation_policy` tier to `unused_value`, not to the
   full original payment. The tier's time basis for a subscription is naturally "time to the
   *next* unconsumed occurrence," not the whole cycle.
3. Everything from §2.2 onward is identical — one `refund_request`, one Razorpay refund call,
   against the original subscription payment.

### 2.4 Tracking — both sides

**User side (Booking History):** each cancelled booking shows refund status as one of
*Requested → Processing → Completed (₹X credited, [date]) → Failed (under review, [support
reference]) → Reversed (if applicable)*. Status must be pulled from
`refund_request.internal_status`, not inferred from booking status — `Cancelled` and `refund
completed` are different facts and both need to be visible. Alongside status, show the
breakdown from `refund_request` (slot/subscription amount, cancellation fee, tax adjustment,
promo adjustment, final refund) and the `razorpay_refund_id` as the user-facing reference
number — per the 2026-09-16 scope input, an unexplained single number is where trust is lost.

**Admin/Venue Manager side:** a Refund Ledger view, filterable by status, with
`manual_review` items surfaced as an actionable queue (not buried in a general list) since
those are the ones that need a human. Each row drills into `razorpay_refund_id` for support
cross-reference, and into `refund_line_item` when the payment covered multiple bookings.

### 2.5 Role model (System Admin / Venue Manager — BMS's actual two roles)

Trimmed from the 2026-09-16 scope input's admin/venue-manager split down to what BMS's
existing RBAC model ([[module_bms_rbac_decisions]]) actually supports — no "organizer" or
"pause refunds for a show" concepts, since BMS has neither organizers nor shows.

**System Admin:**
- Creates/edits the platform-level default `cancellation_policy` (both booking_modes).
- Sets whether Venue Managers may create Facility-level overrides at all, and within what
  bounds (e.g. a floor on `refund_percent` a facility override can't go below) — this is a
  platform-level policy field, not a separate permission; keeps the RBAC model from growing a
  new resource for what's really a config constraint.
- Resolves `manual_review` items and any goodwill/above-policy exception — this is the scope
  that actually extends **O1** (RBAC PRD refund-authority gap), per the existing narrowing:
  most refunds here are policy-driven and system-executed, so O1 only needs to cover this
  exception path, not "every refund."
- Views refund analytics/ledger across all venues.

**Venue Manager (own venue's facilities only, matching existing BMS scope rules):**
- Creates/edits Facility-level `cancellation_policy` overrides for their own venue's
  facilities, within Admin-set bounds.
- Views their own venue's refund ledger only (same absence-based visibility pattern as the
  rest of BMS RBAC).
- Triggers admin-initiated refunds via Impact Handling (existing path, unchanged) — this is
  where "venue-caused cancellation → full refund" already lives; no separate policy template
  is needed for it (see below).

Not carried over from the scope input: a distinct "approve exception requests" venue-manager
capability — collapses into the existing Venue Manager scope on Impact Handling, and doesn't
need its own permission unless a real case shows Admin-only exception approval is too
centralized.

### 2.6 Policy presets (trimmed to what BMS's booking model actually has)

The 2026-09-16 scope input proposed six policy "templates." Most assume events/shows/tickets;
two are real BMS needs and already covered elsewhere in this doc, so no template abstraction
is needed on top:

- **Standard tiered** (the default shape in §1/§2.1) — covers the general case.
- **Strict non-refundable** — just a policy row whose only tier is `refund_percent = 0`
  everywhere; no separate "type" needed, it's a data state of the same entity.
- **Subscription proration** — already §2.3, not a template, a computation step.
- **Venue-caused cancellation (full refund)** — already the Impact Handling /
  `impact_handling_log` path (admin-initiated, not this document's user-initiated path).
- **Manual approval** — already the `manual_review` / `approved_by` path in §2.2.5.

**Explicitly parked, not built:** a paid "zero-cancellation protection" add-on (pay extra at
booking for a better refund window) — BMS has no add-on/ancillary-purchase concept today, so
there's nothing for this to attach to. Worth a future pass if/when BMS grows an add-ons
entity, not before.

**Notifications (existing Notifications module, per `module_bms.md` §on integrations):**
cancellation-confirmed-with-amount (user, immediate), refund-completed (user), refund-failed
(user — "delayed, we're on it" — and admin, actionable). Do not fire a notification off the
synchronous Razorpay response for "completed" — only off the webhook/reconciliation-confirmed
state, or the notification will lie ahead of the actual money movement.

---

## 3. Edge cases

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| R1 | User double-clicks Cancel, or cancels from two tabs/devices. | Two `refund_request` rows, two Razorpay refund calls against one payment. | Booking-level lock on cancel; second attempt reads existing `refund_request` and shows its status instead of creating a new one. |
| R2 | Booking's payment covered **multiple slots in one cart checkout** (one Razorpay `payment_id`, several `booking_id`s). | Refunding the full payment amount refunds slots the user didn't cancel. | Refund is always scoped to the cancelled booking's line-item share of the payment, recorded explicitly in `refund_line_item` (§1). Sum `line_refund_amount` across all `refund_line_item` rows for a given `razorpay_payment_id` so the running total can never exceed the original payment — don't rely solely on Razorpay's own over-refund guard. |
| R3 | Venue edits its `cancellation_policy` while a `refund_request` is already `processing`. | Recomputing against the new policy changes an amount the user was already shown and confirmed. | `policy_snapshot` is frozen at request time and is authoritative for that request, always. Policy edits are forward-only. |
| R4 | Razorpay refund fails permanently (e.g. original payment method's refund window has lapsed — common past ~180 days, or account closed). | User is owed money with no gateway path back to the original instrument. | `manual_review` queue item names the failure reason from Razorpay's response; resolution is a manual off-platform payout, logged against the same `refund_request` with an internal reference — the record must not just sit at `failed` forever with no resolution path. |
| R5 | Webhook never arrives (delivery failure, endpoint downtime) and the refund actually succeeded at Razorpay. | Booking shows "Processing" indefinitely; user disputes/charges back believing they weren't refunded. | Reconciliation job (§2.2.4) is the backstop — this is exactly the case it exists for. No refund should be able to stay in `processing` past the SLA window without an active poll. |
| R6 | Admin-initiated refund (Impact Handling, from the Edit/Delete flow) and a user-initiated cancellation happen to target the same booking in the same window (e.g. admin disables the slot right as the user is cancelling it). | Two refund attempts against one payment from two different subsystems. | This is the strongest argument for the shared-pipeline recommendation in §1 — one `payment_id`-scoped lock/ledger, regardless of which flow (Impact Handling vs self-cancel) initiated it. **OPEN — confirm both flows are required to go through the same execution layer**, not just similar-looking parallel ones. |
| R7 | Freeze window (per Slot Edit spec, recommend 2h pre-start) — can a user even cancel inside it? | Undefined interaction between the edit-side freeze window and end-user self-cancel. | Recommend the cancellation policy's own tiers govern this (e.g. a 0%-refund tier for <2h is the natural way to discourage last-minute cancels) rather than a separate hard block — keeps one mechanism instead of two overlapping ones. |
| R8 | Subscription cancelled with zero remaining occurrences (already fully consumed). | `unused_value` = 0; a refund_request for ₹0 offers nothing but should still exist. | Same as §2.1.4 — create the record at ₹0 for audit completeness, don't skip it. |
| R9 | Currency/rounding on partial-percentage refunds (e.g. 75% of ₹601). | Paise-level rounding drift between what BMS computes and what Razorpay accepts. | Round to the nearest paisa using the same rounding rule Razorpay's API expects (standard half-up at 2 decimals); store the exact `refund_amount` sent, not a re-derived one, for audit. |
| R10 | User cancels and rebooks repeatedly (deliberate abuse, or unrelated to abuse — a slot-shopping pattern that still ties up inventory). | Facility loses bookable capacity to a user who never intends to keep a slot; no current limit exists. | `cancellation_policy.max_cancellations_per_period` (nullable — off by default) lets a facility cap cancellations per user per rolling period; past the cap, further cancellations still go through (never block a cancel outright) but the refund drops to `manual_review` instead of auto-processing. Added per the 2026-09-16 scope input. |
| R11 | A promo code / discount was applied at booking time; the booking is later cancelled. | Unclear whether the refund should be based on the discounted amount paid, or the discount itself needs separate reversal (e.g. one-time-use promo becoming available again). | Refund is always against the amount actually paid (post-discount) — never the pre-discount list price. `refund_request.promo_adjustment` records the discount that applied, for audit/reporting only; whether a one-time promo code becomes reusable again after a refund is a promo-engine question outside this doc's scope, not a refund-calculation one. |

---

## 4. Open decisions needed

| Ref | Decision |
|---|---|
| §0 | Confirm BMS owns Razorpay refund execution as an interim state ahead of a Finance module, and confirm single-merchant (no Route/linked accounts). |
| ~~O-2~~ | ~~Cancellation policy scope: Facility or Venue level?~~ **Resolved 2026-09-16: Facility**, with a strict two-level (platform/facility) precedence — see §1. |
| R4 | Manual off-platform payout process/owner when a Razorpay refund fails permanently. |
| R6 | Whether admin-initiated (Impact Handling) and user-initiated cancellation refunds are required to share one execution pipeline. (Recommend yes.) |
| ~~—~~ | ~~Is the platform/convenience fee ever refundable, or always excluded from `refund_amount`?~~ **Resolved 2026-09-16: configurable**, via `fee_refundable`/`tax_refundable` on `cancellation_policy`, bounded by whatever the platform-level policy allows Facility overrides to do — see §1. |
| — | RBAC: does `manual_review` resolution and any refund **above** the computed policy amount (goodwill/exception) require a distinct permission, extending **O1** from the RBAC PRD, or does existing Admin scope already cover it? §2.5 assigns this to System Admin by default — still needs RBAC-PRD confirmation, not just a default in this doc. |
| — | Does BMS want a `wallet_credit` refund-destination option (§1) built now, or should `refund_destination` be modeled but hard-coded to `original_source` until BMS has a wallet construct at all? |
| — | `max_cancellations_per_period` (R10) — is a per-user abuse cap actually wanted for v1, or is this premature given no abuse pattern has been observed yet? Field is nullable/off-by-default specifically so it can ship unused until there's a reason to turn it on. |

---

## 5. Amendments this document requires in the V3 PRD

- **§2.2** — this document *is* the refund half of the pending End User section; cancellation
  UI/reason-capture/reschedule-vs-cancel choice still needs its own pass (out of scope here —
  that flow already exists per current product).
- **New data model entities** — `refund_request`, `cancellation_policy`, `refund_line_item`
  (added 2026-09-16) — alongside the existing `conflict_management` / `impact_handling_log`
  from §2.1's Edit/Delete section.
- **RBAC PRD (O1)** — note that most refunds under this design are system-executed against a
  pre-configured policy, not admin-authorised per instance; O1's permission gap narrows to the
  `manual_review` / goodwill-exception path only. §2.5 proposes this sits with System Admin by
  default. Recommend resolving O1 with this scope in mind rather than as "every refund needs a
  permission check."
- **New UI requirement (§2.0)** — refundability badge (Refundable / Partially refundable /
  Non-refundable) and refund-window date shown at slot/subscription selection, before payment
  — not just at cancellation time. This is a booking-flow change, not just a cancellation-flow
  one, so it belongs in whatever PRD section owns slot selection, cross-referenced here.
