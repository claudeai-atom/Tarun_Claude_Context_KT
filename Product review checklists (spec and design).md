# Review Checklists: Spec and Design

Version 1.0, 2026-10-30. Supports KPIs A1, P1 (spec first-pass rate) and D1, D2 (design first-pass rate, handoff quality) in `Product team KRA and KPI framework.md`.

## How the checklists are used

- **Reviewer:** the APM reviews PA and designer work. The PM reviews APM work and anything cross-module. Self-review before submission is expected. The submitter ticks each item.
- **Marks:** Y (met), N (not met), NA (not applicable, with a reason).
- **Two tiers.** **Must** items are blockers. **Should** items improve quality but are not blockers.
- **First-pass = the item is accepted with no Must failing and at most 2 Should failing on the first submission.** Anything else is "rework", and the reviewer logs which items failed.
- **Log per item:** work item, owner of record, reviewer, date, result (pass/rework), failed item numbers. The failed item numbers show the team's common gaps. Review them monthly.
- **A review takes a maximum of 2 working days.** The reviewer's turnaround is tracked, so slow reviews do not hurt the submitter's delivery KPI.
- **NA needs a reason.** Too many NAs on a Must item is a signal to the reviewer.

---

## Part 1: Spec / PRD checklist

### A. Problem and scope
| # | Tier | Item |
|---|---|---|
| S1 | Must | Problem statement names who has the problem (role/user type), the current workaround, and why it matters now |
| S2 | Must | In-scope and out-of-scope (non-goals) are both listed. Future-phase items are labelled as such |
| S3 | Must | Success measure is defined with a target and a way to measure it (manual pull is acceptable). Client acceptance criteria are stated (what the client will check at sign-off), because they feed the client satisfaction KPI (A7, P7) |
| S4 | Should | Priority and risk are stated, and anything displaced is named (swap rule) |

### B. Users, roles and permissions
| # | Tier | Item |
|---|---|---|
| S5 | Must | Every user role that touches the feature is listed with what each can see, create, edit, delete and export |
| S6 | Must | RBAC: new actions are mapped to existing resources and scope levels. Scope is granted, not inferred. Visibility when permission is absent is stated (hidden vs disabled, with message) |
| S7 | Should | Who is notified of what, and via which channel |

### C. Data and cross-module boundaries
| # | Tier | Item |
|---|---|---|
| S8 | Must | Every entity and field has a source of truth. Fields owned by another module (for example FMS/VMS geography and facility entities) are read, not redefined. BMS-native fields (capacity, availability, price) are not defaulted from VMS |
| S9 | Must | Cross-module impact is listed: which other modules read, write or depend on this, and what changes for them. If none, say so with the reasoning |
| S10 | Must | Lookalike fields are not treated as relationships (price, capacity, venue in BMS vs Ticketing). The spec states why two entities are or are not linked |
| S11 | Should | Existing data and migration: what happens to records created before this ships |
| S12 | Should | Reports and exports affected, and audit or history requirements |

### D. Behaviour and logic
| # | Tier | Item |
|---|---|---|
| S13 | Must | Every flow has a happy path, plus the alternate path and the failure path |
| S14 | Must | State machine: for any entity with a status, all states, allowed transitions, who triggers them, and what is blocked in each state |
| S15 | Must | Edit and delete impact: what happens to dependent records (bookings, subscribers, registrations, schedules) when this is changed, disabled or deleted. Hard-block vs warn vs allow is stated |
| S16 | Must | Validations and business rules are written as testable statements with exact limits, defaults and messages. No "etc." and no "as appropriate" |
| S17 | Must | Concurrency and race cases are considered where two users or two requests can hit the same record (double booking, capacity decrement, simultaneous edit) |
| S18 | Should | Time and boundary cases: time zones, cutoffs, past dates, month and financial-year boundaries, retries and idempotency |
| S19 | Should | Money: taxes, refunds, rounding, who bears the cost (if payments are involved) |

### E. Edge cases and quality
| # | Tier | Item |
|---|---|---|
| S20 | Must | Edge-case list is present and organised (empty states, max/min, duplicates, partial failure, permission change mid-flow). The author states what they considered |
| S21 | Must | Every open question is listed with an owner and a decision-by date. Nothing "TBD" is hidden in the body text |
| S22 | Should | Acceptance criteria are written as given/when/then or as a numbered test list, ready for UAT |
| S23 | Should | Terms are consistent with the glossary and existing module navigation labels |

### F. Handoff readiness
| # | Tier | Item |
|---|---|---|
| S24 | Must | Linked design (or an explicit "no design needed") and dependent tickets are listed |
| S25 | Should | Dev walkthrough held or recorded, and the clarification questions recorded in the tracker (feeds the "clarification questions after handoff" KPI) |

