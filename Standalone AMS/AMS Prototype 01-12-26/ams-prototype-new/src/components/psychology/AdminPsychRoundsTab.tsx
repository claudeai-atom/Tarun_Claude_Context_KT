import { useState } from 'react';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { addDays, formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { ScreeningRound } from '../../types/ams';
import { Button } from '../ui/button';
import { Field, inputClass, SectionCard } from './PsychologyPrimitives';

/** Admin Rounds: roster rounds only (dates are metadata). Athlete-level rounds are never listed here. */
export function AdminPsychRoundsTab({ centreId }: { centreId: string }) {
  const { rosters, psychology, demoClock, psychCreateRound } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const centreRosters = rosters.filter((r) => (r.centreId ?? 'centre-main') === centreId);
  const [type, setType] = useState<'Induction' | 'Periodic'>('Induction');
  const [rosterId, setRosterId] = useState('');
  const [label, setLabel] = useState('');
  const [dueFrom, setDueFrom] = useState(today);
  const [closesOn, setClosesOn] = useState('');
  const [step2Mode, setStep2Mode] = useState<ScreeningRound['step2Mode']>('All');
  const [error, setError] = useState('');

  const rounds = psychology.rounds
    .filter((r) => 'rosterId' in r.target && centreRosters.some((x) => 'rosterId' in r.target && x.id === r.target.rosterId))
    .sort((a, b) => b.dueFrom.localeCompare(a.dueFrom));

  return (
    <div className="space-y-4">
      <SectionCard title="Create a round">
        <form
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!rosterId) return setError('Choose a roster.');
            if (!closesOn) return setError('Choose a close date.');
            const res = psychCreateRound({
              type,
              label,
              target: { rosterId },
              dueFrom,
              closesOn,
              step2Mode,
            });
            if (!res.ok) return setError(res.error ?? 'Could not create the round.');
            setError('');
            setLabel('');
            setClosesOn('');
            showActionToast(
              `Round created. Athletes see their own check-in; you see dates and counts only.${
                res.skipped?.length ? ' Some athletes were not included (assignment or supervision missing).' : ''
              }`,
              false
            );
          }}
        >
          <Field id="psy-round-type" label="Type" required>
            <select id="psy-round-type" className={inputClass} value={type} onChange={(e) => setType(e.target.value as 'Induction' | 'Periodic')}>
              <option value="Induction">Induction</option>
              <option value="Periodic">Periodic</option>
            </select>
          </Field>
          <Field id="psy-round-roster" label="Roster" required>
            <select id="psy-round-roster" className={inputClass} value={rosterId} onChange={(e) => setRosterId(e.target.value)}>
              <option value="">Choose a roster</option>
              {centreRosters.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="psy-round-label" label="Label (optional)">
            <input id="psy-round-label" className={inputClass} value={label} onChange={(e) => setLabel(e.target.value)} />
          </Field>
          <Field id="psy-round-mode" label="Step 2 questionnaires">
            <select
              id="psy-round-mode"
              className={inputClass}
              value={step2Mode}
              onChange={(e) => setStep2Mode(e.target.value as ScreeningRound['step2Mode'])}
            >
              <option value="All">All, sent together (default)</option>
              <option value="AfterPositiveAPSQ">Only after a positive APSQ</option>
            </select>
          </Field>
          <Field id="psy-round-start" label="Start date" required>
            <input id="psy-round-start" type="date" className={inputClass} value={dueFrom} onChange={(e) => setDueFrom(e.target.value)} />
          </Field>
          <Field id="psy-round-close" label="Close date" required helper="Check-ins not sent by then become Not completed. No reminder is sent.">
            <input id="psy-round-close" type="date" className={inputClass} value={closesOn} min={dueFrom} onChange={(e) => setClosesOn(e.target.value)} />
          </Field>
          {error && (
            <p className="text-sm font-medium text-slate-900 md:col-span-2 dark:text-slate-100">Fix: {error}</p>
          )}
          <div className="md:col-span-2">
            <Button type="submit" className="min-h-[44px]">
              Create round
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Rounds at this centre">
        {rounds.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            No rounds yet. Create one above to set the dates.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rounds.map((r) => (
              <RoundRow key={r.id} round={r} today={today} />
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

function RoundRow({ round, today }: { round: ScreeningRound; today: string }) {
  const { rosters, psychUpdateRoundDates } = useAmsStore();
  const [dueFrom, setDueFrom] = useState(round.dueFrom);
  const [closesOn, setClosesOn] = useState(round.closesOn || addDays(round.dueFrom, 14));
  const roster = 'rosterId' in round.target ? rosters.find((x) => 'rosterId' in round.target && x.id === round.target.rosterId) : undefined;
  const state = today < round.dueFrom ? 'Not started' : today > round.closesOn ? 'Closed' : 'Open';
  const dirty = dueFrom !== round.dueFrom || closesOn !== round.closesOn;
  return (
    <li className="grid grid-cols-1 gap-2 py-3 text-sm md:grid-cols-[minmax(0,1.5fr)_auto_auto_auto] md:items-end">
      <div>
        <div className="font-medium text-slate-900 dark:text-slate-100">{round.label}</div>
        <div className="text-xs text-slate-600 dark:text-slate-300">
          {round.type} · {roster?.name ?? 'Roster'} · {state} · {formatDateCompact(round.dueFrom)} to{' '}
          {formatDateCompact(round.closesOn)}
        </div>
      </div>
      <Field id={`${round.id}-start`} label="Start">
        <input id={`${round.id}-start`} type="date" className={inputClass} value={dueFrom} onChange={(e) => setDueFrom(e.target.value)} />
      </Field>
      <Field id={`${round.id}-close`} label="Close">
        <input id={`${round.id}-close`} type="date" className={inputClass} value={closesOn} min={dueFrom} onChange={(e) => setClosesOn(e.target.value)} />
      </Field>
      <Button
        type="button"
        variant="outline"
        className="min-h-[44px]"
        disabled={!dirty}
        onClick={() => {
          const res = psychUpdateRoundDates(round.id, dueFrom, closesOn);
          if (!res.ok) showErrorToast(res.error ?? 'Could not save dates.');
          else showActionToast('Dates saved. Athletes in this roster see the new dates.', false);
        }}
      >
        Save dates
      </Button>
    </li>
  );
}
