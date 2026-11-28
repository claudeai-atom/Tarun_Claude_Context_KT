# Provider Profile & Service Listing — Field Ownership and Publishing Workflow

## 1. Objective

Define who creates, configures, fills and approves each piece of information in a provider's profile and service listing, and who controls what appears on the public website. Each of the three roles (Product Team, Admin, Provider) has its own fields, permissions and workflow, so there is no confusion about who creates, configures, fills or approves information.

**Core principle:** The Product Team builds the structure. The Admin configures and governs it. The Provider fills and submits the information. The system validates it. The Admin authorises publication. The website displays the approved version only.

**How the rules are configured:** Service rules are set through six components: the Template Builder, the Configuration Library, the Service Creator, the Scheduling Engine, the Pricing Engine, and Versioning & Permissions (section 4). The Admin builds one service template for each service category from the Configuration Library, and every change to a published template creates a draft version first.

## 2. The Three Roles

### A. Product Team

**Purpose:** Build the system structure, supported fields and validation rules.

#### Fields and configurations owned by the Product Team

| Module | Fields / configurations |
|---|---|
| Provider Profile Schema | Provider name, profile photo, email, mobile, qualifications, experience, skills, specialisation, certificates, bio |
| Service Listing Schema | Service name, description, category, format, mode (online or offline), duration, location, price, billing unit, availability, capacity |
| Eligibility Engine | Age criteria, qualification criteria, experience requirements, eligibility rule types (number, single select, multi select, text) |
| Document Engine | Document name field, upload field, file types, file-size limits, expiry-date support |
| Scheduling Engine | Days, time ranges, slot duration, buffer time, capacity, booking conflict checks |
| Pricing Engine | Pricing models: per slot, per person, per session, per hour, per programme, per batch |
| Field Type Engine | The 16 field types (Short Text, Long Text, Number, Email, Phone Number, Dropdown, Multi-select, Radio Button, Checkbox, Date, Time, File Upload, Image Upload, URL, Currency, Yes/No), their type-specific settings, the settings panel, and the real input control each type renders in the form |
| Configuration Library | Supported block types: Eligibility, Documents, Scheduling, Pricing, Booking Policies |
| Validation Engine | Required-field checks, format checks, pricing comparisons, availability checks, mismatch rules |
| Permissions & Workflow | Roles, permissions, approval states, publishing restrictions, audit logging |
| Website Publishing | Public profile and service page structure, approved-data display rules |

#### Product Team workflow
1. Define system fields and data types.
2. Define configurable blocks and allowed options.
3. Set validation rules and business constraints.
4. Define roles, permissions and approval states.
5. Build the Admin Configuration Library.
6. Build the Provider Portal and service form.
7. Implement validation, versioning and publishing controls.
8. Test the end-to-end workflow.

**Output:** A configurable platform that Admins can manage without requesting development changes for every new service.

The Product Team defines the block types and the supported fields. It does not fill the blocks with a client's rules.

### B. Admin / Client Admin

**Purpose:** Configure the library, define business rules, review provider applications and control what gets published on the website.

A Service Manager is a person the Admin authorises to configure blocks and templates and to create services for providers. A Service Manager saves drafts, and the Admin publishes them. The Admin is the Approver: the Admin approves providers and service listings and authorises publication.

#### Fields and configurations managed by the Admin

| Module | Fields / configurations |
|---|---|
| Provider Application Configuration | Select applicable profile fields, mandatory or optional settings, required qualifications |
| Field Type Builder | For a predefined service: add a field, enter its label, select a field type, set Required or Optional, add placeholder and helper text, configure the settings of that type, edit, delete and reorder fields, Save Draft, Preview Provider Form and Publish Configuration (section 4) |
| Industry, Category, Sub-category and Approver Assignment | Select the Industry, Category and Sub-category of the service; assign an approver at the Sub-category or Category level; change or reassign the approver; see the assigned approver and the current approval status (section 4) |
| Document Configuration | Document name, mandatory or optional, accepted file types, expiry requirement, verification requirement, who submits it (provider or customer) |
| Eligibility Configuration | Minimum and maximum age, qualification requirements, experience criteria, and a Mandatory setting for each criterion |
| Configuration Library | Create, view, edit and reuse Eligibility, Document, Scheduling, Pricing and Booking Policy profiles |
| Service Templates | Template name, service format, modes, default duration, applicable rules and required fields |
| Scheduling Rules | Available days, operating hours, slot duration, buffer, capacity and booking limits |
| Pricing Rules | Allowed pricing models, approved fees or price limits, billing unit and change approval requirements, separately for online and offline |
| Provider Application Review | Application status, document verification, approve, reject, return for correction |
| Service Review | Compare submitted service details against approved rules and records |
| Publishing Controls | Review public-facing details, approve or reject publication, pause or unpublish a listing |
| Version History | View changes, previous values, editor, timestamp and approval history |
| Permissions | Assign who can configure, edit, approve and publish |

