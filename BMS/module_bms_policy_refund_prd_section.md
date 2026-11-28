---
name: module-bms-policy-refund-prd-section
description: BMS PRD deliverable — Policy Management (cancellation / rescheduling / admin-cancellation / ancillary rules) and Refund Management (admin ledger + end-user tracking). Refund calculation formula, 8-state lifecycle, permissions (Policy CRUD, Refund R/U + Export), audit, edge cases, acceptance criteria, defects found in current screens.
metadata:
  type: project
---

# BMS — Policy & Refund Management
**PRD Section — V1 (2026-10-13)**
*Book&Play V3 — Requirements. Follows §2.0 Access Control (RBAC) — see [[module-bms-rbac-prd-section]], amended to V1.1 by this section. Supersedes the policy-scope decision in [[module-bms-cancellation-refund-flow]] (Facility level → Cluster/Venue, see O7).*

Built from the shipped screens: Create Cancellation & Refund Policy · Refund Management → View Refund (admin) · My Bookings → View Details (end user).

---

## 1. Scope

This section specifies **how a booking's cancel / reschedule / refund rules are authored, how the refund amount is computed, how a refund moves to the customer's account, and how both the admin and the customer see it.**

It covers: policy authoring and versioning (§4), the refund calculation (§5), the refund lifecycle (§6), the admin Refund Management surface (§7), the end-user tracking surface (§8), permissions (§9), audit (§10), edge cases, acceptance criteria and open points.

**Out of scope here:**
- **The customer's cancel / reschedule entry point itself** — exists in product; this section only governs what it must *show* (§8.1) and *write*.
- **Gateway plumbing** — idempotency keys, webhook signature verification, the 48h reconciliation poll, cron mechanics. Specified in [[prompt-bms-cancellation-refund-flow]]; this section depends on them, it does not restate them.
- **Ownership of money movement** — still the open Finance-module question ([[module-bms]], RBAC **O1**). BMS calls the gateway directly as an interim state. Nothing here changes that.
- **GST credit-note numbering** for partial refunds — open in [[module-bms-id-formats]]; see **O9**.
- **Goodwill / above-policy refunds and customer disputes** — not built in v1 (**O3**).

**Governing principle — PR1: forward-only policy.** A policy edit affects only bookings *confirmed after* the edit. Every booking carries a frozen snapshot of the rules it was sold under. Nothing at cancellation time ever re-reads live policy.

**Governing principle — PR2: computed, never typed.** No operator enters or edits a refund amount. Every amount is the output of §5 against the booking's stored snapshot and charge breakdown. Admins decide *whether* a held refund proceeds, never *how much*.

**Governing principle — PR3: one status, two renderings.** There is one refund status vocabulary (§6). The admin and the customer see the same record in different words (§8.3). No screen invents a status the other cannot map to.

**Governing principle — PR5: automatic by default; the gateway executes, never decides.** Razorpay has no approve/reject step and does not evaluate policy — it processes a refund only once BMS initiates it, and an initiated refund cannot be recalled. A policy-eligible refund therefore **goes to the gateway automatically, with no admin action.** Admin approval is an **exception gate that sits inside BMS, before the gateway call** (§6.3). Refund Management exists for visibility and for the exceptions — not as an approval step on every cancellation.

**Governing principle — PR4: cancelling is never blocked by money.** Whatever the refund outcome — held, failed, zero — the booking is cancelled and the slot released. Refund trouble is a refund-state problem, never a booking-state one.

---

## 2. Model Overview

| Entity | Purpose | Owner |
|---|---|---|
| `bms_policy` | One policy: scope (Booking Type × Cluster × optional Venue), and its four rule blocks | BMS |
| `bms_policy_version` | Immutable version of a policy's content. Every save creates one | BMS |
| `booking.policy_snapshot` | Full copy of the matched version's rules + fee/GST refundability, stamped at booking confirmation | BMS |
| `refund_request` | One refund obligation arising from one event on one booking | BMS |
| `refund_attempt` | One gateway call made for a `refund_request` | BMS |
| Refund audit trail | Append-only status/action history (C7) | BMS |

### 2.1 Refund Source

Every `refund_request` has exactly one **Source** — *why* it exists. All four feed the **same** ledger and the **same** execution pipeline (recommended in the earlier spec as R6; adopted here).

| Source | Triggered by | Amount basis | Admin hold possible? |
|---|---|---|---|
| **Customer cancellation** | Customer cancels | §5 with the policy's cancellation tiers | Only if abuse cap trips (FR-PR-26) |
| **Admin cancellation** | Authorised admin cancels a booking | §5 with the policy's admin-cancel mode (Full / Partial % / None) | No — the admin's act is the authorisation |
| **Slot change** | Impact Handling resolves a refund after a slot edit/disable/delete (RBAC L5) | Full, per [[bms-slot-edit-delete-impact-model]] | No — authorised by Resolve Booking Impact |
| **Reschedule difference** | Customer reschedules to a cheaper slot under "Customer pays the difference" | The price difference | No |

**Initiated By** is the *actor* (Customer · Admin \<email\> · System). **Source** is the *cause*. The current screen's "System (Automatic)" conflates them — see Appendix A.

---

## 3. Constraints

Numbered `PC` to avoid colliding with RBAC C1–C10.

| # | Constraint | Rationale |
|---|---|---|
| **PC1** | **No operator creates a refund.** A refund exists only as the consequence of a cancellation, slot change or reschedule. Refund Management carries **Read, Update and Export only.** | A manually-created refund is an unreconciled payout. |
| **PC2** | **No refund is ever deleted.** No Delete exists, in any role. | Financial record; C4, C7. |
| **PC3** | **No operator edits a refund amount** (PR2). Update means **Approve, Reject, Retry, Mark settled** — nothing else. | Mirrors C5: authority over *whether*, never *how much*. |
| **PC4** | **A policy is deactivated, never destroyed** (C4). Versions are immutable. | Every snapshot must stay explainable. |
| **PC5** | **Approve / Reject exist only in `Pending Review`.** A refund already submitted to the gateway cannot be rejected. | Money in flight cannot be recalled by a button. |
| **PC6** | **Original source only.** Refunds return to the payment instrument charged. No wallet-credit option in v1. | RBI/NPCI constraints on cross-instrument refund; no wallet construct in BMS. |
| **PC7** | **Policy scope stops at Cluster / Venue** — never Facility or Zone. | RBAC C9. |

