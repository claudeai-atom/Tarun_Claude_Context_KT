---
name: prompt-bms-cancellation-refund-flow-scratch
description: Copy-paste build prompt for a FROM-SCRATCH standalone demo of the BMS cancellation-policy + refund flow on Vercel, with a top-right Admin/End User persona switcher instead of real auth. Companion to prompt-bms-cancellation-refund-flow (which assumes an existing codebase) — use this one when there's no existing app to extend.
metadata:
  type: project
---

# Build prompt — BMS Cancellation & Refund Flow (from scratch, Vercel)

Use this instead of [[prompt-bms-cancellation-refund-flow]] when there's no existing BMS app
to extend — this scaffolds a standalone demo covering just enough surface area (Facilities,
Bookings, Subscriptions) to exercise the full cancellation-policy + refund pipeline
end-to-end, with a persona switcher instead of real login.

**Same business-logic decisions as the extend-existing version:** two-level policy hierarchy
(Platform Default + Facility Override), booking-time policy lock-in, atomic cancel +
refund_request creation, Razorpay call deliberately NOT synchronous (Vercel Cron-polled
queue), webhook as source of truth, reconciliation cron. Full design:
`Booking Cancellation & Refund Flow.md`.

**Simplifications specific to this scratch build (flag if any are wrong):**
- Only two personas — **Admin** (System Admin + Venue Manager collapsed into one role for
  this demo) and **End User**. Real System Admin vs Venue Manager scoping from the RBAC model
  is not built here.
- No FMS Venue/Zone hierarchy — Facility is a flat top-level entity, just enough to hang a
  cancellation policy and a price off of.
- Razorpay in **Test Mode** (test API keys, test webhook secret) — real SDK, real signature
  verification, real async refund lifecycle, just no real money.

Paste the block below.

---

## PROMPT

