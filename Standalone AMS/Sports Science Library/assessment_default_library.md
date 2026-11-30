# Standalone AMS — Qualities and Default Test Library (v0.2, 2026-11-29)

> Part of the **Sports Science Library**. Build requirements: `FRS_sports_science_library.md` (it wins where this file differs).

**PM decisions (PM-07, 2026-11-29):** classify tests with five labels (domain, quality, sport relevance, result form, access); medical and psychological screening stay in their own modules; widen the quality list; ship default tests ready to use.
**PM-09 (2026-11-29):** the system will ship **ready-made built-in tests**, going ahead on the research gathered. Applied as: **Set 1 (15 tests, methods read in official documents) is approved to build in.** Set 2 stays in draft, because the research did not verify its methods.
Everything else is **[PROPOSED]**.

---

## 1. Quality list
**Use:** each test has **one primary quality** (drives profile and report grouping) and optional secondary qualities. Two levels: group, then quality. Groups are fixed. An Admin may add a quality inside a group. A quality never controls access.

**Basis:** Fit India names body composition, strength, muscular endurance, flexibility, cardiovascular endurance, speed, coordination and balance [EXT-24, EXT-25]. Agility, power, mobility, stability and reactive strength appear in other material seen only as summaries or vendor pages [EXT-22, EXT-26]. **The grouping and the finer qualities are our proposal from general knowledge and need a sports scientist.**

| Group | Qualities | Plain meaning |
|---|---|---|
| **Speed** | Acceleration; Maximum speed; Speed endurance | Getting fast, top speed, holding it |
| **Agility and change of direction** | Change of direction (planned); Reactive agility (responds to a signal) | Keep apart: a planned course does not test reaction |
| **Power** | Jump power; Throwing or upper-body power; Reactive strength | Force produced quickly |
| **Strength** | Maximal strength; Relative strength; Isometric strength; Grip strength | How much force |
| **Muscular endurance** | Upper body; Lower body; Trunk | Repeating or holding effort |
| **Aerobic endurance** | Continuous; Intermittent | Longer efforts, with or without breaks |
| **Anaerobic fitness** | Short-effort power and capacity; Repeated sprint ability | Hard short efforts |
| **Mobility** | Joint range with control (ankle, hip, shoulder, spine) | Usable range at a joint |
| **Flexibility** | Muscle and soft-tissue length | Reach and stretch range |
| **Stability and control** | Trunk stability; Joint stability and control | Holding position under load or movement |
| **Balance** | Static; Dynamic | Still or while moving |
| **Coordination** | Limb coordination; Hand-eye and foot-eye; Rhythm and timing | Organising movement |
| **Reaction** | Reaction time; Decision and anticipation | Responding to signals |
| **Movement skill** | Fundamental movement; Landing and running mechanics | How well a movement is done |
| **Body size and composition** | Size and proportions; Body mass; Composition | Body measures domain |
| **Sport skill** | Technique; Accuracy; Game or tactical skill | Sport skill domain, defined per sport |

Boundaries to confirm: reaction tests may be psychology (set by **domain**); movement screens led by medical staff belong to the Medical module.

---

## 2. How default tests work
| Rule | Detail |
|---|---|
| System tests are read-only | An organisation switches one on, or copies it to change it. A copy with a changed method is a **different test** and is not comparable by default |
| Versioned | A system update creates a new version. It never changes past results or organisation copies |
| **Built-in status** | Set 1 is approved to build in (PM-09). Each test shows its source. **No sports scientist has reviewed them;** review is still recommended before launch. Set 2 is not built in until its method is verified from a source |
| **No default benchmarks** | Tests ship without pass levels (see section 6) |
| Sport-neutral | One shared test; sports use it through batteries |
| Our own wording | Write instructions ourselves; do not copy source text, pictures or video. Legal to confirm reuse rights and attribution |
| Domain | Release 1: physical performance, sport skill, basic body measures. No medical or psychology tests |

**Status meaning:** **S** = method read in an official document (has gaps, filled by section 3A); approved to build in. **D** = draft from general knowledge; **method not verified; must not ship until checked.**

---

## 3. Set 1: source-backed tests (status S)
From the Fit India protocols for ages 5-18 [EXT-24] and 18-65 [EXT-25], summarised in our words. Ranges, decimals and safety notes still need defining.

