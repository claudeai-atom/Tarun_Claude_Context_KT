# Book&Play V3 — Requirements

Supersedes the Slot Management portions of `Book&Play V2(Tarun).md` (in the
claude-context repo, `bms-slot-management-research/`). Being rewritten section by
section against everything decided since V2. This pass covers **2.1 Admin — Slot
Creation** only. Slot Edit, Disable/Delete, End User, Venue Manager, and Super Admin
sections carry over unchanged from V2 for now and will be rewritten in later passes.

## What changed from V2 (read this before diffing against the old doc)

1. **Price/capacity no longer come from VMS.** V2's pricing hierarchy said "zone price
   (from VMS) → facility price (from VMS)" and capped slot capacity at "zone.capacity
   provided by VMS." This is corrected: **VMS/FMS owns only Cluster, Venue, Facility,
   Zone entities and their geo-location** — never capacity, price, or availability.
   Those are BMS-native end to end. The only thing legitimately inherited from
   VMS/FMS is a Facility's sport/facility-type metadata.
2. **Booking Mode is new.** Per-day and subscription booking are no longer separate
   flows/inventories — they're one `slot_group` with a `booking_mode` field
   (Per-Day only / Subscription only / Both) sharing one capacity pool.
3. **Multi-day, multi-time-block creation replaces one-day-at-a-time.** V1/V2 allowed
   only a single continuous time range per day and no weekday-pattern selection. Both
   are now first-class creation inputs.
4. **Setup-status visibility is new.** Creation now shows a Facility × Zone
   configuration matrix at venue entry instead of a blind re-run of the wizard.
5. **Stacking a new date-range onto an already-configured zone is now explicit
   creation-flow behavior**, not just an edit-time concern.

---

## 2.1 Admin — Slot Creation

### Scope & data ownership

**Scope:** Booking-Admin creates *slots only* — date range, day pattern, time blocks,
interval, buffer, capacity, price, booking mode — for a Zone that already exists in
VMS. Admin cannot create/edit Venue, Facility, or Zone entities from BMS; those are
VMS-owned and BMS only consumes them (list + sport/facility-type metadata).

**Data ownership (corrected):**

| Owned by VMS/FMS | Owned by BMS |
|---|---|
| Cluster, Venue, Facility, Zone identity | `slot_group`, `slot` |
| Geo-location | Capacity, price, availability |
| Sport / facility-type metadata | Booking Mode, day pattern, time blocks |
| — | Venue-level / zone-level BMS default templates |

BMS must never present a capacity, price, or availability field as "pulled from VMS."
Where VMS data changes (zone disabled, facility disabled, etc.), BMS reacts via the
event contract in §2.1.6 of the V2 doc (unchanged) — but never sources capacity/price
values from those events, only disable/enable triggers.

### Data model additions for creation

- `slot_group`: `id, zone_id, start_date, end_date, never_end (bool), day_set
  (multi-select: Mon..Sun or "all"), time_blocks[] (start, end — one or more per
  day_set), interval, buffer, booking_mode (per_day | subscription | both),
  price_per_day, price_subscription, capacity, created_by, updated_at, version`.
- `bms_default_template`: `id, scope (venue | zone), scope_id, capacity, price,
  buffer, interval, created_by`. BMS-native only — never populated from VMS.
- `slot`: unchanged from V2 (child instance per date, references `slot_group`).

### 2.1.1 Slot Creation Requirements

