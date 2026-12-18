# 03. Architecture (proposed design, not built)

Everything here is `Proposed` unless a note says `Decided` and cites a decision ID. See `02-decisions.md`.

## Pipeline

Each stage consumes only what the previous stage verified.

```
0. Tagging      claims in source repos get a status and an owner (context only)       [D-003, D-004]
1. FRD          locked requirements, per module, per phase, merged by the owning PO   [D-004, P-013]
2. Roadmap      picks which phase is the next push                                    [D-005]
3. Checks       Winston: conflicts, duplicates, ownership, phase gaps                 [P-016]
4. Design       screens generated from locked items of the current phase              [D-005, P-020]
5. Handoff      screens linked to requirement IDs, Figma components, React components [P-017]
```

Checks the agent runs before design:
1. **Roadmap vs FRD:** a roadmap item that is only `Proposed` in the FRD is reported as a gap, not designed.
2. **Phase leakage:** a phase-1 screen that needs a field or entity that only exists in a later phase is flagged.
3. **Cross-module dependency:** an FRD that depends on an undecided item in another PO's FRD is reported as a blocker addressed to that PO.
4. **Source staleness:** a source file changed after the FRD was approved.
5. **Entity ownership:** an entity defined by two modules fails the check.

## Repos

**Common FRD repo** [P-012]

```
product-frd/
├─ CLAUDE.md                   how the agent behaves in this repo
├─ governance/
│  ├─ owners.yml               who owns what (below)
│  ├─ design-sources.yml       Figma library file + React library repo + Storybook URL
│  ├─ frd-template.md          the required FRD shape
│  └─ status-vocabulary.md     Locked / Proposed / Open / Experiment / Superseded
├─ modules/<module>/           one folder per module (about 18)
│  ├─ frd/phase-1.md, ...      locked requirements with IDs
│  ├─ roadmap.yml              phases and the next push [D-005]
│  └─ sources.yml              pointers into the PO's own repo, pinned to a commit [P-019]
├─ shared/entities.yml         each shared entity with exactly one owning module
├─ index/                      generated SQLite index, never hand-edited [P-014]
├─ .github/CODEOWNERS          generated from owners.yml
└─ .claude/                    agents and skills
```

**PO source repos** [D-007]: specs, experiments and discussions stay there, untouched.

## Ownership file [D-011, P-015]

```yaml
tms:
  product_owner: <name>
  po_backup: <name>
  design_owner: <name>
  design_backup: <name>
  source_repo: <PO's repo URL>
  figma_section: <page or section>
design-system:              # its own pseudo-module
  product_owner: <library owner>
  design_owner: <Figma library owner>
  code_library: <React repo URL>
```

Approvals:
- FRD change: the module's PO, plus the other module's PO if it touches that module's entity or dependency.
- Figma branch merge: the module's design owner.
- Missing-component request: the design-system owner.
- Change to `owners.yml`: one named approver (not chosen yet, see `05`).

## Requirement data model [D-008, P-014]

Each requirement is a small structured block in markdown:

```
id            REQ-TMS-014
module        tms
phase         1
status        Locked | Proposed | Open | Experiment | Superseded
version       3
supersedes    REQ-TMS-014 v2
depends_on    [REQ-ATOM-007, ...]
owner         tms.product_owner
sources        [<repo>@<commit>:<path>]
decided_at    merge timestamp of the approving PR (automatic)
effective     phase it applies to
```

- **Nothing is overwritten.** A change adds a new version that points back to the old one.
- **Two times:** `decided_at` (when it was approved) and `effective` (which phase it applies to). That answers "what did REQ-TMS-014 say on 5 December, and for which phase".
- **Generated index:** on every merge a script rebuilds a SQLite database (requirement, version, dependency, entity, source-pointer tables). Agents query it ("what depends on this", "state as of date X"). Plain SQL covers dependency chains. The existing graphify graph can sit on top later.

## Design stage [D-009, D-010, P-017, P-020]

1. Take the locked requirements of the roadmap's current phase.
2. Map each to existing Figma components and variables. Never draw a new component. Report "missing component" instead.
3. Build on a Figma branch. The module's design owner reviews and merges.
4. Label every frame with requirement IDs. Check coverage both ways.
5. Handoff: where a Figma component has a React twin, point at the React component and its source path. Where it does not, use the Figma CSS as the starting spec and report the gap.
6. Re-read tokens and components on every run. Stamp each design with the library version used. A drift check lists screens and coded components affected when the library changes.

Sources: see `sources.md` (S1, S3, S4).

## From local work to locked FRD [D-013, D-014, D-015; flow is P-023 to P-027]

```
1. WORK      PO's local folder: notes, drafts, experiments   (no rules)
2. PUSH      PO's own repo, own Git ID                       (source layer, context only)
3. PROMOTE   PO says "lock this": local agent drafts FRD blocks pinned to the pushed commit
4. LOCK      PR into the common FRD repo, checks run, merge to main
```

Only what is merged into `main` counts. Design and development never read a branch. Promote refuses to pin a file that is uncommitted or unpushed.
