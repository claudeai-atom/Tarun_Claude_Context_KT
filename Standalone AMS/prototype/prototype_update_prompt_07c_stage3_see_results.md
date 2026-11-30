# Prototype update 07, stage 3 of 3: See results (2026-11-30), for AI Studio

Apply only after stage 2 passes its checks. Everything below the divider.

---

Update the existing AMS prototype: **Sports Science Library, stage 3 of 3: See results.** This module is information-heavy with long tasks, so ease of use matters as much as features. Desktop first; result entry and athlete screens must work well on a phone.

## Rules for this change (follow strictly)
1. Build only what this message asks for. Do not add features, fields, roles, screens, statuses, calculations or messages that are not written here.
2. If something is missing, unclear or conflicting, do not guess. List it under "Questions" and show "Not specified" in that spot.
3. Use text shown in quotes exactly as written.
4. Do not change, rename, remove or restyle existing features unless listed. Reuse existing components, data and access helpers.
5. Do not invent benchmark values, test methods or safety instructions. Use only the sample data requested and label it "Demo data".
6. Front end only: no real back end and no outside services. Local state, made-up data. Permission masking is visual, not security.
7. Do not replace requested behaviour with a placeholder or a button that does nothing. Do not add pages or links that belong to a later stage.
8. "What it does" wins over "How it must work" if they conflict.

# How it must work

Reuse the shared components and rules built in stages 1 and 2.

## A10. Charts and profile
- Don't show everything at once. Performance sub-tabs: Overview, Test detail, History, All results. Anthropometry: summary cards and body composition first, then collapsible groups (Body size, Skinfolds, Girths, Breadths).
- Each ChartCard has a plain title with unit, "Lower is better" where relevant, direct labels or legend, tooltip on hover, tap **and keyboard focus**, a short text summary of latest value and change, and a table view. Different shapes or line styles as well as colour. Load small charts only when scrolled into view.
- Optional chart layers are off by default under "Show". Fewer than 3 points: show values and simple points, not a trend line.
- Phone: one chart per row, readable ticks, no pinch needed. Radar becomes bars when rules require.
- Rankings: a title sentence always states test, method, gender, group, Latest/Best, period and count ("9 of 12 ranked"). "Who is missing" explains why per athlete. Keep the title and header visible while scrolling.

## A11. Athlete screens
Phone first, plain words, no staff terms (typical error, comparable, provisional). One test per card: latest value, change in words, level explained on tap. No dense tables.

# What it does

## Navigation
- Add Rankings to the staff sidebar. Athlete: Sports Science Library > **My Tests**, **My Results**; separate **My Rosters** (About, Teammates names only, Rankings).

## Representation
- **Never show** "Better by", "Worse by", "Within test noise" or noise bars. Show change like "0.09 s faster than 4.62 s on 12 Jan" + **"We can't yet tell if this is a real change."** Neutral colour. Ratings and body measures: Up / Down / Same value.
- Athlete profile: replace the demo Performance tab. **Performance:** Previous/Baseline switch; counts (Better direction, Worse direction, both "not confirmed"; No direction; First result); rows by quality with trend sparkline and level; missing list; test chart (real date axis, flipped for lower-is-better, baseline flag, best star, imported marker, line break on method change); History graphs/table by Dates or Rounds; All results. Admin, Coach, S&C set baselines.
- **Quality radar:** benchmark level / levels, one spoke per quality (average); main band benchmarks only; "Not on this chart" list; bars if under 3 spokes or over 8 on phone; compare one of previous/baseline. Caption: "Shows benchmark levels reached, not overall ability. The size of the shape has no meaning, and levels from different benchmarks may not be equally hard."
- New **Anthropometry** tab (all staff; athlete own): latest value cards; stacked fat + fat-free mass columns (flat, rounded tops, from zero, no 3D); lines for body fat %, mass, height, skinfold sum, waist-to-hip; small multiples per skinfold and girth; sitting height, arm span, breadths as value + sparkline. Don't join different methods. No ratings or good/bad colours. Body measures don't repeat under Performance.
- Session Results: only this session's data. Staff dot plot per test (by gender, no positions; not ratings/body measures); anthropometry column and site chart with View trend.
- **Rankings** (staff): Roster, Session, Round, Centre. Gender required; age group (Admin-defined, no overlap), weight class, event, and sport (Centre) filters; Latest/Best; period 12 months; one comparable method per ranking; minimum 5; top 10 + full list; ties share rank. Per test: Table / **Dot plot** (axis may not start at zero, direction labelled). Overall for scored battery: only athletes with all tests; points = (beaten + 0.5 x tied)/(ranked - 1) x 100, weighted; label "Position within this group on these tests". Measures need an unusual limit. Never rank ratings, body measures or imports. Preview athlete view.
- **Athlete rankings:** no graph, filters or others' values or points; top 3 names + own position; minimum 8; own gender; roster ranking within own age group, off until Admin switches on; no round or centre ranking. Session ranking appears when no result is waiting or the window closes.
- My Tests (upcoming, how-to; if version unsettled: test name + "Your version will be confirmed at the session"). My Results (list with latest, change, level, sparkline, own radar; no totals).
- Every screen: loading, empty, error, no-access states.

## Demo data
Reuse data from stages 1 and 2. Give each athlete 3-4 testing dates, including a method change and an imported result; add skinfold and body composition history. Keep one roster large enough for athlete rankings (8+ ranked in one gender and age group) and one that shows "Too few results to rank".

## Check before finishing
1. Walk end to end: view profile, anthropometry and rankings as Coach and as athlete.
2. Athlete sees no body-measure benchmark, staff names, other athletes' values, ranking graph or centre ranking.
3. No "Better by", "Worse by", "Within test noise" or noise bars anywhere, including screens from earlier stages.
4. Staff ranking needs 5 athletes, athlete ranking 8; imported results are not ranked; a missing value is never zero.
5. Every chart works by tap and keyboard, has a table view and does not rely on colour alone.
6. Check one body composition column and one overall score against hand calculations.
7. Benchmark levels and round results created in stages 1 and 2 show correctly.

## When you finish
For each requirement in this message, mark it Done, Partly done or Not done and say where to see it. List anything you added that was not asked for, and your Questions.
