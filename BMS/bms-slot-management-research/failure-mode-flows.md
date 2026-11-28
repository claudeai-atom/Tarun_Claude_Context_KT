# BMS Slot Management — Failure-Mode Flows (UX + QA)

## 1) Creating overlapping slots (creation-time conflict)

**Scenario:** Admin selects 15–20 Sept, 08:00–17:00, then creates sub-slots 08:00–12:00 & 13:00–17:00. There is already an existing slot on 17 Sept 09:00–11:00 for the same Zone.

**Flow**

1. Admin drafts slot in modal or drag-selects on calendar and clicks **Next / Preview**.
2. System runs *dry-run validation* and produces a **Preview** panel listing all candidate slots (per day/per interval). Conflicts are highlighted inline (red).
3. If conflicts exist, block the final **Save** and show options:
    - Remove conflicting portion (create only non-conflicting slots)
    - Shift new range (suggest earliest non-conflicting date)
    - Force Create (admin must have override permission — shows audit & warning)
    - Cancel
4. Admin picks option. If they choose Remove non-conflicting and Save, system creates only safe slots and shows a summary toast with counts (Created 11, Skipped 1 — collision with Slot ID 123).

**Microcopy**

- Preview conflict line: "Conflict — 17 Sep 09:00–11:00 conflicts with existing Slot 'Morning Practice' (Slot ID 123)."
- Conflict modal header: "Conflicting slots detected — Please resolve before saving."
- Force Create warning: "Forcing creation will create overlapping slots and may allow double-bookings. Action will be recorded in audit log. Proceed?"

**Acceptance criteria / QA tests**

- Given an overlapping existing slot, the preview must show it highlighted and prevent Save unless user either removes conflicts or Force-Create with permission.
- Selecting "Create non-conflicting only" will create only safe slots; created count must match preview.
- Force-create requires elevated permission and logs the action.

## 2) Editing slot end date that removes booked instances (edit-time deletion risk)

**Scenario:** Admin extends/shortens an end date of existing slot group. Some child slots in the removed tail have active bookings.

**Flow**

