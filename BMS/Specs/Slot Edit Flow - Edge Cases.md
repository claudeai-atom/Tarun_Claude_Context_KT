# Slot Edit Flow — Edge Case Catalog

Working draft feeding **§2.1.5–2.1.9** of `Book&Play V3 — Requirements.md`.
Scope: everything reachable from *Edit* — the Slot Group edit flow (Step 1 locked)
and the per-slot popup reached from the Slot Management list / calendar cylinder UI.
Creation edge cases are already covered in §2.1.2 and are not repeated here.

Each case carries a **proposed ruling**. Cases marked **OPEN** need a decision before
they can become PRD rules.

---

## 0. Vocabulary — fix this first

The word "instance" is currently doing two jobs and it will cause build bugs.

| Term to use | Means | Data model |
|---|---|---|
| **Slot Group** | The saved configuration row in the Slot Management list: one Cluster→Venue→Facility→Zone selection + date range + day pattern + time blocks + capacity/price/mode. This is what you called "an instance." | `slot_group` |
| **Occurrence** | One bookable slot, on one date, at one time. What the popup edits. | `slot` |
| **Override** | An occurrence whose values diverge from its parent Slot Group. | `slot.overrides = true` |

Every rule below says which of the three it applies to. The PRD's existing
"this instance / this-&-future / entire series" scope selector is about **occurrences**,
not Slot Groups — rename it to "this occurrence / this-&-future / entire group."

---

## 1. Contradictions with the current PRD (resolve before writing rules)

### C-1 — "Same entities create another instance" vs. the setup-status matrix

**PRD today (§2.1.1):** selecting an already-Configured Facility×Zone combo is *blocked*
from create and routed into Edit.
**You now say:** creating with the same entities again saves as another instance in the list.

These cannot both be true. Recommendation — keep both, but gate it:

> A second Slot Group on an already-configured Zone is legal **only** if it is
> distinguishable on at least one of: (a) non-overlapping date range, or (b) non-overlapping
> time blocks within the same date range. Same zone + overlapping dates + overlapping
> time = duplicate → blocked, routed to Edit. The setup-status matrix stops being a
> hard block and becomes a *disambiguation prompt*: "F1-Z1 is already configured
> (Aug 1–31, 09:00–14:00). Add a new group, or edit the existing one?"

Without this, the list fills with indistinguishable rows and nobody can tell which
group a booking belongs to.

### C-2 — Popup edits time/duration vs. "time changes are blocked on booked instances"

**PRD today (§2.1.5):** "Time-range changes are blocked on any instance with a live
commitment. Only price, capacity, and status remain editable."
**You now say:** the popup can change time, capacity, price, duration.

Recommendation: the popup exposes all four fields, but **time and duration are disabled
with an inline reason whenever that occurrence's committed count > 0.** Price and capacity
stay live (capacity subject to the committed-count floor). This keeps the popup honest
instead of letting it silently violate a locked decision.

### C-3 — "Duration" is not in the data model

`slot_group` has `interval`; `slot` has start/end. There is no duration field. Editing
duration on one occurrence = moving its end time = an override, and it immediately raises
"what happens to the rest of the day" (see **E5.3**). Make `slot.start_time` /
`slot.end_time` the editable pair and treat duration as derived, or the popup will need a
hidden cascade rule nobody wrote down.

### C-4 — "Day availability" validation has no source

You listed day-availability as a popup validation. Nothing in the model holds zone
operating hours — VMS owns only entity identity, geo, and sport metadata (correctly), and
BMS has no `operating_hours` object. Either add `zone_operating_hours` (BMS-native, per
weekday, with closures) or define day-availability as "must fall inside the parent group's
`day_set` and one of its `time_blocks`" and nothing more. **OPEN** — recommend the latter
for V3, the former for V4.

---

