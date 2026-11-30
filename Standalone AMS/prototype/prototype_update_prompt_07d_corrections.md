# Prototype update 07d: Sports Science Library corrections and roster performance (2026-11-30), for AI Studio

Send **after** the answers to AI Studio's stage 3 questions have been applied. Paste everything below the divider.
Based on requirements v1.37 (PM-51) and `assessment_default_library.md` sections 3 and 3A.

---

Update the existing AMS prototype: **Sports Science Library corrections.** The code is the record of what exists. Some things below may already work: check, keep what is correct and fix only what is missing or broken.

## Rules for this change (follow strictly)
1. Build only what this message asks for. Do not add features, fields, roles, screens, statuses, calculations or messages that are not written here.
2. If something is missing, unclear or conflicting, do not guess. List it under "Questions" and show "Not specified" there.
3. Use text shown in quotes exactly as written.
4. Do not change, rename, remove or restyle features that work. Reuse existing components, data and access helpers.
5. Do not invent benchmark values, test methods or safety instructions. Label sample data "Demo data".
6. Front end only, local state, made-up data. Permission masking is visual only.
7. No placeholders or buttons that do nothing.
8. Everything saved must appear in its list at once and still be there after moving between screens.

**First,** for each create flow, trace the code from the button to the saved record and say why it fails. Then fix the cause; do not build a second copy of the screen.

## 1. Create test (Admin, Coach, S&C, Analyst, Biomechanist)
**Create test** button on Tests.
1. Choose type: Time, Distance or height, Count, Load, Score, Rating, Body measure.
2. Short form: name, quality, domain (automatic for Body measure), sports (optional, several), unit, better direction, valid min and max, attempts, counting rule (best, last, mean, median, sum), instructions. Starting values: Time s/lower/best; Distance cm/higher/best; Count higher/last; Load kg/higher/best; Score higher/best; Rating 1-5/higher/last; Body measure no direction/last.
3. "More settings": equipment, safety note, conditions, age limits, extra measures, main measure (needed with 2+ measures), sides, calculations.
4. Rating: scale of 3-10 whole levels; 1-20 criteria; each needs lowest, middle and highest descriptions; result = scores and their average (1 decimal).
5. **Save draft** > opens the test's detail page > add collaborators (optional) > **Choose validator** > validator presses **Validate** > **Mark Ready**. Self-validation shows "Validated by creator".
Checks: name 2-100 characters, unique; min below max; attempts 1-20; decimals 0-3. Show errors beside fields plus a summary linking to them; keep typed values. If Mark Ready is blocked, list each reason with a link.
**Use template** creates a filled draft that follows the same steps. **Copy** on a built-in test does too.

## 2. Create battery (same roles)
**Create battery** button on Test Batteries.
1. Details: name (required), description, sports (optional, several), intended group.
2. Add tests: searchable picker of **Ready tests only**, no test twice, reorder, station and note. Say why a draft or template can't be added.
3. Optional per item: variant by gender and age (block overlaps; say what happens if none match) or "either of these".
4. Optional overall ranking: at least 2 counted tests, weights (equal by default), measure or side. Ratings, body measures and no-direction measures can't count; each counted measure needs an unusual-result limit. Say why a row can't count.
5. **Save draft** and **Mark Ready** (needs at least one test). No battery validation. Detail page has Edit, Copy, Make inactive.

## 3. Create benchmark (draft: same roles; approve: Admin)
**New benchmark** button on Benchmarks, and **Add benchmark** on a test's detail page (test filled in).
1. Details: name, test and measure, form, **source (required)**, effective from, effective to (optional), purpose (optional), age rule if rows use age. Forms: cut-off, bands, target range. Rating: cut-off or bands. Body measure: bands or target range.
2. Rows: sport, event or position, gender, age from, age to, weight class, level (blank = any), plus: cut-off = "At least" or "At most" and a value; bands = order (1 is lowest level), label, from, to and which edge is included; target = low and high.
3. Check: block gaps, overlaps, shared edges, duplicate groups and wrong band order, with row number and reason.
4. Preview a sample athlete and value.
5. **Send for approval** (disabled while problems exist, with reason) > Admin **Approve** or **Reject** (reason) > Admin may mark main (one per measure and athlete group). A start date before today shows a warning.

## 4. Built-in test information
Each built-in test's detail page shows: quality, unit, better direction, method in brief, attempts, counted result, source "Fit India", and the note "Method summary only. Full instructions and safety note: Content not yet written." Label attempts and counted result "System default". Read-only.

