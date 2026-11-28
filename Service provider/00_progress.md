# Service Provider module: progress log

Last updated: 2026-10-26

## What the module is
Admin creates services (category tree). Service providers request to become one under those services. End users (athletes) book them.

## Status
- [x] Overview requirements received (see `01_requirements_overview.md`, saved from the paste; 19 common reqs + TRN/MNT/PRG/SUP/SEL).
- [x] First read of scope, contradictions and gaps (below).
- [x] Competitor research pass 1: Practo, Urban Company, Playo (see `02_research_practo_and_marketplaces.md`).
- [ ] Answers to the 4 open scope questions (below).
- [ ] Research pass 2: sports-specific marketplaces (Playo coach flow, Cult.fit, Hudle/CoPlay, Lessonface), or a gap table vs COM-01..19. Pick one.
- [ ] sportstech-reviewer pass for BMS/VMS cross-module check (after Q1-Q3 are answered).
- [ ] PRD / flow / Base44-Lovable prompt (output format not yet chosen).

## Scope read (Goa cut, inferred from the closing notes)
- "Coaches - training purpose" = TRN in.
- "Vendor - not required" = SEL (equipment, rental, inventory) out for now.
- "Coach needs venue access" and "day-wise training" are new asks, not in the numbered requirements.

## Contradictions and gaps found in the overview
1. Payment vs acceptance order undefined: COM-07 (confirm after payment, 15 min expiry) vs COM-08/09 (provider accepts, 48 h Pending). Pay-first needs auto-refund on reject/expire; pay-after holds the slot up to 48 h.
2. "Late Cancelled" (COM-10) is not in the COM-09 status list.
3. PRG-06 has a stray "- no refund" that contradicts pro-rata refund.
4. MNT-04: athlete identity hidden from provider until accepted, but the provider is who accepts (needs a masked profile).
5. COM-16: minor's booking while awaiting guardian consent: does it hold capacity, can it expire?
6. Sponsored price type: funder and settlement undefined.
7. No commission, payout or GST on the provider side, yet COM-14 shows "earnings".
8. Blocking a date that already has a Scheduled booking is unspecified (COM-05 / COM-11).
9. Naming: header says CPRG, IDs say PRG.

## Open questions (waiting on user)
1. Is Goa Phase 1 only TRN, or TRN + MNT + PRG?
2. Venue access for a coach: real BMS booking, a link from the coach slot to a BMS booking, or just a venue reference on the slot (TRN-03)? Biggest design decision; BMS owns availability/booking, VMS owns only the venue geography entities.
3. "Day-wise training": multi-day camp (TRN-04), daily recurring slot, or a programme (PRG)?
4. Output format: PRD section, flow diagram, or Base44/Lovable prompt?

## Next session
Start by getting answers to Q1-Q3, then do research pass 2 or the gap table.
