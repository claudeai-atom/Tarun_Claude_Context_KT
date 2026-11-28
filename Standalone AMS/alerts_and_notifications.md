# Standalone AMS — Monitoring Alerts & Notifications (v0.1 draft, 2026-11-25)

Status: **ON HOLD (PM, 2026-11-25): parked until injury and return-to-play is designed; do not build or extend.** First draft. Third monitoring module, after `wellness_and_rpe.md` v0.2 and `readiness_board.md` v0.1. Items **[PROPOSED]** await PM confirmation; **[SETTLED]** are decisions already made. Inputs: events in `readiness_board.md` §10, the morning notification in `wellness_and_rpe.md` §3, the Medical module's routing and neutral-wording rules (`2026-11-24-ams-medical-and-injury-cli-context-v1.md` §12, R9-R11, R19), `onboarding_and_rbac.md` (email is the only login; phone optional), `training_and_attendance.md` (coaches attach to sessions, not athletes).

Scope: **who is told, when, how, and what happens if nobody acts**, for the monitoring signals only. Medical alerts (injury cases, urgent reports, return requests) stay owned by the Medical module; they share this module's delivery layer (channels, templates, audit) but keep their own routing.

---

## 1. Principles

1. **Alerts are for people who can act, about things that need action.** A state shown on the board is not automatically an alert. Fewer, better-targeted alerts beat many.
2. **Nothing in monitoring is an emergency.** Monitoring alerts are scheduled digests or time-boxed prompts, never instant pushes. Instant and urgent delivery belongs to the Medical module.
3. **Neutral content, details behind login.** A notification or email says that something needs a look and links to the board. It never carries scores, item values, the readiness state label, the pain flag or any health content, and email subjects never name an athlete [aligns with Medical R19: "no medical text in notifications"; Hooper data is treated as health-adjacent, see `wellness_and_rpe.md` §7].
4. **One alert, shared by everyone it was sent to.** When one recipient acknowledges the flag, it is resolved for all (acknowledgement is defined in `readiness_board.md` §6).
5. **Escalation is a ladder with named steps, not a flood.** Each step happens once.
6. **Athletes are never the target of a monitoring alert** about their own data, except the morning check prompt and transparency notices (§5).
7. **Every alert is logged**, with who was notified, through which channel, when, and who acknowledged. The log is the evidence that signals were seen and acted on (journey requirement JR-7, JR-12).
8. **Fixed defaults in v1** for timings and rules [consistent with O-R3]; only delivery preferences are user-adjustable.

---

## 2. Alert catalogue (v1) [PROPOSED]

| ID | Alert | Trigger | Recipients | Delivery | Resolved by |
|---|---|---|---|---|---|
| **A1** | **Morning attention digest** | Daily at digest time (default 10:15 org time, after the 10:00 cut-off snapshot): at least one athlete in the recipient's scope is **Marked deviation** and not acknowledged | Coach, S&C Coach (scope in §3) | One in-app notification + one email, counts and link only | Each athlete acknowledged or state clears |
| **A2** | **Pre-session prompt** | 60 minutes before a session: at least one athlete in the session's snapshot-to-be is Marked deviation and unacknowledged | The session's supervisors | In-app (and email if the digest was not yet read) | Acknowledgement or session start |
| **A3** | **Unattended flag reminder** | An athlete stayed Marked deviation and **unacknowledged** past the next digest time | Same recipients as A1 | Included in the next digest as "carried over", not a separate message | Acknowledgement |
| **A4** | **Persistent flag to Admin** | Marked deviation unacknowledged for **3 consecutive days**, or Marked deviation persisting 5 days even if acknowledged once | Admin (names and state only, no item scores) | One in-app + email per athlete event, then weekly | Acknowledgement by the responsible role, or Admin closes with reason |
| **A5** | **Log gap** | Athlete has no Hooper entry for 3 or more consecutive days (rule D2) | The athlete's Roster coaches; if no Roster, Admin | Weekly digest, not daily | Athlete logs, or athlete marked on leave or deactivated |
| **A6** | **No-account athletes** | Active athletes with no usable login or repeated bounced email | Admin | Weekly digest | Account fixed or staff-on-behalf entry arranged |
| **A7** | **Low completion** | Roster Hooper completion below 60% for 3 consecutive days | Admin, Roster owner | Weekly digest | Completion recovers or acknowledged |
| **A8** | **Unmarked RPE** | Conducted session with load capture on and Present athletes without RPE after the reminder window | Session supervisors | Reuses the Not-Marked reminder timing (`athlete_lifecycle_flow.md` B6) | RPE entered or session marked as not capturing load |
| **A9** | **Rule-set or threshold change** | Admin changes monitoring settings | Admin, S&C (informational) | In-app | Informational only |

