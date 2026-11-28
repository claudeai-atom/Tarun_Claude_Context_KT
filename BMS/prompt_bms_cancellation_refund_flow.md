---
name: prompt-bms-cancellation-refund-flow
description: Copy-paste build prompt for the BMS cancellation-policy setup + refund execution + dual-side tracking flow, targeting a real Next.js app on Vercel with live Razorpay integration (not a Base44 prototype). Companion to module-bms-cancellation-refund-flow and the full Specs doc.
metadata:
  type: project
---

# Build prompt — BMS Cancellation & Refund Flow (Vercel)

**Why now:** end-user cancel/reschedule already exists in product; the missing piece is
policy setup, refund computation/execution against Razorpay, and tracking on both sides.
Full design: `D:\Khelo tech\BMS - Booking Management System\Specs\Booking Cancellation &
Refund Flow.md`. See also [[module-bms-cancellation-refund-flow]].

**Scope decisions carried into this build, from the 2026-09-15 design conversation:**
- The Finance-module ownership question is deliberately kept **out of scope** here (per
  explicit instruction) — BMS calls Razorpay directly, no adapter abstraction beyond what's
  in step 5 below.
- Policy hierarchy is two levels only: **Platform Default + Facility Override** — no
  Venue-level data layer; Venue Manager RBAC scope does that job already.
- **Booking-time lock-in**: the policy snapshot is stamped onto the booking at confirmation,
  never re-derived from live policy at cancellation time.
- Only the **standard, auto-processed** path is built here. The exception/dispute/goodwill
  manual-review path is a separate future phase — not included.

**What's deliberately NOT in this build:**
- Exception/goodwill refund review flow.
- Razorpay Route / linked-accounts-per-venue — assumes a single merchant account.
- A real Finance module — refund execution stays inside BMS.

Paste the block below.

---

## PROMPT

