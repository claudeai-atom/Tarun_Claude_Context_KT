# Khelo Tech — Landing Page Design System (Enhanced) v1.0

> **Scope:** khelo.tech **landing page only** (home). Built on the live site's brand language and extended where it was weak.
> **Status:** Draft v1.1 · 2026-12-08 · basis for the Figma redesign

### Decision log
| Date | Decision |
|---|---|
| 2026-12-08 | Hero **leads with ATOM™** and must actively engage the target buyer (see §7.0 Hero spec) |
| 2026-12-08 | **Sprint Gold approved** as the accent |
| 2026-12-08 | **Security & compliance out of scope** for now: no trust strip on the page |
| 2026-12-08 | Impact numbers use provisional values for now. They **appear as normal stats, with no "sample"/"placeholder" label** on the design. Swap them before launch |
> **Rule of thumb:** *Keep the brand, fix the system.* Purple stays the main colour, Satoshi stays the main font and the dark hero stays. What's new is the logo's **gold** as a disciplined accent, a real type scale, accessible contrast, and content that leads with proof.

---

## 0. What was kept, changed, and added

| Area | Live site today | Enhanced (this doc) | Why |
|---|---|---|---|
| Primary colour | Purple `#753FC9`, used everywhere (115+ uses) plus a near-duplicate `#8B5DD9` | Purple `#753FC9` stays the single primary; `#8B5DD9` becomes `purple-400` hover/tint only | One primary, with no near-duplicate shades |
| Logo gold | In the logo (runner) but almost unused on the site | **Sprint Gold** becomes the accent: stats, highlights, the CTA on dark backgrounds | It carries the logo's energy onto the page, and purple + gold is distinctive in sports SaaS |
| Dark hero | `#160B35` → `#0B081A` with a purple radial glow | Kept, formalised as `night-*` tokens and the "Stadium Glow" gradient | Already on-brand and works well |
| Typeface | Satoshi everywhere; Geist / Instrument Sans loaded but stray | Satoshi only, plus **Geist Mono** for numbers and data labels | Removes stray fonts; mono numbers make stats read like data |
| Eyebrows / labels | 9px uppercase at 80% opacity | Minimum **12px**, full opacity | 9px fails legibility and accessibility |
| Content | Generic hero, 28 modules shown twice, two "Trusted" sections | Proof-led hero, modules in 4 outcome groups, one merged proof section | Speaks to government, Games and federation buyers |
| Meta | `<title>Home</title>`, `og:url` = `localhost:3000` | Real title, description and OG tags (§12) | SEO and sharing previews |

---

## 1. Brand essence

**Khelo Tech** is the company. **ATOM™** is the platform. The landing page sells ATOM through Khelo Tech's track record.

- **Positioning line:** *ATOM™: the operating system behind India's biggest sporting events.*
- **Personality:** Authoritative · Energetic · Precise · Indian-built, built for scale.
- **Logo story:** the **K** (purple, structural, institutional) holds the **sprinter** (gold, motion, athlete). The page follows the same idea: **purple is the system, gold is the athlete or moment.**

### Voice & copy rules
1. **Name the proof.** Write "Ran registrations, accreditation and results for the 38th National Games", not "seamless operations at scale".
2. **Use buyer language, not architecture.** No "Data Core / Infrastructure Node / Performance & Operations Engine" on the landing page.
3. **Numbers in Geist Mono, always with a unit and a source year** ("12,000+ athletes · 38th NG 2025").
4. **Use sales-led CTAs:** "Book a demo", "Request a proposal", "Talk to our team". No self-serve "Get started now" on the main path.
5. **Use Indian English spelling:** organisation, programme (for sport programmes), centre.
6. **Brand terms:** "Khelo Tech" (two words, both capitalised) for the company; "ATOM™" (all caps, ™ on first use per page) for the platform.

---

## 2. Logo

Asset: `Website/assets/khelo-tech-logo.png` (306×354 mark). **A vector (SVG) master and a horizontal lock-up with the wordmark are still needed** (open question Q1).

