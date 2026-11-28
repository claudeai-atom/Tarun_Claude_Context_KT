# Service Provider Listing: requirements overview (as received 2026-10-26)

Source: client MoM "Service provider requirements" and User Manual 6.5. Sub-categories, fields and rules beyond the MoM are specified as product behaviour. Saved verbatim in substance; known typos fixed. Issues found are in `00_progress.md`, not edited here.

## 1. Service types and phasing
| Type | Code | Covers | Phase |
|---|---|---|---|
| Training (hard skills) | TRN | Sport coaching, strength and conditioning, clinics and camps, officiating | 1 |
| Mental and personal development (soft skills) | MNT | Sports psychology, life and career guidance, leadership and communication, counselling | 1 |
| Coaching programmes | PRG | Personal, group and team programmes, season packages | 1 |
| Support and wellness | SUP | Physiotherapy, nutrition, performance analysis | 2 |
| Selling and training | SEL | Equipment sale and rental, inventory history, venue services | 2 |

## 2. Roles
- Athlete: registered user who books. Under-18 athletes are linked to a guardian account.
- Service Provider (Support Staff): coach, expert, professional or supplier who lists and delivers.
- Admin: department or Khelo Tech staff who verify, approve, moderate, report.
- Guardian: parent/guardian linked to an under-18 athlete.

## 3. Common requirements (all types)
| ID | Requirement | Acceptance criteria |
|---|---|---|
| COM-01 | Category tree. Admin maintains a configurable tree of Service Type, Sub-category, Sport. Every expertise belongs to exactly one type and one sub-category. | Admin can add, edit, deactivate nodes. Deactivated node cannot be selected for new expertise. Existing bookings unaffected. |
| COM-02 | Provider profile: name, photo, bio, languages, years of experience, district, sports/specialisations, certificates, media (images, video links). | Mandatory fields validated. Cannot submit incomplete. Profile shows verified badge, aggregate rating, session count. |
| COM-03 | Credential verification. Admin reviews each credential. Statuses: Pending, Verified, Rejected, Expired. Required credential depends on type. | Only Verified shows the badge. Rejection needs a reason. Reminder 30 days before expiry. On expiry the related expertise is hidden until renewed. |
| COM-04 | Expertise approval. Provider submits an expertise; Admin accepts or rejects. Admin can add expertise on behalf of a provider. | Accepted: active, visible, bookable. Rejected: reason recorded, provider can resubmit. Admin-added marked "added by Admin". |
| COM-05 | Slot management. Recurring and one-off slots with date, start/end time, capacity, mode (online/offline), venue, price type. Blocked dates, minimum lead time, maximum advance window, buffer between slots. | Create, edit, remove. Slot with a confirmed booking cannot be edited/deleted except via cancellation flow. Slots outside lead time and advance window not bookable. |
| COM-06 | Pricing. Each slot or programme is Free, Paid or Sponsored. Paid has INR price. Free and Sponsored carry an eligibility rule (registered athlete, district, age group) and optional quota. | Price type and amount shown before booking. Ineligible athlete cannot book. Quota exhausted shows full. |
| COM-07 | Payment. Paid bookings confirmed only after payment through the gateway. Refunds follow COM-10. | Unpaid Paid booking expires after 15 min and releases the slot. Payment status (Paid, Refunded, Not applicable) on booking. |
| COM-08 | Booking. Athlete selects an available slot and submits. Capacity decreases at submission. Provider or Admin accepts or rejects. | Two athletes cannot book the last seat. Accept moves to Scheduled. Reject needs a reason, notifies athlete, releases slot. |
| COM-09 | Lifecycle. Statuses: Pending, Scheduled, Rejected, Cancelled, Expired, No-show, Completed. | Each change time-stamped and attributed. Pending not acted on in 48 h becomes Expired, slot released. Only allowed transitions possible. |
| COM-10 | Cancellation and reschedule. Free cancel up to 24 h before; reschedule twice. Later cancellation = Late Cancelled, no refund. Provider cancellation needs reason, notifies athlete, shows alternate slots/providers. | Refund follows the rule automatically. Athlete sees the rule before booking. Provider cancellation refunds in full. |
| COM-11 | Unavailability. Provider can turn an expertise off or block a date. With no slots, athlete sees "No slots available" with Notify me or similar providers. | Turn Off hides expertise and disables new bookings; existing Scheduled bookings stay. Notify me alerts when a slot is published. |
| COM-12 | Notifications: in-app, SMS, email for submitted, accepted, rejected, rescheduled, cancelled, reminder, review request. Reminders 24 h and 1 h before. | Correct recipient per event. Failed deliveries logged. Notification history visible. |
| COM-13 | Completion and review. Provider or Admin marks Completed; review link sent automatically. One review per completed session: rating 1-5, optional comment. | Link works only for Completed, valid 14 days. Second review blocked. Admin moderates before display. Profile shows average and count. |
| COM-14 | History. Athletes see bookings and sessions; providers see sessions, athletes served, earnings or counts. Filter by date, status, type. | Complete and searchable. Provider sees only own athletes and sessions. |
| COM-15 | Search and discovery. Filters: type, sub-category, sport, district, price type, price range, rating, language, mode, certification level, availability date. Sort by rating, price, nearest slot. | Results update with filters. Only active, approved, verified, non-expired expertise appears. |
| COM-16 | Minor protection. Booking by under-18 needs guardian consent; guardian can see the booking and provider. | Not confirmed without consent. Guardian receives the minor's notifications. |
| COM-17 | Report and grievance. Athlete or guardian can report a provider or review. Admin handles as a case with status, action, outcome. | Reported provider can be suspended. Case history retained. Reporter receives outcome. |
| COM-18 | Admin dashboard: supply by type/sport/district, bookings by status, free-slot utilisation, verified vs unverified, ratings trend. | Graphs and tables; Excel export. |
| COM-19 | Audit log: verification, approval, rejection, moderation, suspension, price changes, with user and time. | Admin can view and filter. Entries cannot be edited. |