```
This EXTENDS an existing Next.js app deployed on Vercel. Before writing anything, read the
current codebase and report back on:
- Existing booking/payment schema (booking status field + values, whether a booking already
  stores a payment_id / gateway reference).
- Whether Razorpay is already integrated (SDK, existing endpoints, existing webhook handler)
  or needs to be added from scratch.
- Existing admin panel structure and where Facility-level settings/config screens currently
  live.
- Existing notification system (email/SMS/push) and how it's triggered elsewhere in the app.
- Existing RBAC/role model — specifically whether a Venue Manager role already exists and how
  its scope (which facilities they can touch) is enforced today.

If any of these don't exist, say so explicitly and use minimal reasonable scaffolding rather
than guessing at conventions that might conflict with what's already there.

DO NOT touch the existing cancel/reschedule UI trigger point itself, existing slot/booking
creation, or existing FMS entity management — this build only adds: cancellation policy
configuration, the refund computation + execution pipeline, and tracking surfaces on both
admin and user side.

=== 1. DATA MODEL ===

Add:
- `cancellation_policy`: id, scope (platform_default | facility), facility_id (null for
  platform_default), booking_mode (per_day | subscription), tiers (ordered JSON array of
  {window_from_hours, window_to_hours, refund_percent} — must be contiguous and
  non-overlapping down to 0h), fee_refundable (bool), created_by, updated_by, updated_at.
  Exactly one platform_default row must always exist per booking_mode — seed one on migration
  if none exists (seed with 100%/>24h, 50%/12-24h, 0%/<12h).
- `booking.cancellation_policy_snapshot` (JSON): stamped onto the booking at confirmation
  time by resolving Facility override -> Platform default at that moment, then frozen. A
  later edit to `cancellation_policy` must NEVER change what an already-confirmed booking
  sees.
- `refund_request`: id, booking_id, user_id, requested_at, gross_amount, refund_amount,
  non_refundable_fee, currency, razorpay_payment_id, razorpay_refund_id (nullable until
  created), gateway_status (created|processed|failed), internal_status
  (requested|processing|completed|failed), retry_count, human_reference_id (short,
  support-facing — match whatever Booking/Invoice ID format convention already exists in the
  codebase, don't invent a new one), last_synced_at, created_at, updated_at.
- Every write to `cancellation_policy` and every internal_status transition on
  `refund_request` gets an audit log entry (actor, from, to, timestamp) using whatever audit
  pattern already exists, or a simple `audit_log` table if none does.

=== 2. ADMIN — CANCELLATION POLICY SETUP ===

Build a "Cancellation & Refund Policy" screen reachable from Facility settings.
- If no Facility-level override exists, show "Inherited from Platform default" with the
  effective tiers read-only, plus a "Customize for this facility" action that creates a
  facility-scoped row pre-filled from the platform default.
- Two independent tier tables: Per-Day Bookings, Subscriptions.
- Tier row editor: window_from / window_to (hours before start) + refund_percent, add/remove
  rows.
- Validation on save (collect and show ALL violations at once, never fail on the first one):
  tiers contiguous with no gaps/overlaps, must extend down to 0 hours, refund_percent 0-100,
  at least one tier per booking_mode in use at that facility.
- `fee_refundable` toggle in the same editor.
- Mandatory preview before save: compute and render 2-3 example scenarios against the tiers
  as currently edited (e.g. "Cancel 30h before start -> 100% refund", "Cancel 6h before ->
  0%"). Save is blocked while validation errors exist, independent of whether preview has
  rendered.
- RBAC: System Admin edits the Platform default and any facility's override. Venue Manager
  edits only facilities under venues already in their scope — reuse the existing
  scope-enforcement mechanism for Venue Manager actions, do not build a parallel one.

=== 3. BOOKING-TIME LOCK-IN ===

At the point a booking moves to Confirmed (wherever that happens today), resolve the
applicable `cancellation_policy` (Facility override if one exists for that booking_mode, else
Platform default) and write it as `booking.cancellation_policy_snapshot`. This is a one-time
stamp — nothing later re-reads live `cancellation_policy` rows for an existing booking.

=== 4. USER CANCEL -> REFUND TRIGGER ===

On the existing Cancel action, before the user's final confirm:
- Compute refund_percent from `booking.cancellation_policy_snapshot` against (a) time now vs.
  slot start for per_day, or (b) unused occurrence value for subscription — unused_value =
  (remaining_occurrences / total_occurrences) * subscription_price, then apply the matching
  tier to that unused_value, not the full original payment.
- Show the computed refund amount and any non-refundable portion (if fee_refundable is false)
  BEFORE the user confirms. Never disclose this only after cancel completes.
- On confirm, in a single transaction: set booking status to Cancelled, create a
  `refund_request` row with internal_status = requested and the computed amount. Both writes
  succeed or fail together — never a cancelled booking with no refund_request, or vice versa.
- Do NOT call the Razorpay API inside this request. This transaction only writes to the DB.

=== 5. ASYNC REFUND EXECUTION (VERCEL CRON) ===

Vercel functions are stateless and short-lived — do not attempt a long-running background
worker. Instead:
- Add a Vercel Cron job (vercel.json schedule, e.g. every 5 minutes) hitting an API route
  that:
  1. Picks up `refund_request` rows with internal_status = requested.
  2. Calls Razorpay's Refunds API against `razorpay_payment_id` with `refund_amount`, using
     an idempotency key derived from `refund_request.id` — never call without one, since a
     retried cron tick must not double-refund.
  3. On synchronous success: sets internal_status = processing, stores razorpay_refund_id.
     This is NOT completion — do not mark it completed here.
  4. On synchronous failure: sets internal_status = failed, records the error, increments
     retry_count (cap retries, e.g. 3, before requiring manual attention).
- Add a Razorpay webhook endpoint (e.g. /api/webhooks/razorpay) that verifies the webhook
  signature (reject unsigned/invalid requests) and handles refund.processed /
  refund.failed / refund.speed_changed, updating the matching `refund_request` by
  razorpay_refund_id. This webhook is the source of truth for internal_status = completed or
  failed.
- Add a second Cron job (e.g. every 6 hours) that reconciles: for any `refund_request` in
  `processing` older than 48h, call Razorpay's fetch-refund API directly and update status
  from that response, rather than waiting indefinitely on a webhook that may have been
  missed.
- Guard shared-payment bookings (cart checkout, one razorpay_payment_id across multiple
  bookings): before calling Razorpay, sum all refund_amount already issued or in-flight
  against the same razorpay_payment_id and confirm the new refund won't exceed the original
  payment total; block and flag to manual review if it would.

=== 6. TRACKING — USER SIDE ===

On the Booking Detail / Booking History view, render refund status inline on any cancelled
booking: Requested -> Processing -> Completed (amount + date) -> Failed (with a
support-reference CTA showing `human_reference_id`). Pull this from
`refund_request.internal_status`, never inferred from booking status alone.

Trigger the existing notification system (detected in step 0) on: cancel-confirmed-with-
amount (immediate), refund-completed (only after webhook/reconciliation confirms it, never
off the synchronous Razorpay response), refund-failed (user + admin).

=== 7. TRACKING — ADMIN SIDE ===

Add a Refund Ledger view (wherever admin reporting/booking-management screens currently
live): all `refund_request` rows, filterable by internal_status, with `failed` surfaced as an
actionable queue rather than mixed into the general list. Each row links to
`razorpay_refund_id` and `human_reference_id` for support cross-reference, and shows the
audit trail of status transitions.

=== VERIFY ===
1. Creating a Facility-level policy override with a gap in its tiers (e.g. missing 6-12h) is
   blocked at save with a clear validation message; a valid contiguous set saves
   successfully.
2. A booking confirmed under one policy still shows that same policy's refund math when
   cancelled, even after an admin edits the facility's policy in between.
3. Cancelling a booking creates exactly one refund_request in the same transaction as the
   cancellation; the Razorpay API is not called synchronously in that request.
4. The cron job picks up a `requested` refund_request, calls Razorpay, and moves it to
   `processing`; a subsequent simulated webhook call moves it to `completed`, and the user's
   Booking Detail reflects that status with no page-specific hack.
5. Two refund_requests against the same shared payment cannot together exceed the original
   payment amount.
6. A refund stuck in `processing` past 48h gets corrected by the reconciliation cron rather
   than staying stuck indefinitely.
```

---

## Notes on choices made in this build

- **Cron-polled queue instead of a background worker** — Vercel's serverless functions can't
  run long-lived processes, so the "decouple the Razorpay call from the user's cancel
  request" design from the conversation is implemented as a DB-backed queue plus a scheduled
  Cron hit, not a persistent worker.
- **Finance-module question deliberately excluded** — per instruction, this build treats BMS
  owning the Razorpay call as a given, not a decision to revisit mid-build.
- **Booking-time lock-in is a correction from earlier in the design** — the policy snapshot
  was first sketched as computed live at cancellation time; locking it at booking-confirm
  time instead means a policy edit only ever affects bookings made after the edit, so no
  impact-handling ceremony is needed on the policy-edit screen itself.
- **Exception/dispute path is a stub-free omission, not a TODO left in the code** — don't have
  the agent scaffold a manual-review UI it can't wire to anything real yet.