---

## 4. Policy Management

Nav: **Policy Management → View Policy / Create Policy.** Gated by Policy Management → Read (§9).

### 4.1 Policy Applies To

| Field | Behaviour |
|---|---|
| **Policy Name** * | Free text. Unique among **active** policies in the same Cluster. |
| **Booking Type** * | Single-select: **Daily Booking** · **Subscription** (the Booking Mode values, [[bms-subscription-flow-design]]). One policy governs one type. |
| **Cluster** * | Searchable select. Lists **only clusters in the creator's effective scope** (FR-RB-71). |
| **Venue** | Optional. Disabled until a Cluster is chosen. Lists only in-scope venues of that cluster. **Blank = every venue in the cluster, now and in future** (dynamic, same rule as FR-RB-18). |
| **Active / Inactive** | Toggle. Create defaults to **Inactive** so a half-built policy never goes live. |

- **FR-PR-01** — At most **one Active policy per (Booking Type, Cluster, Venue-or-blank)**. Activating a second is **blocked**, naming the conflicting policy with a link. No silent replacement.
- **FR-PR-02** — **Resolution order at booking confirmation:** (1) Active **Venue-specific** policy for the booking's type and venue → else (2) Active **Cluster-wide** policy for that type and the venue's current cluster → else (3) **no policy** (**O1**). The first match is authoritative — **no field-by-field merging.**
- **FR-PR-03** — **A Cluster-wide policy (Venue blank) may be created, edited or deactivated only by a principal whose scope contains the whole cluster via a cluster grant** — not a partial set of its venues. A principal holding some venues may create **Venue-specific** policies only. A cluster-wide policy reaches venues the author may not hold — the same defect as RBAC EC-19.
- **FR-PR-04** — The policy's venue and cluster are **not editable after creation.** Changing scope means deactivating and creating anew, so a policy's history never spans two scopes.

### 4.2 Cancellation Policy (toggle + rules)

- **FR-PR-05** — **Toggle OFF means customers cannot self-cancel** under this policy. The Cancel action does not render for those bookings; the booking shows **Non-cancellable** in the badge (§8.1). It does **not** mean "cancel with 0% refund" — the two are different customer promises. (Confirm: **O1**.)
- **FR-PR-06** — **A rule reads: *"If cancelled at least [N] [Hours | Days] before the slot starts, refund [P]%."*** Units are normalised to hours server-side (Days × 24).
- **FR-PR-07** — **Matching:** time-to-start is measured on the server clock at the moment the customer confirms, against slot start in the **venue's local time.** The matching rule is the one with the **greatest threshold that time-to-start still meets (≥).** Below the lowest threshold the refund is **0%**.
- **FR-PR-08** — The 0% fallback shall render as a **fixed, non-editable final row** — *"Otherwise → 0% refund"* — so the implicit rule is visible. A rule with threshold **0** means "any time before start" and removes the fallback row.
- **FR-PR-09** — **Validation** — all violations collected and shown **together**, never one-at-a-time; Save blocked while any exist:
  - Threshold ≥ 0, whole number; refund % 0–100, whole number; Unit required.
  - **Thresholds unique** within the policy.
  - **Monotonic:** a rule with a larger threshold must refund **≥** a rule with a smaller one. More notice never earns less.
  - At least **one rule** while the toggle is ON.
  - Maximum **10 rules** (proposed).
- **FR-PR-10** — Rules are displayed sorted by threshold descending regardless of entry order. Numbering in the UI (1, 2, 3…) follows that order.
- **FR-PR-11** — The default row seeded in the editor (0 hours · 100%) is **a valid but unusual rule** — it says "any time before start, full refund." The editor shall not seed it silently as if it were a recommendation; the empty-state copy shall explain the rule shape.

### 4.3 Rescheduling

- **FR-PR-12** — Toggle ON allows customers to move a confirmed booking to another **available** slot. Fields: **deadline** (N + Hours/Days "before booking") and **price-difference handling**. Toggle OFF: Reschedule does not render.
- **FR-PR-13** — **Price-difference handling is a single-select with exact semantics** (the current UI labels it ambiguously — Appendix A):

| Option | New slot costs **more** | New slot costs **less** |
|---|---|---|
| **Customer pays the difference** | Customer pays the difference | Difference is refunded (creates a `Reschedule difference` refund) |
| **No additional payment required** | Nothing | Nothing |
| **Price difference is not refundable** | Customer pays the difference | Customer forfeits the difference — no refund |

- **FR-PR-14** — Reschedule changes the slot, not the policy: the booking keeps its **original snapshot**; later cancellation measures against the **new** slot's start. A reschedule **does not count** toward the abuse cap (FR-PR-26).
- **FR-PR-15** — The convenience fee is **not re-charged** on a reschedule.

### 4.4 Admin Cancellation

- **FR-PR-16** — Toggle ON lets an **authorised** admin cancel a confirmed booking within this policy's scope. Authorisation is a permission (**O2**), not merely the toggle — the toggle says the venue *allows* it, the permission says *who*.
- **FR-PR-17** — **Require cancellation reason** ON: the admin must pick a reason category and may add a free-text note. The category is shown to the customer; the note stays internal.
- **FR-PR-18** — **Refund when cancelled by admin:** **Full** · **Partial** · **No refund.** **Partial must carry a required % field (1–99)** — the current UI has none (Appendix A). Admin-cancel refunds use §5 with that %, **bypass the cancellation tiers and the abuse cap**, and are **not held for review**.
- **FR-PR-19** — The admin-cancel mode is **snapshotted at booking confirmation** like every other rule (PR1).

### 4.5 Ancillary Rules & Protections

