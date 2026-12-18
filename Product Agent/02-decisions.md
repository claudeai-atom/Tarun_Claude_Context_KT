# 02. Decision log

Append-only. To change a decision, add a new row and mark the old one `Superseded by D-0xx`. Dates are the session date (2026-12-16 to 2026-12-18).

**Status key:** `Decided` = the PM said so. `Proposed` = Claude suggested it and the PM has not confirmed it. `Open` = needs an answer (see `05-open-questions.md`).

## Decided (PM)

| ID | Date | Decision | Why / note |
|---|---|---|---|
| D-001 | 12-16 | Build a company-level agent covering product strategy, design and development handover. | The three bottlenecks in `01`. |
| D-002 | 12-17 | Modules are owned by different POs. ATOM is owned by another PO. The agent never edits another PO's module. | Ownership and approval have to follow real owners. |
| D-003 | 12-17 | Existing source repos are cluttered. They hold undecided specs, experiments and decisions that may change after stakeholder talks. | So they cannot be treated as requirements. |
| D-004 | 12-17 | The **FRD holds the final locked decisions.** Other source files stay tagged and are read for context only. Final reference is read from the FRD. FRDs can run in **phases**. | Separates truth from noise. |
| D-005 | 12-17 | Each module refers to its **own dynamic roadmap**. The next push is tagged by phase, and **design covers only that phase**. | Stops design ahead of decisions. |
| D-006 | 12-17 | The agent's repo holds **only FRDs, each mapping to source files in another repo** of the same account. | Keeps the structure clean. The "same account" part is superseded by D-014. |
| D-007 | 12-17 | There are multiple repos, **one per PO**, where each PO manages their own data. | Existing way of working. |
| D-008 | 12-17 | Every change carries a **date and time tag** so updated requirements can be referred back. Relational in nature, or a better alternative. | Needed for history and drift. |
| D-009 | 12-17 | The component library is the **Figma Design System** file (updates regularly). The **code library is React**, in Git, documented in Storybook. | Source of truth for UI on each side. |
| D-010 | 12-17 | The agent pulls **CSS and tokens from Figma through the Figma tools** at run time, using the file location when needed. | Library changes often, so no stale copies. |
| D-011 | 12-17 | An **ownership file** must define who owns what, for both PO and design. About 18 modules ("let's say"). | Approval and accountability. |
| D-012 | 12-18 | **Go ahead with step 0:** the FRD scaffold and a TMS pilot. Build runs **natively** in one Claude Code session, with one review of the whole branch at the end. | Execution held while the flow was discussed. |
| D-013 | 12-18 | **All POs use Claude Code.** | Shared commands work for every PO. |
| D-014 | 12-18 | Each PO keeps source files in **their own repo under their own Git ID**, not one shared account. Changes the "same account" part of D-006. The FRD-only rule stands. | Existing way of working. |
| D-015 | 12-18 | POs push FRDs **from their own branches** into **one common Git repo**, separated into **module folders**. | Confirms the common repo and module folders in P-012. |

## Proposed (Claude, awaiting PM confirmation)

| ID | Proposal | Reason | Alternative considered |
|---|---|---|---|
| P-012 | FRDs live in one **common repo**, one folder per module, with each PO as required approver of their folder. POs' own repos keep sources. | One place for cross-module checks, atomic cross-module changes, one template. | FRDs in each PO's own repo with a pinned manifest in the common repo. Only as an exception. |
| P-013 | **A merged pull request approved by the owning PO is the lock.** | Lock means something and leaves an audit trail. | A manual "locked" flag. Easy to fake. |
| P-014 | **Git markdown is the source of truth.** A **SQLite index is generated on every merge.** Versions are append-only with a `supersedes` link. Timestamps come from the merge, not typed by hand. | Keeps PR review. Gives queries like "state as of date X". | A database as source of truth. Loses PR approval flow. A graph database. Not needed yet. |
| P-015 | `owners.yml` per module: product owner, backup, design owner, backup, source repo, Figma section. A check fails any module without a backup. One named approver for changes to the file. | No stalls when someone is away. | None |
| P-016 | Build **A (Claude Code native) now**, add **B (Git-triggered checks)** once the FRD template settles, **C (standalone app) later**. | Fastest proof, then guardrails. | Starting with B or C. |
| P-017 | Handoff points to the **real React component** where a Figma-to-code mapping exists. Figma CSS is a reference only, or the starting spec where no code twin exists. Each design is stamped with the library version used, and a **drift check** flags changes. | Library changes often. | Caching Figma output. Stale. |
| P-018 | Pilot on **one module** (TMS suggested, densest decision history), then widen. | Proves the pipeline cheaply. | Starting with all modules. |
| P-019 | Each FRD requirement carries a **source pointer pinned to a commit**, with a "source changed since approval" check. | Pointers otherwise go stale. | Unpinned links. |
| P-020 | Designs are generated on **Figma branches**, reviewed and merged by the design owner. Frames carry requirement IDs, and coverage is checked both ways (requirement without screen, screen without requirement). | Humans stay in control. Traceability. | Writing straight to the main file. |
| P-021 | A short **library cleanup pass before the pilot** (see `04`). | Duplicates and default names block reliable generation. | Pilot on the library as it is. |
| P-022 | Add a **patterns layer to the React library** (page shell, side bar, top bar, form layouts, calendar, stepper), owned by the design-system owner. | These exist in Figma but not in the Storybook index. | One-off code per screen. |

Sources: see `sources.md` (S1, S2, S6).
| P-023 | Flow: a PO works locally, pushes sources to their own repo, then triggers **"promote"** when something is final. Promote drafts FRD blocks pinned to the pushed commit and opens a PR. Pushing a source never creates an FRD entry. A later source change raises "source moved since lock" and never edits the requirement. | Keeps the FRD repo clean while sources stay messy. | Creating FRD entries automatically from pushed files. |
| P-024 | A PO **merges their own module's PR** once checks pass. A PR touching another PO's module or a shared entity needs that PO's approval. Amends P-013. A team rule until the Git Action exists. | GitHub does not let a PR author approve their own PR. | Requiring a second approver on every PR. |
| P-025 | One **short branch per module and phase**, such as `frd/tms-phase3`. | On one permanent branch per PO, unfinished work holds up finished work. | A permanent branch per PO. |
| P-026 | The common FRD repo is **new and private**. | This repo is public and holds mixed context. Enforcing branch rules on a private repo needs a paid GitHub plan. | A folder inside this repo. |
| P-027 | Source pointers read `<account>/<repo>@<commit>:<path>`. The ownership file uses GitHub **usernames**, never email addresses. Each PO's one-time setup: sign in, set the commit email, get write access to the FRD repo, give read access on the source repo. | Sources now sit under different accounts (D-014). | Pointers without the account. |
| P-028 | A company **GitHub organisation** owns all repos. | Pointers break if a PO leaves or deletes a personal repo. | Personal repos with collaborator access. |
