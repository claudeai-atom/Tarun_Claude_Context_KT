# Slot Creation Flow — Edge Case Catalog

Working draft feeding **§2.1.1–2.1.4** of `Book&Play V3 — Requirements.md`.
Scope: everything reachable from *Create Slot* — venue entry and the Facility × Zone
setup-status matrix, Step 1 entity selection, the date/day/time/interval/buffer pattern,
capacity/price/Booking Mode, template defaulting, Preview, conflict resolution, Save,
and bulk creation across zones. Edit-flow cases live in `Slot Edit Flow - Edge Cases.md`
and are not repeated here; where a creation rule has an edit-side twin it is cited.

Scored on the **same model** as the Edit catalog — see §14.

Each case carries a **proposed ruling**. Cases marked **OPEN** need a decision before
they can become PRD rules.

---

## 0. Vocabulary

Same three terms as the Edit catalog. Restated because Creation is where they are minted:

| Term | Means | Data model |
|---|---|---|
| **Slot Group** | The saved configuration row: one Cluster→Venue→Facility→Zone + date range + day pattern + time blocks + interval/buffer + capacity/price/mode. | `slot_group` |
| **Occurrence** | One bookable slot, on one date, at one time. What Preview lists and Save writes. | `slot` |
| **Override** | An occurrence whose values diverge from its parent Slot Group. Creation never produces one. | `slot.overrides = true` |
| **Target** | A Facility × Zone cell selected in the setup-status matrix for this creation pass. A bulk pass has many targets; each target yields at most one Slot Group. | — |

---

## 1. Contradictions with the current PRD (resolve before writing rules)

### CX-1 — The PRD promises per-day / per-block variation the data model cannot hold

**PRD §2.1.1 says:** price per day "can vary by day, e.g. weekday vs weekend, **per time
block if desired**"; interval & buffer are "applied **per time block**"; the §2.1.3 Gherkin
already assumes Mon ₹500 / Fri ₹700 on one group.
**The data model says:** `slot_group` holds a single scalar for each of `interval`,
`buffer`, `price_per_day`, `capacity`.

These cannot both be true. Every varying-price acceptance criterion in the doc is currently
unimplementable, and the Edit-side E4.9 arbitrage rule assumes the varying prices exist.

Recommendation — add one override collection to `slot_group`:

```
slot_group.rate_rules[] = { day (Mon..Sun | null), time_block_id (| null),
                            price_per_day, capacity, interval, buffer }
```

Most specific match wins; the scalars on `slot_group` remain the fallback. If that is too
much for V3, **delete the per-day/per-block claims from §2.1.1 and the Gherkin** and state
that varying hours or prices require a second Slot Group (see C4.10). Do not ship the
ambiguity — it decides the shape of `slot`, Preview, and the Edit-side propagation rules.

### CX-2 — Setup-status matrix hard-block vs. sibling Slot Groups being legal

**PRD §2.1.2 Setup-status rule:** creation targeting an already-Configured Facility/Zone
combo is *blocked* and routed to Edit.
**Edit catalog C-1 (and the stated intent):** a second Slot Group on the same zone is legal
when it is distinguishable by non-overlapping date range **or** non-overlapping time blocks.

Creation is where this rule is enforced, so the creation side must change first: the matrix
stops being a hard block and becomes a **disambiguation prompt** naming the existing group's
range, blocks and mode — "Add another group" vs "Edit the existing one." Until C-1 is
decided, every rule in **C2** below is provisional.

### CX-3 — "Partially configured" has no definition

The matrix has three states and only two of them are defined. Nothing in the PRD says what
makes a Facility × Zone cell *partially* configured. Several readings are all defensible and
they produce different matrices.

Recommendation, evaluated per Zone cell:

| State | Definition |
|---|---|
| **Not configured** | No non-archived Slot Group on the zone. |
| **Configured** | At least one non-archived group whose date range covers today or the future, with no weekday gap in the next 30 days. |
| **Partially configured** | Groups exist and are current, but leave uncovered weekdays inside the next 30 days. |
| **Expired** *(new, 4th state)* | Groups exist but all ranges have elapsed. See C2.1. |

Hour-level partiality is deliberately excluded — BMS has no `zone_operating_hours` to
measure "fully covered hours" against (Edit C-4). **OPEN** — confirm the 30-day window and
whether the 4th state is accepted.

### CX-4 — Subscription has no duration, billing cycle, or purchase window

`booking_mode = subscription | both` and one flat `price_subscription`, and **nothing in the
model says what period that price buys.** The whole date range? A month? Never-End groups
make the question unanswerable, and it propagates: mid-range joiners (C5.11), renewal,
proration, refund exposure in the Edit-side Impact Handling, and the
`subscription_snapshot` itself all depend on the answer.

**OPEN — highest-severity item in this document.** Recommend a `subscription_cycle`
(`whole_range` | `monthly` | `weekly`) on `slot_group`, with `whole_range` forbidden on
Never-End groups (C3.7).

### CX-5 — "Venue-local timezone, always" has no source

Edit E3.4 locks slot times to venue-local time. VMS owns geo-location — **not timezone** —
and BMS has no `venue.timezone`. Until one exists, "venue-local" is a rule nobody can
implement, and DST generation (C3.8) is undefined.

