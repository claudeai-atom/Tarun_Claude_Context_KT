# Slot Blocking by Hierarchy — Requirements (draft v0.2)

**Module:** BMS (Book&Play) · **Status:** Draft v0.2, 2026-12-07 (v0.1 2026-12-05) · **Intended home:** §2.1.12 of
`Book&Play V3 - Requirements.md`, after Slot Delete (§2.1.7) and before the Impact Map (§2.1.8),
which gains one new row (see §8).

## 1. User story

> **As an** Admin, **I want to** block slots for a Cluster, Venue, Facility or Zone over a
> date and time window, **so that** nobody can book them while the space is unavailable
> (maintenance, an event, a holiday, weather, internal use), and anyone who already booked
> is dealt with in one place.

### Who and where

- **Actor:** anyone holding the **Block Slots** More Permission within their granted scope
  (PM decision 2026-12-07, O1). It is separate from Slot Management → Update, so a venue
  manager can close a court for rain without being able to edit slots or prices. The Admin
  default role includes it. Booking Manager does not have it by default. Resolving bookings
  hit by a block still needs *Resolve Booking Impact* (BMS RBAC O1).
- **Targets:** Cluster, Venue, Facility, Zone. These are VMS entities. BMS reads them and
  never edits them ([[bms_vms_data_ownership_boundary]]). A block is BMS operational data
  layered over them.

### 1.1 Why and when an admin closes slots

Every reason below ends with the same result: slots that cannot be sold. They differ in four
ways, and those four drive the design: the **level** blocked, the **shape** of the time
window, how much **notice** the admin has, and whether bookings **already exist**.
Notice matters most. With weeks of notice, Reschedule is realistic. With an hour's notice,
the only real outcome is Refund.

| # | Use case | Example | Usual level | Time shape | Notice | Bookings likely in window? |
|---|---|---|---|---|---|---|
| U1 | **Planned maintenance** | Resurfacing a court, relaying turf, servicing floodlights, draining and cleaning a pool | Zone / Facility | Continuous, 1–30 days | Weeks | Yes: per-day bookings and subscriptions |
| U2 | **Emergency or breakdown** | Net torn, light failure, pipe burst, AC down in a hall, injury-risk surface | Zone | Starts now, hours to days | None | Yes. Mostly refunds. EC-03 applies to the slot being played. |
| U3 | **Weather or air quality** | Rain or waterlogging on outdoor grounds, heatwave afternoons, AQI above the safe limit, fog | Facility / Venue (outdoor only) | Same day, often a daily window | Hours | Yes. Mostly refunds. |
| U4 | **Holidays and venue-off days** | Diwali, Holi, Republic Day, a weekly staff day off | Cluster / Venue | Whole day(s) | Weeks to months | Sometimes. Mostly subscriptions that run through the date. |
| U5 | **Government or official directive** | Venue used as a polling booth or vaccination centre, VIP visit, security order, lockdown | Cluster / Venue | Multi-day continuous | Days. Not the venue's choice. | Yes, at scale. Refunds across many venues. |
| U6 | **Own events (tournaments, trials, camps)** | District tournament, state selection trials, summer camp | Venue / Facility | Multi-day, sometimes a daily window | Weeks | Yes |
| U7 | **Enterprise / whole-venue booking** | Corporate sports day, school annual meet, concert or exhibition on the ground, plus setup and dismantle days | Venue / Facility | Multi-day, usually whole days | Weeks (after the enquiry is agreed) | **Yes. This is where the admin must decide whether regular bookings go down. See §1.2.** |
| U8 | **Reserved internal use** | 06:00–09:00 held daily for academy or national-camp athletes, staff training | Zone / Facility | Daily window over a long range | Planned | Rarely. Ideally the slots were never put on sale. See O5. |
| U9 | **Staffing shortfall** | No lifeguard on duty (pool cannot legally open), no ground staff | Facility | Same day, hours | Hours | Yes |
| U10 | **Inspection, audit or incident hold** | Safety audit, accreditation visit, area sealed after an accident | Zone / Facility / Venue | Hours to days | Varies | Sometimes |
| U11 | **Seasonal closure** | Outdoor pool shut for winter, ground closed in the monsoon | Facility | Months | Planned long ahead | Should be none. Better handled by not creating slots for the season (O5). |

