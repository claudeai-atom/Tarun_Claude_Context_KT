---
name: prompt-bms-cancellation-refund-flow-v0-frontend
description: Copy-paste v0.dev prompt for a FRONTEND-ONLY, no-backend prototype of the BMS cancellation-policy + refund flow — full visual status tracking, redirects, popups and validations, all driven by mock local state since v0 has no real database/Razorpay/cron. Companion to prompt-bms-cancellation-refund-flow(-scratch), which assume a real backend.
metadata:
  type: project
---

# v0 prompt — BMS Cancellation & Refund Flow (frontend-only prototype)

Use this instead of [[prompt-bms-cancellation-refund-flow]] /
[[prompt-bms-cancellation-refund-flow-scratch]] when the goal is a **clickable frontend
prototype in v0.dev**, not a real backend. There is no database, no real Razorpay call, no
cron job, no webhook — every async state transition in the real design
(`Booking Cancellation & Refund Flow.md`) has to be **simulated in the browser** so the
prototype still demonstrates the full Requested → Processing → Completed/Failed/Reversed
lifecycle end to end, not just a single static screen per state.

**Same business-logic shape as the real spec**, mocked instead of persisted: two-level policy
hierarchy (Platform Default + Facility Override) with versioning, booking-time policy
lock-in, refund preview before booking *and* before cancelling (§2.0/§2.1), line-item-scoped
refunds for multi-slot carts, a manual-review queue, and the full status tracker on both the
End User and Admin side.

Paste the block below into v0.

---

## PROMPT

