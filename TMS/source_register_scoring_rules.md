---
name: source-register-scoring-rules
description: Source register for sport scoring rules used by TMS Scoring Templates. Every rule claim carries federation, document, edition, article, quote, status. Seed for the product book's reference list.
metadata:
  type: project
---

# Scoring Rules — Source Register

**Protocol (2026-10-12):** primary sources only (international federation rulebook; national federation where relevant). Status: **Verified** = quoted from primary source by us; **Unverified** = memory or secondary source only, not usable in the product book; **Conflict** = sources disagree or rule varies by edition/level. Variants become template parameters; no silent defaults. No source = no rule.

## Badminton (B2 nested units, A1)

| ID | Claim | Source | Article | Quote | Status |
|---|---|---|---|---|---|
| BAD-01 | Match = best of three games unless otherwise arranged | BWF Statutes Section 4.1 Laws of Badminton, In Force 26/04/2025 V5.0(2) — extranet.bwf.sport/docs/document-system/81/1466/1470/Section 4.1 - Laws of Badminton - 26 April 2025 V5.0 (2) .pdf | Law 7 (first clause) | "A match shall consist of the best of three games, unless otherwise arranged (BWF Statutes, Section 4.1.3 and Section 4.1.4)." | Verified (retrieved 2026-10-12) |
| BAD-02 | Game to 21 points | same | Law 7.2 | "A game shall be won by the side which first scores 21 points, except as provided in Law 7.4 and 7.5." | Verified, **edition-dependent (see BAD-07)** |
| BAD-03 | Rally scoring; point to the rally winner; rally won on opponent fault or shuttle landing in opponent court | same | Law 7.3 | "The side winning a rally shall add a point to its score..." | Verified |
| BAD-04 | At 20-all, first to a two-point lead wins | same | Law 7.4 | "If the score becomes 20-all, the side which gains a two point lead first, shall win that game." | Verified, edition-dependent |
| BAD-05 | At 29-all, 30th point wins (cap) | same | Law 7.5 | "If the score becomes 29-all, the side scoring the 30th point shall win that game." | Verified, edition-dependent |
| BAD-06 | Winner of a game serves first in next game | same | Law 7.6 | "The side winning a game shall serve first in the next game." | Verified |
| BAD-07 | **Scoring change approved: effective Week 1 starting Mon 4 Jan 2027 (Council may adjust date). Amends 7.2, 7.4, 7.5, 8.1.3, 16.2.1** | BWF AGM 26 April 2026, "Approved By the BWF AGM 2026 - Laws of Badminton" — extranet.bwf.sport/docs/document-system/81/82/4610/ | Laws 7.2/7.4/7.5/8.1.3/16.2.1 | "These amendments ... will come into effect in Week 1, starting Monday 4 January 2027, however with authority delegated to Council to adjust the implementation date" | Verified that the change exists and its date. **New numeric values (15 / 14-all / 20-all, 21st point) are inferred**: the PDF is a redline and the text layer does not distinguish struck-out from new values. Corroborated by the document's own rationale ("slighter fewer points per game than 3 x 21") and Law 8.1.3 11→8, 16.2.1 11→8. **Confirm visually before citing.** |
| BAD-08 | Template implication | — | — | Game target, deuce threshold and cap must be **template parameters, versioned by effective date**, not constants. Same sport changes rules by edition. | Design consequence of BAD-07 |

## Athletics high jump / long jump (B3/B4, A3)

| ID | Claim | Source | Article | Status |
|---|---|---|---|---|
| ATH-01 | High jump tie order: fewest jumps at tie height, then fewest failures through the competition (passes not counted), then jump-off for first | Only Wikipedia citing "rule 26.8, 2020 edition" and NFHS/USATF comparison PDFs. **No World Athletics text read.** | — | **Unverified** |
| ATH-02 | Jump-off for first place is optional by agreement of tied athletes (2009 change) | Wikipedia only | — | **Unverified** |
| ATH-03 | Horizontal jumps and throws: tie broken by comparing next-best performances | Superseded by ATH-05 (primary source now read) | — | Superseded |
| ATH-04 | World Athletics Ultimate Championship 2026 regulations: no first-place ties in vertical jumps, resolved by jump-off | worldathletics.org news page (competition-specific, not the Technical Rules) | — | Unverified for the Technical Rules; shows the rule **varies by competition** → Conflict candidate |
| ATH-05 | Horizontal Field Events ties: second-best performance decides, then third-best, and so on; if still equal it is a tie. **Except in Vertical Jumps, a tie for any place, including first, remains** (no jump-off) | World Athletics Competition and Technical Rules, Book C C2.1 Technical Rules, amendments to 01 JUL 2026 (worldathletics.org download, slug C2.1 Technical Rules) | TR 25.22 "Ties" | "Except in Vertical Jumps, in the case of a tie for any place, including first place, the tie shall remain." | **Verified (read 2026-12-09)** |
| ATH-06 | More than eight athletes: each gets three trials; the eight with the best valid performances get three additional trials, unless the applicable regulations say otherwise. Eight or fewer: six trials. At the last qualifying place a tie (per 25.22) lets the tied athletes take additional trials | same | TR 25 "Competing Order and Trials" (rule number not preserved in text extract) | "...each athlete shall be allowed three trials and the eight athletes with the best valid performances shall be allowed three additional trials, unless the applicable regulations provide otherwise." | **Verified (read 2026-12-09)** |
| ATH-07 | No more than one trial per athlete per round (except High Jump / Pole Vault); each athlete is credited with the best of all trials | same | TR 25 "Competing Order and Trials"; "Result" | "Each athlete shall be credited with the best of all their trials" | **Verified (read 2026-12-09)** |
| ATH-08 | Qualifying round (not High Jump / Pole Vault): up to three trials; once an athlete achieves the qualifying standard they do not continue. Implies a qualifying round is attempt-based (B3), not whole-field (B5) | same | TR 25 Qualifying Round paragraph | "Once an athlete has achieved the qualifying standard, they shall not continue in the Qualifying Round." | **Verified (read 2026-12-09)** |
| ATH-09 | Vertical jump placings: same final height -> fewest jumps at last cleared height, then fewest failures up to and including it, then same place unless first place; first place -> jump-off unless decided otherwise in advance or by the Technical Delegate/Referee; if no jump-off the tie remains | same | TR 26.8 (26.8.1-26.8.4), 26.9 | "...a jump-off between these athletes shall be conducted in accordance with Rule 26.9..., unless otherwise decided..." | **Verified (read 2026-12-09)**; supersedes ATH-01/ATH-02 for B4 |
| ATH-WA | Document read | World Athletics, Competition and Technical Rules 2026 Edition (Book C C2.1, amendments to 01 JUL 2026) | whole | — | Read (text extract; rule numbers partly lost) |

