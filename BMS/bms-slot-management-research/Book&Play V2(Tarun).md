## **Requirements**

1. ### **Scope of the Feature**

#### **In-Scope:**

* Public-facing booking system for sports venues (geolocation-enabled).  
* Sports list categorized by venue.  
* Time-slot selection system supporting both fixed and flexible configurations.  
* Slot limits enforced per hour and per sport.  
* Group (team/family) bookings supported via **individual registrations** only.  
* Registration without Aadhaar; normal signup only, no verification.  
* QR code generation for entry, to be scanned **only at Field of Play (FOP)** using an admin device.  
* One-hour strict time slot enforcement (11 means 11).  
* Admin dashboard with **color-coded slot/timeout alerts** and **hourly booking reports**.  
* Second slot booking is allowed **only with admin approval**.

#### **Integrations and Dependencies:**

* Google Maps API or similar for geolocation services.  
* SMS/Email APIs for notifications and ticket confirmations.  
* QR Code generation and scanning SDK.  
* Admin mobile app/device for QR validation and monitoring.

#### **Out of Scope:**

* Aadhaar-based verification or document upload.  
* On-ground security access systems (no entry gate scans).  
* Team/group booking as one entry (only individual-based tracking is supported).  
* Offline booking – all slots must be booked digitally.

2. ### **Functional Requirements**

## **2.1 Admin**

**Scope clarification (single sentence)**

**Scope (Booking Management System):** Admins in this system can *create, edit, enable/disable, price, capacity-manage, and perform impact actions on slots only*. All Venue / Facility / Zone entity creation/editing is managed by the Venue Management System (VMS). The Booking system must respond to VMS events (e.g., "zone disabled") by handling affected slots and bookings according to Booking-system rules.

**2.1.1 Slot-focused Admin Requirements (table)**

