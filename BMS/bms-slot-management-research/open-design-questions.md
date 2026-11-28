# BMS Slot Management — Open Design Questions (unresolved as of this research)

These are questions the product owner is actively trying to figure out for the Create Slot / Edit Slot redesign. They are not yet answered — they should inform, and be revisited against, the Figma UX review (see uiux-reviewer agent findings on Create Slot and Edit/Update Screen).

## Question 1 — Partial/incremental slot creation across a venue's facilities and zones

Scenario: Venue V1 has facilities F1, F2, F3, and each facility has 2 zones (Z1, Z2). Admin has already created slots for V1 → F1, F2 → Z1 only (i.e. slot creation is *partially complete* across the venue's full facility/zone matrix).

Open question: If the admin goes to create slots again for the same venue V1, how should the system let them proceed given the creation is already partially done? What UX and system-design approaches are viable here?

Candidate angles to evaluate (not yet decided):
- A "setup status matrix" (Facility × Zone grid showing Configured / Not configured / Partially configured) so the admin sees exactly what's left, rather than re-running the full wizard blind.
- Resuming an in-progress multi-entity creation flow at the point it left off, vs. treating every re-entry as a fresh creation pass that must skip already-configured combinations.
- Whether creating "again" for the same venue should default to targeting only the *unconfigured* facility/zone combinations, with explicit opt-in to also touch already-configured ones (which would then need the edit-time guardrails, not create-time ones).

This directly relates to the "duplicate/copy configuration to another zone" and "zone matrix / setup-status view" recommendations already raised in the Figma UX review.

## Question 2 — Editing a sub-range's time/price/interval within an already-created date range, and how to represent it in a list

Scenario: A slot has already been created for the full range date 1–30. Now the admin wants to change the active time / price / interval for only a particular day, or a sub-range of days, within that default period (not the whole 1–30 range).

Open questions:
- How should this be shown/found in a list view? Proposed primary list columns: **Venue, Start date, End date, Start time, End time, Action (View / Edit / Delete)**.
- If the admin clicks **Edit** from the list: should this open the *overall form* used at creation time (i.e. re-run the whole creation form for editing), or a scoped editor for just that row?
- If the admin clicks **View**: proposed behavior is to redirect to a screen where the admin can edit slot **time, interval, and price** for that specific entry.
- This is the same underlying problem as "single-instance vs series-wide edit" (failure-mode-flows.md #4) and the V2 gap "Edit/Disable Slot for Any Particular Date/Day" (v1-v2-feature-gaps.md) — a sub-range or single-date override needs to be representable as a distinct row/entity in the list without duplicating or corrupting the parent range.

Not yet decided: the exact relationship between the list-row-level Edit/View actions and the parent `slot_group`/child `slot`/`overrides` data model already documented in data-model-and-testing.md.