Recommendation: resolve an IANA zone from VMS lat/long when the venue is first linked into
BMS, store it as **BMS-native** `venue.timezone`, and refuse slot creation on a venue whose
timezone cannot be resolved. Never read the admin's browser timezone.

---

## 2. C1 — VMS entity dependency

BMS consumes the venue graph and owns nothing in it. Every case here is a failure mode of
that boundary. Reference: VMS/FMS owns **Cluster, Venue, Facility, Zone identity + geo +
sport/facility-type metadata, and nothing else** — never capacity, price, availability, or
operating hours.

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C1.1 | VMS is unavailable / times out when Create Slot opens. | Empty zone picker reads as "this venue has no zones"; admin either gives up or a stale cache is shown as truth. | Hard-fail into an explicit "Venue directory unavailable — try again" state. **Never** fall back to a cached entity list, and never render an empty picker as an empty venue. |
| C1.2 | Zone exists in VMS but is disabled/archived there. | Silently omitting it looks like the zone doesn't exist; including it lets the admin build inventory nobody can book. | Shown in the matrix as a greyed row labelled "Disabled in VMS", not omitted. Not selectable as a target. |
| C1.3 | A zone added in VMS moments ago is missing from the picker. | Admin believes VMS is broken and re-creates the zone. | Picker reads live VMS on open — never a BMS-side mirror table. If any cache exists it carries a ≤60s TTL plus a manual refresh control. |
| C1.4 | Zone is disabled or deleted in VMS **between** selection and Save. | Group commits against a dead entity: invisible in listings, unbookable, orphaned. | Re-validate every target's existence **and** status at commit. Reject with "Zone Z1 was disabled in VMS at 14:22." Mirrors Edit E8.2. |
| C1.5 | Zone is re-parented in VMS (F1 → F2) between selection and Save. | Group lands under a facility the admin never chose, and may collide with that facility's existing groups. | Commit-time parent check. If `facility_id` changed since form open, abort and re-render Step 1 from live VMS. Mirrors Edit E1.2. |
| C1.6 | Facility is disabled in VMS while its zones remain individually active. | Cascade semantics are undefined — is a live zone under a dead facility creatable? | **Disable cascades downward for booking purposes:** a zone whose facility, venue, or cluster is disabled is not a valid target regardless of its own status. **OPEN** — confirm VMS emits parent-level disable events, or BMS must resolve the whole chain on every read. |
| C1.7 | Venue or Cluster disabled/archived in VMS, possibly mid-session. | Venue vanishes from the picker between one action and the next with no explanation. | Same cascade as C1.6. Existing groups follow Edit E1.1 (read-only + banner). The picker states why a venue disappeared rather than silently dropping it. |
| C1.8 | VMS returns a Zone with null sport / facility-type metadata. | The read-only sport field renders blank; zones become indistinguishable. | Render "Not set in VMS", never an empty field. Never block creation on it — sport is display metadata only in BMS (consistent with Edit E1.3). |
| C1.9 | VMS's Zone payload carries a capacity-like or hours-like field. | A developer wires it into the capacity/interval default and silently re-introduces the V2 architecture error. Wrong capacity is invisible until it over- or under-sells. | **Explicit negative requirement.** BMS reads exactly `{cluster_id, venue_id, facility_id, zone_id, names, geo, sport/facility_type, status}`. Everything else is dropped at the integration DTO — enforced in code, not by convention. |
| C1.10 | Two zones under one facility share a display name. | Picker and matrix are ambiguous; admin configures the wrong one. | Identity is `zone_id`, always. Picker and matrix render a disambiguating secondary line (zone code / id). No blocking. |
| C1.11 | A VMS entity is soft-deleted and recreated with a new id. | Existing `slot_group.zone_id` dangles while the matrix shows the "new" zone as Not configured. Two realities. | A missing `zone_id` is a dead reference: the group goes read-only (Edit E1.1) and surfaces in an "orphaned groups" admin view. **Never auto-remap by name.** |
| C1.12 | Venue has 300+ zones (large complex / stadium). | Matrix is unrenderable; a bulk select of 300 targets generates six figures of occurrences. | Matrix virtualises per facility. Bulk create carries a hard cap on target count and on generated occurrence count, both surfaced before Preview. **OPEN** — recommend 50 targets / 10,000 occurrences. |
| C1.13 | Facility has zero zones, or venue has zero facilities. | Blank grid with no explanation. | Empty-state cell: "No zones in VMS — add them in VMS first", with a deep link. Never a blank matrix. |
| C1.14 | Zone is visible in VMS but outside the admin's BMS RBAC scope. | Admin sees a target they cannot create on — or creates and then cannot see the result. BMS scope is Cluster/Venue-level only. | Filter the picker by BMS scope **before** rendering. Out-of-scope venues are not listed. A venue added to VMS after the scope grant is **not** auto-included (scope is granted, never earned). Surface "Some venues are hidden by your access scope" so the absence is legible. |
| C1.15 | VMS supplies geo-location but no timezone. | "Venue-local time, always" (Edit E3.4) has no source; every generated occurrence time is a guess. | See **CX-5**. Resolve IANA zone from lat/long at venue-link time, store BMS-side, and refuse creation on a venue with no resolvable timezone. |
| C1.16 | VMS emits `zone_disabled` while a background bulk create is running. | Half the bulk writes inventory to a dead zone. | Background bulk re-checks entity status per zone **at write time**, skips that zone, and reports it in the partial-success summary (C8.2). |

