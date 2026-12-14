# TMS session handoff - 2026-12-14

Pick up from here in a new session. Read this file first.

## Where we are
- B3 Best of attempts is LOCKED (2026-12-11). Finalized axes: A1-A5, B1, B2, B3, B5. Not finalized: A6, A7, B4, B6, B7.
- Order after the blockers: B4, then B6, then B7.
- The PM raised three blockers that stop the flow connecting end to end: (1) ties, (2) fouls and statuses, (3) standings. Winston (winston-architect) and sportstech-reviewer analysed them. Nothing from that analysis is written to a spec file yet.

## PM answers to the analysis (2026-12-14)
1. Attempt marks (Foul, Pass, No mark) must NOT be hardcoded for every B3 event. They are set per sport or template.
2. Set scores are saved. Set wins decide the match, and the scores are also used in standings.
3. Ties: build a tie-break setup at Format level. The organizer lists steps in order, and the system follows them until the tie is settled. The last step can be "a person decides". A record of who decided, when and why is kept.
4. DNS, DNF, DQ and similar statuses differ by sport. Not universal.
   - Proposed middle path (awaiting PM decision): Sports Library keeps a master list of statuses, each with one fixed effect. Each sport or template picks which ones it uses. A Sports Library admin can add a new status and pick its effect from a short menu. This reverses the earlier "no admin-defined effects" advice.
5. The points table has "2 more metrics". PM has not said which two. Open question. If they are score difference and score for, they fit as long as every match score is saved.

## Open decisions still waiting on the PM
- Which two extra metrics in the points table.
- Accept the status middle path in point 4.
- Rebuild section 7 of module_tms_scoring_templates.md in a new spec file (recommended) or patch it.
- Remaining items from the 12-point list: Round Robin tie after the chain at a qualifying or medal place; walkover and DQ in Round Robin (no score, counts as played); Retired keeps partial score; play-off of 3+ as mini-leaderboard; Stage 1 frozen once any Stage 2 match is published; template copied onto the stage when it goes Active.

## What section 7 of module_tms_scoring_templates.md lacks
- Every attempt per athlete (B3).
- Score inside each set (B2).
- A record of how a tie was settled.
- A defined set of statuses, each with its effect.
- A saved snapshot of the standings and the rules used.
- Also stale: toss and fair play still in section 3; inline-only template setup in section 4; template frozen at Event Discipline instead of at the stage in section 5.

## Pending housekeeping
- Excel register B3 update not saved (file locked by Excel). Close Excel, then run from the TMS folder: `py -I "C:\Users\Tarun\AppData\Local\Temp\claude\s\883564110358\scratchpad\register_b3.py" "TMS Scoring Register.xlsx"`. Add the new decisions after that.
- Git: branch nutrition-frd-2026-12-02 is 5 commits ahead of origin. The push was blocked by the auto-mode check. Push manually with `git push origin nutrition-frd-2026-12-02`.
- Mark stale text as superseded in: scoring_templates, tiebreak_config, config_by_axis, consumer matrix, designer handoff (sections 1, 3, 5a, 6, 7), stage_architecture (toss gate), round_robin_edge_cases, format_field.
- Redraw the FigJam data flow (board F8DsBJkBHu7ItoDtKT7esB): remove fair play and toss, add Format-held tie rules, B3, and the tie record.
- Open design items: B6 mechanics, template Create entry (library vs tournament scope, permission, versioning), head-to-head scope, FF-O4 (Leaderboard as Stage 2).

## Related files
- Memory: D:\Khelo tech\tms_tie_decisions_2026-12-09.md
- Base44 B3 prompt: TMS\prompt_tms_template_b3_best_of_attempts_base44.md
- Designer handoff: TMS\module_tms_template_config_confirmed_axes_designer_handoff.md (section 9 = B3 locked)
- Register: TMS\TMS Scoring Register.xlsx
- Full earlier transcript: C:\Users\Tarun\.claude\projects\D--Khelo-tech-claude-context\15c32fca-52b9-49fd-9505-e8c0b1ff7be7.jsonl
