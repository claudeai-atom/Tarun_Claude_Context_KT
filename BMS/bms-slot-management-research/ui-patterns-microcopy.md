# BMS Slot Management — UI Patterns & Microcopy (failure/validation messages collection)

- **Preview Modal:** "Preview: this action will create 12 slots from 15 Sep → 20 Sep. Conflicts: 1."
- **Conflict Blocking:** "We found overlapping slots. Resolve conflicts or request override."
- **Immutable Booked Slot:** "This slot has bookings and cannot be resized. You may disable or edit price only."
- **Danger Confirmation:** "This action will cancel X bookings. Type CANCEL to confirm."
- **Undo Toast:** "Slots created. Undo? [Undo] (available for 10s)"
- **Concurrency Conflict:** "Slot changed by [Admin Name] at [time]. Review changes."

## Recommended immediate UI additions (practical)

1. **Preview step** when creating or bulk-editing — mandatory.
2. **Conflict resolution modal** with clear options (trim / shift / force / cancel).
3. **Audit / history** accessible from slot details.
4. **Expiry notifications** for slot groups ending in X days with one-click extend.
5. **Bulk-select** in calendar (drag or checkbox) for bulk actions.
6. **Role-based override** gating with explicit log.
7. **Undo toast** for quick mistakes (short window) + full rollback for complex changes via audit UI.

These patterns apply across all 8 failure-mode flows documented in failure-mode-flows.md, and should be treated as reusable components in the slot-management design system (see also the uiux-reviewer agent's finding that the module currently has no consistent Dialog/Drawer footer component).