---

## 3. C2 — Setup-status matrix, duplicates & stacking

Provisional on **CX-2 / Edit C-1**.

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C2.1 | Zone's only Slot Group is fully elapsed (ended last month). | Cell reads "Configured", admin skips it, and the zone silently has **no future inventory**. This is the matrix's worst failure: it is wrong in the direction of inaction. | Configured requires a group covering today or the future. Elapsed-only becomes a distinct **Expired** state, pre-selected as a creation target. See CX-3. |
| C2.2 | Zone's groups all exist but are Disabled. | Same false-confidence as C2.1. | Distinct **Disabled** rendering; not a default target; the prompt routes to re-enable rather than to create. |
| C2.3 | Groups cover Mon/Wed/Fri only. | This is the actual meaning of "Partially configured" and it is undefined. | Per CX-3: uncovered weekdays inside the next 30 days ⇒ Partially configured, with the missing days named in the cell tooltip. |
| C2.4 | Groups cover all weekdays but only 09:00–14:00. | Hour-level gaps look identical to full coverage. | Do **not** claim hour-level partiality in V3 — there is no `zone_operating_hours` to measure against (Edit C-4). If a venue default template exists, show its block as a reference line only, never as a status. |
| C2.5 | Admin explicitly opts into an already-Configured combo. | The single most contested rule in the flow (CX-2). Getting it wrong either blocks a legitimate second group or fills the list with indistinguishable rows. | Disambiguation prompt showing the existing group's date range, time blocks and Booking Mode, with two actions: "Add another group" (proceeds, subject to the No-Overlap Rule) or "Edit the existing group". |
| C2.6 | Admin saves, backs out, and re-enters Create Slot in the same session. | Stale matrix re-offers the combo just configured as an unconfigured target; admin creates a duplicate. | Matrix state re-reads after every successful save. Never cached across a save boundary. |
| C2.7 | A zone has two sibling groups; one is archived. | Per-group status computation makes the zone look unconfigured. | Status is the **union of all non-archived groups** on the zone, never per-group. Mirrors Edit E2.6. |
| C2.8 | Stacked group starts the day the prior one ends, with a buffer configured. | Buffer bleeding across the date boundary would create a phantom conflict. | Buffer never crosses a date boundary unless a time block itself does (C4.1). State it, or legitimate back-to-back stacking gets rejected. |
| C2.9 | Stacked group has a different Booking Mode from its predecessor (A = Per-Day, B = Both). | Legal in time, but subscription coverage silently stops at B's boundaries — a subscriber sees a gap they were never told about. | Allowed. If the new group is Subscription/Both, warn that subscription coverage does not inherit from or extend into the neighbouring group. Depends on CX-4. |
| C2.10 | Two groups overlap in **date** but not in **time** — the legal sibling case. | The Edit-side capacity question (E2.5) gets re-opened unnecessarily. | Legal per C-1. Because times do not overlap, the shared-physical-capacity problem does not arise. Record this explicitly so E2.5 stays closed. |
| C2.11 | New group falls entirely inside an existing group's date **and** time footprint. | Caught by No-Overlap, but a bare "conflict" error leaves the admin hunting. | Blocked, with the error naming the **containing group** (name, range, blocks), not just a slot id. See C7.10. |

---

