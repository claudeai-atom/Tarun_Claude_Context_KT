---
name: ams-research-findings-hardware-benchmarks
description: "Research findings on AMS hardware landscape, data capture, and open benchmark data sources, gathered 2026-08-01"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 29a6e93f-8bb4-4354-94aa-a8c3e728af26
  modified: 2026-08-01T11:10:07.509Z
---

**Status: future scope only — see [[ams-vision-benchmarking-roadmap]].** Not active work; do not fold into ATOM/BMS/TMS.

Research done 2026-08-01 to pre-answer questions the business team raised about AMS scope, so they have findings to filter rather than starting from zero.

**Hardware landscape** — four distinct categories, no single device covers all: force plates (VALD ForceDecks, Hawkin Dynamics — jump height/RFD/RSI/asymmetry), VBT devices (GymAware, Push Band, Vitruve — bar velocity/power/load-velocity profile), GPS/positional trackers (Catapult, STATSports, FieldWiz — speed/distance/accel for field sports), consumer wearables (Garmin, WHOOP, Polar — HR/HRV/sleep/recovery, open developer APIs via Garmin Connect/Apple HealthKit/Google Health/Health Connect, formats: FIT/JSON/GPX).

**Key finding on data capture**: force plate/VBT vendors expose derived metrics (jump height, RSI, asymmetry%), not raw force-time curves — that derivation is their proprietary IP. Realistic scope is aggregating the vendor-computed metric layer, not recomputing sports science in-house.

**Open benchmark data sources found**:
- World Athletics dataset: 2010-2025, ~1.58M performances, 214,914 athletes, 103 events (track & field elite tier)
- "120 Years of Olympic History" (Kaggle/opendatabay): 271,116 records, age/height/weight/sex/results, 1896-2022 (broad sport coverage, outcomes only — no training metrics)
- OpenProgression: open fitness-progression standard, 1.3M data points, peer-reviewed, age-adjustment multipliers (general-population/amateur tier)
- Khelo India / SAI: published sport-specific benchmark PDFs (e.g. hockey, weightlifting induction-weedout criteria) stratified by sport+age+gender+test — most India-specific precedent, but PDF norms not an API/structured dataset

**Biggest open gap**: outcome-level benchmarks (results, times, medals) are freely available; training-metric benchmarks (force plate/VBT neuromuscular data) are vendor- or institution-locked, no open source found. Likely needs a data partnership/licensing conversation rather than a pure integration effort.

**Why:** business team asked 5 scoping questions (hardware focus, data capture, AI processing, user preference mapping, benchmark sourcing) that need business decisions but benefit from parallel technical research first.

**How to apply:** hand this to business team as input for their filtering/prioritization pass. Open business decisions still needed: which hardware category to launch with; confirm platform is a metric-layer aggregator vs. raw-signal science platform; what "AI result" should look like to an athlete (needs athlete/coach interviews); whether to capture goal/intent in onboarding; how to close the training-metric benchmark gap (partnership vs. build own dataset over time).
