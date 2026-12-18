# Product FRD scaffold and TMS pilot: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create the `Product FRD/` folder with a checker that enforces the FRD format, ownership file, roadmap and entity rules, then convert TMS's locked items into it as the first pilot.

**Architecture:** Markdown FRDs with one fenced YAML block per requirement version are the source of truth. A small Python package (`frdcheck`) parses them, checks rules, and rebuilds a SQLite index. Governance files (`owners.yml`, vocabulary, template, `CLAUDE.md`) define who owns what and how the agent behaves. TMS is converted by extracting only items its sources mark as locked or confirmed.

> **Changes since this plan was written (2026-12-18), see `02-decisions.md`:** POs keep sources under their own Git IDs (D-014) and push FRDs to one common repo (D-015). Still to confirm before the branch is pushed: a new private FRD repo as the target (P-026, Q13), which replaces the `Product FRD/` folder and branch in this repo, and source pointers with the account name, `<account>/<repo>@<commit>:<path>` (P-027).

**Tech Stack:** Python 3 (stdlib `sqlite3`, `argparse`, `subprocess`), PyYAML, pytest. Git for timestamps.

**Spec:** `Product Agent/02-decisions.md` (D-004, D-005, D-008, D-011, P-012 to P-019), `Product Agent/03-architecture.md`, `Product Agent/05-open-questions.md`.

## Global Constraints

- Statuses allowed in an FRD file: `Locked`, `Superseded`. (Vocabulary elsewhere also has `Proposed`, `Open`, `Experiment`; those never go in an FRD, per D-004.)
- Requirement id pattern: `REQ-<MODULECODE>-<NNN>`, three digits. `MODULECODE` = module folder name uppercased with `-` removed (`tms` gives `TMS`).
- Versions are append-only. A change adds a new block with `version` +1 and `supersedes: <id>@<previous version>`. The older block's status becomes `Superseded`. Exactly one `Locked` version per id.
- Source pointer format: `<repo>@<commit>:<path>` where commit is 7 to 40 hex characters.
- Public repo: no personal names, emails, or Figma file links in any committed file. Owner names stay `<unassigned>` until the PM supplies them.
- Work on a worktree branch from `origin/main`, branch `product-frd-scaffold-2026-12-18`. Push the branch only. The lock is a merged pull request, so do not push to `main`.
- Files are read and written as UTF-8 and must tolerate CRLF line endings.
- Run tests from `Product FRD/tools`: `python -m pytest tests -q`.

## Review Focus