| Feature | Description | User Story / Acceptance Criteria |
|---|---|---|
| Zone selection | Admin selects Zone from VMS-provided list (Cluster → Venue → Facility → Zone). Sport/facility-type shown read-only, inherited from VMS. | **AC:** Zone list reflects live VMS data; selecting a zone with no BMS template yet shows capacity/price fields blank (see Template Defaulting below), never pre-filled from VMS. |
| Facility × Zone setup-status matrix | On entering Create Slot for a Venue, show a grid of all Facility × Zone combinations with status: Not configured / Partially configured / Configured. Default target for a new creation pass = **unconfigured combinations only**; touching an already-configured combination requires explicit opt-in and then routes through edit-time guardrails (not create-time). | **AC:** Given Venue V1 with F1-Z1 and F2-Z1 already configured and F1-Z2, F2-Z2, F3-Z1/Z2 not configured, opening Create Slot for V1 shows the matrix and pre-selects only the five unconfigured combos as the creation target. **AC:** Selecting an already-Configured combo shows a warning and routes that combo into the edit flow instead of allowing a duplicate create. |
| Multi-day pattern selection | Single action selects one or more days of week (checkboxes, or "apply to all days") for the `slot_group`, using one `day_set`. Day-inconsistency (e.g. Monday only, no Tuesday) remains allowed **only** when Booking Mode = Per-Day only. | **AC:** Selecting Mon+Wed+Fri and one time block generates identical time-block slots on all three days in Preview. **AC:** If Booking Mode is Subscription or Both, the selected `day_set` becomes the binding recurrence pattern and cannot later silently gain/drop days without the mode-change guard (see V2 doc §C.5/C.9). |
| Multiple time blocks per day | Admin can define more than one time range per selected day (e.g. 09:00–14:00 and 16:00–21:00) in a single creation action. | **AC:** Two non-overlapping time blocks on the same day both generate their own slot instances in Preview. **AC:** Two time blocks that overlap within the same creation action are blocked with an inline error before Preview (see Validation rules). |
| Date range / never-end | Admin sets start date + end date, or marks the group Never-End (null end date). | **AC:** Never-End groups don't trigger expiry logic; dated groups send an admin reminder 7 days before `end_date`. |
| Stacking a new date-range onto an already-configured zone | Admin can add a new `slot_group` with a new start/end date range to a Facility/Zone that already has slots configured, without needing to edit or extend the existing group — as long as the new range doesn't clash with the existing one's day/time pattern. | **AC:** Given F1-Z1 has slots configured through 2026-08-31, admin creating a new group for F1-Z1 starting 2026-09-01 succeeds without touching the prior group. **AC:** A stacked range whose dates overlap an existing group's dates *and* shares day/time overlap is blocked by the standard no-overlap rule (below) — stacking doesn't bypass overlap validation, it only removes the need to extend/edit the prior group when there's no actual clash. |
| Interval & buffer | Admin sets sub-slot interval (e.g. 1 hour) and buffer time between slots, applied per time block. | **AC:** Given a time block 08:00–12:00 with 1-hour interval, Preview shows 4 slots/day for each selected day. |
| Booking Mode | Admin sets `booking_mode`: Per-Day only / Subscription only / Both. Governs pricing requirements and recurrence enforcement below. | **AC:** Per-Day only skips day-pattern-consistency validation entirely. Subscription/Both require the `day_set` to be treated as a binding pattern. |
| Pricing — Per-Day only | Admin sets price per day (can vary by day, e.g. weekday vs weekend), per time block if desired. | **AC:** Price ≥ 0; zero allowed only as an explicit "free slot" toggle, not a blank field. |
| Pricing — Subscription or Both | Admin must set **one flat subscription price** covering the entire day pattern — the system does not average or sum per-day prices. If Both, per-day price fields remain separate and apply only to per-day purchases against the shared capacity pool. | **AC:** Given Mon (₹500) + Fri (₹700) selected under Both, Save is blocked until the admin enters a single `price_subscription` value; per-day prices for Mon/Fri remain independently editable and unaffected by the subscription price. **AC:** Attempting to save Subscription-only or Both without `price_subscription` set shows inline error "Subscription price required." |
| Capacity & price template defaulting (BMS-native) | Capacity/price/buffer/interval fields default from a `bms_default_template` scoped to the Zone, falling back to the Venue-level template, falling back to blank. Templates are BMS objects the admin sets explicitly — never inferred from VMS. On save, if no template exists yet for that Zone/Venue, prompt the admin to optionally save the entered values as a new template. | **AC:** First-ever zone configured in a venue: capacity/price fields start blank, no default source exists; on successful save, admin is prompted "Save these as the default for this venue?" **AC:** Second zone in the same venue: fields pre-fill from the venue template if the admin hasn't set a zone-specific one; admin can override per zone. **AC:** Capacity has no VMS-side ceiling — it's bounded only by BMS's own template/policy, if the admin has set one. |
| No-Overlap Enforcement (zone-level, buffer-included) | For any new slot instance and buffer `b`, block if it overlaps an existing slot in the same zone considering buffer, across **all** time blocks and days in the current creation action, not just against previously-saved slots. | **AC:** Creating 10:00–11:00 with 15m buffer conflicts with an existing 10:05–11:05 slot; Preview flags it with the conflicting slot's ID and time. **AC:** Within one creation action, two user-defined time blocks that overlap each other are also caught (see Multiple time blocks row) before checking against saved data. |
| Preview / dry-run before Save | Every creation action (single or bulk) must render a Preview listing every slot instance to be created, with conflicts highlighted inline, before Save is enabled. | **AC:** Preview count must exactly match what Save creates. Conflicts block Save unless resolved or force-created with override permission. |
| Conflict resolution options | When Preview shows conflicts, admin chooses: remove conflicting instances only / shift the range to the next non-conflicting slot / force-create (requires override permission, logged) / cancel. | **AC:** "Create non-conflicting only" creates exactly the non-conflicting subset and shows a summary toast (e.g. "Created 11, Skipped 1 — collision with Slot 123"). |
| Bulk creation across facilities/zones | Admin can apply one day/time/price/capacity pattern to multiple selected Zones (e.g. all unconfigured zones in the setup-status matrix) in one action, with dry-run and partial success reporting. | **AC:** Bulk action against 5 zones returns a per-zone summary (created/skipped/reason); failures in one zone don't block others. Jobs over a size threshold run as background tasks with status polling. |
| Audit logging | Every creation action (single or bulk) is logged immutably: actor, timestamp, target zone(s), resulting slot count, template usage. | **AC:** Audit entry for a creation action is visible from the resulting slot group's detail view. |

