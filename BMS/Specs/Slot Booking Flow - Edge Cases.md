# Slot Booking Flow — Edge Case Catalog (End User)

Working draft for the **End User** section that `Book&Play V3 — Requirements.md` has not
yet reached (the doc currently covers 2.1 Admin — Slot Creation and Slot Edit & Delete
only; End User, Venue Manager, and Super Admin are still open).

Scope: everything reachable from *search → select → hold → pay → confirm* on the
end-user side, against an occurrence (`slot`) that Admin Creation/Edit already produced.
Admin-side creation/edit races belong to `Slot Creation Flow - Edge Cases.md` and
`Slot Edit Flow - Edge Cases.md` and are only cited here where they intersect a live
booking attempt.

Seeded by two examples raised directly: **double booking** (C3 below) and **holding a
slot during checkout** (C2 below). Everything else here is derived from the booking
lifecycle already stated in `module_bms.md` (`Available → Selected → Locked (temporary)
→ Payment → Confirmed | Payment Failed → Released/Cancelled`) and the open product
questions already on record there: slot-lock duration, partial payments, group
bookings, overlapping bookings by one user, waitlisting, user-purchasable recurring
bookings, dynamic/day-time pricing.

Each case carries a **proposed ruling** where the existing architecture already implies
one. Cases marked **OPEN** need a product decision before they can become PRD rules —
most of Section 2 and 3 are OPEN, because the lock/hold mechanism the lifecycle diagram
names has never actually been designed.

---

## 0. Vocabulary

| Term | Means | Data model |
|---|---|---|
| **Occurrence** | One bookable slot instance, on one date, at one time. Same definition as the Creation/Edit catalogs. | `slot` |
| **Hold / Lock** | A temporary, time-boxed claim on one unit of an occurrence's capacity, created when a user enters checkout. Not a booking — releases on expiry, explicit abandon, or payment resolution. | **does not exist yet** — proposed `slot_hold` |
| **Checkout session** | The user-facing wrapper around one hold (or a multi-slot cart of holds): slot(s) selected, price shown, payment in progress. | **does not exist yet** — proposed `checkout_session` |
| **Booking** | A confirmed, paid commitment against an occurrence. What a hold becomes on payment success. | `booking` (existing) |
| **Group booking** | One checkout claiming more than 1 unit of an occurrence's capacity in a single transaction (e.g. 4 of 10 seats in a batch class). | undefined today — see CX-3 |
| **Committed count** | Confirmed bookings + active subscription occupants against an occurrence, per the Edit catalog's capacity rule. | derived |
| **Held count** *(new)* | Units currently under an unexpired hold but not yet paid. Distinct from committed count — this catalog's central open question is whether the system tracks it at all. | proposed |

---

## 1. Contradictions / foundational gaps (CX)

These block almost every case below. `module_bms.md` already names both as known,
unresolved issues — this section makes them concrete enough to design against.

### CX-1 — The lifecycle names a "Locked" state that has no implementation

**`module_bms.md` says:** booking lifecycle is `Available → Selected → Locked
(temporary) → Payment → Confirmed | Payment Failed → Released/Cancelled`, and separately
lists as a known issue: *"No temporary slot lock during payment yet — two users could
reach payment simultaneously for the same slot."*

So "Locked" is a documented intent with zero design behind it: no `slot_hold` entity, no
duration, no renewal rule, no release trigger, no UI countdown. Every case in Section 3
(Hold/Lock lifecycle) is downstream of deciding this. **Recommend:** treat this as the P0
of the whole catalog — nothing else here is buildable until a hold entity and its TTL
exist.

### CX-2 — Capacity decrement is not atomic

**`module_bms.md` known issue:** *"Capacity deduction must be transactional to avoid
overbooking under concurrent requests."* This is independent of CX-1 — even with a
perfect UI-level hold, if the final capacity check-and-decrement at payment confirmation
isn't a single atomic DB operation (row lock / conditional update / serializable
transaction), two concurrent successful payments can both write a `Confirmed` booking
against the last unit. **Recommend:** this is the actual fix for double booking; the
hold (CX-1) is the UX layer that keeps most users from ever reaching that race, not a
substitute for it.