### AI-assisted drafts
If an AI tool drafted any part of the spec, the author must still verify items S8-S10 and S14-S17 by hand. Those are the ones AI drafts most often get wrong. The first-pass rate counts only after the author's own edit.

---

## Part 2: Design checklist

### A. Flow and task fit
| # | Tier | Item |
|---|---|---|
| D1 | Must | The design maps to the approved spec. Every spec flow has a screen or state, and no screen exists without a spec basis |
| D2 | Must | Primary task is reachable in the fewest steps the spec allows. Create flows do not demand fields that could be defaulted. Mandatory fields are marked and justified |
| D3 | Must | One pattern per task. The same job (e.g. edit, pick, format) does not appear as two different UI patterns across screens |
| D4 | Should | The entry point, back path and exit are clear. The user always knows where they are |

### B. States and errors
| # | Tier | Item |
|---|---|---|
| D5 | Must | Every screen has the states it needs: empty, loading, populated, error, partial success, no permission, and success confirmation |
| D6 | Must | Destructive and high-impact actions: confirmation states what will be affected (counts, named dependents). Irreversible actions say so. Multi-record edits show the scope before apply |
| D7 | Must | Error and validation messages are specific, say what to do next, and appear next to the field |
| D8 | Should | Undo or recovery is offered where the spec allows it |

### C. Permissions and roles
| # | Tier | Item |
|---|---|---|
| D9 | Must | Screens reflect role variants from the spec: what each role sees, what is hidden and what is disabled with a reason |

### D. Consistency and system
| # | Tier | Item |
|---|---|---|
| D10 | Must | Components come from the design system. New components are flagged for approval, and not created silently |
| D11 | Must | Labels, navigation names and terms match the spec glossary and the rest of the product (no label drift between screens) |
| D12 | Should | Spacing, type and colour tokens are used, with no hard-coded values. Icons come from the existing set |

### E. Usability and access
| # | Tier | Item |
|---|---|---|
| D13 | Must | Text contrast, tap-target size and focus order meet the minimum accessibility standard (WCAG AA as the target) |
| D14 | Must | Responsive behaviour is defined for each breakpoint the product supports. Tables and long forms have a stated mobile behaviour |
| D15 | Should | Copy is final or marked as placeholder. Long content, long names and large numbers have been tried |
| D16 | Should | Key flows were walked through with at least one person other than the designer before review |

### F. Handoff completeness
| # | Tier | Item |
|---|---|---|
| D17 | Must | Flow diagram or prototype links screens in order, and each Figma frame is named by flow and state |
| D18 | Must | Specs for dev are ready: spacing, component variants, interaction behaviour (hover, focus, disabled, animation), and asset exports |
| D19 | Should | Edge visuals are included: truncation, overflow, minimum and maximum content |
| D20 | Should | Open design questions are listed. The dev clarification questions after handoff are logged (feeds D2 KPI) |

### Portal / website addendum (Ayush Singh, Ashutosh for Goa USP, Riyanka for Meghalaya USP)
Apply Part 2 plus these items.

| # | Tier | Item |
|---|---|---|
| W1 | Must | Brand guidelines, logo, colour and typography match the client or business owner's approved brand |
| W2 | Must | Content and page inventory is approved, and every page has desktop and mobile designs |
| W3 | Must | Calls to action and forms (lead capture, enquiry, registration) are present, with success and error states |
| W4 | Should | Performance: image sizes, font loading and animation weight are considered at design time |
| W5 | Should | SEO and metadata fields (titles, descriptions, headings hierarchy) are specified |
| W6 | Should | Visual consistency with other portals (Goa USP, Meghalaya USP, NGS, Khelo Tech) is checked, or differences are justified |

---

## Part 3: Using the results

- **Spec first-pass rate** = specs with Result = pass ÷ specs reviewed in the period (A1, P1).
- **Design first-pass rate** = designs with Result = pass ÷ designs reviewed in the period (D1).
- **Common-gap review:** each month, list the top 3 failed items team-wide. If one item fails for three or more people, fix the checklist wording or add training, not individual blame.
- **Reviewer calibration:** the PM spot-checks 1 in 5 reviews each month to check that APMs apply Must and Should tiers the same way.
- **Version control:** changes to the checklists apply from the next cycle, and are logged here so first-pass rates remain comparable.

## Open items for you to confirm
1. Should S6 (RBAC) have a standard template (resource × action × scope table) so every spec carries the same format?
2. Is WCAG AA the accessibility standard you want, or a lighter bar for internal admin screens?
3. Are the "at most 2 Should failing" and "2 working days" review limits acceptable?