**Not alerts (board only):** Deviating (single rule), In range, Insufficient data for today, uniform-entry flags. A pain/illness flag on a Hooper entry also raises no alert by itself; see O-A1.

**Alert volume cap [PROPOSED]:** at most **one monitoring email per recipient per day** plus the pre-session prompt; A5-A7 are weekly. If counts exceed 10 in one digest the email shows "10+" and the in-app board is the working view.

---

## 3. Who is a recipient (routing)

Coaches attach to **sessions, not athletes** [SETTLED 2026-11-24], so "the athlete's coach" must be resolved by rule:

1. **Supervisors of the athlete's sessions in the next 48 hours** (and today's sessions).
2. **Default coaches on the athlete's Rosters.**
3. **S&C Coaches** assigned as supervisors to the athlete's S&C sessions, or Roster-linked S&C staff.
4. If steps 1-3 yield nobody, the flag is **unrouted** → Admin receives it in the next digest (A4 path, shown as "unrouted").

- An athlete in several Rosters is routed to the union of their recipients, deduplicated per person.
- A recipient who is also a Medic receives alerts only in the role chosen in the role switcher; clinical content is not mixed [audit shows the active role].
- **Medics** are **not** default recipients of monitoring alerts. They can opt in (O-A4). Medical-owned alerts continue to follow the Medical routing and the on-duty toggle.
- **Team Manager** and **guardians** receive no monitoring alerts [consistent with `readiness_board.md` §7].
- A recipient who is deactivated, on leave or removed from the session has the alert re-routed to the next level; Admin is always the final fallback.

---

## 4. Escalation ladder

```
Day 0  Athlete becomes Marked deviation
        └─ A2 pre-session prompt (if a session is within the window)
        └─ A1 morning digest next 10:15 (if unacknowledged)
Day 1  Still unacknowledged
        └─ carried over in A1 (A3), flagged "carried over"
Day 3  Still unacknowledged (or persisting 5 days)
        └─ A4 to Admin, shown in the Admin "unattended flags" list
Any    Acknowledged by any recipient with a note or reason
        └─ resolved for all; reappears only if the state clears and returns
```

- Escalation steps **do not repeat**. After A4, a weekly reminder to Admin only.
- **State flapping:** an athlete who moves out of and back into Marked deviation within 24 hours does not restart the ladder; a new alert needs the state to be below Marked deviation for at least one full day.
- **No escalation to athlete, guardian or Team Manager** at any step.
- The ladder never changes the athlete's availability or the readiness state.

---

## 5. Notifications to athletes (transparency, not alerts)

| ID | Notification | When |
|---|---|---|
| N1 | **Morning check ready** | Daily at the athlete's time (`wellness_and_rpe.md` §3) |
| N2 | **One reminder** | +2 h if not done, once |
| N3 | **Staff logged for you** | In-app only, when staff enter a Hooper check on the athlete's behalf, so nothing is recorded without their knowledge |
| N4 | **Staff edited your entry** | In-app, when anyone changes an athlete's own entry |
| N5 | **Your data is visible to** | A footer on the check form and My log stating who can see it (not a notification, a standing notice) |

