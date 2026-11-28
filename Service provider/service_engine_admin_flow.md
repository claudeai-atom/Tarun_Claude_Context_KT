# Service Engine & Template Management
## Product Owner Working Document

**Document type:** Product concept, admin workflow and functional specification  
**Module:** Service Provider Module  
**Primary users:** Client/Organisation Admin, Service Manager, Approver, Provider  
**Example used throughout:** Personal Coaching / Personal Football Coaching

---

## 1. Product Objective

Build a configurable Service Engine that allows a client organisation to define reusable service rules, create actual bookable services from those rules, manage schedules and capacity, configure pricing, and control changes through permissions and versioning.

The client should not need developer support every time they want to add a new service. The platform team defines the reusable building blocks and validation logic; the client admin configures those building blocks for their business.

### Core principle

**Product team defines the field types and system capabilities. Client admin configures the values and rules. Optional custom-field tools let authorised admins add organisation-specific questions.**

---

## 2. The Six Core Capabilities

1. **Template Builder** — define the reusable structure and rules for a service type.
2. **Configuration Library** — store and find reusable templates and configuration profiles.
3. **Service Creator** — turn a template into an actual service offering.
4. **Scheduling Engine** — manage availability, slots, duration, capacity and conflicts.
5. **Pricing Engine** — manage pricing models and calculate the amount payable.
6. **Versioning & Permissions** — control who can do what and track changes safely.

These do not have to be six separate top-level menu items. Some are user-facing screens, some are operational engines, and permissions/versioning apply across the whole workflow.

---

## 3. Recommended Admin Navigation

- **Service Dashboard** — overview of templates, active services, drafts and pending approvals.
- **Template Builder** — create and edit reusable templates.
- **Configuration Library** — browse templates and reusable profiles.
- **My Services** — manage actual service offerings and statuses.
- **Scheduling** — manage provider availability, slots and bookings.
- **Pricing & Policies** — manage pricing and booking policies.
- **Version History & Audit** — inspect changes and history.

Permissions should be enforced in the background on every screen and action.

---

## 4. End-to-End Workflow

1. The admin opens Template Builder.
2. The admin creates a template and configures its sections.
3. The system validates and saves the template as a draft.
4. The admin publishes the template, or submits it for approval if approval is required.
5. The published template appears in Configuration Library.
6. The admin selects the template and chooses **Create Service**.
7. Service Creator loads the template defaults.
8. The admin configures service-specific details, provider and venue.
9. Scheduling configuration defines availability, slot duration, buffers, capacity and exceptions.
10. Pricing configuration defines price, billing unit, taxes/discounts and relevant policies.
11. The system validates the complete service.
12. An authorised user publishes the service.
13. The customer-facing platform can display the service and its available booking options.
14. At booking time, the system validates eligibility, availability, capacity and price again before confirming the booking.

**Important distinction:** publishing a template makes a reusable blueprint available; publishing a service makes an actual offering eligible to be shown/booked. They are separate actions.

---

## 5. Capability 1 — Template Builder

### 5.1 Purpose

The Template Builder is a configuration interface where an authorised admin selects and configures the platform's predefined fields and rules to create a reusable service template.

The admin is generally not inventing the system's core fields. The product team defines field types, data structures, supported options and validation behaviour. An optional custom-field builder can allow authorised admins to add additional questions.

### 5.2 Template sections

#### A. Basic Details
- Template name
- Service category
- Description
- Organisation/owner
- Status

#### B. Eligibility & Profile
- Minimum/maximum age or age range
- Skill/experience level
- Qualifications or prerequisites
- Required customer profile fields
- Eligibility rule behaviour

#### C. Documents & Prerequisites
- Required/optional document
- Document type
- Expiry requirements, where relevant
- Verification requirement
- Prerequisite service or assessment
- When a document must be provided: profile completion, booking or before service delivery

#### D. Service Format
- Individual (1:1)
- Group session
- Batch programme

Delivery mode should be a separate dimension where relevant, such as online or on-site.

#### E. Scheduling Rules
- Allowed duration options
- Whether provider availability is required
- Buffer rules
- Capacity rules
- Booking window/cutoff constraints
- Exception/holiday handling

Actual dates and times generally belong to a service's scheduling setup, not the reusable template.

#### F. Pricing Rules
- Permitted pricing models: per session, per participant, per slot, per hour or per programme/batch
- Whether variable pricing is permitted
- Discount/tax policy support
- Pricing constraints and required billing unit

A template may define allowed pricing models; the actual service generally defines its price.

#### G. Booking Policies
- Cancellation policy reference
- Rescheduling policy reference
- Refund policy reference
- Approval requirements