The Admin adds form fields only from the supported field types. A field the Admin adds is collected for review and does not appear on the public website unless it is mapped to a predefined website field. The Admin cannot bypass critical system validations. An exception to a critical validation needs an explicitly authorised, permission-controlled and audited exception workflow.

#### Admin workflow
1. **Configure the application form.** Select the profile fields and documents providers must submit.
2. **Set up the Configuration Library.** Create reusable eligibility, document, scheduling, pricing and policy profiles.
3. **Create and publish a service template.** Define the permitted service format and default configuration. Publishing creates a version. Editing a published template creates a draft version, and a draft changes no live service until it is published. Select the service's Industry, Category and Sub-category and assign its approver.
4. **Review provider applications.** Verify qualifications, documents and eligibility; approve, reject or request corrections.
5. **Review the provider's proposed service.** Check price, duration, venue, availability and other critical details against approved records.
6. **Resolve discrepancies.** Block publishing for critical mismatches; request correction or approve a permitted change request.
7. **Approve and publish.** Approve the final listing and make only the approved version available on the website.
8. **Manage future changes.** Review version history and reapprove critical changes.

**Output:** Approved templates, configured application forms, verified providers and controlled public service listings.

### C. Service Provider

**Purpose:** Register on the platform, submit an application, and create service listings using the configurations the Admin permits.

#### Fields filled in by the Provider

| Module | Fields entered by the Provider |
|---|---|
| Account Registration | Name, email, mobile number, password and verification details |
| Provider Profile | Profile photo, bio, qualifications, experience, skills, specialisation |
| Eligibility answers | Answers to the eligibility criteria of the chosen category |
| Documents | Upload identity proof, certificates, experience proof and other required documents |
| Service Details | Service name, description, category and permitted format and mode |
| Service Pricing | Proposed fee and billing unit, separately for online and offline, within configured rules |
| Service Scheduling | Available days, timings, duration and capacity, within permitted limits |
| Service Location | Venue, address or permitted service location |
| Application Submission | Review details, accept declarations and submit |
| Service Submission | Save draft, submit for review and respond to correction requests |
| Change Requests | Request changes to price, qualifications, documents or other controlled fields |

The Provider does not create or edit shared Configuration Library blocks, change validation rules, bypass required documents or independently publish unapproved changes. For example, the Admin saves a Coaching Documents profile that requires a coaching certificate: the Provider uploads their own certificate but cannot make that document optional.

#### Provider workflow
1. **Register.** Create an account and verify contact details.
2. **Complete the provider profile.** Choose a service category, see its eligibility criteria and required documents, fill in profile information and upload the required documents.
3. **Submit the application.** Submit for system validation and Admin review. The submission records the template version.
4. **Receive the application decision.** Track Pending, Approved, Rejected or Correction Required.
5. **Create a service.** Select an available template and enter service-specific information.
6. **Configure availability and pricing.** Enter proposed timings, venue, capacity and price within the configured rules.
7. **Submit the service for review.** The system checks the details against approved records and flags discrepancies.
8. **Go live after approval.** The service appears on the website only after all required validations and approvals pass.
9. **Manage the service.** Update permitted details or submit change requests for controlled fields.

**Output:** An approved provider profile and one or more approved service listings.

## 3. Responsibility Matrix