| Rule | Spec |
|---|---|
| Clear space | ≥ the width of the K's upper arm (~25% of mark width) on all sides |
| Minimum size | Mark: 24px tall (nav: 32–36px). Lock-up: 120px wide |
| On light backgrounds | Full-colour mark on `#FFFFFF` / `mist-50` |
| On dark backgrounds | Full-colour mark on `night-900`; check the K edge separates from the background (add a 1px `purple-300` outline if not) |
| Don't | Recolour the runner, separate the runner from the K, put it on purple-500 fills, stretch it, add drop shadows |

Logo colours, sampled from the PNG: K purple runs from ~`#301050` (top) to ~`#7040D0` (base); runner gold is ~`#F0B010`–`#F0C010`. These match the `purple-*` and `gold-*` scales below.

---

## 3. Colour

### 3.1 Brand: Khelo Purple (from the live site CSS)
| Token | Hex | Use |
|---|---|---|
| `purple-50` | `#F4EEFD` | Icon tiles, tag backgrounds, selected rows |
| `purple-100` | `#E6D7FB` | Hover backgrounds, dividers on tint |
| `purple-200` | `#D2B8F7` | Disabled primary, decorative strokes |
| `purple-300` | `#BD98F1` | Text links on dark backgrounds |
| `purple-400` | `#A875EB` | Tints, gradient mid-stop |
| **`purple-500`** | **`#753FC9`** | **Primary: buttons, links, active states** |
| `purple-600` | `#6939B5` | Primary hover |
| `purple-700` | `#5C32A0` | Primary pressed, eyebrow text on light backgrounds |
| `purple-800` | `#4E2A89` | Deep panels |
| `purple-900` | `#3F2271` | Gradient end, dark cards |

### 3.2 Accent: Sprint Gold (from the logo runner; the site's existing `yellow-*` scale)
| Token | Hex | Use |
|---|---|---|
| `gold-50` | `#FFF8E8` | Highlight backgrounds (rare) |
| `gold-200` | `#FFE49A` | Underline / marker highlight behind a key word |
| `gold-400` | `#FFC94E` | Stat numerals on dark backgrounds |
| **`gold-500`** | **`#FEBD3D`** | **Accent: CTA on dark backgrounds, "live" badges, key-word highlight in the hero** |
| `gold-600` | `#E4A734` | Gold hover |
| `gold-800` | `#9C7423` | Gold text on light backgrounds (only when it must be gold) |

**Gold discipline:** gold is **≤ 10% of any viewport**. Never use gold text on white (1.7:1, which fails). Text on gold is always `ink-900`.

### 3.3 Neutrals (from the live site)
| Token | Hex | Use |
|---|---|---|
| `ink-900` | `#20202D` | Headings and body on light backgrounds |
| `ink-600` | `#646474` | Secondary text |
| `line-200` | `#E2DFEB` | Borders and dividers (slightly purple-tinted, on-brand) |
| `mist-50` | `#F6F5FA` | Alternate section background |
| `white` | `#FFFFFF` | Base background, cards |

### 3.4 Night (dark surfaces, from the live hero)
| Token | Hex | Use |
|---|---|---|
| `night-950` | `#0B081A` | Hero / CTA band base |
| `night-900` | `#160B35` | Hero top, dark cards |
| `night-700` | `#2A1D57` | Card surface on night backgrounds |
| `night-line` | `rgba(255,255,255,0.10)` | Borders on night backgrounds |
| `night-text-2` | `#C4C0CC` | Secondary text on night backgrounds |

### 3.5 Semantic
| Token | Hex |
|---|---|
| `success` | `#16A34A` |
| `warning` | `#D97706` |
| `error` | `#DC2626` |
| `info` | `#2563EB` |