### 5.3 Actions and system triggers

| Admin action | System behaviour |
|---|---|
| Click **Create Template** | Create a new draft template record |
| Enter a field value | Validate field type, format and range |
| Select service format | Show relevant fields and enforce format dependencies |
| Save Draft | Save the current draft; allow incomplete sections where safe |
| Duplicate template | Create an independent copy with a new ID |
| Submit/Publish template | Run full validation and check permissions |
| Validation fails | Show errors and prevent publication |
| Publication succeeds | Make the approved/published template available in the Library |

---

## 6. Capability 2 — Configuration Library

### 6.1 Purpose

A central repository for reusable service templates and configuration profiles.

### 6.2 Examples of library items

- Personal Coaching Template
- Group Fitness Template
- Football Training Batch Template
- Medical Document Profile
- Eligibility Profile
- Standard Cancellation Policy
- Standard Pricing Profile

### 6.3 Admin actions

- Search and filter
- View details
- Duplicate
- Edit, if authorised
- Archive, if allowed
- Inspect version history
- Create a service from a template

### 6.4 System behaviour

- Opening an item retrieves its current accessible version.
- Duplicating creates a new item with its own identity.
- Archiving prevents new use according to policy; it should not silently remove already-created services.
- A template being published does not automatically create a customer-facing service.
- A profile change should not silently alter all existing services. The system should define whether changes affect new uses only or require an explicit migration.

---

## 7. Capability 3 — Service Creator

### 7.1 Purpose

The Service Creator uses a reusable template to create an actual service offering.

### 7.2 Workflow

1. Select **Create Service** from a template.
2. Load the selected template's defaults and requirements.
3. Enter service name and description.
4. Assign provider(s), organisation and venue/location.
5. Confirm eligibility and document requirements.
6. Configure format-specific options.
7. Continue to Scheduling.
8. Configure pricing.
9. Review the configuration and publish or submit for approval.

### 7.3 Example

Template: **Personal Coaching**

- Service A: Personal Football Coaching — Coach Rahul — Academy Ground A — ₹1,500 per session.
- Service B: Personal Football Coaching — Coach Priya — Academy Ground B — ₹1,200 per session.

Both can originate from the same template, while having their own provider, venue, availability and price.

### 7.4 Data separation rule

Template configuration and service-specific configuration should be separate objects. A template edit should not silently rewrite active services or confirmed bookings.

A service should record the template/version it was created from, plus any permitted service-level overrides.

---

## 8. Capability 4 — Scheduling Engine

### 8.1 Purpose

Determine when a service can be booked, how slots are calculated, how much capacity is available and whether bookings conflict.

### 8.2 Configuration options

- Available weekdays
- Operating time windows
- Session duration
- Buffer before/after sessions
- Slots per day or a daily booking cap
- Capacity per slot
- Minimum/maximum participants
- Booking advance window and cutoff
- Provider, venue and resource assignment
- Holidays and blocked dates
- Time zone

### 8.3 Example

Coach availability: 7:00 AM–11:00 AM  
Session duration: 60 minutes  
Buffer after each appointment: 15 minutes

Possible appointments:
- 7:00–8:00 AM
- 8:15–9:15 AM
- 9:30–10:30 AM

The remaining 30 minutes cannot fit another 60-minute appointment.

### 8.4 Triggers

- **Save Schedule:** persist availability rules and validate them.
- **Generate/refresh slots:** calculate or create slots for relevant dates.
- **Customer views availability:** return currently bookable slots.
- **Customer selects a slot:** recheck availability and optionally place a time-limited hold.
- **Booking confirmation:** atomically verify and reserve capacity to prevent double booking.
- **Provider blocks time:** remove affected future slots from new bookings, with a defined policy for existing bookings.

The implementation may generate specific dated slots in advance or calculate availability dynamically. Either way, booking confirmation must be protected against concurrent requests and double booking.

---

## 9. Capability 5 — Pricing Engine

### 9.1 Purpose

Store pricing rules and calculate a reliable price quote and payable amount.

### 9.2 Supported pricing models

| Model | Example |
|---|---|
| Per session/appointment | ₹1,500 for one 60-minute session |
| Per participant | ₹400 per person in a group |
| Per slot (fixed total) | ₹4,000 for the whole group slot |
| Per hour | ₹2,000 per hour for a facility |
| Per programme/batch | ₹6,000 per athlete for a 12-session programme |

### 9.3 Pricing configuration

- Base amount
- Currency
- Billing unit
- Duration or variant-based rates
- Day/time/provider-specific rates, if enabled
- Discounts and packages
- Applicable taxes and fees
- Deposit/installment support, if required
- Cancellation/refund calculation rules

