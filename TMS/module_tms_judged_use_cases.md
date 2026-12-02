---
name: module-tms-judged-use-cases
description: Use-case register (2026-12-01) of sports where judges decide or shape the result - which result pattern each follows, what a V1 scorer would record, tie handling, gaps against the TMS Scoring model, and source status per claim.
metadata:
  type: project
---

# Judged sports - use-case register

Written 2026-12-01. Feeds [[module-tms-a6-judged-proposal]]. Source IDs resolve in the Sources section.

**Status labels:** **Read** = primary rulebook text read by us. **Snippet** = web-search summary only; Unverified under the source-register protocol. **Model** = general knowledge, no source checked. Only **Read** claims may be cited as rules.

## 1. Result patterns

| Pattern | Test | What V1 would record |
|---|---|---|
| **J1 Judged score** | The number the panel system produces is itself compared to rank entrants | One final score per entrant |
| **J2 Judges' verdict** | Each judge picks a winner; the majority decides. Any marks are only the judge's tool | Votes per side (e.g. 4-1) |
| **J3 Judged part of a composite** | A judged component is added to measured components | Final combined total (treated like J1) |
| **Not judged** | Officials award points for defined events in play (judo, wrestling, football) | A1 Points. Officiating is not judging (Model) |

## 2. Verified use cases (Read)

### UC-J01 Diving - J1, whole field
- Each judge awards 0 to 10 by half points [S1].
- Individual, 7 judges: the 2 highest and 2 lowest awards are cancelled; the rest are added and multiplied by degree of difficulty (Part Four, 7.5, 7.8) [S1].
- Highest total points wins. Equal points: a tie is declared for that place [S1].
- Synchronised: 9 or 11 judges with execution and synchronisation sub-panels (7.6-7.8) [S1].
- **Model fit:** the final is a **sum over dives**. "Best of attempts" does not express that. V1: typed final total, whole field.
- **Note:** the half-point step applies to a judge's award, not to the result (the rulebook's own example gives a dive score of 59.64).

### UC-J02 Karate kata - J2, two-sided
- Each performance is scored 5.0 to 10.0 in 0.1 steps; 0.0 = disqualification (5.4.1) [S2].
- Each judge picks the winner from their own two marks; **majority of votes decides** (5.4.2, 5.5.1) [S2].
- 7 judges in round-robin, 5 in elimination (4.1); flags are the manual fallback with 5 judges (4.9, 5.14) [S2].
- Round robin: 3 victory points per win, 0 per loss, no draws (5.5.2) [S2].
- Individual group tie order: victory points, bout between tied athletes, sum of judges' votes won, world ranking, extra kata; each tie returns to the head-to-head step (5.11) [S2].
- Comparing runners-up across groups uses the vote difference first (5.13) [S2].
- Kiken: the winner is awarded 4 votes (5.11 note) [S2].
- **Model fit:** recording votes as each side's score lets the existing standings chain use them. **Differences:** our chain has score difference before score for, and has no world-ranking or extra-kata step. With a constant panel and equal bouts played, difference and votes-for give the same order (Model, arithmetic); Kiken's 4-0 can break that.

### UC-J03 Boxing (World Boxing) - J2, two-sided, with other ways to end
- 5 judges, Ten Point Must; every round has a winner, no 10-10 round (7.4) [S3].
- Each judge determines a winner from their bout totals. All 5 agree = unanimous; otherwise split (9.1.1-9.1.4) [S3]. A split can include judges with a draw card.
- Judges with level totals are asked to nominate a winner in listed cases (9.1.4-9.1.7) [S3].
- Other results: RSC, RSC-I, ABD, DSQ, DQB, KO, walkover; double outcomes BDSQ and DKO where both lose (9.2-9.8) [S3].
- **Model fit:** votes work for Win on Points. **Gap:** a KO or RSC win has no vote tally, and BDSQ/DKO leave no winner. These need a result method on the scoring screen, which is not designed.
- **Edition caveat:** the file read is "in force November 2024"; we have not checked for a later edition.

## 3. Candidate use cases (not verified)

| ID | Sport / event | Likely pattern | What search showed | Status | Source |
|---|---|---|---|---|---|
| UC-J04 | Artistic gymnastics | J1 | Difficulty score + Execution score; panel trimming and tie order not confirmed | Snippet | [S4] |
| UC-J05 | Figure skating | J1 | Trimmed mean of judges plus element base values and component factors; two official descriptions of GOE averaging may differ | Snippet | [S5] |
| UC-J06 | Artistic swimming | J1 | Elements + artistic impression - penalties; sources disagree on panel structure | Snippet | [S6] |
| UC-J07 | Taekwondo poomsae | J1 (pattern to confirm) | Accuracy 4.0 + presentation 6.0; high/low dropping only seen in a US national rulebook | Snippet | [S7] |
| UC-J08 | Wushu taolu | J1 | IWUF 2024 rules; judges in groups of 3 deducting errors; formula not confirmed | Snippet | [S8] |
| UC-J09 | Surfing | J1, heats | Wave score = middle marks of 5 judges; heat total = best 2 waves; sources disagree on tie order | Snippet | [S9] |
| UC-J10 | Skateboarding (street/park) | J1 | Runs + tricks format; best run breaks ties; scale not seen | Snippet | [S10] |
| UC-J11 | Breaking | J2 | Direct comparison battles; round robin collects rounds and votes | Snippet | [S11] |
| UC-J12 | Dressage | J1 | Marks converted to a percentage, averaged across judges | Snippet | [S12] |
| UC-J13 | Ski jumping | J3 | Judged style marks (high/low dropped) + distance points + gate and wind compensation | Snippet | [S13] |
| UC-J14 | Yogasana | J1 | Mark breakdowns differ between school, national and university documents | Snippet, conflicting | [S14] |
| UC-J15 | Mallakhamb | J1 | 10-point structure; difficulty weighting differs between sources | Snippet, conflicting | [S15] |