## 2. E1 — Slot Group identity & the locked Step 1

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E1.1 | VMS disables/archives the Zone after the group was created. Admin opens Edit. | Step 1 shows a dead entity; edits write to a group nobody can book. | Edit opens **read-only** with a banner: "Zone Z1 is disabled in VMS." Only Disable / Impact Handling / Archive are actionable. No attribute edits. |
| E1.2 | VMS re-parents a Zone (Z1 moves F1 → F2). | Locked Step 1 breadcrumb now lies; two groups may collide in the new facility. | Re-render Step 1 from live VMS on every Edit open (never from a stored copy), log the change, and re-run sibling-overlap check against the *new* parent's groups. |
| E1.3 | VMS changes the Zone's sport/facility-type (Badminton → Tennis). | Capacity/price/interval were set for a different sport. | Warn on Edit open, don't block. Log it. Sport is display metadata only in BMS. |
| E1.4 | VMS renames Venue/Facility/Zone. | List rows change label; admin can't find the group. | Display name always live from VMS; group identity is `zone_id`, never the name. No rule needed — but the list must show date range + time block + booking mode alongside the name (see C-1). |
| E1.5 | Admin opens Edit on a group whose entire date range is in the past. | Edits that change nothing, or retroactively alter reporting. | Fully elapsed groups open read-only + Archive. No attribute edit path. |
| E1.6 | Admin opens Edit on a group whose `start_date` is in the future (zero occurrences elapsed, zero commitments). | Over-applying Impact Handling ceremony to a risk-free edit. | **Fast lane:** if committed count = 0 across all occurrences and `start_date > today`, allow full edit including time, interval, and day_set shrink, with no Impact Handling. Still runs overlap validation. |
| E1.7 | Group is mid-range: some occurrences elapsed, rest future. | "Entire series" edit silently rewrites history. | **Entire group** edits apply only from `now` forward. Elapsed occurrences are immutable. State this explicitly — "entire series" must not mean "including the past." |
| E1.8 | Never-End group, "entire group" edit. | Only materialised occurrences change; the generation rule doesn't, so old values reappear beyond the horizon. | Edit writes to the `slot_group` generation rule **and** regenerates the materialised horizon. Define the horizon (recommend rolling 90 days) — currently undefined anywhere. **OPEN** |

---

## 3. E2 — Sibling Slot Groups on the same Zone

This class only exists because of C-1, and it is the single most likely source of
production conflicts.

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E2.1 | Group A (Aug 1–31) and Group B (Sep 1–30) on Z1. Admin extends A's `end_date` to Sep 15. | Two groups generate overlapping occurrences on the same zone. | Extension re-runs the No-Overlap Rule against **every sibling group on the zone**, not just A's own occurrences. Blocked, with the conflicting group named. |
| E2.2 | Group A 09:00–14:00, Group B 15:00–20:00, same dates. Admin edits A's block to 09:00–16:00. | Same as above, via time rather than date. | Same ruling. Overlap check is `(zone_id, date, time ± buffer)` across all groups, always. |
| E2.3 | Admin *increases buffer* on Group A from 0 to 30m. | A's last slot now bleeds into B's first slot. Buffer changes are silently destructive. | Buffer increase is a conflict-generating edit: run full overlap re-check, Preview the newly-conflicting occurrence pairs, block Save until resolved. |
| E2.4 | Calendar cylinder shows Z1's day with occurrences from Group A and Group B interleaved. Admin opens a popup. | Ambiguous which group the override attaches to; "this-&-future" hits the wrong group. | Every occurrence in the calendar renders its parent group badge, and the popup header names the parent group. No exceptions. |
| E2.5 | Two sibling groups on the same zone with different `booking_mode` (A = Per-Day, B = Both). | Capacity pools are per-group but the *physical zone* is one. 10 per-day in A + 10 subscriptions in B = 20 people in a 10-person zone. | **OPEN — highest-severity item in this document.** Either (a) capacity is enforced at zone+timeslot level across all groups, or (b) sibling groups are forbidden from overlapping in time at all — which E2.1/E2.2 already enforce, making this moot. Recommend (b) for V3; note (a) as the real fix if overlapping groups are ever allowed. |
| E2.6 | Admin deletes Group A; Group B covered the same zone. | Nothing breaks — but the list looks like the zone lost coverage it still has. | Setup-status matrix computes "Configured" as the union of all non-archived groups on the zone, not per-group. |