## Weightlifting (A4, B3 / B6)

| ID | Claim | Source | Article | Status |
|---|---|---|---|---|
| WL-01 | IWF Technical and Competition Rules & Regulations 2026 (iwf.sport/wp-content/uploads/downloads/2026/10/IWF-TCRR-2026.pdf): total ties, attempt count, no-total rule, attempt-order rule | IWF TCRR 2026 | — | **Pending - NOT read.** Official PDF returned HTTP 403 to automated download (2026-12-09). PM to save the PDF locally from a browser, then read. Do not rely on any weightlifting tie or attempt rule until then |

## Powerlifting (A4, B3 / B6) - outside the 39-sport focus list, kept as a Mass x B3 / B6 reference

| ID | Claim | Source | Article | Quote | Status |
|---|---|---|---|---|---|
| PL-01 | Three attempts on each lift; the best valid attempt on each lift counts toward the total | IPF Technical Rulebook 2026, effective 01 Mar 2026 v3 (English text, copy hosted by Irish Powerlifting Federation; IPF's own site shows the Russian/other-language copies) | General rules (e) | "Each competitor is allowed three attempts on each lift. The lifter's best valid attempt on each lift counts toward his competition total." | **Verified (read 2026-12-09), mirror copy** |
| PL-02 | Same total: the lighter lifter ranks above the heavier lifter | same | General rules (e) | "If two or more lifters achieve the same total, the lighter lifter ranks above the heavier lifter." | **Verified (read 2026-12-09), mirror copy** |
| PL-03 | Same total and same bodyweight at weigh-in: the lifter who made the total first takes precedence | same | General rules (f) | "...the lifter making the total first will take precedence over the other lifter." | **Verified (read 2026-12-09), mirror copy** |

## Archery (A1, B1 / B5 / B6)

| ID | Claim | Source | Article | Quote | Status |
|---|---|---|---|---|---|
| ARC-01 | Recurve and Barebow match play use the set system; Compound uses cumulative scoring | World Archery Rulebook Book 3 Target Archery, version 2026-01-27 (extranet.worldarchery.sport) | 12.1.4 | "Recurve and Barebow will score using the set system, and Compound will be scored using a cumulative score." | **Verified (read 2026-12-09)** |
| ARC-02 | Individual set play: higher end score = 2 set points, tied end = 1 each; first to 6 set points wins. Team set play: first to 5 set points | same | 12.1.4.1, 12.1.4.2 | "...obtains two set points. In case of a tied score, both athletes obtain one set point." | **Verified (read 2026-12-09)** |
| ARC-03 | Cumulative: individual = 5 ends, highest total wins; team = 4 ends | same | 12.1.4.3, 12.1.4.4 | "At the end of 5 ends, the athlete with the highest total is the winner." | **Verified (read 2026-12-09)** |
| ARC-04 | Qualification ties, long distances: most Xs (inner 10s), then most 10s. Short distances (18 m): most 10s, then most 9s. Still tied: declared equal; for the match-play chart position a disk toss decides | same | 12.5.1 | "The greatest number of Xs (inner 10s). If still tied, the greatest number of 10s." | **Verified (read 2026-12-09)**. Corrects the earlier assumption "10s then Xs" |
| ARC-05 | Ties deciding entrance to the Elimination Rounds or the top 8 are broken by shoot-off (Xs/10s not used); individual = single arrow, closest to centre if equal; team = one arrow per member | same | 12.5.2, 12.5.2.1-12.5.2.3 | "...there will be shoot-offs to break the ties. The system of Xs/10s and 10s/9s will not be used." | **Verified (read 2026-12-09)** |
| ARC-06 | Number of arrows in a ranking round (e.g. 72 outdoor) | Not found in Book 3 text searched | — | — | **Unverified** (likely Book 3 round definitions or Book 2 - not located) |
| ARC-WA | Document read | World Archery Rulebook Book 3, version 2026-01-27, effective 27 Jan 2026 | whole | — | Read |

## Not yet researched
Tennis (ITF Rules of Tennis), table tennis (ITTF), volleyball (FIVB), football (IFAB Laws of the Game), kabaddi (AKFI/IKF), kho-kho, judo (IJF), wrestling (UWW), archery (World Archery), gymnastics (FIG Code of Points), swimming (World Aquatics), weightlifting (IWF), plus India-specific federation rules where the platform's tournaments follow them.