**Not researched:** rhythmic, trampoline and acrobatic gymnastics; freestyle ski and snowboard; Indian martial-art demonstration events (e.g. gatka, thang-ta); pencak silat artistic events; dance sport other than breaking.

## 4. What the use cases demand

| ID | Need | Seen in | V1 position (proposed) |
|---|---|---|---|
| JN-1 | One final judged score per entrant, decimals | J1 | Covered by A6 |
| JN-2 | Whole-field ranking | UC-J01 (Read); most J1 (Model) | **Blocked: B5 not confirmed** |
| JN-3 | Final = sum or best-N of several performances | UC-J01 (Read); UC-J09, UC-J10 (Snippet) | Typed final total; no per-performance entry |
| JN-4 | Judge marks, panel trimming, difficulty, penalties | All J1 | Out of V1: computed outside TMS |
| JN-5 | Ties broken by sub-scores | UC-J09, UC-J10 (Snippet) | Cannot be automated from a final total |
| JN-6 | Equal score = shared place | UC-J01 (Read) | Matches B5 dead heat |
| JN-7 | Verdict with vote tally | UC-J02, UC-J03 (Read) | Record votes (A5 Count x B1) |
| JN-8 | Ending without a verdict (KO, RSC, DSQ) | UC-J03 (Read) | Gap: result method on scoring screen |
| JN-9 | Rules vary by level and edition | UC-J14, UC-J15 (Snippet) | No pre-filled values; rule source required |

## Sources
- **[S1] Read** - World Aquatics Competition Regulations, in force 1 January 2025, Part Four Diving Rules. https://resources.fina.org/fina/document/2025/03/06/97402b14-e95c-4295-876a-691a9c40ea89/Competition-Regulations_January-2025_Clean-updated-01.03.2025-_v2.pdf (relevant articles read, 2026-12-01)
- **[S2] Read** - WKF Kata Competition Rules, valid from 1.1.2026, v2026.0 (copy hosted by karate.ch, not wkf.net). https://www.karate.ch/wp-content/uploads/2026/08/20260731-WKF-Competition-Rules-Kata.pdf (articles 4, 5 read)
- **[S3] Read** - World Boxing Competition Rules, in force November 2024. https://worldboxing.org/wp-content/uploads/2025/09/World-Boxing-Competition-Rules-Nov-2024-Approved-4.pdf (rules 7, 9 read)
- [S4] Snippet - https://www.gymnastics.sport/publicdir/rules/files/en_1.2%20-%20Appendix%20to%20the%20Code%20of%20Points%202025-2028.pdf ; https://www.judgemate.com/en/guides/how-artistic-gymnastics-is-scored
- [S5] Snippet - https://www.isu.org/en/figure-skating-rules/figure-skating-rule/isu-judging-system
- [S6] Snippet - https://resources.fina.org/fina/document/2026/04/10/0a00e768-b5e2-4677-a01b-98e2d3ea5949/AQUA-AS_MANUAL_February-2026.pdf (surfaced, not read)
- [S7] Snippet - https://taekwondo.ch/content/stkd/assets/PublicDownload/WTRules/Poomsae/Poomsae-Judgement-Handbook.pdf ; https://assets.contentstack.io/v3/assets/blteb7d012fc7ebef7f/blt2103cb6e4ad9cd42/69417ee5d9ae217354c1771c/2026_USATKD_Poomsae_Rules_1_1_26.pdf
- [S8] Snippet - https://www.wushuslovakia.sk/wp-content/uploads/2025/01/WUSHU-TAOLU-COMPETITION-RULES-AND-JUDGING-METHODS-2024.pdf
- [S9] Snippet - https://www.isasurf.org/downloads/ISA_RULEBOOK_December-2024.pdf (surfaced, not read) ; https://olympics.com/en/news/surfing-explained-how-the-new-olympic-sport-is-judged
- [S10] Snippet - https://fep.es/admin/reglaments/pdfs/2025%20WSK%20Skateboarding%20-%20Competition%20Rules%20(4).pdf
- [S11] Snippet - https://circle-terrier-kpr6.squarespace.com/s/WDSF-Breaking-Competition-System.pdf ; https://www.worlddancesport.org/Rule
- [S12] Snippet - https://inside.fei.org/sites/default/files/FEI_Dressage_Rules_2025_Clean_Version.pdf (surfaced, not read)
- [S13] Snippet - https://www.nbcolympics.com/news/ski-jumping-101-scoring
- [S14] Snippet - https://www.sgfi.org.in/documents/SGFI%20Yogasana%20R&R.pdf ; https://www.yogafederationofindia.com/download/Judgment-Criteria.pdf ; https://www.worldyogasana.org/code-of-point
- [S15] Snippet - https://www.sgfi.org.in/Content/FileUpload/PDF/Rules_Mallakhamb.pdf