## 4. C3 — Date range, day pattern, Never-End

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C3.1 | `start_date` is in the past. | Back-dated occurrences enter reporting; some are already elapsed and immutable on arrival. | Blocked: `start_date >= today`. Historical backfill, if ever needed, is a separate permissioned import — not creation. |
| C3.2 | `start_date` is today and some of today's time blocks have already elapsed. | Either past slots are created, or they are silently dropped and the Preview count doesn't match the admin's mental model. | Generate only occurrences starting in the future (plus the Edit E3.3 freeze window once its length is picked). Preview states it: "3 of 8 slots for today are in the past and will not be created." |
| C3.3 | `day_set` days never occur inside the date range (Mon+Wed selected, range is Fri–Sat). | Group saves with **zero occurrences**. The admin reads the success toast as inventory created. | Preview shows count 0 and **Save is blocked**: "This pattern generates no slots in the selected range." |
| C3.4 | Date range shorter than a week with a 7-day `day_set`. | None — but the count surprises. | Allowed. C3.3's Preview count makes it self-evident. No rule needed. |
| C3.5 | Very long explicit range (5 years × all days × 8 slots ≈ 14,600 occurrences). | Generation blows the occurrence cap; Preview is unusable. | Same occurrence cap as C1.12. Above it, prompt the admin toward Never-End + horizon rather than a long explicit range. |
| C3.6 | Never-End group — how many occurrences actually materialise? | **The horizon is undefined anywhere in the PRD** (Edit E1.8 is OPEN), and Preview cannot render without it. This is a creation-time decision, not just an edit concern. | Adopt a rolling materialisation horizon (recommend 90 days). Preview says "showing the first 90 days — this group has no end date." |
| C3.7 | Never-End **plus** Subscription/Both mode. | An open-ended subscription with one flat price and no billing cycle is unpriceable, unrefundable, and unsnapshot-able. | **Block Never-End + Subscription/Both until CX-4 is decided.** With a `subscription_cycle` of monthly/weekly the combination becomes legal; `whole_range` never does. |
| C3.8 | Date range crosses a DST transition. | A day gains or loses an hour; an 02:30 slot may not exist, or may exist twice. | Mirror Edit E3.5 — generate in venue-local wall-clock time; drop occurrences in a skipped hour and flag them in Preview; generate a repeated hour once. Requires CX-5 first. |
| C3.9 | Range includes 29 Feb, or crosses a year boundary. | None if generation is calendar-driven; silent off-by-one if it is arithmetic. | No special rule. Named here so it lands in the test matrix. |
| C3.10 | `end_date` populated and Never-End also toggled. | Ambiguous which wins; validation-on-save is a poor place to find out. | Never-End clears and **disables** the `end_date` control in the UI. Mutually exclusive at the input, not merely at validation. |
| C3.11 | Blackout / maintenance dates already exist on the zone inside the new range. | Creation generates bookable occurrences on dates the venue has already declared closed. Blackouts are currently only handled on the Edit side — creation ignores them entirely. | Creation consults existing blackouts for the zone, **skips** those dates, and reports them in Preview: "4 dates skipped — maintenance." Re-checked at commit (C9.5). |
| C3.12 | `day_set` has gaps under Subscription/Both (Mon/Wed/Fri). | Legal by the day-pattern rule, but subscriber-facing copy may describe it as "daily". | No gap validation fires (PRD rule stands). The subscriber-facing description must render the **actual** pattern, never a generic label. |

---

## 5. C4 — Time blocks, interval & buffer

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C4.1 | Time block crosses midnight (22:00–02:00). | Which date does the 00:30 occurrence belong to? Generation, `day_set` matching, blackout matching and reporting all diverge. | **OPEN.** Recommend forbidding midnight-crossing blocks in V3. If allowed, the occurrence's date is its **start** date, and a Monday `day_set` explicitly produces slots into Tuesday morning — stated in the UI, not implied. |
| C4.2 | Block `end == start`, or `end < start`. | Zero or negative-length generation. | Blocked inline before Preview: `end > start` required. Subsumed by C4.1 if midnight-crossing is forbidden. |
| C4.3 | `interval` doesn't divide the block evenly (09:00–14:00 with 90m ⇒ 3 × 90m + 30m remainder). | Undefined today. Silently creating a 30m slot at full price is a pricing bug the admin never sees. | **Drop the remainder.** Preview states the trailing gap: "09:00–13:30 generated; 13:30–14:00 unused." Never auto-create a short slot at full price. |
| C4.4 | `interval` longer than the block. | Zero slots for that block, inside an otherwise-successful save. | Blocked with an inline error — never a silently empty section of Preview. |
| C4.5 | `buffer >= interval`. | Every slot is consumed by its own buffer; generation yields nothing or loops. | Blocked when `interval - buffer <= 0`. Warn when buffer exceeds 50% of interval. |
| C4.6 | Is buffer applied at block **edges**, or only between slots? | Undefined. If buffer applies at edges, two perfectly normal adjacent blocks (09:00–14:00 and 14:00–19:00) self-conflict and get rejected. | Buffer applies **between slots only**, never at a block boundary. Adjacent blocks are legal. State it explicitly. |
| C4.7 | Two blocks separated by less than the buffer (A ends 14:00, B starts 14:10, buffer 15m). | Depends entirely on C4.6. | Legal under the C4.6 ruling. Flagged as dependent — if C4.6 is decided the other way, this must be blocked. |
| C4.8 | Three blocks where A–B and B–C are fine but A–C overlap. | A sequential neighbour-only check passes an actual overlap. | Same-action overlap validation is **pairwise across all blocks**, not sequential. |
| C4.9 | Times entered with seconds, or at odd minutes (09:07). | Interval arithmetic drifts; slot boundaries stop aligning. | Slot times are minute-granular; interval and buffer are whole minutes. Seconds rejected at the API boundary. |
| C4.10 | Different hours on different weekdays (Mon 09:00–14:00, Sat 07:00–20:00). | **Impossible in one group** — `time_blocks[]` applies to the whole `day_set`. This is a very common real venue pattern and the flow gives no signal that it can't be expressed. | State it: differing weekday hours require **separate sibling groups** — which is precisely why CX-2 must legalise siblings. Surface it in the UI at the point of failure: "Different hours on some days? Create a second group." |
| C4.11 | Per-block `interval` / `buffer`, as §2.1.1 promises. | Model holds one scalar each on `slot_group`. | → **CX-1.** Either add the `rate_rules[]` override collection or delete the per-block claim. |

---