---

## 4. E3 — Temporal boundaries

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E3.1 | Edit saved at 10:45 affecting an 11:00 occurrence a user holds a payment lock on (not yet confirmed). | Committed count reads 0, edit passes, payment confirms into a changed slot. | **Payment locks count toward committed count.** Any held lock blocks time/duration/capacity-down edits on that occurrence. |
| E3.2 | Edit affects an occurrence currently in progress (10:00–11:00, now 10:30). | Changing a running slot's time/price is meaningless, or corrupts reporting. | In-progress occurrences are immutable. Treat as elapsed. |
| E3.3 | Occurrence starts in < N minutes. | The booked user is en route; time changed under them. | Add a **freeze window** (recommend 2h before start) inside which no occurrence-level edit is allowed if committed count > 0. **OPEN** — pick N. |
| E3.4 | Venue timezone ≠ admin timezone. | Admin edits "10:00" and moves the slot an hour in venue-local terms. | All slot times are venue-local, always. Edit UI labels the timezone. The admin's browser timezone is never used for slot times. |
| E3.5 | DST transition inside the group's date range. | A day gains or loses an hour; a 02:30 slot may not exist, or may exist twice. | Generate occurrences in venue-local wall-clock time. On a skipped hour, drop the occurrence and flag it in Preview; on a repeated hour, generate once. Never silently double-book. |
| E3.6 | Admin shortens a **time block** (09:00–14:00 → 09:00–12:00) rather than the end date. | PRD covers end-date shortening only. This drops trailing occurrences on every day in the pattern — equally destructive, currently unruled. | Time-block shrink follows the same rule as end-date shorten: Impact Handling required, **Skip not offered** (the occurrence is physically removed). Add to the §2.1.8 Impact Map. |
| E3.7 | Admin removes an entire time block from a multi-block group. | Same as E3.6, larger blast radius. | Same rule. Treat as day_set shrink's sibling. |

---

## 5. E4 — Field-level edits at Slot Group level

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E4.1 | `interval` changed 60m → 90m on a group with bookings. | Occurrence boundaries move; regeneration destroys/recreates `slot` rows and orphans booking FKs. | **Interval change is structurally destructive.** Blocked outright if any future occurrence has committed count > 0. With zero commitments: regenerate the future horizon, leave elapsed occurrences untouched. |
| E4.2 | Buffer decreased. | Looks additive — but it makes previously-blocked overlaps legal without moving existing occurrences. | Safe; no revalidation needed. Note that it does not retroactively create slots in the freed gaps. |
| E4.3 | Booking Mode **Per-Day → Both**. | `day_set` was allowed gaps under Per-Day (§2.1.2 day-pattern rule). It now becomes binding, and `price_subscription` is required but absent. | On upgrade, force the admin to confirm the `day_set` as the binding pattern *and* enter `price_subscription` in the same action. Save blocked until both. Existing per-day bookings unaffected. |
| E4.4 | Booking Mode **Both → Subscription only** (removing the per-day leg). | PRD covers downgrades *away from* Subscription/Both, but not removal of per-day while future per-day bookings exist. | Symmetrical rule: blocked until Impact Handling resolves every future per-day booking. Add to §2.1.8 — currently a hole. |
| E4.5 | Booking Mode **Both → Per-Day only**. | Covered by PRD decision 4. | No change — but confirm it also blocks when subscriber count is 0 and a subscription is *pending payment*. |
| E4.6 | Capacity **increased** on a Both-mode group. | Looks safe; can exceed a physical zone limit if a BMS template ceiling exists. | Warn if above the zone/venue `bms_default_template` capacity; don't block (a template is a default, not a constraint). |
| E4.7 | Price edited to 0 without toggling "free." | Creation rule exists (§2.1.2); no edit-side equivalent stated. | Same rule on edit: 0 requires the explicit free toggle. |
| E4.8 | Paid group edited to free, or free edited to paid. | Existing bookings are immutable (fine), but the change is invisible in the list. | Allowed; log as a distinct audit event type (`pricing_model_change`), surfaced on the group detail view. |
| E4.9 | Both-mode: admin edits `price_per_day` only, leaving `price_subscription` untouched (or vice versa). | Subscription becomes cheaper than the sum of per-day, inviting arbitrage. | Warn, never block — the flat subscription price is a locked decision and is *supposed* to be independent. Show the computed comparison so it's a deliberate choice. |
| E4.10 | `day_set` **grow** on a group that has siblings. | PRD says grow only checks the new day — correct within the group, but the new day may collide with a *sibling*. | Amend §2.1.5: day_set grow conflict-checks the new day against all sibling groups on the zone, not just its own. |