What these mean for the design:

- **U2, U3 and U9 are same-day closures.** The flow must be quick to complete on a phone: a
  "Close now" shortcut from the zone, the time pre-filled from the next slot boundary, and
  Refund pre-selected in Impact Handling.
- **U4 and U5 are the cases that need Cluster level.** Without it the admin repeats the same
  block venue by venue.
- **U8 and U11 are better solved by not creating slots** than by long blocks. The 90-day
  confirmation (O5) should nudge the admin that way.
- **U7 is the only case where the space is not really closed: it is sold to someone else.**
  That needs special handling (§1.2).

### 1.2 Enterprise booking and existing bookings: the displacement decision

In Enterprise Booking v0.2 the admin records the agreed booking through **Book for Others,
using existing slots**. If regular per-day bookings or subscriptions already hold those slots,
Book for Others cannot use them. The admin first has to decide, for each existing booking,
whether it **goes down** (refund or reschedule) or **stays** (that zone is left out of the
enterprise booking). This draft as written does not support that:

- Blocking first and then booking does not work, because B8 stops Book for Others from
  booking a blocked slot.
- Lifting the block and then booking leaves a gap in which a member of the public can take
  the slot.
- Cancelling bookings one at a time by hand skips Impact Handling, so subscriptions get no
  per-subscriber rollup.

**Proposed (B10): a "Reserved for enterprise booking" block.** It is a `slot_block` with
`purpose = reservation`, linked to the enquiry ID.

1. From the enquiry, the admin chooses **Reserve slots** and picks the venue, zones, dates and
   setup/dismantle days. The public can no longer book them from that moment.
2. Preview lists the regular bookings in the window. **This is the admin's decision point.**
   For each one: **Refund**, **Reschedule** (for example moving a subscriber's court to another
   zone or time), or **Keep**. Keep is the existing Skip. It means the booking stays, and that
   zone and slot are left out of the reservation.
3. Book for Others started from the same enquiry **may** book into slots under its own
   reservation, and only those. This is the single exception to B8. Every other block stays
   hard.
4. When the enquiry closes as Booked, the reservation is consumed and the slots now show as
   booked. If it closes as Declined, Withdrawn or Expired, the reservation is lifted. Slots
   reopen for new bookings only (B6). Bookings already displaced are not brought back, so the
   admin is warned about this before displacing anyone for an enquiry that is not yet confirmed.

This also covers a gap in Enterprise Booking v0.2, which says nothing is held while the
enquiry is negotiated.
Open: **O7**. Should displacement be allowed before the enterprise booking is confirmed and
paid, or only at the moment of booking? Recommendation: reserve early, but run Impact
Handling only when Book for Others confirms. Regular customers are then not bumped for a deal
that falls through.

---

## 2. Decisions this draft proposes (confirm or overturn)

**Confirmed by PM 2026-12-07:** v1 scope is the full draft (all four hierarchy levels, plus
time windows as well as whole days); B4 (reuse Impact Handling); O1 (separate Block Slots
permission); O3 (blocked slots shown greyed to end users). The other decisions are still
proposals.

