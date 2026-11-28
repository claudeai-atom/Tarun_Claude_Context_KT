# Nomenclature & assumptions — 2026-10-03

Implements `module_gms_team_prep_org_permission_prd.md` §5.6 as a Lovable build. Two placement decisions, settled here:

- **State Admin** gets a **new 5th tab, "Human Resources"**, peer to Team Preparation/National Games History/Team & Trials/Manage Access — not nested inside Manage Access, since this is a roster-management concern (like Team Preparation) not an access-control one.
- **State Federation** gets a **new dashboard section, "Our Human Resources,"** appended after the existing §3f Our Public Profile in `state_portal_lovable_prompt_extension_grants_achievers.md`.

**Dedup substitution for this prototype pass:** the PRD's composite-(State, UserID) key assumes a UserID-matching algorithm that's never actually been specified or built anywhere in this repo (flagged as PRD open point O-TP-08) — including for Athletes, whose own reject-on-duplicate behavior was only ever decided on paper, never prompted into Lovable (the live upload flow still runs the older Phone/Email-upsert rule). Rather than invent a fake matching algorithm, this pass uses **composite (State, Phone-or-Email)** as the concrete reject-on-duplicate key for Resources — same intent (reject, not upsert), concretely buildable. Revisit if/when real UserID matching gets built.

---

# Lovable Extension Prompt — Human Resources Upload, State + Federation

Paste into the **same Lovable project**. Don't touch any existing tab, the Federation dashboard's existing sections, or the Permissions grid's existing rows — this adds one new grid row, one new State tab, and one new Federation section.

## 1. Extend the existing Permissions grid component

Wherever the resource × action delegation grid renders (Manage Access's per-org "Permissions" button, and the creation-flow's grant step), add one more row: **R6 Resources** → checkboxes **View**, **Add/Upload**. Same unchecked-by-default, fully-editable-after-preset behavior as every other row. Federation preset pre-fills both checked; Directorate preset leaves both unchecked.

## 2. State Admin — new "Human Resources" tab

**Always visible, ungated for State itself** (no grid cell gates State's own access, same as its own roster).

- **"+ Add Resource"** (modal): Subtype dropdown (Coach / Physiotherapist / Biomechanist / Doctor / Physiologist / Psychologist / Strength & Conditioning Trainer / Young Professional), Name, Sport (optional, free pick), District, Contact (Phone or Email, at least one).
- **"+ Bulk Upload"**: reuse the existing Athlete upload flow verbatim (template download → fill → upload → header/row validation → valid/invalid summary → confirm commit → downloadable error report) with the field set above substituted for Athlete's.
- **Dedup**: both paths reject (not upsert) any record matching an existing (State, Phone-or-Email) pair **anywhere in the state** — State's own records and every Federation's. Rejection shows inline with a link to the existing record's Edit action.
- Below: one table listing **every Resource in the state** — State's own plus every Federation's — columns Name, Subtype, Sport, District, Contact, Owning Org (State, or the Federation's name). Filterable by Subtype/Sport/District/Owning Org. Edit and Remove available on **every** row regardless of owning org (State's oversight right, FR-TP-58). Remove = deactivate (row shows an "Inactive" badge and drops out of the default filtered view; a "Show inactive" toggle brings it back), never a hard delete.

## 3. State Federation dashboard — new "Our Human Resources" section

Renders **only if R6-View is granted** — absent it, the section doesn't exist at all, not even empty. Inside:

- Same table as §2 but pre-filtered to this Federation's own Resources only, no Owning Org column (every row is theirs), no cross-federation visibility.
- **"+ Add Resource" / "+ Bulk Upload"** render only if **R6-Add/Upload** is also granted — View-only Federations get the read-only list with no creation controls (same conditional pattern already used for every other R-gated section in this prototype).
- New Resources default Sport to this Federation's own sport (editable, same default-but-removable pattern used for the roster filter elsewhere).
- Edit/Remove limited to this Federation's own records — no oversight into other Federations' or State's.

## 4. Mock data

```
Resource {
  id, name, subtype,            // one of the 8 fixed values
  sport?, district,
  phone?, email,                 // at least one required
  stateId, federationId?,        // null federationId = attached directly to State
  addedBy: "State" | "Federation",
  status: "Active" | "Inactive"
}
```

Dedup check: reject on any existing `Resource` where `stateId` matches and (`phone` or `email`) matches, regardless of `federationId`.

Seed 6-8 Resources across the demo state(s): a mix of State-owned and Federation-owned, spanning at least 4 of the 8 subtypes, so the Owning Org/Subtype filters have something real to filter. Give the existing demo Federation (Meghalaya Archery Association, from the grants/achievers doc) R6 = [View, Add/Upload] fully granted so its own "Our Human Resources" section demos live; if a second demo Federation exists, leave its R6 unchecked so the gating (section absent entirely) is visibly demonstrable too.

Build with the same live mock-data interactivity as the rest of this prototype: adding/uploading a Resource actually appears in both the Federation's own list and State's state-wide list immediately, editing/deactivating on either side reflects live, and flipping R6 in Manage Access actually shows/hides the Federation's section and its buttons with no reload.