| Activity | Product Team | Admin | Provider |
|---|---|---|---|
| Create system fields | Owns | No | No |
| Define validation logic | Owns | Configures supported rules | No |
| Define field types | Owns | No | No |
| Add and configure fields using the field types | Builds capability | Owns | Enters the values |
| Create or edit library blocks | Builds capability | Owns and edits | No |
| Configure the application form | Builds capability | Configures | Fills the form |
| Submit the provider application | Builds capability | Reviews | Owns submission |
| Create a service listing | Builds capability | Defines rules | Enters details |
| Validate data | Builds rules | Reviews flagged cases | Corrects errors |
| Select a service's Industry, Category and Sub-category and assign its approver | No | Owns | No |
| Keep provider application approval separate from service listing approval | Builds capability | Owns | No |
| Approve a provider | No | Owns approval | No |
| Approve a service listing | No | Owns approval | Submits for approval |
| Publish to the website | Builds publishing capability | Authorises publication | No independent publishing |
| Change published information | Implements controls | Approves controlled changes | Requests or submits changes |
| Maintain audit history | Builds capability | Reviews history | Can view relevant status and history |

## 4. The Six Components

| # | Component | Purpose | Built by | Configured by | Used by |
|---|---|---|---|---|---|
| 1 | Template Builder | Defines the service rules of a category: eligibility criteria, profile fields, required documents, modes, scheduling limits and price rules | Product Team | Admin / Service Manager (draft); Admin publishes | Admin |
| 2 | Configuration Library | Stores the reusable blocks (Eligibility, Documents, Scheduling, Pricing, Booking Policies) and the saved templates and profiles | Product Team defines the block types | Admin / Service Manager | Admin |
| 3 | Service Creator | Creates the actual service listing from the published template of a category | Product Team | Admin (permissions) | Provider; Admin or Service Manager on the provider's behalf |
| 4 | Scheduling Engine | Manages availability, slots and capacity | Product Team | Admin (scheduling rules) | Provider; system |
| 5 | Pricing Engine | Calculates price per slot, per person, per session, per hour, per programme and per batch | Product Team | Admin (pricing rules) | Provider; system |
| 6 | Versioning & Permissions | Manages configuration changes and access | Product Team | Admin | System; Admin |

### How the components work together
1. The Admin or Service Manager configures the blocks of the **Configuration Library** and saves them as reusable configurations. The Admin builds a template for a service category in the **Template Builder** from those blocks and publishes it as a version.
2. The Provider chooses the category. The **Service Creator** loads the published template, shows the eligibility criteria and the required documents, and builds the profile and service forms.
3. The Provider sets slots and prices. The **Scheduling Engine** checks them against the template's duration, capacity and mode limits. The **Pricing Engine** checks the price model and amount against the template's price rules.
4. **Versioning & Permissions** records the template version on every submission and controls who can edit templates and the library.

### What a template configures
| Section | The Admin sets |
|---|---|
| Eligibility | Criteria from the library. Each has a type (number, single select, multi select, text), an operator, a value, and a Mandatory setting. A failed Mandatory criterion blocks submission. A failed criterion that is not Mandatory is shown to the reviewer. |
| Profile fields | Each supported profile field as required, optional or hidden. |
| Documents | A list of document slots. Each has a label, required or optional, accepted formats, an expiry setting, a setting for who submits it (provider or customer), and a setting that an Admin must verify it. |
| Experience | Whether an experience list is required, the minimum entries, and whether proof is needed. |
| Modes | Online, offline, or both. Offline needs a venue. Online needs a meeting platform. |
| Scheduling limits | Allowed session durations, maximum capacity, minimum lead time, maximum advance window, and buffer between slots. |
| Pricing | Allowed pricing models (per slot, per person, per session, per hour, per programme, per batch) and a minimum and maximum amount for each mode. |
| Booking Policies | Cancellation and booking rules that apply to the category. |

### Field Type Builder

When the Admin selects a predefined service and chooses **Configure Service**, the configuration form opens. The Field Type Builder is the part of the Template Builder where the Admin defines the fields of the provider form for that service.

The Admin can:
- Add a field and enter its label.
- Select a field type and set the field as Required or Optional.
- Add placeholder text and helper text.
- Configure the settings of the chosen field type.
- Edit, delete and reorder fields.
- Save Draft, Preview Provider Form and Publish Configuration.

**Supported field types**