Athletes do not receive anything that reveals their readiness state or that a flag was raised about them [consistent with the PM decision that the athlete sees only their own data; the state label question is still open, O-R6].

---

## 6. Delivery

| Aspect | Proposal |
|---|---|
| **Channels in v1** | **In-app and email** [PROPOSED, O-W14]. Email is the only login identity and is always present; phone is optional, so SMS or WhatsApp cannot be assumed. SMS/WhatsApp after a pilot if email open rates are poor. |
| **Notification service** | Reuse the in-app service and email provider interface already specified for the Medical module [Medical doc §3]. Neutral text templates only. |
| **Templates** | Fixed set; the template renders counts and a link, never names, scores, labels or flags. Regional-language templates are a later requirement. |
| **Digest time** | Org default 10:15; each staff user may choose a time within an allowed window. |
| **Quiet hours** | Default 21:00-06:00 org time; non-urgent alerts wait for the next window. Medical urgent alerts ignore quiet hours. |
| **Links** | Link opens the board filtered to the relevant Roster or session; sign-in required; no data in the URL. |
| **Delivery failures** | A bounced or undeliverable email marks the user "Email problem" and appears in Admin's A6 digest; in-app still works. |
| **Preferences** | A user can choose email on/off, digest time and quiet-hour window. **Required alerts cannot be switched off** for the responsible role: A1 for coaches, A4 and A6 for Admin. |
| **Language** | English in v1; template system must allow regional languages [market doc differentiator]. |

---

## 7. Who can configure what

| Setting | Admin | Coach | S&C | Medic | Athlete |
|---|---|---|---|---|---|
| Org digest time, quiet hours defaults | Yes | No | No | No | No |
| Escalation timers (3 and 5 days) | **Fixed in v1** | No | No | No | No |
| Personal digest time and email on/off | Yes | Yes | Yes | Yes | Own check time only |
| Opt in to monitoring alerts (Medic) | n/a | n/a | n/a | Yes (O-A4) | n/a |
| View the alert log | Full | Own alerts | Own alerts | Own alerts | No |

---

## 8. Alert log (audit and evidence)
- Stored per alert: id, type, athlete, recipients with role, channel, sent time, opened time where known, acknowledgement (who, role, time, note), escalation step, rule version, delivery result.
- Feeds the **Review and Retention pack** (Stage 8): proof that a deviation was seen, who looked at it, and what they did.
- Visible to Admin; recipients see their own entries; not visible to athletes.
- Retention period shared with the Medical module and the DPDP question (JR-9); not finalised here.

---

## 9. Measures [PROPOSED]
- **Time to acknowledge** (median, and 90th percentile) per Roster and per role.
- **Share of flags acknowledged within 24 hours.**
- **Digest open rate** and **click-through to the board.**
- **Alerts per recipient per week** against the volume cap; number of users who turn email off.
- **Unrouted flags** and **escalations to Admin**: indicates a staffing or routing problem.
- Interpretation caution: these measure the alert system, not coach quality; they must not be used to rank or discipline staff.

---

## 10. Edge cases
| Case | Behaviour |
|---|---|
| Athlete moves between Rosters mid-day | Recipients re-resolved at send time |
| Several supervisors on a session | All receive A2; any acknowledgement resolves for all |
| Coach is on leave | Alert re-routed to the next supervisor or Admin |
| No session in the next 48 hours | Routed to Roster default coaches, else Admin (unrouted) |
| Athlete deactivated after alert | Alert marked closed with reason |
| Session cancelled after A2 sent | A2 withdrawn in-app; no new message |
| Athlete is Unfit | No A1/A2/A4 (chip only; Medical owns it), recovery trend still visible |
| Approved Leave day | No A5, no A1 for that athlete |
| Org pause day | All monitoring alerts paused, shown as Paused |
| Email bounces | In-app still delivered; A6 lists the user |
| Many athletes flagged at once (cold weather, post-tournament) | Digest shows counts and offers the Roster view; volume cap prevents flooding |
| Recipient also an athlete (rare) | Receives staff alerts in staff role only, athlete notifications as athlete |
| Rules changed by Admin mid-week | New rule version applies from the change; open alerts keep their original rule version |
| Admin account deactivated | Master Admin or another Admin receives the fallback |

