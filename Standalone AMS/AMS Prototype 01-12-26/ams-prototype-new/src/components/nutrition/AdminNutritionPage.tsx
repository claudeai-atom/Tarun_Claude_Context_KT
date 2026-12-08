// Admin Nutrition (prompt 08e Part B): assign one Nutritionist to several rosters and athletes in
// one action, handle requests, and set coach view and meal logging. Admin never sees diet, plan or
// starter-form content. No in-app consent (08f): Admin only records an informational
// "Data consent on file" flag; no template approval (PM-54, 2026-12-04).
import { ChevronDown, ChevronRight, Search, ShieldCheck, UserCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  getActiveAssignmentsForAthlete,
  getAssignmentStatus,
  isAthleteInRoster,
  maskAdminCount,
} from '../../lib/nutritionRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { addDays, cn, formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type {
  Athlete,
  CoachNutritionViewMode,
  NutritionAssignment,
  NutritionSupportRequest,
} from '../../types/ams';
import {
  ConfirmDialog,
  DataTable,
  DetailSheet,
  LibraryEmptyState,
  PageHeader,
  type DataTableColumn,
} from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { NumberStepper, NutritionStatusChip, useNutritionUiState } from './NutritionPrimitives';

type AdminTab = 'assignments' | 'requests' | 'consent' | 'settings';
const ADMIN_TABS: AdminTab[] = ['assignments', 'requests', 'consent', 'settings'];

const fieldClass =
  'min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

function statusChipKind(st: ReturnType<typeof getAssignmentStatus>) {
  return st === 'Active' ? 'confirmed' : st === 'Ends soon' ? 'waiting' : 'no-data';
}

function requestChipKind(status: NutritionSupportRequest['status']) {
  return status === 'Waiting' ? 'needs-action' : status === 'Assigned' ? 'confirmed' : 'blocked';
}

/** The Nutritionist covering an athlete today (first covering assignment), if any. */
function useCoveringNutritionist() {
  const { nutritionAssignments, rosters, demoClock } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  return (athlete: Athlete) =>
    getActiveAssignmentsForAthlete(athlete, nutritionAssignments, rosters, today)[0]?.nutritionistId;
}

