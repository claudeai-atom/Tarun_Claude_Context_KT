// Sealed record: screening rounds, results (band word + raw score, neutral), routing, Step 3a/3b, supervision.
import { AlertCircle, Languages } from 'lucide-react';
import { useState } from 'react';
import {
  canOpenStep3b,
  canSaveRouting,
  clinicalNeedsClinician,
  effectiveCredentialType,
  effectiveResponseState,
  instrumentById,
  isDifferentLanguage,
  resultLabel,
  ROUTING_LABEL,
  routingFor,
} from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete, ScreeningRound } from '../../types/ams';
import { InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { PsychInterviewDialog, PsychStartRoundDialog, SupervisionPicker } from './PsychRoundDialogs';
import { PsychShareControls } from './PsychCaseUi';
import { Field, inputClass, PsychStatusChip, SectionCard } from './PsychologyPrimitives';

export function PsychScreeningSection({ athlete }: { athlete: Athlete }) {
  const { psychology, users, activeUserId, demoClock } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const [startMode, setStartMode] = useState<'Self' | 'Interview' | null>(null);
  const [interviewRound, setInterviewRound] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const sup = psychology.supervisions.find((s) => s.athleteId === athlete.id);
  const myType = effectiveCredentialType(psychology, activeUserId, today);
  const supLabel = sup
    ? 'userId' in sup.supervisor
      ? users.find((u) => 'userId' in sup.supervisor && u.id === sup.supervisor.userId)?.name ?? 'Clinician'
      : `${sup.supervisor.externalName} (external, reg. ${sup.supervisor.registrationNo})`
    : null;

  const rounds = psychology.rounds
    .filter((r) => psychology.responses.some((x) => x.roundId === r.id && x.athleteId === athlete.id))
    .sort((a, b) => b.dueFrom.localeCompare(a.dueFrom));

  return (
    <>
      <SectionCard
        title="Screening"
        action={
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setStartMode('Interview')}>
              Fill as interview
            </Button>
            <Button type="button" size="sm" className="min-h-[44px]" onClick={() => setStartMode('Self')}>
              Send check-in
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          {(myType !== 'Clinical' || sup) && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-slate-900 dark:text-slate-100">
                <span className="font-medium">Supervising clinician:</span> {supLabel ?? 'None named'}
              </span>
              {myType !== 'Clinical' && (
                <Button type="button" size="sm" variant="ghost" className="min-h-[44px]" onClick={() => setShowPicker((v) => !v)}>
                  {sup ? 'Change' : 'Name a supervising clinician'}
                </Button>
              )}
            </div>
          )}
          {showPicker && <SupervisionPicker athleteId={athlete.id} onSaved={() => setShowPicker(false)} />}

          {rounds.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">No check-ins yet. Send one when the athlete is ready.</p>
          ) : (
            <ul className="space-y-3">
              {rounds.map((r) => (
                <RoundCard key={r.id} athlete={athlete} round={r} onContinueInterview={() => setInterviewRound(r.id)} />
              ))}
            </ul>
          )}
        </div>
      </SectionCard>

      <Step3bCard athlete={athlete} />

      <PsychStartRoundDialog
        athlete={athlete}
        type="Event"
        mode={startMode ?? 'Self'}
        open={startMode !== null}
        onOpenChange={(o) => !o && setStartMode(null)}
        onCreated={(roundId) => {
          if (startMode === 'Interview') setInterviewRound(roundId);
          setStartMode(null);
        }}
      />
      <PsychInterviewDialog athlete={athlete} roundId={interviewRound} onClose={() => setInterviewRound(null)} />
    </>
  );
}