| ID | Test | Primary quality | Result | Better | Method in brief | Gaps in source | Used for ages |
|---|---|---|---|---|---|---|---|
| DT-01 | Height | Size and proportions | cm, to 0.1 | None | Shoes off, back to wall, flat headpiece | Trials | Both |
| DT-02 | Body mass | Body mass | kg, to one decimal | None | Digital scale on hard floor, shoes and heavy clothing off | Trials, time of day | Both |
| DT-03 | Body mass index (calculated) | Composition | kg/m² | None | Mass divided by height squared | Does not separate muscle from fat; no athlete rating | Both |
| DT-04 | Plate tapping | Limb coordination | Seconds | Lower | Two 20 cm discs, centres 60 cm apart; preferred hand does 25 full cycles over the other hand | Trials | 5-8 |
| DT-05 | Flamingo balance | Static balance | Falls in 60 s of balancing | Lower | Preferred leg on a beam, other foot held behind; stop the clock at each loss of balance. Ends if over 15 falls in first 30 s | Result to record when ended early | Both (school list: 5-8) |
| DT-06 | Partial curl-up, 30 s | Trunk muscular endurance | Count | Higher | Knees bent, arms by sides, curl toward a second floor strip 6 inches away | What makes a repetition invalid | Both |
| DT-07 | Push-up (full) | Upper-body muscular endurance | Count | Higher | Straight body; lower to 90° at elbows or a set marker; continue until unable to keep rhythm | Time limit, rhythm; the text also allows stopping at a target number | School: boys. Adults: male |
| DT-08 | Push-up (knees down) | Upper-body muscular endurance | Count | Higher | As DT-07 with knees on floor | Same. **Separate test; not comparable with DT-07** | School: girls. Adults: female |
| DT-09 | Sit and reach (box) | Flexibility | cm | Higher | Shoes off, feet against box with the foot plate at the 23 cm mark, knees straight, hands level, hold 1-2 s | Scored trials and counting rule | 9-18 |
| DT-10 | V sit and reach | Flexibility | cm | Higher | Floor tape lines, heels 8-12 inches apart; three tries, fourth held 3 s is recorded | Source marks the tape in half-inches but records cm | 18-65 |
| DT-11 | 50 m dash | Maximum speed (source: acceleration and speed) | Seconds | Lower | Standing still start, one foot forward | Trials, timing device, surface | 9-18 |
| DT-12 | 600 m run or walk | Continuous aerobic endurance | Min:sec | Lower | Fastest pace; walking allowed | Surface rules beyond a flat track or ground | 9-18 |
| DT-13 | 2 km run or walk | Continuous aerobic endurance | Min:sec | Lower | As DT-12 over 2 km | Same | 18-65 |
| DT-14 | Boat pose hold (Naukasana) | Trunk muscular endurance (source: strength) | Seconds | Higher | Hold the pose; recorded 10-60 s | How to record under 10 s; capped at 60 s, so it may not separate trained athletes | 18-65 |
| DT-15 | Tree pose hold (Vrikshasana), each side | Static balance | Seconds per side | Higher | Single-leg pose, both sides; recorded 10-60 s | Same cap problem | 18-65 |

**Most trial counts are not stated.** The testing lead must set trials and the counting rule for each; we will not guess them silently.

**These are school and general adult fitness tests.** Several have limits for high-performance athletes. They are a safe start, not a high-performance battery.

---

## 3A. Built-in settings that fill the gaps [PROPOSED product defaults]
**These are our product choices, not from Fit India.** The screen labels them "System default". An organisation changes them by copying the test.
| Tests | Trials | Counted | Input check | Ranked? |
|---|---|---|---|---|
| DT-01, DT-02 Height, body mass | 1 | Latest | Number above 0 | Never |
| DT-03 BMI | Calculated from height and mass of the same date | - | Both inputs needed | Never |
| DT-04 Plate tapping | 1 (up to 5 allowed) | Best (lowest) | Above 0 | Yes |
| DT-05 Flamingo balance | 1 | Latest | Whole number, 0 or more; "Ended early" option | Yes; ended early is not ranked |
| DT-06 Curl-up 30 s; DT-07, DT-08 push-ups | 1 | Latest | Whole number, 0 or more | Yes |
| DT-09 Sit and reach | 1 (up to 5) | Best (highest) | Number | Yes |
| DT-10 V sit and reach | Three practice reaches, **fourth recorded** (source) | The fourth | Number; negative allowed | Yes |
| DT-11 50 m dash | 1 (up to 5) | Best (lowest) | Above 0; **timing method must be recorded** | Yes, same method only |
| DT-12, DT-13 Runs | 1 | Latest | Above 0 | Yes |
| DT-14 Boat pose; DT-15 tree pose | 1 (per side for DT-15) | Latest | 0 to 60 s; 60 shows "At maximum" | Yes; ties at 60 share a rank |