## 4. Training (TRN)
Sub-categories: Sport coaching, Strength and conditioning, Clinics and camps, Officiating.
- TRN-01 Credential: coaching certificate from a national federation or SAI; officiating needs umpire/referee/judge licence. No Verified credential = cannot activate a Training expertise.
- TRN-02 Listing fields: sport, level (Beginner, Intermediate, Elite), age group, format (1:1, group), batch size, venue, equipment required, languages. All mandatory except equipment. Level and age group are filters.
- TRN-03 Slot rules: offline slots need a venue. 1:1 capacity 1. Group capacity up to batch size. Cannot exceed batch size; offline without venue cannot be saved.
- TRN-04 Clinics and camps: multi-day, start/end date, daily timings, total seats, fee per athlete. Booking reserves a seat for the whole camp. Cancelling follows COM-10 against camp start date.
- TRN-05 Attendance and session notes: provider marks attendance per athlete, adds notes (skills, next steps). Notes visible to athlete. Attendance feeds history and No-show.
- TRN-06 Officiating courses record assessment result (Pass/Fail) and certificate number; shows on athlete profile as a training record.

## 5. Mental and personal development (MNT)
Sub-categories: Sports psychology, Life and career guidance, Leadership and communication, Athlete and parent counselling.
- MNT-01 Credential: psychology/counselling qualification or licence; career guidance needs recognised qualification or verified 5 years' experience.
- MNT-02 Safety check (identity and police verification, Admin-approved) before expertise is visible to minors.
- MNT-03 Listing fields: focus areas, mode, languages, session length, age groups. Focus areas searchable; language is a filter.
- MNT-04 Privacy: session notes visible only to provider; Admin cannot read them. Athlete identity visible to provider only after booking accepted. Notes excluded from Admin views/exports.
- MNT-05 Online sessions: provider adds meeting link; visible only to athlete and guardian of that booking; none before Scheduled; not on public pages.
- MNT-06 Guardian consent mandatory for every under-18 booking; guardian can join/view. Consent recorded with time and guardian identity.
- MNT-07 Neutral notifications: only provider name, date, time; no session topic.
- MNT-08 Welfare escalation: provider can raise a confidential concern to Admin; confidential case for designated Admin roles only.
- MNT-09 Reviews: 1-5 rating, optional comment, no outcome-based questions; comments shown only after moderation.