### 3.6 Contrast checks (WCAG 2.2 AA; computed, approximate)
| Pair | Ratio | Verdict |
|---|---|---|
| White on `purple-500` (primary button) | ~6.3:1 | ✅ AA |
| `purple-500` on white (links) | ~6.3:1 | ✅ AA |
| `ink-900` on white | ~16:1 | ✅ AAA |
| `ink-600` on white | ~5.8:1 | ✅ AA |
| `purple-400` `#8B5DD9`/`#A875EB` text on white | ≤4.5:1 | ⚠️ Large text / decoration only |
| `gold-500` on `night-950` | ~11.8:1 | ✅ AAA |
| `ink-900` on `gold-500` (gold button) | ~9.7:1 | ✅ AAA |
| `gold-500` on white | ~1.7:1 | ❌ Never |
| White on `night-950` | ~19:1 | ✅ AAA |

### 3.7 Colour ratio per viewport
**60% neutral** (white / mist or night) · **30% purple** · **≤10% gold**.

### 3.8 Signature gradients
- **Stadium Glow** (hero, final CTA): `radial-gradient(circle at 50% -5%, rgba(117,63,201,.55), #140A32 50%), linear-gradient(180deg, #160B35, #0B081A)`. Kept from the live site.
- **Purple Gradient** (feature panels): `linear-gradient(180deg, #925CE6 0%, #8650DA 12.5%, #753FC9 30%)`. Kept from the live site.
- **Floodlight** (new, subtle): one 40% `purple-500` radial at the top-left of a section plus a 12% `gold-500` radial at the bottom-right, for the impact-numbers strip only.

---

## 4. Typography

### 4.1 Families
| Role | Font | Notes |
|---|---|---|
| Display, headings, body, UI | **Satoshi** (Fontshare, free licence) | Already the site's font. **Install it locally for Figma**; it isn't in Figma's Google Fonts. |
| Numbers, stats, data labels, module codes | **Geist Mono** (Google Fonts) | Already loaded on the site; gives stats a "live data" feel |
| Remove | Geist Sans, Instrument Sans | Stray fonts; one family is enough |

### 4.2 Scale (desktop 1440 / mobile 375)
| Style | Desktop | Mobile | Weight | Line height | Tracking |
|---|---|---|---|---|---|
| `display` (hero H1) | 64 | 40 | 700 | 110% | −2% (−1.28px at 64) |
| `h2` (section title) | 48 | 32 | 700 | 120% | −1.5% |
| `h3` (card title) | 24 | 20 | 700 | 130% | −1% |
| `h4` | 20 | 18 | 700 | 140% | 0 |
| `body-lg` (lead) | 20 | 18 | 400 | 150% | 0 |
| `body` | 16 | 16 | 400 | 150% | 0 |
| `body-sm` | 14 | 14 | 500 | 150% | 0 |
| `eyebrow` | 12 | 12 | 700 | 16px | +8% uppercase, `purple-700` |
| `stat` (Geist Mono) | 56 | 40 | 600 | 100% | −2% |
| `stat-label` | 14 | 13 | 500 | 140% | 0 |
| `button` | 16 | 16 | 700 | 100% | 0 |
| `nav` | 15 | 16 | 500 | 150% | 0 |

Rules: body text never below 14px, labels never below 12px. Lines are 60–75 characters at most (body max-width 640px). Hero and section titles use `text-wrap: balance` (in Figma, check for orphans by eye).

---

## 5. Layout, spacing, shape

| Item | Spec |
|---|---|
| Frames | Desktop **1440**, Tablet 768 (optional), Mobile **375** |
| Grid | Desktop: 12 columns, 1200 content width, 24 gutter, 120 side margin. Mobile: 4 columns, 16 gutter, 20 margin |
| Spacing scale (8pt) | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 |
| Section padding | Desktop 128 top/bottom (hero 160 top); mobile 64 |
| Radius | `sm` 8 (buttons, inputs, chips) · `md` 16 (cards) · `lg` 24 (feature panels, CTA band) · `full` (pills, avatars) |
| Borders | 1px `line-200` on light backgrounds; 1px `night-line` on dark |
| Elevation | `e1` `0 1px 2px rgba(32,32,45,.06)` · `e2` `0 8px 24px rgba(63,34,113,.08)` · `e3` `0 24px 64px rgba(63,34,113,.16)` (purple-tinted shadows, never black) |