### 9.4 Example calculation

Group capacity: 10 participants  
Price: ₹400 per participant  
Participants selected: 8

Base total = 8 × ₹400 = ₹3,200, before any applicable taxes or discounts.

The system must never assume that price per slot equals price per person. The billing unit must be explicit.

### 9.5 Triggers

- **Save Pricing:** validate amount, currency and billing unit.
- **Customer selects service/slot:** generate a price quote using applicable rules.
- **Checkout:** revalidate quote and calculate payable amount.
- **Payment confirmation:** store the agreed price and pricing breakdown with the booking.
- **Price change:** apply the new price according to policy, without silently changing the agreed price of confirmed bookings.

---

## 10. Customer Booking Runtime Flow

1. Customer opens a published service.
2. System displays service details, eligibility, requirements and price information.
3. Customer completes required profile fields and supplies documents at the required stage.
4. Eligibility rules are evaluated.
5. Customer chooses an available date and slot.
6. System rechecks provider/venue availability and capacity.
7. A temporary slot hold may be created to prevent competing checkouts.
8. Pricing Engine generates or refreshes the quote.
9. Customer confirms and completes the applicable payment/approval process.
10. System confirms the booking only after required conditions are met.
11. Slot capacity is updated and the booking confirmation is issued.
12. If payment or confirmation fails, the booking remains unconfirmed and any temporary hold is released according to its timeout policy.

Free services and offline-payment workflows can use different confirmation rules.

---

## 11. Capability 6 — Versioning & Permissions

These controls apply across template creation, editing, approval, publication, service setup and booking administration.

### 11.1 Permissions

Recommended roles and permissions:

| Action | Client Admin | Service Manager | Approver |
|---|---|---|---|
| View template | Yes | Yes | Yes |
| Edit draft | If authorised | If authorised | No by default |
| Submit for approval | If authorised | If authorised | No |
| Approve changes | Only if policy permits | No by default | Yes |
| Publish version | If authorised | If authorised | If authorised |
| View audit history | Yes, within scope | Scoped | Yes, within scope |

Actual permissions must be scoped to the organisation/project and enforced by the backend, not just hidden in the UI.

For stronger governance, the person who edited a template should not approve their own changes.

### 11.2 Versioning example

- **v1.2 — Published:** minimum eligible age is 16.
- **Draft based on v1.2:** admin changes minimum age to 18.
- **v1.3 — Published:** new version is activated after required validation and approval.

The old published version remains available in history. Existing services should retain their assigned configuration until an explicit, validated migration policy changes them.

### 11.3 Audit history

Record:
- Who made the change
- When the change occurred
- Previous and new values
- Version ID
- Submission and approval events
- Publication status
- Reason/comment, where required

### 11.4 Concurrent editing

If two admins edit the same version:
- Store the base version or revision on which each draft was started.
- Detect stale saves or conflicting changes.
- Ask the admin to refresh or reconcile changes rather than silently overwrite another user's work.

---

## 12. Admin Flow: View & Edit Personal Coaching Template

### Step 1 — Open Configuration Library

Admin navigates to **Service Engine → Configuration Library** and searches for `Personal Coaching`.

Example listing:

- Template ID: `TPL-101`
- Status: Published
- Current version: 1.2
- Format: 1:1
- Owner: Organisation

**Trigger:** Check view permission, load the current published version and display details. Viewing is read-only and makes no changes.

### Step 2 — View Template Details

The admin sees:
- Basic details
- Eligibility rules
- Required profile fields
- Documents and prerequisites
- Service format
- Scheduling rules
- Pricing rules
- Version history
- Access and approval information

**Trigger:** The system retrieves the selected version and displays the configuration sections the admin is authorised to view.

### Step 3 — Click Edit

The system:
1. Checks edit permission.
2. Creates or opens an editable draft based on the current published version.
3. Records the base version/revision.
4. Leaves the published version unchanged.
5. Enables permitted fields for editing.

Example: change minimum age from 16 to 18.

### Step 4 — Save Draft

On **Save Draft**:
- Validate field types and basic consistency.
- Save the draft configuration.
- Record the editor and timestamp.
- Preserve the existing published version.

Draft saving can allow incomplete sections, but invalid data types or structurally unsafe values should be rejected.

### Step 5 — Validate Changes

Validation should occur at multiple stages:

| Trigger | Checks |
|---|---|
| Field value changes | Type, format and range |
| Service format changes | Format-specific dependencies |
| Save Draft | Basic consistency and safe data structure |
| Eligibility change | Rule validity and dependencies |
| Publish click | Full template validation and permissions |
| Approval | Approver permission, valid status and current base version |
| Activation | Version conflict and any affected dependencies |

