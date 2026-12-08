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

## 2b. D3 field check, sport by sport (2026-12-07)
Rulebooks read on 2026-12-07 to test the proposed A6 fields. "Final" means the number the official system publishes per entrant. Labels: Read = clause read; Model = inference from read clauses; Snippet = search only.

| UC | Sport | Published final | Decimals | Fixed max of final | Final is | Format | Official tie order | Label | Src |
|---|---|---|---|---|---|---|---|---|---|
| J01 | Diving | Sum of dive scores | 2 (Model: from the 7.8 examples, no clause says it) | None (Model) | Sum over dives | Whole field | Tie declared, shared place | Read (ties), Model (dp, max) | S1, S16 |
| J04 | Artistic gymnastics | D + E - penalties | **3**, truncated | None: E capped at 10.00, D open | Apparatus single; **vault = average of 2**; AA and team = sums | Whole field | Higher E, then D, then shared | Read | S17-S19 |
| J05 | Figure skating | Sum of segment scores (TES + PCS - deductions) | 2 | None (seasonal Scale of Values) | Sum of segments | Whole field | Last segment score, then placements, then tied | Read (rounding), Model (total dp) | S20 |
| J06 | Artistic swimming | Sum of session scores (Elements + Artistic Impression - penalties) | **4** | None | Sum of sessions; final replaces prelim | Whole field | Elements, then choreography/musicality, then declared DD | Read (rules), Model (display) | S21 |
| J07 | Taekwondo poomsae (WT) | Trimmed average of judges' totals | 2-3 (Model; not stated) | 10.0 per poomsae | Two poomsae per round, combining not stated | **Both**: elimination / round robin head-to-head, or cut-off whole field | Presentation (Technical in freestyle), then all-judges total, then rematch; never shared | Read | S22 |
| J08 | Wushu taolu (IWUF) | Quality + Performance (+ Difficulty) - deductions + innovation bonus | 3, truncated (Model for the final) | 10 nominal, **bonus can exceed it** | One routine; All-Around = combined | Whole field | Component chain, then **shared** | Read | S23 |
| J09 | Surfing (ISA) | Heat total = best 2 wave averages | 2 | **20.00** | Best 2 of unlimited waves | **Heats of up to 4**, top 2 advance | Best single wave, then 3rd, 4th... wave, then all-judge marks | Read | S24 |
| J10 | Skateboarding (World Skate) | Best run, or best run + best 1-2 tricks | 2 | **100 / 200 / 300** by format | Best-N | Whole field in heats, cuts | 2nd-best run (or best trick), then **judges' vote**; rulebook contradicts itself on runs | Read | S25 |
| J12 | Dressage (FEI) | Average of judges' percentages | **3** | **100%** | Single test; team = best 3 summed | Whole field | Places 1-3 only: highest median judge score (freestyle: artistic marks); others shared | Read | S26 |
| J13 | Ski jumping (FIS) | Sum of rounds (style + distance + wind/gate) | 1 (Model) | None (distance open) | Sum of rounds | Whole field | Tie, shared place | Read | S27 |
| J14 | Yogasana (NYSF Artistic Pair) | D + A + T totals | **4** | About 150 (Model: sum of parts) | Single routine | Whole field (Model) | Not in document | Read (NYSF); SGFI uses another scale | S28 |
| J15 | Mallakhamb | Unknown | Unknown | Unknown | Likely sum across apparatus (Model) | Whole field (Model) | Unknown | **No primary text found** (SGFI 404, no MFI rulebook online) | S15 |

**What it shows for D3:**
1. **Decimals:** 1, 2, 3 and 4 all occur. 4 is needed for artistic swimming and yogasana, so "whole / 1 / 2 / 3" is not enough.
2. **Maximum:** fixed in surfing (20), skateboarding (100/200/300 by format), dressage (100) and poomsae (10). There is none in gymnastics, skating, artistic swimming, ski jumping or diving. Wushu's nominal 10 can be exceeded by bonus, so an admin who types 10 would reject valid scores. Optional is right, and it must be entered from the rule source, never assumed.
3. **Floor 0:** ski jumping states it per jump (Read). Totals in skating, artistic swimming and poomsae could go negative only in theory (Model). Keeping a floor of 0 is safe in practice.
4. **Ties:** only diving and ski jumping share places outright. Every other sport breaks ties with sub-scores, a rematch or a judges' vote, none of which can be derived from a final total. This is the general case (JN-5 widened), and it raises new decision **D6** in the proposal.
5. **Format:** poomsae is A6 even head-to-head, because the higher score wins with no judges' vote (Read, WT Art.18 §1). So A6 x B1 has a real sport. Surfing runs in heats. Everything else ranks a whole field (B5).
6. **Final is usually an aggregate:** vault average, segment sums, session sums, best-N waves or tricks. Typing the published final works for all of them (D4).

