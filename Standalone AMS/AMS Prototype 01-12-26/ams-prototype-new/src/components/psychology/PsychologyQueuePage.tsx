// Psychologist queue (prompt 10 §6.4): fixed section order, oldest first, one action per row.
import { ChevronDown, ChevronRight, Pin } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  canStartScreeningAtCentre,
  centreReadiness,
  isAssignedPsychologist,
  psychAgeGroup,
  psychAssignmentStatus,
  PSYCH_QUEUE_SECTIONS,
  psychQueueFor,
  type PsychQueueRow,
  type PsychQueueSectionKey,
  type ScreeningGate,
} from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import { LibraryEmptyState, PageHeader } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { type JourneyStep, JourneySteps, NextStepCard, PsychStatusChip, SectionCard } from './PsychologyPrimitives';
import { PsychInterviewDialog, PsychStartRoundDialog } from './PsychRoundDialogs';
import { RiskRecordDialog } from './PsychRiskUi';
import type { ScreeningRound } from '../../types/ams';

const ACTION_LABEL: Record<PsychQueueSectionKey, string> = {
  risk: 'Open',
  referrals: 'Mark seen',
  review: 'Review',
  ready: 'Send to athlete',
  recheck: 'Send re-check',
  event: 'Send check-in',
};

/** Rows that start a round for one athlete. */
const ROUND_TYPE: Partial<Record<PsychQueueSectionKey, ScreeningRound['type']>> = {
  ready: 'Induction',
  recheck: 'Periodic',
  event: 'Event',
};

/** Next-step card copy per section: what to do, why, and what happens after. */
const NEXT_TITLE: Record<PsychQueueSectionKey, (name: string) => string> = {
  risk: (n) => `Open the risk flag for ${n}`,
  referrals: (n) => `New referral for ${n}`,
  review: (n) => `Review ${n}'s check-in`,
  ready: (n) => `Send ${n} their first check-in`,
  recheck: (n) => `Re-check due for ${n}`,
  event: (n) => `Consider a check-in for ${n}`,
};
const NEXT_BODY: Record<PsychQueueSectionKey, string> = {
  risk: 'Risk flags always come first. Opening the flag stops the 4 h timer.',
  referrals: 'Someone asked for psychology support. The referrer only ever sees "Received" or "Seen".',
  review: 'Look at the bands, then choose a route: no further action, Step 3a (brief support and re-check) or Step 3b (clinical assessment).',
  ready: 'Send the questionnaire to their phone, or fill it with them as an interview.',
  recheck: 'The re-check date you set has arrived.',
  event: 'Something happened recently (for example a new injury). No detail is shared with you.',
};
const NEXT_AFTER: Record<PsychQueueSectionKey, string> = {
  risk: 'Write the risk record to close the flag. If it is not opened within 4 h, the Safeguarding Lead(s) are told.',
  referrals: 'The referrer sees "Referral seen". Then open the record to mark support in place or close the case.',
  review: 'For 3a you set a re-check date. For 3b you open the assessment or record the external referral.',
  ready: 'The athlete gets "A check-in is ready". When they submit, it moves to To review.',
  recheck: 'The athlete gets a new check-in. When they submit, it moves to To review.',
  event: 'Send a check-in, or choose Not now to hide this prompt.',
};

function waitingLabel(since: string): string {
  const date = formatDateCompact(since.slice(0, 10));
  return since.length > 10 ? `Waiting since ${date}, ${since.slice(11, 16)}` : `Waiting since ${date}`;
}

