import { useMemo, useState } from 'react';
import {
  type ReadinessItem,
  canManagePsychSetup,
  canStartScreeningAtCentre,
  centreIdForAthlete,
  centreReadiness,
  credentialExpiresInDays,
  credentialFor,
  emergencyPlanFor,
  isCredentialExpired,
  leadsForCentre,
  psychAssignmentStatus,
  screeningBlockedMessage,
} from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore, type AmsStore } from '../../store/useAmsStore';
import type { PsychCredentialType } from '../../types/ams';
import { PSYCH_HELPLINE } from '../../types/ams';
import { LibraryEmptyState, PageHeader } from '../library/LibraryPrimitives';
import { InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AdminPsychRoundsTab } from './AdminPsychRoundsTab';
import { AdminPsychCountsTab } from './AdminPsychCountsTab';
import {
  JourneySteps,
  NextStepCard,
  Field,
  inputClass,
  PsychStatusChip,
  SectionCard,
} from './PsychologyPrimitives';

type AdminTab = 'assignments' | 'credentials' | 'safeguarding' | 'rounds' | 'counts';

/** Set-up runs in this order: who covers whom, their credential, then the safety net. */
const SETUP_ORDER: ReadinessItem['key'][] = ['psychologist', 'credential', 'leads', 'plan', 'supervisor', 'roundDates'];

const SETUP_COPY: Record<ReadinessItem['key'], { step: string; title: string; body: string; after: string }> = {
  psychologist: {
    step: 'Assign a psychologist',
    title: 'Assign a psychologist to a roster or athlete',
    body: 'Only an assigned psychologist can see and screen an athlete.',
    after: 'The psychologist sees those athletes in their queue, ready to screen. No consent step is needed.',
  },
  credential: {
    step: 'Record credentials',
    title: "Record each psychologist's credential",
    body: 'Clinical (RCI-registered) or Performance. It decides who may open a clinical assessment.',
    after: 'Performance-only centres also need a supervising clinician named on each case.',
  },
  leads: {
    step: 'Name Safeguarding Leads',
    title: 'Name the Safeguarding Leads',
    body: 'Two people who are told if a risk flag is not opened within 4 h. They never see answers or notes.',
    after: 'Leads get a Safeguarding page and are notified only when a flag escalates.',
  },
  plan: {
    step: 'Fill the emergency plan',
    title: 'Fill in the emergency plan',
    body: 'Emergency, psychiatric and police contacts for this centre. Athletes see the emergency contact on their help card.',
    after: 'With Leads and the plan in place, screening can start at this centre.',
  },
  supervisor: {
    step: 'Supervising clinician',
    title: 'Name a supervising clinician',
    body: 'No Clinical psychologist covers this centre. A named clinician must supervise each case.',
    after: 'Performance psychologists can then run screening with clinical cover.',
  },
  roundDates: {
    step: 'Round dates',
    title: 'Set round dates',
    body: 'Periodic rounds need open and close dates.',
    after: 'Psychologists see the round when it opens.',
  },
};

const SETUP_TAB_LABEL: Record<AdminTab, string> = {
  assignments: 'Go to Assignments',
  credentials: 'Go to Credentials',
  safeguarding: 'Go to Safeguarding',
  rounds: 'Go to Rounds',
  counts: 'Go to Counts',
};

const TAB_QUESTIONS: Record<AdminTab, string> = {
  assignments: 'Which Psychologist covers which roster or athlete, and until when?',
  credentials: 'What credential does each Psychologist hold?',
  safeguarding: 'Who are the Safeguarding Leads, and is the emergency plan complete?',
  rounds: 'Which screening rounds are open, and when do they close?',
  counts: 'How is psychology support being used? Counts only.',
};

