# Product Team Brief: How We Will Measure Our Work

Draft for team walkthrough, 2026-10-30. From: Product Manager. For: Abhijeet, Tarun, Shrey, Shail, Ashutosh, Ayush Bhandari, Riyanka, Shivangi, Ayush Singh.

## Why we are doing this
- You told us (and we saw) that work moves around: designers cover each other, managers share products, new modules start. Today there is no clear, shared way to say what "good" looks like.
- This framework gives each role a clear set of goals (KRAs) and measures (KPIs), so that appraisals are fair, based on evidence, and tied to what clients (state sports departments, National Games bodies) actually experience.
- It is also a growth tool. You will see where you are strong and where to grow, every month, not only at the half-year review.

## What this is not
- It is not a way to count hours, lines written or screens drawn. We deliberately did not track those.
- It is not final. The first cycle is a baseline. We will retune targets after month 3 using real numbers, with your input.

## The five ideas to remember
1. **70/30.** 70% of your rating is output and quality of your work. 30% is outcome: client satisfaction and defects after release.
2. **KPIs follow you, not the module.** Your numbers come from the work items you actually did. If you cover for a colleague or start a new module, it counts. Record it in the tracker within 2 working days, because unrecorded cover work cannot be credited later.
3. **Quality is paired with speed.** Being on time only counts together with passing review and low rework.
4. **Clear checklists decide "good".** First-pass review results use a written spec checklist and design checklist that you can read in advance. No surprise standards.
5. **Shared work is shared fairly.** Where two managers share a product, each item has one owner of record. Shared outcomes (client satisfaction, release defects) split 50/50 unless a different split is logged.

## What is measured, by role

### APMs (Abhijeet, Tarun)
| What | Weight | Target |
|---|---|---|
| Spec quality (first-pass review, dev questions after handoff) | 25 | ≥ 70% first-pass, ≤ 5 questions per spec |
| Delivery (sprint hit, scope change) | 20 | ≥ 80% hit, ≤ 15% scope change |
| Roadmap and prioritisation | 10 | Updated every sprint, swaps logged |
| Cross-module and stakeholders | 10 | ≥ 80% conflicts caught early, feedback ≥ 4/5 |
| Team growth | 5 | Monthly 1:1s, one growth goal per mentee |
| Release outcome (P0/P1 from spec gaps) | 15 | 0 P0, ≤ 2 P1 per release |
| Client satisfaction | 15 | CSAT ≥ 4.0/5, ≤ 1 escalation, ≥ 80% first-time UAT sign-off |

### Senior PAs (Shrey, Shail)
Same KRAs and weights as APMs, with every numeric target set at 80% of the APM level (for example first-pass ≥ 56%, sprint hit ≥ 64%, CSAT ≥ 3.2/5). P0 stays at zero for everyone. Two extra KPIs: edge-case coverage (≥ 75% found by you before dev or QA) and UAT executed on every release.

### Designers (Ashutosh, Ayush Bhandari, Riyanka, Shivangi, Ayush Singh)
| What | Weight | Target |
|---|---|---|
| Design quality (first-pass UX review) | 25 | ≥ 70% |
| Handoff quality | 20 | ≤ 3 dev questions per feature, checklist ≥ 90% |
| Delivery | 15 | ≥ 85% on time, ≤ 2 revision rounds |
| Design system consistency | 10 | ≥ 80% component reuse |
| Client acceptance of design | 15 | ≥ 75% accepted first time, design ratings ≥ 4.0/5 |
| UI defects after release | 15 | ≤ 2 P1 per release |

Level adjustments: Ashutosh (Senior) has a higher first-pass target (≥ 80%) and a mentoring goal for the two Associates. Associates start at ≥ 60% first-pass, rising to 70%. For website and portal work (Ayush Singh, and Ashutosh and Riyanka on the USP sites), the last two rows become launch quality and post-launch quality (responsive defects, mobile page speed).

## How client satisfaction works
- After each release, milestone or event, the **account manager at the project site** sends the client contact a short pulse of four scored questions (met what we agreed, ease of use, design, responsiveness) plus a fifth "would you recommend us" question that we report separately.
- You need at least 3 pulses in a period to be scored on it. Fewer, and we use client check-in notes instead.
- If the client does not answer in 7 days, the account manager records verbal feedback and a score, capped at 4.
- For National Games and USP launches, there is a second pulse within 3 days after the event.
- Client-caused delays and scope changes the client requested do not count against you.

## How review standards work
- Spec checklist (25 items) and design checklist (20 items, plus 6 website items). Each item is **Must** or **Should**.
- An item passes first time if no Must item fails and at most 2 Should items fail.
- Reviews take at most 2 working days. Slow reviews are the reviewer's metric, not yours.
- The most-failed items each month are reviewed as team issues, not as blame.

## What you need to do from now
| When | What | Who |
|---|---|---|
| This week | Read the checklists. Ask questions in the walkthrough | Everyone |
| This week | Back-fill your current sprint items with owner of record and committed date | Everyone |
| From now | Record cover work or new modules in the tracker within 2 working days | Everyone |
| From now | Tag the root cause on bugs you fix or review (spec gap, design gap, dev defect, environment) | APMs with devs |
| Month 1 | Dry run: we collect data and compute KPIs, but nobody is rated | PM, APMs |
| Month 3 | Review targets together and retune from actuals | Whole team |
| Half-year | First formal appraisal using this framework | PM, APMs |

## What protects you
- **Cover fairness.** A cover item is judged on its own standard. You are not charged for the original owner's history, and the module owner is not charged for your defects, and vice versa.
- **Root-cause tag.** Defects are charged only where the cause is confirmed. "Unknown" is charged to nobody.
- **Adjustments.** If more than 30% of your time went to cover or new work, your targets are adjusted in proportion.
- **No hidden metrics.** Everything above is the full list.
- **Guardrail runs both ways.** A P0 from your work without a postmortem caps your rating at 3. A P0 with a written postmortem does not.

## Expected questions
**Will this change my pay?** The half-yearly rating feeds appraisal and promotion, as it does today. The first cycle is a baseline, with the dry run first, so we will not surprise anyone.

**Why is client satisfaction used and not adoption?** We do not track adoption yet. Our clients are mostly state sports departments and National Games bodies, so their satisfaction is the best outcome signal we have. Adoption and usage metrics will be added when we can measure them.

**What if a client is unhappy for reasons I cannot control?** Client-caused delays and scope changes are excluded, and the 3-pulse minimum avoids a single bad response deciding your score.

**What if I did a lot of cover work?** It counts in your KPIs, and your targets are adjusted if it was over 30% of your time. We also note it in the narrative review.

**What if my module owner and I disagree on who owns an item?** The APM decides at the time and records it in the Assignment Change Log. The PM decides if APMs disagree.

**What about the 80% for Shrey and Shail?** Their targets are set at 80% of the APM level, reflecting the difference in role scope. Their KRAs and weights are the same.

**What are we still deciding?** Owners for a few modules marked not priority, who runs the internal stakeholder survey for APMs, the tracker tool, and the bug severity definitions. We will confirm these in the walkthrough.

## Contacts
Questions on the framework: the PM. Questions on checklists or logs: your APM. Questions on client pulses: the account manager at your project site.

---
**Companion files:** `Product team KRA and KPI framework.md` (full detail), `Product review checklists (spec and design).md`, `Product tracking fields and logs.md`.