| # | Decision | Why |
|---|---|---|
| B1 | **A block is its own entity (`slot_block`), an overlay on inventory. It does not mass-toggle `slot_group`s to Disabled.** A slot is bookable only if it is enabled **and** no active block covers it. | A venue block can touch 40+ slot_groups. If blocking flipped each one to Disabled, lifting the block could not tell which groups were disabled for another reason, and would re-enable them by mistake. An overlay keeps the two states separate: lifting a block never touches Disable. |
| B2 | **Coverage is worked out when bookings are checked, not copied when the block is saved.** A Venue block also covers a Facility or Zone that VMS adds to that venue later. | This matches how BMS RBAC resolves cluster grants ([[module_bms_rbac_decisions]]). A block saved as a snapshot would silently miss new zones. |
| B3 | **Any overlap blocks the whole slot.** If any part of a slot instance's time falls inside the block window, the whole instance is blocked. Buffer time is ignored. | A 60-minute slot with 15 minutes unavailable cannot be sold. Ignoring buffer stops a block ending at 10:00 from also catching a 10:00 slot whose buffer starts at 09:45. |
| B4 ✅ | **Bookings already made go through the existing Impact Handling flow** (`trigger_action = block`). They are rolled up one row per subscriber, there is no automatic compensation, and Skip is allowed because a block, like Disable, leaves the slot in place. | This reuses decisions 2, 3 and 5 of the Edit/Delete model ([[bms_slot_edit_delete_impact_model]]). It avoids a second refund/reschedule path. |
| B5 | **Blocks stack.** Blocks may overlap. A slot stays blocked while **any** active block covers it. | Example: a Venue-level holiday block and a Zone-level maintenance block can overlap. Lifting one must not reopen slots the other still covers. |
| B6 | **Lifting or shrinking a block only reopens slots for new bookings.** Bookings already refunded or rescheduled are not brought back. | Same rule as Re-enable in §2.1.6. |
| B7 | **Slots can still be created inside a blocked window.** The instances are generated but shown as Blocked in Preview and after saving. | A block is temporary, while the slot pattern is long-lived. Refusing to create slots would make the admin build them again after the block ends. |
| B8 | **No booking override in v1.** Book for Others cannot book a blocked slot either. To allow a booking, the admin shrinks or lifts the block. | An override would make a block only advisory, and admins would stop trusting it. |
| B9 | **All times are in the venue's local timezone.** A Cluster block applies the same local times in each venue's own zone. | Clusters may span venues in different states. That is rare in India but possible for national-level projects. |

---

## 3. Inputs: the Block form

| Field | Rule |
|---|---|
| **Target level** | Cluster / Venue / Facility / Zone (required). |
| **Target(s)** | One or more nodes **at the chosen level**, picked from a tree that respects scope (Cluster → Venue → Facility → Zone). Choosing several nodes creates one `slot_block` row per node, linked by `block_batch_id`. Each row can then be edited or lifted on its own. |
| **Time mode** | **Continuous**: from a start date and time to an end date and time, for example Fri 18:00 to Mon 06:00. **Daily window**: a date range plus a time window that repeats every day, for example 1 to 14 Jan, 06:00 to 08:00 each day. Default: Continuous with the full day selected. |
| **Day pattern** (Daily window only) | Optional Mon to Sun multi-select. Default: all days. *(Could be P2 if build cost matters.)* |
| **Reason category** | Required: Maintenance / Event / Holiday / Weather / Internal use / Other. |
| **Internal note** | Optional free text. Admins see it; customers never do. |
| **Customer message** | Optional text sent in Impact Handling notifications and shown on the greyed slot to end users (O3). If empty, the slot shows plain "Unavailable". The reason category is never shown to customers. |

**Validation**

- End must be after start. A block cannot start in the past. "Starting now" is allowed (see EC-07).
- Maximum length: **open (O5)**. Proposed: no hard cap, but a confirmation step when a block runs longer than 90 days.
- If a target has no slots configured in the window, the block still saves. This covers slots
  created later (B7). The admin sees the note "No slots exist in this window yet."

---

## 4. Flow

1. **Block slots** is opened from three places: the Slot Management header, a node's ⋯ menu in the hierarchy tree (target already filled in), or by dragging across the calendar view.
2. The admin fills in the form (§3).
3. **Preview (dry run, required before Confirm)**, following the Creation pattern in §2.1.1:
   - slot instances covered, grouped by Venue → Facility → Zone
   - instances already covered by another block (marked, not counted twice; B5)
   - **impact:** number of per-day bookings, number of subscribers (counted by person, not by date), estimated refund total
   - checkout holds currently open in the window (see EC-05)
4. **Confirm.** The block becomes Scheduled or Active immediately. New bookings into covered slots stop at once.
5. **If the preview showed any bookings**, Impact Summary opens automatically with Refund / Reschedule / Skip / Mixed. The block stays in force while Impact Handling is pending. Unresolved bookings show in the block list as a badge ("6 unresolved").
6. **Block list** (its own tab): filter by level, node, status, reason, and Created By. Row actions: View coverage, Extend, Shrink, Lift now, Duplicate.