```
Build a new Next.js (App Router) app, deployed on Vercel, demonstrating the BMS cancellation-
policy and refund flow end-to-end. This is a standalone demo, not an extension of an existing
codebase — set up the full stack yourself:
- Next.js + TypeScript, Tailwind for styling.
- Postgres (Vercel Postgres or Neon) via Prisma.
- Razorpay Node SDK in TEST MODE (use env vars for key_id/key_secret/webhook_secret — do not
  hardcode keys).

=== 0. GLOBAL LAYOUT — PERSONA SWITCHER ===

Add a persistent top bar present on every page. On its top-right corner, render a two-option
switcher: "Admin" / "End User". This is a DEMO AFFORDANCE, not real authentication — no
login screen, no session. Switching:
- Instantly changes which nav/sidebar and set of routes are active (Admin nav: Facilities,
  Cancellation Policy, Refund Ledger. End User nav: My Bookings, Book a Slot).
- Persists across page reloads (localStorage or a URL param — your choice) so refreshing
  doesn't silently bounce back to the default persona.
- Does NOT gate or fake actual permission logic — server-side validation for admin actions
  (e.g. saving a policy) still checks a real role, it's just that in this demo the switcher is
  the only way that role gets set (store the current persona in a cookie the API routes also
  read, rather than trusting a client-only flag for anything that writes data).

=== 1. DATA MODEL ===

Minimal entities, just enough to exercise the flow:
- `facility`: id, name.
- `user`: id, name, email (seed 2-3 demo users).
- `booking`: id, user_id, facility_id, booking_mode (per_day | subscription), slot_start_time
  (for per_day) or subscription_id (for subscription), price, status
  (confirmed|cancelled), razorpay_payment_id, cancellation_policy_snapshot (JSON, stamped at
  confirm time — see §3).
- `subscription`: id, facility_id, total_occurrences, remaining_occurrences,
  next_occurrence_at, price.
- `cancellation_policy`: id, scope (platform_default | facility), facility_id (null for
  platform_default), booking_mode (per_day | subscription), tiers (ordered JSON array of
  {window_from_hours, window_to_hours, refund_percent} — contiguous, non-overlapping, down to
  0h), fee_refundable (bool), created_by, updated_by, updated_at. Exactly one platform_default
  row per booking_mode must always exist; seed with 100%/>24h, 50%/12-24h, 0%/<12h.
- `refund_request`: id, booking_id, user_id, requested_at, gross_amount, refund_amount,
  non_refundable_fee, currency, razorpay_payment_id, razorpay_refund_id (nullable),
  gateway_status (created|processed|failed), internal_status
  (requested|processing|completed|failed), retry_count, human_reference_id, last_synced_at,
  created_at, updated_at.
- `audit_log`: id, entity_type, entity_id, actor, from_value, to_value, created_at. Write one
  row on every `cancellation_policy` change and every `refund_request.internal_status`
  transition.

Seed script: 2 facilities (one with a Facility-level override, one relying purely on
Platform Default), the 2-3 demo users, a handful of already-confirmed bookings across both
booking_modes with `cancellation_policy_snapshot` already stamped (mix of "will refund fully,"
"will partially refund," "will not refund" so all three states are demoable immediately
without needing to create new bookings first).

=== 2. END USER — CREATE A REAL BOOKING (so there's a real payment to refund) ===

Seeded bookings can carry a placeholder razorpay_payment_id for display purposes, but they
can't actually be refunded through Razorpay's API since no real payment exists behind them.
Add a minimal "Book a Slot" flow in the End User persona: pick a facility + time, pay via
Razorpay Checkout (test mode, test card), and on payment success create a `booking` row with
the REAL razorpay_payment_id. This is the only booking that can be used to demo a real
cancel -> cron -> webhook -> completed cycle end to end; say so in the UI (e.g. a small badge
"Live payment — refund flow is fully testable" vs seeded bookings showing "Demo data —
refund UI only, not wired to a real payment").

=== 3. ADMIN — CANCELLATION POLICY SETUP ===

"Cancellation Policy" screen under the Admin persona, per facility:
- If no Facility-level override exists, show "Inherited from Platform default" (read-only
  effective tiers) with a "Customize for this facility" action that creates an override
  pre-filled from the platform default.
- Two independent tier tables: Per-Day Bookings, Subscriptions. Row = window_from / window_to
  (hours before start) + refund_percent, add/remove rows.
- Validation on save, all violations shown at once: tiers contiguous with no gaps/overlaps,
  must extend down to 0 hours, refund_percent 0-100, at least one tier per booking_mode.
- `fee_refundable` toggle.
- Mandatory preview before save: compute and render 2-3 example scenarios against the
  currently-edited tiers (e.g. "Cancel 30h before -> 100% refund", "Cancel 6h before -> 0%").
  Save blocked while validation errors exist.

=== 4. BOOKING-TIME LOCK-IN ===

Wherever a booking is created/confirmed (both the seed script and the real "Book a Slot" flow
in §2), resolve Facility override -> Platform default for that booking_mode at that moment and
write it into `booking.cancellation_policy_snapshot`. Nothing later re-reads live
`cancellation_policy` rows for an existing booking — a policy edit only affects bookings
created after the edit.

=== 5. END USER — CANCEL -> REFUND TRIGGER ===

On "My Bookings," a Cancel action per confirmed booking:
- Compute refund_percent from `booking.cancellation_policy_snapshot` against time-to-slot-
  start (per_day) or unused-occurrence value (subscription: unused_value =
  remaining_occurrences / total_occurrences * price, then apply the matching tier to that).
- Show the computed refund amount (and non-refundable portion, if fee_refundable is false)
  BEFORE the user confirms cancellation.
- On confirm, in a single transaction: booking.status = cancelled, create a `refund_request`
  with internal_status = requested and the computed amount. Both writes succeed or fail
  together. Do NOT call the Razorpay API inside this request.

=== 6. ASYNC REFUND EXECUTION (VERCEL CRON) ===

- Vercel Cron job (vercel.json, every 5 minutes) hitting an API route that picks up
  `refund_request` rows with internal_status = requested, calls Razorpay's Refunds API
  against `razorpay_payment_id` with an idempotency key derived from `refund_request.id`, sets
  internal_status = processing and stores razorpay_refund_id on synchronous success (this is
  NOT completion), or internal_status = failed with retry_count incremented (cap at 3) on
  synchronous failure.
- Webhook endpoint (/api/webhooks/razorpay) verifying the Razorpay signature, handling
  refund.processed / refund.failed / refund.speed_changed, updating the matching
  `refund_request` by razorpay_refund_id. This webhook is the source of truth for completed
  or failed.
- Second Cron job (every 6 hours) reconciling any `refund_request` stuck in `processing`
  past 48h by calling Razorpay's fetch-refund API directly.
- Guard: sum of refund_amount already issued/in-flight against one razorpay_payment_id must
  never exceed the original payment amount.

=== 7. TRACKING — END USER SIDE ===

On "My Bookings," render refund status inline on any cancelled booking: Requested ->
Processing -> Completed (amount + date) -> Failed (support-reference CTA showing
`human_reference_id`), sourced from `refund_request.internal_status`.

=== 8. TRACKING — ADMIN SIDE ===

"Refund Ledger" screen under the Admin persona: all `refund_request` rows, filterable by
internal_status, `failed` surfaced as an actionable list rather than mixed in. Each row shows
`razorpay_refund_id`, `human_reference_id`, and its audit trail of status transitions from
`audit_log`.

=== VERIFY ===
1. Switching the top-right persona instantly changes the nav and available routes, and
   survives a page refresh.
2. Seeded bookings display all three refund outcomes (full/partial/none) immediately without
   creating anything new.
3. A policy override with a gap in its tiers is blocked at save with a clear message; a valid
   contiguous set saves successfully, and a mandatory preview renders before save is allowed.
4. Editing a facility's policy after a booking already exists does not change that booking's
   already-stamped `cancellation_policy_snapshot`.
5. Booking a slot via the real Razorpay test checkout, then cancelling it, creates exactly one
   refund_request in the same transaction as the cancellation, with no synchronous Razorpay
   call in that request.
6. The cron job moves that real refund_request from `requested` to `processing`, and a real
   (or simulated) webhook call moves it to `completed`, visible on "My Bookings" without a
   page-specific hack.
7. Two refund_requests against one shared payment can't together exceed the original amount.
```

---

## Notes on choices made in this build

- **Persona switcher is explicitly a demo shortcut, not an auth system** — flagged inline in
  the prompt so the agent doesn't quietly build real login/session infrastructure instead of
  the lightweight switcher actually asked for, and doesn't accidentally let the client-only
  flag gate real writes.
- **One real payment path is mandatory, not optional** — seeded bookings alone can't prove the
  cron/webhook/reconciliation pipeline actually works, since they have no real
  `razorpay_payment_id` behind them. The "Book a Slot" flow in §2 exists so there's at least
  one booking that can run the real end-to-end cycle.
- **Admin persona collapses System Admin + Venue Manager into one role** for this demo, since
  the ask was a two-way switcher (Admin/End User), not a three-role system. Full RBAC scoping
  stays in the real design doc, not this scratch build.
