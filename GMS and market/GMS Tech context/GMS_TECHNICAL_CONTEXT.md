# GMS: Technical and Functional Context

**System:** Games Management System (GMS), 39th National Games Meghalaya (`39ngml_gms`)
**Prepared for:** Product Owner, as the baseline for the new GMS
**Source reviewed:** branch `server_testing_env`, commit `499d2c3` (9 Dec 2026). The code was read in full where it matters, and the master data was read (read-only) from the staging database.
**Status:** describes the system **as it is built today**, not as it was intended. Where the two differ, this document says so.

---

## Contents

1. [What GMS does](#1-what-gms-does)
2. [Technology snapshot](#2-technology-snapshot)
3. [User hierarchy and roles](#3-user-hierarchy-and-roles)
4. [Operational modules and how access is scoped](#4-operational-modules-and-how-access-is-scoped)
5. [Participant user types](#5-participant-user-types)
6. [End-to-end flow](#6-end-to-end-flow)
7. [Registration channels (NSF, SOA, public)](#7-registration-channels-nsf-soa-public)
8. [NSF ↔ SOA approval workflow](#8-nsf--soa-approval-workflow)
9. [Quota system](#9-quota-system)
10. [Event Admin (GTCC): what they do](#10-event-admin-gtcc-what-they-do)
11. [Module Admin: what they do](#11-module-admin-what-they-do)
12. [Downstream operational modules](#12-downstream-operational-modules)
13. [Participant portal and mobile app](#13-participant-portal-and-mobile-app)
14. [External integrations](#14-external-integrations)
15. [Core data model](#15-core-data-model)
16. [Admin-controlled settings](#16-admin-controlled-settings)
17. [Deployment and operations](#17-deployment-and-operations)
18. [Gaps, risks and lessons for the new GMS](#18-gaps-risks-and-lessons-for-the-new-gms)
19. [Open questions for the PO](#19-open-questions-for-the-po)
20. [Glossary](#20-glossary)

---

## 1. What GMS does

GMS runs the **people side** of the National Games, from "who is allowed to come" to "who gets a card, a bed, a seat in a bus and a kit". In order:

1. **Quota setup:** the organisers (GTCC) decide how many athletes and officials each sport, event, gender and state may send.
2. **Registration:** sports federations (**NSF**) and state Olympic associations (**SOA**) enter their athletes and officials, within quota. Some groups (general volunteers, spectators, technical officials) register themselves on public forms.
3. **Review:** for sports that use both channels, NSF entries are reviewed and approved by the SOA. Otherwise they go straight to the organisers.
4. **Capture (final acceptance):** the Event Admin (GTCC) "captures" approved entries. This creates the participant's login account and pushes them into every downstream module.
5. **Operations:** document verification, accreditation cards, accommodation, travel, sports kit, medal ceremonies, volunteers, grievances, notifications and certificates.
6. **Public outputs:** medal tally, certificate verification, and APIs for the mobile app and external dashboards.

---

## 2. Technology snapshot

| Area | Current choice |
|---|---|
| Framework | Laravel 8 (PHP 7.3/8.x), server-rendered Blade views (Metronic theme), jQuery and DataTables |
| Database | MySQL, **one shared database** (also used by a separate Super Admin project) plus two read-only links to the **National Games 37 and 38** databases |
| Auth | Session login for the web; JWT (`tymon/jwt-auth`) and Sanctum for the mobile and app APIs; a static API key for server-to-server dashboards |
| Files | Local storage (`storage/app/public`) on a Docker volume shared by two containers |
| Excel | `maatwebsite/excel` (bulk import of athletes, officials, volunteers; exports) |
| Mail / SMS | SMTP, SendGrid, Mailchimp Transactional; Twilio SMS |
| Identity (KYC) | Surepass Aadhaar validation and OTP APIs |
| Queue | `sync`, so emails and jobs run inside the web request |
| Hosting | Docker images on AWS ECR, deployed by Jenkins to two UAT containers (ports 9000 and 9001) |
| Size | about 45k lines in controllers and helpers; 62 models; 218 migrations; about 400 web routes and about 70 API routes |

---

## 3. User hierarchy and roles

Every login is a row in `users`. Two numbers decide what a user is: **`main_category`** (which family they belong to) and **`user_level`** (what rank they hold).

### 3.1 Reference values (from the staging master tables)

| `main_category` | Meaning | | `user_level` | Meaning |
|---|---|---|---|---|
| 1 | Individual (participants) | | 1 | GTCC Master |
| 2 | Institution (unused) | | 2 | Game Admin (Event Admin) |
| 3 | GTCC Master Admin | | 3 | Module Admin |
| 4 | GTCC Operational User | | 4 | Module User |
| | | | 5 | User (participant) |

### 3.2 Roles in practice

There is one login page (`/userlogin`). After login, the system sends the user to a landing page based on the two values above.

| Role | `main_category` / `user_level` | Lands on | Who creates them | What they own |
|---|---|---|---|---|
| **GTCC Master** | 3 / 1 | Event dashboard | Seeded | Same screens as the Event Admin |
| **Event Admin (GTCC, Game Admin)** | 4 / 2 | `/event/dashboard` | Seeded | Quotas, participant master list, capture, module admins, certificates, medal tally, gallery, notifications, grievances. Can also open every module's master data. |
| **Module Admin** | 4 / 3 | `/admin/dashboard` | Event Admin | Creates module users and their permissions; master data for accommodation, travel, sports apparel and medal rostering |
| **Module User** | 4 / 4 | Their module's dashboard | Module Admin | Day-to-day work in **one** module: NSF, SOA, document verification, accreditation, and so on |
| **Participant** | 1 / 5 | `/user/dashboard` (web) or the mobile app | Created automatically at **capture** | Own profile, travel, accommodation, catering, certificates, grievances |

**A rule worth keeping:** each module user belongs to exactly **one** module (`sai_module_master_profile`). A user with no permission rows is blocked from module pages.

---

## 4. Operational modules and how access is scoped

### 4.1 The ten modules (`sai_ref_module_master`)

| ID | Module | Typical users |
|---|---|---|
| 1 | Document Verification | Verification desk |
| 2 | Accreditation Management | Accreditation centre |
| 3 | Accommodation Management | Hospitality team |
| 4 | Travel Management | Transport team |
| 5 | Sports Apparel (inventory) | Kit distribution |
| 6 | Medal Ceremony Rostering | Ceremonies team |
| 7 | Volunteer Management | Volunteer team |
| **8** | **NSF** (National Sports Federation) | One login per **sport** |
| **9** | **SOA** (State Olympic Association) | One login per **state** |
| 10 | Grievance | Helpdesk |

### 4.2 Permission scoping (`sai_module_user_permission`)

Each module user can have several permission rows. Each row grants:

- **which module**
- **which participant type** (`sub_category_type_id`: athlete, technical official, and so on)
- **which sport(s):** a list, or `is_all_sport = yes`
- **which state:** one state, or `is_all_state = yes`
- **which gender:** `M` and `F` are stored as separate rows

Staging data shows the intended pattern clearly:

| Module | Sport scope | State scope | Participant types they handle |
|---|---|---|---|
| **NSF** | **Own sport only** | All states | Athletes, Technical Officials, Director of Competition, Dignitaries, Sport-Specific Volunteers, some Team Officials |
| **SOA** | All sports | **Own state only** | Athletes, Chef de Mission (CDM), Deputy CDM, Contingent Assistant, Team Officials, Dignitaries |
| Other modules | Usually all | Usually all | As assigned |

---

## 5. Participant user types

Participants are classified by **category** (`user_category_type`) and **sub-category** (`user_category_sub_type`). The **sub-category ID** is the key the code uses everywhere: quotas, workflow, accreditation mapping.

### 5.1 Types that go through registration and quota

| Sub-cat ID | Type (display name) | Registered by | Quota basis |
|---|---|---|---|
| **1** | Athlete | NSF and/or SOA (per the sport's channel setting) | Per **sport + event + gender**, split by **state** |
| 52 | Technical Official | NSF; also a public self-registration form | Per **sport** |
| 53 | Chef de Mission (CDM) (internally "University Contingent Manager") | SOA | Per **state** |
| 54 | Director of Competition | NSF | Per **sport** |
| 55 | Team Official / Support Staff | NSF and SOA | Per **sport**, with **separate NSF and SOA limits** |
| 56 | Volunteers (Sport-Specific Volunteer, SSV) | NSF (bulk import) | Per **sport** (SSV quota screen) |
| 57 | Dignitaries | NSF and SOA | Per **state** or per **sport** |
| 58 | General Volunteers | **Public self-registration** | No quota. A Functional Area (FA) head must be assigned before capture. |
| 59 | Deputy CDM | SOA | Per **state** |
| 60 | Contingent Assistant | SOA | Per **state** |

### 5.2 Accreditation-only types

About 30 more categories exist only to print accreditation cards. They carry `is_accreditation = 1` and are imported by the Accreditation module, not registered. Examples: Media (journalist, photo/video), VVIP, VIP (with about 20 sub-types such as IOA, GTCC, EC member, NSF and SOA guests), NGOC-LOC, Medical, NADA, Broadcast, Workforce, Sponsor, NGS staff, Security, Ceremonies agency, Access Verification Unit, SSA and SSA guests.

Spectators register through a separate public form (`spectators_registration_form`) and never become system users.

> **For the new GMS:** the type model has grown by accretion. There are legacy rows (Parent, Instructor, Academy, Club…) that are switched off, misspelt internal names (`dupty_cdm`, `sai_modume_master`), and the same people appear under two names ("Chef de Mission" and "university_contingent_managers"). A clean, configurable participant-type master is recommended.

---

## 6. End-to-end flow

```mermaid
flowchart TD
    A[Event Admin sets Overall Quota<br/>sport · event · gender] --> B[State-wise Quota<br/>split across states]
    A2[Event Admin sets Staff / Official quotas<br/>per sport or per state] --> C
    B --> C{Sport registration channel<br/>NSF / SOA / Both / Off}
    C -->|NSF allowed| N[NSF enters athletes & officials<br/>Aadhaar search · form · Excel]
    C -->|SOA allowed| S[SOA enters athletes & contingent<br/>Aadhaar search · form · Excel]
    P[Public forms<br/>General Volunteers · Tech Officials · Spectators] --> G
    N --> NOM[Nominate athletes to events<br/>quota enforced here]
    S --> NOM
    NOM --> W{Both NSF and SOA<br/>enabled for sport?}
    W -->|Yes| R[SOA reviews NSF entry<br/>Approve with kit size / Reject with comment]
    R -->|Rejected| N
    W -->|No| G
    R -->|Approved| G[Event Admin / GTCC<br/>participant master list]
    G --> CAP[CAPTURE<br/>creates login account · emails credentials]
    CAP --> DV[Document Verification]
    DV --> AC[Accreditation card]
    CAP --> HOT[Accommodation]
    CAP --> TR[Travel]
    CAP --> KIT[Sports kit issue]
    CAP --> APP[Participant portal / mobile app]
```

**Words to watch:** in the code, *captured* means *finally accepted by GTCC* (the UI sometimes says "nominated"). *Freeze* and *NSRS* refer to an older sync from an external registration system. That path is still present but mostly replaced by direct registration.

---

## 7. Registration channels (NSF, SOA, public)

### 7.1 Which panel may register athletes for a sport

A per-sport switch lives in `sport_athlete_registration_channel`. It is maintained from the separate **Super Admin project** (spec: `docs/ADMIN_PROJECT_SPORT_REGISTRATION_CHANNEL_PROMPT.md`).

| Setting | NSF sees "Start Entry" | SOA sees "Start Entry" | Review path |
|---|---|---|---|
| Both | Yes | Yes | **Two-step:** NSF → SOA approval → GTCC |
| NSF only | Yes | No | NSF → **straight to GTCC** |
| SOA only | No | Yes | SOA → **straight to GTCC** |
| Off / inactive | No | No | No athlete entry |
| No row for the sport | Yes | Yes | Treated as "Both" |

> **Staging snapshot:** all 65 sports are configured as **NSF only** (10 of them inactive). In practice the two-step SOA review is switched off right now. The PO should confirm the intended production setting.

A global setting `athlete_registration_mode` (in `system_settings`) also changes how the event list screens behave for NSF and SOA.

### 7.2 Ways to add a participant (NSF and SOA panels)

| Method | What happens |
|---|---|
| **Aadhaar / name search** | The user searches by Aadhaar prefix or name. If the athlete took part in **National Games 37 or 38**, the old records are shown **side by side** with any Game 39 record. The user picks a value per field and the result is saved as the Game 39 profile. Every changed field is written to `athlete_profile_audit_logs`. |
| **Aadhaar "start entry"** | Pre-fills the registration form from the Aadhaar search result. |
| **Manual form** | Personal details, address, ID proof, photo, documents, bank details, kit sizes. |
| **Excel bulk import** | Athletes, officials and SSVs. Rows are validated against quota and duplicates (unique email). |
| **Nominate events** | Athletes are attached to one or more events. **Quota is enforced at this step** (see §9.4). An athlete **must have at least one event** before it can be submitted. |

### 7.3 Public self-registration (no login)

- **General Volunteers:** email verification, then a profile with preferred venue, languages, availability, functional areas and prior experience.
- **Technical Officials:** public form.
- **Spectators:** state, city and venue selection.

---

## 8. NSF ↔ SOA approval workflow

All of this is implemented in `app/Services/RegistrationReviewService.php`. Every action is written to `registration_review_logs`.

### 8.1 States

| Workflow state | What the user sees | Underlying flags on `registration_process_data` |
|---|---|---|
| Draft (NSF) | "Draft" | `nsf_submit_status=0`, `final_submit_status=0` |
| Pending SOA review | "Pending SOA Review" | `nsf_submit_status=1`, `soa_review_status='pending'`, `final=0` |
| Rejected by SOA | "Rejected by SOA" | `soa_review_status='rejected'` and `soa_rejection_comment` |
| Draft (SOA-created) | "Draft (SOA)" | `soa_submit_status=0`, `final=0` |
| SOA submitted, waiting for NSF | "Submitted by SOA (Pending NSF Submit)" | `soa_submit_status=1`, `final=0` |
| **Approved / final** | Visible to GTCC | `final_submit_status=1` (and `soa_review_status='approved'` for NSF-originated entries) |
| **Captured** | Accepted by GTCC | `is_captured=1`, `capture_data_id` set |

### 8.2 Actions and rules

| Actor | Action | Rule |
|---|---|---|
| NSF | Submit | If the sport is "Both", the entry goes to **SOA review**. Otherwise it goes **directly to GTCC**. |
| NSF | Edit / delete | Allowed only in Draft or Rejected. **Locked while pending SOA** and after final submit. |
| NSF | Resubmit after rejection | Logged as `resubmitted_to_soa` |
| SOA | Approve | Only from Pending. **A kit must be assigned:** Blazer *or* Track Suit (exactly one), plus a size. |
| SOA | Reject | Only from Pending. **A comment of at least 3 characters is required.** The entry returns to NSF. |
| SOA | Submit own draft | If "Both", it goes to NSF. Otherwise it goes directly to GTCC, and the kit is required. |
| SOA | Bulk approve | Available |
| GTCC | Remove final submission | Sends the entry back (`final_submit_status=0`) |
| GTCC | Capture | See §10.2 |

**Visibility:** SOA users see only records in their states, and never NSF drafts that have not been submitted. Both panels get status tabs (pending, approved, rejected, all) with counts.

Log actions seen on staging: `submitted_to_soa`, `approved_by_soa`, `rejected_by_soa`, `resubmitted_to_soa`, `kit_size_assigned`, `submitted_to_nsf_by_soa`, `final_submitted_direct_by_nsf`, `final_submitted_direct_by_soa`.

---

## 9. Quota system

All quotas live in **two tables**:

- `registration_overall_quota`: the top-level limits, for athletes **and** for every staff or official type. Rows are told apart by `sub_category_type`.
- `registration_state_wise_quota`: the per-state split of **athlete** quota.

### 9.1 Athlete quota: overall (set by the Event Admin)

Screen: **Event Admin → Overall Quota**. One row per **sport + event + gender** (gender is M, F or Mixed).

| Field | Meaning |
|---|---|
| `game_event_type` | Individual / Double / Team / Mixed |
| `max_quota` | Maximum athletes. For team events this is the **size of one team**. |
| `min_quota` | Minimum (Individual events only; must be less than the maximum) |
| `reserve` | Reserve slots (no more than the maximum) |
| `max_no_of_team_allowed` | Number of teams (team events) |
| `status` | enable / disable |

**Team capacity** = `max_quota × max_no_of_team_allowed`.

### 9.2 Athlete quota: state-wise

Screen: **Event Admin → State Quota**. NSF and SOA users also have an equivalent "state quota" action on their panels. For each sport, event and gender, the user enters per-state `max_quota` and `reserve`.

The validation rules are:

- At least one state must have a quota above zero.
- **Individual:** the sum across states may not exceed the overall `max_quota`, and the sum of reserves may not exceed the overall `reserve`.
- **Team:** you select which states get a team. Each state's value may not exceed the overall team size.
- A state's quota **cannot be lowered below the number already registered** for that state.
- The overall row must exist and be **enabled**.

### 9.3 Staff and official quotas

Screen: **Event Admin → Overall Staff Quota**. These rows sit in the same `registration_overall_quota` table.

| Type | Sub-cat | Quota is per | NSF limit | SOA limit |
|---|---|---|---|---|
| Technical Officials | 52 | Sport | `max_quota` | none |
| Director of Competition | 54 | Sport | `max_quota` | none |
| Team Official / Support Staff | 55 | Sport | `max_quota` | **`max_quota_soa`** (a separate number) |
| Chef de Mission | 53 | **State** (`p_state_id`) | none | `max_quota_soa` |
| Deputy CDM | 59 | **State** | none | `max_quota_soa` |
| Contingent Assistant | 60 | **State** | none | `max_quota_soa` |
| Dignitaries | 57 | State or sport | `max_quota` | `max_quota_soa` |
| SSV volunteers | 56 | Sport | Separate **SSV Quota** screen | none |

### 9.4 Where quota is enforced

| Point | Check |
|---|---|
| Nominating athletes to an event | The event must have an enabled state quota for that state. If the state is full: "Quota full…". If the selection would overflow: "Quota exceeded… only N slots remaining". The athlete's gender must match the event's gender. |
| Excel import | Row count plus existing registrations must not exceed the quota |
| Adding officials / staff | The panel looks up the matching staff quota (by sport for NSF, by state for SOA). If no row exists, the quota is treated as **0**. |
| Event lists on NSF / SOA panels | Show capacity, registered count and remaining slots per event |

> **Note:** quota is counted from live registrations. There is no reservation or lock, so two users nominating at the same moment could both pass the check. The new GMS should enforce quota inside a transaction or with a counter.

---

## 10. Event Admin (GTCC): what they do

| Area | Functions |
|---|---|
| **Dashboard** | Registration analytics; event participation summary; athlete gender and performance report; profile-update history (field-level audit) |
| **Quota** | Overall athlete quota, state quota, staff/official quota, SSV quota; enable/disable; edit |
| **Participants** | Master list of every final-submitted participant across types; edit profile; edit or validate Aadhaar data; delete; assign FA head (General Volunteers); tracking view; download profile |
| **Capture** | Bulk capture of selected participants (see §10.2) |
| **Accounts** | Create and edit Module Admins; change their passwords |
| **Certificates** | Issue digital certificate numbers; generate PDFs; ZIP download; export |
| **Medal tally** | Overall, sport-wise, university-wise, individual and state rank reports |
| **Content** | Gallery folders and images; notifications to user types filtered by sport/state; grievance admin |
| **Legacy** | NSRS sync, freeze, discard and schedule screens (older external-registration integration) |

### 10.2 What "capture" does (per participant, one transaction each)

1. **Rule check:** the email must not already exist as a user; the category and sub-category must be registrable (not accreditation-only). On failure the entry is marked `executed_with_errors` and the reason is stored.
2. General Volunteers cannot be captured until an **FA head** is assigned.
3. Creates a **participant login** (`users`, level 5), plus `user_profiles` and `individual_profile`.
4. Writes the participant to `nsrs_capture_data`. This is the record every downstream module works from.
5. Sets `is_captured=1` on the registration.
6. **Pushes the participant into Accreditation** (`accred_capture_data`). Athletes start as "document pending"; other types start as "verified".
7. Updates per-sport and per-state counters, and **emails the credentials**. If the email fails, the capture still succeeds.

---

## 11. Module Admin: what they do

- **Create Module Users:** name, email, mobile, password (strong-password rules), photo. Then pick the **module** and add **permission rows** (participant type × sports × state × gender). Permissions are staged in a temp table, then committed.
- Edit users, change passwords, delete individual permissions.
- **Master data screens** per module: accommodation, document verification, accreditation, travel, sports apparel, medal rostering, volunteers.
- **Accommodation:** hotels (with POC and map link), events, import of external records.
- **Travel:** fleet definition, vehicle types, vehicles and drivers, travel estimation, booking and overall reports, Excel import.
- **Sports Apparel:** inventory items, work orders, goods received, allocation by state/sport, indent issue reports.
- **Medal Ceremony Rostering:** venues, rosters per sport, event and gender.
- **Accreditation:** import media/other users, define accreditation user types and permissions (zones, colour, QR), sync users.

---

## 12. Downstream operational modules

| Module | Input | Main actions | Output / status |
|---|---|---|---|
| **Document Verification** (1) | Captured participants within the user's scope | View documents; **verify** or **reject** with a reason; admin can revoke | `doc_verify_status`: pending → verified / rejected |
| **Accreditation** (2) | Captured participants plus accreditation-only imports | Issue card per person or in bulk. **Allowed only after documents are verified.** | `accreditation_status`: pending → card issued |
| **Accommodation** (3) | Captured participants, hotels | Requisition, reservation, hotel booking list, contingent size | Room allocation |
| **Travel** (4) | Captured participants, arrival/departure data | Assign transport, reserve vehicles, booking reports, release | Vehicle bookings |
| **Sports Inventory / Apparel** (5) | Kit sizes from registration | Issue kit per person or in bulk; indent status | `sport_kit_issue_status` |
| **Medal Ceremony** (6) | Sports, events, venues | Roster dignitaries and venues per medal event | Ceremony roster |
| **Volunteer** (7) | Volunteers | View and manage volunteer profiles | n/a |
| **NSF** (8), **SOA** (9) | n/a | Registration and review (see §7–§8) | n/a |
| **Grievance** (10) | Tickets from participants | Reply, status update | Ticket history |

---

## 13. Participant portal and mobile app

**Web portal** (`/user/*`, level 5): dashboard; profile completion and status; accommodation, catering and travel details; notifications; grievances; feedback; certificates (participation and merit) with verification. CDM-type users also get contingent, athlete, document-verification and accreditation status reports for their contingent.

**Mobile app API** (`routes/api.php`):
- Login by password or **email OTP**; forgot / change password; logout
- Travel and accommodation details per user
- Profile; grievance tickets
- **Aadhaar** validation and OTP verification (via Surepass)
- Account deletion request (app-store requirement)

**Dashboard API v1** (`/api/v1/dashboard/*`, header `X-GMS-API-Key`): participant counts by category, registration tracking, medal tallies (overall, sport, event, state), sports/state/SOA lists, travel info, stats, broken records.

**Public pages:** medal tally, certificate verification (with captcha), upcoming matches.

---

## 14. External integrations

| Integration | Used for |
|---|---|
| **Surepass KYC API** | Aadhaar validation and Aadhaar OTP generate/submit |
| **National Games 37 and 38 databases** (`mysql_third`, `mysql_prev`) | Athlete history lookup and side-by-side profile comparison |
| SMTP, **SendGrid**, **Mailchimp Transactional** | Credentials, OTP, verification and notification emails |
| **Twilio** | SMS (largely unused) |
| Accommodation / catering API (`accomodation-api.38nguk.in`) | Room and day-wise menu on the participant dashboard. **Points to the Game 38 domain.** |
| Digital certificate API (`digicert-api.38nguk.in`) | Certificates. **Points to the Game 38 domain.** |
| `api64.ipify.org` | Looks up the server IP on **every** login |
| Super Admin project (same DB) | Writes the sport registration channel and other super-admin settings |

---

## 15. Core data model

| Table | Role |
|---|---|
| `users` | Every login, for all levels |
| `sai_module_master_profile` | Which module a module user belongs to |
| `sai_module_user_permission` | Scope rows: type × sport × state × gender |
| `user_category_type` / `user_category_sub_type` | Participant type masters |
| `nsrs_ref_sport_name` | Sport master (`tsr_sport_id`) |
| `nsrs_ref_sports_list` | Event master (`nsrs_game_event_id`, gender, team or individual) |
| `nsrs_state_list` / `ref_state` / `ref_city` | Geography |
| `registration_overall_quota` | Overall athlete quota plus all staff/official quotas |
| `registration_state_wise_quota` | Athlete quota per state |
| `sport_athlete_registration_channel` | NSF / SOA / Both per sport |
| **`registration_process_data`** | **The registration record.** Personal data, documents, kit, events (JSON in `event_details`), workflow flags. About 150 columns. |
| `registration_review_logs` | NSF ↔ SOA audit trail |
| `athlete_profile_audit_logs` | Field-level changes from the Game 37/38 comparison |
| `nsrs_capture_data` | Captured (accepted) participants; downstream modules read from here |
| `player_profile`, `individual_profile`, `*_profile` | Per-type profile tables created at capture |
| `accred_capture_data`, `accred_*` | Accreditation |
| `accm_*`, `travel_*`, `vehicle_*`, `sports_inventory_*`, `sports_kit_issue*`, `medal_roastering` | Operational modules |
| `ticket_masters` / `ticket_replies` | Grievances |
| `system_settings` | Key/value flags (for example `athlete_registration_mode`) |

The staging database also holds many tables from **other products and earlier games** (tournament scoring, attendance, catering, `users_copy`, `users_32_1_25`…). These are not part of GMS and should not be carried over.

---

## 16. Admin-controlled settings

| Setting | Where it lives | Effect |
|---|---|---|
| Sport registration channel | `sport_athlete_registration_channel` (Super Admin project) | Which panel can enter athletes per sport; two-step review or direct |
| Athlete registration mode | `system_settings.athlete_registration_mode` | Event-list behaviour on the NSF and SOA panels |
| Registration window | `.env` `REGISTRATION_START_DATE` / `END_DATE` (defaults 1 Oct to 15 Nov 2026) | Used **only by dashboard analytics**. It does **not** block registration. |
| Quotas | Event Admin screens | As in §9 |
| Quota status | enable / disable per row | A disabled overall row blocks state allocation |
| API rate limit | 60 requests/min per user or IP; turned off when `STRESS_TEST=true` | API protection |

---

## 17. Deployment and operations

- **CI/CD:** Jenkins (agent `39ngml-staging`) checks out `server_testing_env`, copies a secret `.env`, builds a Docker image, pushes it to AWS ECR (ap-south-1), and redeploys containers `39ngml_gms_uat1` and `uat2`.
- **Two containers share one storage volume.** Sessions and cache are **file-based**, so a user can lose their session if the load balancer switches containers.
- **Scheduler:** only `database:backup` runs (daily). There are no queue workers, because the queue is `sync`.
- **Logs:** custom channels (login, quota system, sync, registration delete, Aadhaar submission).
- **Tests:** a small set of feature tests (NSF/SOA workflow, OTP, logo voting), one unit test (profile comparison) and k6 load scripts (`tests/load`). There is no meaningful automated coverage of quota or capture.

---

## 18. Gaps, risks and lessons for the new GMS

### 18.1 Security issues found (fix in the current system now; design out of the new one)

| Severity | Finding |
|---|---|
| **Critical** | `GET /bulk-delete-all-registrations` has **no authentication**. Anyone who opens the URL **deletes every registration**, with its Aadhaar, accreditation, capture and profile data. |
| **Critical** | `/search-aadhaar`, `/export`, `/export/general-volunteers`, `/dowload_excel`, `/total_count` and `/all_aadhaar_verification` have **no authentication** and expose personal and Aadhaar-linked data. |
| High | Medal tally write routes (`/add-mdl`, `/mdl-add`, `/edit-mdl`, `/del-mdl/{id}`) have no authentication. Nor do the dummy-data upload and the test-email routes. |
| High | Passwords are kept in **readable form** in `password_show` (users and registrations) and in reversible encrypted form in `encrypted_password`. |
| Medium | Authorization depends on hard-coded numbers (`main_category`, `user_level`, module IDs) and is checked per route group. There is no central role/permission model. |

### 18.2 Functional and design lessons

1. **One registration record, explicit status.** Today the workflow is spread over 6+ flags (`nsf_submit_status`, `soa_submit_status`, `soa_review_status`, `final_submit_status`, `is_captured`, `freeze_status`) and computed in code. Use one `status` field with a defined state machine and an audit trail.
2. **Two near-duplicate panels.** NSF and SOA are separate controllers (`UserManagementController` about 5.6k lines, `SsaUserController` about 7.9k lines) with copied logic. Build one registration engine and treat NSF/SOA as *channels* with configurable rights.
3. **Quota model.** Athlete and staff quotas share one table and are told apart by magic numbers. `max_quota` and `max_quota_soa` live in one row. Model quota as **(participant type, scope: sport/event/gender/state, channel) → limit**, and enforce it atomically.
4. **Configurable workflow per sport.** The channel switch (NSF / SOA / Both) is a good idea. Make it first-class: approver chain, kit requirements and deadlines per sport.
5. **Registration window** is not enforced. Add open and close dates per channel or type, with Event Admin overrides.
6. **Participant type master.** Clean it up (see §5.2 note). Keep registrable types and accreditation-only types separate, but on one model.
7. **Capture = account creation.** Accounts are created only at capture and credentials are emailed. Consider invitation links or OTP login instead of generated passwords.
8. **Hard-coded previous-games domains** (`38nguk.in`) for accommodation and certificates. Move every external endpoint to configuration.
9. **Infrastructure:** use a real queue (emails, PDF and certificate generation, bulk imports); shared sessions and cache (Redis); object storage (S3) for documents instead of a local volume; no per-login call to ipify.
10. **Data hygiene:** test rows in masters (sports such as "testing", "testinghemvant", "Golf1"); foreign tables in the same database; Game 37/38 data reached through live DB links. Plan a clean schema plus a one-time import.
11. **Tests:** quota rules, workflow transitions and capture need automated tests before go-live.

---

## 19. Open questions for the PO

1. **Channel policy for production:** should athletes for a given sport go through NSF, SOA or both? Staging today is "NSF only" for every sport.
2. **Who approves what?** Is SOA approval of NSF entries still required? Should GTCC have its own approve/reject step, or is "capture" enough?
3. **Quota authority:** may NSF or SOA users change state-wise quota themselves (today they can), or only GTCC?
4. **Reserve quota:** how should reserves be used? Today they are stored but not used in nomination logic.
5. **Registration deadlines:** hard close per channel or type? Is there a grace period for corrections after the close?
6. **Account creation timing:** at capture (today), at final submit, or at document verification?
7. **Aadhaar:** is Aadhaar mandatory for all athlete types? What is the fallback for participants without Aadhaar? Which Aadhaar data may we store (masked number only)?
8. **History reuse:** should Game 37/38 data be imported once into the new GMS, or keep live lookups?
9. **Scope of operations modules:** which of accommodation, travel, catering, kit, medal ceremony and volunteers are in scope for the new GMS release, and which are handled by separate products?
10. **Super Admin project:** merge it into the new GMS or keep it separate?

---

## 20. Glossary

| Term | Meaning |
|---|---|
| **GTCC** | Games Technical Conduct Committee, the organiser. "Event Admin" in the system. |
| **NSF** | National Sports Federation. Registers by **sport**. |
| **SOA / SSA** | State Olympic Association / State Sports Association. Registers by **state**. |
| **CDM / DCDM** | Chef de Mission / Deputy CDM, the head of a state contingent |
| **DoC** | Director of Competition (sub-type 54, internally "competition manager") |
| **SSV / GV** | Sport-Specific Volunteer / General Volunteer |
| **FA** | Functional Area (volunteer department) |
| **TSR sport ID** | The sport identifier used across tables (`tsr_sport_id`) |
| **Capture** | GTCC's final acceptance of a participant. It creates the account and the downstream records. |
| **Freeze / NSRS** | Legacy sync from an external registration system |
| **Final submit** | The entry has reached GTCC (`final_submit_status=1`) |
| **Kit size** | Blazer *or* Track Suit size assigned by SOA before approval |