### Status lifecycle

`Scheduled` (start is in the future) → `Active` (now falls inside the window) → `Expired` (end has passed).
From Scheduled or Active an admin can choose **Lift**, which moves the block to `Lifted`. Lifted is final.
Status is calculated from time, except Lifted, which is stored.

---

## 5. Requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-BL-01 | Block at any hierarchy level | **AC:** A Facility-level block on F1 makes every slot instance in every zone of F1 unbookable in the window. Slots in F2 are unaffected. |
| FR-BL-02 | Coverage resolves at check time (B2) | **AC:** Given an active block on Venue V1, when VMS adds Zone Z9 to V1 and the admin creates slots on Z9 inside the window, those instances show as Blocked. |
| FR-BL-03 | Continuous and Daily-window modes | **AC:** A Daily-window block for 1 to 14 Jan, 06:00 to 08:00, blocks 06:00 to 08:00 slots on all 14 days and leaves 08:00 to 09:00 bookable. |
| FR-BL-04 | Any overlap blocks the whole slot, buffer ignored (B3) | **AC:** A block from 10:30 to 11:00 blocks the 10:00 to 11:00 slot. A block ending at 10:00 does not block a 10:00 to 11:00 slot that has a 15-minute buffer. |
| FR-BL-05 | Preview is required before Confirm, with impact counts | **AC:** The Confirm button stays disabled until Preview has rendered. The subscriber count in Preview counts people, not dates. |
| FR-BL-06 | Bookings in the window go to Impact Handling (B4) | **AC:** Blocking a window with 4 per-day bookings and 2 subscribers creates one `conflict_management` record with `trigger_action = block` and 6 impacted-commitment rows. Skip is offered. |
| FR-BL-07 | Blocks stack (B5) | **AC:** Given a Venue block and a Zone block both covering Z1 at 10:00, lifting the Zone block leaves Z1 at 10:00 still blocked, and the slot shows "Blocked by BLK-…" for the remaining block. |
| FR-BL-08 | Lift, shrink and extend | **AC:** Lifting reopens only slots no other block covers, for new bookings only (B6). **AC:** Extending runs Preview and Impact Handling only for the **newly covered** time. |
| FR-BL-09 | The block check is atomic with booking confirmation | **AC:** A checkout that started before the block and pays after it fails confirmation. The payment is auto-refunded and the customer sees "This slot became unavailable." (Depends on CX-1/CX-2 in the end-user edge-case catalog.) |
| FR-BL-10 | Slot creation inside a block (B7) | **AC:** Creating slots for Z1 across a window that is partly blocked generates every instance. Preview tags the blocked ones, and they cannot be booked until the block ends. |
| FR-BL-11 | No booking override (B8) | **AC:** Book for Others shows blocked slots as unselectable, with the reason category. |
| FR-BL-12 | Scope enforcement | **AC:** A user with only Venue grants cannot pick a Cluster target, even if they hold every venue in it (see EC-11). **AC:** Targets outside the user's scope do not appear anywhere in the picker (absence rule P2). |
| FR-BL-13 | Audit | **AC:** Every create, extend, shrink and lift writes an immutable audit entry with before/after window, actor, and time. Created By and Last Updated By follow the RBAC display rules (`Self` / email / `System · <module>`). |
| FR-BL-14 | Customer notification | **AC:** Customers affected through Impact Handling get the customer message, if set, as well as the refund or reschedule outcome. Blocking a window with no bookings sends no notifications. |
| FR-BL-15 | Calendar visibility | **AC:** The admin calendar view shows blocks as hatched bands per zone. Hovering shows the reason, the block ID, and Created By. |
| FR-BL-16 | End-user visibility (O3) | **AC:** In end-user browse, a blocked slot shows greyed, cannot be selected, and is labelled "Unavailable" plus the customer message if one is set. The internal note and reason category are never shown. |
| FR-BL-17 | Block Slots permission (O1) | **AC:** A user with Slot Management → Update but without Block Slots sees no "Block slots" entry point. **AC:** A user with Block Slots but not Slot Management → Update can create, extend, shrink and lift blocks in scope, but cannot edit slots. |