- **FR-PR-20** — **Platform Convenience Fee — refundable (toggle).** ON: the fee is included in the refundable base and refunded **at the same policy % as the base** ("refunded with base amount"). OFF: fee is retained in full. *Confirm proportional vs full — **O5**.*
- **FR-PR-21** — **GST / Taxes refundable (toggle).** ON: tax is refunded **in proportion to the refunded amount**. OFF: tax is retained.
- **FR-PR-22** — **The policy stores refundability only — never amounts or rates.** The fee amount and GST rate are read from **the booking's stored charge breakdown.** The current form's *Amount in Rupees (₹5)* and *GST % (18)* inputs shall be removed (**O5**): a policy that restates a rate can disagree with what was actually charged — the customer screen already shows *GST (0%)*.
- **FR-PR-23** — **Abuse Cap Protection — toggle + threshold.** ON: when a customer's cancellation count, within the policy's scope, exceeds the threshold **per rolling period**, the refund is routed to **Pending Review** instead of auto-processing. The booking is **still cancelled** (PR4).
- **FR-PR-24** — The cap needs **two inputs: a count and a period** (e.g. *5 cancellations per 30 days*). The current "Max cancellations per user (per booking)" has no period and an undefined unit; default 100 makes it inert (**O6**). Only **customer-cancellation** refunds count.
- **FR-PR-25** — The default threshold shall not be a number that disables the feature in practice. The control ships empty-required when the toggle is ON.
- **FR-PR-26** — Routing to Pending Review shall record the reason — *"Cancellation limit exceeded: 6 in 30 days (limit 5)"* — on the refund, visible to the admin.

### 4.6 Policy Preview

- **FR-PR-27** — Preview shall be **generated by the same rules engine used at cancellation time** — never a separately-written text template. A preview that can drift from production behaviour is worse than none.
- **FR-PR-28** — Preview text states ranges, not bare thresholds:
  > *More than 48 hours before: 100% refund · 24–48 hours before: 50% refund · Less than 24 hours before: no refund.*

  The current *"Before 0 hours → 100%"* is unreadable and shall be replaced.
- **FR-PR-29** — **Preview Customer View** opens a modal rendering the exact customer-facing cancellation-policy page and the refundability badge (§8.1) for this draft.
- **FR-PR-30** — A **scenario tester** — *hours before start* + *amount paid* → computed refund via §5 — shall sit under the preview, so the author can try the boundary values before saving.

### 4.7 History & Versioning

- **FR-PR-31** — **Every Save creates a new immutable version.** The prior version becomes *Superseded*. Versions are never edited (PC4).
- **FR-PR-32** — **Effective date = save time.** v1 has no future-dated policies.
- **FR-PR-33** — The History table columns: **Version · Created By · Booking Type · Changed Fields · Effective Date · Status** (Active / Superseded / Inactive). Created By follows RBAC FR-RB-65 (*Self* / email / *System*). Each row expands to a **before/after diff.**
- **FR-PR-34** — **Before Save** on an edit, show: *"N existing bookings keep the previous rules. Only bookings confirmed after saving use this version."* This is the PR1 promise, stated where the author needs it.
- **FR-PR-35** — **Deactivating** a policy warns which scope falls back (FR-PR-02) and that existing bookings are unaffected.

### 4.8 View Policy (list)

- **FR-PR-36** — Columns: Policy Name · Booking Type · Cluster · Venue (*All venues* if blank) · Status · Version · Last Updated · Created By. Filters: Booking Type, Cluster, Venue, Status. Scope-filtered (P2).
- **FR-PR-37** — Row actions follow permission: Edit (Update), Deactivate/Reactivate (Delete — see RBAC C4). Actions absent when the permission is absent; disabled-with-reason where the record is visible but the action is not permitted (FR-RB-74).

---

## 5. Refund Calculation

### 5.1 Inputs

From the booking's **stored charge breakdown** (never recomputed from live prices): **B** base amount *after* any discount (R11 of the earlier spec: refund is against what was paid), **F** convenience fee, **T** GST. From the **policy snapshot**: **P** matched refund %, `fee_refundable`, `gst_refundable`.

### 5.2 Formula

```
Eligible (E)  = round₂( P/100 × ( B  +  F·[fee_refundable]  +  T·[gst_refundable] ) )
Previously refunded (Q) = Σ refunds on THIS booking in Queued / Pending Review /
                          Processing / Completed — EXCLUDING the request being computed
Remaining refundable at gateway (G) = captured payment − Σ all refunds (completed + in flight)
                          against the same gateway payment, across every booking it covered
Final refund  = max( 0 ,  min( E − Q ,  G ) )
Non-refundable portion = paid amount − Final refund
```

- **FR-PR-38** — Rounding is **half-up to 2 decimals, applied once to the total**, not per component. The stored value is the exact amount sent to the gateway.
- **FR-PR-39** — **Q must exclude the request being computed.** Counting a refund against itself produces the self-contradicting figures in Appendix A (A-1).
- **FR-PR-40** — If `E − Q > G` (the refund would exceed what the payment can still return), the refund goes to **Pending Review** flagged *"Exceeds remaining refundable on payment"* — never silently clamped, never sent.
- **FR-PR-41** — **Final = 0** still creates a record, status **Not Eligible** (§6), for audit completeness.
- **FR-PR-42** — **Refund Type** is derived, never chosen: **Full** when cumulative refunds on the booking equal the amount paid; **Partial** otherwise.
- **FR-PR-43** — **Subscriptions:** `B` is replaced by *unused value* = (remaining occurrences ÷ total occurrences) × subscription price, and the time basis is *time to the next unconsumed occurrence* ([[module-bms-cancellation-refund-flow]] §2.3). Per-occurrence cancellation uses the occurrence ID ([[module-bms-id-formats]]) and rolls up to its parent.
- **FR-PR-44** — **Shared payments** (one gateway payment covering several bookings): the refund is scoped to the cancelled booking's **line-item share**; G is enforced across all of them.

### 5.3 Worked example

Daily Booking · B ₹1,000 · F ₹5 · T ₹180 · **paid ₹1,185** · matched rule 48h → **P = 75%**

| `fee_refundable` | `gst_refundable` | Eligible | Non-refundable portion |
|:--:|:--:|--:|--:|
| ✅ | ❌ | 0.75 × (1,000 + 5) = **₹753.75** | ₹431.25 |
| ✅ | ✅ | 0.75 × 1,185 = **₹888.75** | ₹296.25 |
| ❌ | ❌ | 0.75 × 1,000 = **₹750.00** | ₹435.00 |

---

## 6. Refund Lifecycle

### 6.1 Statuses

