// Risk path UI (prompt 10 §6.5): athlete help panel, risk record, flags in the sealed record, disclosures.
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  centreIdForAthlete,
  emergencyPlanFor,
  isPsychMinor,
  riskFlagState,
  RISK_HELP,
  timeSince,
} from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { cn, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete, EmergencyPlan, RiskAction, RiskFlag, RiskRecord } from '../../types/ams';
import { RISK_ACTIONS } from '../../types/ams';
import { InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { CrisisCallButtons, Field, inputClass, PsychStatusChip, SectionCard } from './PsychologyPrimitives';

/** In-form help panel, shown straight after a risk answer is saved (self mode). Not a modal. */
export function RiskHelpPanel({ plan, onContinue }: { plan?: EmergencyPlan; onContinue: () => void }) {
  return (
    <section
      aria-labelledby="psy-risk-help"
      role="region"
      className="space-y-3 rounded-xl border-2 border-indigo-600 bg-indigo-50 p-4 dark:border-indigo-500 dark:bg-indigo-950/40"
    >
      <h3 id="psy-risk-help" className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {RISK_HELP.title}
      </h3>
      <p className="text-sm text-slate-700 dark:text-slate-200">
        Free, private help is available right now. Your psychologist will also see this.
      </p>
      <CrisisCallButtons plan={plan} />
      <Button type="button" variant="outline" className="min-h-[48px] w-full" onClick={onContinue}>
        {RISK_HELP.continue}
      </Button>
    </section>
  );
}

/** "Close flag" requires this record. No clinical text field. */
export function RiskRecordDialog({
  flag,
  athlete,
  onClose,
}: {
  flag: RiskFlag | null;
  athlete: Athlete;
  onClose: () => void;
}) {
  const { demoClock, psychWriteRiskRecord } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const minor = isPsychMinor(athlete, today);
  const [actions, setActions] = useState<RiskAction[]>([]);
  const [contacted, setContacted] = useState<Array<{ role: string; name: string }>>([]);
  const [minimumInfoShared, setMinimumInfoShared] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [guardian, setGuardian] = useState<RiskRecord['guardianInformed'] | ''>('');
  const [guardianReason, setGuardianReason] = useState('');
  const [error, setError] = useState('');

  return (
    <Dialog open={Boolean(flag)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Write risk record</DialogTitle>
          <DialogDescription>
            {athlete.name}. Saving closes the flag. Seen by you and the Safeguarding Leads only.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (!flag) return;
            if (!guardian) return setError('Choose an answer for "Guardian informed".');
            const res = psychWriteRiskRecord({
              flagId: flag.id,
              actions,
              contacted,
              minimumInfoShared,
              necessaryOnlyConfirmed: confirmed,
              guardianInformed: guardian,
              guardianReason,
            });
            if (!res.ok) return setError(res.error ?? 'Could not save.');
            onClose();
            showActionToast('Risk record saved. Only you and the Safeguarding Leads can see it.', false);
          }}
        >
          <fieldset className="space-y-1">
            <legend className="font-medium text-slate-900 dark:text-slate-100">Actions taken *</legend>
            {RISK_ACTIONS.map((a) => (
              <label key={a} className="flex min-h-[44px] items-center gap-2">
                <input
                  type="checkbox"
                  checked={actions.includes(a)}
                  onChange={(e) => setActions((x) => (e.target.checked ? [...x, a] : x.filter((y) => y !== a)))}
                />
                {a}
              </label>
            ))}
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="font-medium text-slate-900 dark:text-slate-100">Who was contacted</legend>
            {contacted.map((c, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <Field id={`rr-role-${i}`} label="Role">
                  <input
                    id={`rr-role-${i}`}
                    className={inputClass}
                    value={c.role}
                    onChange={(e) => setContacted((x) => x.map((y, j) => (j === i ? { ...y, role: e.target.value } : y)))}
                  />
                </Field>
                <Field id={`rr-name-${i}`} label="Name">
                  <input
                    id={`rr-name-${i}`}
                    className={inputClass}
                    value={c.name}
                    onChange={(e) => setContacted((x) => x.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)))}
                  />
                </Field>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-[44px]"
                  aria-label="Remove row"
                  onClick={() => setContacted((x) => x.filter((_, j) => j !== i))}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" className="min-h-[44px]" onClick={() => setContacted((x) => [...x, { role: '', name: '' }])}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add person
            </Button>
          </fieldset>

          <Field id="rr-min" label="Minimum information shared" helper="Only what was necessary for safety. No clinical detail.">
            <input id="rr-min" className={inputClass} maxLength={200} value={minimumInfoShared} onChange={(e) => setMinimumInfoShared(e.target.value)} />
          </Field>

          <label className="flex min-h-[44px] items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            I shared only what was necessary *
          </label>

          <fieldset className="space-y-1">
            <legend className="font-medium text-slate-900 dark:text-slate-100">Guardian informed *</legend>
            {(['Yes', 'No', 'Not applicable'] as const).map((g) => (
              <label key={g} className={cn('flex min-h-[44px] items-center gap-2', g === 'Not applicable' && minor && 'opacity-60')}>
                <input
                  type="radio"
                  name="rr-guardian"
                  checked={guardian === g}
                  disabled={g === 'Not applicable' && minor}
                  onChange={() => setGuardian(g)}
                />
                {g}
                {g === 'Not applicable' && minor && <span className="text-xs">(not for under-18s)</span>}
              </label>
            ))}
            {guardian === 'No' && (
              <Field id="rr-greason" label="Reason" required>
                <input id="rr-greason" className={inputClass} maxLength={200} value={guardianReason} onChange={(e) => setGuardianReason(e.target.value)} />
              </Field>
            )}
          </fieldset>

          {error && <InfoCallout word="Fix">{error}</InfoCallout>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" className="min-h-[44px]" onClick={onClose}>
              Not yet
            </Button>
            <Button type="submit" className="min-h-[44px]">
              Save and close flag
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Actions, contacts and time only: never answers, results or notes. */
export function RiskRecordSummary({ record }: { record: RiskRecord }) {
  const { users } = useAmsStore();
  return (
    <div className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
      <p>
        <span className="font-medium">Risk record</span> by {users.find((u) => u.id === record.by)?.name ?? 'Psychologist'} at{' '}
        {record.at.replace('T', ' ')}
      </p>
      <p>Actions: {record.actions.join(', ')}</p>
      {record.contacted.length > 0 && (
        <p>Contacted: {record.contacted.map((c) => `${c.name} (${c.role})`).join(', ')}</p>
      )}
      {record.minimumInfoShared && <p>Shared: {record.minimumInfoShared}</p>}
      <p>
        Guardian informed: {record.guardianInformed}
        {record.guardianReason ? ` (${record.guardianReason})` : ''}
      </p>
    </div>
  );
}

export function LeadActionList({ flag }: { flag: RiskFlag }) {
  const { users } = useAmsStore();
  if (flag.leadActions.length === 0) return null;
  return (
    <ul className="space-y-0.5 text-xs text-slate-700 dark:text-slate-200">
      {flag.leadActions.map((a, i) => (
        <li key={i}>
          {users.find((u) => u.id === a.leadId)?.name ?? 'Lead'}: {a.action}; contacted {a.contacted.name} ({a.contacted.role}) at{' '}
          {a.at.replace('T', ' ')}
        </li>
      ))}
    </ul>
  );
}

/** Psychology tab: risk flags, risk records and disclosures for one athlete. */
export function PsychRiskSection({ athlete }: { athlete: Athlete }) {
  const { psychology, demoClock, psychOpenRiskFlag, psychMarkRisk, psychLogAccess } = useAmsStore();
  const [recordFlagId, setRecordFlagId] = useState<string | null>(null);
  const [shownRecord, setShownRecord] = useState<string | null>(null);
  const flags = psychology.riskFlags
    .filter((f) => f.athleteId === athlete.id)
    .sort((a, b) => Number(Boolean(a.closedByRiskRecordId)) - Number(Boolean(b.closedByRiskRecordId)) || b.raisedAt.localeCompare(a.raisedAt));
  const recordFlag = flags.find((f) => f.id === recordFlagId) ?? null;

  return (
    <>
      <SectionCard
        title="Risk"
        action={
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="min-h-[44px]"
            onClick={() => {
              const res = psychMarkRisk(athlete.id);
              if (!res.ok || !res.flagId) return showErrorToast(res.error ?? 'Could not mark risk.');
              setRecordFlagId(res.flagId);
            }}
          >
            Mark risk
          </Button>
        }
      >
        {flags.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">No risk flags.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {flags.map((f) => {
              const state = riskFlagState(f);
              const record = psychology.riskRecords.find((r) => r.id === f.closedByRiskRecordId);
              const unopened = state === 'Raised' || state === 'Escalated';
              return (
                <li key={f.id} className="space-y-2 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-slate-900 dark:text-slate-100">Risk flag raised</span>
                      <PsychStatusChip kind={state === 'Recorded' ? 'confirmed' : 'needs-action'} label={state} />
                      <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {f.raisedAt.replace('T', ' ')} · {f.source === 'Item' ? 'From a questionnaire' : 'Marked in session'}
                        {!record && ` · ${timeSince(f.raisedAt, demoClock)} ago`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {unopened && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="min-h-[44px]"
                          onClick={() => {
                            const res = psychOpenRiskFlag(f.id);
                            if (!res.ok) showErrorToast(res.error ?? 'Could not open.');
                          }}
                        >
                          Open
                        </Button>
                      )}
                      {!record && !unopened && (
                        <Button type="button" size="sm" className="min-h-[44px]" onClick={() => setRecordFlagId(f.id)}>
                          Write risk record
                        </Button>
                      )}
                      {record && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="min-h-[44px]"
                          onClick={() => {
                            if (shownRecord !== record.id) psychLogAccess(athlete.id, 'RiskRecord');
                            setShownRecord((v) => (v === record.id ? null : record.id));
                          }}
                        >
                          {shownRecord === record.id ? 'Hide risk record' : 'View risk record'}
                        </Button>
                      )}
                    </div>
                  </div>
                  {unopened && (
                    <p className="text-xs text-slate-700 dark:text-slate-200">
                      {f.escalatedToLeadAt
                        ? 'Not opened within 4 h, so the Safeguarding Lead(s) were told (no answers shared). Open it now.'
                        : 'Open this now. If it is not opened within 4 h of being raised, the Safeguarding Lead(s) are told.'}
                    </p>
                  )}
                  <LeadActionList flag={f} />
                  {record && shownRecord === record.id && <RiskRecordSummary record={record} />}
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <DisclosureCard athlete={athlete} />

      {recordFlag && (
        <RiskRecordDialog key={recordFlag.id} flag={recordFlag} athlete={athlete} onClose={() => setRecordFlagId(null)} />
      )}
    </>
  );
}

function DisclosureCard({ athlete }: { athlete: Athlete }) {
  const { psychology, rosters, demoClock, psychRecordDisclosure } = useAmsStore();
  const plan = emergencyPlanFor(psychology, centreIdForAthlete(athlete, rosters));
  const [open, setOpen] = useState(false);
  const [where, setWhere] = useState(plan?.sjpuContact ?? plan?.policeStation ?? '');
  const [reportedAt, setReportedAt] = useState(demoClock);
  const [ref, setRef] = useState('');
  const [rd, setRd] = useState(false);
  const [error, setError] = useState('');
  const list = psychology.disclosures.filter((d) => d.athleteId === athlete.id);

  return (
    <SectionCard
      title="Safeguarding disclosures"
      action={
        !open ? (
          <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setOpen(true)}>
            Record a disclosure
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-3 text-sm">
        {list.length === 0 && !open && <p className="text-slate-600 dark:text-slate-300">None recorded.</p>}
        {list.length > 0 && (
          <ul className="space-y-1 text-slate-800 dark:text-slate-100">
            {list.map((d) => (
              <li key={d.id}>
                Reported to {d.policeStationOrSjpu} at {d.reportedAt.replace('T', ' ')} · Ref {d.complaintRef} · Regional
                Director informed: {d.regionalDirectorInformed ? 'Yes' : 'No'}
              </li>
            ))}
          </ul>
        )}
        {open && (
          <form
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const res = psychRecordDisclosure({
                athleteId: athlete.id,
                policeStationOrSjpu: where,
                reportedAt,
                complaintRef: ref,
                regionalDirectorInformed: rd,
              });
              if (!res.ok) return setError(res.error ?? 'Could not save.');
              setError('');
              setOpen(false);
              setRef('');
              showActionToast('Disclosure recorded. Only you and the Safeguarding Leads can see it.', false);
            }}
          >
            <Field id="disc-where" label="Police station or SJPU" required>
              <input id="disc-where" className={inputClass} value={where} onChange={(e) => setWhere(e.target.value)} />
            </Field>
            <Field id="disc-at" label="Reported at" required>
              <input id="disc-at" type="datetime-local" className={inputClass} value={reportedAt} onChange={(e) => setReportedAt(e.target.value)} />
            </Field>
            <Field id="disc-ref" label="Complaint reference" required>
              <input id="disc-ref" className={inputClass} value={ref} onChange={(e) => setRef(e.target.value)} />
            </Field>
            <label className="flex min-h-[44px] items-center gap-2 self-end">
              <input type="checkbox" checked={rd} onChange={(e) => setRd(e.target.checked)} />
              Regional Director informed
            </label>
            {error && <p className="font-medium text-slate-900 sm:col-span-2 dark:text-slate-100">Fix: {error}</p>}
            <div className="flex gap-2 sm:col-span-2">
              <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="min-h-[44px]">
                Save disclosure
              </Button>
            </div>
          </form>
        )}
      </div>
    </SectionCard>
  );
}
