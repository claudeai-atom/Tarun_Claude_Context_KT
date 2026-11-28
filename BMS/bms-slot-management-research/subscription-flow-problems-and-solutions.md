# BMS Slot Management — Subscription Flow: Problems and Solutions

Origin: product discussion on how Create Slot / Edit Slot should support three admin
use cases — per-day-only setup, subscription-only setup, and both together — without
creating duplicate/conflicting inventory. Builds on the existing `slot_group`/`slot`
data model in data-model-and-testing.md and the conflict-detection flow in
failure-mode-flows.md #1.

## Problem catalog

### A. Inventory & data model conflicts (root issue)

1. **Dual source of truth.** If per-day and subscription are separate creation/booking
   flows, they describe the same physical resource through two records. Any overlap
   in zone+time+day is a collision — e.g. User A books Monday 1–2am per-day while
   User B buys a monthly subscription covering the same Monday slot.
2. **Day-wise inconsistency is incompatible with recurrence.** Per-day slot creation
   today allows Monday 1–2am to exist without Tuesday 1–2am existing at all.
   Subscription assumes the slot recurs — there was no mechanism to detect or handle
   a gap in the pattern.
3. **"Subscription" is ambiguous.** Two different models were both being called
   subscription: (a) a *fixed recurring slot* — same time/day-pattern locked for N
   weeks (season-ticket style), vs (b) a *membership/pass* — access to any available
   slot within some rules (gym-membership style). These need almost entirely
   different data models. This research assumes (a), matching "get a slot for 1
   month" in the original ask.

### B. Admin-side consistency constraints

4. Enabling subscription may require validating pattern consistency across days at
   creation time — a new constraint that works against the existing friction-
   reduction priority for Create Slot (see slot-management-ux-priorities memory).
5. The current UI has no zone/day-footprint visibility to build that validation on
   (also flagged independently in the Edit/Update Figma review).

### C. Lifecycle events during an active subscription

6. Admin edits/deletes a `slot_group` that has active subscribers spanning future
   dates — no dependency warning exists today even for simple bookings, and a
   subscription's blast radius is much larger than a single booking.
7. Price changes mid-cycle: does a subscription snapshot price/config at purchase
   time, or track the live `slot_group`? If live, a subscriber's price/duration can
   change without consent.
8. Blackout/maintenance dates need a proration/compensation rule for subscriptions
   that per-day bookings don't need.
9. Slot definition versioning: an edited `slot_group` needs a decision on whether
   existing subscriptions bind to the version at purchase time or the live one —
   this decision cascades into 6–8 above.

### D. Purchase-time conflict resolution

10. Partial availability inside a requested subscription range (some dates already
    taken by advance per-day bookings) — reject the whole subscription, skip-and-
    adjust price, or offer an alternate slot?
11. Advance per-day bookings vs. later subscription purchases must reconcile against
    every pre-existing future booking in the requested range.

### E. Renewal & boundary conditions

12. Auto-renew and re-lock the same time at period end, or release to open inventory
    (risking another buyer taking it first)?
13. Cancellation cascade: canceling a subscription must decide whether to release
    every remaining future instance, and whether unused days are prorated.
14. Pausing individual days within a subscription — does that date's capacity become
    available to others, or sit blocked?

### F. Fairness / precedence

15. Contention between a per-day booker and a subscription buyer for the same
    instance — first-come-first-served, or does the bigger commitment (subscription)
    win? Either answer costs the other side fairness.

### G. Reporting/ops

16. Occupancy/revenue reports need per-instance attribution (filled by per-day sale
    vs. subscription occurrence) or reconciliation breaks.
17. DST/calendar edge cases for month-long recurrence in regions observing DST.

Items **A.2, A.3, and C.9** are load-bearing — most other items can't be answered
until these three are settled.

## Solution: unify inventory, add a Booking Mode

Core principle: per-day and subscription are not two things to build. They are the
same slot inventory (`slot_group`) with a **Booking Mode** attribute layered on top.
One creation flow, one capacity pool — this is what resolves A.1 at the root instead
of reconciling collisions after the fact.

### 1. Create Slot produces a template, not a per-day silo