| Test | Quality | Unit; better | Method in brief | Attempts; counted |
|---|---|---|---|---|
| Height | Body size and composition | cm, 0.1; none | Shoes off, back to wall, flat headpiece | 1; latest |
| Body mass | Body size and composition | kg, 0.1; none | Digital scale on hard floor; shoes and heavy clothing off | 1; latest |
| Body mass index | Body size and composition | kg/m²; none | Mass divided by height squared, same date | Calculated |
| Plate tapping | Coordination | s; lower | Two 20 cm discs, centres 60 cm apart; preferred hand does 25 full cycles over the other hand | 1, up to 5; best |
| Flamingo balance | Balance | falls; lower | Preferred leg on a beam, other foot held behind; stop the clock at each loss of balance; ends if over 15 falls in first 30 s | 1; latest |
| Partial curl-up, 30 s | Muscular endurance | count; higher | Knees bent, arms by sides, curl toward a second floor strip 6 inches away | 1; latest |
| Push-up (full) | Muscular endurance | count; higher | Straight body; lower to 90 degrees at elbows or a set marker; continue until rhythm can't be kept | 1; latest |
| Push-up (knees down) | Muscular endurance | count; higher | As full push-up with knees on floor; not comparable with it | 1; latest |
| Sit and reach (box) | Flexibility | cm; higher | Shoes off, feet against box with foot plate at the 23 cm mark, knees straight, hands level, hold 1-2 s | 1, up to 5; best |
| V sit and reach | Flexibility | cm, negatives allowed; higher | Floor tape lines, heels 8-12 inches apart | 3 practice reaches; the fourth |
| 50 m dash | Speed | s; lower | Standing still start, one foot forward; record timing method | 1, up to 5; best |
| 600 m run or walk | Aerobic endurance | min:sec; lower | Fastest pace; walking allowed | 1; latest |
| 2 km run or walk | Aerobic endurance | min:sec; lower | Fastest pace; walking allowed | 1; latest |
| Boat pose hold | Muscular endurance | s, 0-60; higher | Hold the pose; 60 shows "At maximum" | 1; latest |
| Tree pose hold, each side | Balance | s per side, 0-60; higher | Single-leg pose, both sides; 60 shows "At maximum" | 1 per side; latest |

Built-in batteries (read-only, can be copied, overall ranking off): **Fit India 5-8:** height, body mass, BMI, plate tapping, flamingo balance. **Fit India 9-18:** height, body mass, BMI, curl-up, push-up (female: knees down; male: full), sit and reach, 600 m, 50 m dash. No adult battery.

## 5. Athlete screens (switch to an athlete to see them; phone first, plain words)
- Sidebar: Sports Science Library > **My Tests**, **My Results**; separate **My Rosters**.
- **My Tests:** upcoming sessions soonest first; tests in session order with "How to do it" (method summary, safety note or "Content not yet written"). Empty: "No tests scheduled."
- **My Results:** one card per test: latest value and date, change in words with the earlier value and date plus "We can't yet tell if this is a real change.", level and "What this means", small trend graph that opens the test chart. Sections: own quality radar; History; All results; an **Anthropometry** link to the athlete-only view. No totals.
- **My Rosters:** list of current rosters (name, sport). Inside, tabs **About** (coach and Team Manager names), **Teammates** (names only), **Rankings**.
- **Rankings tab:** choose a test or scored battery. Show top 3 names and positions plus own row with own value and level; for overall, own position on each counted test. No filters, graph, points or others' values. Own gender and own age group only; fewer than 8 ranked: "Too few results to rank". No age group: "A ranking isn't available for you." Tab hidden when Admin has it off.
- Athletes never see staff names, correction reasons, body-measure benchmarks or others' values.

## 6. Roster page (staff): new Performance tab and rankings link
Add tab **Performance** to each existing roster page, **staff only**. Keep existing roster content. Period: last 12 months. Test selector and **Open rankings** link (this roster pre-selected).
- **Testing progress:** per selected test, "n of m tested", with who has and hasn't a published result. A missing value is never zero.
- **Latest results:** one test at a time; each member's latest published result and date; **Table / Dot plot**; separated by gender and by one comparable version and method (show which). Dot plot: one value axis, need not start at zero, better direction labelled, **no positions**, table available, not colour alone. No dot plot for ratings. Imported results labelled "Imported".
- **Top athletes:** top 5 for the selected test, including ties, per gender, using roster ranking rules: at least 5 ranked athletes, test has an unusual-result limit, no imported results; never ratings. If not met, say why.
- No body measures, combined or "best athlete" score, or group trend graph. This tab changes nothing.

## 7. Graphs must be visible with demo data
Check each renders for at least one named athlete or roster, and add "Demo data" only where needed: performance trend graphs and test chart with 3+ dates; quality radar with 3+ qualities from main band benchmarks with stored readings; fat and fat-free mass stacked columns (flat, rounded tops, from zero, no 3D) over 3+ dates; anthropometry line and site charts; roster dot plot and top 5 (5+ in one gender); athlete roster ranking (8+ in one gender and age group, switched on). If a graph has no data, show an empty state saying what is missing. Never show "Better by", "Worse by", "Within test noise" or noise bars.

## Check before finishing
1. Create, save, leave and reopen one test, one rating test, one battery and one benchmark; take each to Ready or Approved.
2. A built-in test shows its method summary and settings.
3. As Coach: roster Performance tab, rankings, radar and Anthropometry all show data.
4. As athlete: My Tests, My Results, My Rosters and Rankings work and show nothing private.
5. Calendar, sessions, attendance, result recording and publishing still work.

## When you finish
For each numbered section, mark each item Done, Partly done or Not done, with file names and how to see it (which role and athlete or roster). State the cause of each create-flow failure. List anything added that was not asked for, and your Questions. Say "Not verified" for anything you have not confirmed.
