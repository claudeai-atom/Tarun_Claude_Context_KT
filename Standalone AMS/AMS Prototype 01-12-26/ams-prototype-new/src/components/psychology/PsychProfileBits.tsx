// Psychology additions to AthleteProfilePage (prompt 10 §8.1). Every check goes through psychologyRules.
import { Brain } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  canOpenSealedRecord,
  canReferToPsychology,
  canSeeSharedGoals,
  canSeeSupportStatus,
  hasOpenSupportCase,
  isAssignedPsychologist,
  supportCaseFor,
  supportLabelFor,
  supportViewerKind,
} from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete } from '../../types/ams';
import { LibraryEmptyState } from '../library/LibraryPrimitives';
import { InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { PsychReferralForm, SignsToLookFor } from './PsychReferralForm';
import { PsychScreeningSection } from './PsychScreeningSection';
import { PsychRiskSection } from './PsychRiskUi';
import { PsychGoalsSection, PsychNotesSection, PsychReadOnlyWellness } from './PsychCaseUi';
import {
  NextStepCard,
  PsychAccessLogList,
  PsychConfirmDialog,
  PsychStatusChip,
  SectionCard,
} from './PsychologyPrimitives';

function usePsychContext() {
  const s = useAmsStore();
  const user = s.users.find((u) => u.id === s.activeUserId);
  const { date: today } = parseClock(s.demoClock);
  return { ...s, user, today, viewer: { user, activeRole: s.activeRole } };
}

/**
 * PM decision (2026-12-03): the Psychology tab shows for anyone in the Psychologist role;
 * its content is gated inside by canOpenSealedRecord. Other roles never see the tab.
 */
export function useCanSeePsychologyTab(athlete: Athlete | undefined): boolean {
  const { activeRole } = usePsychContext();
  return Boolean(athlete) && activeRole === 'Psychologist';
}

/** Psychology tab body: sealed record for the assigned psychologist, or no access (E15, logged). */
export function PsychologyTabGate({ athlete }: { athlete: Athlete }) {
  const { viewer, psychology, rosters, today } = usePsychContext();
  return canOpenSealedRecord(viewer, athlete, psychology, rosters, today) ? (
    <PsychologyProfileTab athlete={athlete} />
  ) : (
    <PsychProfileAccessNotice athlete={athlete} />
  );
}

/** "Refer to psychology" button plus the support chip for the referrer / coach. */
export function PsychReferControl({ athlete }: { athlete: Athlete }) {
  const { activeRole, viewer, psychology, rosters, today, psychRefer } = usePsychContext();
  const [open, setOpen] = useState(false);
  const kind = supportViewerKind(viewer, athlete, psychology, rosters, today);
  const label =
    kind === 'Referrer' || kind === 'Coach' || kind === 'Psychologist'
      ? supportLabelFor(kind, supportCaseFor(psychology, athlete.id), psychology)
      : null;
  const canRefer = canReferToPsychology(activeRole) && athlete.status !== 'Deactivated';
  const merging = hasOpenSupportCase(psychology, athlete.id);
  if (!canRefer && !label) return null;

  return (
    <>
      {label && (
        <PsychStatusChip
          kind={label === 'Referral received' || label === 'New referral' || label === 'Referred' ? 'waiting' : 'confirmed'}
          label={label}
        />
      )}
      {canRefer && (
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          <Brain className="h-3.5 w-3.5" aria-hidden="true" />
          {merging ? 'Add to open referral' : 'Refer to psychology'}
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{merging ? 'Add to open referral' : 'Refer to psychology'}</DialogTitle>
            <DialogDescription>{athlete.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <InfoCallout word="Next">
              The athlete's psychologist gets your referral. You will see "Referral received", then "Referral seen". If you
              coach this athlete you also see their support status and any goals the psychologist shares. You never see
              answers or notes, and no reason is asked or shared.
            </InfoCallout>
            <SignsToLookFor />
            <PsychReferralForm
              mode="staff"
              merging={merging}
              onCancel={() => setOpen(false)}
              onSubmit={({ urgency, note }) => {
                const res = psychRefer({ athleteId: athlete.id, urgency, note });
                if (!res.ok) {
                  showErrorToast(res.error ?? 'Could not send the referral.');
                  return;
                }
                setOpen(false);
                showActionToast(
                  res.merged
                    ? 'A referral is already open; yours was added.'
                    : "Referral sent. You'll see when it has been seen.",
                  false
                );
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Coach view: support status and shared goals. No consent step (PM 2026-12-08): the roster coach always sees both. */
export function CoachPsychSupportBlock({ athlete }: { athlete: Athlete }) {
  const { activeRole, viewer, psychology, rosters, today } = usePsychContext();
  if (activeRole !== 'Coach') return null;
  const showStatus = canSeeSupportStatus(viewer, athlete, psychology, rosters, today);
  const showGoals = canSeeSharedGoals(viewer, athlete, psychology, rosters, today);
  const label = showStatus ? supportLabelFor('Coach', supportCaseFor(psychology, athlete.id), psychology) : null;
  const goals = showGoals ? psychology.goals.filter((g) => g.athleteId === athlete.id && !g.withdrawnAt) : [];
  if (!label && !showGoals) return null;
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      {label && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-900 dark:text-slate-100">
          <span className="font-medium">Psychology support:</span>
          <PsychStatusChip kind={label === 'Referred' ? 'waiting' : 'confirmed'} label={label} />
        </div>
      )}
      {showGoals && (
        <div>
          <h3 className="mb-1 text-sm font-semibold text-slate-900 dark:text-slate-100">Goals shared by the psychologist</h3>
          {goals.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">No goals shared yet.</p>
          ) : (
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800 dark:text-slate-100">
              {goals.map((g) => (
                <li key={g.id}>{g.text}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * Psychologist without the sealed record: unassigned → no access (logged, E15).
 */
export function PsychProfileAccessNotice({ athlete }: { athlete: Athlete }) {
  const { activeRole, user, viewer, psychology, rosters, today, psychLogAccess } = usePsychContext();
  const isPsych = activeRole === 'Psychologist' && Boolean(user);
  const sealed = canOpenSealedRecord(viewer, athlete, psychology, rosters, today);
  const assigned = Boolean(user && isAssignedPsychologist(psychology, user.id, athlete, rosters, today));
  const denied = isPsych && !sealed && !assigned;

  useEffect(() => {
    if (denied) psychLogAccess(athlete.id, 'Denied');
    // Log once per open of this athlete.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [denied, athlete.id]);

  if (!isPsych || sealed) return null;
  if (denied) {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="You don't have access to this record"
        description="You are not the assigned psychologist for this athlete. This attempt is logged."
      />
    );
  }
  return null;
}

/** Psychology tab: sealed record (support status, referrals, risk, screening, notes, goals, access log). */
export function PsychologyProfileTab({ athlete }: { athlete: Athlete }) {
  const {
    users,
    psychology,
    psychLogAccess,
    psychMarkSeen,
    psychSetSupportState,
  } = usePsychContext();
  const [closeOpen, setCloseOpen] = useState(false);

  useEffect(() => {
    psychLogAccess(athlete.id, 'Record');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [athlete.id]);

  const sc = supportCaseFor(psychology, athlete.id);
  const label = supportLabelFor('Psychologist', sc, psychology);
  const referrals = psychology.referrals
    .filter((r) => sc.referralIds.includes(r.id))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const log = psychology.accessLog.filter((e) => e.athleteId === athlete.id);
  const nameOf = (id: string) => users.find((u) => u.id === id)?.name ?? 'Unknown';
  const openFlag = psychology.riskFlags.find((f) => f.athleteId === athlete.id && !f.closedByRiskRecordId);
  const submittedRounds = [
    ...new Set(
      psychology.responses.filter((r) => r.athleteId === athlete.id && r.state === 'Submitted').map((r) => r.roundId)
    ),
  ];
  const toReview = submittedRounds.some(
    (rid) => !psychology.routings.some((x) => x.athleteId === athlete.id && x.roundId === rid)
  );
  const everScreened = psychology.responses.some((r) => r.athleteId === athlete.id);
  const next = openFlag
    ? {
        title: 'Deal with the open risk flag first',
        body: 'Open it in the Risk section below, then write the risk record. The record holds actions and contacts only, no clinical text.',
        after: 'Writing the risk record closes the flag. Unopened flags go to the Safeguarding Lead(s) after 4 h.',
      }
    : sc.state === 'Referred'
      ? {
          title: 'Mark the referral as seen',
          body: 'Read the referral below. Marking it seen tells the referrer only "Referral seen".',
          after: 'Then mark support in place when you start working with the athlete, or close the case.',
        }
      : toReview
        ? {
            title: 'Review the submitted check-in',
            body: 'Scroll to Screening. Look at the bands for each questionnaire and choose a route.',
            after: 'Step 3a: set a re-check date. Step 3b: open the clinical assessment or record the external referral.',
          }
        : sc.state === 'Seen'
          ? {
              title: 'Start support or close the case',
              body: 'Mark support in place when you begin sessions with the athlete.',
              after: "The athlete and their coach see 'Support in place'. Never what you talk about.",
            }
          : sc.state === 'Support in place'
            ? {
                title: 'Support in place',
                body: 'Add case notes after each session and share goals or results only when it helps the athlete.',
                after: 'Close the case when support ends. Records stay sealed.',
              }
            : !everScreened
              ? {
                  title: 'Send the first check-in',
                  body: 'Use Screening below to send the questionnaire to the athlete, or fill it with them as an interview.',
                  after: 'When the athlete submits, it shows here and in your queue under To review.',
                }
              : {
                  title: 'Nothing open for this athlete',
                  body: 'Their check-ins are reviewed and there is no open support case.',
                  after: 'Re-checks you set will appear in your queue on their date.',
                  waiting: true,
                };

  return (
    <div className="space-y-4">
      <NextStepCard
        {...next}
        action={
          sc.state === 'Referred' && !openFlag ? (
            <Button
              type="button"
              className="min-h-[44px]"
              onClick={() => {
                const res = psychMarkSeen(athlete.id);
                if (!res.ok) showErrorToast(res.error ?? 'Could not mark seen.');
                else showActionToast('Marked seen. The referrer sees only "Referral seen".', false);
              }}
            >
              Mark seen
            </Button>
          ) : undefined
        }
      />
      <SectionCard
        title="Support"
        action={label ? <PsychStatusChip kind={sc.state === 'Referred' ? 'waiting' : 'confirmed'} label={label} /> : undefined}
      >
        <div className="space-y-3 text-sm">
          {sc.state === 'None' && (
            <p className="text-slate-700 dark:text-slate-200">No open support case.</p>
          )}
          {referrals.length > 0 && (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {referrals.map((r) => (
                <li key={r.id} className="space-y-0.5 py-2">
                  <div className="flex flex-wrap items-center gap-2 text-slate-900 dark:text-slate-100">
                    <span className="font-medium">
                      {r.isSelf ? 'Asked to talk (self)' : `${nameOf(r.referrerId)} (${r.referrerRole})`}
                    </span>
                    <PsychStatusChip kind={r.urgency === 'Soon' ? 'needs-action' : 'waiting'} label={r.urgency} />
                    <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {r.createdAt.replace('T', ' ')}
                    </span>
                  </div>
                  {r.note && <p className="text-slate-700 dark:text-slate-200">{r.note}</p>}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            {sc.state === 'Referred' && (
              <Button
                type="button"
                className="min-h-[44px]"
                onClick={() => {
                  const res = psychMarkSeen(athlete.id);
                  if (!res.ok) showErrorToast(res.error ?? 'Could not mark seen.');
                  else showActionToast('Marked seen. The referrer sees only "Referral seen".', false);
                }}
              >
                Mark seen
              </Button>
            )}
            {sc.state === 'Seen' && (
              <Button
                type="button"
                className="min-h-[44px]"
                onClick={() => {
                  const res = psychSetSupportState(athlete.id, 'Support in place');
                  if (!res.ok) showErrorToast(res.error ?? 'Could not save.');
                  else
                    showActionToast(
                      'Support in place. The athlete and their coach see this status only.',
                      false
                    );
                }}
              >
                Mark support in place
              </Button>
            )}
            {(sc.state === 'Seen' || sc.state === 'Support in place') && (
              <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setCloseOpen(true)}>
                Close case
              </Button>
            )}
          </div>
        </div>
      </SectionCard>

      <PsychRiskSection athlete={athlete} />

      <PsychScreeningSection athlete={athlete} />

      <PsychNotesSection athlete={athlete} />

      <PsychGoalsSection athlete={athlete} />

      <PsychReadOnlyWellness athlete={athlete} />

      <SectionCard title="Who opened this record">
        <PsychAccessLogList entries={log} />
      </SectionCard>

      <PsychConfirmDialog
        open={closeOpen}
        onOpenChange={setCloseOpen}
        title="Close this support case?"
        body="Everyone who can see the status will see Closed. Records are kept."
        confirmLabel="Close case"
        keepLabel="Keep open"
        onConfirm={() => {
          const res = psychSetSupportState(athlete.id, 'Closed');
          setCloseOpen(false);
          if (!res.ok) showErrorToast(res.error ?? 'Could not close the case.');
          else showActionToast('Case closed. The athlete and their coach see Closed.', false);
        }}
      />
    </div>
  );
}