| Status | Meaning | Entered when | Exits to | Customer sees |
|---|---|---|---|---|
| **Queued** | Recorded, awaiting pickup by the execution job | Cancellation transaction commits with Final > 0, no hold | Processing · Failed | Refund initiated |
| **Pending Review** | Held for an admin decision | Abuse cap tripped (FR-PR-23) · exceeds remaining (FR-PR-40) | Processing (Approve) · Declined (Reject) | Refund under review |
| **Processing** | Submitted to the gateway; awaiting confirmation | Job submits · Approve · Retry | Completed · Failed | Refund initiated — processing |
| **Completed** | Gateway confirmed processed (webhook or reconciliation — never the synchronous response) | Gateway confirmation | Reversed | Refund credited ₹X on \<date\> |
| **Failed** | Gateway failed or retries exhausted | Gateway failure | Processing (Retry) · Completed (Mark settled) | Refund delayed — we are resolving it |
| **Declined** | Admin rejected; final | Reject | — | Refund declined + reason |
| **Not Eligible** | Computed Final = ₹0; final | Cancellation with Final = 0 | — | No refund under policy |
| **Reversed** | Completed, then clawed back | Gateway reversal / chargeback | — | Refund reversed — contact support |

- **FR-PR-45** — **"Pending" is not a status.** The current screen shows *Pending* for two different things — awaiting admin and awaiting gateway. They are **Pending Review** and **Processing**, and must never share a label.
- **FR-PR-46** — **Transitions are guarded server-side.** An illegal transition (e.g. Approve on a Processing refund) is rejected, stated as a state rule — *"This refund is no longer awaiting review"* — never as a permission failure (FR-RB-75).
- **FR-PR-47** — **Concurrent decisions:** the first valid transition wins. A second admin acting on a stale view receives the current state and who acted, with no partial write.
- **FR-PR-48** — **Failed** is **never terminal in practice.** It appears in the admin *Needs Action* queue, notifies admin and customer, and offers Retry (capped, default 3) or **Mark settled** (off-platform payout; requires an external reference and a note, logged against the same request).
- **FR-PR-49** — **Reject** requires a **reason** (category + note). The category is shown to the customer. Reject is available **only** from Pending Review (PC5).
- **FR-PR-50** — **Approve** shows a confirmation with the **amount and destination**, which are read-only (PR2).
- **FR-PR-51** — Each status change appends an audit entry (§10) with actor, from, to, timestamp, and reason where applicable. Entries are immutable (C7).

### 6.3 Execution Model — who decides what

| Step | Decided by | Admin involved? |
|---|---|---|
| Is a refund owed, and how much | BMS, from the booking's policy snapshot (§5) | No |
| Hold or release | BMS rules (FR-PR-80) | Only if held |
| Submit to Razorpay (Refunds API against the original payment) | BMS, automatically | No — unless Approved from Pending Review |
| Execute, settle to the customer's instrument | Razorpay | No |
| Confirm Completed / Failed | Razorpay webhook or reconciliation poll | No |