### Brand motif: "the K cut" (new)
The diagonal of the K's arm (~52°) becomes a graphic device. Use it for angled section dividers, image masks on event photos, and a thin gold stroke on hover. **At most one K-cut per viewport.** It is a signature, not a pattern.

---

## 6. Iconography & imagery

- **Icons:** Lucide, 1.5px stroke, 24px. In feature lists, put them in a 48px `purple-50` tile (radius 12) with the icon in `purple-500`. **No emoji as icons.** Icons that sit next to text are `aria-hidden`.
- **Photography:** real event photography from Khelo Tech's own events (National Games, Khelo India, AIPSCB). Apply a **purple duotone** (`night-950` → `purple-400`) so mixed sources read as one brand. Use a K-cut mask on the hero/case-study image. **No stock athletes.**
- **Product visuals:** real ATOM screens inside a light browser frame (radius 16, `e3`). Use realistic Indian event data. **No placeholders** like "u0–u4" or "Fitness Camp 2025".
- **Client logos:** monochrome (`ink-600` on light backgrounds, white at 70% on night), full colour on hover. Height 40px, optical sizing.

---

## 7. Components (landing page)

### 7.0 Hero: "ATOM-led, buyer-engaged" (key section)

**Goal:** within 5 seconds a Director of Sports, a Games organising committee or a federation secretary should see **ATOM**, recognise **their own situation**, and see **proof** that it has been done at national scale.

**Layout (desktop 1440, Night + Stadium Glow, min-height 880):** two columns, 5/12 copy · 7/12 visual.

| Layer | Spec |
|---|---|
| Eyebrow pill | `ATOM™ · by Khelo Tech`, a pill with a 1px `night-line` border, gold dot, 12px |
| H1 (`display`) | **"ATOM™ runs India's biggest sporting events."** "biggest sporting events" in `gold-500` |
| Lead (`body-lg`, `night-text-2`) | "From the first athlete registration to the final medal tally: one platform for governments, federations and Games organisers." |
| **Buyer switcher** (engagement device) | Label "I'm running…", then 4 pill tabs: **A multi-sport Games** (default) · **A state sports programme** · **A federation** · **An academy or institution**. The selected pill is gold with `ink-900` text; the others are outline. Selecting one swaps (a) the visual's screen, (b) the proof line and (c) the CTA microcopy. It is a `role="tablist"` with arrow-key navigation |
| Proof line (changes per tab) | Games: "Trusted for the 37th & 38th National Games and Khelo India." · State: "Powering sports portals for Uttarakhand, Jharkhand, Goa and Meghalaya." · Federation: "Running federation systems for Ice Skating India and the Asian Canoe Confederation." · Academy: "Athlete management for academies like Pullela Gopichand Badminton Academy." |
| CTAs | Accent **Book a demo** (lg) + Secondary **See how a Games runs ↓** (scrolls to §5 stepper) |
| Visual | An ATOM screen in a browser frame (radius 16, `e3`), tilted 0° (no 3D gimmick), over a K-cut duotone event photo. The screen matches the selected tab: Games → accreditation/results dashboard; State → district athlete registry; Federation → membership and rankings; Academy → athlete profiles and attendance |
| Floating "live" cards (2) | Small night-700 cards overlapping the frame edge. Example: "● LIVE · Results published today **1,240**", "Athletes accredited **18,500+**". Gold live dot, numbers in Geist Mono. They tell the platform's story at a glance |
| Logo bar | Directly under the fold inside the hero (§7.4): "Official technology partner of" |

**Mobile 375:** single column (eyebrow → H1 40px → lead → switcher as a horizontally scrollable pill row → CTAs stacked full-width → visual below, with one floating card).
**Figma:** build the hero as a component with a `buyer` variant property (4 values) so all 4 states can be shown and prototyped.