---

## 6. E5 — Occurrence popup edits (list / calendar cylinder)

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E5.1 | Popup opened on an occurrence with committed count > 0. | Time/duration edit violates PRD §2.1.5. | Time + duration fields disabled with reason (see C-2). Price + capacity remain editable. |
| E5.2 | Popup time edit moves the occurrence **outside its parent group's time block** (group block 09:00–14:00, admin sets 15:00–16:00). | Child contradicts parent pattern; the group summary becomes a lie. | **Allowed but flagged** as an override that escapes the block; group detail shows "3 occurrences outside the defined pattern." Stricter alternative: block it. **OPEN** — recommend allowed-and-flagged, since blocking removes the main reason the popup exists. |
| E5.3 | Popup **duration** extended (60m → 90m) with a neighbouring occurrence 15m later. | Overlap with the next slot in the same day. | Duration/time edit on one occurrence **never shifts its neighbours.** It either fits the available gap (incl. buffer) or is rejected with the blocking neighbour named. No cascade, ever — cascading would silently move booked slots. |
| E5.4 | Popup duration **shortened**, leaving a gap. | Nothing breaks, but a gap now exists that nothing will fill. | Allowed. Show the resulting gap in the calendar; never auto-fill. |
| E5.5 | Popup edit on an occurrence claimed by a subscription pattern. | The subscriber's `subscription_snapshot` says Mon 10:00; the occurrence is now Mon 11:00. Snapshot and reality diverge. | Time/duration edit blocked — E5.1 covers it, because a subscription claim *is* a commitment. State explicitly that subscription pattern claims count toward committed count at **occurrence** level, not just group level. |
| E5.6 | Popup capacity set below the occurrence's committed count. | Overbooking. | Same committed-count floor as group level (§2.1.9), evaluated for that single date: per-day bookings + subscription claims + held payment locks. |
| E5.7 | Popup edit on an occurrence whose parent group is **Disabled**. | Editing an unbookable slot. | Blocked. Disabled group ⇒ popup read-only. Re-enable first. |
| E5.8 | Popup edit on a **past or in-progress** occurrence. | See E3.2. | Read-only. If price correction for reporting is ever needed it is a separate permissioned "correct historical record" action, not an edit. **OPEN** — confirm whether that action is needed at all. |
| E5.9 | Popup edit lands on a blackout / maintenance date. | Slot becomes bookable on a date meant to be closed. | Blocked, with the blackout named. Blackouts win over occurrence overrides. |
| E5.10 | Popup collides with an occurrence from a **different Slot Group** on the same zone. | Cross-group overlap is invisible from inside one group's edit context. | Popup validation queries `(zone_id, date, time ± buffer)` across all groups. The error names the other group. |
| E5.11 | Popup offers "delete this occurrence." | Single-occurrence delete has different rules than group delete. | Committed count = 0 → soft-delete the occurrence, marked as an override. Count > 0 → blocked, routed to Disable + Impact Handling for that date only (this is the blackout path). |
| E5.12 | Popup changes the occurrence's **date**. | Would move a slot to a day outside `day_set`, or duplicate a date. | Date is **not editable** in the popup. Moving a slot to another day = delete + create. State this explicitly so it isn't built by accident. |
| E5.13 | Admin edits two different occurrences, in two tabs, that would collide with each other. | Each validates fine against saved data; they collide on commit. | Validation re-runs at **commit** against a fresh read, not only at popup open. The second commit gets a 409 naming the conflict. |