---

## 6. Edge cases

| # | Case | Proposed ruling |
|---|---|---|
| EC-01 | A block covers a **subscription's** dates for 1 week out of a 3-month commitment | One impact row for the subscriber, covering only the blocked dates. The admin chooses refund for those dates, reschedule, or skip. No automatic extension (decision 3). |
| EC-02 | A **Both-mode** slot is shared between per-day bookings and subscriptions | Both kinds of booking are listed. Preview counts are split, for example "3 per-day + 2 subscription." |
| EC-03 | A block covers a slot **while it is being played** | Blocking starts from the next slot boundary. The slot in progress is excluded and the admin is told "Current 10:00–11:00 slot excluded (in progress)." |
| EC-04 | The admin blocks a window that is **already blocked** | Allowed (B5). Preview shows "X instances already blocked by BLK-…" so the admin can cancel if this is a duplicate. |
| EC-05 | A customer is **at checkout** when the block is confirmed | Covered by FR-BL-09. Preview also warns "2 checkouts in progress will fail." |
| EC-06 | VMS **moves a venue to another cluster** while a Cluster block is active | Coverage follows the venue (B2): the venue drops out of the old block and comes under the new cluster's blocks. **Open (O4).** This can unblock a venue mid-event without anyone noticing. Alternative: Cluster blocks keep a snapshot of their venue list. |
| EC-07 | A block **starts now** | Allowed. It behaves like EC-03 for the current slot. |
| EC-08 | VMS **disables a zone** that is also blocked | The two states are independent. VMS `zone_disabled` follows its own path (§2.1.8 row). When the zone comes back, the block still applies if its window is still running. |
| EC-09 | VMS **deletes a node** that is a block target | The block becomes `Lifted` with reason "Target removed in VMS" and is kept for audit. |
| EC-10 | **Concurrent** edits to the same block | Uses the `version` optimistic lock. A stale save gets 409 with a diff, as in Creation and Edit. |
| EC-11 | A user holds **all venues** of a cluster as Venue grants but no Cluster grant | They cannot create a Cluster block, because B2 would make it cover venues added later that they do not hold. The picker offers "Select all my venues in this cluster," which creates one Venue block per venue. |
| EC-12 | A user **loses scope** over a venue that has a block they created | The block stays in force. They stop seeing it (absence rule). The block belongs to the venue, not to the person who made it. |
| EC-13 | **Whole-facility / enterprise booking** sits in the window | Treated as normal bookings for each zone. Impact Handling keeps the parent and its child bookings together (all-or-nothing, per the whole-facility booking decision). |
| EC-14 | A **Daily window crosses midnight**, for example 22:00 to 02:00 | Allowed. The window belongs to its start date. Preview lists both calendar dates. |
| EC-15 | A **DST or timezone** question | Not applicable for IST. If venues outside IST are ever added, B9 holds. |

---

## 7. Data model

```
slot_block
  id, block_ref (BLK-<venue>-<yyyymmdd>-<seq>), block_batch_id
  target_level (cluster | venue | facility | zone), target_id      -- VMS id, read-only reference
  time_mode (continuous | daily_window)
  start_at, end_at                     -- continuous
  start_date, end_date, window_start, window_end, day_set   -- daily_window
  reason_category, internal_note, customer_message
  lifted_at, lifted_by, lift_reason    -- status is computed except Lifted
  conflict_id (nullable → conflict_management)
  created_by, created_at, last_updated_by, updated_at, version
```

- `conflict_management.trigger_action` gains the value `block`. `skip` is legal for it.
- Effective availability check, used by browse, Book for Others and booking confirmation:
  `bookable = slot.enabled AND NOT EXISTS active slot_block covering (slot.zone ancestors ∪ zone) overlapping slot.[start,end)`.
  Index on `(target_level, target_id, start, end)`. Look up the slot's four ancestor IDs once per slot, not per block.

## 8. Addition to the Impact Map (§2.1.8)

