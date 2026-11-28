# Prototype update 04: Weekly load vs plan gauge (2026-11-27)

Apply after update 03 (which follows update 01). Based on PRD v1.3, section 12A. D39-D42 are unconfirmed.

---

Update the existing AMS prototype by adding one gauge, **"Weekly load vs plan"**, to the athlete profile. Change nothing else. Reuse existing load data, components and access rules.

## Where
- Athlete profile **Overview** tab: compact card (gauge, percentage, zone, planned and actual load). Clicking it opens the Training load tab.
- **Training load** tab: full card at the top, with a week selector (weeks start Monday; default is the current week, labelled "So far").
- Staff only. Do not show it in the athlete's own views. Do not add it as a column, filter or sort on the Athletes list.

## Calculation (per athlete, per week)
- A session is **compared** if it is Completed and Conducted, collects load, has planned effort, and the athlete was on its list at start (not Added after start, not Added in error).
- Planned = sum of planned effort x scheduled minutes. Actual = sum of the athlete's actual effort x their minutes, over the same sessions.
- Missed and Excused: keep in planned, add 0 to actual, and show both counts.
- If any compared session is Not Marked, or Present without effort: show "Not enough data" and how many are outstanding. No percentage, needle or zone. Never treat missing effort as zero.
- No compared session: show "No planned sessions to compare".
- Value = actual / planned x 100.

## Gauge
- Semicircle from 0% to 200%. Above 200%, pin the needle at the end and show the true number.
- Zones, using the unrounded value: under 80 **Below plan**; 80 to 120 inclusive **On plan**; over 120 **Above plan**. Always show the zone as text. Use neutral blue and grey shades, not red or green.
- Admin only: a small "Edit ranges" control. One range for the organisation, lower limit below 100, upper above 100. Record who changed it and when.
- Full card also shows: planned load, actual load, "X of Y sessions compared" (Y = the week's ended sessions that collect load), actual load outside the comparison, Missed and Excused counts, and "Includes group-applied ratings" when true.
- Always show: "Compares training with the plan. It does not show whether the plan is right for this athlete." Also show the ranges in use and "Staff-rated load. Training outside AMS is not included. Excludes private sessions."
- Never use the words overtraining, undertraining, optimal, safe or injury risk. No ACWR on this gauge.

## Demo data
Using the current week at the demo clock, give separate athletes: On plan, Below plan with a missed session, Above plan, Not enough data, and No planned sessions to compare. Give one of them a session with actual load but no planned effort.

## Check before finishing
1. 1,800 actual against 2,000 planned shows 90%, On plan.
2. A missing rating shows "Not enough data", not a lower percentage.
3. The same gauge value appears on Overview and Training load.
4. An athlete login never sees the gauge.
