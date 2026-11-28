# Service Provider module: user access and onboarding (ATOM mapping)

Date: 2026-11-13. Status: draft, 3 open points. Source of truth for ATOM rules: `ATOM/context/atom-context.md`.

## 1. The 3 primary users

| User | Who | ATOM home |
|---|---|---|
| Admin | Manages services | Industry workspace. Service Manager (drafts) and Approver (reviews) are Project Roles with RBAC permissions. Approver is scoped by service category. Industry can never join its own Project as a participant (§7.7.4). |
| Service Provider | Provides services | Individual workspace, User Type = Service Provider, in the Default Project. Individual only (no Institution/academy in v1). Always manually approved. Own-records-only access. |
| End user | Books services (not limited to athletes) | Individual workspace. No Project membership, no User Type, no approval in v1. |

Product Team is not a runtime user. Its output (field types, engines, block types) ships as code. Master Admin assigns the Service module to an Industry, subject to dependency validation (§8, §11).

The Service module sits on the Default Project (one per Industry, continuous operations).

## 2. Decisions taken (2026-11-13)

- No approval flow for end users. Auto-approve is Plan B / enhancement because it depends on ATOM.
- "Who can book" is managed in policy management, not by User Type. Booking is not limited to athletes.
- Only an Individual can be a provider.
- Anyone can apply to be a provider. If not already a Project member they join the Project first.
- Provider onboarding is two steps: (1) join the Project, (2) category application.

## 3. End-user booking (needs ATOM change request)

Because a non-member has no User Type, policy cannot key on User Type. Policy evaluates Individual profile attributes (ABAC): age, gender, location, documents/verification. Booking creates a record under the owning Industry and Project without creating a membership. This is a new participation path outside ATOM §7.7 and must be logged as an ATOM change request (the smaller alternative to adding auto-approve).

## 4. Provider onboarding: two steps, one submission

1. Individual taps "Become a Service Provider" and picks a category.
2. One wizard collects the ATOM Joining Form (User Type pre-set to Service Provider) and the category template form.
3. Submit creates an ATOM Join Request plus a linked Category Application in state "Awaiting membership". The application cannot be reviewed on its own until the join is accepted, because only then is the User Type known.
4. Approver sees one combined review card (join + application). "Approve both" records two separate decisions with two statuses. If different people hold the two permissions, review is sequential.
5. Reject join: application is voided. Reject application only: Individual stays a member with no services.
6. Already a Service Provider member: only the category application runs. Additional categories later are step 2 only.

Permissions for one-click: `Join Requests: Decide` and `Provider Application: Approve` (scoped by category).

## 5. Rules carried from existing Service docs

- Provider application approval and service listing approval are separate decisions with separate statuses.
- Approver must not approve their own change (maker-checker). Resolves the contradiction between the Service Engine doc (editor cannot approve own change) and the Provider-workflow doc (Admin approves everything).
- Approver scope is a module-level category scope, granted not inherited. Do not reuse Functional Area (that belongs to Institutions).
- Expired provider document narrows actions and pauses that provider's listings (narrow-only ABAC, same pattern as `P-COMMAND-OBLIGATION`).
- Naming: the Service docs' "Industry -> Category -> Sub-category" collides with ATOM Industry (the tenant). Rename to a service category tree or "Domain". "Client/Organisation Admin" must read "Industry" (ATOM §13).

## 6. Open points

1. Confirm end-user booking is membership-free in v1 and logged as an ATOM change request.
2. Existing members: ATOM allows one User Type per person per Project, so someone already in the Default Project as Coach or Athlete cannot also join as Service Provider. Recommend: block with a clear message in v1. Alternative: Service Provider as a Role on top of an existing User Type.
3. First Individual attributes to support in the "who can book" policy. Recommend: age range, gender, document/verification flag.

## 7. Provider dashboard entry point (DRAFT, pending user confirmation)