## 3. Candidate use cases (not verified)
*Superseded for UC-J04 to J10 and J12 to J15 by §2b (2026-12-07). Kept for history.*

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
| JN-5 | Ties broken by sub-scores, rematch or judges' vote | UC-J04-J10, J12 (Read, §2b) | Cannot be automated from a final total; see D6 |
| JN-10 | 4 decimal places | UC-J06, J14 (Read) | Add 4 to Decimal places |
| JN-11 | Nominal maximum that bonus can exceed | UC-J08 (Read) | Maximum stays optional and is taken from the rule source |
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
- [S15] Snippet - https://www.sgfi.org.in/Content/FileUpload/PDF/Rules_Mallakhamb.pdf (404 on 2026-12-07; no Mallakhamb Federation of India rulebook found online)
- **[S16] Read** - World Aquatics Competition Regulations, February 2026 (now in force; supersedes S1 for diving, tie rule unchanged, Part Four §4.1). https://resources.fina.org/fina/document/2026/02/18/e6815ecc-06d9-4f0b-98e9-4c441cf5e6a3/2026-02-18_World-Aquatics_CR-Final.pdf
- **[S17] Read** - FIG MAG Code of Points 2025-2028, Art. 6.1, 6.2, 13. https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20MAG%20Code%20of%20Points%202025-2028.pdf
- **[S18] Read** - FIG WAG Code of Points 2025-2028, 6.2, 8, 10.4. https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20WAG%20COP%202025-2028.pdf
- **[S19] Read** - FIG Technical Regulations 2026, Section 2, Art. 5, 7 (TR 2027 posted, not compared). https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20Technical%20Regulations%202026.pdf
- **[S20] Read** - ISU Sports Rules Single & Pair Skating and Ice Dance, effective 12 June 2026, Rule 353. https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Isu-Regulations/2026-FS---Pair-Sports-Rules-FINAL-20260513-1778685370-9916.pdf
- **[S21] Read** - World Aquatics Competition Regulations, November 2026, Part Seven Artistic Swimming, 5.x, 6.8, 6.16.17, 6.17, 7. https://resources.fina.org/fina/document/2026/11/26/a63658dd-6078-4ef8-ab2a-2da081347f6b/_2026-11-26_World-Aquatics_CR.pdf
- **[S22] Read** - World Taekwondo Poomsae Competition Rules & Interpretation, in force 30 Sep 2024, Art. 8, 16-18. https://www.worldtaekwondo.org/att_file/documents/Poomsae%20Competition%20Rules%20and%20Interpretation%20(In%20force%20as%20of%20September%2030%202024).pdf
- **[S23] Read** - IWUF Wushu Taolu Competition Rules and Judging Methods 2024 (mirror copy), Art. 4, 14, 24, 25, 27, Ch.4. https://kungfuwushuaustralia.com/wp-content/uploads/WUSHU-TAOLU-COMPETITION-RULES-AND-JUDGING-METHODS-2024-1.pdf-1.pdf
- **[S24] Read** - ISA Rulebook, December 2024, Ch.2 §3.B.vi, Event Formats, Interference 11 (newer edition not checked; site returned 403). https://www.isasurf.org/downloads/ISA_RULEBOOK_December-2024.pdf
- **[S25] Read** - World Skate Skateboarding Street & Park Competition Rules, April 2025, pp.16-20. https://www.worldskate.org/skateboarding/about/regulations.html?download=7687:skateboarding-street-and-park-competition-rules
- **[S26] Read** - FEI Dressage Rules, 26th edition, updates effective 1 Jan 2026, Art. 424, 425. https://inside.fei.org/sites/default/files/FEI_Dressage_Rules_2026_Clean_Version.pdf
- **[S27] Read** - FIS ICR Book III Ski Jumping, June 2026 edition, 422.8, 431-433. https://assets.fis-ski.com/f/252177/x/c67426c343/icr-ski-jumping-2024_e_clean.pdf
- **[S28] Read** - National Yogasana Sports Federation Code of Points 2021-22, Artistic Yogasana Pair (state-body mirror), §7, 9, 14. Later 2nd edition (July 2022) not opened. https://storage.googleapis.com/images-yogasana-delhi/2021/08/Artistic-Yogasana-Pair-with-Stamp.pdf
