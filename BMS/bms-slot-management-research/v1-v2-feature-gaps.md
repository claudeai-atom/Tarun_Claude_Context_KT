# BMS Slot Management — V1 Built System Gaps vs V2 Planned Features

This is a gap analysis between what is currently built (V1) in the BMS slot-management module and what is planned for V2, gathered from product research. These gaps are what the current Figma redesign (see the uiux-reviewer agent's Create Slot / Edit-Update review) is meant to address.

- **Date Range Slot Creation**
    - Currently available in V1.
    - **Gap:** Needs extension features (cannot change start date; only extend end date).
- **Slot Creation for Specific Days (e.g., Mon–Fri)**
    - Planned for V2.
    - **Gap:** No current mechanism to configure recurring slots based on weekdays.
- **Multiple Slot Ranges in a Day (e.g., 9am–2pm, 4pm–9pm)**
    - Planned for V2.
    - **Gap:** Current system allows only one continuous time range per day.
- **Add Additional Slots on Top of Existing Slots (e.g., Date A–B, then Date C–D)**
    - Planned for V2.
    - **Gap:** Cannot stack slot ranges; must overwrite or create separately.
- **Edit Price of Any Particular Slot**
    - Planned for V2.
    - **Gap:** No ability to update slot pricing dynamically after creation.
- **Edit/Disable Any Particular Slot**
    - Planned for V2.
    - **Gap:** Lack of flexibility in managing slot availability post-creation.
- **Update Slot Date of Already Created Venue/Facility/Zone**
    - Planned for V2 (with restriction: cannot change start date, only extend end date).
    - **Gap:** Admin cannot shift or modify the original start date, only extend the range. This causes duplication in slot lists when new start dates are created.
- **Edit/Disable Slot for Any Particular Date/Day**
    - Planned for V2.
    - **Gap:** Cannot manage exceptions (e.g., disable just one date in a recurring slot).
- **Impact Handling on Closure**
    - Planned for V2.
    - **Gap:** No system logic yet to handle venue/facility/zone closures and their cascading impact on existing slots and bookings.

## Related user stories

- As Admin, I want to edit already-created slots in a particular date range, like the end date.
- As Admin, while I create new slots for any particular facility/zone, the calendar should block the dates where slots are already created to avoid duplication and clash.
- As Admin, I want to add new slots for a facility that is already set up, with a new start date and end date, to avoid clash. So I can either extend the date of already-created slots or create slots on a new start and end date. This case applies where the last date was over a few days back (in this case the facility is not shown to the end user to book), so I create a new slot for the same facility/zone.

These gaps and stories connect directly to the open design questions in open-design-questions.md — particularly partial/incremental slot creation across a venue's facilities/zones, and how to surface per-sub-range edits (time/price/interval) in a slot list.