---

## 7. E6 — Override lifecycle

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E6.1 | Occurrence overridden via popup; admin later runs an "entire group" price edit. | PRD says propagation skips overridden children — so the override survives while the admin believes the whole group changed. | Correct behaviour, but it **must be surfaced**: the group edit's Preview says "12 occurrences updated, 3 skipped (overridden) — review." |
| E6.2 | Admin wants an overridden occurrence back on the pattern. | No path exists today. | Add **"Reset to group default"** in the popup: clears `overrides`, re-derives from the parent. |
| E6.3 | Override count grows large (e.g. 40 of 90 occurrences overridden). | The Slot Group's stated pattern no longer describes reality. | Show an override-count badge on the group row and detail view. Above a threshold (recommend 25%), prompt: "This group has drifted from its pattern — consider splitting it into a new group." |
| E6.4 | "This-&-future" occurrence edit crosses occurrences that are already overridden. | Ambiguous whether the range edit stomps the individual overrides. | This-&-future **does not** overwrite existing overrides. Same reporting rule as E6.1. |
| E6.5 | Group `day_set` shrink removes a day on which an overridden occurrence exists. | The override silently vanishes. | Overridden occurrences are listed by name in the shrink's Impact Summary even when committed count = 0, so the loss is visible. |

---

## 8. E7 — Concurrency & multi-actor races

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E7.1 | Admin A saves an "entire group" edit while Admin B saves a popup override on a child. | Group version bumps; B's write is against a stale parent. | `slot` needs its **own** `version`, independent of `slot_group.version`. Group edits bump group version; popup edits bump slot version. Neither invalidates the other unless the field overlaps — in which case 409 with a field-level diff (same model as §2.1.5). |
| E7.2 | Admin reduces capacity to exactly committed count while a user is mid-payment. | Lock isn't counted → payment confirms → over capacity by 1. | Resolved by E3.1 (locks count as committed). |
| E7.3 | A new booking lands between Impact Summary render and Save commit. | The impact list is stale; someone gets missed. | Re-evaluate the impact set at commit. If it changed, abort the save and re-render the summary with a diff. Never commit against a stale impact set. |
| E7.4 | A 7th subscriber purchases while Impact Handling for 6 is in progress. | Impact Handling can never reach `resolved`; or the 7th is orphaned. | **The moment `conflict_management.status` becomes `initiated`, the group locks against new bookings and new subscriptions.** Lock releases on `closed`, or on abandonment expiry (E8.1). |
| E7.5 | Bulk edit across multiple groups; group 3 of 10 fails. | Partial state, unclear what applied. | Same pattern as Creation's bulk: dry-run, per-group result, failures don't block the rest, summary lists blocked groups with reasons. |
| E7.6 | Two admins simultaneously create a second group on the same zone from the setup-status matrix. | Two identical sibling groups. | Uniqueness check on `(zone_id, date range, time blocks)` at commit, not just at form open. |

---

