---
name: ams-vision-benchmarking-roadmap
description: "CEO's vision for an Athlete Management System (AMS) centered on benchmarking + AI-driven roadmap, discussed 2026-08-01"
metadata: 
  node_type: memory
  type: project
  originSessionId: 29a6e93f-8bb4-4354-94aa-a8c3e728af26
  modified: 2026-08-31T07:24:22.167Z
---

**Status: future scope only — not active work.** This is a CEO vision-stage discussion kept for context, deliberately separate from current in-flight modules (ATOM, BMS, TMS). Do not merge, cross-reference into, or let it influence active PRD/design work on those modules unless the user explicitly says to start working on AMS.

CEO discussion (2026-08-01) framed AMS not as a data-collection tool but as a three-layer system: (1) hardware-agnostic data ingestion via APIs (Garmin, force plates, resistance machines, manual coach input), (2) a multi-tier benchmark repository (Global/National/State/District, segmented by sport, age, and other variables), (3) an AI layer that positions an individual athlete against those benchmarks and generates a personalized gap analysis + roadmap, with athlete-logged improvement data feeding back as a closed loop.

**Why:** Core problem is India's athletic development being intuition-driven ("trust the process") rather than data-driven. Athletes/coaches have fragmented hardware data with no unified interpretation layer and no benchmark to compare against, so nobody can tell if training is actually working. This is framed as the reason so few athletes convert from the competing pool to the elite pyramid — outcomes get attributed to luck instead of diagnosable, correctable gaps. Target users span professional, amateur, and any-level athlete — a "go-to platform for clarity," not just a pro-athlete tool.

**How to apply:** Do not act on this or fold it into current module work. Only revisit when the user explicitly signals AMS/CSC is moving from vision to active planning. At that point: route design work through sportstech-reviewer for architecture/data critique. Open risks flagged during initial analysis that should be resolved before/during PRD: (a) where initial Global/National/State benchmark data actually comes from, (b) normalization spec across heterogeneous hardware (force plates vs. wearables vs. resistance machines output different units/protocols), (c) cold-start problem — AI roadmap needs a minimum viable benchmark data set per sport/age/level before it's credible, (d) incentive model to get institutions to contribute proprietary equipment data into a shared benchmark layer.

**Update 2026-08-31:** This vision has since surfaced as a formal architecture doc under the name **Central Sports Cerebrum (CSC)** — same three-layer structure (ATOM ingestion → multi-tier benchmark → AI trajectory/gap analysis), now with named tiers (District/State/National/International = T4-T1), "Above/On/Below the Curve" percentile classification, and a new B2C freemium/subscription monetization model (Free / Pro Athlete / Pro Coach&Scout) not present in the original discussion. Still explicitly confirmed by the user as vision-stage, not active — status unchanged, do not merge into TMS/AMS/GMS active work yet. Noting the CSC name so it's recognized if it resurfaces.