### 2.1.2 Validation & edge-case rules

- **No-Overlap Rule (zone-level, buffer-included):** for new slot `S = [s, e)` with
  buffer `b`, no existing slot `S'` in the same zone may fail
  `not (S.end + b ≤ S'.start OR S.start ≥ S'.end + b)`. Applies across saved data
  *and* other blocks/days being created in the same action.
- **Capacity rule:** capacity ≥ 1. No upper bound sourced from VMS; bounded only by
  an optional BMS-native template/policy the admin has set.
- **Price rule:** price ≥ 0, numeric. Zero requires an explicit "free" toggle, not a
  blank/omitted field.
- **Subscription pricing rule:** Booking Mode = Subscription or Both requires a
  single flat `price_subscription`; per-day prices are never averaged/summed to
  derive it.
- **Day-pattern rule:** Booking Mode = Per-Day only permits day-of-week gaps
  (e.g. Monday configured, Tuesday not) with no validation. Subscription/Both treat
  the selected `day_set` as binding — no gap validation is needed because the set
  itself defines the pattern, but any later attempt to shrink the `day_set` on an
  active-subscriber group routes through the edit-time mode-change guard, not
  creation.
- **Date rule:** `end_date ≥ start_date` unless Never-End. Zone selection is
  mandatory. `buffer ≥ 0`, `interval > 0`.
- **Template rule:** templates are optional and BMS-native; absence of a template is
  a valid state (blank fields), not an error — except that Save still requires the
  admin to have entered capacity/price manually in that case.
- **Setup-status rule:** creation targeting an already-Configured Facility/Zone combo
  is blocked from the create-time matrix flow; must go through Edit instead.
- **Stacking rule:** a new date-range for an already-configured zone is allowed
  without touching the prior `slot_group`, provided it doesn't fail the No-Overlap
  Rule against that prior group.

### 2.1.3 Example acceptance criteria (Gherkin)