export function AdminPsychologyPage() {
  const {
    activeRole,
    demoClock,
    users,
    athletes,
    rosters,
    centres,
    psychology,
    psychRecordCredential,
    psychSetLead,
    psychSaveEmergencyPlan,
    psychCreateAssignment,
    psychEndAssignment,
    psychRespondJoinPrompt,
  } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const [centreId, setCentreId] = useState(centres[0]?.id ?? 'centre-main');
  const [tab, setTab] = useState<AdminTab>('assignments');
  const centre = centres.find((c) => c.id === centreId) ?? centres[0];

  const readiness = useMemo(
    () => (centre ? centreReadiness(centre, psychology, rosters, athletes, today) : []),
    [centre, psychology, rosters, athletes, today]
  );
  const gate = canStartScreeningAtCentre(readiness);
  const ordered = [...readiness].sort((a, b) => SETUP_ORDER.indexOf(a.key) - SETUP_ORDER.indexOf(b.key));
  const steps = ordered.map((i) => ({
    key: i.key,
    label: SETUP_COPY[i.key].step,
    done: i.done,
    fixTab: i.fixTab as AdminTab,
  }));
  const next = steps.find((st) => !st.done);
  const nextItem = next ? readiness.find((i) => i.key === next.key) : undefined;

  if (!canManagePsychSetup(activeRole)) {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Admin can open psychology set-up."
      />
    );
  }

  const centreRosters = rosters.filter((r) => (r.centreId ?? 'centre-main') === centreId);
  const centreAthletes = athletes.filter(
    (a) => a.status !== 'Deactivated' && centreIdForAthlete(a, rosters) === centreId
  );
  const psychologists = users.filter((u) => u.roles.includes('Psychologist'));

  return (
    <div className="space-y-5">
      <PageHeader title="Psychology set-up" subtitle={TAB_QUESTIONS[tab]} />

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="psy-centre" className="text-sm font-medium text-slate-900 dark:text-slate-100">
          Centre
        </label>
        <select
          id="psy-centre"
          value={centreId}
          onChange={(e) => setCentreId(e.target.value)}
          className={`${inputClass} w-auto`}
        >
          {centres.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Set-up journey: one next step, then the ordered steps for this centre */}
      {next ? (
        <NextStepCard
          title={SETUP_COPY[next.key].title}
          body={
            <>
              {nextItem?.detail ?? SETUP_COPY[next.key].body}{' '}
              <span className="font-medium">
                {gate.allowed ? 'Screening can already start; this step is still recommended.' : screeningBlockedMessage(gate) + '.'}
              </span>
            </>
          }
          after={SETUP_COPY[next.key].after}
          action={
            <Button type="button" className="min-h-[44px]" onClick={() => setTab(next.fixTab)}>
              {SETUP_TAB_LABEL[next.fixTab]}
            </Button>
          }
        />
      ) : (
        <NextStepCard
          waiting
          title={`${centre?.name ?? 'This centre'} is ready. Screening can start.`}
          body="Assigned psychologists can now screen and support their athletes straight away. No consent step is needed."
          after="Psychologists screen and support athletes. Use Rounds for season check dates and Counts to see progress (no names or scores)."
        />
      )}

      <JourneySteps
        label={`Psychology set-up for ${centre?.name ?? 'this centre'}`}
        steps={steps.map((st) => ({
          label: st.label,
          state: st.done ? 'done' : st.key === next?.key ? 'current' : 'todo',
          owner: 'Admin',
        }))}
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as AdminTab)}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="credentials">Credentials</TabsTrigger>
          <TabsTrigger value="safeguarding">Safeguarding</TabsTrigger>
          <TabsTrigger value="rounds">Rounds</TabsTrigger>
          <TabsTrigger value="counts">Counts</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="mt-4">
          <AssignmentsTab
            centreRosterIds={centreRosters.map((r) => r.id)}
            centreAthleteIds={centreAthletes.map((a) => a.id)}
            psychologistIds={psychologists.map((p) => p.id)}
            onCreate={psychCreateAssignment}
            onEnd={psychEndAssignment}
            onJoin={psychRespondJoinPrompt}
          />
        </TabsContent>

        <TabsContent value="credentials" className="mt-4">
          <SectionCard title="Psychologist credentials">
            <InfoCallout word="Note" className="mb-3">
              The system cannot verify registration numbers.
            </InfoCallout>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {psychologists.map((p) => (
                <CredentialRow
                  key={p.id}
                  userId={p.id}
                  name={p.name}
                  onSave={psychRecordCredential}
                />
              ))}
            </ul>
          </SectionCard>
        </TabsContent>

        <TabsContent value="safeguarding" className="mt-4 space-y-4">
          <SectionCard title="Safeguarding Leads">
            <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">
              Leads see escalated risk flags only, never answers, results or notes.
            </p>
            {leadsForCentre(psychology, centreId).length === 1 && (
              <InfoCallout word="Warning" className="mb-2">
                Only 1 Safeguarding Lead. Name a second Lead so escalations always reach someone.
              </InfoCallout>
            )}
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {users
                .filter((u) => !u.roles.includes('Athlete'))
                .map((u) => {
                  const isLead = leadsForCentre(psychology, centreId).includes(u.id);
                  return (
                    <li key={u.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span className="text-sm text-slate-900 dark:text-slate-100">
                        {u.name}{' '}
                        <span className="text-slate-600 dark:text-slate-300">({u.roles.join(', ')})</span>
                      </span>
                      <label className="inline-flex min-h-[44px] items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isLead}
                          onChange={(e) => {
                            const res = psychSetLead(u.id, centreId, e.target.checked);
                            if (!res.ok) showErrorToast(res.error ?? 'Could not save.');
                            else showActionToast('Saved. Admins can see this.', false);
                          }}
                          className="h-5 w-5"
                        />
                        Safeguarding Lead
                      </label>
                    </li>
                  );
                })}
            </ul>
          </SectionCard>
          <EmergencyPlanForm centreId={centreId} onSave={psychSaveEmergencyPlan} />
        </TabsContent>

        <TabsContent value="rounds" className="mt-4">
          <AdminPsychRoundsTab centreId={centreId} />
        </TabsContent>

        <TabsContent value="counts" className="mt-4">
          <AdminPsychCountsTab centreId={centreId} />
        </TabsContent>
      </Tabs>
    </div>
  );

}