| Field type | Behaviour | Settings the Admin configures |
|---|---|---|
| Short Text | Single-line text input | Character limit, placeholder |
| Long Text | Multiline text area | Character limit, placeholder |
| Number | Numeric input | Minimum and maximum |
| Email | Email input with validation | None |
| Phone Number | Phone input with validation | None |
| Dropdown | Select one option from configured choices | Add, edit and remove options |
| Multi-select | Select multiple options | Selectable options |
| Radio Button | Select one option | Options |
| Checkbox | Select or confirm an option | Option label |
| Date | Date picker | Date restrictions where applicable |
| Time | Time picker | None |
| File Upload | Upload a document or file | Accepted file types, maximum file size, whether multiple files are allowed |
| Image Upload | Upload an image | Accepted image types, maximum file size |
| URL | Website link input | None |
| Currency | Amount input with a configured currency | Currency, minimum and maximum |
| Yes/No | Two-option selection | None |

When the field type changes, the settings panel changes to match.

**Behaviour**
- **Save Draft** stores the field definitions and settings. **Reopen Configuration** restores the saved fields and their types.
- **Preview Provider Form** renders the real input control of each field type, such as a dropdown with its options and a date picker, and not a generic text box. For example, Service Name (Short Text, required), Session Fee (Currency, required), Experience (Number, required), Specialisation (Dropdown, required), Certificate (File Upload, optional) and Available From (Date, required).
- **Publish Configuration** makes the configured form available to Providers. The Provider form is generated from the published configuration.
- The Admin can edit a draft without affecting a published form. Publishing an updated configuration creates a new version, and submitted listings stay on the version they were submitted under.
- Required fields and type-specific limits are validated before the Provider can submit. A failed check shows an error message, and a successful save or publish shows a success message.
- The field type and the field value are different. The Admin defines the field type, and the Provider enters the value.
- Field definitions are reusable and are saved as configuration data in the Configuration Library.

**Acceptance test.** The Admin selects Sports Coaching, adds a field named Specialisation, selects Dropdown, adds the specialisation options, marks it Required and saves. The Admin previews the provider form and sees the configured dropdown with its options, then publishes. The Provider opens the Sports Coaching form and sees the same dropdown and options.

### Industry, Category, Sub-category and Approver Assignment

When the Admin configures a service, the configuration supports selecting its Industry, Category and Sub-category and assigning an approver.

**Industry, Category and Sub-category.** The Admin selects:
- **Industry:** the main industry to which the service belongs.
- **Category:** a category available under the selected Industry.
- **Sub-category:** a sub-category available under the selected Category.
- **Assigned Approver:** the person responsible for reviewing and approving provider applications and service listings for that Industry, Category and Sub-category.

| Configuration field | Example value |
|---|---|
| Industry | Sports |
| Category | Coaching |
| Sub-category | Football Coaching |
| Assigned Approver | Football Coaching Reviewer |

**Dynamic selection rules**
- Category options depend on the selected Industry.
- Sub-category options depend on the selected Category.
- Changing the Industry clears an incompatible Category and Sub-category.
- Changing the Category clears an incompatible Sub-category.
- The Admin selects a valid Industry, Category and Sub-category before publishing the configuration.
- Only users with approval permission appear in the Assigned Approver dropdown.

**Approval assignment rules**
- An approver can be assigned to a specific Category or Sub-category.
- If a Sub-category has no approver of its own, the approver of its Category applies, if one exists.
- If no valid approver is assigned at either level, the configuration is flagged and cannot be published until the assignment is resolved.
- Provider application approval is separate from service listing approval.
- The assigned approver and the current approval status are shown in the relevant Admin screens.

**Approval workflow**
1. The Admin configures the service and sets its Industry, Category and Sub-category.
2. The Admin assigns an eligible approver for that Industry, Category and Sub-category.
3. The Provider selects the configured service and submits an application or a service listing.
4. The system identifies the Industry, Category and Sub-category and routes the submission to the assigned approver.
5. The approver reviews the submission and can Approve, Reject or Return for Correction.
6. The submission status updates, and the relevant Admin and Provider views show the result.

### What is locked in every template
- At least one document that an Admin must verify before a profile or service can go live.
- Verification and approval before publication.
- Display of the approved version only.

## 5. Two Separate Forms

### A. Provider Profile Form

This form collects information about the person or organisation offering services. The Admin's template for the category decides which of these fields are required, optional or hidden.