---

## 11. Requirement trace
| Journey requirement | Covered by |
|---|---|
| JR-7 per-athlete diary usable at review | §8 alert log feeds Stage 8 |
| JR-10 flagging without leaking detail | Principle 3, §3 routing, §6 templates |
| JR-12 review and retention evidence | §8 |
| JR-17 guardian visibility limited | §3: guardians excluded |
| JR-18 role-scoped views and audit | §7, §8 |

---

## 12. Open points
| # | Question | Proposed answer |
|---|---|---|
| O-A1 | Pain/illness flag on a Hooper entry when the athlete declines "Tell the medical team": notify anyone (Medic, guardian for minors), or stay silent? | Stay silent for adults; for minors a safeguarding rule is needed (legal and SME) |
| O-A2 | Pre-session prompt (A2) in v1 or digest only? | Include A2; it is the most useful moment |
| O-A3 | Guardians: should a minor's guardian ever receive a monitoring alert? | No in v1 |
| O-A4 | Should Medics receive monitoring alerts, and for which athletes (all, or athletes with an active case)? | Opt-in, athletes with an active case |
| O-A5 | May an alert email contain athlete names? | No; names only inside the app |
| O-A6 | Quiet hours default 21:00-06:00, digest 10:15 | Accept as defaults |
| O-A7 | Escalation timers (3 and 5 days) fixed in v1 | Fixed |
| O-A8 | Unrouted flags go to Admin: acceptable workload, or need a named monitoring owner role? | Admin for v1 |
| O-A9 | SMS or WhatsApp in v1 for staff, since coaches on the ground may not check email | Email and in-app first; revisit after pilot |
| O-A10 | Alert log retention | Shared with Medical, open |
| O-A11 | Who may close an A4 without acknowledgement, and what reason set | Admin, with reason from a fixed list |
| O-A12 | Cap per recipient per day: one monitoring email plus the pre-session prompt | Accept |

## 13. SME questions
1. Who actually acts on a concern about an athlete's condition at your centre, and how do they find out today?
2. What is the right time of day for a morning digest, and do coaches read email or use another channel?
3. How many flagged athletes per day is still useful?
4. If nobody acts for three days, who should know?
5. What should happen when a minor reports pain but does not want the medical team told?

## 14. Risks
1. **Alert fatigue:** thresholds not calibrated produce many Marked deviations. Mitigation: volume cap, digest-first design, calibration target, pilot.
2. **Over-reliance:** staff assume the system will tell them if something is wrong. Mitigation: the board remains the working view, onboarding material states this, availability stays Medical's.
3. **Privacy leakage:** names or states in email. Mitigation: neutral templates, names only in-app.
4. **Unrouted flags pile onto Admin:** because coaches attach to sessions, athletes with no upcoming sessions have no obvious owner. Mitigation: Roster default coaches, Admin visibility, a named owner role if the pilot shows it matters (O-A8).
5. **Misuse of metrics:** time-to-acknowledge used to rank coaches. Mitigation: stated in §9, hidden from non-Admin roles.
6. **Delivery reliability:** email only, no phone guarantee. Mitigation: in-app first, bounce handling, channel review after pilot.

## 15. Suggested next
1. PM confirms O-A1 (minor pain flag with no Medical handoff, needs legal input), O-A2, O-A4, O-A5.
2. Settle Medical blockers B1-B3 with Shrey, then align the shared notification service and the urgent-bypass rule.
3. After that, the next monitoring modules per sequence: **injury and return to play** (fold in the reviewed Medical doc), then **assessments**.
4. Prototype the morning board, athlete form and a sample digest for an SME pilot.