### CX-3 — Group booking (capacity > 1 per checkout) is undefined

Is one booking always exactly one capacity unit, or can a user claim N units (e.g. "book
4 seats") in a single checkout? This is on `module_bms.md`'s open-questions list
verbatim ("group bookings") and it changes the shape of every hold/capacity case below —
a hold has to reserve a quantity, not just a boolean claim.

### CX-4 — Subscription purchase's relationship to hold/lock is undefined

When a user buys a subscription (Booking Mode = Subscription/Both), does checkout hold
*only the next occurrence*, or every future occurrence the subscription pattern implies?
The latter is expensive (holding weeks of inventory against one unpaid checkout); the
former means a subscription purchase doesn't actually guarantee the pattern until each
occurrence is separately confirmed, which contradicts what "subscribing" is supposed to
mean to the user. **OPEN**, and it blocks C6 entirely.

### CX-5 — A hold is not a booking, so the Edit catalog's immutability rule doesn't cover it

The Edit catalog states price/time edits never retroactively alter an existing confirmed
booking or subscription snapshot. A **hold** is neither. If Admin edits price or disables
the occurrence while a user is mid-checkout holding it, nothing today says what happens
to that in-flight hold. See C4.4/C5.2.

---

## 2. C1 — Availability display & discovery-time staleness

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C1.1 | Search results list an occurrence; by the time the user clicks into it, another user has already locked or booked it. | User clicks "Book" on something that's already gone — must fail clearly, not silently re-render as available. | Re-check live availability at click-through, before showing the checkout screen. Show "Just booked by someone else" rather than a generic error. |
| C1.2 | `module_bms.md` decision #3 says availability must always be real-time with no cached view "during booking" — unclear if that covers the search-results list itself or only the final checkout screen. | If the list can lag, C1.1 becomes the common case instead of the rare one. | **OPEN.** Recommend: list can be near-real-time (short cache OK), but the moment a user selects an occurrence it must be re-validated live before checkout renders. |
| C1.3 | Occurrence is disabled by Admin (Edit catalog §2.1.6) between the user viewing search results and clicking through. | Same failure shape as C1.1, different cause. | Same fix as C1.1 — one live re-check on entry to checkout covers both. |
| C1.4 | Occurrence is deleted (Delete flow, only legal with zero commitments per the Edit catalog) between render and click. | Dead reference — checkout screen has nothing to render. | Re-check on entry; if gone, redirect to search with a toast, not a broken page. |

---

## 3. C2 — Hold/Lock lifecycle *(the second seed example — all OPEN pending CX-1)*

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C2.1 | How long does a hold last? | Too short: users lose slots mid-payment-gateway-redirect. Too long: inventory sits reserved against abandoned checkouts. | **OPEN** — already flagged verbatim in `module_bms.md`'s open questions. Recommend starting at 5–10 min, server-enforced, informed by actual gateway round-trip data once instrumented. |
| C2.2 | What action actually creates the hold — clicking "Book Now" (enters checkout), or reaching the payment step specifically? | If the hold starts too late, users can fill out checkout details against inventory nobody is protecting yet, making the whole hold pointless. | Hold created the moment checkout is entered (occurrence + quantity picked), not deferred to the payment step. |
| C2.3 | User is sent to an external gateway (UPI app switch, bank redirect) and takes longer than the hold TTL to return. | Hold expires mid-payment; gateway may still complete the charge against a slot that's no longer reserved. | Hold must not expire while a payment is *in flight* at the gateway — extend/pin the hold once payment submission is confirmed sent, release only on terminal gateway outcome (success/fail/timeout). This is the real interaction between CX-1 and C4. |
| C2.4 | What releases a hold: TTL expiry, explicit "back"/cancel, tab close (no clean signal), payment success, payment failure. | Tab close is the one with no signal — a naive implementation only releases on explicit user action and leaves abandoned holds stuck until TTL. | TTL is the backstop for every path, including silent abandonment. Explicit cancel just releases early; nothing should depend on the client telling the server it left. |
| C2.5 | Should the user see a visible countdown ("Slot held for 4:32")? | Silent expiry mid-form-fill is a worse experience than a countdown, even an aggressive one. | Yes — show it once C2.1's TTL is fixed; this is a UX requirement, not just backend. |
| C2.6 | Does a hold survive a page refresh, or is it lost, forcing re-selection (and re-racing for the slot)? | If the hold lives only in client memory/local state, any refresh silently forfeits it. | Hold must be server-side, keyed to session/user + occurrence, and resumable on reload — not client-state-only. |
| C2.7 | Held-but-unpaid units: do they count as unavailable to other users, or only committed (paid) units do? | If held units still show as "available," CX-1 accomplishes nothing — this is the actual double-booking prevention mechanism. | Held units must subtract from displayed availability for the TTL duration. This is the whole point of the hold. |
| C2.8 | Multi-slot cart (if it exists at all — see C5) where one occurrence's hold expires before the others. | Partial expiry mid-checkout — user pays for a cart that's no longer fully valid. | Cart-level holds should share one TTL/expiry, not independent per-occurrence timers, or checkout must re-validate every item at payment submission. |

---

## 4. C3 — Concurrency & double booking *(the first seed example)*

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C3.1 | Two different users click "Book" on the last unit of capacity within milliseconds of each other. | Classic double booking — the scenario named explicitly. | CX-2 (atomic decrement) is the actual guarantee; CX-1 (hold) just makes it rare in practice by removing the "both reach payment" window. Loser gets "Just been taken" at hold-creation time, not after paying. |
| C3.2 | Same user opens the same occurrence in two browser tabs and submits payment in both. | Must not create two bookings or charge twice for the same user against the same slot. | Idempotency key per checkout session; second tab's submission either resumes the first session's hold or is rejected once the first is confirmed — never creates a sibling booking. |
| C3.3 | Same user reaches payment for the same occurrence from two devices (phone + laptop). | Same failure as C3.2, harder to dedupe client-side since there's no shared tab state. | Server-side: a hold is keyed to user + occurrence, not to a browser session. Second device attempting to hold the same occurrence the user already holds resumes/redirects to the existing hold rather than creating a second one. |
| C3.4 | User B is shown "Held by another user" while User A's hold is still live. | If B just sees a dead end, they'll retry-spam; if B sees nothing indicating *when* it might free up, that's a worse experience than a clear denial. | Show "Currently being booked by someone else — try again shortly" without a countdown (don't leak A's TTL/identity); let B retry manually. Formal queuing is C9 (waitlist), out of scope for a plain retry. |
| C3.5 | Capacity = N, N−1 units already held/booked, a user's group-booking request wants 2. | Whole-cart rejection vs partial fill — directly depends on CX-3 being resolved first. | **OPEN**, blocked by CX-3. Recommend: reject the whole request with the actual remaining count shown, rather than silently splitting a "group" across occurrences the user didn't choose. |
| C3.6 | User already holds/booked an occurrence and tries to book a second, exactly-overlapping or time-overlapping occurrence in the **same** zone. | Paying twice for physically the same time/place — almost certainly a mistake, not intent. | Block with a warning naming the conflicting booking; definition of "overlap" (exact match only vs any time intersection) is **OPEN**. |
| C3.7 | User already booked in Zone A tries to book a time-overlapping slot in Zone B (different facility, same or different venue) — physically can't attend both. | Double-booking across zones isn't a system-integrity problem the way C3.1 is — it's a user-behavior problem. | **OPEN** — recommend a soft warning ("You already have a booking at this time"), not a hard block; BMS has no way to know if this is intentional (e.g. booking for someone else). |

---

## 5. C4 — Checkout & payment

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C4.1 | Payment gateway call times out (no response either way). | Ambiguous state — booking may or may not have gone through on the gateway side. | Never treat gateway timeout as failure; poll/reconcile via a status check before releasing the hold or allowing retry. |
| C4.2 | Payment succeeds at the gateway, but the confirmation webhook/callback is delayed or lost. | Money taken, no `Confirmed` booking written, hold eventually expires and the slot is released back into inventory while the user believes they paid. This is worse than the named "failed payment auto-releases" case — here payment *succeeded*. | Reconciliation job against the gateway's transaction status, independent of the callback, before a hold is allowed to expire on a checkout that has an in-flight or completed charge. **This is a gap `module_bms.md` doesn't currently name** — worth adding there. |
| C4.3 | User retries payment after a failure. | If retry re-enters the checkout flow from scratch, the original hold may already be gone and someone else may now hold the slot. | Retry should resume the *same* hold/checkout session (extend TTL for the retry attempt) rather than starting a fresh hold cycle. |
| C4.4 | Admin changes the occurrence's price (Edit flow) while the user is mid-checkout holding it. | Per CX-5, a hold isn't protected by the Edit catalog's booking-immutability rule — unclear which price is actually charged. | **OPEN.** Recommend: price is locked at hold-creation time for that checkout session; an admin price edit never affects an in-flight hold, only future ones — extends the existing "price edits don't touch existing commitments" principle to holds. |
| C4.5 | Coupon/discount is valid at hold creation but becomes invalid by payment time (expired, or a single-use code consumed by a concurrent checkout). | Price shown at hold time no longer matches what's chargeable — silent overcharge or a payment that can't complete. | Re-validate discount at payment submission, not just at hold creation; if invalid, block payment and show the corrected price before charging, never charge the stale discounted amount silently. |
| C4.6 | Partial payment / pay-in-parts. | Named as an open product question in `module_bms.md`; if it ships, does a partial payment extend the hold indefinitely, or does the remaining balance need a deadline of its own? | **OPEN**, not yet in scope — flagging the dependency on CX-1's TTL design so it isn't bolted on later without one. |
| C4.7 | User backgrounds/kills the payment app mid-transaction (common with UPI intent flows). | Same ambiguous state as C4.1, from the client side instead of the network side. | Same fix as C4.1 — server reconciles against gateway truth; client-side signals are never authoritative for booking state. |
| C4.8 | A refund is in progress on the user's *other*, unrelated booking. | Should have zero effect on a new, independent checkout — worth stating explicitly so it isn't accidentally coupled (e.g. a wallet-balance hold, a fraud-flag heuristic). | New checkouts are always independent of the user's refund/cancellation history unless a specific policy (e.g. abuse throttling) is deliberately designed — not implied by default. |
| C4.9 | Rounding/currency mismatch between the price shown at hold time and the amount the gateway actually charges. | Even a paise-level mismatch breaks reconciliation and trust. | Price is computed once, server-side, at hold creation, and passed through unmodified to the gateway call — never recomputed client-side or re-derived at charge time. |

---

## 6. C5 — Capacity & group bookings

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C5.1 | Group size requested exceeds remaining capacity at the moment of the request. | Reject vs silently split across occurrences the user never picked. | Reject the whole request, show actual remaining count — same ruling as C3.5, restated because this is the entry point to it. |
| C5.2 | Admin reduces capacity (Edit flow) while some units are mid-hold (not yet committed). | The Edit catalog's capacity-down rule ("blocked if below committed count") only defines *committed* — held-but-unpaid units aren't mentioned. | **OPEN**, extends CX-5. Recommend: capacity reduction must also respect held count for the hold's TTL window, or in-flight checkouts can be edited out from under the user. |
| C5.3 | Both-mode shared pool: a per-day hold and a subscription purchase attempt to draw from the same occurrence's capacity simultaneously. | Same race as C3.1, but crossing the two purchase paths that the Edit catalog already treats as one shared pool for committed-count purposes — the hold/held-count layer needs to honor that same pooling. | Held count must be tracked at the shared-pool level (per occurrence), not separately per Booking Mode, to stay consistent with how committed count already works. |

---

## 7. C6 — Subscription-specific booking edge cases *(blocked by CX-4)*

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C6.1 | User subscribes; a later occurrence in the pattern is disabled by Admin and resolved via Impact Handling (Edit catalog §2.1.6). | The admin side is already specced (refund/reschedule/skip/mixed). What the *end user* sees, and when — real-time in-app, or only discovered on their next visit — is undefined. | **OPEN.** Recommend a notification at the moment Impact Handling resolves, not silent until the user happens to check. |
| C6.2 | A subscriber's `day_set` includes a date that later gets a one-off admin override (holiday exception, `slot.overrides`). | Subscriber shows up expecting their normal slot; the override may have changed time/price/status for that one date. | Surface the override to the subscriber ahead of the date, not just to new per-day bookers browsing that date. |
| C6.3 | Subscription auto-renewal (if it exists) hits the same capacity contention as a fresh booking. | If renewal isn't given any priority over new bookers, an existing subscriber can lose their recurring slot to someone else's fresh booking at renewal time. | **OPEN**, depends on whether renewal is even a feature (not yet decided per `module_bms.md`'s "user-purchasable recurring bookings" open question) and CX-4. |
| C6.4 | User already holds an occurrence via an active subscription and separately tries to buy a per-day booking for that same occurrence. | Double-paying for the same slot. | Block per-day purchase against an occurrence the user already has standing access to via subscription; same intent as C3.6 but same-user-same-path instead of two different paths. |

---

## 8. C7 — Cancel / rebook races

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C7.1 | User cancels a booking, then immediately tries to rebook the same occurrence. | If capacity release on cancellation isn't synchronous, the user can be told "unavailable" for a slot they just vacated. | Capacity release on cancellation must be synchronous with the cancellation write, not eventually-consistent. |
| C7.2 | User cancels right at the edge of the cancellation-window cutoff (per `module-bms-cancellation-refund-flow`). | Clock-source ambiguity (client vs server time) decides whether they get a refund. | Server clock is authoritative for the cutoff check, never client-reported time — same principle as C4.9's server-side price computation. |
| C7.3 | Admin-initiated Reschedule (Impact Handling) offers a replacement occurrence that a different user is mid-checkout holding for an unrelated booking. | The reschedule and the unrelated hold collide on the same target occurrence. | Reschedule into an occurrence goes through the same hold/capacity check as any other booking attempt — it doesn't get to silently bypass a live hold. |

---

## 9. C8 — Session, device & network edge cases

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C8.1 | User's login session expires between hold creation and payment submission. | Payment submitted against a session that's no longer valid — must not silently fail or silently re-auth as a different context. | Re-auth prompt that resumes the same hold/checkout session on success, rather than dropping it. |
| C8.2 | Guest/unauthenticated user reaches "Book Now" and is forced to log in. | If the hold is created only after login, the guest loses the race to anyone who was already logged in; if it's created before login, it needs to be re-attributed to the authenticated user afterward. | Hold created at selection time regardless of auth state, re-attributed to the user's identity once login completes — not discarded and recreated. |
| C8.3 | Network drops after payment is submitted, before the client receives any response. | User doesn't know if they paid; a naive retry can double-charge. | Idempotency key from C3.2 covers this too — retry submission with the same key must resolve to the original attempt's outcome, never create a second charge. |
| C8.4 | Mobile app is backgrounded during the hold countdown. | Client-side timers aren't reliable in the background; a locally-rendered countdown can drift from the server's actual TTL. | Server is the source of truth for hold expiry regardless of what the client's timer shows; client re-syncs remaining time on foreground/resume. |

---

## 10. C9 — Waitlisting *(flagged as an open product question in `module_bms.md` — not yet a committed feature)*

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C9.1 | If waitlisting ships: when capacity frees up (cancellation, hold expiry), does the next waitlisted user get an automatic hold, or just a notification to go book normally? | Automatic hold is fairer but reintroduces a whole second hold/TTL design on top of CX-1; a plain notification just means the waitlisted user races everyone else again, which may defeat the point of waitlisting. | **OPEN** — out of scope until waitlisting itself is committed; noting here so it isn't designed as an afterthought once CX-1 lands. |
| C9.2 | Waitlist ordering/fairness. | FIFO vs no guarantee at all changes what "waitlisted" even promises the user. | **OPEN**, same dependency as C9.1. |

---

## 11. C10 — Notification & confirmation delivery

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C10.1 | Payment confirmed and booking written, but the confirmation notification (email/SMS/push) fails to send. | User has no proof of booking until they happen to check "My Bookings" — booking state and notification delivery must not be conflated. | Booking confirmation is authoritative the moment it's written to `booking`; notification is a best-effort side effect with its own retry, never a gate on the booking itself. |
| C10.2 | C4.2's reconciliation job resolves a delayed webhook and confirms a booking — duplicate notification risk if the original (failed) attempt also queued one. | User gets two confirmation messages for one booking, or a "failed" message followed by a "confirmed" one, which reads as a system error even though the booking is fine. | Notification triggers off the booking's state transition, deduplicated by booking id — not off each individual payment-processing attempt. |

---

## 12. Open decisions needed

| Ref | Decision | Blocks |
|---|---|---|
| CX-1 | Design the hold/lock entity: does it exist, what does it store, what's its TTL source of truth? | All of Section 3, most of Section 4–8 |
| CX-2 | Make capacity decrement atomic at confirmation (DB-level, not just UI-level hold). | C3.1, C5.1, C5.3 — the actual double-booking fix |
| CX-3 | Group booking: is quantity > 1 per checkout supported at all? | C3.5, C5.1, C5.2 |
| CX-4 | Subscription purchase's hold semantics — one occurrence or the whole pattern? | All of Section 7 |
| C2.1 | Hold TTL duration. | C2.3, C2.5, C2.8, C4.3 |
| C2.7 | Do held-but-unpaid units subtract from displayed availability? | The entire point of CX-1 — without this, the hold is cosmetic |
| C3.5 / C5.1 | Partial-fill vs whole-reject when a group request exceeds remaining capacity. | C3.5, C5.1 |
| C3.6 / C3.7 | Definition of "overlap" for same-user duplicate/overlapping bookings, and whether cross-zone overlap is blocked or just warned. | C3.6, C3.7 |
| C4.4 / C5.2 | Does a hold get the same price/capacity immutability protection a confirmed booking already has? | C4.4, C5.2 |
| C4.2 | Payment-succeeded-but-callback-lost reconciliation — not currently named anywhere in `module_bms.md`. | C4.2, C10.2 |

**Decision order:** CX-1 → CX-2 → C2.7 → C2.1 → CX-3 → CX-4 → C4.4/C5.2 → C4.2 →
C3.5/C5.1 → C3.6/C3.7.

CX-1 first because Section 3 (the second seed example, holding a slot) is entirely
downstream of it. CX-2 immediately after because it's the actual fix for the first seed
example (double booking) — the hold reduces the *frequency* of the race, only atomic
decrement closes it. C2.7 and C2.1 are the two parameters that make the hold real rather
than cosmetic. CX-3/CX-4 next because they reshape the data model (quantity, pattern
scope) that everything after them assumes. C4.2 is ranked ahead of the smaller
partial-fill/overlap questions because a lost-webhook reconciliation gap means money can
be taken with no booking to show for it — higher severity than a UX ambiguity.

---

## 13. Priority read (lightweight — not yet scored against a shared model)

The Creation and Edit catalogs score every case on a shared Complexity/Impact/Risk
rubric against a tracked spreadsheet. This catalog doesn't have that yet; short version:

**Build first (P0/P1 — architectural gaps, not just missing validation):**
1. CX-2 — atomic capacity decrement. This alone stops double booking even with zero UI work.
2. CX-1 — hold entity + TTL, with C2.7 (held units subtract from availability). This is what makes "hold a slot during checkout" real.
3. C4.2 — payment-success/callback-lost reconciliation. Money-safety gap, currently undocumented anywhere.
4. C3.2/C3.3/C8.3 — idempotency key per checkout session. One mechanism closes all three at once (same-user double-submit, whether from two tabs, two devices, or a network retry).

**Everything else in Sections 5–11 is meaningfully blocked by CX-1–CX-4** and shouldn't
be scheduled ahead of them — most of it is a one-line consequence once the hold entity
and its TTL/quantity/pooling rules exist.

---

Related: `module_bms.md`, `Slot Creation Flow - Edge Cases.md`, `Slot Edit Flow - Edge
Cases.md`, `Booking Cancellation & Refund Flow.md` (cancel-side of C7).