| Field | Field structure created by | Information entered by | Possible validation |
|---|---|---|---|
| Provider name | Product Team | Provider | Required field; format checks |
| Profile photo | Product Team | Provider | File type and size |
| Email and mobile | Product Team | Provider | Format and verification |
| Qualifications | Product Team | Provider | Required details; verification where needed |
| Professional experience | Product Team | Provider | Valid number or structured experience; minimum entries and proof as set in the template |
| Skills / specialisation | Product Team | Provider | Allowed categories or controlled selection |
| Certificates | Product Team; Admin configures requirements in the template | Provider | Required file, expiry checks where applicable, manual authenticity review |
| About provider | Product Team | Provider | Length and content rules |
| Eligibility answers | Product Team creates the criterion types; Admin sets the criteria in the template | Provider | A failed Mandatory criterion blocks submission; other failures are shown to the reviewer |

### B. Service Listing Form

This form collects details about a specific service the Provider wants to offer. The Service Creator builds it from the published template of the category.

| Field | Field structure created by | Information entered/configured by | Possible validation |
|---|---|---|---|
| Service name | Product Team | Provider | Required; length limits |
| Service description | Product Team | Provider | Required; length and content rules |
| Service category | Product Team | Provider selects from configured options | Allowed category |
| Service format | Product Team | Provider selects from allowed options | 1:1, Group, or Batch, as permitted by the template |
| Mode | Product Team; Admin sets allowed modes in the template | Provider selects online or offline | Allowed mode; offline needs a venue |
| Price and billing unit | Product Team | Provider proposes a price within the template's price rules, separately for online and offline | Allowed pricing model; amount within the minimum and maximum; correct unit |
| Duration | Product Team | Provider selects or enters an allowed duration | Valid duration and format compatibility |
| Availability | Product Team | Provider, through the Scheduling Engine | Valid time ranges, conflicts, capacity within the template's maximum, lead time and buffer |
| Location / venue | Product Team | Provider selects or enters permitted location | Required fields and venue validation |
| Required documents | Product Team supports document fields; Admin configures requirements in the template | Provider uploads provider documents; customers may upload customer-specific documents where applicable | Required upload, file type/size, and verification status |

**Important distinction:** Provider documents and customer booking documents may be different. The system identifies who must submit each document and at which stage, from the document's setting in the template.

## 6. End-to-End Workflow

| Stage | Who | What happens |
|---|---|---|
| 1 | Product Team | Builds fields, rules, templates and validation capabilities |
| 2 | Admin | Configures the library, application requirements and service policies |
| 3 | Provider | Registers, submits an application and creates a proposed service |
| 4 | System validation | Checks required fields, documents, rules, approved values and discrepancies |
| 5 | Admin approval | Resolves exceptions and approves the final version |
| 6 | Public website | Displays only the approved provider profile and service listing |

### Detailed steps
1. **Product Team defines the schemas.** The team creates supported fields, field types, eligibility criterion types, pricing models, validation logic, and allowed options for provider profiles and service listings, and defines the block types of the Configuration Library (Eligibility, Documents, Scheduling, Pricing and Booking Policies).
2. **Admin builds and publishes the templates.** In the Template Builder, the Admin selects blocks from the library for each service category: applicable fields, mandatory or optional settings where permitted, eligibility criteria, document requirements, modes, scheduling limits, price rules, and approval rules. Publishing creates a template version. Editing a published template creates a draft version, and the draft changes no live service until it is published.
3. **Provider registers on the platform.** The Provider creates an account and chooses a service category. The Service Creator shows the eligibility criteria and the required documents of the published template, then the Provider completes the Provider Profile Form.
4. **Provider submits the application.** The Provider enters the required details and uploads the configured documents. The submission records the template version.
5. **System validates the application.** It checks required fields, formats, document uploads, eligibility criteria, duplicates where applicable, and configured rules. A failed Mandatory criterion blocks submission. A failed criterion that is not Mandatory is shown to the reviewer. An automated check does not prove a document is authentic.
6. **Admin reviews the application.** The Admin verifies information requiring human review and approves, rejects, or returns the application for correction. The Provider sees the decision as Pending, Approved, Rejected or Correction Required.
7. **Provider creates a service listing.** Once eligible, the Provider uses the Service Listing Form to propose service name, description, mode, pricing, duration, availability, location, and other required details. The Provider can save a draft before submitting.
8. **System validates the proposed listing.** The Scheduling Engine checks slots against the template's limits. The Pricing Engine checks the pricing model and amount against the template's price rules and compares relevant fields with approved records. For example, if the approved fee is ₹400 per session and the Provider enters ₹500, the system flags the mismatch and blocks publishing unless an authorised price-change process approves it.
9. **Admin approves the service listing.** The Admin reviews flagged discrepancies and required information. Approval is required for every listing.
10. **Only the approved version is published.** The public website reads from the approved listing, not directly from the Provider's editable draft.
11. **Changes after publication are controlled.** Critical changes such as price, qualifications, documents, service format, mode, or venue trigger revalidation and reapproval. The Provider requests these through a change request. Existing confirmed bookings are not silently changed. The Pricing Engine stores the pricing model, amount, quantity and total on each booking, so a later price change never alters an existing booking. The Admin can pause or unpublish a listing.
12. **Template changes are versioned.** An edit to a published template or library block is saved as a draft version. A draft saved by a Service Manager is published by the Admin. When the Admin publishes the new template version, applications and listings already submitted stay on their version. Applications not yet submitted use the new version. A provider moves to the new version when the provider resubmits.

