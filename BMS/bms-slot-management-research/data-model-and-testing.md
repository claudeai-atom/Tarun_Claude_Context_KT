# BMS Slot Management — Data Model, Backend Constraints, Acceptance Criteria, QA Checklist

## Data model & backend constraints (concise)

- `slot_group` (id, zone_id, start_date, end_date, recurrence_rule, base_price, created_by, updated_at, version)
- `slot` (id, group_id, zone_id, start_datetime, end_datetime, price_override, status, created_by)
- Unique/overlap constraint: no overlapping slots per `zone_id` (validate server-side).
- Bookings reference `slot_id` — ensure `slot_id` cannot be time-edited without booking cancellation workflow.
- Recurring-series editing uses a parent `slot_group` + child `slot` records with an `overrides` flag, so a single-instance edit (e.g. a holiday exception) creates an override record on the child without touching the parent series (see failure-mode-flows.md #4).
- Concurrency control relies on the `version` / `updated_at` field on `slot_group` for optimistic locking (see failure-mode-flows.md #7).

## Acceptance criteria / Gherkin example

```
Feature: Prevent overlapping slot creation
  Scenario: Admin creates a slot that overlaps an existing slot
    Given Slot A exists for Zone Z on 2025-09-17 09:00-11:00
    When Admin attempts to create Slot B for Zone Z on 2025-09-15 to 2025-09-20 08:00-17:00 with sub-slot 09:00-12:00
    Then the Preview must show conflict on 2025-09-17 09:00-11:00
    And Save must be blocked until conflict is resolved or Force-Create with override permission is used
```

## Testing checklist (QA)

- Dry-run preview shows exact count of slots to be created and flags conflicts.
- Attempt to save overlapping slots: system blocks and lists conflicting slot IDs.
- Attempt to edit end date that removes booked slots: system blocks or demands explicit cancellation confirmation.
- Attempt to delete slot with bookings: requires typed confirmation.
- Concurrent edits: conflict response returned and merge UI shown.
- Recurrence exceptions: editing single occurrence creates override record.
- Bulk edits: dry-run + partial success reporting + background job handling for >100 items.
- Time-span across midnight: verify display and no overlap with same day slots.