function RoundCard({
  athlete,
  round,
  onContinueInterview,
}: {
  athlete: Athlete;
  round: ScreeningRound;
  onContinueInterview: () => void;
}) {
  const { psychology, demoClock, psychLogAccess, psychSaveRouting } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const responses = psychology.responses.filter((x) => x.roundId === round.id && x.athleteId === athlete.id);
  const results = psychology.results.filter((x) => x.roundId === round.id && x.athleteId === athlete.id);
  const saved = psychology.routings.find((x) => x.roundId === round.id && x.athleteId === athlete.id);
  const states = responses.map((x) => effectiveResponseState(x, round, today));
  const summary = states.every((s) => s === 'Submitted')
    ? 'Submitted'
    : states.includes('Declined')
      ? 'Declined'
      : states.includes('Not completed')
        ? 'Not completed'
        : states.includes('Draft') || states.includes('Submitted')
          ? 'In progress'
          : 'Sent';
  const [open, setOpen] = useState(results.length > 0 && !saved);
  const [shownItems, setShownItems] = useState<string | null>(null);
  const [recheckOn, setRecheckOn] = useState('');
  const [noRecheck, setNoRecheck] = useState(false);
  const [error, setError] = useState('');
  const routing = results.length ? routingFor(psychology, results) : null;
  const canFillInterview =
    !results.length && today <= round.closesOn && states.some((s) => s === 'Not started' || s === 'Draft');

  return (
    <li className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{round.label}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {round.type} · {formatDateCompact(round.dueFrom)} to {formatDateCompact(round.closesOn)}
            {responses.some((x) => x.mode === 'Interview') ? ' · Interview' : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PsychStatusChip
            kind={summary === 'Submitted' ? (saved ? 'confirmed' : 'needs-action') : summary === 'Declined' || summary === 'Not completed' ? 'no-data' : 'waiting'}
            label={summary === 'Submitted' && !saved ? 'To review' : summary}
          />
          {canFillInterview && (
            <Button type="button" size="sm" variant="ghost" className="min-h-[44px]" onClick={onContinueInterview}>
              Fill as interview
            </Button>
          )}
          {results.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-[44px]"
              aria-expanded={open}
              onClick={() => {
                if (!open) psychLogAccess(athlete.id, 'Result');
                setOpen((v) => !v);
              }}
            >
              {open ? 'Hide results' : 'Review'}
            </Button>
          )}
        </div>
      </div>

      {open && results.length > 0 && (
        <div className="mt-3 space-y-3">
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {results.map((res) => {
              const inst = instrumentById(psychology, res.instrumentVersionId);
              const resp = responses.find((x) => x.id === res.responseId);
              return (
                <li key={res.id} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
                  <p className="font-medium text-slate-900 dark:text-slate-100">{inst?.name ?? 'Questionnaire'}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {inst?.language} · version {inst?.version}
                    {inst?.retired ? ' · retired version' : ''}
                  </p>
                  <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">{resultLabel(res)}</p>
                  {isDifferentLanguage(psychology, res) && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-800 dark:text-slate-100">
                      <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                      Different language: do not compare
                    </p>
                  )}
                  {res.riskItemPositive && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-800 dark:text-slate-100">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Risk item answered
                    </p>
                  )}
                  <PsychShareControls result={res} athlete={athlete} />
                  <button
                    type="button"
                    className="mt-1 min-h-[44px] cursor-pointer text-xs font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
                    onClick={() => setShownItems((v) => (v === res.id ? null : res.id))}
                  >
                    {shownItems === res.id ? 'Hide item answers' : 'Show item answers'}
                  </button>
                  {shownItems === res.id && inst && resp && (
                    <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-xs text-slate-700 dark:text-slate-200">
                      {inst.items.map((it, i) => {
                        const scale = it.scale ?? inst.scale;
                        const v = resp.answers[i];
                        return (
                          <li key={it.id}>
                            {it.text}: <span className="font-medium">{scale.find((o) => o.value === v)?.label ?? String(v)}</span>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
            <p className="font-medium text-slate-900 dark:text-slate-100">Routing: {routing && ROUTING_LABEL[routing]}</p>
            {saved ? (
              <p className="text-slate-700 dark:text-slate-200">
                Saved {saved.setAt.replace('T', ' ')}
                {saved.recheckOn ? ` · Re-check on ${formatDateCompact(saved.recheckOn)}` : ''}
                {saved.noRecheck ? ' · No re-check' : ''}
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {routing === 'Step 3a' && (
                  <div className="flex flex-wrap items-end gap-3">
                    <Field id={`${round.id}-recheck`} label="Re-check date">
                      <input
                        id={`${round.id}-recheck`}
                        type="date"
                        className={inputClass}
                        min={today}
                        value={recheckOn}
                        disabled={noRecheck}
                        onChange={(e) => {
                          setRecheckOn(e.target.value);
                          setError('');
                        }}
                      />
                    </Field>
                    <label className="flex min-h-[44px] items-center gap-2">
                      <input
                        type="checkbox"
                        checked={noRecheck}
                        onChange={(e) => {
                          setNoRecheck(e.target.checked);
                          setError('');
                        }}
                      />
                      No re-check
                    </label>
                  </div>
                )}
                {error && <InfoCallout word="Fix">{error}</InfoCallout>}
                <Button
                  type="button"
                  className="min-h-[44px]"
                  onClick={() => {
                    if (routing && !canSaveRouting(routing, recheckOn, noRecheck)) {
                      setError('Pick a re-check date or tick "No re-check".');
                      return;
                    }
                    const res = psychSaveRouting({ athleteId: athlete.id, roundId: round.id, recheckOn, noRecheck });
                    if (!res.ok) setError(res.error ?? 'Could not save routing.');
                    else showActionToast('Routing saved. Only the psychology team can see it.', false);
                  }}
                >
                  Save routing
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

function Step3bCard({ athlete }: { athlete: Athlete }) {
  const {
    psychology,
    users,
    activeUserId,
    demoClock,
    psychOpenClinicalAssessment,
    psychCloseClinicalAssessment,
    psychRecordExternalReferral,
  } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const [name, setName] = useState('');
  const [date, setDate] = useState(today);
  const [error, setError] = useState('');
  const routed3b = psychology.routings.some((r) => r.athleteId === athlete.id && r.routing === 'Step 3b');
  const records = psychology.clinicalRecords.filter((r) => r.athleteId === athlete.id);
  if (!routed3b && records.length === 0) return null;
  const clinical = canOpenStep3b(psychology, activeUserId, today);
  const openInternal = records.find((r) => r.kind === 'Internal' && !r.closedAt);
  const needsClinician = clinicalNeedsClinician(psychology, athlete.id, today);
  const nameOf = (id: string) => users.find((u) => u.id === id)?.name ?? 'Unknown';

  return (
    <SectionCard
      title="Step 3b: clinical assessment"
      action={needsClinician ? <PsychStatusChip kind="needs-action" label="Needs a clinician" /> : undefined}
    >
      <div className="space-y-3 text-sm">
        {records.length > 0 && (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {records.map((r) => (
              <li key={r.id} className="py-2 text-slate-800 dark:text-slate-100">
                {r.kind === 'Internal'
                  ? `Internal assessment opened by ${nameOf(r.openedBy)} on ${r.openedAt.replace('T', ' ')}${
                      r.closedAt ? `, closed ${r.closedAt.replace('T', ' ')}` : ' (open)'
                    }`
                  : `External referral to ${r.externalClinician} on ${r.externalDate ? formatDateCompact(r.externalDate) : ''}`}
              </li>
            ))}
          </ul>
        )}
        {clinical ? (
          openInternal ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-[44px]"
              onClick={() => {
                const res = psychCloseClinicalAssessment(openInternal.id);
                if (!res.ok) showErrorToast(res.error ?? 'Could not close.');
                else showActionToast('Clinical assessment closed. Only the psychology team sees this.', false);
              }}
            >
              Close clinical assessment
            </Button>
          ) : (
            <Button
              type="button"
              className="min-h-[44px]"
              onClick={() => {
                const res = psychOpenClinicalAssessment(athlete.id);
                if (!res.ok) showErrorToast(res.error ?? 'Could not open.');
                else showActionToast('Clinical assessment opened. Only the psychology team sees this.', false);
              }}
            >
              Open clinical assessment
            </Button>
          )
        ) : (
          <div className="space-y-2">
            <p className="text-slate-700 dark:text-slate-200">
              Step 3b needs a Clinical psychologist. You can record an external referral.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field id={`${athlete.id}-ext-name`} label="Clinician name" required>
                <input id={`${athlete.id}-ext-name`} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field id={`${athlete.id}-ext-date`} label="Date" required>
                <input id={`${athlete.id}-ext-date`} type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
            </div>
            {error && <p className="font-medium text-slate-900 dark:text-slate-100">Fix: {error}</p>}
            <Button
              type="button"
              className="min-h-[44px]"
              onClick={() => {
                const res = psychRecordExternalReferral({ athleteId: athlete.id, clinician: name, date });
                if (!res.ok) return setError(res.error ?? 'Could not save.');
                setError('');
                setName('');
                showActionToast('External referral recorded. Only the psychology team sees this.', false);
              }}
            >
              Record external referral
            </Button>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