export function PsychologyQueuePage() {
  const {
    activeRole,
    activeUserId,
    demoClock,
    athletes,
    rosters,
    cases,
    centres,
    psychology,
    openAthleteProfile,
    psychMarkSeen,
    psychOpenRiskFlag,
    psychDismissEventPrompt,
    psychRemindAdmin,
    setNav,
  } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const [collapsed, setCollapsed] = useState<Partial<Record<PsychQueueSectionKey, boolean>>>({});
  const [starting, setStarting] = useState<{ row: PsychQueueRow; mode: 'Self' | 'Interview' } | null>(null);
  const [interview, setInterview] = useState<{ athleteId: string; roundId: string } | null>(null);
  const [recordFlag, setRecordFlag] = useState<{ flagId: string; athleteId: string } | null>(null);

  const queue = useMemo(
    () => psychQueueFor({ psychology, psychologistId: activeUserId, athletes, rosters, cases, today }),
    [psychology, activeUserId, athletes, rosters, cases, today]
  );

  // Readiness per centre the Psychologist covers.
  const gates = useMemo(() => {
    const centreIds = new Set(
      Object.values(queue)
        .flat()
        .map((r) => r.centreId)
    );
    for (const a of psychology.assignments.filter((x) => x.psychologistId === activeUserId)) {
      if ('rosterId' in a.target) {
        const rid = a.target.rosterId;
        centreIds.add(rosters.find((r) => r.id === rid)?.centreId ?? 'centre-main');
      }
    }
    const out: Record<string, { name: string; gate: ScreeningGate }> = {};
    for (const id of centreIds) {
      const centre = centres.find((c) => c.id === id);
      if (!centre) continue;
      out[id] = {
        name: centre.name,
        gate: canStartScreeningAtCentre(centreReadiness(centre, psychology, rosters, athletes, today)),
      };
    }
    return out;
  }, [queue, psychology, activeUserId, rosters, centres, athletes, today]);

  if (activeRole !== 'Psychologist') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Psychologists have a psychology queue."
      />
    );
  }

  const blockedCentres = Object.entries(gates).filter(([, g]) => !g.gate.allowed);
  const total = Object.values(queue).reduce((n, rows) => n + rows.length, 0);
  const myAssignments = psychology.assignments.filter(
    (a) => a.psychologistId === activeUserId && psychAssignmentStatus(a, today) !== 'Ended'
  );
  const myAthletes = athletes.filter(
    (a) => a.status !== 'Deactivated' && isAssignedPsychologist(psychology, activeUserId, a, rosters, today)
  );
  const coverLabel = myAssignments
    .map((a) =>
      'rosterId' in a.target
        ? rosters.find((r) => r.id === (a.target as { rosterId: string }).rosterId)?.name
        : athletes.find((x) => x.id === (a.target as { athleteId: string }).athleteId)?.name
    )
    .filter(Boolean)
    .join(', ');
  // The first row in the fixed section order is the next step (risk first, then referrals...).
  const topSection = PSYCH_QUEUE_SECTIONS.find(({ key, screening }) =>
    queue[key].some((row) => !(screening && gates[row.centreId] && !gates[row.centreId].gate.allowed))
  );
  const topRow = topSection
    ? queue[topSection.key].find(
        (row) => !(topSection.screening && gates[row.centreId] && !gates[row.centreId].gate.allowed)
      )
    : undefined;
  const topAthlete = topRow ? athletes.find((a) => a.id === topRow.athleteId) : undefined;
  const count = (k: PsychQueueSectionKey) => queue[k].length;
  const openSupport = psychology.supportCases.filter(
    (c) => (c.state === 'Seen' || c.state === 'Support in place') && myAthletes.some((a) => a.id === c.athleteId)
  ).length;
  const stage = (label: string, n: number, word: string, owner: string): JourneyStep => ({
    label,
    state: n > 0 ? 'current' : 'todo',
    status: n > 0 ? `${n} ${word}` : `None ${word}`,
    owner,
  });
  const remindAdmin = () => {
    psychRemindAdmin();
    showActionToast('Admin reminded. The message has no names or details.', false);
  };

  const runAction = (row: PsychQueueRow) => {
    switch (row.section) {
      case 'risk': {
        if (row.flagState === 'Raised' || row.flagState === 'Escalated') {
          // "Open" sets openedByPsychAt (stops the 4 h timer); the flag stays pinned until recorded.
          const res = psychOpenRiskFlag(row.flagId!);
          if (!res.ok) return showErrorToast(res.error ?? 'Could not open the flag.');
          showActionToast('Flag opened. Write the risk record when ready; it stays pinned until then.', false);
          return;
        }
        setRecordFlag({ flagId: row.flagId!, athleteId: row.athleteId });
        return;
      }
      case 'referrals': {
        const res = psychMarkSeen(row.athleteId);
        if (!res.ok) return showErrorToast(res.error ?? 'Could not mark seen.');
        showActionToast('Marked seen. The referrer sees only "Referral seen".', false);
        return;
      }
      case 'review':
        openAthleteProfile(row.athleteId, 'psychology');
        return;
      default:
        setStarting({ row, mode: 'Self' });
        return;
    }
  };
  const startingAthlete = starting ? athletes.find((a) => a.id === starting.row.athleteId) : undefined;
  const interviewAthlete = interview ? athletes.find((a) => a.id === interview.athleteId) : undefined;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <PageHeader
        title="Psychology queue"
        subtitle={
          myAssignments.length > 0
            ? `You cover ${coverLabel} (${myAthletes.length} ${myAthletes.length === 1 ? 'athlete' : 'athletes'}). Risk flags first, then oldest first in each section.`
            : 'What needs you now, oldest first in each section.'
        }
      />

      {myAssignments.length === 0 ? (
        <NextStepCard
          waiting
          title="You are not assigned to any athletes yet"
          body="Admin assigns psychologists to a roster or an athlete in Psychology set-up. Until then you cannot see or screen anyone."
          after="Once you are assigned, your athletes appear here under Ready to screen. You can start working with them straight away."
          action={
            <Button type="button" variant="outline" className="min-h-[44px]" onClick={remindAdmin}>
              Remind Admin
            </Button>
          }
        />
      ) : topRow && topSection && topAthlete ? (
        <NextStepCard
          title={NEXT_TITLE[topSection.key](topAthlete.name)}
          body={NEXT_BODY[topSection.key]}
          after={NEXT_AFTER[topSection.key]}
          action={
            <Button
              type="button"
              className="min-h-[44px]"
              onClick={() => runAction(topRow)}
            >
              {topSection.key === 'risk' && topRow.flagState !== 'Raised' && topRow.flagState !== 'Escalated'
                ? 'Write risk record'
                : ACTION_LABEL[topSection.key]}
            </Button>
          }
          secondaryAction={
            topSection.key === 'ready' || topSection.key === 'recheck' || topSection.key === 'event' ? (
              <Button type="button" variant="ghost" className="min-h-[44px]" onClick={() => setNav('psychology-tests')}>
                See the questionnaires
              </Button>
            ) : undefined
          }
        />
      ) : blockedCentres.length > 0 ? (
        <NextStepCard
          waiting
          title="Screening is paused until Admin finishes set-up"
          body={`Missing: ${blockedCentres.map(([, g]) => g.gate.missing.join(', ')).join('; ')}.`}
          after="As soon as Admin adds it, your athletes can be screened. Risk flags and referrals keep working meanwhile."
          action={
            <Button type="button" variant="outline" className="min-h-[44px]" onClick={remindAdmin}>
              Remind Admin
            </Button>
          }
        />
      ) : (
        <NextStepCard
          waiting
          title="Nothing needs you right now"
          body="Every athlete you cover is either waiting for their own next step or has been reviewed."
          after="New referrals, submitted check-ins, re-check dates and risk flags appear here automatically."
        />
      )}

      {myAssignments.length > 0 && (
        <JourneySteps
          label="Where your athletes are"
          steps={[
            stage('Screen', count('ready') + count('recheck') + count('event'), 'to send', 'You'),
            stage('Review', count('review'), 'submitted', 'You'),
            stage('Support', openSupport, 'open', 'You'),
          ]}
        />
      )}

      {blockedCentres.map(([id, { name, gate }]) => (
        <SectionCard key={id} title={`${name}: centre not ready`}>
          <div className="space-y-3 text-sm text-slate-800 dark:text-slate-100">
            <p className="font-medium">Screening blocked: {gate.missing.join(', ')}</p>
            {gate.warnings.length > 0 && (
              <ul className="list-disc pl-5 text-slate-700 dark:text-slate-200">
                {gate.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
            <p className="text-slate-700 dark:text-slate-200">
              Screening sections are paused for athletes at this centre. Risk flags and referrals still work.
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-[44px]"
              onClick={remindAdmin}
            >
              Remind Admin
            </Button>
          </div>
        </SectionCard>
      ))}

      {myAssignments.length === 0 ? null : total === 0 ? (
        <LibraryEmptyState
          variant="nothing-yet"
          title="Your queue is empty"
          description="Nothing is waiting. New referrals, check-ins and flags will show here."
        />
      ) : (
        PSYCH_QUEUE_SECTIONS.map(({ key, title, screening }) => {
          const rows = queue[key];
          const pinned = key === 'risk';
          if (rows.length === 0 && pinned) return null;
          const isCollapsed = !pinned && collapsed[key];
          return (
            <section
              key={key}
              aria-labelledby={`psy-q-${key}`}
              className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <header className="flex items-center justify-between gap-2 px-4 py-3">
                {pinned ? (
                  <h2 id={`psy-q-${key}`} className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                    <Pin className="h-4 w-4" aria-hidden="true" />
                    {title}
                  </h2>
                ) : (
                  <button
                    type="button"
                    id={`psy-q-${key}`}
                    aria-expanded={!isCollapsed}
                    onClick={() => setCollapsed((c) => ({ ...c, [key]: !c[key] }))}
                    className="flex min-h-[44px] cursor-pointer items-center gap-2 text-base font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-100"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                    {title}
                  </button>
                )}
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {rows.length} {rows.length === 1 ? 'item' : 'items'}
                </span>
              </header>
              {!isCollapsed && (
                <div className="border-t border-slate-100 dark:border-slate-800">
                  {rows.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">Nothing here.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {rows.map((row) => {
                        const athlete = athletes.find((a) => a.id === row.athleteId)!;
                        const roster = rosters.find((r) => r.id === athlete.rosterId);
                        const blocked = screening && gates[row.centreId] && !gates[row.centreId].gate.allowed;
                        const label =
                          key === 'risk' && row.flagState !== 'Raised' && row.flagState !== 'Escalated'
                            ? 'Write risk record'
                            : ACTION_LABEL[key];
                        return (
                          <li
                            key={`${key}-${row.athleteId}-${row.flagId ?? row.roundId ?? row.eventKey ?? ''}`}
                            className="grid grid-cols-1 gap-2 px-4 py-3 text-sm md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-center"
                          >
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => openAthleteProfile(row.athleteId, 'psychology')}
                                className="cursor-pointer text-left font-medium text-slate-900 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-100"
                              >
                                {athlete.name}
                              </button>
                              <div className="text-xs text-slate-600 dark:text-slate-300">
                                {roster?.name ?? 'No roster'} · {psychAgeGroup(athlete, today)}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-slate-900 dark:text-slate-100">{row.item}</span>
                              {row.urgency && (
                                <PsychStatusChip
                                  kind={row.urgency === 'Soon' ? 'needs-action' : 'waiting'}
                                  label={row.urgency}
                                />
                              )}
                              {row.flagState && <PsychStatusChip kind="needs-action" label={row.flagState} />}
                            </div>
                            <div className="text-xs text-slate-700 dark:text-slate-200">
                              {waitingLabel(row.waitingSince)}
                              {blocked && (
                                <div className="font-medium">Screening blocked at {gates[row.centreId].name}</div>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2 md:justify-end">
                              <Button
                                type="button"
                                size="sm"
                                variant={key === 'risk' ? 'default' : 'outline'}
                                className="min-h-[44px]"
                                disabled={Boolean(blocked)}
                                onClick={() => runAction(row)}
                              >
                                {label}
                              </Button>
                              {key === 'ready' && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="min-h-[44px]"
                                  disabled={Boolean(blocked)}
                                  onClick={() => setStarting({ row, mode: 'Interview' })}
                                >
                                  Fill as interview
                                </Button>
                              )}
                              {key === 'event' && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="min-h-[44px]"
                                  disabled={Boolean(blocked)}
                                  onClick={() => {
                                    const res = psychDismissEventPrompt(row.eventKey!);
                                    if (!res.ok) showErrorToast(res.error ?? 'Could not save.');
                                    else showActionToast('Hidden from your queue. Only you see this.', false);
                                  }}
                                >
                                  Not now
                                </Button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </section>
          );
        })
      )}

      {starting && startingAthlete && (
        <PsychStartRoundDialog
          key={`${starting.row.athleteId}-${starting.mode}-${starting.row.section}`}
          athlete={startingAthlete}
          type={ROUND_TYPE[starting.row.section] ?? 'Event'}
          mode={starting.mode}
          open
          onOpenChange={(o) => !o && setStarting(null)}
          onCreated={(roundId) => {
            const row = starting.row;
            if (row.section === 'event' && row.eventKey) psychDismissEventPrompt(row.eventKey);
            if (starting.mode === 'Interview') setInterview({ athleteId: row.athleteId, roundId });
            setStarting(null);
          }}
        />
      )}
      {recordFlag && (() => {
        const flag = psychology.riskFlags.find((f) => f.id === recordFlag.flagId) ?? null;
        const ath = athletes.find((a) => a.id === recordFlag.athleteId);
        return ath ? (
          <RiskRecordDialog key={recordFlag.flagId} flag={flag} athlete={ath} onClose={() => setRecordFlag(null)} />
        ) : null;
      })()}
      {interviewAthlete && (
        <PsychInterviewDialog
          athlete={interviewAthlete}
          roundId={interview?.roundId ?? null}
          onClose={() => setInterview(null)}
        />
      )}
    </div>
  );
}
