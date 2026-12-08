---
name: module-fms
description: Facility Management System (FMS, formerly VMS) — Sports Platform's master infrastructure module. Architecture, hierarchy, decisions, open questions.
metadata:
  type: project
---

**FMS (formerly VMS)** is the master infrastructure module of the Sports Platform — the single source of truth for every physical location. It is NOT a booking or tournament system; every operational module (BMS, TMS, AMS, Attendance, Ticketing, Inventory, Maintenance, Accreditation, Event Ops) consumes infrastructure data from it by reference, never by duplication.

**Hierarchy:** `Project (owned by ATOM) → Cluster → Venue → Facility → Zone`, plus `Common Zone` (shared, non-sport-specific infra like Parking, Medical, Control Room, Media Center — belongs to Venue). Zones are where actual activity happens (Court 1, Lane 3, Track 4). A Venue may be Sports or Non-Sports (affects downstream modules). **Update 2026-12-07 (PM):** the type sits on the **Facility** (Sports | Non-Sports for now). A multi-purpose Facility holds multiple sports at Facility level. End-to-end flow being worked out before any requirements (2026-12-07). FMS owns: Cluster, Venue, Facility, Zone, Common Zone, coordinates, maps, geo boundaries, infra metadata.

**GIS-first philosophy:** Map is the intended primary CRUD interface (select polygon → edit entity → save); list views are secondary, for search/reporting/bulk ops. Current geo features: GPS tagging, coordinates, polygon drawing, geofencing, reverse geocoding, Google Maps integration. Future: indoor mapping, navigation, asset overlays, heatmaps.

**Key architectural decisions:**
1. VMS renamed to FMS — it manages infrastructure broadly, not just venues.
2. GIS-first architecture.
3. Infrastructure is centralized; modules reference it, never duplicate it.
4. Status-based enable/disable (Active/Inactive/Maintenance-future/Archived-future) instead of deletion — disabling a Venue cascades to make Booking/Tournament/Attendance/Ticketing/AMS unavailable for it, preserving referential integrity.
5. Cluster is the highest ownership level.
6. RBAC is module-specific — FMS roles (Admin, Venue Manager, Facility Manager, Custom Roles, scoped at Cluster/Venue/Facility/Zone) do not grant permissions in other modules. A user cannot hold multiple FMS roles.
7. Future: full CRUD from the GIS map, not just list views.

**Integration map (FMS is upstream of everyone):**
- ATOM → owns Projects, Sports Library, master config, Users; FMS never creates Projects.
- BMS → consumes Venue/Facility/Zone/availability/status; bookings happen on Zones; disabling a Zone auto-unavailable's bookings.
- TMS → consumes Venue/Facility/Zone for match scheduling; never creates venues.
- AMS → consumes Venue/Facility/training areas/sessions/batch allocation/calendar.
- Attendance → uses geo-fencing + GPS validation for entry/exit.
- Ticketing → uses entry gates, common zones, parking, access control.
- Inventory/Maintenance (future) → assets/tickets mapped to Venue/Facility/Zone.

**Open product questions (unresolved):** Is Parking a Common Zone or a Facility (leaning Common Zone)? Indoor GIS/floor-plan architecture not designed. Asset ownership level (Venue/Facility/Zone/multiple) pending. Full entity lifecycle beyond Active/Inactive pending. Capacity model (venue/facility/zone/spectator/operational) not finalized. Versioning of polygons/layouts/facility moves pending. Soft-delete retention strategy pending (never hard-delete is the preference). GIS provider currently assumed Google Maps but not evaluated against Mapbox/OSM.

**Guiding principles for any future work here:**
1. FMS is the master infra module — never let downstream modules create infrastructure independently.
2. Every infra entity needs a globally unique ID, reusable across modules.
3. Infra changes should propagate to dependent modules.
4. RBAC scoped to FMS only; doesn't auto-grant elsewhere.
5. Prefer status changes over deletion.
6. GIS is the strategic interface; lists are secondary.
7. ATOM owns projects/users/master config; FMS owns only infrastructure.
8. Loose coupling via shared entity IDs and defined integration contracts — no duplicated infra data.

Related: [[module-bms]] (consumes FMS entities for bookings). Handoff doc dropped 2026-07-07, status "Active Product Definition (Pre-Development / Architecture Stabilization)".
