# Research pass 1: how providers list themselves (Practo, Urban Company, Playo)

Date: 2026-10-26. Confidence: Practo high (official help pages); Playo and Urban Company low (thin or third-party).

## Practo (official help pages)
| Stage | Behaviour |
|---|---|
| Entry | Name, email, mobile, establishment name, then OTP. Choose "Medical Practitioner Claim" or "Clinic Profile Claim". |
| Claim, not create | Practo searches existing profiles matching the details; provider selects theirs; duplicates are merged. |
| Mandatory doctor fields | Name and salutation, city, years of experience, contact number, at least one degree (institute, year), registration details, specialisation, fees, practice timings. |
| Optional doctor fields | Gender, photo, about, email, ID proof, consultation duration, professional experience, services, awards, memberships. |
| Credential proof | Registration certificate scan/photo, checked against state medical councils before go-live. Exempt: dietitians, clinical psychologists, occupational therapists. |
| Taxonomy control | Specialisation matched to submitted degree via internal taxonomy ("BlueBook"). New services and associations expert-reviewed. Unapproved specialisation can be suggested for review. |
| Go-live gate | Cannot go live without at least one clinic. Clinic profiles ~48 h to verify. No official timeline for doctors (community answer says ~1 week). |
| Location rules | Fee can differ per practice. Timings cannot overlap across clinics on the same day. Visiting doctors can show "On-call". |
| Public display | Only consultation fee shown (follow-up/procedure fees hidden). Lead time in days shown. Direct phone numbers never shown; calls via virtual numbers. |
| Quality | Strict photo rules (doctor photo passport-style, min 250x300; clinic photos min 1200x800, no text/watermarks). Facilities editable only via support. Well-maintained profile ranks higher. |
| Clinic claim extras | Gov ID, degree proof, registration proof, ownership proof (registration proof, municipality doc, sales tax receipt, or signboard photo). Clinic needs doctors added to go live. |

Sources:
- https://help.practo.com/practo-profile/guidelines-for-creating-profiles/
- https://help.practo.com/practo-ray/getting-started/steps-to-get-listed-on-practo/
- https://www.practo.com/providers (limited detail: Practo Prime subscription for clinics, Practo Pro app, data isolation)

## Playo (thin)
- Partner page invites venues, coaching academies, fitness trainers, event organisers; steps and pricing not published there (https://playo.co/partner-with-us).
- Trainer profiles show accreditation/certifications, class details, fee breakup in the "Train" section. Verification process not stated (https://playo.freshdesk.com/support/solutions/articles/1070000107725-are-the-trainers-certified-accredited-).
- Separate coach and academy registration help articles exist; steps not read.

## Urban Company (mostly third-party)
- Partners trained and certified after joining; tiers (Salon: Classic, Prime, Luxe; AC: SME) earned through ratings; higher tier = more visibility, bookings, earnings; top partners can become trainers. Job allocation not explained. Source: https://www.urbancompany.com/blog/setting-up-service-partners-for-success-upskilling-at-urban-company

## Hudle / Cult.fit
- Hudle partner app is for venues (slots, memberships, staff, UPI), not individual coaches; a coaching vertical (CoPlay) reportedly exists. Cult.fit: only the customer side of 1:1 training seen (centre + slot + pay; Mumbai, Bangalore, Delhi NCR).

## Not found
Practo slot mechanics, commission/refund model; Playo coach onboarding steps; Urban Company job allocation; Fresha/Lessonface approval and cancellation config.

## Implications for our requirements (COM-xx / TRN-xx)
1. Claim-or-create with duplicate merge is absent from COM-02/COM-04; needed if coaches already exist in GMS/AMS.
2. Define a credential-to-sub-category mapping in the category tree (COM-01) instead of per-case Admin judgment; this backs TRN-01.
3. Go-live needs a location anchor (Practo: clinic). For us: a venue or declared mode; ties to the Goa venue-access ask.
4. Per-location fees and no-overlap timings: COM-05 does not stop the same coach publishing overlapping slots at two venues.
5. Masked contact (Practo virtual numbers) supports MNT-04/MNT-05 and is worth applying to TRN.
6. Practo exempts some roles from registration. TRN-01 is a hard block; decide if an "unverified" lower tier is allowed for coaches without a federation certificate.
7. Ratings drive visibility and tiers (Urban Company, Practo ranking). Our spec has ratings but no ranking or tier logic.