## 6. C5 — Capacity, price & Booking Mode

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C5.1 | Capacity 0 or negative. | Unbookable inventory that looks configured. | Blocked inline: capacity ≥ 1. |
| C5.2 | Capacity far above physical reality (99999). | Overbooking a physical zone. | Warn when above the zone/venue `bms_default_template` capacity; **never block** — a template is a default, not a constraint (mirrors Edit E4.6). |
| C5.3 | Price 0 entered without the explicit "free" toggle. | A typo silently publishes free inventory. | Blocked; the free toggle is required. Restated here for parity with Edit E4.7. |
| C5.4 | Negative price, non-numeric input, or a pasted currency symbol / thousands separator. | Parse failure or a wrong stored value. | Numeric ≥ 0, stored as a minor-unit integer. Formatting stripped at input. |
| C5.5 | No currency and no tax treatment anywhere in the model. | Multi-cluster / multi-state deployments are undefined, and GST-inclusive vs exclusive changes every refund computed in the Edit-side Impact Handling. | **OPEN.** At minimum: `currency` on the Venue and a `price_is_tax_inclusive` flag on the group. Cheap now; a data migration across live bookings later. |
| C5.6 | Booking Mode = Subscription only — what happens to `price_per_day`? | If it is retained-but-ignored, a later upgrade to Both surfaces a stale price nobody reviewed. | Field is hidden **and not stored**. A later upgrade to Both requires entering it fresh, in the same action (mirrors Edit E4.3). |
| C5.7 | Both mode: `price_subscription` is cheaper than a single day at `price_per_day`. | Arbitrage: subscribe for one day's use. | Warn with the computed comparison; **never block** — the flat subscription price is a locked decision and is meant to be independent (mirrors Edit E4.9). |
| C5.8 | Both mode with capacity 1. | One subscriber consumes the whole pattern; per-day inventory is permanently zero while still being advertised. Nobody finds out until a customer complains. | Warn at creation, naming the consequence. **OPEN** — is the shared pool splittable (reserve N of the capacity for per-day)? If not, consider a minimum capacity for Both mode. |
| C5.9 | Shared-pool semantics are only ever stated on the Edit side. | Booking Mode is the newest and least understood field in the flow, and the pool is its whole point. | Creation states on-screen that Both mode shares **one** capacity pool between per-day and subscription. Inline, at the field. |
| C5.10 | Free toggle combined with Subscription mode. | A zero-value subscription may not survive the payment flow. | A free subscription is legitimate (member-only access). Require the toggle on each price field independently, and confirm the payment/subscription flow tolerates a zero-value plan. |
| C5.11 | User subscribes mid-range — do they pay the full flat price for a partial period? | Unanswerable today. | → **CX-4.** Recorded here so it is not discovered after launch. |

---

## 7. C6 — Template defaulting (`bms_default_template`)

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C6.1 | First-ever zone in a venue — no template exists. | An empty form with no explanation reads as a loading bug. | PRD rule stands (blank fields). Make the state explicit: "No defaults set for this venue yet — the values you enter can become the default." |
| C6.2 | Zone-scoped and venue-scoped templates both exist and disagree. | Admin can't tell which value came from where, so overriding feels arbitrary. | Zone wins. The UI names the source of each pre-filled value ("from venue default"). |
| C6.3 | Admin edits a pre-filled value and saves. Does the template update? | Silent template drift poisons every subsequent zone in the venue. | **No.** Templates change only through an explicit "save as default" action. The prompt is offered; the write is never automatic. |
| C6.4 | Save-as-default offered on a force-created (overlap-overridden) group. | Enshrines values from an exceptional path as the venue norm. | Do not offer the prompt on a force-create path. |
| C6.5 | Template is edited after groups were created from it. | Admin expects existing groups to follow. | No retroactive effect on existing groups, ever — a template is a creation-time default, not a live binding. State it alongside booking immutability. |
| C6.6 | Bulk creation across 5 zones — which scope does "save as default" write to? | A bulk pass isn't zone-specific, so a zone-scoped write would be arbitrary. | Bulk offers **venue scope only**. Zone-scoped templates are created solely from single-zone creation. |
| C6.7 | Template carries an interval/buffer that is invalid for the blocks chosen now (C4.4 / C4.5). | Silently correcting it hides a bad template. | Pre-fill anyway, then fail the normal validation with the error naming the **template** as the source of the offending value. |
| C6.8 | Template is deleted while a creation form is open. | None — the values are already client-side. | No effect. Nothing re-reads the template at commit. Named so no one adds a needless commit-time lookup. |
| C6.9 | Template holds a price, but the new group is Subscription-only. | Which price field does it fill? | Template `price` maps to `price_per_day` only. `price_subscription` is never templated — it is pattern-dependent. Revisit only if CX-4 gives subscriptions a fixed cycle. |

---