- No narrow plausibility ranges are built in, because the sources give none. A wrong but possible number will not be caught; unusual-change flags help after the first result.
- Recording the real time under 10 s for DT-14 and DT-15 is our choice.
- Curl-up: the built-in version is **30 seconds**, the described method.
- Age 18: the organisation chooses which Fit India battery an 18-year-old takes.
- Built-in tests ship **without benchmarks**. Rankings and own-history change work without them.

**Before release:** legal confirms reuse of Fit India methods and the wording of attribution (DL-4). We write instructions in our own words.

## 4. Set 2: athlete field tests to verify (status D)
Selection is proposed. Names appearing in the Boxing or Rowing documents are marked (B) or (R) [EXT-10, EXT-11]; those documents give names and units, not enough method.

| ID | Test | Primary quality | Likely result | Must be fixed before release |
|---|---|---|---|---|
| DT-20 | Sprint 10, 20, 30 m (splits) (B) | Acceleration | Seconds | Gates or hand timing, start position and distance behind line, surface, one run or separate runs |
| DT-21 | Flying sprint | Maximum speed | Seconds | Run-in and timed distance |
| DT-22 | 5-10-5 shuttle | Change of direction | Seconds | Layout, start, sides, line touch |
| DT-23 | 505 change of direction | Change of direction | Seconds per side | Layout, run-in, turning foot |
| DT-24 | T-test | Change of direction | Seconds | Layout, movement pattern, faults |
| DT-25 | Countermovement jump, no arm swing (B: jump listed) | Jump power | cm | Device or method (methods may not be comparable), hand position |
| DT-26 | Countermovement jump with arm swing (B) | Jump power | cm | Same; separate test |
| DT-27 | Squat jump (B) | Jump power | cm | Start depth, pause, device |
| DT-28 | Standing broad jump (R: standing jump) | Jump power | cm | Start line, measuring point, invalid landing |
| DT-29 | Medicine ball throw | Upper-body power | m | Ball mass, throw style, position |
| DT-30 | Drop jump reactive strength | Reactive strength | Index, with contact time and height | Box height, device, age suitability |
| DT-31 | Hand grip, left and right (B) | Grip strength | kg | Dynamometer, arm and body position, rest |
| DT-32 | Pull-ups (B, R) | Upper-body muscular endurance | Count | Grip, full-range rule, time limit |
| DT-33 | Sit-ups, 3 min (R) | Trunk muscular endurance | Count | Form rule; age suitability |
| DT-34 | Front plank hold | Trunk stability | Seconds | Form rule, stop rule, cap |
| DT-35 | Repetition-max squat and bench press (B: maximum weight) | Maximal strength | kg and per kg body mass | Direct or estimated maximum, supervision, age limits. **Higher-risk; qualified supervision** |
| DT-36 | Multistage 20 m shuttle run | Continuous aerobic endurance | Level and distance | Audio version and **usage rights**, stop rule |
| DT-37 | Yo-Yo intermittent recovery (B lists Yo-Yo) | Intermittent aerobic endurance | Level and distance | Which level, audio and **usage rights**, stop rule |
| DT-38 | Running anaerobic sprint test (B: Wingate or RAST) | Short-effort power and capacity | Sprint times and derived values | Protocol, formulas, age suitability |
| DT-39 | Repeated sprint test | Repeated sprint ability | Times, total and drop-off | Number, distance, recovery, formula |
| DT-40 | Knee-to-wall lunge, each side | Mobility (ankle) | cm or degrees | One method only, heel rule, trials |
| DT-41 | Shoulder mobility reach, each side | Mobility (shoulder) | cm | Which protocol; pain stop rule |
| DT-42 | Single-leg stance, eyes closed | Static balance | Seconds per side | Arm and foot rules, cap |
| DT-43 | Dynamic single-leg reach (generic) | Dynamic balance | cm per direction per side | A non-branded method; leg-length rule |
| DT-44 | Ruler drop | Reaction time | cm | Trials; confirm it belongs in performance domain |
| DT-45 | Sitting height | Size and proportions | cm | Method. Needed later for maturity work |
| DT-46 | Arm span (B, R) | Size and proportions | cm | Method |

