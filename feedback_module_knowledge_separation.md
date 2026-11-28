---
name: feedback-module-knowledge-separation
description: Keep Sports Platform module knowledge (FMS, BMS, TMS, AMS, etc.) in separate memory files, never merged
metadata:
  type: feedback
---

When ingesting handoff docs for Sports Platform modules, create one memory file per module rather than merging multiple modules into a single doc.

**Why:** Tarun works on each module as a distinct product area (previously as separate ChatGPT Projects per module), and explicitly asked to manage them separately even though the modules reference each other. Mirrors the platform's own architecture principle — modules interconnect via referenced IDs but never own each other's data.

**How to apply:** When a new module handoff doc arrives (e.g. TMS, AMS, Attendance, Ticketing), write it to its own `module_<name>.md` file with `type: project`, cross-link related modules via `[[module-x]]`, and add one line to MEMORY.md. Don't fold new modules into [[module-fms]] or [[module-bms]] even when they share entities or decisions.