```
Feature: Subscription requires a single flat price
  Scenario: Admin enables Both mode with differing per-day prices
    Given Zone Z1 has Monday priced ₹500 and Friday priced ₹700 selected as day_set
    And Booking Mode is set to "Both"
    When Admin attempts to Save without entering a subscription price
    Then Save is blocked with "Subscription price required"
    And per-day prices for Monday and Friday remain independently valid for per-day purchases

Feature: Setup-status matrix targets unconfigured combinations by default
  Scenario: Partial venue configuration
    Given Venue V1 has F1-Z1 and F2-Z1 already configured
    And F1-Z2, F2-Z2, F3-Z1, F3-Z2 are not configured
    When Admin opens Create Slot for V1
    Then the Facility x Zone matrix is shown
    And the creation target defaults to the 4 unconfigured combinations only

Feature: Multi-block overlap caught within one creation action
  Scenario: Two time blocks on the same day overlap
    Given Admin defines Block A 08:00-12:00 and Block B 11:00-14:00 for Monday
    When Admin proceeds to Preview
    Then an inline error is shown before Preview renders
    And Save remains disabled until the overlap is resolved

Feature: Stacking a new range onto a configured zone
  Scenario: No date overlap with existing group
    Given F1-Z1 has a slot_group configured through 2026-08-31
    When Admin creates a new slot_group for F1-Z1 starting 2026-09-01
    Then the new group is created without modifying the existing group
```

### 2.1.4 Checklist — Slot Creation requirements

- [ ] Zone selection from live VMS list; sport/facility-type shown read-only
- [ ] Facility × Zone setup-status matrix at venue entry; defaults to unconfigured targets
- [ ] Multi-day pattern selection (day_set) in one action
- [ ] Multiple time blocks per day, validated against each other pre-Preview
- [ ] Date range or Never-End; 7-day expiry reminder
- [ ] Stacking a new date range onto an already-configured zone without editing the prior group
- [ ] Interval & buffer per time block
- [ ] Booking Mode field (Per-Day / Subscription / Both)
- [ ] Flat subscription price enforced when mode is Subscription/Both; per-day prices independent
- [ ] BMS-native template defaulting (zone → venue → blank), never sourced from VMS
- [ ] Capacity has no VMS-sourced ceiling
- [ ] No-overlap enforcement (buffer-included) across saved data and same-action blocks
- [ ] Preview/dry-run mandatory before Save, exact-count guarantee
- [ ] Conflict resolution: remove-conflicting / shift / force-override (permissioned, logged) / cancel
- [ ] Bulk creation across multiple zones with dry-run + partial success reporting
- [ ] Immutable audit log per creation action

---

## 2.1 Admin — Slot Edit & Delete

This is the highest-risk surface in the system: every edit or delete on a
`slot_group` can silently invalidate live commitments — per-day bookings, active
subscriptions, and (under Both mode) the shared capacity pool between them. The
structure below exists specifically to make every downstream effect visible to the
admin *before* anything is committed, never after.

### Decisions locked in for this section

1. **Subscription snapshot at purchase.** A subscriber's price, day pattern, and time
   are frozen at purchase time in a `subscription_snapshot`. Live edits to the parent
   `slot_group` never retroactively change what an active subscriber already
   committed to — this extends the existing booking-immutability principle from
   Creation to subscriptions.
2. **Impact is rolled up per subscriber, not per occurrence.** An edit/disable/delete
   that touches a subscription's future dates produces **one** impacted-commitment
   record for that subscriber covering their entire remaining commitment — not one
   row per future date.
3. **Blackout/maintenance dates get no automatic compensation rule.** A blackout that
   falls inside an active subscriber's pattern routes through the same Impact
   Handling flow (refund/reschedule/skip/mixed) as any other disable action, decided
   per case — there is no default auto-extend or auto-refund.
4. **Shrinking a day_set or downgrading Booking Mode is blocked until resolved.** An
   edit that would remove a day (or drop Subscription/Both down to Per-Day only)
   while active subscribers still reference the group being removed is rejected
   outright until Impact Handling has been run for every affected subscriber — the
   edit cannot save partially and orphan someone mid-action.
5. **"Skip / keep existing" is only valid for Disable, not Delete or end-date
   truncation.** Disable leaves the slot instance in existence (just unbookable), so
   "do nothing, existing booking stands" is coherent. Delete and shortening an
   `end_date` past a committed date physically remove the instance — there is nothing
   left to "keep," so only Refund, Reschedule, or Mixed apply.

### Data model additions for Edit/Delete