## 9. E8 — External events during an open edit

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E8.1 | Admin abandons the flow mid-Impact-Handling (closes the tab). | `conflict_management` stuck `in_progress`; group locked against bookings indefinitely (E7.4). | Auto-expire after a defined window (recommend 24h), release the booking lock, notify the actor, keep the record for resume. **OPEN** — pick the window. |
| E8.2 | VMS disables the zone while the edit form is open. | Save writes to a dead entity. | Commit-time re-check of entity status; save rejected with "Zone was disabled by VMS at 14:22." |
| E8.3 | TMS/GMS creates a system-generated booking on an occurrence being edited. | Does it count as a commitment? Is it refundable? | System-generated bookings **count toward committed count** and block destructive edits, but route to the originating module (TMS/GMS) for resolution rather than into the user-facing refund flow. **OPEN** — confirm the hand-off contract. |
| E8.4 | Refund fails at the gateway during cascade Impact Handling. | Partial resolution; group half-deleted. | `status = partially_resolved`; the parent edit/delete **does not commit**. Retry path per commitment. Implied by the model — state it as a rule. |
| E8.5 | Notification to an impacted subscriber fails to send. | Is the commitment "resolved"? | `final_status = resolved` requires the money/reschedule outcome, **not** notification delivery. `notification_status` is tracked and retried separately, surfaced as a warning badge. |
| E8.6 | Edit form open for hours; the VMS entity list has moved on. | Stale dropdowns — though Step 1 is locked, so blast radius is small. | Re-read entity state at commit (E8.2 covers it). No polling needed. |

---

## 10. E9 — Preview, validation ordering, reversibility

| # | Scenario | Risk | Proposed ruling |
|---|---|---|---|
| E9.1 | Edit has no Preview step. | Creation mandates a dry-run (§2.1.1); Edit currently doesn't — and Edit is *more* destructive. | **Edit gets a mandatory Preview** showing: occurrences created / updated / removed, occurrences skipped as overridden, per-day bookings affected, subscribers affected, estimated refund exposure. Save disabled until Preview renders. |
| E9.2 | An edit fails five validation rules at once. | Whack-a-mole: admin fixes one, discovers the next. | Validate all rules and return the **full** error set in one pass, grouped by field. Never fail fast on user-facing validation. |
| E9.3 | Admin needs to undo an edit that regenerated occurrences. | No undo exists. | No undo in V3 — state it explicitly rather than leaving it ambiguous. Mitigation is the mandatory Preview (E9.1) plus the audit trail. |
| E9.4 | Browser refresh mid-edit, before Save. | Lost work; or worse, a half-written impact set. | Nothing is written before Save except `conflict_management` records. Draft state is client-side only. Impact Handling in progress resumes from the persisted `conflict_management` row. |
| E9.5 | Admin has view-only permission but reaches a popup. | Editable fields shown to someone who can't save. | Popup renders read-only for non-editors; no disabled-but-visible Save. |
| E9.6 | Force-override permission used on an edit conflict. | Creation has a force-create path; there's no edit-side equivalent specified. | Mirror Creation: force-override requires elevated permission, is logged with the specific rule bypassed, and appears in the group's audit view. |

---

## 11. Open decisions needed

