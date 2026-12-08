// Psychologist: start a round for one athlete (Self or Interview), name a supervisor, fill as interview.
import { useState } from 'react';
import {
  activeInstrumentVersion,
  canRunStep12,
  canStartScreeningAtCentre,
  centreIdForAthlete,
  centreReadiness,
  screeningBlockedMessage,
  screeningSetFor,
  validClinicalUserIds,
  YOUTH_SET_BANNER,
} from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { addDays, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete, InstrumentCode, ScreeningRound } from '../../types/ams';
import { InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Field, inputClass } from './PsychologyPrimitives';
import { PsychScreeningForm } from './PsychScreeningForm';
import { RiskRecordDialog } from './PsychRiskUi';

/** "Name a supervising clinician first": internal Clinical user, or external name + registration number. */
export function SupervisionPicker({ athleteId, onSaved }: { athleteId: string; onSaved?: () => void }) {
  const { psychology, users, activeUserId, demoClock, psychSetSupervision } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const internal = validClinicalUserIds(psychology, today).filter((id) => id !== activeUserId);
  const [kind, setKind] = useState<'internal' | 'external'>(internal.length ? 'internal' : 'external');
  const [userId, setUserId] = useState(internal[0] ?? '');
  const [name, setName] = useState('');
  const [reg, setReg] = useState('');
  const [error, setError] = useState('');

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="sr-only">Supervisor type</legend>
        <label className="flex min-h-[44px] items-center gap-2">
          <input type="radio" checked={kind === 'internal'} disabled={!internal.length} onChange={() => setKind('internal')} />
          Clinical psychologist here
        </label>
        <label className="flex min-h-[44px] items-center gap-2">
          <input type="radio" checked={kind === 'external'} onChange={() => setKind('external')} />
          External clinician
        </label>
      </fieldset>
      {kind === 'internal' ? (
        <Field id={`sup-${athleteId}-user`} label="Supervising clinician" required>
          <select id={`sup-${athleteId}-user`} className={inputClass} value={userId} onChange={(e) => setUserId(e.target.value)}>
            {internal.map((id) => (
              <option key={id} value={id}>
                {users.find((u) => u.id === id)?.name ?? id}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field id={`sup-${athleteId}-name`} label="Clinician name" required>
            <input id={`sup-${athleteId}-name`} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field id={`sup-${athleteId}-reg`} label="Registration number" required helper="The system cannot verify registration numbers">
            <input id={`sup-${athleteId}-reg`} className={inputClass} value={reg} onChange={(e) => setReg(e.target.value)} />
          </Field>
        </div>
      )}
      {error && <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Fix: {error}</p>}
      <Button
        type="button"
        variant="outline"
        className="min-h-[44px]"
        onClick={() => {
          const res = psychSetSupervision(
            athleteId,
            kind === 'internal' ? { userId } : { externalName: name, registrationNo: reg }
          );
          if (!res.ok) return setError(res.error ?? 'Could not save.');
          setError('');
          showActionToast('Supervisor named. Only the psychology team sees this.', false);
          onSaved?.();
        }}
      >
        Save supervisor
      </Button>
    </div>
  );
}

const TYPE_TITLE: Record<ScreeningRound['type'], string> = {
  Induction: 'Induction screening',
  Periodic: 'Re-check',
  Event: 'Check-in',
};

export function PsychStartRoundDialog({
  athlete,
  type,
  mode,
  open,
  onOpenChange,
  onCreated,
}: {
  athlete: Athlete;
  type: ScreeningRound['type'];
  mode: 'Self' | 'Interview';
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated?: (roundId: string) => void;
}) {
  const { psychology, rosters, athletes, centres, activeUserId, demoClock, psychCreateRound } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const set = screeningSetFor(athlete, today);
  const [extra, setExtra] = useState<InstrumentCode[]>([]);
  const [step2Mode, setStep2Mode] = useState<ScreeningRound['step2Mode']>('All');
  const [dueFrom, setDueFrom] = useState(today);
  const [closesOn, setClosesOn] = useState(addDays(today, 14));
  const [error, setError] = useState('');

  const centre = centres.find((c) => c.id === centreIdForAthlete(athlete, rosters));
  const gate = centre
    ? canStartScreeningAtCentre(centreReadiness(centre, psychology, rosters, athletes, today))
    : { allowed: true, missing: [], warnings: [] };
  const supervised = canRunStep12(psychology, activeUserId, athlete.id, today);
  const codes = [...set.codes, ...extra];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{TYPE_TITLE[type]}</DialogTitle>
          <DialogDescription>
            {athlete.name} · {mode === 'Self' ? 'Sent to the athlete' : 'You fill it with the athlete'}
          </DialogDescription>
        </DialogHeader>
        {!gate.allowed ? (
          <InfoCallout word="Blocked">{screeningBlockedMessage(gate)}</InfoCallout>
        ) : !supervised ? (
          <div className="space-y-3">
            <InfoCallout word="Blocked">Name a supervising clinician first</InfoCallout>
            <SupervisionPicker athleteId={athlete.id} />
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const res = psychCreateRound({
                type,
                label: `${TYPE_TITLE[type]} (${athlete.name.split(' ')[0]})`,
                target: { athleteId: athlete.id },
                dueFrom,
                closesOn,
                step2Mode,
                extraCodes: extra,
                mode,
              });
              if (!res.ok || !res.roundId) return setError(res.error ?? 'Could not start.');
              setError('');
              onOpenChange(false);
              if (mode === 'Self')
                showActionToast(`Sent. Only ${athlete.name} and the psychology team can see the answers.`, false);
              onCreated?.(res.roundId);
            }}
          >
            {set.youth && <InfoCallout word="Note">{YOUTH_SET_BANNER}</InfoCallout>}
            <div>
              <p className="mb-1 text-sm font-medium text-slate-900 dark:text-slate-100">Questionnaires</p>
              <ul className="list-disc pl-5 text-sm text-slate-800 dark:text-slate-100">
                {codes.map((c) => (
                  <li key={c}>{activeInstrumentVersion(psychology.instruments, c)?.name ?? c}</li>
                ))}
              </ul>
              {set.optional.length > 0 && (
                <fieldset className="mt-2 space-y-1">
                  <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">Optional for under-16s</legend>
                  {set.optional.map((c) => (
                    <label key={c} className="flex min-h-[44px] items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={extra.includes(c)}
                        onChange={(e) => setExtra((x) => (e.target.checked ? [...x, c] : x.filter((y) => y !== c)))}
                      />
                      Add {activeInstrumentVersion(psychology.instruments, c)?.name ?? c}
                    </label>
                  ))}
                </fieldset>
              )}
            </div>
            {set.codes.includes('APSQ') && (
              <Field id="psy-start-mode" label="Step 2 questionnaires">
                <select
                  id="psy-start-mode"
                  className={inputClass}
                  value={step2Mode}
                  onChange={(e) => setStep2Mode(e.target.value as ScreeningRound['step2Mode'])}
                >
                  <option value="All">All, sent together (default)</option>
                  <option value="AfterPositiveAPSQ">Only after a positive APSQ</option>
                </select>
              </Field>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field id="psy-start-from" label="Start date" required>
                <input id="psy-start-from" type="date" className={inputClass} value={dueFrom} onChange={(e) => setDueFrom(e.target.value)} />
              </Field>
              <Field id="psy-start-close" label="Close date" required>
                <input id="psy-start-close" type="date" className={inputClass} value={closesOn} min={dueFrom} onChange={(e) => setClosesOn(e.target.value)} />
              </Field>
            </div>
            {gate.warnings.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-300">Set-up warning: {gate.warnings.join('; ')}</p>
            )}
            {error && <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Fix: {error}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="min-h-[44px]">
                {mode === 'Self' ? 'Send to athlete' : 'Start interview'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Interview mode: the Psychologist fills the form; mode is stored as "Interview". */
export function PsychInterviewDialog({
  athlete,
  roundId,
  onClose,
}: {
  athlete: Athlete;
  roundId: string | null;
  onClose: () => void;
}) {
  const { psychology } = useAmsStore();
  const [recordFlagId, setRecordFlagId] = useState<string | null>(null);
  const recordFlag = psychology.riskFlags.find((f) => f.id === recordFlagId) ?? null;
  return (
    <>
    <Dialog open={Boolean(roundId)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Interview: {athlete.name}</DialogTitle>
          <DialogDescription>Read each question aloud and record the answer.</DialogDescription>
        </DialogHeader>
        {roundId && (
          <PsychScreeningForm
            athleteId={athlete.id}
            roundId={roundId}
            mode="Interview"
            onExit={onClose}
            onSubmitted={({ riskPositive }) => {
              const roundResp = new Set(
                psychology.responses.filter((r) => r.roundId === roundId).map((r) => r.id)
              );
              const flag = useAmsStore
                .getState()
                .psychology.riskFlags.find((f) => f.responseId && roundResp.has(f.responseId) && !f.closedByRiskRecordId);
              onClose();
              showActionToast('Submitted. Results are in the sealed record; only the psychology team can see them.', false);
              // Interview mode: no help panel; the risk record opens at once (E22).
              if (riskPositive && flag) setRecordFlagId(flag.id);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
    {recordFlag && (
      <RiskRecordDialog key={recordFlag.id} flag={recordFlag} athlete={athlete} onClose={() => setRecordFlagId(null)} />
    )}
    </>
  );
}