- `subscription_snapshot` (id, subscription_id, slot_group_id, price_subscription,
  day_set, time_blocks, captured_at) — immutable once written.
- `slot` gains `overrides` (bool) for single-instance edits that diverge from the
  parent `slot_group` (holiday exception pattern from failure-mode-flows.md #4).
- `conflict_management` (parent): `id, slot_group_id, trigger_action (edit | disable
  | delete | vms_event), status (initiated | in_progress | partially_resolved |
  closed), action_type (refund | reschedule | skip | mixed), resolved_count,
  total_count, last_updated_at`.
- `conflict_impacted_commitments` (child, one row per **subscriber or per-day
  booking**, not per date): `id, conflict_id, commitment_type (per_day_booking |
  subscription), booking_id | subscription_id, user_id, admin_action (refund |
  reschedule | skip | refund_reschedule), refund_status, reschedule_status,
  commitment_status (active | cancelled | moved | expired), notification_status,
  final_status, refund_reference_id, admin_note, last_updated_by, last_updated_at`.
  `skip` is only a legal `admin_action` when `trigger_action = disable`.
- `conflict_commitment_status_log` — append-only transition log per commitment
  (previous_status, new_status, action, performed_by, performed_at), same shape as
  the audit trail already specified in Creation.

### 2.1.5 Slot Edit Requirements

| Feature | Description | User Story / Acceptance Criteria |
|---|---|---|
| Attribute edit scope: instance / this-&-future / entire series | Editing any field on a slot occurrence prompts: apply to *this instance only*, *this and future instances*, or *entire series*. | **AC:** "This instance only" creates an `overrides` record on that child `slot` without touching the parent `slot_group`. **AC:** "This and future" splits the series at the effective date — instances before are untouched, instances from that date forward inherit the new value. **AC:** "Entire series" updates the parent and propagates to every non-overridden child. |
| Price edit | Price can be changed per the scope above. Existing bookings and subscription snapshots are never modified by a price edit — it only changes what *new* per-day bookings / *new* subscribers pay going forward. | **AC:** Editing a slot's price does not change the amount already paid or owed by existing confirmed bookings or active subscription snapshots. |
| Capacity edit | New capacity must be ≥ the **committed count** for every future child instance affected — committed count = concurrent per-day bookings + active subscriptions whose pattern claims that date (i.e. the full shared-pool usage under Both, not just per-day bookings). | **AC:** A slot instance with 3 per-day bookings and 2 active subscriptions claiming that date has committed count 5; reducing capacity below 5 is blocked with "Committed count is 5 (3 per-day + 2 subscription) — cannot reduce below this." |
| Time / interval / buffer edit on a booked instance | Time-range changes are blocked on any instance with a live commitment (per-day booking or subscription occurrence). Only price, capacity, and status remain editable without triggering the destructive-change flow. | **AC:** Attempting to change start/end time on an instance with an active commitment is blocked: "This slot has active bookings — time cannot change. Disable and use Impact Handling to move or cancel them first." |
| End date edit (extend) | Extending `end_date` generates new future child instances per the existing pattern; behaves like Creation's stacking case — re-run no-overlap check only against the newly generated range. | **AC:** Extending a Never-ending-eligible or dated group by 30 days creates the 30 days of new instances and validates only those against overlaps. |
| End date edit (shorten) | Shortening `end_date` past dates with live commitments requires Impact Handling before the change is allowed to save — for subscribers whose pattern extends past the new end date, only **Refund** or **Reschedule** are valid (see decision 5); per-day bookings in the removed tail follow the same rule. | **AC:** Shortening an end date that removes 3 booked per-day instances and 1 subscriber whose commitment runs 2 months further triggers Impact Handling for all 4 before the new end date is allowed to save; "skip" is not offered to the subscriber's row. |
| Day_set edit (grow) | Adding a day to an active Subscription/Both group's day_set follows the same activation logic as Creation's sibling-detection flow — new day generates its own instances and is conflict-checked only against that new day. | **AC:** Adding Tuesday to an existing Mon/Wed/Fri group only checks Tuesday for zone/time conflicts; Monday/Wednesday/Friday are untouched. |
| Day_set edit (shrink) / Booking Mode downgrade | Removing a day, or downgrading Booking Mode away from Subscription/Both, is **blocked outright** while any active subscriber's snapshot still references a day/mode being removed — admin must run Impact Handling for every affected subscriber first (decision 4). | **AC:** Attempting to drop Friday from Mon/Wed/Fri while 6 subscribers hold Friday occurrences is rejected with an Impact Summary listing the 6 subscribers and blocking Save until each has `final_status = resolved`. |
| Zone/facility change | Not permitted on an existing `slot_group` (would silently relocate every commitment). Admin must create a new group in the target zone and use Impact Handling (reschedule) to migrate commitments. | **AC:** No UI path exists to change a `slot_group`'s zone after creation. |
| Concurrency control | Same optimistic-locking model as Creation: `version`/`updated_at` on `slot_group`. Conflicting concurrent edits return 409 with a field-level diff; UI offers merge or overwrite (overwrite is logged). | **AC:** Admin B saving a stale copy after Admin A's edit sees "Changed by Raj at 11:03" with a diff, and must merge or explicitly overwrite. |
| Template edit is a separate, explicit action | Editing a `slot_group`'s price/capacity never silently updates the `bms_default_template` it was created from. Updating the template is its own deliberate action ("Update venue/zone default") so future creates aren't retroactively changed by an unrelated edit. | **AC:** Editing Zone Z1's price does not change the venue-level template used when creating Zone Z2 next. |

### 2.1.6 Slot Disable Requirements

| Feature | Description | User Story / Acceptance Criteria |
|---|---|---|
| Disable | Toggles a `slot_group` (or a single child instance) to Disabled. Blocks new bookings/subscription purchases; existing commitments are untouched **unless** the admin runs Impact Handling. | **AC:** Disabling with zero live commitments requires no further action. Disabling with any live commitment opens the Impact Summary automatically. |
| Impact Summary on disable | Shows: # per-day bookings affected, # subscriptions affected (subscriber count, not occurrence count), estimated refund total, list of impacted commitments. Offers the four paths: Refund Only / Reschedule Only / Skip (keep existing) / Mixed. | **AC:** Impact Summary for a disabled group with 4 per-day bookings and 2 subscriptions shows 6 impacted-commitment rows total (not 6 + N future occurrences). |
| Alternate slot / migration | Admin defines a migration window; affected users (per-day or subscription) can choose an alternate slot within the **same facility**. For subscriptions, migration moves the whole remaining commitment to the new group, not one occurrence at a time. Unclaimed commitments auto-refund when the window closes. | **AC:** A subscriber offered migration who accepts is moved as one unit — a new `subscription_snapshot` is created against the target group and the old one is closed. |
| Re-enable | Re-enabling a disabled group does **not** auto-restore blocked new bookings for instances that already passed, and does not retroactively resurrect commitments that were refunded/rescheduled during the disable window. | **AC:** Re-enabling a group only opens it for *new* bookings going forward. |

### 2.1.7 Slot Delete Requirements

| Feature | Description | User Story / Acceptance Criteria |
|---|---|---|
| Standard delete | Allowed only if committed count is zero across every child instance — no per-day bookings and no active subscriptions referencing the group, past or future. | **AC:** Delete is disabled (button greyed) for any group with committed count > 0, with tooltip "12 active commitments — disable instead." |
| Delete with cascade cancellation (elevated) | Requires override permission and typed confirmation ("TYPE DELETE"). Atomically runs Impact Handling (Refund or Reschedule only — no Skip, per decision 5) for every live commitment as part of the same transaction, then deletes. | **AC:** Deleting a group with 5 per-day bookings and 3 subscriptions via cascade requires typing DELETE, then produces 8 impacted-commitment records all resolved to refund or reschedule before the group is actually removed. |
| Soft delete / archive | A group with zero live commitments is archived (soft-deleted), not hard-removed — preserved for audit/compliance, hidden from active admin lists. | **AC:** An archived group no longer appears in Create/Edit lists but is retrievable via audit history. |
| Bulk delete | Same rules per-group, run as a batch with dry-run + partial success reporting, consistent with Creation's bulk pattern. | **AC:** Bulk delete across 20 groups reports "14 deleted, 6 blocked (committed count > 0)" with a list of the 6. |

### 2.1.8 Impact Map — what's affected by each action

| Action | Per-day bookings | Active subscriptions | Shared-pool cross-impact (Both mode) | Templates | Impact Handling required? | Skip available? |
|---|---|---|---|---|---|---|
| Edit price (this instance) | Unaffected (immutable to existing) | Unaffected (snapshot) | No — only future purchases see new price | No (separate action) | No | — |
| Edit price (this-&-future / series) | Unaffected for already-booked | Unaffected (snapshot) | No | No | No | — |
| Edit capacity down | Blocked if below committed count | Blocked if below committed count | Yes — committed count is the *sum* of both | No | Only if reduction is forced below existing committed count (not allowed by default) | N/A |
| Edit time/interval/buffer | Blocked on booked instances | Blocked on committed instances | Yes — either side blocks the edit | No | If forced: yes | Not applicable (time is destructive, not a keep-state) |
| Extend end date | None (additive) | None (additive) | No | No | No | — |
| Shorten end date past commitments | Yes, for removed-tail bookings | Yes, for subscribers whose pattern runs past new end date | Yes | No | Yes | No (decision 5) |
| Grow day_set | None on existing days | None on existing days | No | No | No | — |
| Shrink day_set | Yes, for bookings on removed days | Yes, for subscribers holding removed days | Yes | No | Yes — blocks save until resolved | No (decision 4 — must resolve, not skip) |
| Downgrade Booking Mode | N/A | Yes, for all active subscribers | Yes | No | Yes — blocks save until resolved | No |
| Disable | Yes, if any exist | Yes, if any exist | Yes | No | Only if commitments exist | Yes |
| Re-enable | None retroactive | None retroactive | No | No | No | — |
| Delete (standard) | Blocked if any exist | Blocked if any exist | N/A | No | N/A (must be zero already) | — |
| Delete (cascade, elevated) | Yes, all resolved | Yes, all resolved | Yes | No | Yes, atomic with delete | No (decision 5) |
| VMS zone_disabled event | Yes | Yes | Yes | No | Yes (same as admin-initiated disable) | Yes (event behaves like Disable) |

### 2.1.9 Validation & edge-case rules

- **Booking/subscription immutability:** price/time/capacity changes never retroactively
  alter an existing confirmed per-day booking or an active `subscription_snapshot`.
  Any change that would do so is rejected unless routed through Impact Handling.
- **Committed-count rule (capacity):** `new_capacity ≥ max(per_day_bookings +
  active_subscriptions_claiming_date)` across every future child instance touched by
  the edit. This is the Both-mode-aware replacement for V2's simple "capacity ≥
  booked_count" rule.
- **Destructive time/zone edit rule:** any instance with committed count > 0 cannot
  have its time range or zone changed directly; must go through Disable +
  Impact Handling (reschedule) or a brand-new group + migration.
- **Day_set/Booking-Mode shrink rule:** blocked outright (not just warned) until every
  affected subscriber's impacted-commitment row reaches `final_status = resolved`.
- **Skip legality rule:** `admin_action = skip` is only valid when `trigger_action =
  disable` (or a VMS-originated disable-equivalent event). Delete and end-date
  truncation never offer Skip.
- **Delete gate:** hard delete requires committed count = 0 for every child instance;
  cascade delete is the only path when commitments exist, and always requires
  elevated permission + typed confirmation.
- **Concurrency:** every edit/disable/delete checks `version` optimistic-lock;
  mismatch returns 409 with field-level diff before any write occurs.
- **Blackout dates:** produce no automatic compensation; they enter the same Impact
  Handling flow as a disable, scoped to just the blacked-out date(s), decided
  per case by the admin (decision 3).
- **Template independence:** no edit action writes to `bms_default_template`
  implicitly; template updates are a distinct, explicitly-labeled action.
- **Migration window rule:** unclaimed commitments (per-day or subscription) at
  migration-window close auto-refund; for subscriptions this refunds the unused
  remaining portion, not the full historical payment.
- **Audit rule:** every edit/disable/delete — and every resulting Impact Handling
  transition — is logged immutably via `conflict_commitment_status_log`, independent
  of the base slot audit log from Creation.

### 2.1.10 Example acceptance criteria (Gherkin)

```
Feature: Subscription snapshot is immune to live price edits
  Scenario: Admin edits price after a subscriber has already purchased
    Given Subscriber S holds an active subscription_snapshot at price_subscription = 2000
    When Admin edits the slot_group's price_subscription to 2500
    Then Subscriber S continues to be billed/renewed at 2000
    And only new subscribers purchasing after the edit see 2500

Feature: Impact is rolled up per subscriber
  Scenario: Disabling a group with one subscriber holding 8 remaining occurrences
    Given Subscriber S has 8 remaining future occurrences under one subscription
    When Admin disables the slot_group
    Then exactly 1 conflict_impacted_commitments row is created for Subscriber S
    And not 8

Feature: Day_set shrink is blocked until resolved
  Scenario: Removing Friday from an active Mon/Wed/Fri subscription pattern
    Given 6 subscribers hold Friday occurrences in the group's day_set
    When Admin attempts to remove Friday and Save
    Then Save is blocked
    And an Impact Summary lists the 6 subscribers
    And Save remains blocked until all 6 reach final_status = resolved

Feature: Capacity cannot drop below combined committed count
  Scenario: Both-mode instance with mixed commitments
    Given a slot instance has 3 per-day bookings and 2 active subscription occurrences
    When Admin attempts to set capacity to 4
    Then the edit is blocked with "Committed count is 5 — cannot reduce below this"

Feature: Skip is not offered on delete
  Scenario: Cascade-deleting a group with active commitments
    Given a slot_group has 5 per-day bookings and 3 subscriptions
    When Admin performs cascade delete
    Then Impact Handling offers only Refund and Reschedule per commitment
    And Skip is not a selectable action

Feature: Blackout date has no default compensation
  Scenario: A maintenance blackout falls inside an active subscriber's pattern
    Given Subscriber S normally has a Monday occurrence blocked by a blackout date
    When the blackout is applied
    Then the affected occurrence enters Impact Handling for that date only
    And no automatic extension or refund is applied without admin decision
```

### 2.1.11 Checklist — Slot Edit & Delete requirements

- [ ] Attribute edit scope selector: this-instance / this-&-future / entire-series, with override records
- [ ] Price edits never retroactively change existing bookings or subscription snapshots
- [ ] Capacity edits validated against combined committed count (per-day + subscription), not just per-day bookings
- [ ] Time/interval/buffer/zone changes blocked on any instance with live commitments
- [ ] End-date extension re-validates only the newly generated range
- [ ] End-date shortening past commitments requires Impact Handling; Skip not offered
- [ ] Day_set growth conflict-checks only the newly added day(s)
- [ ] Day_set shrink / Booking Mode downgrade blocked outright until all affected subscribers resolved
- [ ] Zone/facility change disallowed on existing groups; new group + migration required
- [ ] Optimistic locking (version/409/diff/merge) on every edit, disable, and delete
- [ ] Template updates are a separate explicit action, never implicit from an edit
- [ ] Disable triggers automatic Impact Summary when live commitments exist; Skip available
- [ ] Migration/alternate-slot moves a subscription as one unit, not per-occurrence
- [ ] Standard delete blocked unless committed count is zero across all child instances
- [ ] Cascade delete requires elevated permission + typed confirmation + atomic Impact Handling (no Skip)
- [ ] Soft-delete/archive preserves audit trail for zero-commitment deletes
- [ ] Bulk delete/disable reports per-group dry-run + partial success
- [ ] Blackout dates route through Impact Handling per date, no automatic compensation
- [ ] Every impacted-commitment row is rolled up per subscriber, not per occurrence
- [ ] Full audit trail (`conflict_commitment_status_log`) for every Impact Handling transition

---

*Next section: 2.2 End User (search, cart, booking rules, payment, cancellation) and Venue Manager (QR validation, timeout alerts) — carried over from V2 pending rewrite.*