If validation fails, display actionable errors next to the relevant fields and prevent publication.

### Step 6 — Submit for Approval or Publish

- If approval is required, the draft becomes **Pending Approval**.
- An authorised approver reviews the change and approves or rejects it.
- If approval is not required, an authorised admin can publish after successful validation.
- Before activation, verify that the draft is still based on the expected version.

### Step 7 — Activate New Version

After successful publication:
- Create a new immutable published version, such as v1.3.
- Record the publisher, timestamp and change summary.
- Make the new version available for future service creation.
- Do not silently alter existing services or confirmed bookings.
- If existing services need the new rules, use a separate migration/rollout workflow with impact checks.

---

## 13. Template and Service Statuses

### Template statuses
- Draft
- Pending Approval
- Published
- Archived

A rejected draft may return to Draft with reviewer comments.

### Service statuses
- Draft
- Pending Approval
- Published/Active
- Paused
- Archived

A template's status and a service's status must be managed independently.

### Suggested template transitions

`Draft → Pending Approval → Published`

If approval is not required:

`Draft → Published`

Editing a published template creates a draft for the next version; it should not directly overwrite the active version.

---

## 14. Conceptual Data Model

These are conceptual entities; final table names and relationships depend on the technical architecture.

| Entity | Purpose |
|---|---|
| `service_templates` | Stable template identity and ownership |
| `template_versions` | Versioned, immutable configurations |
| `configuration_profiles` | Reusable eligibility, document or policy profiles |
| `services` | Actual service offerings |
| `service_configurations` | Service-specific configuration and permitted overrides |
| `availability_rules` | Recurring days, times and exceptions |
| `slots` | Specific dates/times, capacity and booking state |
| `pricing_rules` | Price, currency, billing unit and calculations |
| `bookings` | Customer, slot, agreed price and booking status |
| `permissions` | Role/action/scope rules |
| `audit_logs` | Changes, actors, timestamps and workflow events |
| `approval_records` | Submitted versions, decisions and reviewer comments |

---

## 15. MVP Priorities

### P0 — Required for initial release
1. Template details screen.
2. Create/edit template draft.
3. Configuration Library with search and view.
4. Service creation from a published template.
5. Core eligibility, document and format configuration.
6. Scheduling and pricing configuration.
7. Publish-time validation.
8. Basic role-based permissions.
9. Change audit history.
10. Protection for existing services and confirmed bookings.

### P1 — Governance and scale
1. Approval workflow.
2. Version comparison and rollback/republication strategy.
3. Conflict detection for concurrent editing.
4. Reusable configuration profiles.
5. Controlled migration of existing services to a new template version.
6. Advanced pricing and schedule rules.

---

## 16. Acceptance Criteria

- An unauthorised user cannot edit or publish a template through either the UI or backend.
- Viewing a template does not change its data.
- Editing a published template creates a separate draft; the live version remains unchanged.
- Saving a draft records the editor and timestamp.
- Publishing fails when required fields or business rules are invalid.
- Format-specific requirements are validated before publication.
- Approval is required only when the organisation's configured policy requires it.
- A stale draft cannot silently overwrite a newer published version.
- Publishing a new template version does not automatically change existing service prices or confirmed bookings.
- Customer booking revalidates availability, capacity, eligibility and price before confirmation.
- The system prevents overlapping provider bookings and overbooking under concurrent requests.
- Historical versions and audit events remain accessible to authorised users.

---

## 17. Key Product Decisions to Finalise

Before development, confirm:
1. Which service formats are included in MVP: 1:1, group and/or batch.
2. Whether templates require approval before publication.
3. Whether custom fields are available to client admins in the first release.
4. Whether actual dated slots are generated in advance or calculated dynamically.
5. Which pricing models, taxes, discounts and payment flows are supported.
6. Whether template changes can be applied to existing services through controlled migration.
7. Which roles can edit, approve, publish and view audit history.

---

## Final Recommendation

Build the system around a clear separation:

- **Template Builder** defines reusable structure and rules.
- **Configuration Library** stores reusable templates and profiles.
- **Service Creator** creates actual service offerings.
- **Scheduling Engine** manages when and how many bookings are possible.
- **Pricing Engine** calculates what customers pay.
- **Versioning & Permissions** protect changes and enforce access control.

The most important architectural rule is that **a template is a reusable blueprint, a service is an actual offering, and a booking is a confirmed customer transaction**. Keep their data and lifecycle separate, and connect them through explicit configuration references, validation and controlled version changes.