1. Admin opens slot group > edits end date.
2. System detects affected child slots that have bookings.
3. Show modal:
    - Summary of impacted booked slots (dates, booking IDs, #bookings).
    - Options:
        - Block change (disallow) — default.
        - Change and **Mark impacted slots as "Cancelled by Admin"** (requires explicit confirmation + compensation flow or notification).
        - Change only for **unbooked** slots (keeps booked slots unaffected).
4. If admin proceeds with cancellation option, system triggers booking notifications and creates audit entries.

**Microcopy**

- "Changing the end date will remove 3 slots that already have bookings. Changing them will cancel bookings — these users will be notified. Choose an action."
- Buttons: "Cancel change", "Change for unbooked slots only", "Change and cancel booked slots (notify users)".

**Acceptance criteria / QA tests**

- System blocks destructive edits by default.
- If admin selects "unbooked only", only unbooked child slots are deleted/altered; booked slots remain and are flagged.
- If admin selects "change and cancel", all affected bookings are marked canceled and notifications are generated.

**Dev notes**

- Booked slots become immutable regarding time range. Only status and price changes allowed without cancellation.
- Use transactions and ensure atomicity when deleting slots and cancelling bookings.

## 3) Deleting a slot (single-day or range) when bookings exist

**Scenario:** Admin tries to delete a single-day slot that has 5 bookings.

**Flow**

1. Delete initiation triggers "Impact Summary" modal showing booked count and revenue at stake.
2. Options:
    - Disable slot (recommended) — leaves bookings intact and prevents new bookings.
    - Delete slot and cancel bookings (explicit confirmation, optional refund/cancel reason).
    - Archive slot (soft-delete) — hides from admin lists but preserves history.
3. System requires typed confirmation for destructive bulk deletes: "TYPE DELETE to confirm deleting 5 booked slots."

**Microcopy**

- "This slot has 5 active bookings. Deleting it will cancel those bookings and notify users. We recommend disabling instead."
- Confirm text: "Type DELETE to confirm."

**Acceptance criteria / QA tests**

- Delete action with bookings must not proceed without typing confirmation.
- Disable toggles are allowed and do not cancel existing bookings.
- Deleting must create cancellation records and trigger notifications.

**Dev notes**

- Soft-delete + archive recommended for regulatory/audit reasons.

## 4) Editing a recurring series — single-instance vs series-wide edit

**Scenario:** Admin created recurring Mon–Fri 08:00–10:00 for a month. They now want to change price for one instance (a public holiday exception) vs change all.

**Flow**

1. Admin opens the instance and selects Edit.
2. Modal asks: "Apply changes to this instance only or to the entire series?"
    - Options: This instance only / This & future / Entire series
3. Changes applied according to selection; show preview of number of slots affected.

**Microcopy**

- "Do you want to apply this change to *only this date*, to *this and all future occurrences*, or to the *entire series*?"

**Acceptance criteria / QA tests**

- Changing "this instance only" creates an override record (child slot with its own price/status).
- Changing entire series updates parent group and propagates to un-overridden children.

**Dev notes**

- Data model: parent `slot_group` + child `slot` records with `overrides` flag.

## 5) Time-interval internal overlaps (within same creation action)

**Scenario:** Admin sets master 08:00–17:00, then creates two time-blocks 08:00–12:00 (1h intervals) and 11:00–14:00 (2h intervals) — internal overlap 11–12.

**Flow**

1. Client-side validation runs immediately on input: overlapping sub-slot ranges show inline error.
2. Disable Save until fixed. Offer "auto-split" suggestion: "We detected overlap 11:00–12:00. Would you like to trim or merge?"

**Microcopy**

- Inline error near slot definitions: "Overlap detected between Slot A (08:00–12:00) and Slot B (11:00–14:00). Adjust times or merge."

**Acceptance criteria / QA tests**

- Overlap between sub-blocks in same creation must be detected and prevented.
- Suggested corrections should allow quick fixes.

**Dev notes**

- Client-side validation reduces round-trips. Still validate server-side.

## 6) Midnight-spanning slots and timezone edge-cases

**Scenario:** Slot 22:00–02:00 crosses midnight. Calendar UI shows on both days.

**Flow**

1. UI explicitly shows spanning slots as "22:00 → 02:00 (+1 day)" and splits visual pill across both days.
2. Editing must show start date and end date clearly; server stores as full ISO datetimes.
3. When admin changes timezone in profile, show warning: "Changing timezone may shift times for existing slots."

**Microcopy**

- "This slot spans midnight (end on next day). It will show under both 24 Sep and 25 Sep."

**Acceptance criteria / QA tests**

- Spanning slots are not allowed to overlap with other slots on either impacted day.
- Date/time arithmetic correct across midnight.

**Dev notes**

- Normalize to UTC at backend; present in local TZ. India doesn't have DST, but keep system generic.

## 7) Multi-admin concurrency and race conditions

**Scenario:** Two admins open edit modal for same slot group. Admin A saves; Admin B submits stale data afterward.

**Flow**

1. Use optimistic locking: slot group has `version` or `updated_at`.
2. On save, server checks version. If mismatch, return conflict (409) with diff summary.
3. UI shows merge dialog: "This slot was changed since you opened it. See changes and choose Merge / Overwrite / Discard."
4. Merge shows changed fields in green/red with author/timestamp.

**Microcopy**

- "This slot was edited by Raj at 11:03. Your changes conflict. Review diffs below."

**Acceptance criteria / QA tests**

- Concurrent saves generate conflict response and require user to reconcile.
- Overwrite option must explicitly warn and log action.

**Dev notes**

- Return diffs for fields and child slots. Allow partial merges where safe.

## 8) Bulk edit creates conflicts (scale operations)

**Scenario:** Admin selects 100 slot instances and increases price, but some slots conflict with blackout/holiday rules or booking policies.

**Flow**

1. Bulk action performs dry-run; returns a result summary: `97 succeeded, 3 failed (holiday lock)`.
2. Provide actionable list for failed items and allow re-run for subset.

**Microcopy**

- "Bulk price update preview: 97 slots OK, 3 slots blocked due to facility closure on 02 Oct."

**Acceptance criteria / QA tests**

- Bulk operations must have a dry-run option.
- Partial successes are reported clearly and logs provided.

**Dev notes**

- Perform bulk ops as background job for large sets and notify admin via UI/email when complete; show operation ID and audit.