| Feature | Description | User Story / Acceptance Criteria |
| ----- | ----- | ----- |
| Slot Create (calendar/UI) | Create slots by selecting the appropriate Zone (selected from VMS-provided list) and defining date range, days, time windows, intervals, buffer, default price, capacity. | **User story:** As Booking-Admin, I want to create slot groups for a Zone so users can book. **AC:** Drag-select or form create generates slots with no overlaps; preview lists exact instances before save. |
| Slot Edit (attributes) | Edit slot attributes: price (override), capacity (≤ zone capacity), time windows (future only), buffer. | **AC:** Editing slot price updates future unbooked instances only; existing bookings unaffected. Attempt to reduce capacity below booked\_count is blocked. |
| Slot Enable / Disable | Toggle slot state between Active and Disabled. Disable blocks new bookings; existing bookings preserved unless admin chooses to refund/cancel. | **AC:** Disabling an Active slot prompts if bookings exist, offering Keep bookings / Refund & Notify / Export contact list. Choosing Keep leaves booked instances valid and blocks future slots. |
| Slot Delete | Delete slot only if bookings\_count \== 0\. | **AC:** Delete button disabled for slots with bookings. Attempt to delete shows a message: “Slot has N bookings — disable instead.” |
| Slot Expiry / Never-End | Support scheduled end date or Never-End (null). Send expiry notification 7 days before endDate. | **AC:** Slot with endDate in 7 days triggers admin notification. Never-End slots do not auto-expire. |
| Slot-level Pricing Hierarchy | Facility/Zone price comes from VMS; Booking system supports Zone/Slot overrides. Effective price \= slot override → zone price (from VMS) → facility price (from VMS). | **AC:** If slot.price set → display that; else query VMS for zone.price; else facility.price. Slot creation warns if no price found. |
| Slot-level Capacity Constraints | Slot capacity must be ≤ zone.capacity (zone capacity provided by VMS). Sum of slot concurrency must behave per slot (per-instance). | **AC:** Attempt to set slot.capacity \> zone.capacity blocked with clear message. If zone.capacity changes in VMS making slot invalid, Booking system receives event and flags slots for admin action. |
| No-Overlap Enforcement | Booking system enforces no time overlap for slots in the same Zone, including buffer time. | **AC:** Creating a slot overlapping existing slot (or violating buffer) is blocked; preview highlights conflict with slot ID/time. |
| Bulk Slot Operations | Admin can bulk-create or bulk-edit (price/enable/disable) many slots at once, with dry-run preview and partial success reporting. | **AC:** Bulk operation returns summary: X created, Y skipped (reasons). Large jobs run as background tasks with status. |
| Slot-level Impact Handling | When Admin disables/deletes slot(s), system shows Impact Summary (\#bookings, \#users, refund estimate) and action options (refund, keep, export contact list, suggest alternate slots). | **AC:** Admin selecting Refund triggers refund batch via gateway; selecting Keep blocks future bookings and keeps existing ones active. |
| Alternate Slot Suggestion (within same facility) | When Admin enables migration for a disabled slot, Booking system suggests other slots in *same facility* (data from VMS). Admin defines migration window length. | **AC:** Users can choose an alternate slot within the admin-defined migration window; after window expires unclaimed bookings auto-refund. |
| Audit & History (slot-level) | Every slot create/edit/disable/delete/impact action must be logged immutably (actor, timestamp, before/after). | **AC:** Audit record available in slot detail: shows who changed what and when. |
| Concurrency Control | Use optimistic locking for slot-group updates to avoid lost updates when multiple admins edit. | **AC:** Conflicting concurrent updates return 409 with diff; UI shows merge options. |
| Validation & Input Rules | Validate price ≥ 0, capacity ≥ 1, endDate ≥ startDate, buffer ≥0, interval positive, zone selection mandatory. | **AC:** Invalid inputs show inline errors and block save. |
| Integration: VMS Event Handling | The booking system must subscribe to VMS events: `zone_disabled`, `zone_capacity_changed`, `zone_price_changed`, `facility_disabled`. Booking system reacts to these events per policy: auto-disable slots on zone disable, flag slots when capacity change invalidates them, and recompute effective pricing. | **AC:** On `zone_disabled`, all slots in that zone become Disabled and Impact Handling UI is triggered for any booked slots. On capacity change, Booking system flags slots whose capacity \> new zone.capacity for admin attention. |
| Notifications (slot-level) | System sends notifications to users when Admin performs impact actions and for expiry reminders. Admin can customize message for each action. | **AC:** After Admin confirms action, affected users receive messages per template \+ custom admin copy. |
| Refund execution | Refunds executed through original payment gateway. Support bulk or progressive modes; record gateway IDs and status. | **AC:** Refund batch creates entries; each refund logs success/fail; system retries transient failures. |
| Export contact list | Export CSV of affected users grouped by slot for manual outreach. | **AC:** Export contains booking id, user contact, slot time, payment id. |

**2.1.2 Integration contract (Booking System ←→ Venue Management System)**

> Note: VMS is the source of truth for Venue, Facility, Zone metadata. Booking system **consumes** this.

**Events Booking System must subscribe to:**

1. `zone_disabled` { zone\_id, facility\_id, venue\_id, timestamp, reason }

   * Booking system action: disable all slots in that zone; generate Impact Summary UI for admin.

2. `zone_capacity_changed` { zone\_id, facility\_id, new\_capacity }

   * Booking system action: validate slot.capacity ≤ new\_capacity; flag invalid slots; block future bookings for invalid slots until resolved; notify admins.

3. `zone_price_changed` { zone\_id, facility\_id, new\_price }

   * Booking system action: recompute effective price for slots without slot.override; update UI and (future) bookings view accordingly.

4. `facility_disabled` / `facility_enabled` { facility\_id, venue\_id, timestamp }

   * Booking system action: for disabled → disable all child slots; trigger Impact Handling UI; for enabled → do not auto-enable slots (admin must do that).

5. `venue_disabled` / `venue_enabled` { venue\_id, timestamp }

   * Booking system action: disable slots belonging to zones under disabled facilities/venues; trigger Impact Handling UI.

**APIs Booking System exposes for VMS (optional)**

* `GET /zones/{zone_id}/slots` — fetch slot list/status for admin UI in VMS if needed.

* `POST /v1/integrations/slot-event` — receive VMS events (secured webhook).

Security: All events must be signed and authenticated.

**2.1.3 Validation & edge-case rules (slot-only)**

* **No Overlap Rule (zone-level):** For any new slot S \= \[s,e) and buffer b, system must ensure no existing slot S' in same zone with interval overlapping: not (S.end \+ b ≤ S'.start OR S.start ≥ S'.end \+ b). Block or show force-override if admin has permission.

* **Capacity Rule:** On zone\_capacity decrease events, mark affected slots `NeedsAttention` and block new bookings. Admin must resolve.

* **Price rule:** price must be numeric and ≥ 0\. Zero is allowed only if the admin intentionally sets it free.

* **Booking immutability:** Existing confirmed bookings are not modified by slot edits (price/capacity/time) — any destructive change that would invalidate booked instances must be rejected or require explicit cancel+refund flow.

* **Expiry notifications:** send admin reminder 7 days before slot\_group.endDate.

* **Soft vs Hard delete:** delete only if no bookings; otherwise block and recommend disable.

* **Migration window:** if admin enables migration, users must be allowed to rebook alternate slots within the window; system auto-refunds after window closes.

## **2.1.4  Example acceptance criteria**

* **AC-CreateSlot-1:** Given a selected zone, when an admin defines startDate=2025-07-01 and endDate=2025-07-10, time window 08:00–12:00 and interval 1 hour, then Preview must display 4 slots per day for each date, and Save publishes those slots after confirmation.

* **AC-NoOverlap-1:** Given Zone Z has a slot 10:00–11:00 buffer=15m, when admin attempts to create slot 10:05–11:05 in Zone Z, the system must block save with message “Conflict with slot ID 123 considering 15m buffer.”

* **AC-DisableSlot-1:** Given a slot with 3 confirmed bookings, when admin disables the slot and selects “Keep existing bookings”, then new bookings must be blocked and the existing bookings remain confirmed until their scheduled time.

* **AC-VMS-zone\_disabled-1:** When VMS sends `zone_disabled` event, the booking system disables all slots in that zone, triggers Impact Summary for admin, and notifies affected users only *after* admin picks an action.

* **AC-Migration-Window-1:** Given admin sets migration window \= 25 days, users can select alternative slots within same facility during that 25-day window; after 25 days any unclaimed bookings are auto-refunded.  
    
* Venue **V1** has Facilities **F1**, **F2**, **F3**.  
  * Each Facility has Zones **Z1** and **Z2**.  
  * Admin has already created slots for **F1-Z1** and **F2-Z1**, but not for **F1-Z2**, **F2-Z2**, or **F3-Z1/Z2**.  
  * Now, Admin wants to create slots again for the same venue.  
  * The system must handle partial creation intuitively, without forcing rework or duplication.

**Impact Status Handling**

## **The Hierarchical Action Model**

Whenever the admin disables an entity (slot / facility / zone / venue), four paths exist:

1. Refund Only – Admin cancels all affected bookings and refunds.

2. Reschedule Only – Admin moves bookings to new slot(s).

3. Skip / Keep Existing Booking – Admin leaves bookings as-is.

4. Reschedule \+ Refund – Mixed scenario; some users moved, others refunded.

Each of these should result in a *controlled, traceable set of states* across both Parent (Conflict) and Child (Impacted User) tables.

## **Status Lifecycle Overview (Parent \+ Child Relationship)**

Parent Table → `conflict_management`

| Field | Description | Example |
| ----- | ----- | ----- |
| `status` | Aggregated progress of conflict resolution | `initiated` → `in_progress` → `partially_resolved` → `closed` |
| `action_type` | Chosen resolution type | refund / reschedule / skip / mixed |
| `resolved_count` | No. of users processed | 8 of 10 |
| `last_updated_at` | Timestamp of last action | — |

The child table drives the parent’s aggregate state.

## **Child Table: `conflict_impacted_users`**

Each record \= one user affected by a conflict.  
 Here’s the proposed table schema with core and computed fields:

| Column | Type | Description |
| ----- | ----- | ----- |
| `id` | PK | — |
| `conflict_id` | FK | Linked to parent conflict |
| `booking_id` | FK | Affected booking |
| `user_id` | FK | User reference |
| `admin_action` | ENUM(`refund`, `reschedule`, `skip`, `refund_reschedule`) | Action taken for this user |
| `refund_status` | ENUM(`not_applicable`, `pending`, `initiated`, `processed`, `failed`) | Tracks refund lifecycle |
| `reschedule_status` | ENUM(`not_applicable`, `pending`, `offered`, `rescheduled`, `rejected`, `failed`) | Tracks reschedule lifecycle |
| `booking_status` | ENUM(`active`, `cancelled`, `moved`, `expired`) | Current state of user’s booking |
| `notification_status` | ENUM(`not_sent`, `sent`, `acknowledged`, `failed`) | Communication trail |
| `final_status` | ENUM(`resolved`, `partially_resolved`, `pending`, `failed`) | Computed summary per user |
| `refund_reference_id` | VARCHAR | Gateway reference |
| `admin_note` | TEXT | Notes for manual actions |
| `last_updated_by` | VARCHAR | User ID / name |
| `last_updated_at` | TIMESTAMP | — |

## **Status Transition Logic per Admin Action**

### **1\. Refund Only**

| Step | Trigger | refund\_status | reschedule\_status | booking\_status | final\_status |
| ----- | ----- | ----- | ----- | ----- | ----- |
| Conflict logged | Admin disables slot | `pending` | `not_applicable` | `active` | `pending` |
| Refund initiated | Admin triggers refund | `initiated` | `not_applicable` | `cancelled` | `pending` |
| Refund processed | Gateway webhook received | `processed` | `not_applicable` | `cancelled` | `resolved` |
| Refund failed | Gateway error | `failed` | `not_applicable` | `cancelled` | `failed` |

### **2\. Reschedule Only**

| Step | Trigger | refund\_status | reschedule\_status | booking\_status | final\_status |
| ----- | ----- | ----- | ----- | ----- | ----- |
| Conflict logged | Admin disables slot | `not_applicable` | `pending` | `active` | `pending` |
| New slot offered | Admin proposes new slot | `not_applicable` | `offered` | `active` | `pending` |
| User accepts | System rebooks | `not_applicable` | `rescheduled` | `moved` | `resolved` |
| User declines | Admin offers refund | `pending` | `rejected` | `cancelled` | `pending` |
| Refund processed (follow-up) | Gateway webhook received | `processed` | `rejected` | `cancelled` | `resolved` |

### **3\. Skip / Keep Existing Booking**

| Step | Trigger | refund\_status | reschedule\_status | booking\_status | final\_status |
| ----- | ----- | ----- | ----- | ----- | ----- |
| Conflict logged | Admin chooses skip | `not_applicable` | `not_applicable` | `active` | `resolved` |
| (If slot later cancelled) | Manual refund triggered | updates as per refund flow | — | — | — |

**This path is instant resolution — no pending actions.**

### **4\. Refund \+ Reschedule (Mixed)**

This is the most flexible and realistic scenario (e.g., facility closure for half the day, others rescheduled).

| Step | Trigger | refund\_status | reschedule\_status | booking\_status | final\_status |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **Conflict logged** | **Admin disables slot** | **`pending`** | **`pending`** | **`active`** | **`pending`** |
| **Reschedule initiated** | **Admin rebooks part of users** | **`not_applicable`** | **`rescheduled`** | **`moved`** | **`resolved`** |
| **Refund initiated** | **Admin refunds rest** | **`initiated`** | **`not_applicable`** | **`cancelled`** | **`pending`** |
| **Refund processed** | **Gateway webhook received** | **`processed`** | **—** | **`cancelled`** | **`resolved`** |

## **Status Trail / History Table**

To maintain auditability, create a `conflict_user_status_log` table to store each transition (think of it as a mini event log):

| Column | Description |
| ----- | ----- |
| `log_id` | Primary key |
| `conflict_user_id` | FK |
| `previous_status` | JSON: `{refund_status, reschedule_status, final_status}` |
| `new_status` | JSON |
| `action` | e.g., “Refund Initiated by Admin”, “Webhook Confirmed Refund” |
| `performed_by` | Admin/system identifier |
| `performed_at` | Timestamp |

This allows:

* Full audit trail for regulatory compliance.

* Debugging or rollback in failed gateway scenarios.

* Clean UI display: “Timeline” of each user’s resolution.

## **Computed Logic (final\_status)**

The **`final_status`** field should be computed dynamically in backend logic (not manual), based on:

IF refund\_status \= 'processed' OR reschedule\_status \= 'rescheduled' THEN final\_status \= 'resolved'

ELSE IF refund\_status \= 'failed' OR reschedule\_status \= 'failed' THEN final\_status \= 'failed'

ELSE final\_status \= 'pending'

**UI Suggestions to Reflect This Model**

In child table UI:

* Replace “Action” column with Status Badges (Refund, Reschedule, Final Status)

* Add Timeline Icon → shows event trail (from `conflict_user_status_log`)

* Bulk select with “Trigger Refunds” or “Offer Reschedule”

* Parent header summary auto-updates based on computed aggregates:

  * Resolved / Total

  * Refund Progress

  * Reschedule Progress

**2.1.5  Checklist(Slot Admin requirements)**

* CRUD for Slots (create, preview, publish, edit, disable, delete if unbooked)

* Support date ranges, recurrence (days), time windows, custom / fixed intervals, buffer time

* Price & capacity per slot, with override semantics (slot override → zone price (from VMS) → facility price (VMS))

* No-overlap enforcement at zone level (buffer included)

* Bulk slot operations with dry-run and background job handling

* Impact Handling UI for slot disable/delete: refund / contact export / keep bookings / selective disable / migration window

* Integration webhook/event handlers for VMS events (zone\_disabled, zone\_capacity\_changed, zone\_price\_changed, facility\_disabled)

* Refund execution through original payment gateway (bulk / progressive)

* Notifications to admin first, then users after admin action; customizable admin message

* Audit log for all slot-level admin actions, exportable CSV for impacted users

* Validation rules: price \>=0, capacity \>=1, endDate ≥ startDate, slot.capacity ≤ zone.capacity, buffer ≥0, no overlaps

* Concurrency control (optimistic locking) for slot updates

* Slot expiry reminder 7 days prior to endDate

* Soft disable vs hard delete semantics enforced

## **2.2 End User:** 

1. ## **Registration & Login(Part of Registration module)**

   * Register via mobile/email (OTP based, Aadhaar-free).  
   * Profile management (basic details).

2. **Venue Search & Discovery**  
   * Search by venue name, cluster, facility, sport, zone, location.  
   * Filters: free vs paid, availability, indoor/outdoor.

3. **Slot Browsing & Selection**  
   * View available slots in calendar/list.  
   * Filter by date, sport, facility, zone.

4. **Add to Cart**  
   * Add multiple slots (across sports/facilities/zones/slots).  
   * Add-ons like equipment or services.  
   * Cart review before checkout.

5. **Booking Rules Enforcement**  
   * Rule: User can book multiple slots.   
     \- In case of Free slot, there will conditions according to requirement of the client.  
     \- Uttarakhand- Need to be confirmed.  
   * 

6. **Payment (Online Only)**  
   * Razorpay integration (cards, UPI, wallets, net banking).  
   * No “pay at venue” option.  
   * Payment confirmation or failure handling.  
   * In Customer Bookings, there should be 3 status \- Successful, Failed, Cancelled.  
   * Ticket status is different from payment statues  
     \- For Example, If User cancel their booking, then ticket status will be cancelled instead of payment status.

7. **Booking Confirmation & Ticketing**  
   * Successful payment generates booking confirmation.  
   * QR-coded ticket sent via SMS/email and stored in dashboard.

8. **Booking History**  
   * View upcoming, past, and cancelled bookings.  
   * Re-download tickets.

9. **Cancellation & Refund Requests**  
   * Raise cancellation requests as per policy.  
   * Refunds handled by Super Admin.

10. **Complaints & Queries**  
    * Raise booking-related complaints.  
    * Track status in dashboard.

11. **Notifications**  
    * Alerts for booking confirmations, cancellations, refunds, reminders.

**Venue Manager / Sub-admin Functionalities**

1. **Slot Management (for assigned venues/facilities/zones)**  
   * Create slots in the calendar view (recurrence, intervals, multi-day).  
   * Edit slots (time, price, enable/disable, extend end date).  
   * Delete slots if no bookings; disable if booked.  
   * Conflict prevention with warnings and overrides.  
   * Bulk actions (multi-slot edit/disable).

2. **Dashboard Overview**  
   * List bookings for assigned venue/facility/zone.  
   * Table with booking ID, sport, slot, user, status.

3. **QR Code Validation at FOP**  
   * Scan QR codes at entry.  
   * Update booking status: Upcoming → Ongoing → Completed.

4. **Error Handling during Validation**  
   * Wrong zone booking.  
   * Booking expired.  
   * Booking not yet active.  
   * Invalid booking ID.

5. **Timeout & Utilization Alerts**  
   * Real-time monitoring of booking durations.  
   * Color-coded indicators for overstays (green/yellow/red).

6. **User Onboarding at Venue**  
   * Register/verify new users with Atom ID.  
   * Allow “book for others” flow if registered.

7. **Reporting**  
   * Venue-level utilization reports.  
   * Export bookings lists for assigned facilities/zones.

**Admin Functionalities**

1. **Slot Creation & Management**  
   * Day/Week/Month calendar view.  
   * Create slots with recurrence and multiple intervals.  
   * Apply slots to multiple facilities/zones at once.  
   * Preview generated slots before saving.

2. **Conflict Management**  
   * Detects overlaps and highlights conflicts.  
   * Options: skip, adjust, override (logged).

3. **Slot Editing**  
   * Change slot price (single or bulk).  
   * Extend end date of slot groups.  
   * Edit recurrence: instance/future/all.

4. **Slot Enable/Disable & Deletion**  
   * Disable slots (existing bookings intact).  
   * Re-enable disabled slots.  
   * Delete only if there are no bookings.

5. **Venue/Facility/Zone Closure**  
   * Disable higher-level units.  
   * Conflict summary with options: cancel, notify, reschedule.

6. **Bulk Operations**  
   * Bulk create/edit/delete slots.  
   * Bulk disable during maintenance.

7. **Payments & Refunds**  
   * View payment history for venues.  
   * Issue refunds (manual trigger).  
   * Refund history with logs.

8. **Notifications Management**  
   * Trigger user notifications for cancellations/refunds.  
   * Configure reminders and alerts.

9. **Complaints Handling**  
   * View complaints from users.  
   * Resolve or escalate.

10. **Audit & History**  
    * Full logs of slot changes, overrides, closures, refunds.  
    * Exportable for compliance.

**Super Admin Functionalities**

1. **Booking Policy Management**  
   * Configure booking limits (one slot per user/day).  
   * Manage second-slot approval flows.  
   * Set blackout/holiday dates.

2. **Approval Workflows**  
   * Approve/reject second-slot requests.  
   * Approve/reject corporate or full-venue reservations.

3. **System-wide Monitoring**  
   * View analytics dashboards across clusters/venues.  
   * Heatmaps for utilization.  
   * Detect misuse patterns (duplicate bookings, fraudulent users).

4. **Refund & Complaints Handling**  
   * Approve and process refunds.  
   * Monitor complaint logs and mark resolutions.

5. **Role & Permission Management**  
   * Assign roles (Admin, Venue Manager).  
   * Control access per module/venue.

6. **Audit & Compliance**  
   * Full visibility of logs.  
   * Export for audits.

**Noted Gaps:-**

| S.No. | Problem V1 | Solution for V2 | Remark |
| :---- | :---- | :---- | :---- |
|  | If 2 Users book the Slot at same time, then the payment will pass and 2 users are able to book the same slot. | **Pessimistic Locking-** Once the seat is locked, U1’s *S2* will assign the ticket to U1, update the state and release the lock. Further, U2’s *S1* will continue execution but find the ticket reserved. |  |
|  |  |  |  |

### **Non-Functional Requirements**

* **Performance**:  
  * Booking operations should complete within 3 seconds.  
  * Dashboard must update real-time slot status without full page reloads.

* **Security**:  
  * All booking data encrypted in transit and at rest.  
  * QR codes expire after the time-slot ends.

* **Compliance**:  
  * No Aadhaar or sensitive data storage.  
  * Follows data minimization and privacy-first approach.

### **User Interface (UI) and Design Specifications**

* **Design Link**: *(To be added post UI/UX wireframe approval)*  
* Clean, mobile-first design with map-based venue listing and slot calendar view.  
* QR tickets are easily downloadable via SMS or app.  
* Admin dashboard supports mobile and desktop, color-coded by booking status.

### **Acceptance Criteria**

| \# | Criteria |
| ----- | ----- |
| 1 | Users can register and receive confirmation. |
| 2 | Venue listing is geolocation-enabled and searchable. |
| 3 | Time slots are selectable by date, hour, and sport. |
| 4 | Users can book one slot instantly and one with approval. |
| 5 | QR code is generated and works for admin-side scanning only at FOP. |
| 6 | Admin dashboard displays real-time, color-coded slot monitoring. |
| 7 | The system enforces 1-hour strict playtime, with alerts for overuse. |