## 8. C7 — Preview, conflict resolution & Save

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C7.1 | Preview would render 5,000+ occurrence rows. | Unusable, slow, and the admin scrolls past the conflicts. | Preview is **summarised** by default — per-day counts plus the conflict list in full — with a drill-down. The exact-count guarantee applies to the summary total, not to rendering every row. |
| C7.2 | Preview count ≠ Save count because another admin created on the zone in between. | The PRD's exact-count guarantee is violated silently, and the extra occurrences double-book. | Re-run full validation at commit against a fresh read. On divergence, **abort and re-render Preview with a diff** — never commit against a stale preview. Mirrors Edit E7.3 / E9.1. |
| C7.3 | Conflict option "shift the range to the next non-conflicting slot" — shift by what, and how far? | The option is in the PRD with **no defined semantics.** It could plausibly run past `end_date` or outside the time block. | Shift is **within the originating time block only**, by whole intervals, and abandons any occurrence that cannot fit — reporting each one. It never extends a block or the date range. **OPEN** — confirm this is the intent. |
| C7.4 | Force-create bypasses the No-Overlap Rule. | A genuinely double-booked physical zone, created deliberately and then forgotten. | Permissioned (mirrors Edit E9.6), logged with the specific rule bypassed and the conflicting slot ids, and the resulting occurrences carry a `force_created` flag visible in the list and on Edit. |
| C7.5 | Save fails partway through occurrence generation. | A group exists with half its inventory; nothing tells the admin which half. | Creation is **atomic per Slot Group** — group + all occurrences commit together or not at all. Bulk is atomic per zone, not across zones (C8.2). |
| C7.6 | Double-click or double-submit on Save. | Two identical Slot Groups, which then conflict with each other. | Idempotency key per creation action; the second submit returns the first result. |
| C7.7 | Browser refresh or navigation away before Save. | Lost work, or a half-written server-side draft. | Nothing is written before Save; draft state is client-side only. Mirrors Edit E9.4 — stated so a server-side draft isn't built by accident. |
| C7.8 | The form fails five validation rules at once. | Whack-a-mole: fix one, discover the next. | Validate all rules and return the **full** error set in one pass, grouped by field. Never fail fast on user-facing validation. Mirrors Edit E9.2. |
| C7.9 | Session/token expires during a long Preview → Save gap. | Re-auth drops the admin into an empty form after ten minutes of setup. | Re-auth returns to the populated form. Achievable precisely because the draft is client-held (C7.7). |
| C7.10 | Conflict list names slot ids but no human context. | Admin cannot locate the conflicting slot to resolve it. | Every conflict names **date, time, and parent Slot Group** — never a bare id. Mirrors Edit E2.4. |
| C7.11 | Admin wants to undo a creation. | No undo exists, and creation is the one place where undo is genuinely cheap (zero commitments). | No undo in V3 — but deleting a freshly-created, zero-commitment group must be **one click from the success toast**. State explicitly, mirroring Edit E9.3. |

---

## 9. C8 — Bulk creation across zones

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C8.1 | One price/capacity pattern applied across zones of different sports and sizes. | A badminton court and a football turf priced identically, discovered in revenue reports weeks later. | Allowed, but Preview **groups targets by sport / facility-type** so the mismatch is visible before Save. |
| C8.2 | One zone in the bulk set already has a conflicting group. | Ambiguous whether the whole bulk rolls back. | Per-zone result (created / skipped / reason). Failures never block the rest, and the bulk is **not** rolled back on partial failure. Restated because C7.5 makes the opposite promise at group level. |
| C8.3 | Bulk exceeds the background-job threshold and the admin navigates away. | Silent job; admin re-runs it and doubles the inventory. | Job continues; status is polled from a jobs view; completion notification names created/skipped counts. **OPEN** — define the threshold (recommend 500 occurrences). |
| C8.4 | A target zone is disabled in VMS mid-job. | → **C1.16.** | Per-zone status re-check at write time; skip and report. |
| C8.5 | Two admins run overlapping bulk jobs on the same zone set. | Both pass their start-time checks and collide at write. | Uniqueness / overlap check runs **at write time per zone**, not at job start. The loser reports the conflict in its summary. |
| C8.6 | The same `zone_id` appears twice in the target set (e.g. via a zone re-parented mid-job). | Two groups on one zone from a single action, guaranteed to overlap. | De-duplicate targets by `zone_id` at job start **and** at write. |
| C8.7 | Audit logging for a bulk action — one entry or N? | Either "what did I just do" or "why does this group exist" becomes unanswerable. | **Both:** one bulk-action entry (actor, timestamp, target set, template used) plus a per-group entry linked to it. |
| C8.8 | Every target is filtered out (all already configured, all disabled). | A "Created 0" success toast reads as success. | Blocked with an explicit empty-target message before Preview. Never a zero-count success. |

---

## 10. C9 — Concurrency & external events during creation

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C9.1 | Two admins create on the same zone at the same time. | Two sibling groups nobody intended, overlapping in time. | Uniqueness + overlap check at commit against a fresh read (mirrors Edit E7.6). The loser gets a 409 naming the winning group. |
| C9.2 | Creation on a zone where a sibling group is locked by in-progress Impact Handling. | The Edit-side lock (E7.4) is **group-scoped** and blocks bookings — it does not block creating a *new sibling group* on the same zone, which can invalidate the conflict resolution in flight. | **OPEN.** Recommend extending the lock to zone scope for sibling creation; at minimum, warn that a conflict resolution is in flight on this zone. |
| C9.3 | Force-create collides with an occurrence that was booked between Preview and commit. | Override was authorised against an empty slot and lands on a booked one. Money is involved. | Force-create re-checks committed count on the conflicting occurrences at commit and **refuses to overlap a booked slot even under override**. Override bypasses the rule, never a live commitment. |
| C9.4 | Admin's RBAC scope is revoked between form open and Save. | Write commits outside the actor's authority. | Authorise at **commit**, not only at form open. Reject with a scope error. |
| C9.5 | A blackout is created on the zone between Preview and Save. | Occurrences generated onto a newly-closed date. | Blackout check re-runs at commit; affected dates are dropped and reported. The save is not aborted — this is a skip, not a conflict. Extends C3.11. |

