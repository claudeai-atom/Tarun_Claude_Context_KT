# BMS — Enterprise Booking (bulk / whole venue), Requirements v0.2

Date: 2026-11-17. Supersedes v0.1 (2026-11-14), which proposed caps, in-system invoicing, deposits and provisional holds. Those are parked in section 8.
Inputs: `BMS/GOA bulk booking current system.md`, `BMS/module_bms_whole_facility_booking.md`.

## 1. Scope decision
"Enterprise booking" is an **enquiry channel**, not a booking engine.
- The end user reads the venue's **charges and info sheet** (reference only), then submits an **enquiry**.
- The **admin receives the enquiry and manages the booking on their end**.
- BMS does not price, hold, invoice or collect for these requests in v1.

Why this is safe for the current flow: the cart, Create Slot, slot pricing, policies and refunds are untouched. No caps, no redirect, no inventory behaviour. The only new things are one venue setting, one info sheet, one form and an admin inbox.

## 2. What the GOA document is used for
It is the content of the **info sheet**: tariffs by category, setup/dismantle rules, deposit and payment conditions, floodlight and add-on charges, the 7-day payment rule, and the note that events beyond 7 days are priced separately. It is shown as-is to the user as guidance. The system does not read prices from it.
Caveat: tariffs in the source are dated 2021 and some Annexure C entries are unclear. The admin must verify the sheet before publishing. The venue owner, not the platform, is responsible for its accuracy, and it should show a "last updated" date.

## 3. Enabling a venue (admin setup)
Location: Venue/Cluster settings, "Enterprise Booking" card. Cluster default, venue override.
1. Toggle **Accept enterprise enquiries** on.
2. **Info sheet**: upload a PDF or write rich text (title, body, last-updated date). Required before activation.
3. **Enquiry form**: "Configure Form" (shared Form Builder). A default template is preloaded; the admin may edit and must publish it. Required before activation.
4. **Who handles enquiries**: choose the roles or users who get notified and can manage enquiries (existing RBAC roles, not a new role).
5. **Audience** (optional): which user types can send an enquiry. Default = the venue's pre-booking audience.
6. Activate. Activation is blocked until the info sheet, a published form and at least one handler exist.

Off by default. Disabling is blocked while enquiries are open, or the admin must close them first.

## 4. End-user flow
1. On a venue page with the feature enabled, a persistent section reads "Booking the whole venue or an event? View charges & info, then send an enquiry".
2. **View charges & info** opens the info sheet. It is read-only and has a clear "indicative, final charges are confirmed by the venue" line.
3. **Send enquiry** opens the form. Defaults: organisation, contact, applicant type, event name and type, preferred dates and flexibility, facilities or zones needed (or whole venue), setup and dismantle days, attendance, add-ons needed, notes, documents.
4. The user must be **logged in** so the admin can later book on their behalf. Registration is required, which matches Book for Others.
5. Confirmation screen shows an enquiry ID and what happens next. The user can see their enquiries and statuses under their bookings or enquiries area, and can withdraw one.
6. Nothing is held. The copy must say availability is not guaranteed until the venue confirms.

## 5. Enquiry statuses (kept minimal)
`Submitted → In progress → Closed`
Closed has an outcome: `Booked`, `Declined`, `Withdrawn by user`, `No response / expired`.
- Admin can add internal notes and a message to the user, and change the status.
- The user is notified on each status change and on any admin message.

## 6. Admin flow
1. Notification to handlers on a new enquiry (in-app plus email).
2. **Enquiry inbox**: list with filters (venue, status, date received, event dates), search by organisation or enquiry ID.
3. **Detail view**: the full submission, applicant contact, documents, the info-sheet version the user saw, notes, status history.
4. Admin contacts the applicant and agrees dates, price and terms **outside BMS**.
5. To record the booking, the admin uses the existing **Book for Others** flow (venue, zones, dates from existing slots, for the registered applicant). Starting it from the enquiry prefills the applicant and venue, and links the enquiry.
6. The admin closes the enquiry as Booked and may link one or more booking IDs, or closes it with another outcome and a reason.

## 7. Dependencies and open questions
- **Q1 Payment (most important).** The platform decision is online payment only. For an admin-booked enterprise booking, how is payment collected and recorded? Needs verification of what Book for Others does today (price override, payment mode). If the money is handled outside the platform, the booking record may show an unpaid or manual state that contradicts the online-only rule.
- **Q2 Slots for the dates.** Book for Others uses existing slots. Whole-venue, multi-day or setup/dismantle days need slots to exist. If they don't, the admin creates them first, or we need an exception.
- **Q3 Form Builder.** Confirm Phase 1 supports document upload and a per-module published default template.
- **Q4 RBAC.** Add a "manage enquiries" permission. Check how it fits the BMS RBAC resource model.
- **Q5 Info sheet format.** PDF only, or in-page rich text? Recommend both: the PDF as an attachment and a short summary in the page.
- **Q6 Enquiry expiry.** Auto-close after N days of inactivity? Suggest yes, with a configurable value.
- **Q7 Notifications.** Needs templates for new enquiry, status change and admin message.

## 8. Parked for a later phase (from v0.1)
Booking caps and redirect to enquiry (days / slots / zones, rolling per-user cap), provisional inventory hold with payment deadline and auto-lapse, in-system invoice with free-entry lines and GST, security deposit as a refundable liability with release checklist, availability grid at approval, bundle cancellation rules, category-based pricing, TDS recording. These return only if enterprise requests grow or the client asks for in-platform handling.