### 7.1 Buttons
| Variant | Fill / text | Where |
|---|---|---|
| Primary | `purple-500` / white → hover `purple-600` → pressed `purple-700` | Main CTA on light backgrounds |
| Accent | `gold-500` / `ink-900` → hover `gold-600` | **Main CTA on night backgrounds only** (hero, final CTA) |
| Secondary | Transparent, 1px border (`purple-500` on light, white 30% on night) | "See how a Games runs" etc. |
| Ghost / link | Text `purple-500` with arrow → | Inline "Explore" |

Size: height 48 (lg 56 in the hero), padding 24×16, radius 8, icon 20. Focus ring: 2px `purple-300` + 2px offset (on night: `gold-400`). Every button has hover, pressed, focus and disabled states. Loading state shows a spinner and stays the same width.

### 7.2 Navigation bar
- Height 72. On scroll: white at 85% with 12px backdrop blur and a `line-200` bottom border. This is the **only** frosted-glass use.
- Items: **Platform (ATOM™) ▾ · Solutions ▾ · Clients · Resources ▾** · right side: `Sign in` (ghost) + `Book a demo` (primary).
- *Team Preparation* moves out of the main nav into the Solutions menu ("For teams & academies → Team Prep, free").
- Mobile: hamburger with a full-screen sheet and a sticky "Book a demo" at the bottom.

### 7.3 Section header
Eyebrow (12px uppercase `purple-700`), H2, lead (`body-lg`, `ink-600`, max 640). Centred for proof sections, left-aligned for content sections.

### 7.4 Logo bar
A static row of 6–8 logos with the label "Official technology partner of". On mobile it becomes an auto-scrolling marquee that **pauses on hover/focus** and is **static under reduced motion**.

### 7.5 Stat block
`stat` numeral (Geist Mono, `gold-400` on night / `purple-500` on light), `stat-label` below, plus a source line in `body-sm` at 60% opacity ("38th National Games, 2025").

### 7.6 Solution card (by buyer)
Card radius 16, 32 padding, `line-200` border, `e1` → hover `e2` with a 2px top border in `purple-500`. Contents: icon tile, buyer name (h3), one outcome sentence, 3 bullet capabilities, link "Explore →".

### 7.7 Module group (platform section)
4 tabs (or an accordion on mobile). Each group shows its modules as **chips** (radius full, `purple-50` background, `purple-700` text, 14px) plus one representative screenshot.

### 7.8 Lifecycle stepper ("How a Games runs on ATOM")
5 steps in a horizontal timeline: numbered nodes in Geist Mono, connected by a line that fills purple → gold on scroll. Each step has a title, a one-line description and the modules involved. On mobile it stacks vertically.

### 7.9 Case study card
A K-cut masked duotone photo, event name, year chip, 3 outcome stats in Geist Mono, and a "Read case study →" link. **One merged section of 3 cards** (replaces the two "Trusted…" sections).

### 7.10 Testimonial
Quote (`body-lg`, ink-900), name, role, organisation, and an org-type tag with the **correct type**: Government / Federation / Academy / Institution. Carousel with prev/next/pause controls and keyboard support, and no auto-rotation under reduced motion.

### 7.11 Trust & compliance strip: OUT OF SCOPE (2026-12-08)
Not designed for now. Leave no placeholder space for it.

### 7.12 Final CTA band
Stadium Glow background, radius 24 inside the container, H2 plus a lead line, **Accent "Book a demo"** and a Secondary "Request a proposal", phone and email underneath.

### 7.13 Footer
`night-950` background. Columns: **Platform** (4 module groups) · **Solutions** (by buyer) · **Company** · **Resources**. Legal row (Privacy, Terms, Cookies: all real links), social icons, © current year.

---

## 8. Motion

| Token | Value | Use |
|---|---|---|
| `fast` | 150ms | Hover, colour changes |
| `base` | 250ms ease-out | Cards, dropdowns |
| `slow` | 400ms ease-out | Section reveals (fade + 16px rise, 60ms stagger) |
| Exit | ~70% of the enter duration | |

