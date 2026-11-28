# Nomenclature & assumptions — 2026-10-02

Checked against the live Lovable prototype: the State Admin "Manage Access" tab exists (per `state_portal_lovable_prompt_extension_national_rbac.md` §4 and the rework in `state_portal_lovable_prompt_extension_permission_model_rework.md` §2) with its two lists — **Directorate** and **State Federations** — and a per-org "Permissions" button opening the resource × action delegation grid. **What's missing: the actual creation flow.** There's no working "+ Create Directorate" / "+ Create State Federation" path wired to that grid yet.

This closes that gap by reusing the **interaction pattern** already built for Master Admin's own stakeholder creation (`state_portal_lovable_prompt_extension_national_rbac.md` §2 — create identity first, then land straight into a grant-builder, credentials only after the grant is saved). It does **not** reuse Master Admin's grid *shape* (state scope × sport scope × detail level — that's for cross-tenant read access). The in-state grid is the resource × action one already specified in the permission-model-rework doc §1 — Directorate/Federation presets, subtractive, every cell unchecked by default.

Also note: the old "Federation Permissions table" referenced in the national_rbac doc §4 was already removed by the permission-model-rework pass (§2b) — don't resurrect it. A newly created Federation shows up only in the Manage Access list and wherever the grid/presets already render it.

---

# Lovable Extension Prompt — Directorate & State Federation Creation Flow

Paste into the **same Lovable project**. Do not touch any existing screen, list, or the Permissions grid component itself — this only wires up the missing creation entry point in front of it. Reuse the existing grid component, modal/card styling, and button patterns throughout; no new visual language.

## Manage Access tab — creation flow

Add working "+ Create Directorate" (hidden once one exists for the state — one per state) and "+ Create State Federation" actions above their respective lists.

**Step 1 — identity (modal).** Directorate: no fields, just a confirm (state is implicit). Federation: name + sport dropdown. Submitting does **not** generate credentials yet — it creates the org in a **Pending** state (shown in its list greyed/badge "Pending — grant required," no credentials visible) and immediately opens the Permissions grid for it.

**Step 2 — grant (same grid as the existing per-org "Permissions" button).** Every cell starts unchecked. Offer the two preset buttons from the permission-model-rework doc §2.1 ("Apply Directorate preset" / "Apply Federation preset," matching the org just created) — pre-fills, remains fully editable after. A "Save & Activate" button commits the grid (even if left all-unchecked, per the existing grant-before-credential rule already governing the Permissions button) and only then: the org flips from Pending to Active in its list, a demo credential pair generates (`directorate.{state}@atom.demo` / `Directorate@2027`, or `{sport}.{state}@atom.demo` / `Federation@2027`), and a "View Credentials" action appears on its row — same pattern Master Admin already uses for its own stakeholder rows.

Closing the modal mid-flow (before Step 2 is saved) leaves the org sitting as Pending in the list, re-openable by clicking it to resume straight into Step 2 — never silently discarded, never half-active.

## Mock data

`Directorate`/`Federation` records gain a `status: "Pending" | "Active"` field; credentials and the "View Credentials" action only render when Active. No other schema change — the grid writes `PermissionGrant` records exactly as already modeled in the permission-model-rework doc §5.

Build with the same live mock-data interactivity as the rest of this prototype: creating an org, applying a preset, editing cells, and saving actually flips its state and shows up immediately, no reload.