## 7. How Discrepancy Prevention Works

### Example: Service Fee
- Approved fee: ₹400 per session
- Provider-entered fee: ₹500 per session
- System result: **Mismatch detected**
- Publishing: **Blocked**
- Next action: Provider corrects the fee or submits a change request.
- Final outcome: The new price can go live only after the configured approval process is complete.

The system cannot independently know the “real” market price. It needs a trusted comparison source, such as an approved fee, contract, pricing policy, or verified record. The template's minimum and maximum amounts for each mode are the pricing policy the Pricing Engine enforces.

### How the Pricing Engine calculates a total
| Pricing model | Total |
|---|---|
| Per slot | The amount, as a flat price for the slot |
| Per person | The amount multiplied by the number of participants booked |
| Per session | The amount multiplied by the number of sessions booked |
| Per hour | The amount multiplied by the number of hours booked |
| Per programme | The amount, as a flat price for the whole programme |
| Per batch | The amount, as a flat price for the whole batch, whatever the number of participants |

Online and offline can have different amounts. The total shows before booking and is stored on the booking.

### Checks the system can perform

| Information | Automated checks | Human review where needed |
|---|---|---|
| Profile fields | Required fields, formats, duplicates | Identity confirmation |
| Eligibility | Mandatory criteria pass or fail | Criteria that are not Mandatory and failed |
| Qualifications | Required certificate uploaded, expiry date | Certificate authenticity |
| Documents | Missing files, file type and size | Authenticity and validity |
| Price | Compare with approved fee; pricing model allowed by the template; amount within the template's minimum and maximum | Authorise a price change |
| Duration / format / mode | Check permitted combinations against the template | Approve exceptions |
| Availability | Time conflicts, capacity within the template's maximum, duplicate slots, lead time and buffer | Resolve special cases |
| Public listing | Required validations and approvals complete | Final approval |

## 8. Permissions and Publishing Rules

Ownership:
- **Product Team:** Defines schemas, supported field types, validation rules, criterion types, pricing models, the six components and the block types of the Configuration Library.
- **Admin / authorised Service Manager:** Configures and saves the Configuration Library blocks and builds templates within those capabilities. A Service Manager saves drafts and the Admin publishes them.
- **Admin (Approver):** Reviews applications and service listings, approves providers and listings, and authorises publication.
- **Provider:** Enters and edits permitted profile and service information through the Service Creator; sets slots and prices within the template's limits; submits changes for review.
- **System:** Enforces permissions, validations, discrepancy checks, template limits, and publishing restrictions.

### Who can do what
| Action | Product Team | Admin | Provider |
|---|---|---|---|
| Define block types, field types and validation logic | Yes | No | No |
| Create, edit and save Configuration Library blocks and templates as drafts | No | Yes (Admin or authorised Service Manager) | No |
| Publish a template or a library block, which creates a version | No | Yes (Admin only) | No |
| View a published template | Yes | Yes | Yes |
| Create a service listing from a template | No | On the provider's behalf | Yes |
| Set slots and prices within the template's limits | No | On the provider's behalf | Yes |
| Approve a profile or service listing | No | Yes | No |
| Publish, pause or unpublish a listing on the website | No | Yes | No |