Animate only `transform` and `opacity`. Count-up on stats plays once, when in view. **`prefers-reduced-motion` shows the final state immediately**: no marquee, no count-up, no parallax.

---

## 9. Accessibility checklist
- [ ] Text contrast ≥ 4.5:1 (large text ≥ 3:1), per §3.6
- [ ] No text below 12px (this fixes the 9px eyebrows)
- [ ] Every image has meaningful alt text or is `alt=""` + decorative. Client logos have alt = the organisation name
- [ ] Visible focus ring on every interactive element; logical tab order; skip link
- [ ] Carousels and marquees can be paused; reduced motion is respected
- [ ] Touch targets ≥ 44×44 on mobile
- [ ] Colour is never the only signal (tags have text)
- [ ] No horizontal scroll at 375

---

## 10. Landing page blueprint

| # | Section | Background | Content (proposed) | Primary component |
|---|---|---|---|---|
| 0 | Nav | White / frosted | §7.2 | Nav |
| 1 | **Hero** | Night + Stadium Glow | ATOM-led H1, buyer switcher, per-buyer proof line and screen, 2 floating live cards. Full spec in **§7.0** | Hero component (4 variants) |
| 2 | Logo bar | Night (continues) | "Official technology partner of": Khelo India, 37th & 38th National Games, AIPSCB, Khelo MP, Ice Skating India, Asian Aquatics | Logo bar |
| 3 | Impact numbers | Night + Floodlight | **2,50,000+** athletes registered · **120+** events delivered · **12** state & national bodies · **8+** years running (provisional, see the decision log; shown with no label) | Stat block |
| 4 | **Solutions by buyer** | White | 4 cards: State Sports Departments · Multi-sport Games & Events · Federations & Associations · Academies & Institutions (→ Team Prep) | Solution card |
| 5 | **How a Games runs on ATOM** | Mist-50 | Register → Accredit → Schedule & Compete → Results & Medals → Certify & Archive | Lifecycle stepper |
| 6 | **Platform: 28 modules, 4 groups** | White | People & Organisation · Events & Competition · Finance & Governance · Engagement & Data (mapping in §11) | Module group tabs |
| 7 | Case studies | Mist-50 | 38th NG Uttarakhand · Khelo India Games · AIPSCB (3 cards) + "All 17 clients →" | Case study card |
| 8 | Testimonials | White | 3–5 quotes with correct org types | Testimonial |
| 10 | Final CTA | Night + Stadium Glow | *"Running a Games, league or state programme? Let's plan it together."* Book a demo / Request a proposal | CTA band |
| 11 | Footer | Night-950 | §7.13 | Footer |

---

## 11. Module grouping (proposed; replaces the Data Core / Infrastructure Node / Engine labels)

| Group (buyer language) | Modules (all 28 live-site modules accounted for) |
|---|---|
| **People & Organisation** (9) | Organisation, Project, Roster, Profiling, Athlete, Talent, Workforce, Membership, Credential |
| **Events & Competition** (7) | Tournament, Venue, Booking, Hospitality, Inventory, Streaming, Substance |
| **Finance & Governance** (7) | Payment, Expense, Contract, Grant Schemes, Sponsorship, Grievance, Digital Certificate |
| **Engagement & Data** (5) | Communication, Multimedia, Fan Engagement, Learning, ETL |

> The grouping is a **proposal** for the landing page. Product/PM should confirm it (Q5). The site copy should then say "28 modules", not "20+".

---

## 12. Meta & SEO (fixes)
- `<title>`: *Khelo Tech: ATOM™ Sports Management Platform for Games, Federations & Governments*
- `description`: *ATOM™ by Khelo Tech runs registrations, accreditation, scheduling and results for India's National Games, Khelo India and state sports departments.*
- `og:url` must be `https://khelo.tech/` (currently `http://localhost:3000`). Add an `og:image` (1200×630, Stadium Glow + logo + headline).

---

