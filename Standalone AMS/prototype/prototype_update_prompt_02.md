# Prototype update 02: Flow 1 training creation (2026-11-26)

**SUPERSEDED by `prototype_update_prompt_03.md`. Do not paste: its private-rehab rules are out of date.**

Paste into the chat that built the prototype, after update 01. If update 01 was not applied, apply it first.
Based on `../flow1_training_creation_dev_spec.md`; includes its defaults, which PM has not yet confirmed. Private masking here is visual only, not a test of real security.

---

Update the existing AMS prototype for training creation. **Do not change** anything not listed: medical case, Return Plan, Physio proposals, availability and "Unfit (derived)" attendance, readiness board, Hooper, RPE, rosters, venues, styling, demo clock. Reuse existing components. These rules replace any conflicting earlier ones. Do not add any Guardian role, view or notice.

**1. Roles and types**
- Add two roles with personas: **Psychologist** (Dr. Kavya Nair) and **S&C Coach** (Vikram Singh), each with the shared Calendar home and a Today rail (today's sessions, unmarked attendance).
- Add session type **Psychology** with its own colour. Only the Psychologist can create it.

**2. Everyone on staff can create**
- Admin, Coach, S&C Coach, Medic, Physio, Psychologist and Team Manager can create programmes and sessions (all types except Psychology), including drag-to-create. Athletes stay view-only.
- With multiple roles, items belong to the role that created them or was assigned; views show only the active role. Clash checks cover the person across all roles.
- Any assigned supervisor can mark attendance, add notes and set Not Conducted. Admin can too, except on private sessions.
- Programme edit, participants and collaborators: owner and Admin. Session or series edit/cancel/delete: its creator, programme owner, Admin (except private).
- Recording leave stays Admin and Coach; approval stays Admin.

**3. Staff session views**
- Replace the "Only mine" filter with tabs on Calendar: **Assigned to me** (I supervise), **Created by me**, **Involved** (in a programme I own or collaborate on, and in neither other tab), **Organisation** (all, read-only unless permissions allow). Default: Assigned to me. A session in both of the first two appears in both with badges. Athlete calendar is unchanged.

**4. Collaborators**
- Programme page: owner or Admin adds/removes collaborators (any staff). They add sessions using programme athletes only and edit only their own. Removal keeps their sessions, managed by the owner. Every session belongs to a programme.

**5. Private sessions**
- Automatically private, with no toggle: every Psychology session, and any Recovery session created in the Medic or Physio role. Supervisors: Psychologists only for Psychology; Medics or Physios only for private rehab.
- Details visible only to the session's supervisors and athletes; athletes never see each other. Everyone else, **including Admin, coaches, programme owner and collaborators**, sees only a lock block "Unavailable" with athlete and time: no title, type, programme, venue, supervisor, notes, attendance or audit detail. It cannot be opened, edited or dragged.
- Apply this through one shared access function used by calendar, drawer, programme and roster pages, athlete profile, search, command palette, filters, counts, dashboards, notifications and clash messages.
- Clash text: "Athlete is unavailable", "Venue is booked", "Supervisor is unavailable". Recording leave never lists private sessions.
- Exclude private sessions from all attendance %, hours, rankings, summaries and "unmarked" widgets seen by others. Athletes and supervisors see private records in a separate list. Notifications show no private type or title.
- Programmes owned in the Psychologist role are visible only to owner, collaborators and their athletes. If a private session has no supervisor, Admin can assign an eligible one without seeing details.

**6. Rules**
- Programme: name unique per sport; end not before start; cannot be wholly in the past. Upcoming: edit, cancel, or permanently delete (keep audit). Ongoing: no cancel/delete; extend, or shorten only to the last session with attendance or Not Conducted. Completed/Cancelled are final, but attendance stays correctable.
- Sessions: edit, cancel, delete only while Upcoming. Marking only when Ongoing or Completed, and it never closes. Stopping a series keeps existing sessions.
- Removing a programme athlete affects Upcoming sessions only; added athletes join from the next Upcoming session.
- **Mark all Present** changes only Not Marked rows. Leave recorded or approved after attendance was marked lists the affected sessions and asks for confirmation.
- Remind supervisors of Not Marked 30 minutes after end and next morning (demo clock).
- Attendance % = Present / (Present + Missed). Engagement % = (Present + Excused) / (Present + Missed + Excused). Show "—" for a zero denominator.

**7. Demo data**
Seed: a coach's programme with the S&C Coach as collaborator; a programme and session each from S&C, Physio and Psychologist; one private Psychology session and one private rehab session today for athletes who also have normal sessions; one athlete-overlap warning against a private session; data in all three personal tabs.

**Check before finishing:** as Admin and as Coach, no private title or type appears anywhere, including search, hover, notifications and dashboards. A non-Psychologist cannot choose Psychology.