```
Build a Next.js (App Router) + TypeScript + Tailwind + shadcn/ui frontend prototype of the
BMS Cancellation & Refund flow. FRONTEND ONLY — no real backend, no database, no real
payment gateway. All data lives in a single in-memory store (React Context + useReducer, or
Zustand — your choice) seeded on load and persisted to localStorage so a page refresh doesn't
reset the demo. Every "async" step (refund processing, webhook arrival, reconciliation) is
simulated client-side — see §6. Use lucide-react icons.

=== 0. GLOBAL LAYOUT ===

Persistent top bar on every page with a two-option persona switcher, top-right: "Admin" /
"End User". This is a demo affordance, not auth — no login screen. Switching persona instantly
swaps the nav (Admin: Facilities, Cancellation Policy, Refund Ledger, Manual Review.
End User: Book a Slot, My Bookings) and persists across refresh via localStorage.

Also in the top bar, a "Demo Controls" toggle (both personas) that opens a slide-over panel —
this is where the prototype simulates the passage of time and gateway/webhook events, since
there's no real backend to drive them. Document inline in the UI that this panel represents
what a Vercel Cron job + Razorpay webhook would do in the real system.

=== 1. MOCK DATA MODEL (TypeScript types + an in-memory store, no DB) ===

- Facility: id, name.
- User: id, name.
- Booking: id, userId, facilityId, bookingMode ('per_day'|'subscription'), slotStartTime
  (per_day) or subscriptionId (subscription), grossAmount, status
  ('confirmed'|'cancelled'), paymentId (fake string), cancellationPolicySnapshot (the
  resolved policy object, stamped at "confirm" time — see §4), cartId (nullable — groups
  bookings paid in one checkout, for the multi-slot scenario in §9).
- Subscription: id, facilityId, totalOccurrences, remainingOccurrences, nextOccurrenceAt,
  price.
- CancellationPolicy: id, scope ('platform'|'facility'), facilityId (null for platform),
  bookingMode, tiers: {windowFromHours, windowToHours, refundPercent}[], feeRefundable,
  taxRefundable, maxCancellationsPerPeriod (nullable), version, isActive.
- RefundRequest: id, bookingId, userId, requestedAt, policySnapshot, grossAmount,
  nonRefundableFee, promoAdjustment, taxAdjustment, refundAmount, refundDestination
  ('original_source'|'wallet_credit'), paymentId, refundId (fake string, set once
  "processing"), internalStatus
  ('requested'|'processing'|'completed'|'failed'|'manual_review'|'reversed'),
  failureReason (nullable), humanReferenceId.
- RefundLineItem: id, refundRequestId, bookingId, paymentId, lineGrossAmount,
  lineRefundAmount.
- AuditLogEntry: id, entityType, entityId, actor, fromValue, toValue, timestamp. Write one on
  every policy change and every refund_request status transition — render these as a timeline
  wherever a refund is shown in detail.

Seed: 2 facilities (one with a Facility override, one on Platform Default only), 3 demo
users, and a spread of already-confirmed bookings covering all three refund outcomes (full /
partial / none) plus one already-cancelled booking in each of `processing`, `completed`,
`failed`, and `manual_review` so every tracked state is visible immediately without the demo
operator having to drive a booking through the whole lifecycle first.

=== 2. END USER — BOOK A SLOT (with pre-booking refund visibility, §2.0) ===

"Book a Slot" flow: pick a facility, pick a per_day slot or a subscription plan. Before the
"Pay" step, resolve the effective policy (Facility override, else Platform Default) for that
facility+bookingMode and render:
- A badge: **Refundable** (green) / **Partially refundable** (amber) / **Non-refundable**
  (red), derived from whether any tier has refundPercent > 0.
- Concrete text: "Full refund if cancelled before {computed date/time}" — compute this from
  the current time + the tier boundary, not a hardcoded string.
- A "View full cancellation policy" link opening a popup with the complete tier table.

"Pay" is a fake checkout modal (amount, a disabled-looking card form, a single "Pay (test)"
button — no real gateway). On confirm: create the Booking with status='confirmed', a fake
paymentId, and cancellationPolicySnapshot stamped from the policy resolved above (not
re-resolved later — see §4). Show a success popup, then redirect to "My Bookings" with the
new booking highlighted.

=== 3. ADMIN — CANCELLATION POLICY SCREEN ===

Per facility:
- If no Facility override exists: show "Inherited from Platform Default" (read-only effective
  tiers) with a "Customize for this facility" button that opens an editable copy pre-filled
  from the platform default.
- Two independent tier editors (Per-Day, Subscription): rows of windowFrom/windowTo hours +
  refundPercent, add/remove row. feeRefundable and taxRefundable toggles.
  maxCancellationsPerPeriod optional number input ("off" by default).
- **Validate on every edit, show ALL violations at once** in a persistent inline list, not
  one at a time: tiers must be contiguous with no gaps/overlaps, must extend down to 0 hours,
  refundPercent 0–100. Save button disabled while any violation exists.
- Mandatory live preview panel next to the editor: 3 example scenarios ("Cancel 30h before →
  X% refund", "Cancel 6h before → Y%", "Cancel after cutoff → 0%") recomputed on every
  keystroke against the in-progress edit, not the saved version.
- On save: create a new policy version (don't mutate — old version's isActive→false, new row
  isActive→true, version+1). Toast "Policy updated to v{n}", redirect back to the Facility
  list. A small "Version history" expandable section shows prior versions (read-only) with
  their isActive window.

=== 4. BOOKING-TIME LOCK-IN (validation, not just a flow step) ===

Anywhere a booking is created (seed data and the real §2 flow), the resolved policy is
snapshotted onto the booking and never re-read live again. Prove this in the UI: after
editing a facility's policy in §3, go back to an existing booking made under the old policy
and show its cancellation preview is UNCHANGED — add a small "(locked to policy v{n} at
booking time)" caption wherever a booking's refund terms are shown, so this isn't just true
in the data model but visible on screen.

=== 5. END USER — CANCEL → REFUND PREVIEW → CONFIRM ===

On "My Bookings," a "Cancel" action per confirmed booking opens a popup (not a bare confirm()):
- Header: computed refund breakdown — Gross amount, Cancellation fee (if non-refundable),
  Tax adjustment, Promo adjustment (if any), **Final refund amount**, in a receipt-style list,
  computed from `cancellationPolicySnapshot` against time-to-slot-start (per_day) or
  unused-occurrence value (subscription — unused = remainingOccurrences/totalOccurrences ×
  price, tier applied to that).
- If `refundPercent === 0`: still show the popup, with a clear "You're outside the refund
  window — ₹0 will be refunded" message, not a silent no-op. Confirming still records a
  RefundRequest at ₹0 (for the tracking history to show *why* nothing is owed).
- If maxCancellationsPerPeriod is set and this user has hit it for this facility: show a
  banner in the popup — "You've reached the cancellation limit for this facility. This
  request will be reviewed manually instead of processed automatically" — and the resulting
  RefundRequest starts at `manual_review`, not `requested`.
- Two buttons: "Keep booking" (closes popup, no change) / "Confirm cancellation" (destructive
  style).
- On confirm: booking.status → 'cancelled', create RefundRequest with internalStatus =
  'requested' (or 'manual_review' per the abuse-cap case above), write an AuditLogEntry.
  Close popup, show a success toast ("Cancellation confirmed — refund of ₹X requested"),
  **redirect to My Bookings scrolled to the cancelled booking**, now showing a status tracker
  (§7) instead of the Cancel button.
- **Double-cancel guard (R1):** if a Cancel is attempted on a booking that already has a
  RefundRequest (simulate by disabling the Cancel action once one exists, or by racing two
  clicks), show a popup: "A refund is already {status} for this booking" with a link to its
  tracker — never silently create a second RefundRequest.

=== 6. STATUS SIMULATION (replaces the real cron/webhook — Demo Controls panel) ===

Since there's no backend, the Demo Controls slide-over (§0) is how the prototype makes time
pass. For each RefundRequest currently at `requested` or `processing`, list it with buttons:
- "Simulate gateway acknowledgment" — requested → processing (sets a fake refundId).
- "Simulate webhook: succeeded" — processing → completed (stamps a completion timestamp).
- "Simulate webhook: failed" — processing → failed (prompts for a failure reason string,
  stores it).
- "Simulate reconciliation resolve" — for anything sitting in processing, same effect as the
  webhook-succeeded button, but labeled as the reconciliation path so the distinction between
  "webhook told us" and "we polled and found out" is visible in the audit trail entry it
  writes.
- "Simulate chargeback/reversal" — completed → reversed (only enabled on completed rows).
Also auto-advance requested → processing after ~3 seconds with no manual action needed (a
short setTimeout), so the very first cancellation in a fresh demo session shows *something*
moving without requiring the operator to open Demo Controls — but processing → completed/
failed always requires an explicit simulate action, since that's the step the real design
treats as "not source of truth until the webhook/reconciliation says so" and the prototype
should make that distinction felt, not just modeled in data.

Every transition writes an AuditLogEntry and is reflected live on both the End User tracker
(§7) and Admin ledger (§8) without a page reload.

=== 7. TRACKING — END USER SIDE ===

On "My Bookings," each cancelled booking renders a horizontal status stepper: Requested →
Processing → Completed (or → Failed, or → Manual Review branching off after Requested, or →
Reversed branching off after Completed) using distinct icons/colors per state (lucide
CheckCircle/Clock/XCircle/AlertTriangle/RotateCcw or similar). Below the stepper: the full
breakdown (gross/fee/tax/promo/final), `humanReferenceId`, and:
- On `completed`: "₹X credited to {refundDestination === 'wallet_credit' ? 'your wallet' :
  'your original payment method'} on {date}".
- On `failed`: "Refund failed — {failureReason}. Reference {humanReferenceId} for support."
  with a "Contact support" button (can be a no-op/mailto for the prototype).
- On `manual_review`: "Under manual review — you'll be notified once resolved."
- On `reversed`: "This refund was reversed on {date}." with the original completion date
  still visible above it (don't erase history).

=== 8. TRACKING — ADMIN SIDE ===

"Refund Ledger": a table of all RefundRequests, filterable by internalStatus (tabs or a
select), searchable by humanReferenceId/user. Each row expandable to show its AuditLogEntry
timeline and, when the booking's `cartId` groups multiple bookings (§9), its RefundLineItems.

"Manual Review" nav item: a focused, actionable list of just `manual_review` rows (don't bury
them in the general ledger). Each row has "Approve" (opens a popup: shows the computed amount,
optional override amount field for a goodwill exception with a required reason textarea,
"Approve & process" button) and "Reject" (popup: required reason, sets internalStatus back to
`failed` with that reason). Approving moves the row to `processing` and drops it into the same
Demo Controls flow as any other request. On action, toast + redirect back to the Manual Review
list with that row removed from the queue.

=== 9. MULTI-SLOT CART SCENARIO (R2) ===

Add one seeded example of a single "cart" checkout covering 2 bookings under one paymentId
(shared `cartId`). Cancelling ONE of those two bookings must only refund that booking's share:
- The cancel popup (§5) for a cart booking explicitly states "This payment also covered
  {other booking's facility/date} — only this booking's ₹X share will be refunded."
- Creates a RefundRequest + a RefundLineItem scoped to that booking only.
- The Admin ledger row for that RefundRequest, expanded, shows the RefundLineItem and a
  running total against the shared paymentId ("₹X of ₹Y total payment refunded so far") —
  visibly prove the guard that this can never exceed the original payment if the second
  booking is also later cancelled.

=== 10. NOTIFICATIONS (simulated, no real email/push) ===

A toast/snackbar system for: cancellation confirmed with amount (immediate, on §5 confirm),
refund completed (fires when Demo Controls moves a request to completed), refund failed
(fires on failed, distinct styling). Do NOT fire a "refund completed" toast off the initial
cancellation — only off the simulated completed transition, matching the real design's rule
that the synchronous response is never treated as completion.

=== VERIFY ===
1. Persona switcher changes nav instantly and survives a refresh.
2. Seeded bookings/refunds show all six tracked states (requested, processing, completed,
   failed, manual_review, reversed) without creating anything new.
3. Booking a slot shows the refundability badge and a concrete refund-window date/time before
   payment, not just before cancellation.
4. Editing a facility's policy does not change the cancellation preview of a booking made
   before the edit — the "(locked to policy v{n})" caption proves it.
5. A tier editor with a gap or overlap blocks save and lists every violation at once; a valid
   edit's live preview updates on every keystroke.
6. Cancelling shows the full breakdown popup before confirming, including the ₹0 case with an
   explanation, and abuse-cap cancellations route straight to manual_review with a visible
   reason.
7. Attempting to cancel an already-cancelled booking shows the existing refund's status
   instead of creating a second RefundRequest.
8. Demo Controls moves a request through requested → processing automatically, then
   processing → completed/failed only on explicit action, and every transition is reflected
   live on both My Bookings and the Refund Ledger without a reload.
9. The multi-slot cart scenario refunds only the cancelled booking's share and shows the
   running total against the shared payment.
10. Manual Review approve/reject flows redirect back to a Manual Review list with the
    resolved item removed, and an approved-with-override amount is visibly distinct from an
    auto-computed one.
```

---

## Notes on choices made in this build

- **Demo Controls panel exists specifically because this is frontend-only** — the real design
  treats "synchronous success" as explicitly not completion and relies on a webhook +
  reconciliation cron for the real state. Without a backend there's nothing to fire those
  events, so the prototype needs an explicit, visible stand-in rather than just jumping
  straight to `completed` on cancel — that would misrepresent the one architectural point
  (`Booking Cancellation & Refund Flow.md` §2.2) this whole flow is built around.
- **Auto-advance only for requested → processing, never further** — keeps the demo feeling
  alive on first use without requiring the operator to know about Demo Controls immediately,
  while still preserving the "processing isn't done until something external says so" idea for
  the state that actually matters.
- **All persistence is localStorage, not a real database** — matches "frontend only"; flag if
  you actually want this wired to a real backend later, at which point
  [[prompt-bms-cancellation-refund-flow-scratch]] is the one to use instead.