## 6. Coaching programmes (PRG, header said CPRG)
Built from Training and Mental services of one provider. Sub-categories: Personal programme, Group or team programme, Season package.
- PRG-01 Definition: title, goal, number of sessions, duration in weeks, delivery mode, linked expertise, price, seats. At least two sessions and a price type. Goes through COM-04.
- PRG-02 Enrolment Pending until provider/Admin accepts; then sessions scheduled against slots; each scheduled session counts.
- PRG-03 Progress tracker: milestones set by provider, marked achieved with date and note. Athlete sees it; guardian sees it for minors.
- PRG-04 Team enrolment: organiser (academy/school) enrols a roster. Seats checked against roster size; each athlete has a record and guardian consent where needed.
- PRG-05 Validity and pause: expiry date; one pause up to 30 days; unused sessions lapse at expiry; pause shifts expiry.
- PRG-06 Refund: unused sessions refunded pro rata when athlete cancels before the first session or provider cancels. (Source text has a stray "- no refund"; flagged.) Amount shown before cancellation; provider cancellation refunds unused sessions in full.
- PRG-07 Completion: all sessions done or expiry passes; then one programme-level review request per enrolment. Per-session reviews optional.

## 7. Support and wellness (SUP), Phase 2
Sub-categories: Sports medicine and physiotherapy, Nutrition and dietetics, Performance analysis.
- SUP-01 Credential: professional registration number and validity; Admin-verified; expiry hides expertise.
- SUP-02 Fields: specialisation, consultation type (Initial, Follow-up), duration, mode, languages. Initial and Follow-up are separate slot types with own durations and prices.
- SUP-03 Follow-up: provider can offer a follow-up slot from a completed session; athlete notified and can accept as a booking.
- SUP-04 Consultation records (PDF summary/plan/report) visible to athlete, guardian (minors), provider only. Athlete consent recorded before first upload.
- SUP-05 Performance analysis: athlete uploads MP4/PDF up to 200 MB each; provider returns a report. Unsupported/oversized rejected. Access only athlete and provider.
- SUP-06 Not-for-emergencies disclaimer acknowledged at booking.
- SUP-07 Reviews on service quality only (punctuality, communication, clarity); no medical outcomes. Admin moderates.

## 8. Selling and training (SEL), Phase 2
Sub-categories: Equipment sale, Equipment rental, Venue and facility services. (Vendor not required for current cut.)
- SEL-01 Credential: business registration and GST (or equivalent); venue operators also ownership/permission document.
- SEL-02 Catalogue item: name, category, sport, brand, condition, sale/rent, price, rental deposit, stock, images, warranty. Admin approves items.
- SEL-03 Stock control: reduced on order accept; out-of-stock hidden; low-stock alert threshold; never below zero; last unit not double-orderable.
- SEL-04 Inventory ledger: added, sold, rented, returned, damaged, adjusted; with date, user, quantity; filter/export; append-only corrections.
- SEL-05 Orders: Requested, Accepted, Ready, Delivered/Collected, Returned (rentals), Cancelled, Rejected; time-stamped; rejection needs reason and restores stock.
- SEL-06 Rentals: dates, deposit, return condition, late fee per day; overlapping rentals blocked; deposit released after return check.
- SEL-07 Usage training: item can have an attached training session booked through the normal slot flow (linked booking).
- SEL-08 Venue services: venue lists facility, capacity, hours, slots; a coach can book a venue slot for training; no double booking; shows on both calendars.
- SEL-09 Reviews on products and suppliers, Admin-moderated, only for completed orders.

## 9. Test scenarios (booking flow)
1. Two athletes book the last seat at once: one succeeds, one sees full.
2. Pending passes 48 h: Expired, slot released.
3. Paid booking unpaid in 15 min: expires, slot released.
4. Cancel 25 h before: full refund. Cancel 23 h before: Late Cancelled, no refund.
5. Provider turns expertise off with Scheduled bookings: new blocked, existing stay.
6. Provider credential expires: expertise hidden, existing bookings stay.
7. Under-18 books without guardian consent: not confirmed.
8. Review link opened for non-Completed session: submission blocked.
9. Sold stock reaches zero: item hidden, next order blocked.
10. Rejected expertise corrected and resubmitted: returns to Pending, then Active on acceptance.

## 10. Closing notes (verbatim from the paste, unstructured)
- Coaches - training purpose
- Vendor - not required
- Requirement for Goa: coach delivering service needs venue access; day-wise training