1. A requirement whose YAML `id` or `version` differs from its heading: must be an ERROR naming the file and line, never silently accepted.
2. Two `Locked` versions of the same id (a forgotten supersede): must be an ERROR.
3. A roadmap with zero or two phases marked `next_push`: must be an ERROR.
4. FRD files saved with CRLF endings (this repo's Git warns about LF to CRLF): must parse identically.
5. Owners file with `<unassigned>` values: passes by default, fails with `--strict`, so the scaffold is usable before names exist.

---

## File Structure

```
Product FRD/
├─ README.md, CLAUDE.md
├─ governance/{owners.yml, status-vocabulary.md, frd-template.md}
├─ shared/entities.yml
├─ modules/tms/{frd/phase-N.md, roadmap.yml, sources.yml}
├─ pilot/{tms-conversion-report.md, tms-winston-report.md}
├─ index/            (generated, gitignored)
└─ tools/frdcheck/{__init__,parse,rules,roadmap,index,cli,__main__}.py
   tools/tests/test_{parse,rules,roadmap,index,cli}.py
```

### Task 1: Requirement parser

**Files:**
- Create: `Product FRD/tools/frdcheck/__init__.py`, `parse.py`
- Test: `Product FRD/tools/tests/test_parse.py`

**Interfaces:**
- Produces: `Finding(severity: str, rule: str, where: str, message: str)` (dataclass; severity is `"ERROR"` or `"GAP"`).
- Produces: `Requirement` (frozen dataclass): `id: str, version: int, module: str, phase: int, status: str, title: str, depends_on: tuple[str, ...], defines: tuple[str, ...], sources: tuple[str, ...], supersedes: str | None, file: Path, line: int`.
- Produces: `parse_file(path: Path) -> tuple[list[Requirement], list[Finding]]`.

Block format the parser reads (heading, then a fenced `yaml` block on the next non-blank lines, then optional prose):

````
### REQ-TMS-001 v1 - Title text
```yaml
id: REQ-TMS-001
version: 1
module: tms
phase: 1
status: Locked
depends_on: []
defines: []
sources: ["Tarun_Claude_Context_KT@c1c0b02:TMS/module_tms.md"]
```
````

- [ ] **Step 1: Verify tooling.** Run `python -c "import yaml, pytest"`; expected no output. If it fails, `python -m pip install pyyaml pytest`.
- [ ] **Step 2: Write failing tests** in `test_parse.py`: `test_parses_one_block` (all fields equal the example above, `line` is the heading line), `test_crlf_file_parses_identically` (same content with `\r\n` yields equal requirements), `test_heading_yaml_mismatch_is_error` (heading `REQ-TMS-002 v1` over YAML id `REQ-TMS-001` gives one `Finding` with `severity == "ERROR"`, rule `"R0-format"`, and `where` containing the line number), `test_missing_yaml_block_is_error`, `test_multiple_blocks_in_file`.
- [ ] **Step 3: Run** `python -m pytest tests/test_parse.py -q`; expected FAIL (module missing).
- [ ] **Step 4: Implement** `parse_file`. Read with `encoding="utf-8-sig"` and normalise `\r\n`. Find headings with `^### (REQ-[A-Z0-9]+-\d{3}) v(\d+)`; load the next fenced yaml with `yaml.safe_load`. Missing optional keys default to empty tuples or `None`.
- [ ] **Step 5: Run tests;** expected PASS.
- [ ] **Step 6: Commit** (include this plan file): `git add "Product Agent/plan-01-frd-scaffold-and-tms-pilot.md" "Product FRD" && git commit -m "Add FRD requirement parser"`

### Task 2: Requirement rules

**Files:**
- Create: `Product FRD/tools/frdcheck/rules.py`
- Test: `Product FRD/tools/tests/test_rules.py`

**Interfaces:**
- Consumes: `Requirement`, `Finding` from Task 1.
- Produces: `check_requirements(reqs: list[Requirement], entities: dict[str, str]) -> list[Finding]`, where `entities` maps entity name to owner module slug.

Rules and their `rule` codes:
`R1-id` id matches pattern and its module code equals the `module` field (ERROR); `(id, version)` unique (ERROR).
`R2-status` status in `{Locked, Superseded}` (ERROR).
`R3-versions` version 1 has no `supersedes`; version n>1 has `supersedes == "<id>@<n-1>"` and that block exists with status `Superseded`; exactly one `Locked` per id and it is the highest version (all ERROR).
`R4-source` every source matches `^[^@\s]+@[0-9a-f]{7,40}:.+$` (ERROR).
`R5-dependency` each `depends_on` id must exist as a `Locked` requirement; otherwise GAP whose message names the owning module code taken from the id ("blocker for module X").
`R6-entity` each name in `defines` must be in `entities` and owned by the requirement's own module (ERROR otherwise, message names the actual owner).
`R9-phase` a requirement depending on a requirement with a higher `phase` gives GAP "phase leakage".

- [ ] **Step 1: Write failing tests**, one per rule code, each building small `Requirement` lists: `test_duplicate_id_version_is_error`, `test_two_locked_versions_is_error` (Review Focus 2), `test_supersede_chain_valid_passes`, `test_bad_source_pointer_is_error`, `test_unresolved_dependency_is_gap_naming_module`, `test_entity_defined_by_non_owner_is_error`, `test_phase_leakage_is_gap`, `test_clean_set_has_no_findings`.
- [ ] **Step 2: Run;** expected FAIL.
- [ ] **Step 3: Implement** `check_requirements` as one function that calls a private helper per rule.
- [ ] **Step 4: Run;** expected PASS.
- [ ] **Step 5: Commit** `Add FRD requirement rules`.

### Task 3: Owners and roadmap checks

**Files:**
- Create: `Product FRD/tools/frdcheck/roadmap.py`
- Test: `Product FRD/tools/tests/test_roadmap.py`

**Interfaces:**
- Consumes: `Requirement`, `Finding`.
- Produces: `check_owners(owners: dict, strict: bool) -> list[Finding]` and `check_roadmap(module: str, roadmap: dict, reqs: list[Requirement]) -> list[Finding]`.

`owners` shape: `{module: {product_owner, po_backup, design_owner, design_backup, ...}}`. Missing key is an ERROR (`R7-owners`). Value `<unassigned>` is a GAP, or an ERROR when `strict`.
`roadmap` shape: `{phases: [{phase: int, next_push: bool, items: [REQ ids]}]}`. Exactly one phase with `next_push: true` (ERROR `R8-roadmap`, Review Focus 3). Each item must resolve to a `Locked` requirement of that module and same phase; otherwise GAP `R8-roadmap-gap` ("roadmap item has no locked requirement").

- [ ] **Step 1: Write failing tests:** `test_missing_backup_key_is_error`, `test_unassigned_is_gap_by_default`, `test_unassigned_is_error_when_strict` (Review Focus 5), `test_zero_next_push_is_error`, `test_two_next_push_is_error`, `test_item_without_locked_requirement_is_gap`, `test_item_in_wrong_phase_is_gap`.
- [ ] **Step 2: Run;** FAIL. **Step 3: Implement.** **Step 4: Run;** PASS.
- [ ] **Step 5: Commit** `Add owners and roadmap checks`.

### Task 4: SQLite index

**Files:**
- Create: `Product FRD/tools/frdcheck/index.py`
- Test: `Product FRD/tools/tests/test_index.py`

**Interfaces:**
- Consumes: `parse_file`.
- Produces: `build_index(root: Path, db_path: Path) -> int` (returns number of requirement rows). Tables: `requirement(id, version, module, phase, status, title, file, decided_at)`, `dependency(id, version, depends_on)`, `source(id, version, pointer)`, `entity_def(id, version, entity)`.

`decided_at` is the committer time (ISO 8601) of the commit that introduced the block's heading line: `git blame -L <line>,<line> --porcelain` to get the sha, then `git show -s --format=%cI <sha>`. Files not yet committed get `NULL`.

- [ ] **Step 1: Write failing tests** using a `tmp_path` Git repo (`git init`, commit one FRD file): `test_index_has_row_per_block`, `test_decided_at_matches_commit_time` (commit with `GIT_COMMITTER_DATE` set; assert equal), `test_uncommitted_file_has_null_decided_at`, `test_query_as_of_date_returns_earlier_version` (two commits, a supersede in the second; selecting rows with `decided_at <= first commit time` returns only version 1).
- [ ] **Step 2: Run;** FAIL. **Step 3: Implement.** **Step 4: Run;** PASS.
- [ ] **Step 5: Commit** `Add SQLite index builder`.

### Task 5: CLI, governance files and spec fixes

**Files:**
- Create: `Product FRD/tools/frdcheck/cli.py`, `__main__.py`; `Product FRD/governance/{owners.yml, status-vocabulary.md, frd-template.md}`; `Product FRD/shared/entities.yml`; `Product FRD/README.md`, `CLAUDE.md`; `Product FRD/.gitignore` (ignores `index/`).
- Modify: `Product Agent/02-decisions.md`, `Product Agent/03-architecture.md`, `Product Agent/05-open-questions.md`
- Test: `Product FRD/tools/tests/test_cli.py`

**Interfaces:**
- Produces: `main(argv: list[str]) -> int`. Commands: `check <root> [--strict] [--fail-on-gap]` and `index <root> --out <db>`. Exit code 1 if any ERROR, or any GAP with `--fail-on-gap`. Prints one line per finding: `SEVERITY rule where: message`.

Content decisions:
- `owners.yml` lists only `tms` and `design-system`, all four owner fields `<unassigned>`. Other modules appear as a comment "pending module list (Q6)", because the Figma list of 19 and the PM's "about 18" disagree.
- `status-vocabulary.md` holds the five statuses and the rule that only `Locked` and `Superseded` appear in FRD files.
- `frd-template.md` holds the block format from Task 1 and the append-only supersede example.
- `CLAUDE.md` tells the agent: read FRDs only for final requirements; source repos are context; never edit another module's folder; report gaps, do not design around them; design only the roadmap's `next_push` phase.
- Spec fix: in `03`, reword check 1 to "a roadmap item with no Locked requirement is reported as a gap" (FRDs hold Locked and Superseded only, per D-004). D-012 and the Q5 answer are already recorded.

- [ ] **Step 1: Write failing tests** in `test_cli.py` (use a `tmp_path` root): `test_check_clean_root_exits_0`, `test_check_error_exits_1`, `test_gap_exits_0_unless_fail_on_gap`, `test_strict_fails_on_unassigned_owner`, `test_index_command_creates_db`.
- [ ] **Step 2: Run;** FAIL. **Step 3: Implement** the CLI wiring the loaders for `owners.yml`, `shared/entities.yml`, each `modules/*/roadmap.yml` and `modules/*/frd/*.md`. **Step 4: Write the governance files and spec fixes.**
- [ ] **Step 5: Run** `python -m pytest tests -q` (all pass) and `python -m frdcheck check ".."` from `tools` (exit 0; expect GAP lines for unassigned owners).
- [ ] **Step 6: Commit** `Add FRD CLI, governance files and spec fixes`.

### Task 6: Convert TMS locked items

**Files:**
- Create: `Product FRD/modules/tms/{frd/phase-<N>.md, roadmap.yml, sources.yml}`, `Product FRD/pilot/tms-conversion-report.md`
- Modify: `Product FRD/shared/entities.yml` (add entities TMS owns, if any are defined by converted items)

**Interfaces:**
- Consumes: the Task 1 block format and the Task 5 CLI.
- Produces: a TMS FRD that passes `frdcheck check` with no ERROR.

Rules for the conversion (these are the decisions the executor cannot make alone):
- Phase `<N>` is the TMS phase that `TMS/session_handoff_2026-12-14.md` and `TMS/tms_phase3_feature_list_draft.md` mark as current. If they do not agree, stop and ask the PM which phase is the pilot.
- Create a requirement only where a source file states the item is locked or confirmed (words "LOCKED" or "confirmed", with a date where given, for example the B3 lock of 2026-12-11 and the B5 confirmation of 2026-12-07). Everything else goes to the report, not the FRD.
- Each requirement gets one `sources` pointer to `Tarun_Claude_Context_KT@<current origin/main sha>:<path>` for the file it came from, and cites the line or section in its prose.
- The report lists every excluded item (open, proposed, deferred, or ambiguous) with file and line, and the reason it was excluded.

- [ ] **Step 1:** Read the two phase-marking files; write the chosen phase and the evidence for it at the top of the report.
- [ ] **Step 2:** Scan `TMS/*.md` and `TMS/source_register_scoring_rules.md` for locked or confirmed statements; list candidates in the report (file, line, quoted status words).
- [ ] **Step 3:** Write `phase-<N>.md` with one block per candidate, ids from `REQ-TMS-001` upward, in the order found. `depends_on` only where the source says one item relies on another.
- [ ] **Step 4:** Write `roadmap.yml` with that phase marked `next_push: true` and `items` listing the ids; `sources.yml` listing every source file path with the pinned sha.
- [ ] **Step 5: Run** `python -m frdcheck check ".." --fail-on-gap`; expected exit 0, or list each remaining GAP in the report.
- [ ] **Step 6: Commit** `Convert TMS locked items into the FRD template`.

### Task 7: Winston check and pull request

**Files:**
- Create: `Product FRD/pilot/tms-winston-report.md`

- [ ] **Step 1:** Run the `winston-architect` agent (read-only) over `Product FRD/modules/tms` and the TMS source files it points to; save its ranked findings verbatim, then add a short section "What the checker alone would not have caught".
- [ ] **Step 2: Commit** the report: `git commit -m "Add Winston report for the TMS pilot"`.
- [ ] **Step 3:** Push the branch: `git push -u origin product-frd-scaffold-2026-12-18`. Do not push to `main`.
- [ ] **Step 4:** Give the PM the pull request link for review. Merging it is the first lock.

---

## Self-review notes

- **Coverage:** D-004 (Task 2 R2, Task 5 vocabulary), D-005 (Task 3 roadmap), D-008 and P-014 (Task 4 index), D-011 (Task 3 owners), P-017/P-020 (out of scope here: design generation comes after this pilot), P-019 (Task 2 R4 plus Task 6 pinned shas).
- **Spec conflict fixed in Task 5:** `03` said a roadmap item could be "only Proposed in the FRD", which contradicts D-004 (FRDs hold only locked items). The plan resolves it as "no Locked requirement".
- **Out of scope:** Figma library cleanup, design generation, GitHub Action (approach B), the real module list (Q6).