export function AdminNutritionPage() {
  const {
    activeRole,
    demoClock,
    users,
    athletes,
    rosters,
    nutritionAssignments,
    nutritionRequests,
    nutritionAdminSettings,
    nutritionAccessLog,
    decideNutritionRequest,
    endNutritionAssignment,
    updateNutritionAdminSettings,
  } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const coveringOf = useCoveringNutritionist();

  const [storedTab, setTab] = useNutritionUiState<AdminTab>('admin_tab_v2', 'assignments');
  const tab: AdminTab = ADMIN_TABS.includes(storedTab) ? storedTab : 'assignments';
  const [showEnded, setShowEnded] = useState(false);
  const [assignPreset, setAssignPreset] = useState<AssignPreset | null>(null);
  const [endTarget, setEndTarget] = useState<NutritionAssignment | null>(null);
  const [declineReq, setDeclineReq] = useState<NutritionSupportRequest | null>(null);
  const [detailRequest, setDetailRequest] = useState<NutritionSupportRequest | null>(null);

  const activeAthletes = athletes.filter((a) => a.status !== 'Deactivated');
  const sortedRequests = useMemo(
    () => [...nutritionRequests].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [nutritionRequests]
  );
  const waitingCount = sortedRequests.filter((r) => r.status === 'Waiting').length;
  const coveredAthletes = activeAthletes.filter((a) => Boolean(coveringOf(a)));
  const consentOnFileCount = coveredAthletes.filter((a) => a.dataConsentOnFile?.recorded).length;

  if (activeRole !== 'Admin') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Admin can view centre-wide nutrition requests and assignments."
      />
    );
  }

  const nutritionistIdsWithAssignments = Array.from(
    new Set(
      nutritionAssignments
        .filter((a) => showEnded || getAssignmentStatus(a, today) !== 'Ended')
        .map((a) => a.nutritionistId)
    )
  );

  const requestColumns: DataTableColumn<NutritionSupportRequest>[] = [
    {
      key: 'athlete',
      header: 'Athlete',
      render: (r) => {
        const ath = athletes.find((a) => a.id === r.athleteId);
        return (
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{ath?.name ?? r.athleteId}</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {rosters.find((x) => x.id === ath?.rosterId)?.name ?? 'No roster'}
            </div>
          </div>
        );
      },
    },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-sm">{r.reason}</span> },
    {
      key: 'by',
      header: 'Requested by',
      render: (r) => (
        <span className="text-sm">
          {r.requestedByName} · {r.requestedByRole}
        </span>
      ),
    },
    {
      key: 'waiting',
      header: 'Waiting since',
      render: (r) => (
        <span className="font-mono text-sm tabular-nums">{formatDateCompact(r.createdAt.slice(0, 10))}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        r.status === 'Waiting' ? (
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Button
              type="button"
              size="sm"
              className="min-h-[44px] cursor-pointer"
              onClick={() => setAssignPreset({ athleteId: r.athleteId, fromRequestId: r.id })}
            >
              Assign
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-[44px] cursor-pointer"
              onClick={() => setDeclineReq(r)}
            >
              Decline
            </Button>
          </div>
        ) : (
          <NutritionStatusChip kind={requestChipKind(r.status)} label={r.status} />
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nutrition"
        subtitle="Assign Nutritionists to rosters and athletes. Admin never sees diet, plan or starter-form content."
        actions={
          <Button type="button" className="min-h-[44px] cursor-pointer" onClick={() => setAssignPreset({})}>
            <UserCheck className="h-4 w-4" />
            <span>Assign Nutritionist</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Requests waiting', value: waitingCount },
          { label: 'Athletes covered', value: coveredAthletes.length },
          { label: 'Data consent on file', value: consentOnFileCount },
        ].map((c) => (
          <Card key={c.label}>
            <CardContent className="py-4">
              <div className="text-sm font-medium text-slate-600 dark:text-slate-300">{c.label}</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {maskAdminCount(c.value)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as AdminTab)}>
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="requests">Requests ({waitingCount} waiting)</TabsTrigger>
          <TabsTrigger value="consent">Data consent</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="mt-4 space-y-4">
          <label className="flex min-h-[44px] w-fit items-center gap-2 text-sm text-slate-800 dark:text-slate-100">
            <input type="checkbox" checked={showEnded} onChange={(e) => setShowEnded(e.target.checked)} />
            Show ended
          </label>
          {nutritionistIdsWithAssignments.length === 0 ? (
            <LibraryEmptyState
              variant="nothing-yet"
              title="No assignments yet."
              description="Assign a Nutritionist to rosters or athletes to start."
            />
          ) : (
            nutritionistIdsWithAssignments.map((nid) => (
              <NutritionistCard
                key={nid}
                nutritionistId={nid}
                showEnded={showEnded}
                onAdd={() => setAssignPreset({ nutritionistId: nid })}
                onEnd={setEndTarget}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="requests" className="mt-4">
          <DataTable
            rows={sortedRequests}
            columns={requestColumns}
            rowKey={(r) => r.id}
            onRowClick={(r) => setDetailRequest(r)}
            renderPhoneCard={(r) => ({
              title: athletes.find((a) => a.id === r.athleteId)?.name ?? r.athleteId,
              subtitle: `${r.requestedByName} · ${r.requestedByRole}`,
              badge: <NutritionStatusChip kind={requestChipKind(r.status)} label={r.status} />,
              facts: [
                { label: 'Reason', value: r.reason },
                { label: 'Waiting since', value: formatDateCompact(r.createdAt.slice(0, 10)) },
              ],
            })}
            emptySlot={
              <LibraryEmptyState
                variant="nothing-yet"
                title="No requests waiting."
                description="Requests from athletes or coaches will appear here."
              />
            }
          />
        </TabsContent>

        <TabsContent value="consent" className="mt-4">
          <DataConsentPanel athletes={coveredAthletes} />
        </TabsContent>

        <TabsContent value="settings" className="mt-4">
          <SettingsPanel
            coachView={nutritionAdminSettings.coachView}
            lateHours={nutritionAdminSettings.lateMealEntryHours}
            coveragePct={nutritionAdminSettings.defaultCoverageLimitPct}
            onUpdate={updateNutritionAdminSettings}
            accessLog={nutritionAccessLog}
            athleteName={(id) => athletes.find((a) => a.id === id)?.name}
          />
        </TabsContent>
      </Tabs>

      <DetailSheet
        open={Boolean(detailRequest)}
        onClose={() => setDetailRequest(null)}
        title={detailRequest ? athletes.find((a) => a.id === detailRequest.athleteId)?.name ?? '' : ''}
        subtitle={detailRequest ? `Waiting since ${formatDateCompact(detailRequest.createdAt.slice(0, 10))}` : undefined}
      >
        {detailRequest && (
          <dl className="space-y-3 text-sm">
            {[
              ['Status', detailRequest.status],
              ['Requested by', `${detailRequest.requestedByName} · ${detailRequest.requestedByRole}`],
              ['Reason', detailRequest.reason],
              ['Note', detailRequest.note],
              ['Decline reason', detailRequest.notTakenForwardReason],
            ]
              .filter(([, v]) => Boolean(v))
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-medium text-slate-600 dark:text-slate-300">{k}</dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-slate-100">{v}</dd>
                </div>
              ))}
          </dl>
        )}
      </DetailSheet>

      {assignPreset && (
        <AssignNutritionistDialog
          preset={assignPreset}
          onClose={() => setAssignPreset(null)}
          onAssigned={() => setTab('assignments')}
        />
      )}

      <ConfirmDialog
        open={Boolean(endTarget)}
        onOpenChange={(o) => !o && setEndTarget(null)}
        title="End this assignment?"
        description="The Nutritionist loses access today. Records already saved are kept."
        confirmLabel="End assignment"
        onConfirm={() => {
          if (!endTarget) return;
          const res = endNutritionAssignment(endTarget.id);
          if (!res.ok) showErrorToast(res.error ?? 'Could not end the assignment.');
          else showActionToast('Assignment ended. Only Admin sees assignment history.', false);
          setEndTarget(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(declineReq)}
        onOpenChange={(o) => !o && setDeclineReq(null)}
        title="Decline this request?"
        description="Enter a short reason. Do not enter diet or medical details."
        confirmLabel="Decline"
        reasonRequired
        reasonLabel="Short reason"
        onConfirm={(reason) => {
          if (!declineReq) return;
          const res = decideNutritionRequest(declineReq.id, 'Not taken forward', reason.trim());
          if (!res.ok) showErrorToast(res.error ?? 'Could not update the request.');
          else showActionToast('Request declined. The requester sees it was not taken forward.', false);
          setDeclineReq(null);
        }}
      />
    </div>
  );
}

// 08f: informational only. Consent is collected offline by the centre; nothing in the app gates on it.
function DataConsentPanel({ athletes }: { athletes: Athlete[] }) {
  const { rosters, setDataConsentOnFile } = useAmsStore();
  const [q, setQ] = useState('');
  const rows = athletes
    .filter((a) => !q.trim() || a.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Data consent on file (collected offline)</CardTitle>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Informational only. Record when the centre holds signed consent (a guardian's for athletes under 18). It does
          not change who can see nutrition data; access follows the assignment.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
          <input
            aria-label="Search covered athletes"
            placeholder="Search covered athletes"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={cn(fieldClass, 'pl-9')}
          />
        </div>
        {rows.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">No covered athletes.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((a) => {
              const rec = a.dataConsentOnFile;
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{a.name}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {rosters.find((r) => r.id === a.rosterId)?.name ?? 'No roster'}
                      {rec ? ` · ${rec.recorded ? 'Recorded' : 'Cleared'} by ${rec.recordedByName}, ${formatDateCompact(rec.recordedAt.slice(0, 10))}` : ''}
                    </div>
                  </div>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-slate-800 dark:text-slate-100">
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={Boolean(rec?.recorded)}
                      onChange={(e) => {
                        const res = setDataConsentOnFile(a.id, e.target.checked);
                        if (!res.ok) showErrorToast(res.error ?? 'Could not save.');
                      }}
                    />
                    Data consent on file
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function NutritionistCard({
  nutritionistId,
  showEnded,
  onAdd,
  onEnd,
}: {
  nutritionistId: string;
  showEnded: boolean;
  onAdd: () => void;
  onEnd: (a: NutritionAssignment) => void;
}) {
  const { users, athletes, rosters, nutritionAssignments, demoClock } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const coveringOf = useCoveringNutritionist();
  const name = users.find((u) => u.id === nutritionistId)?.name ?? nutritionistId;
  const mine = nutritionAssignments.filter(
    (a) => a.nutritionistId === nutritionistId && (showEnded || getAssignmentStatus(a, today) !== 'Ended')
  );
  const covers = athletes.filter((a) => a.status !== 'Deactivated' && coveringOf(a) === nutritionistId).length;
  const rosterRows = mine.filter((a) => a.targetType === 'Roster');
  const athleteRows = mine.filter((a) => a.targetType === 'Athlete');

  const row = (a: NutritionAssignment, label: string, detail: string) => {
    const st = getAssignmentStatus(a, today);
    return (
      <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
        <div className="min-w-0">
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</div>
          <div className="text-xs text-slate-600 dark:text-slate-300">{detail}</div>
        </div>
        <div className="flex items-center gap-2">
          <NutritionStatusChip kind={statusChipKind(st)} label={st === 'Ended' ? 'Ended' : `${st} · ends ${formatDateCompact(a.endDate)}`} />
          {st !== 'Ended' && (
            <Button type="button" size="sm" variant="outline" className="min-h-[44px] cursor-pointer" onClick={() => onEnd(a)}>
              End
            </Button>
          )}
        </div>
      </li>
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div>
          <CardTitle className="text-base">{name}</CardTitle>
          <p className="text-sm text-slate-600 dark:text-slate-300">Covers {covers} athletes</p>
        </div>
        <Button type="button" variant="outline" className="min-h-[44px] cursor-pointer" onClick={onAdd}>
          Add rosters or athletes
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Rosters</h3>
          {rosterRows.length === 0 ? (
            <p className="py-2 text-sm text-slate-600 dark:text-slate-300">None</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {rosterRows.map((a) => {
                const roster = rosters.find((r) => r.id === a.rosterId);
                const members = athletes.filter((x) => a.rosterId && isAthleteInRoster(x, a.rosterId, rosters)).length;
                return row(a, roster?.name ?? 'Roster', `${members} athletes`);
              })}
            </ul>
          )}
        </section>
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Individual athletes
          </h3>
          {athleteRows.length === 0 ? (
            <p className="py-2 text-sm text-slate-600 dark:text-slate-300">None</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {athleteRows.map((a) => {
                const ath = athletes.find((x) => x.id === a.athleteId);
                return row(a, ath?.name ?? 'Athlete', rosters.find((r) => r.id === ath?.rosterId)?.name ?? 'No roster');
              })}
            </ul>
          )}
        </section>
      </CardContent>
    </Card>
  );
}

interface AssignPreset {
  nutritionistId?: string;
  athleteId?: string;
  fromRequestId?: string;
}

function AssignNutritionistDialog({
  preset,
  onClose,
  onAssigned,
}: {
  preset: AssignPreset;
  onClose: () => void;
  onAssigned: () => void;
}) {
  const { users, athletes, rosters, nutritionAssignments, demoClock, assignNutritionist } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const coveringOf = useCoveringNutritionist();
  const nutritionists = users.filter((u) => u.roles.includes('Nutritionist'));
  const [nutritionistId, setNutritionistId] = useState(preset.nutritionistId ?? nutritionists[0]?.id ?? '');
  const [rosterIds, setRosterIds] = useState<string[]>([]);
  const [athleteIds, setAthleteIds] = useState<string[]>(preset.athleteId ? [preset.athleteId] : []);
  const [search, setSearch] = useState('');
  const [endDate, setEndDate] = useState(addDays(today, 90));
  const nameOf = (id?: string) => users.find((u) => u.id === id)?.name ?? 'another nutritionist';

  const activeAthletes = athletes
    .filter((a) => a.status !== 'Deactivated')
    .sort((a, b) => a.name.localeCompare(b.name));
  const rosterOfAthlete = (a: Athlete) => rosters.find((r) => r.id === a.rosterId);
  const viaRoster = (a: Athlete) => rosters.find((r) => rosterIds.includes(r.id) && isAthleteInRoster(a, r.id, rosters));
  const otherNutritionist = (a: Athlete) => {
    const n = coveringOf(a);
    return n && n !== nutritionistId ? n : undefined;
  };

  const chosen = activeAthletes.filter((a) => viaRoster(a) || athleteIds.includes(a.id));
  const skipped = chosen.filter((a) => otherNutritionist(a));
  const covers = chosen.length - skipped.length;
  const visible = activeAthletes.filter((a) => a.name.toLowerCase().includes(search.trim().toLowerCase()));
  const setPreset = (months: number) => setEndDate(addDays(today, months * 30));

  const submit = () => {
    if (!endDate) return showErrorToast('Choose an end date.');
    const res = assignNutritionist({
      nutritionistId,
      rosterIds,
      athleteIds: athleteIds.filter((id) => {
        const a = activeAthletes.find((x) => x.id === id);
        return a && !viaRoster(a);
      }),
      endDate,
      fromRequestId: preset.fromRequestId,
    });
    if (!res.ok) return showErrorToast(res.error ?? 'Could not assign.');
    showActionToast(
      `Nutritionist assigned to ${res.created} roster(s)/athlete(s). Only ${nameOf(nutritionistId)} sees their nutrition data.`,
      false
    );
    if (res.skippedAthleteNames?.length) {
      showActionToast(`Skipped, already with another nutritionist: ${res.skippedAthleteNames.join(', ')}.`, false);
    }
    onAssigned();
    onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col gap-0 p-0">
        <DialogHeader className="border-b border-slate-200 p-5 dark:border-slate-800">
          <DialogTitle>Assign Nutritionist</DialogTitle>
          <DialogDescription>
            Choose rosters, athletes or both. A roster covers its current members. Each athlete has one nutritionist.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="space-y-1">
            <label htmlFor="assign-nutritionist" className="block text-sm font-medium text-slate-900 dark:text-slate-100">
              Nutritionist
            </label>
            <select id="assign-nutritionist" className={fieldClass} value={nutritionistId} onChange={(e) => setNutritionistId(e.target.value)}>
              {nutritionists.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="space-y-1">
            <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">Rosters</legend>
            {rosters.map((r) => {
              const members = activeAthletes.filter((a) => isAthleteInRoster(a, r.id, rosters)).length;
              const other = nutritionAssignments.find(
                (a) =>
                  a.targetType === 'Roster' &&
                  a.rosterId === r.id &&
                  a.nutritionistId !== nutritionistId &&
                  getAssignmentStatus(a, today) !== 'Ended'
              );
              return (
                <label key={r.id} className="flex min-h-[44px] items-center gap-3 text-sm text-slate-800 dark:text-slate-100">
                  <input
                    type="checkbox"
                    checked={rosterIds.includes(r.id)}
                    onChange={(e) =>
                      setRosterIds((x) => (e.target.checked ? [...x, r.id] : x.filter((y) => y !== r.id)))
                    }
                  />
                  <span className="font-medium">{r.name}</span>
                  <span className="text-slate-600 dark:text-slate-300">{members} athletes</span>
                  {other && (
                    <span className="text-xs text-slate-600 dark:text-slate-300">Already with {nameOf(other.nutritionistId)}</span>
                  )}
                </label>
              );
            })}
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">Athletes</legend>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                aria-label="Search athletes"
                placeholder="Search athletes"
                className={cn(fieldClass, 'pl-9')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="max-h-64 overflow-auto rounded-lg border border-slate-200 px-3 dark:border-slate-800">
              {visible.map((a) => {
                const via = viaRoster(a);
                const other = otherNutritionist(a);
                const disabled = Boolean(via || other);
                return (
                  <label
                    key={a.id}
                    className={cn(
                      'flex min-h-[44px] items-center gap-3 text-sm',
                      disabled ? 'text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-100'
                    )}
                  >
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={Boolean(via) || (!other && athleteIds.includes(a.id))}
                      onChange={(e) =>
                        setAthleteIds((x) => (e.target.checked ? [...x, a.id] : x.filter((y) => y !== a.id)))
                      }
                    />
                    <span className="font-medium">{a.name}</span>
                    <span className="text-xs">{rosterOfAthlete(a)?.name ?? 'No roster'}</span>
                    {via ? (
                      <span className="text-xs">Included via {via.name}</span>
                    ) : other ? (
                      <span className="text-xs">With {nameOf(other)}</span>
                    ) : null}
                  </label>
                );
              })}
              {visible.length === 0 && <p className="py-3 text-sm text-slate-600 dark:text-slate-300">No athletes match.</p>}
            </div>
          </fieldset>

          <div className="space-y-2">
            <label htmlFor="assign-end" className="block text-sm font-medium text-slate-900 dark:text-slate-100">
              End date
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="assign-end"
                type="date"
                required
                min={today}
                className={cn(fieldClass, 'w-auto font-mono')}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              {[1, 3, 6].map((m) => (
                <Button key={m} type="button" variant="outline" size="sm" className="min-h-[44px] cursor-pointer" onClick={() => setPreset(m)}>
                  {m} {m === 1 ? 'month' : 'months'}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-3 border-t border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <p aria-live="polite" className="text-sm text-slate-800 dark:text-slate-100">
            Covers {covers} athletes.
            {skipped.length > 0 &&
              ` ${skipped.length} already have a nutritionist and will be skipped: ${skipped.map((a) => a.name).join(', ')}.`}
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" className="min-h-[44px] cursor-pointer" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              className="min-h-[44px] cursor-pointer"
              disabled={rosterIds.length === 0 && athleteIds.length === 0}
              onClick={submit}
            >
              Assign
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SettingsPanel({
  coachView,
  lateHours,
  coveragePct,
  onUpdate,
  accessLog,
  athleteName,
}: {
  coachView: CoachNutritionViewMode;
  lateHours: number;
  coveragePct: number;
  onUpdate: ReturnType<typeof useAmsStore.getState>['updateNutritionAdminSettings'];
  accessLog: ReturnType<typeof useAmsStore.getState>['nutritionAccessLog'];
  athleteName: (id: string) => string | undefined;
}) {
  const [lateInput, setLateInput] = useState(String(lateHours));
  const [coverageInput, setCoverageInput] = useState(String(coveragePct));
  const [logOpen, setLogOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => setLateInput(String(lateHours)), [lateHours]);
  useEffect(() => setCoverageInput(String(coveragePct)), [coveragePct]);

  const numberSetting = (
    id: string,
    label: string,
    unit: string,
    value: string,
    setValue: (v: string) => void,
    max: number,
    save: (n: number) => void
  ) => (
    <div className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <label htmlFor={id} className="block text-sm font-medium text-slate-900 dark:text-slate-100">
        {label}
      </label>
      <div className="flex items-center gap-2">
        {/* 08f Part D: steppers on Admin numeric settings */}
        <NumberStepper
          id={id}
          label={label}
          value={value === '' ? undefined : Number(value)}
          step={unit === '%' ? 5 : 1}
          min={0}
          max={max}
          unitLabel={unit}
          onChange={(n) => setValue(n === undefined ? '' : String(n))}
        />
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px] cursor-pointer"
          onClick={() => {
            const n = Number(value);
            if (Number.isNaN(n) || n < 0 || n > max) return showErrorToast(`Enter a number between 0 and ${max}.`);
            save(Math.round(n));
          }}
        >
          Save
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Coach view</CardTitle>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            How much nutrition follow-up coaches can see for their roster.
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(['Off', 'Follow-up only', 'Plan and follow-up'] as CoachNutritionViewMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={coachView === mode}
              onClick={() => {
                onUpdate({ coachView: mode });
                showActionToast(`Coach view set to ${mode}. Coaches see this from now on.`, false);
              }}
              className={cn(
                'min-h-[44px] cursor-pointer rounded-lg border px-3 py-2.5 text-left text-sm font-medium',
                coachView === mode
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'border-slate-200 text-slate-800 dark:border-slate-700 dark:text-slate-100'
              )}
            >
              {mode}
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Meal logging</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {numberSetting('admin-late-meal-hours', 'Allow late meal entry for', 'hours', lateInput, setLateInput, 168, (n) => {
            onUpdate({ lateMealEntryHours: n });
            showActionToast(`Late meal entry set to ${n} hours. Applies to all athletes.`, false);
          })}
          {numberSetting('admin-default-coverage-limit', 'Default coverage limit', '%', coverageInput, setCoverageInput, 100, (n) => {
            onUpdate({ defaultCoverageLimitPct: n });
            showActionToast(`Default coverage limit set to ${n}%. Nutritionists see it.`, false);
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3">
          <button
            type="button"
            aria-expanded={logOpen}
            onClick={() => setLogOpen((v) => !v)}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-between text-left"
          >
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldCheck className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              Access log (metadata only · {accessLog.length})
            </CardTitle>
            {logOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </CardHeader>
        {logOpen && (
          <CardContent className="divide-y divide-slate-100 pt-0 text-sm dark:divide-slate-800">
            {accessLog.length === 0 && <p className="py-3 text-slate-600 dark:text-slate-300">No opens recorded yet.</p>}
            {(showAll ? accessLog : accessLog.slice(0, 8)).map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-2 py-2.5">
                <div>
                  <div className="font-medium text-slate-800 dark:text-slate-200">
                    {e.actorName} ({e.actorRole})
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {e.action}
                    {e.athleteId && athleteName(e.athleteId) ? ` · ${athleteName(e.athleteId)}` : ''}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                  {e.timestamp.replace('T', ' ')}
                </span>
              </div>
            ))}
            {accessLog.length > 8 && !showAll && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="min-h-[44px] cursor-pointer text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300"
              >
                Show all ({accessLog.length})
              </button>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}