- **FR-PR-80** — A refund enters **Pending Review** only for one of these **exhaustive** reasons: (a) **abuse cap exceeded** (FR-PR-23); (b) **exceeds remaining refundable on the payment** (FR-PR-40). Every other refund is **Queued → Processing automatically.** No new hold reason may be added without amending this list.
- **FR-PR-81** — **Approve** means *BMS submits the refund to the gateway.* **Reject** means *it is never sent* (→ Declined). Both are BMS decisions made **before** any gateway call; Razorpay never receives a rejected refund. Once a refund is Processing it is **past the point of decision** — it can only complete or fail (PC5).
- **FR-PR-82** — **Source determines the path:** Customer-cancellation refunds are automatic unless held under FR-PR-80; **Admin cancellation, Slot change and Reschedule difference refunds are always automatic** — the authorising act has already happened (Cancel Booking / Resolve Booking Impact / the customer's reschedule).
- **FR-PR-83** — A Failed refund is a **gateway outcome**, not a rejection: the money was never delivered, and the remedy is Retry or Mark settled (FR-PR-48), not Reject.
- **FR-PR-84** — Because the normal path needs no admin, the Refund Management default view is **Needs Action** (FR-PR-53). An empty Needs Action queue is the expected healthy state, and the screen shall say so.

### 6.2 Refund Attempts

- **FR-PR-52** — One `refund_attempt` per **gateway call**: attempt #, amount, type, status (**Submitted · Processed · Failed**), requested/processed time, gateway refund ID. A refund in **Queued** or **Pending Review** has **zero attempts** and the table says so. The status "Cancelled" on an attempt in the current screen has no defined meaning (Appendix A).

---

## 7. Admin — Refund Management

Nav: **Refund Management** (own item, beside Policy Management). Gated by Refund Management → Read; absent without it (FR-RB-73).

### 7.1 List

- **FR-PR-53** — Default view **Needs Action**: **Pending Review + Failed**, oldest first, with age. Second tab **All Refunds.** A third quick filter **Processing > 48h** exposes refunds the reconciliation job has not yet cleared.
- **FR-PR-54** — Columns: Refund ID · Booking ID · Venue · Source · Type · Amount · Status · Initiated By · Created · Processed.
- **FR-PR-55** — Filters: Status, Source, Type, Cluster/Venue (**scope-limited**), date range, gateway. Search by Refund ID, Booking ID, Payment ID, Gateway Refund ID; **out-of-scope matches never return** (FR-RB-71).
- **FR-PR-56** — Counts, tiles and totals are **scoped figures, labelled as such** (FR-RB-26).
- **FR-PR-57** — **Export** — permission-gated (§9). Exports the **current filtered, scoped result**, never beyond. Every export is audited (D2). The export file carries Created-By-style attribution columns but **no customer contact details beyond what the viewer's Read grants.**
- **FR-PR-58** — **No bulk Approve/Reject in v1.** A money decision is reviewed individually.

### 7.2 Detail — View Refund

Existing sections retained; requirements per section:

| Section | Requirement |
|---|---|
| **Action bar** | **Approve / Reject** only in Pending Review. **Retry / Mark settled** only in Failed. In every other state **no action renders** — the page is read-only. Absent means state-ineligible; a disabled button with a reason means *the viewer lacks Update* (FR-RB-74). |
| **Refund Summary** | Refund ID, **Status** (§6 vocabulary), Type, **Source**, Amount, Currency, Created, Processed, **Initiated By**, **Cancellation reason**, **Hold reason** (when Pending Review). |
| **Payment Details** | Payment ID, method, gateway, paid, captured, **Already refunded (Q, excluding this request)**, **Remaining refundable (G)**, payment date. |
| **Booking Details** | Booking ID, booking status, cluster, venue, sport, slot date/time, original amount. Rendered as **booking context** carried by Refund → Read, without granting Customer Booking (FR-RB-84). |
| **Refund Calculation** | The §5 chain line by line — B, F, T, which are refundable, P, Eligible, Previously refunded, Remaining, **Final**. Names the **policy name + version** applied, linking to its read-only snapshot. |
| **Refund Processing / Gateway Details** | Gateway status in plain words; Gateway Refund ID, reference and bank reference as they arrive, otherwise *Not yet issued*. |
| **Reconciliation** | Booking amount · Paid · System refunded · Remaining · Gateway refund amount · **Difference**. **Difference is shown only once the gateway has resolved (Completed / Failed)**; while in flight it reads **—** with *Awaiting gateway*. Showing ₹450 as a "Difference" on an in-flight refund reads as a discrepancy that does not exist. |
| **Refund Attempts** | FR-PR-52. |
| **Refund Timeline** | Generated from the audit trail — Booking cancelled → Eligibility calculated → Refund requested → [Held for review → Approved/Rejected] → Gateway processing → Credited/Failed. Immutable; system and human actors both named. |
| **Audit Log** | Actor, action, before/after, timestamp. Append-only. |

- **FR-PR-59** — **Customer identity** appears on the page as **name + masked contact**, governed by Refund → Read. The current page shows **no customer at all**, so an admin cannot tell who is owed the money.

---

## 8. End User — Cancel & Track

### 8.1 Before cancelling

- **FR-PR-60** — **Refundability badge at booking time**, not only at cancellation: **Refundable · Partially refundable · Non-refundable · Non-cancellable**, derived from the resolved policy (any tier > 0 ⇒ refundable; toggle OFF ⇒ non-cancellable). Where a boundary is near, show the date: *"Full refund until 14 Sep, 6:00 PM."*
- **FR-PR-61** — **The cancel confirmation screen shows the full computed breakdown before the customer commits**: paid · each non-refundable component (fee / GST if retained) · policy % applied · **refund amount** · destination (*original payment method*) · expected timeline. A figure disclosed only after cancelling is a dispute generator.
- **FR-PR-62** — **Boundary crossing:** the refund is **recomputed at commit** on the server clock. If it is **lower** than the figure shown, the customer is shown the new figure and must re-confirm. If it is higher or equal, proceed.
- **FR-PR-63** — Cancel confirm is **one transaction**: booking → Cancelled **and** `refund_request` created. Never one without the other (PR4). Double-submit and two-tab cancel return the existing request's status, creating no second one.
- **FR-PR-64** — The **Cancellation Policy** row on the booking opens the **snapshot the booking was sold under**, not the live policy.

### 8.2 After cancelling — My Bookings → View Details

- **FR-PR-65** — A **status banner** at the top: status label (§8.3) and the **refund amount** from the same field the admin sees. The two screens shall never show different amounts for one refund (Appendix A-6).
- **FR-PR-66** — The payment card shows: **Amount Paid · each deduction · Refund Amount.** The label *"(Eligible)"* is for the pre-confirmation view only; after cancellation it reads **Refund Amount.**
- **FR-PR-67** — Shown: **Cancellation ref**, **Refund ID**, destination, and **expected-by** (from configured per-method text — never a hard-coded SLA). Gateway reference / bank reference appears under *More details* when issued.
- **FR-PR-68** — **Timeline:** Payment Successful → Booking Confirmed → Booking Cancelled → Refund Initiated → Refund Credited. **A step carries a timestamp only once it has happened.** Upcoming steps show **no date** (the current screen stamps pending steps with the cancellation time). A held / failed / declined refund replaces the last two steps with the matching outcome step.
- **FR-PR-69** — The customer sees **nothing to act on** — no approve/reject, no appeal, no retry (**O3**). Failed and Declined show a **support reference** (Refund ID) and contact route.

### 8.3 Status mapping

| Internal (admin) | Customer label | Timeline step state |
|---|---|---|
| Queued | Refund initiated | Refund Initiated ● in progress |
| Pending Review | Refund under review | Refund Initiated ● in progress, note *under review* |
| Processing | Refund initiated — processing | Refund Initiated ● in progress |
| Completed | Refund credited | Refund Credited ✓ with date |
| Failed | Refund delayed — we are on it | Refund Initiated ⚠ + support reference |
| Declined | Refund declined — \<reason category\> | Refund Declined ✕ |
| Not Eligible | No refund under your booking's policy | Refund step omitted; policy link |
| Reversed | Refund reversed — contact support | Refund Credited → Reversed |

### 8.4 Notifications

- **FR-PR-70** — **Customer:** cancellation confirmed with amount (immediate) · refund under review · refund declined + reason · **refund credited — only after Completed**, never off the gateway's synchronous response · refund delayed. **Admin:** refund needs review · refund failed (actionable).
- **FR-PR-71** — No notification is emitted to an admin about an out-of-scope refund (FR-RB-71).

---

## 9. Permissions

> Amends [[module-bms-rbac-prd-section]] to **V1.1.** The grid changes below are applied there; this section states the rules.

### 9.1 Resources

| # | Resource | Operations | Definition |
|---|---|---|---|
| 5 | **Policy Management** | **C R U D** | Authoring and maintaining cancellation/refund policies. **Create** = new policy. **Update** = edit (creates a new version) and activate/deactivate toggle. **Delete** = **deactivates** (C4/PC4). |
| 6 | **Refund Management** | **R U** + Export | **Read** = list and detail. **Update** = Approve / Reject (held refunds only) / Retry / Mark settled (PC3). Exercised on **exceptions**, not on every refund (PR5). **Create and Delete do not exist** (PC1, PC2). |

### 9.2 Grid additions

| Resource | Create | Read | Update | Delete\* |
|---|:--:|:--:|:--:|:--:|
| Policy Management | ☐ | ☐ | ☐ | ☐ |
| Refund Management | — | ☐ | ☐ | — |

**More Permission:** **Refund Management → Export Refunds** — downloads the refund ledger. Requires Refund Read; never implied by it (same principle as Export Audit Logs, FR-RB-11).

### 9.3 Rules

- **FR-PR-72** — Policy Create / Update / Delete each **require Policy Read** (FR-RB-09 applies).
- **FR-PR-73** — Refund Update and Export Refunds each **require Refund Read.**
- **FR-PR-74** — **Scope on Policy Management:** a principal sees and acts only on policies whose **Cluster/Venue is within their effective scope**; a Cluster-wide policy requires a whole-cluster grant (FR-PR-03). Enforced server-side.
- **FR-PR-75** — **Scope on Refund Management:** a refund is in scope iff **its booking's venue** is. Out-of-scope refunds do not render anywhere — list, search, counts, export, notifications — and a direct-URL request returns exactly what a non-existent ID returns (FR-RB-72).
- **FR-PR-76** — **Policy permissions do not confer refund authority, and vice versa.** An author can reshape future refunds; only a Refund-Update holder can release or decline a held one. Separate, because the first is configuration and the second is a money decision.
- **FR-PR-77** — **Admin default role** holds every permission in this section automatically (FR-RB-27). **Booking Manager is unchanged** (no Policy, no Refund — **O4**).
- **FR-PR-78** — Em-dashes, not unchecked boxes, for Refund Create / Delete in the editor; **omitted** from the view-only matrix (FR-RB-06, FR-RB-62).

---

## 10. Audit Events

Appended to the RBAC event catalogue (FR-RB-80). Same record shape (FR-RB-77); same scope filtering (FR-RB-79).

| Group | # | Event | Detail captured |
|---|---|---|---|
| **Policy** | P1 | Policy created | Scope, booking type, full rule set, status |
| | P2 | Policy updated (new version) | Version, fields changed, before/after, bookings keeping prior version (count) |
| | P3 | Policy activated / deactivated | Policy, version, fallback scope that applies |
| | P4 | Policy activation blocked — conflict | Conflicting policy ID |
| **Refund** | R1 | Refund created | Source, booking, policy version applied, B/F/T/P/E/Q/G/Final |
| | R2 | Refund held for review | Reason (abuse cap · exceeds remaining) |
| | R3 | Refund approved | Actor, amount, destination |
| | R4 | Refund rejected | Actor, reason category, note |
| | R5 | Refund submitted to gateway | Attempt #, gateway IDs |
| | R6 | Refund completed | Gateway confirmation, source (webhook / reconciliation) |
| | R7 | Refund failed | Gateway error, retry count |
| | R8 | Refund retried | Actor, attempt # |
| | R9 | Refund marked settled offline | Actor, external reference, note |
| | R10 | Refund reversed | Gateway reference |
| **Data export** | D2 | Refund ledger exported | Filters, row count, format, actor |
| **Denied** | X1–X3 | As RBAC | Permission / scope / constraint (PC1–PC5 report as X3) |

- **FR-PR-79** — Refund audit events (R1–R10) include **system-originated** transitions. Attribution renders **System · Refund Engine** / **System · Gateway**, never a person's email (FR-RB-65).

---

## 11. Edge Cases

| # | Edge case | Required behaviour |
|---|---|---|
| **EC-PR-01** | Policy edited after a booking is confirmed | Booking keeps its snapshot; cancellation uses the old rules (PR1). The editor states the count of bookings that keep the previous version (FR-PR-34). |
| **EC-PR-02** | No active policy matches at booking time | **O1.** Recommended: booking confirms as **Non-cancellable / Non-refundable**, and Slot Management's setup-status matrix flags the venue *"No cancellation policy."* |
| **EC-PR-03** | Venue-specific and Cluster-wide policies both exist | Venue-specific wins entirely; no merging (FR-PR-02). |
| **EC-PR-04** | Author holds 3 of a cluster's 8 venues and tries a Cluster-wide policy | Not offered; Venue blank is unavailable (FR-PR-03). |
| **EC-PR-05** | Venue moves to a different cluster in VMS | **New** bookings resolve against the new cluster's policy. Venue-specific policies follow the venue. Existing snapshots untouched. Logged with RBAC S1. |
| **EC-PR-06** | Customer cancels exactly at a threshold (e.g. exactly 48:00:00 before) | **≥ matches** (FR-PR-07) — the customer gets the higher tier. |
| **EC-PR-07** | Customer opens the confirm screen, waits, and crosses a boundary | Recompute at commit; lower figure requires re-confirm (FR-PR-62). |
| **EC-PR-08** | Double-click / two tabs / two devices | One request; second returns the existing status (FR-PR-63). |
| **EC-PR-09** | Customer cancels while an admin cancels the same booking | First committed cancellation wins; the second returns *already cancelled*; **one refund** under the winning source. |
| **EC-PR-10** | Two admins act on the same Pending Review refund | First wins; second sees current state and actor (FR-PR-47). |
| **EC-PR-11** | Cancel-then-rebook abuse pattern | Cap trips → Pending Review, booking still cancelled (FR-PR-23, PR4). |
| **EC-PR-12** | Shared payment would be over-refunded | Held for review with the flag; never sent (FR-PR-40). |
| **EC-PR-13** | Webhook never arrives | Reconciliation job resolves; a refund stays visible under *Processing > 48h* until it does (FR-PR-53). |
| **EC-PR-14** | Gateway fails permanently (instrument closed, refund window lapsed) | Failed → Needs Action → Retry or **Mark settled** with external reference (FR-PR-48). Never a dead end. |
| **EC-PR-15** | Admin cancels with *Partial* and the policy has no % | Cannot be saved — % is required (FR-PR-18). |
| **EC-PR-16** | Cancellation toggle OFF but slot disabled by an admin | The **Slot change** path is independent of the customer-cancellation toggle and refunds in full per the Impact model. |
| **EC-PR-17** | Booking created by an upstream module (TMS/GMS) is cancelled | Not a customer cancellation; no policy snapshot applies. Handled by the originating module (RBAC **O4**). No refund request is created by this section. |
| **EC-PR-18** | Zero-value booking cancelled | A **Not Eligible** record is created (FR-PR-41). |
| **EC-PR-19** | Refund Read holder loses venue scope while viewing a refund | Next request re-resolves; the record disappears (FR-RB-76). A pending Approve is rejected server-side. |
| **EC-PR-20** | Policy deactivated with live bookings against it | Allowed. Snapshots keep working; new bookings fall back (FR-PR-02) or hit EC-PR-02. |
| **EC-PR-21** | Subscription cancelled mid-cycle | §5 with unused value (FR-PR-43). |
| **EC-PR-22** | Reschedule to a cheaper slot, policy "Customer pays the difference" | A **Reschedule difference** refund is created and flows through the same ledger. |
| **EC-PR-23** | Customer's payment instrument is a method with delayed refunds | Status stays Processing; expected-by text reflects the method (FR-PR-67). |
| **EC-PR-24** | User holds Refund Update but not Read | Not a valid set — Update requires Read (FR-PR-73), enforced in editor and server-side. |

---

## 12. Acceptance Criteria

### 12.1 Policy

| # | Given | When | Then |
|---|---|---|---|
| **AC-PR-01** | An Active policy exists for (Daily Booking, Cluster C, no venue) | A second Active policy for the same key is activated | Blocked; the conflicting policy is named and linked |
| **AC-PR-02** | Rules 48h→50% and 24h→80% | Saved | Rejected: refund must not decrease as notice increases; **all** violations appear together |
| **AC-PR-03** | Rules 48h→100%, 24h→50% | A customer cancels at 30h | 50% applies (greatest threshold met is 24h) |
| **AC-PR-04** | Same rules | A customer cancels at 10h | 0%; preview shows the fixed *Otherwise → 0%* row |
| **AC-PR-05** | A booking confirmed under version 1 | The policy is edited to version 2 and the customer cancels | Version 1's rules apply; version 2 applies to bookings confirmed after the edit |
| **AC-PR-06** | A principal holding 3 of 8 venues in Cluster C | Create Policy is opened | Venue is selectable; blank-Venue (cluster-wide) is not |
| **AC-PR-07** | The policy form | Rendered | No fee-amount or GST-rate input exists; only refundability toggles |
| **AC-PR-08** | Admin cancellation = Partial | Saved with no % | Blocked |
| **AC-PR-09** | The scenario tester with 30h, ₹1,000 | Run | Result equals what the engine returns for a real cancellation at 30h |

### 12.2 Refund calculation & lifecycle

| # | Given | When | Then |
|---|---|---|---|
| **AC-PR-10** | The §5.3 booking, `fee ✅ gst ❌` | Cancelled at a 75% tier | Final = ₹753.75; non-refundable = ₹431.25 |
| **AC-PR-11** | Refund request being computed | Q is evaluated | The request's own amount is excluded from Q |
| **AC-PR-12** | A refund that would exceed G | Computed | Pending Review with *Exceeds remaining refundable*; nothing sent to the gateway |
| **AC-PR-13** | Final = ₹0 | Cancellation commits | A Not Eligible record exists |
| **AC-PR-14a** | A customer-cancellation refund with no hold reason | The booking is cancelled | The refund reaches Processing with **no admin action**, and no Approve/Reject ever renders for it |
| **AC-PR-14b** | A refund held under the abuse cap | An admin Rejects it | No gateway call is made; status Declined |
| **AC-PR-14** | A refund in Processing | Approve is submitted directly to the API | Rejected as a state rule, not a permission error |
| **AC-PR-15** | A refund in Pending Review | An admin rejects without a reason | Blocked |
| **AC-PR-16** | The gateway's synchronous response | Received | Status is Processing, never Completed; customer is not notified of credit |
| **AC-PR-17** | Two admins | Both Approve the same refund | One transition; the second sees who acted |
| **AC-PR-18** | A Failed refund | Viewed in Needs Action | Retry and Mark settled are offered; Mark settled requires an external reference |

### 12.3 Admin and customer surfaces

| # | Given | When | Then |
|---|---|---|---|
| **AC-PR-19** | Any refund | Viewed by admin and its customer | The same amount and a mappable status (§8.3) appear on both |
| **AC-PR-20** | A refund in Processing | The admin detail is opened | No Approve/Reject renders; Reconciliation Difference reads **—** |
| **AC-PR-21** | A cancelled booking with refund not yet credited | The customer opens it | Timeline steps not yet reached show **no timestamp** |
| **AC-PR-22** | The cancel confirm screen | Opened | Paid, deductions, policy %, refund amount, destination and timeline are shown before the confirm control |
| **AC-PR-23** | The customer crosses a tier boundary before confirming | Confirm is pressed | The lower figure is shown and re-confirmation is required |
| **AC-PR-24** | A customer | Opens the booking's Cancellation Policy | The snapshot version is shown |

### 12.4 Permissions

| # | Given | When | Then |
|---|---|---|---|
| **AC-PR-25** | The permission editor | Opened | Six resources on one screen; Refund Create/Delete render as em-dashes; Export Refunds sits under More Permissions |
| **AC-PR-26** | A payload granting Export Refunds without Refund Read | Submitted to the API | Rejected with a dependency error |
| **AC-PR-27** | A principal with Refund Read only | The detail is opened | Approve/Reject are disabled with *"You do not have permission to update refunds"* |
| **AC-PR-28** | A principal with no Refund Read | BMS is opened | Refund Management does not appear in navigation |
| **AC-PR-29** | A refund at an out-of-scope venue | Requested by ID, search and export | Absent from all three; the direct request matches a non-existent ID |
| **AC-PR-30** | The Admin and Booking Manager roles | Inspected | Admin holds all new permissions; Booking Manager holds none |

---

## 13. Open Points

| # | Item | Position taken |
|---|---|---|
| **O1** | **No matching policy; and what "Cancellation OFF" means.** The UI has no platform-default policy (the earlier spec required one), and Cluster is mandatory, so a venue whose cluster has no policy has undefined behaviour. | **Recommend:** no policy ⇒ **Non-cancellable / Non-refundable**, flagged on the setup-status matrix. Cancellation toggle OFF likewise means non-cancellable, not 0%. The alternative — a Master Admin platform default — is safer for customers but needs a new surface. **Confirm.** |
| **O2** | **Admin Cancellation vs RBAC C5.** C5 says Customer Booking → Update means *approve/reject only*, yet the policy now lets an admin cancel a confirmed booking. Either C5 is wrong or the capability is unauthorised. | **Recommend a new More Permission — *Cancel Booking* — under Customer Booking** (requires Read), amending C5 to "no operator creates, prices, re-dates or deletes a booking; cancellation is a separate, refund-bearing act." The alternative — folding it into Update — gives approve-queue staff the power to cancel paid bookings. **Confirm; not added to the grid until you do.** |
| **O3** | **Goodwill refunds and customer disputes** are not built. Reject is final; the customer cannot appeal. | **Confirm acceptable for v1.** The risk: a legitimate refund held by the abuse cap and rejected has no recourse except support. |
| **O4** | **Booking Manager has no refund visibility.** They handle the customer's booking but cannot answer "where is my refund." | **Recommend adding Refund Read** — but the default roles are locked (FR-RB-35), so this is a change to the role definition. Otherwise handled via a custom role. **Confirm.** |
| **O5** | **Convenience-fee proportionality, and amount/rate inputs.** "Refunded with base amount" is read as *at the same %*, not always in full. The ₹ and GST % inputs are removed (FR-PR-22). | **Confirm both.** If the fee should always refund in full when refundable, FR-PR-20 changes. |
| **O6** | **Abuse cap needs a period.** "Max cancellations per user (per booking)" is undefined; 100 default is inert. | Proposed **count per rolling N days, customer-cancellation only.** **Confirm count, period and whether it is wanted in v1** (no abuse pattern observed yet). |
| **O7** | **Policy scope: Cluster/Venue replaces Facility.** The earlier spec resolved Facility (O-2). The shipped UI scopes by Cluster/Venue — which matches RBAC scope (C9) and removes a second scope layer, but loses per-facility variation (pool vs. court). | **Recommend accepting Cluster/Venue.** Per-facility variation can be a Venue-specific policy per booking type only if the venue is split. **Confirm.** |
| **O8** | **Reschedule semantics** — whether reschedule count is capped, whether cross-venue reschedule is permitted, and whether a downgrade refund should ever exceed the original fee-free base. | Not specified in the UI. v1 assumes same venue, uncapped, difference only. **Confirm.** |
| **O9** | **GST on partial refunds.** Credit-note numbering and tax-on-fee treatment when fee is non-refundable but GST is. | Carried from [[module-bms-id-formats]]. Needs Finance/CA input before launch. |
| **O10** | **ID formats.** The screens show `BKG-571293`, `RFD-700974` and `CXL-2025-001204` — none match the specified `BK-{Venue}-{YYMMDD}-{Seq}`. | **Recommend one customer-facing reference per cancellation (the Refund ID)** and aligning Booking ID to the specified format. Define Refund ID format. **Confirm.** |
| **O11** | **Finance ownership** of money movement remains interim. | Unchanged; BMS calls the gateway. When Finance is scoped only the execution layer moves. |

---

## Appendix A — Defects in the current screens

Found while reading the screenshots against this section. Several are likely test-data artefacts; **each must still be resolved**, because the same data would produce the same confusion in production.

| # | Screen | Observed | Required |
|---|---|---|---|
| **A-1** | Admin · Refund Calculation | Eligible ₹1,350 · Previously refunded ₹1,350 · Remaining ₹0 · **Final ₹450** — arithmetic that cannot hold. | Final = max(0, min(E − Q, G)). If ₹1,350 were genuinely refunded, Final = ₹0 and no request should exist; otherwise Q reads ₹0 and Final ₹1,350 (FR-PR-39). |
| **A-2** | Admin · Payment Details | *Already refunded ₹1,350 · Fully refunded* on a refund still Pending. | Q excludes the request itself; remaining reflects only issued/in-flight others. |
| **A-3** | Admin · header | **Approve / Reject** shown while the timeline reads *"Gateway Processing — submitted to payment gateway."* The refund is an automatic, policy-eligible one that has already gone to Razorpay, where Reject can have no effect. | Approve/Reject only in Pending Review (PC5, FR-PR-45, PR5). Auto refunds show no decision buttons at all (FR-PR-80, FR-PR-81). |
| **A-4** | Admin · Refund Attempts | Attempt #1 status **Cancelled** while the refund is Pending. | Attempt statuses Submitted / Processed / Failed; zero attempts before submission (FR-PR-52). |
| **A-5** | Admin · Reconciliation | **Difference ₹450** on an in-flight refund. | Show **—** until the gateway resolves (§7.2). |
| **A-6** | User · banner vs card | Banner **₹850**, card **Eligible ₹900** — unexplained ₹50. | One amount from one field; deductions itemised (FR-PR-65, 66). |
| **A-7** | User · timeline | *Refund Initiated* and *Refund Credited* show a date/time while still Pending, identical to the cancellation time. | No timestamp until a step has happened (FR-PR-68). |
| **A-8** | User · cancellation ref | `CXL-2025-001204` on a **2026** booking. | Format and year source to be defined (O10). |
| **A-9** | Policy · Rescheduling | Second heading again reads **"Rescheduling deadline"**; it is the price-difference choice. | Relabel *Price difference handling* (FR-PR-13). |
| **A-10** | Policy · Admin Cancellation | **Partial Refund** has no % input. | Required % (FR-PR-18). |
| **A-11** | Policy · Ancillary | **₹ amount** and **GST %** inputs duplicate booking data. | Toggle only (FR-PR-22). |
| **A-12** | Policy · Abuse cap | "per user (per booking)", default 100, no period. | Count + period (FR-PR-24). |
| **A-13** | Policy · Preview | *"Before 0 hours → 100% refund."* | Range-based text from the same engine (FR-PR-28). |
| **A-14** | Policy · History | Create view shows *Version* in one render and *Created By* in the other. | Both columns (FR-PR-33). |
| **A-15** | Admin · Refund Summary | **Initiated By: System (Automatic)** for a customer cancellation. | **Source** and **Initiated By** are separate fields (§2.1). |
| **A-16** | Admin · detail | No customer identity, no cancellation reason, no policy version. | FR-PR-59, §7.2. |

---

**Related:** [[module-bms-rbac-prd-section]] (V1.1 — grid, scope, Created By, audit) · [[module-bms-cancellation-refund-flow]] (earlier spec; policy-scope decision superseded by O7) · [[prompt-bms-cancellation-refund-flow]] (gateway pipeline) · [[bms-slot-edit-delete-impact-model]] (Slot-change refunds, Resolve Booking Impact) · [[bms-subscription-flow-design]] · [[module-bms-id-formats]] · [[module-bms]]
