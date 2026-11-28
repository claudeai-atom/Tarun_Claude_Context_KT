# Workbook setup — formulas, validation, conditional formatting

Import each CSV as its own sheet, keep the sheet names (`Intake`, `Master_Backlog`,
`Capacity_Ledger`, `Module_Allocation`, `Risk_Register`, `Dependency_Map`,
`Swap_Log`, `Decision_Log`). Seed rows are examples — replace them, don't build on them.

## Master_Backlog

Priority Score (col K), row 2 down:

    =IF(J2=0,"",ROUND((G2+H2+I2)/J2,1))

Rank the sheet by Hard Date first, then Priority Score descending:

    Sort: L (Hard Date? Y first) -> M (Hard Date ascending) -> K (Score descending)

Churn flag — conditional formatting on col T (Times Reprioritised):

    T2 >= 3   -> red fill    (raise an R1 Priority-conflict risk)
    T2 = 2    -> amber fill

Data validation:
- G,H,I (Business Value / Time Criticality / Risk Reduction): whole number 1-10
- L (Hard Date?): list Y,N
- N (Status): list  Queued, Ranked, Committed, In Progress, Blocked, Parked, Done, Rejected
- D (Type): list  Feature, Spec/PRD, Decision, Rework, Support, Vision/Later

## Capacity_Ledger

    I2 (Net Capacity)      =F2-G2-H2
    K2 (Buffer days)       =ROUND(I2*J2/100,1)
    L2 (Allocatable)       =I2-K2
    O2 (Utilisation %)     =IF(I2=0,"",ROUND((M2+N2)/I2*100,0))
    P2 (Buffer Remaining)  =MAX(0,K2-N2)
    Q2 (Flag)              =IF(O2="","",IF(O2>100,"OVER",IF(O2>=95,"AT RISK","OK")))

Conditional formatting on Q: OVER = red, AT RISK = amber, OK = green.
`OVER` means new work is frozen for that PO until a row exists in Swap_Log.

Buffer % is the policy dial. Start at 20. If unplanned work keeps exceeding it,
that is evidence for leadership that intake volume — not PO performance — is the problem.

## Risk_Register

    Severity (col I)  =H2*I2      (Likelihood x Impact, each 1-5)

Exposure Tier (col J):

    =IF(I2>=20,"Critical",IF(I2>=15,"High",IF(I2>=8,"Medium","Low")))

Review cadence by tier — set Next Review accordingly:
Critical = weekly, High = fortnightly, Medium = monthly, Low = at cycle close.

Overdue flag — conditional formatting on Next Review:

    =AND($R2<>"Closed", $S2<TODAY())   -> red

Data validation:
- Risk Class: list  R1 Priority conflict, R2 Capacity overcommitment,
  R3 Key-person unavailability, R4 Cross-module dependency, R5 Decision latency,
  R6 Scope creep, R7 Quality debt
- Response Strategy: list  Avoid, Mitigate, Transfer, Accept
- Status: list  Open, In Progress, Monitoring, Closed, Realised

## Dependency_Map

    Slack (col L)  =Needed By - Upstream Committed Date, in days
                   =K2-J2
    Status (col M) =IF(L2<0,"AT RISK",IF(L2<=3,"WATCH","OK"))

Negative slack means the downstream module is already planning against a date
the upstream item will not meet. That is the condition that must reach the
weekly sync before anyone commits the cycle.

## Decision_Log

    Days Open (col I)  =IF(H2="",TODAY()-B2,H2-B2)

Conditional formatting: Days Open > 10 and Date Decided blank -> red, and raise
an R5 risk against every item in Blocked Items.

## Cross-sheet integrity

Keep these one-way lookups so nothing drifts:
- Master_Backlog.Linked Risk ID  -> Risk_Register.Risk ID
- Dependency_Map upstream/downstream IDs -> Master_Backlog.Backlog ID
- Swap_Log added/displaced IDs -> Master_Backlog.Backlog ID

A weekly integrity check worth running: every Master_Backlog row with
Status = Blocked should have either a Decision_Log row or a Dependency_Map row.
If it has neither, nobody owns unblocking it.