## 13. Figma setup
- **Pages:** `00 Cover` · `01 Foundations` (colour, type, spacing, motif) · `02 Components` · `03 Landing — Desktop 1440` · `04 Landing — Mobile 375` · `99 Audit (current site)`
- **Variables:** collection `Brand` (purple, gold, ink, line, mist, night) → collection `Semantic` (bg/surface/text/border/action/accent), with **Light** and **Night** modes so sections switch by mode instead of being re-coloured by hand
- **Text styles:** names exactly as in §4.2 (`display`, `h2`, …, `stat`)
- **Effect styles:** `e1`, `e2`, `e3`, `nav-blur`
- **Components:** Button (variant × size × state), NavBar, SectionHeader, LogoBar, StatBlock, SolutionCard, ModuleChip, Stepper, CaseStudyCard, Testimonial, Badge, CTABand, Footer
- **Fonts needed locally:** Satoshi (Fontshare). Geist Mono is available through Google Fonts.

---

## 13a. Figma build status (2026-12-08)
File: `0B63YczKM9emzQPnx5NJpT`. Pages: 01 Foundations · 02 Components · 03 Landing Desktop 1440 · 04 Landing Mobile 375.
- **Font stand-in:** text styles use **Plus Jakarta Sans** because Figma's automation can't reach locally installed fonts. Swap the family to Satoshi in the text styles (manual), then re-check line breaks.
- Hero is a component with 4 `Buyer` variants; pills are wired with Change-to prototype interactions.
- Display size reduced from 72 to 64 so the headline fits in three lines.
- Placeholders to replace: event photos (gradient + K-cut), client logos (text), ATOM screens (illustrative mock data).
- Provisional figures: impact stats, case-study stats, hero screen and live-card numbers. Replace before launch.
- Testimonials are copied from the live khelo.tech homepage. The org-type tags (e.g. IOA = Federation) need PM confirmation.

## 14. Open questions
| # | Question | Blocks |
|---|---|---|
| Q1 | Is there an SVG logo and a horizontal lock-up with the "Khelo Tech" wordmark? | Nav, footer |
| ~~Q2~~ | ~~Gold accent approved?~~ **Resolved: approved** (2026-12-08) | — |
| Q3 | Real impact numbers to replace the provisional ones before launch | Section 3, hero live cards, case studies |
| ~~Q4~~ | ~~Compliance claims~~ **Out of scope for now** (2026-12-08) | — |
| Q5 | Confirm the 4-group module mapping in §11 | Section 6, footer |
| ~~Q6~~ | ~~ATOM or Khelo Tech lead?~~ **Resolved: hero leads with ATOM™** (2026-12-08) | — |
| Q7 | Do we have rights to the event photography (National Games etc.)? | Hero, case studies |

---

## Sources
- **Read:** khelo.tech homepage HTML and its 3 Next.js CSS bundles, fetched 2026-12-08. Colour tokens (`--color-purple-*`, `--yellow-*`, `--Purple-Gradient`), the hero gradient, `.hero-title` (Satoshi 700, −1.44px, 110%), arbitrary classes (`#753FC9`, `#8B5DD9`, `#20202D`, `#646474`, `#E2DFEB`), 9px eyebrow styles, and meta tags.
- **Read:** the homepage content structure (sections, client list, module list, footer), via a page fetch on 2026-12-08.
- **Read:** the logo file `Website/assets/khelo-tech-logo.png`, with pixel-sampled colours.
- **Model:** contrast ratios computed from WCAG relative luminance (approximate; verify in Figma with a contrast plugin).
- **Model:** the ui-ux-pro-max skill recommended "Hero + Features + CTA" and Plus Jakarta Sans/glassmorphism. Plus Jakarta Sans was **rejected** in favour of the existing Satoshi to keep the brand, and glassmorphism was **limited** to the nav only, because government buyers prioritise legibility.
- **Model:** the module grouping (§11), the copy suggestions, the hero buyer switcher and the K-cut motif are proposals and haven't been validated with the business yet.
- **PM:** decisions in the decision log (ATOM-led hero, gold approved, compliance out of scope, provisional numbers unlabelled), user 2026-12-08.