- Lives in the Individual workspace, not inside the module and not as a new workspace. Precedent: My Rosters (ATOM §8.6) is an Individual-workspace page reading across Projects. Fits §7.8 (module-surfaced Services); entry in the ATOM shell, implementation in the Service module.
- A workspace is an isolation/ownership boundary; provider data is Industry-owned and Project-scoped, so a Provider workspace would imply false isolation.
- End user gets "My Bookings" in the same place, visible to everyone (booking is membership-free).
- Access management: RBAC for Admin only (few people, manually assigned). Provider = system-defined role bound to approved status (granted on approval, revoked on suspension/expired docs) + ABAC own-records (`provider_id = self`), never hand-assigned. End user = no role; policy attributes + ownership.
- Provider in several Industries: one aggregated dashboard with an Industry filter (My Rosters pattern). Open.
- ATOM change request: pulls part of §7.8 forward; log with the membership-free booking request.

## 8. Applicant hub: tracking and profile while pending (DRAFT)

The Provider Dashboard entry appears on submission, not approval. Tabs: Application status | Profile | Services, Bookings, Schedule (locked until approval). Status also mirrored on Requests & Invitations (ATOM's canonical status surface).

Status shown to the provider (one timeline over two decisions): Submitted (join Pending / application Awaiting membership), Under review, Correction required (application Returned), Approved (join Accepted / application Approved), Rejected (join Rejected / application Voided), Joined but application rejected.

Profile while pending:
- Locked at submit: identity, qualifications, certificates, experience, eligibility answers. Unlock only for fields flagged in Correction required.
- Always editable: bio, photo, languages, specialisation extras, intro. Nothing is public before approval. Approver sees an "edited since submission" marker.
- Approval snapshots the approved version; public site shows only that.
- Draft lives on the application record (owned by the Individual) and becomes the Provider Profile only at approval, since the person is not a Project member before then.

Rules: provider can withdraw a pending application; Rejected is terminal and re-applying creates a new prefilled application (mirrors no-resend, ATOM §7.7.6); no expiry on pending applications (ATOM defers Apply expiry); P1 Approver SLA reminder; notifications on every status change with correction deep links.

Open: (a) services draftable before approval? Recommend no (Provider-workflow doc: "once eligible"). (b) reuse one draft profile across Industries, each snapshotting its own approved version? Recommend yes. (c) is locking verified fields during review acceptable?

## 9. End-to-end flow, slot allocation and venue conflicts (DRAFT, 2026-11-13)

Flow: Admin creates services -> providers discover them via "Become a service provider" -> provider applies, joins Project if needed (2-step) -> tracks in Service Provider tab, may withdraw or build non-controlled profile fields; profile goes live on approval (interpretation to confirm) -> approved provider gets timings and venue -> Service Listing goes live -> end users book.

Public page rule (corrected 2026-11-13): Two objects. Service = Admin-created category/template, seen by providers only (picker in the apply flow). Service Listing = approved provider + Service + Admin-approved/granted timings and venue, the only thing end users see and book. No live Service Listing: page shows only "Become a service provider" (no Book, no empty catalogue). With live listings: listings with Book, plus "Become a service provider" secondary (becomes "Go to Provider hub" for existing providers). A Service Listing is live only when: provider approved and active; category application approved; Admin approved/granted timings and venue (both flows); atomic venue conflict check passed at commit; Flow B payment cleared. Hidden again when provider paused/suspended, document expired, allocations revoked or no future slots. Fully booked stays visible as "Full". Open: in Flow A, "Admin approved provider's own timings" is assumed to count as Admin-provided; if only Admin-granted timings may go live, Flow A is removed.

Two flows = one Slot Allocation engine with attributes (proposer, venue source, payment), mirroring the BMS Booking Mode decision:
- Flow A: provider proposes timings, Admin approves. Venue: provider's own place / online / Industry venue. No payment by default.
- Flow B: Admin grants timings at Industry venue, provider pays for the slot. Service visible to end users only after grant AND payment.
- Rule: any allocation using an Industry venue goes through the conflict check regardless of flow. Own-place/online allocations check only the provider's own calendar.

Two inventory layers: (1) venue layer: time at a venue reserved for a provider (conflicts with Booking and Ticketing happen here); (2) capacity layer: end users book capacity inside the allocation (atomic decrement, no cross-module conflict).

Conflict architecture (recommendation): BMS is the single venue-occupancy authority (consistent with VMS owning only geography). Admin grant creates a BMS reservation (Book for Others). Ticketing must write venue blocks to BMS too (NEW cross-module change request; previously BMS and Ticketing were unrelated). Conflicts are hierarchical (Zone vs whole-facility, bundle parent/child rule); shared-capacity venues need unit-based checks.

Admin conflict panel before grant: lists every overlap with source module, time, consequence. Hard block: confirmed bookings, ticketed events, other provider allocations on exclusive venues. Warning: tentative holds, pending requests, shared-capacity overlaps. No override on confirmed paid bookings. Panel is advisory; the guarantee is an atomic re-check at commit (two Admins can grant the same slot concurrently).

Risks: BMS has no hold entity (Flow B needs a hold during provider payment, released on lapse); revoking an allocation with end-user bookings needs cascade into cancellation/refund; Payments and BMS become module dependencies; provider-side commission/payout/GST (00_progress gap 7) still undefined.

Open: (1) merge into one engine? (recommend yes); (2) can Flow A reference Industry venues?; (3) Flow B payment type (slot/rental fee) and gating; (4) accept Ticketing writing venue blocks to BMS.

## 10. Decisions round 2 (2026-11-13). Supersedes earlier open points where stated.

Settled:
- Providers cannot draft services before approval (Services/Bookings/Schedule locked until approval).
- No profile reuse across Industries; each Industry application starts blank (extra categories inside the same Industry reuse that Industry's profile).
- Verified fields are locked during review (identity, qualifications, certificates, experience, eligibility answers).
- Flow A and B merge into one Slot Allocation engine.
- Flow A may reference Industry venues (conflict check applies).
- Payment applies in BOTH flows whenever the allocation uses an Industry venue (provider pays for slots assigned or requested); listing stays hidden until payment clears; both flows need a hold during payment. Own-place/online allocations pay nothing. Supersedes the "Flow B only" payment rule in section 9.
- Admin-approved provider-proposed timings count as "provided by Admin" for going live (Flow A stays).
- Commission, payout, GST are configured in policy management like BMS (policy scope for Service still to define: Industry / category / service). Closes the location of gap 7.
- End-user booking includes subscription in v1.
- Ticketing does NOT write venue blocks to BMS in v1. Accepted v1 gap: the conflict check covers BMS bookings + Service allocations only; a venue held by a ticketed event will not show. Design the conflict check as a pluggable source list so Ticketing can plug in later. Supersedes the Ticketing change request in section 9 (deferred).

Subscription implications (BMS decisions applied): Booking Mode field on the listing (single session | subscription); flat price per cycle; subscriber snapshot; Admin cannot shrink or revoke an allocation under active subscribers without an impact rollup (hard block); allocation must run at least as long as the subscription cycle; recurring payment mandates depend on Payments (unverified); pro-rata refund applies and the PRG-06 "no refund" contradiction must be resolved.

Proposed, awaiting confirmation:
- Existing coach/athlete as provider: Service Provider is a Role (system role bound to approved status), not a second User Type. Existing members keep their User Type and approval adds the Role; non-members join with User Type = Service Provider. Capability keys on the Role. (ATOM defers mixed User Types to v2.)
- Who can book (v1): template Eligibility block (age derived from DOB, gender, skill level) evaluated at booking plus registered-with-complete-profile. Precedent: Flow Builder Eligibility (ATOM 7.9.4). Audience restrictions later via BMS pre-booking audience.

Still open: (1) is end-user booking membership-free (not yet confirmed; subscription makes it more important); (2) confirm Role-on-top; (3) confirm who-can-book approach; (4) subscription specifics: cycle options, pause, allocation coverage; (5) accept the Ticketing gap.

## 11. Next

sportstech-reviewer pass; then PRD section / Base44-Lovable prompt (output format still not chosen, see 00_progress.md Q4).