---

## 11. C10 — Permissions, audit & visibility

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| C10.1 | A non-privileged user reaches the create form by URL. | Editable fields shown to someone who cannot save. | Authorise server-side; the form is not rendered for non-creators. No disabled-but-visible Save (mirrors Edit E9.5). |
| C10.2 | Force-create succeeds but the override audit write fails. | An un-auditable deliberate double-book. | The override log entry is part of the **same transaction** as the create. If logging fails, the create fails. |
| C10.3 | The creating admin later leaves the organisation. | Under BMS's "Created By Self" visibility rule, their groups can become invisible to everyone. | `created_by` stores the user id **plus a denormalised display name** captured at creation. A group never loses visibility because its creator left; venue-scoped roles continue to see it. |
| C10.4 | A Venue Manager creates in a venue that is later re-scoped away from them. | "My slots disappeared" with no explanation. | Groups belong to the **venue**, not the creator. The manager loses visibility; the inventory is untouched. State it so the outcome is explainable rather than alarming. |
| C10.5 | Audit records "template usage" as a boolean. | Later template drift is untraceable — you can't tell which values a group actually inherited. | Record the template **id + scope + the values applied**, not a flag. |

---

## 12. Open decisions needed

| Ref | Decision | Blocks |
|---|---|---|
| CX-1 | Do price / capacity / interval / buffer vary per day and per time block, or is one scalar per group the V3 truth? (Recommend: add `rate_rules[]`, or delete the claim.) | Data model, Preview, Edit propagation, §2.1.3 Gherkin |
| CX-2 | Setup-status matrix: hard block, or disambiguation prompt? (Same question as Edit C-1.) | All of C2 |
| CX-3 | What does "Partially configured" mean, and is **Expired** a 4th state? | C2.1, C2.3, C2.4 |
| CX-4 | Subscription duration / billing cycle / purchase window. | C3.7, C5.8, C5.11, all Edit-side snapshot + refund logic |
| CX-5 | Source of venue timezone. | C1.15, C3.8, Edit E3.4 |
| C1.6 | Does VMS disable cascade down the hierarchy, and does VMS emit parent-level events? | C1.6, C1.7 |
| C1.12 | Bulk caps — target count and generated occurrence count. (Recommend 50 / 10,000.) | C1.12, C3.5, C8.3 |
| C3.6 | Never-End materialisation horizon. (Recommend 90 days rolling — same open item as Edit E1.8.) | C3.6, C3.7, Preview |
| C4.1 | Are midnight-crossing time blocks allowed? (Recommend no, for V3.) | C4.1, C4.2, C2.8 |
| C5.5 | Currency and tax treatment. | C5.5, all refund computation |
| C5.8 | Is the Both-mode capacity pool splittable between per-day and subscription? | C5.8, Edit E2.5 |
| C7.3 | "Shift to next non-conflicting slot" — exact semantics. | C7.3 |
| C8.3 | Background-job threshold. (Recommend 500 occurrences.) | C8.3 |
| C9.2 | Does an in-progress Impact Handling lock extend to sibling *creation* on the same zone? | C9.2 |

**Decision order:** CX-2 → CX-4 → CX-1 → CX-3 → CX-5 → C1.6 → C4.1 → C5.8 → C3.6 → C7.3 → C1.12 → C5.5 → C8.3 → C9.2.

CX-2 first because it gates the entire matrix section and mirrors the Edit catalog's C-1 —
deciding it once closes both. CX-4 second: it is the only open item that reaches outside
Slot Management entirely (pricing, payments, refunds, the Edit-side snapshot), so it needs
the longest lead time. CX-1 third because it decides the shape of `slot_group` and every
downstream propagation rule. C5.5 is late not because it is small but because it is a
schema addition with no dependents inside this flow.

---

## 13. Amendments this document requires in the V3 PRD

- **§2.1.1 Setup-status matrix row** — becomes a disambiguation prompt; add the **Expired**
  state and the definition of Partially configured (CX-2, CX-3, C2.1).
- **§2.1.1 Pricing rows** — reconcile per-day / per-block variation with the data model, or
  remove the claim (CX-1, C4.11).
- **§2.1.1 Booking Mode row** — state the shared-pool semantics inline; add the
  subscription cycle field (CX-4, C5.9).
- **§2.1.1 Zone selection row** — add the VMS read whitelist as an explicit negative
  requirement (C1.9), the RBAC pre-filter (C1.14), and the unavailable-VMS state (C1.1).
- **§2.1.1 Interval & buffer row** — buffer applies between slots only, never at block
  edges (C4.6); remainder handling (C4.3).
- **§2.1.1 Preview row** — summarised Preview above a row threshold; commit-time
  re-validation with a diff (C7.1, C7.2).
