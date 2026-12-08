// Safeguarding Lead page (prompt 10 §6.5). Role-independent: driven by the Lead flag on the user (E18).
// Shows escalated flags only: athlete, "Risk flag raised", time, time since, assigned Psychologist, state.
// Never item answers, results, bands or notes. The Lead has no close button (Y-12).
import { useState } from 'react';
import {
  assignedPsychologistId,
  centreIdForAthlete,
  flagsForLead,
  isSafeguardingLeadAnywhere,
  leadsForCentre,
  riskFlagState,
  timeSince,
} from '../../lib/psychologyRules';
import { showActionToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { RiskAction, RiskFlag } from '../../types/ams';
import { RISK_ACTIONS } from '../../types/ams';
import { LibraryEmptyState, PageHeader } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Field, inputClass, JourneySteps, NextStepCard, PsychStatusChip, SectionCard } from './PsychologyPrimitives';
import { LeadActionList, RiskRecordSummary } from './PsychRiskUi';

export function SafeguardingPage() {
  const { psychology, activeUserId, athletes, rosters, demoClock } = useAmsStore();

  if (!isSafeguardingLeadAnywhere(psychology, activeUserId)) {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Safeguarding Leads have this page. Admin names Leads in Psychology set-up."
      />
    );
  }

  const flags = flagsForLead(psychology, activeUserId, athletes, rosters);
  const open = flags.filter((f) => !f.closedByRiskRecordId);
  const done = flags.filter((f) => f.closedByRiskRecordId);
  const myCentres = psychology.safeguardingLeads.filter((l) => l.userId === activeUserId).map((l) => l.centreId);
  const disclosures = psychology.disclosures.filter((d) => {
    const a = athletes.find((x) => x.id === d.athleteId);
    return a && myCentres.includes(centreIdForAthlete(a, rosters));
  });

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <PageHeader
        title="Safeguarding"
        subtitle="Risk flags at your centre that were not opened by the psychologist within 4 h. You see actions and contacts, never answers or notes."
      />

      {open.length > 0 ? (
        <NextStepCard
          title={`${open.length} risk ${open.length === 1 ? 'flag needs' : 'flags need'} you`}
          body="Contact the athlete's psychologist or act offline (call the athlete, the emergency contact or services from the emergency plan). Then record what you did on the flag below."
          after="The psychologist is told about your action and writes the risk record that closes the flag. You cannot close it yourself."
        />
      ) : (
        <NextStepCard
          waiting
          title="Nothing needs you right now"
          body="You are a Safeguarding Lead. You only act when a psychologist has not opened a risk flag within 4 h of it being raised."
          after="If that happens you get a notification, and the flag appears here with the athlete's name, the time and their psychologist."
        />
      )}

      <JourneySteps
        label="How a risk flag reaches you"
        steps={[
          { label: 'Flag raised from a check-in or a session', state: open.length > 0 ? 'done' : 'todo', owner: 'System' },
          { label: 'Not opened by the psychologist within 4 h', state: open.length > 0 ? 'done' : 'todo', owner: 'System' },
          { label: 'You record the action taken', state: open.length > 0 ? 'current' : 'todo', owner: 'You' },
          { label: 'Psychologist writes the risk record', state: 'todo', owner: 'Psychologist' },
        ]}
      />

      <SectionCard title="Open risk flags">
        {open.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            No open flags. Escalated flags appear here.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {open.map((f) => (
              <LeadFlagRow key={f.id} flag={f} now={demoClock} />
            ))}
          </ul>
        )}
      </SectionCard>

      {done.length > 0 && (
        <SectionCard title="Recorded">
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {done.map((f) => (
              <LeadFlagRow key={f.id} flag={f} now={demoClock} />
            ))}
          </ul>
        </SectionCard>
      )}

      <SectionCard title="Safeguarding disclosures">
        {disclosures.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">None recorded at your centre.</p>
        ) : (
          <ul className="space-y-1 text-sm text-slate-800 dark:text-slate-100">
            {disclosures.map((d) => (
              <li key={d.id}>
                {athletes.find((a) => a.id === d.athleteId)?.name}: reported to {d.policeStationOrSjpu} at{' '}
                {d.reportedAt.replace('T', ' ')} · Ref {d.complaintRef} · Regional Director informed:{' '}
                {d.regionalDirectorInformed ? 'Yes' : 'No'}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {myCentres.some((c) => leadsForCentre(psychology, c).length < 2) && (
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Set-up warning: your centre has only 1 Safeguarding Lead. Admin should name a second Lead.
        </p>
      )}
    </div>
  );
}

function LeadFlagRow({ flag, now }: { flag: RiskFlag; now: string }) {
  const { athletes, rosters, users, psychology, psychLogAccess, psychLeadRecordAction } = useAmsStore();
  const { date: today } = parseClock(now);
  const [expanded, setExpanded] = useState(false);
  const [action, setAction] = useState<RiskAction | ''>('');
  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [at, setAt] = useState(now);
  const [error, setError] = useState('');
  const athlete = athletes.find((a) => a.id === flag.athleteId);
  if (!athlete) return null;
  const psychId = assignedPsychologistId(psychology, athlete, rosters, today);
  const psychName = users.find((u) => u.id === psychId)?.name ?? 'None assigned';
  const state = riskFlagState(flag);
  const record = psychology.riskRecords.find((r) => r.id === flag.closedByRiskRecordId);

  return (
    <li className="space-y-2 py-3 text-sm">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center">
        <span className="font-medium text-slate-900 dark:text-slate-100">{athlete.name}</span>
        <span className="text-slate-800 dark:text-slate-100">
          Risk flag raised {flag.raisedAt.replace('T', ' ')}
          <span className="block text-xs text-slate-600 dark:text-slate-300">
            {timeSince(flag.raisedAt, now)} since raised · Psychologist: {psychName}
          </span>
        </span>
        <PsychStatusChip kind={state === 'Recorded' ? 'confirmed' : 'needs-action'} label={state} />
        <Button
          type="button"
          size="sm"
          variant={expanded ? 'ghost' : 'outline'}
          className="min-h-[44px]"
          onClick={() => {
            if (!expanded) psychLogAccess(athlete.id, 'RiskRecord');
            setExpanded((v) => !v);
          }}
        >
          {expanded ? 'Hide' : record ? 'View record' : 'Record action taken'}
        </Button>
      </div>
      {expanded && (
        <div className="space-y-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <LeadActionList flag={flag} />
          {record ? (
            <RiskRecordSummary record={record} />
          ) : (
            <form
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!action) return setError('Choose the action.');
                const res = psychLeadRecordAction({ flagId: flag.id, action, contacted: { role, name }, at });
                if (!res.ok) return setError(res.error ?? 'Could not save.');
                setError('');
                setAction('');
                setRole('');
                setName('');
                showActionToast('Action recorded. The psychologist and other Leads can see it.', false);
              }}
            >
              <Field id={`${flag.id}-action`} label="Action taken offline" required>
                <select id={`${flag.id}-action`} className={inputClass} value={action} onChange={(e) => setAction(e.target.value as RiskAction)}>
                  <option value="">Choose an action</option>
                  {RISK_ACTIONS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id={`${flag.id}-at`} label="Time" required>
                <input id={`${flag.id}-at`} type="datetime-local" className={inputClass} value={at} onChange={(e) => setAt(e.target.value)} />
              </Field>
              <Field id={`${flag.id}-role`} label="Who was contacted: role" required>
                <input id={`${flag.id}-role`} className={inputClass} value={role} onChange={(e) => setRole(e.target.value)} />
              </Field>
              <Field id={`${flag.id}-name`} label="Who was contacted: name" required>
                <input id={`${flag.id}-name`} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              {error && <p className="font-medium text-slate-900 sm:col-span-2 dark:text-slate-100">Fix: {error}</p>}
              <div className="sm:col-span-2">
                <Button type="submit" className="min-h-[44px]">
                  Save action
                </Button>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Only the assigned psychologist closes the flag, with a risk record.
                </p>
              </div>
            </form>
          )}
        </div>
      )}
    </li>
  );
}