`slot_group` creation takes zone + time band + a **multi-day selector** (checkboxes
per day-of-week, plus "apply to all days"), using the existing `recurrence_rule`
field. One action defines the pattern across every selected day — removing A.2 by
construction (you can't create "Monday only" for a group you said applies to
Mon+Tue) and reducing steps vs. today's one-day-at-a-time flow.

### 2. Booking Mode — single field, three states

```
Booking Mode:  ( ) Per-Day only   ( ) Subscription only   ( ) Both
```

- **Per-Day only** — day-inconsistency stays *allowed* here. A zone that's cricket
  Monday and closed Tuesday is legitimate for walk-in booking; no day-set
  enforcement applies.
- **Subscription only** — the day-set chosen in step 1 *is* the recurrence pattern.
- **Both** — same `slot_group`, same day-set, serves both purchase types against a
  shared capacity pool.

Resolves the two originally-asked scenarios directly:
- "Setup for subscription and per-day" → **Both** on one `slot_group`.
- "Per-day and subscription separately" → two `slot_group`s (different zone or time
  band), one set to **Per-Day only**, one to **Subscription only** — same flow, used
  twice, no duplicated inventory since each group still owns a distinct time band.

### 3. Capacity handling under "Both"

Default: **shared pool, first-claim-wins** — each date's `slot` instance has N
capacity; a per-day sale and a subscription occurrence both draw from the same N
atomically at purchase time. This is what prevents the original Monday-1-2am
collision — one inventory record per date, not two competing ones.

Optional advanced field (off by default): reserve split, e.g. of 4 courts hold 2 for
subscription-only.

### 4. Consistency enforcement is scoped, not global

Resolves the B.4 tension: recurrence validation only fires when Subscription or Both
is selected. Per-Day only setups see zero extra validation, so the common case stays
low-friction.

### 5. Guard on mode downgrade

Blocking (or requiring explicit override for) a change from Both/Subscription →
Per-Day only while active subscriptions still reference the group — otherwise a mode
change silently orphans a paid recurrence. (Belongs to bucket C above; flagged here
because it's a direct consequence of the Booking Mode model.)

## Solution: activating subscription on already-created per-day slots

Two distinct cases, since per-day `slot_group`s are allowed to be day-inconsistent:

- **(a) Single existing group** (only Monday 1–2am exists) → flip Booking Mode on;
  subscription pattern = that one day. Trivial, no conflict.
- **(b) Several existing per-day groups that together look like a pattern** (Monday +
  Wednesday + Friday 1–2am, same zone/time, created separately over time) → these
  need to be recognized as one family and unified into a single recurring group with
  a day-set. This is the real case to design for.

### Activation flow

1. **Detect siblings** — on "Enable Subscription," scan for other per-day
   `slot_group`s in the same zone/time band and surface them: "You have per-day
   slots at 1-2am on Mon, Wed, Fri. Use this as the subscription pattern?"
2. **Confirm or extend the day-set** — admin accepts the existing footprint or adds
   days that don't yet exist as per-day slots (e.g. adds Tuesday); the system creates
   the new per-day-eligible instance for that day too, since Both mode keeps
   per-day purchasability on every day in the set.
3. **Conflict check on newly added days only** — check for zone/time collisions with
   unrelated groups on the days being newly claimed (existing days need no re-check).
4. **No migration needed for existing bookings** — because inventory is already
   unified, future per-day bookings on Monday/Wednesday/Friday simply continue to
   count against the shared capacity pool once subscription is enabled. A
   subscriber's occurrence competes for whatever capacity remains, same as any new
   per-day request would.
5. **Default to Both, not Subscription-only** — converting straight to
   Subscription-only would cut off people already used to booking those days
   per-day; that should be a separate, explicitly confirmed choice.

### Open gaps exposed by activation (unresolved)

1. **Mixed pricing across unified days.** If Monday's per-day price is ₹500 and
   Friday's is ₹700 (weekday/weekend rate), what's the subscription price for a
   Mon+Wed+Fri pattern — average, sum-then-discount, or force the admin to set one
   flat rate before activation is allowed?
2. **Near-duplicate groups.** If Monday 1–2am and Monday 1:30–2:30am both exist as
   separate per-day groups for the same zone (tolerated today as an incidental
   overlap under per-day), activating subscription on one turns it into a standing
   weekly commitment — worth a conflict warning even though per-day tolerated it.

These should be added to open-design-questions.md once a direction is picked.
