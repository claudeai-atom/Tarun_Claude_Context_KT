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
| ATH-03 | Horizontal jumps: tie broken by comparing next-best performances | Wikipedia; NFHS/USATF materials (not World Athletics) | — | **Unverified** |
| ATH-04 | World Athletics Ultimate Championship 2026 regulations: no first-place ties in vertical jumps, resolved by jump-off | worldathletics.org news page (competition-specific, not the Technical Rules) | — | Unverified for the Technical Rules; shows the rule **varies by competition** → Conflict candidate |
| — | **To fetch:** World Athletics Competition and Technical Rules 2026 edition (Book of Rules page, worldathletics.org/about-iaaf/documents/book-of-rules). PDF is available; not yet read. | | | Pending |

## Not yet researched
Tennis (ITF Rules of Tennis), table tennis (ITTF), volleyball (FIVB), football (IFAB Laws of the Game), kabaddi (AKFI/IKF), kho-kho, judo (IJF), wrestling (UWW), archery (World Archery), gymnastics (FIG Code of Points), swimming (World Aquatics), weightlifting (IWF), plus India-specific federation rules where the platform's tournaments follow them.