### Essential business rules
1. Providers cannot add arbitrary fields to the public website.
2. Providers cannot change validation rules, template rules or approval requirements.
3. Public pages display only the approved version of profile and service information.
4. A mismatch in a critical field blocks publishing until resolved.
5. Critical changes after publication trigger revalidation and reapproval.
6. Changes to confirmed bookings, agreed prices, or existing commitments follow a defined policy and never happen silently.
7. Every important change records who changed it, the previous value, the new value, the time, and the approval outcome.
8. Any override is permission-controlled and auditable.
9. A template cannot be published without at least one document that an Admin must verify.
10. Every publish of a template or a library entry creates a new immutable version. A submission and a listing stay on the version they were submitted under.
11. A template keeps its own copy of each library block, so a later change to the library does not alter a published template.
12. Editing a published configuration creates a draft version. A draft never changes an existing service or a confirmed booking.
13. Configuration Library = Admin-managed reusable configurations. Provider portal = provider-entered information. Approval workflow = authorised review and publishing.
14. The Admin defines the field type and the Provider enters the field value. A field the Admin adds appears on the public website only when it is mapped to a predefined website field.
15. Every service has an Industry, Category and Sub-category and an assigned approver at the Sub-category or Category level. Submissions are routed to the approver of their Industry, Category and Sub-category and appear in that person's queue only. A configuration cannot be published without a valid Industry, Category and Sub-category and a valid approver. The assignment takes effect when saved and needs no template publish. Reassigning moves pending items to the new approver, keeps earlier decisions and is recorded in the audit log.
16. Approval of a provider application and approval of a service listing are separate decisions with separate statuses.

## 9. Data Separation

Keep these records separate:
- **Configuration Library Entry:** A reusable building block of one block type (Eligibility, Documents, Scheduling, Pricing or Booking Policies), with its draft and published versions.
- **Field Definition:** One configured field (label, field type, required or optional, placeholder, helper text, type-specific settings, position), saved as reusable configuration data and versioned with its template.
- **Service Template:** The rules of one service category, built from library blocks, with its versions.
- **Provider Profile Schema:** Defines supported profile fields.
- **Provider Profile Submission:** Stores the Provider's submitted values and documents, and the template version.
- **Service Listing Schema:** Defines supported service fields.
- **Service Listing Draft:** Stores the Provider's proposed service information, and the template version.
- **Slots and Capacity:** Stores availability, capacity and seat locks, managed by the Scheduling Engine.
- **Price and Booking Totals:** Stores the pricing model, amount, quantity and total for each booking, calculated by the Pricing Engine.
- **Change Requests:** Stores a provider's request to change a controlled field, and its outcome.
- **Approved Profile / Listing Version:** Stores the version approved for public display.
- **Validation Results:** Stores failed checks, warnings, and resolved discrepancies.
- **Approval Records:** Stores decisions and approver information.
- **Audit Log:** Records important changes and actions, including template and library publishes.

This separation makes it possible to compare submitted information against approved information and prevent unapproved changes from appearing on the website.

## 10. Stakeholder Explanation

> The Product Team builds the standard fields, the engines and the library of block types. The Admin, or a Service Manager the Admin authorises, configures that library and builds a template for each service category: which fields are required, who is eligible, which documents are needed, and what slot and pricing rules apply. Providers never edit shared configuration. They see exactly what is required, fill in their own details and submit their services. The system automatically validates the information, checks slots and prices against the template, and flags mismatches. The Admin reviews the application and authorises publication. The website displays only the approved version, so providers cannot independently publish unverified changes. Every template change starts as a draft and publishes as a new version, so live services are never broken by an edit.

### Final rule for the PRDs

- Product Team builds the structure.
- Admin configures and governs it.
- Provider fills and submits the information.
- System validates it.
- Admin authorises publication.
- Website displays the approved version only.

This ownership model is identical across the Service Engine PRD, Configuration Library PRD, Provider Management PRD and the end-to-end workflow documentation.

### One-line summary

**Product Team builds the structure, Admin configures and governs it, Provider fills and submits, the system validates, and only validated and Admin-approved information goes live.**