| Ref | Decision |
|---|---|
| C-1 | Are sibling Slot Groups on one zone legal, and what makes two distinguishable? (Recommend: legal if date range **or** time blocks don't overlap.) |
| C-4 | Does BMS get a `zone_operating_hours` object, or is day-availability just "inside the parent group's pattern"? |
| E1.8 | Materialisation horizon for Never-End groups. (Recommend 90 days rolling.) |
| E2.5 | Is capacity enforced per Slot Group, or per zone+timeslot across groups? (Moot if C-1 forbids time overlap.) |
| E3.3 | Freeze-window length before an occurrence starts. (Recommend 2h.) |
| E5.2 | May a popup override move an occurrence outside its parent group's time block? (Recommend yes, flagged.) |
| E5.8 | Is a permissioned "correct historical record" action needed for elapsed occurrences? |
| E8.1 | Abandoned Impact Handling expiry window. (Recommend 24h.) |
| E8.3 | Hand-off contract for TMS/GMS system-generated bookings caught in Impact Handling. |

---

## 12. Amendments this document requires in the V3 PRD

- **§2.1.1** — setup-status matrix becomes a disambiguation prompt, not a hard block (C-1).
- **§2.1.5** — rename the edit scope selector to "this occurrence / this-&-future / entire
  group"; add that "entire group" never touches elapsed occurrences (E1.7); day_set grow
  checks siblings (E4.10).
- **§2.1.5** — add the zero-commitment / future-start fast lane (E1.6).
- **§2.1.8 Impact Map** — add rows: time-block shrink, time-block removal, interval change,
  Booking Mode Both → Subscription-only, buffer increase.
- **§2.1.9** — committed count explicitly includes held payment locks and system-generated
  bookings (E3.1, E8.3).
- **New subsection** — occurrence popup: field matrix, override lifecycle, reset-to-default.
- **New subsection** — mandatory Edit Preview (E9.1), mirroring Creation's dry-run.

---

## 13. Prioritisation

Scored in `Edge cases Edit` (Google Sheet), tab **Priority Model**; the per-case columns
are on the main tab, columns E-J.

**Scales** — Complexity 1-5 (1 = copy/flag, 3 = cross-entity validation, 5 = architectural).
Usability Impact 1-5 (5 = admin cannot complete the job or is actively misled).
Risk if Missed 1-5 (5 = double-booking, money loss, orphaned commitments, data corruption).

**Priority Score = Usability Impact + Risk if Missed** (2-10).

**Tiers** — P0 = unresolved contradiction, blocks writing every other rule. P1 = Score >= 8
**OR** Risk if Missed = 5 (the risk escalation exists because silent catastrophic failures
score low on usability: E2.5 and E3.1 are invisible to the admin until they break).
P2 = Score 6-7. P3 = Score <= 5. Within a tier, build in ascending Complexity order.

**Distribution** — P0: 4 · P1: 30 · P2: 26 · P3: 11.

### Top 10 to build first

| # | Ref | Score / Cx | What it is |
|---|---|---|---|
| 1 | E9.1 | 10 / 4 | Mandatory Edit Preview |
| 2 | E1.7 | 9 / 2 | "Entire group" never touches elapsed occurrences |
| 3 | E2.4 | 9 / 2 | Parent-group badge on every calendar occurrence |
| 4 | E5.1 | 9 / 2 | Popup disables time/duration when committed |
| 5 | E3.4 | 9 / 3 | Venue-local timezone everywhere |
| 6 | E5.3 | 9 / 3 | Duration edit never shifts neighbours |
| 7 | E1.1 | 8 / 2 | Dead VMS zone opens Edit read-only |
| 8 | E5.6 | 8 / 2 | Popup capacity floor per date |
| 9 | E6.1 | 8 / 2 | Preview reports occurrences skipped as overridden |
| 10 | E2.1 / E2.2 | 8 / 3 | Overlap check across sibling groups |

### 30 P1 cases are not 30 tickets

Most collapse into four shared build items:

- **One zone-wide overlap query** `(zone_id, date, time +/- buffer)` across all groups
  closes E2.1, E2.2, E4.10, E5.10, E7.6.
- **One committed-count definition** (per-day bookings + subscription claims + held payment
  locks + system-generated bookings) closes E3.1, E5.5, E5.6, E7.2, E8.3.
- **One Preview/dry-run component** closes E9.1, E6.1, E6.5, and carries E2.3.
- **One destructive-change gate** (time-block shrink/removal, interval change, day_set shrink,
  Booking Mode downgrade) closes E3.6, E3.7, E4.1, E4.4.

### Decision order for the 9 open questions

C-1 → E2.5 → E8.3 → C-4 → E1.8 → E8.1 → E3.3 → E5.2 → E5.8.
C-1 first because it gates E2.5, E1.4, E2.6 and every sibling-overlap rule. E8.3 is pulled
to third not for blast radius but because it needs TMS/GMS owners and will sit in someone
else's queue.