**Not included as defaults:** Y-Balance Test and Functional Movement Screen (the Y-Balance kit carries a trademark of Functional Movement Systems [EXT-27]; rights for both unchecked, and screens are often medical-led); device-specific tests (force plate, isokinetic); lab and blood tests; psychology; nutrition.
**Gaps:** no default **sport skill** tests (they need sport experts, sport by sport); no para-athlete tests or adaptations; anthropometric methods are not yet written.

---

### Anthropometric tests (PM-33, 2026-11-30)
PM requires anthropometric tests in the library. **DT-45 to DT-50 (DT-50: body composition with body fat %, added by PM-34) are required for release but stay status D** until methods are checked against an official source and reviewed. DT-47 skinfolds (eight sites, with sum), DT-48 girths (with waist-to-hip ratio) and DT-49 bone breadths are new. The measurement list is in `FRS_sports_science_library.md` section 4.3A. Site names are **Model** knowledge; a search showed a recognised international profile (ISAK) covering skinfolds, girths and breadths, but only unofficial copies were seen for site lists [EXT-32]. Check the official ISAK standard, and its usage rights, before writing methods.

---

> **PM-37:** Set 2 and the anthropometric drafts (DT-20 to DT-50) are offered as templates that the organisation completes and validates. This replaces "must not ship until checked" for templates; they are still not built-in tests (see requirements 4.3B).

## 5. Starter batteries
Built-in Fit India batteries ship read-only; organisations **copy** them or **create their own** (`assessment_flows.md` A3). Overall ranking is **off** on built-in batteries until an organisation switches it on in a copy. The athlete core battery is not built in, because it uses Set 2 drafts. Order is listed, not prescribed: **test order has not been verified.**
| Battery | Tests | Status |
|---|---|---|
| Fit India, ages 5-8 | DT-01, 02, 03, 04, 05 | S. Source lists BMI, plate tapping, flamingo balance |
| Fit India, ages 9-18 | DT-01, 02, 03, 06, 07 or 08, 09, 12, 11 | S |
| Fit India, adults | DT-01, 02, 03, 10, 14 or 06, 07 or 08, 13, 15 or 05 | S. Source also names sit-ups as an alternative to push-ups; no method given, so not included |
| Athlete core field battery | DT-01, 02, 25, 28, 20, 23, 31, 34, 37 | **D. Our suggestion only** |

**Source conflict:** the adult component table lists a **1-minute** partial curl-up, while the adult test description says **30 seconds**. Resolve before releasing the adult battery. DT-06 is the 30-second version. **PM-38: the adult battery is held until this is checked.**

The source labels "5-18" and "9-18+" for school ages and "18-65" for adults, so **age 18 falls in both**. The adult document also says 18-64. The organisation must choose; the system must not guess.

## 6. Benchmarks
- Both Fit India documents contain benchmark tables. Their values were **not checked here**.
- They are **general fitness references for school children and adults, not high-performance standards.** Some tests have none yet.
- Proposed: ship none switched on. Later, offer them as an optional, named, versioned import after every value is checked against the page and reuse rights are confirmed.
- No athlete-facing weight or BMI rating, especially for minors, until sports medicine and safeguarding review.

## 7. Changes to the test model
| Need | Found in |
|---|---|
| **Stop rule**, and what is recorded when a test ends early | DT-05 |
| **Cap** on a result, shown as "at maximum" | DT-14, 15 |
| **Variant by group**, as separate non-comparable tests | DT-07, 08 |
| Battery item with **alternatives** ("either of these") | Adult battery |
| Each side recorded separately | DT-15, 31, 40 |

## 8. Sign-off and open items
| # | Item |
|---|---|
| DL-1 | Confirm the quality groups |
| DL-2 | Sports scientist review of built-in tests and section 3A defaults (recommended before launch; PM-09 approved building Set 1 without waiting) |
| DL-3 | Release 1 builds in Set 1. Which Set 2 tests matter most to target centres, so their methods are verified first? |
| DL-4 | Legal: reuse of Fit India methods and benchmarks; audio and names for shuttle tests; trademarks |
| DL-5 | Safety and age limits per test; medical availability check before maximal tests (Flow 2) |
| DL-6 | Should push-up variants be chosen by the tester for each athlete instead of fixed by gender? The source fixes them by gender |

## Sources
See `sources_register.md`. PM-07, PM-33, PM-34; EXT-32; EXT-24, EXT-25 (Fit India protocols, text extracted; test sections read, other sections and benchmark values not checked); EXT-10, EXT-11 (test names); EXT-22, EXT-26, EXT-27. Set 2 and the finer quality list are **Model** knowledge (V6).