function CredentialRow({
  userId,
  name,
  onSave,
}: {
  userId: string;
  name: string;
  onSave: AmsStore['psychRecordCredential'];
}) {
  const { psychology, users, athletes, rosters, demoClock } = useAmsStore();
  const today = parseClock(demoClock).date;
  const cred = credentialFor(psychology, userId);
  const [editing, setEditing] = useState(false);
  const [type, setType] = useState<PsychCredentialType>(cred?.type ?? 'Performance');
  const [reg, setReg] = useState(cred?.registrationNo ?? '');
  const [exp, setExp] = useState(cred?.expiresOn ?? '');
  const expired = isCredentialExpired(cred, today);
  const days = cred ? credentialExpiresInDays(cred, today) : null;
  return (
    <li className="py-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm text-slate-900 dark:text-slate-100">
          <span className="font-medium">{name}</span>
          <span className="ml-2 text-slate-600 dark:text-slate-300">
            {cred ? `${cred.type}${cred.registrationNo ? ` · ${cred.registrationNo}` : ''}${cred.expiresOn ? ` · expires ${cred.expiresOn}` : ''}` : 'No credential recorded'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {cred?.type === 'Clinical' && expired && (
            <PsychStatusChip kind="blocked" label="Expired: acting as Performance" />
          )}
          {cred && !expired && days !== null && days <= 30 && (
            <PsychStatusChip kind="waiting" label={`Expires in ${days} days`} />
          )}
          <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setEditing((v) => !v)}>
            {cred ? 'Edit' : 'Record credential'}
          </Button>
        </div>
      </div>
      {editing && (
        <div className="grid gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <Field id={`cred-type-${userId}`} label="Type" required>
            <select
              id={`cred-type-${userId}`}
              value={type}
              onChange={(e) => setType(e.target.value as PsychCredentialType)}
              className={inputClass}
            >
              <option value="Clinical">Clinical</option>
              <option value="Performance">Performance</option>
            </select>
          </Field>
          <Field id={`cred-reg-${userId}`} label="Registration number" required={type === 'Clinical'}>
            <input id={`cred-reg-${userId}`} value={reg} onChange={(e) => setReg(e.target.value)} className={inputClass} />
          </Field>
          <Field id={`cred-exp-${userId}`} label="Expires on">
            <input id={`cred-exp-${userId}`} type="date" value={exp} onChange={(e) => setExp(e.target.value)} className={inputClass} />
          </Field>
          <p className="text-xs text-slate-600 dark:text-slate-300">Required fields are marked *</p>
          <div>
            <Button
              type="button"
              className="min-h-[44px]"
              onClick={() => {
                const res = onSave({ userId, type, registrationNo: reg, expiresOn: exp });
                if (!res.ok) showErrorToast(res.error ?? 'Could not save.');
                else {
                  showActionToast('Saved. Admins can see this.', false);
                  setEditing(false);
                }
              }}
            >
              Save credential
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

function EmergencyPlanForm({
  centreId: cid,
  onSave,
}: {
  centreId: string;
  onSave: AmsStore['psychSaveEmergencyPlan'];
}) {
  const { psychology, users, athletes, rosters, demoClock } = useAmsStore();
  const today = parseClock(demoClock).date;
  const plan = emergencyPlanFor(psychology, cid);
  const [form, setForm] = useState({
    regionalDirectorContact: plan?.regionalDirectorContact ?? '',
    emergencyService: plan?.emergencyService ?? '',
    psychiatricService: plan?.psychiatricService ?? '',
    policeStation: plan?.policeStation ?? '',
    sjpuContact: plan?.sjpuContact ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const fields: Array<[keyof typeof form, string, boolean]> = [
    ['regionalDirectorContact', 'Regional Director contact', true],
    ['emergencyService', 'Emergency service', true],
    ['psychiatricService', 'Psychiatric service', true],
    ['policeStation', 'Police station', true],
    ['sjpuContact', 'SJPU contact', false],
  ];
  return (
    <SectionCard title="Emergency plan">
      {!plan && (
        <InfoCallout word="Missing" className="mb-3">
          No emergency plan for this centre. Screening cannot start until it is filled in.
        </InfoCallout>
      )}
      <div className="grid gap-3">
        {fields.map(([key, label, req]) => (
          <Field key={key} id={`plan-${key}`} label={label} required={req}>
            <input
              id={`plan-${key}`}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className={inputClass}
            />
          </Field>
        ))}
        <div className="text-sm text-slate-700 dark:text-slate-200">
          Helpline (fixed): <span className="font-medium">{PSYCH_HELPLINE}</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300">Required fields are marked *</p>
        {error && <InfoCallout word="Fix">{error}</InfoCallout>}
        <div>
          <Button
            type="button"
            className="min-h-[44px]"
            onClick={() => {
              const res = onSave({ centreId: cid, ...form });
              if (!res.ok) setError(res.error ?? 'Could not save.');
              else {
                setError(null);
                showActionToast('Emergency plan saved. Admins and Safeguarding Leads can see it.', false);
              }
            }}
          >
            Save emergency plan
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}

function AssignmentsTab({
  centreRosterIds,
  centreAthleteIds,
  psychologistIds,
  onCreate,
  onEnd,
  onJoin,
}: {
  centreRosterIds: string[];
  centreAthleteIds: string[];
  psychologistIds: string[];
  onCreate: AmsStore['psychCreateAssignment'];
  onEnd: AmsStore['psychEndAssignment'];
  onJoin: AmsStore['psychRespondJoinPrompt'];
}) {
  const { psychology, users, athletes, rosters, demoClock } = useAmsStore();
  const today = parseClock(demoClock).date;
  const [open, setOpen] = useState(false);
  const [psychId, setPsychId] = useState(psychologistIds[0] ?? '');
  const [targetKind, setTargetKind] = useState<'roster' | 'athlete'>('roster');
  const [targetId, setTargetId] = useState('');
  const [startOn, setStartOn] = useState(today);
  const [endOn, setEndOn] = useState('');
  const [error, setError] = useState<string | null>(null);

  const rows = psychology.assignments.filter((a) =>
    'rosterId' in a.target
      ? centreRosterIds.includes(a.target.rosterId)
      : centreAthleteIds.includes(a.target.athleteId)
  );
  const prompts = psychology.rosterJoinPrompts.filter(
    (p) => p.status === 'Pending' && centreRosterIds.includes(p.rosterId)
  );

  return (
    <div className="space-y-4">
      {prompts.map((p) => {
        const ath = athletes.find((a) => a.id === p.athleteId);
        const roster = rosters.find((r) => r.id === p.rosterId);
        return (
          <InfoCallout key={p.id} word="New joiner">
            <span>
              {ath?.name ?? p.athleteId} joined {roster?.name ?? p.rosterId}. Add to psychology support?
            </span>
            <span className="mt-2 flex gap-2">
              <Button type="button" className="min-h-[44px]" onClick={() => onJoin(p.id, true)}>
                Add
              </Button>
              <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => onJoin(p.id, false)}>
                Not now
              </Button>
            </span>
          </InfoCallout>
        );
      })}
      <SectionCard
        title="Assignments"
        action={
          <Button type="button" className="min-h-[44px]" onClick={() => setOpen(true)}>
            Assign Psychologist
          </Button>
        }
      >
        {rows.length === 0 ? (
          <LibraryEmptyState
            variant="nothing-yet"
            title="No assignments yet."
            description="Assign a Psychologist to a roster or athlete to start."
            ctaLabel="Assign Psychologist"
            onCta={() => setOpen(true)}
          />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((a) => {
              const st = psychAssignmentStatus(a, today);
              const psych = users.find((u) => u.id === a.psychologistId);
              const label =
                'rosterId' in a.target
                  ? rosters.find((r) => r.id === (a.target as { rosterId: string }).rosterId)?.name
                  : athletes.find((x) => x.id === (a.target as { athleteId: string }).athleteId)?.name;
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">{label ?? '—'}</div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {psych?.name ?? a.psychologistId} · {a.startOn} to{' '}
                      <span className="font-mono tabular-nums">{a.endOn}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PsychStatusChip
                      kind={st === 'Active' ? 'confirmed' : st === 'Ends soon' ? 'waiting' : 'no-data'}
                      label={st}
                    />
                    {st !== 'Ended' && (
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-[44px]"
                        onClick={() => {
                          const res = onEnd(a.id);
                          if (res.ok) showActionToast('Assignment ended. Admins can see this.', false);
                        }}
                      >
                        End assignment
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Psychologist</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <Field id="as-psych" label="Psychologist" required>
              <select id="as-psych" value={psychId} onChange={(e) => setPsychId(e.target.value)} className={inputClass}>
                {psychologistIds.map((id) => (
                  <option key={id} value={id}>
                    {users.find((u) => u.id === id)?.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="as-kind" label="Cover" required>
              <select
                id="as-kind"
                value={targetKind}
                onChange={(e) => {
                  setTargetKind(e.target.value as 'roster' | 'athlete');
                  setTargetId('');
                }}
                className={inputClass}
              >
                <option value="roster">A roster</option>
                <option value="athlete">One athlete</option>
              </select>
            </Field>
            <Field id="as-target" label={targetKind === 'roster' ? 'Roster' : 'Athlete'} required>
              <select id="as-target" value={targetId} onChange={(e) => setTargetId(e.target.value)} className={inputClass}>
                <option value="">Choose…</option>
                {(targetKind === 'roster'
                  ? rosters.filter((r) => centreRosterIds.includes(r.id)).map((r) => ({ id: r.id, name: r.name }))
                  : athletes.filter((x) => centreAthleteIds.includes(x.id)).map((x) => ({ id: x.id, name: x.name }))
                ).map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="as-start" label="Start date" required>
              <input id="as-start" type="date" value={startOn} onChange={(e) => setStartOn(e.target.value)} className={inputClass} />
            </Field>
            <Field id="as-end" label="End date" required>
              <input id="as-end" type="date" value={endOn} onChange={(e) => setEndOn(e.target.value)} className={inputClass} />
            </Field>
            <p className="text-xs text-slate-600 dark:text-slate-300">Required fields are marked *</p>
            {error && <InfoCallout word="Fix">{error}</InfoCallout>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="min-h-[44px]"
                onClick={() => {
                  if (!targetId) {
                    setError('Choose who this assignment covers.');
                    return;
                  }
                  const res = onCreate({
                    psychologistId: psychId,
                    target: targetKind === 'roster' ? { rosterId: targetId } : { athleteId: targetId },
                    startOn,
                    endOn,
                  });
                  if (!res.ok) setError(res.error ?? 'Could not save.');
                  else {
                    setError(null);
                    setOpen(false);
                    showActionToast('Psychologist assigned. Admins can see this.', false);
                  }
                }}
              >
                Assign
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