- **§2.1.1 Conflict resolution row** — define "shift" (C7.3); force-create cannot overlap a
  booked slot (C9.3).
- **§2.1.2** — add rules for: zero-occurrence patterns (C3.3), `start_date >= today` (C3.1),
  today's elapsed blocks (C3.2), blackout skipping (C3.11), Never-End horizon (C3.6),
  Never-End + Subscription block (C3.7), `interval > buffer` (C4.5), pairwise block overlap
  (C4.8), DST generation (C3.8).
- **§2.1.2 Setup-status rule** — rewrite entirely per CX-2.
- **New subsection — VMS dependency contract** — the read whitelist, commit-time entity
  re-validation, disable cascade, dead-reference handling, and the unavailable-VMS state
  (C1.1, C1.4–C1.7, C1.9, C1.11).
- **New subsection — creation atomicity & idempotency** (C7.5, C7.6).
- **§2.1.4 Checklist** — add: Expired matrix state, zero-occurrence block, blackout skip,
  VMS commit-time re-validation, bulk caps, idempotency key, per-group + per-bulk audit.

---

## 14. Prioritisation

Scored on the **same model as the Edit catalog** (`Edge cases Edit` sheet, tab **Priority
Model**), so the two catalogs merge into one build queue. Per-case scores are in the
**Creation edge cases** tab, columns E–J.

**Scales** — Complexity 1-5 (1 = copy/flag, 3 = cross-entity validation, 5 = architectural).
Usability Impact 1-5 (5 = admin cannot complete the job or is actively misled).
Risk if Missed 1-5 (5 = double-booking, money loss, orphaned commitments, data corruption).

**Priority Score = Usability Impact + Risk if Missed** (2-10).

**Tiers** — P0 = unresolved contradiction, blocks writing every other rule.
P1 = Score >= 8 **OR** Risk if Missed = 5. P2 = Score 6-7. P3 = Score <= 5.
Within a tier, build in ascending Complexity order.

**Distribution** — P0: 5 · P1: 22 · P2: 42 · P3: 35 (104 rows: 5 contradictions + 99 cases).

The Risk = 5 escalation carries more weight in Creation than it did in Edit. Creation's
worst failures are *silent successes* — a group saves, a toast says "Created", and the
inventory is wrong. C2.1 (Expired reads as Configured), C3.3 (zero occurrences), C3.11
(blackout ignored) and C1.9 (VMS capacity leak) all pass every visible check.

### Top 10 to build first

| # | Ref | Score / Cx | What it is |
|---|---|---|---|
| 1 | C3.3 | 8 / 1 | Zero-occurrence pattern blocks Save |
| 2 | C2.1 | 9 / 2 | Expired is not Configured in the matrix |
| 3 | C3.7 | 8 / 2 | Block Never-End + Subscription until CX-4 lands |
| 4 | C7.4 | 7 / 2 | Force-create flagged, logged, visible downstream |
| 5 | C1.9 | 6 / 2 | VMS read whitelist at the integration DTO |
| 6 | C2.5 | 9 / 3 | Matrix disambiguation prompt |
| 7 | C7.2 | 9 / 3 | Commit-time re-validation with a Preview diff |
| 8 | C1.4 | 8 / 3 | Commit-time VMS entity re-validation |
| 9 | C1.6 | 8 / 3 | VMS disable cascades down the hierarchy |
| 10 | C3.11 | 8 / 3 | Blackout dates skipped at creation |

Strictly P1 in ascending Complexity, ties broken by descending Score — the same build
order rule as the Edit catalog.

### The P1 set is not 22 tickets

Most of it collapses into five shared build items:

- **One VMS boundary module** — read whitelist, live-read policy, commit-time entity
  re-validation, disable cascade, dead-reference handling. Closes C1.1, C1.4, C1.5, C1.6,
  C1.7, C1.9, C1.11, C1.16, C8.4.
- **One commit-time re-validation pass** — overlap, entity status, blackouts, RBAC scope,
  committed count. Closes C7.2, C9.1, C9.3, C9.4, C9.5, C8.5.
- **One matrix status resolver** — union across non-archived groups, four states, coverage
  window. Closes C2.1, C2.2, C2.3, C2.6, C2.7.
- **One generation engine with an explicit remainder/edge policy** — blocks, interval,
  buffer, DST, horizon, blackout skip. Closes C3.6, C3.8, C3.11, C4.1, C4.3, C4.5, C4.6,
  C4.8.
- **One Preview component shared with Edit** — summarisation, exact-count guarantee, diff on
  divergence, conflict naming. Closes C7.1, C7.2, C7.10, and carries C8.1.

### Overlap with the Edit catalog

Nine creation cases are the create-side face of a rule already scored on the Edit side and
should be built **once**, not twice: C1.4/C1.5 with E8.2/E1.2, C2.7 with E2.6, C7.4 with
E9.6, C7.8 with E9.2, C7.10 with E2.4, C7.11 with E9.3, C9.1 with E7.6, C10.1 with E9.5.
Two open questions are literally the same question in both documents — **CX-2 ≡ Edit C-1**
and **C3.6 ≡ Edit E1.8** — and must not be decided twice.