| Action | Per-day bookings | Active subscriptions | Shared-pool cross-impact | Templates | Impact Handling required? | Skip available? |
|---|---|---|---|---|---|---|
| Block (create / extend) | Yes, if any in window | Yes, per subscriber, blocked dates only | Yes | No | Only if bookings exist | Yes |
| Lift / shrink block | None retroactive | None retroactive | No | No | No | — |

---

## 9. Example acceptance criteria (Gherkin)

```gherkin
Feature: Block a venue for maintenance
  Scenario: Venue block with existing bookings
    Given Venue V1 has 4 per-day bookings and 2 subscribers on 10 Jan 06:00-12:00
    When Admin blocks V1 continuously from 10 Jan 06:00 to 10 Jan 12:00 with reason "Maintenance"
    Then Preview shows "4 per-day + 2 subscribers affected"
    And after Confirm no new booking can be made in V1 in that window
    And Impact Summary opens with 6 rows and Skip available

Feature: Stacked blocks
  Scenario: Lifting one of two overlapping blocks
    Given Zone Z1 is covered by Venue block BLK-A and Zone block BLK-B at 10:00
    When Admin lifts BLK-B
    Then Z1 at 10:00 remains unbookable and shows "Blocked by BLK-A"

Feature: Block resolves dynamically
  Scenario: New zone inside a blocked venue
    Given Venue V1 is blocked 1-14 Jan
    When VMS adds Zone Z9 to V1 and Admin creates Z9 slots for 1-31 Jan
    Then Z9 instances on 1-14 Jan are generated as Blocked
    And Z9 instances on 15-31 Jan are bookable
```

---

## 10. Open questions

| # | Question | Recommendation |
|---|---|---|
| O1 ✅ | Is blocking part of **Slot Management → Update**, or a separate More Permission ("Block Slots")? | **Decided 2026-12-07: separate More Permission.** A venue manager may need to close a court for rain without being able to edit prices. Blocks with bookings still need the proposed *Resolve Booking Impact* permission (BMS RBAC O1). |
| O2 | Should **TMS/GMS** be able to create system blocks, for example a tournament taking over a venue? | Not in v1. Module boundaries say there are no implied links between modules. If added later, Created By shows `System · TMS`. |
| O3 ✅ | What does the **end user** see: blocked slots hidden, or shown greyed as "Unavailable" with the customer message? | **Decided 2026-12-07: shown greyed as "Unavailable", with the customer message if one is set.** Hiding them makes a venue look like it simply has no slots. |
| O4 | Cluster block when VMS moves a venue to another cluster (EC-06): follow the venue live, or keep a snapshot? | Follow live (B2), but send admins of the old and new clusters an alert on any move that touches an active block. |
| O5 | Maximum block length, and should blocks be able to repeat (for example every Monday morning, with no end)? | No cap in v1, with a confirmation step above 90 days. Repeating blocks are P2. A repeating closure is usually better handled by not creating those slots at all. |
| O6 | Should Preview let the admin exclude chosen zones from a Venue/Facility block ("block V1 except Z3")? | No. A "block except" quietly fails when VMS adds nodes, the same reasoning as RBAC's no-negative-grants rule. Instead the admin blocks at a lower level with multi-select. |

---

## Sources

- `BMS/PRDs/Book&Play V3 - Requirements.md` §2.1.1, §2.1.6–2.1.9 (Disable, Impact Handling, Impact Map, blackout rule). *Read.*
- `BMS/module_bms_rbac_prd_section.md`: scope ceiling at Venue, dynamic cluster grants, no negative grants, absence rule, Created By. *Read via memory record.*
- `BMS/Specs/Slot Booking Flow - Edge Cases.md`: CX-1 hold entity, CX-2 atomic decrement. *Read via memory record.*
- `BMS/PRDs/Bulk Booking & Whole Venue - Requirements.md`: whole-facility parent/child bookings. *Read via memory record.*
- `BMS/bms-slot-management-research/Book&Play V2(Tarun).md` l.419, l.443: original "bulk disable during maintenance" and "blackout/holiday dates" asks. *Snippet.*
- Scope, B4, O1, O3: *PM decision, 2026-12-07.*
- B1–B3, B5–B9, EC rulings, O2/O4–O6 recommendations: *Model proposal, not yet PM-confirmed.*
