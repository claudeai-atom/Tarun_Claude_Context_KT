// Nutritionist Nutrition › Athletes (08e Part C.2, 08f Parts A/B/E). Two screens:
// 1) Athletes: grouped by assigned roster, then "Individually assigned"; one next best action per athlete.
// 2) Athlete detail: AthleteNutritionTab (tabs Overview · Plan · Follow-up · Assessment).
// 08f: no consent — every assigned athlete can be opened.
import { ChevronRight, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getActiveAssignmentsForAthlete,
  getAgeOnDate,
  getAssignmentStatus,
  getNutritionistStage,
  type NutritionistStageGroup,
} from '../../lib/nutritionRules';
import { cn, formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete, NutritionAssignment } from '../../types/ams';
import { LibraryEmptyState, PageHeader } from '../library/LibraryPrimitives';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { AthleteNutritionTab } from './AthleteNutritionTab';
import { NutritionStatusChip, useNutritionUiState } from './NutritionPrimitives';
import { Button } from '../ui/button';
import { SquadPlanSheet, type SquadPlanPreset } from './SquadPlanSheet';

type Filter = 'all' | NutritionistStageGroup;
const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'needs-action', label: 'Needs my action' },
  { id: 'following', label: 'Following plan' },
];

interface Group {
  key: string;
  rosterId?: string;
  title: string;
  memberCount: number;
  endDate?: string;
  athletes: Athlete[];
}

export function NutritionWorkspacePage() {
  const {
    activeRole,
    activeUserId,
    demoClock,
    athletes,
    rosters,
    nutritionAssignments,
    nutritionStarterForms,
    nutritionPlans,
    lastSquadBatchIdByRoster,
    setNav,
    openAthleteProfile,
  } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const [pickedId, setPickedId] = useNutritionUiState<string>('workspace_athlete', '');
  const [returnTo, setReturnTo] = useNutritionUiState<string>('workspace_return', '');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [squadPreset, setSquadPreset] = useState<SquadPlanPreset | null>(null);

  // The covering assignment per athlete, kept only when it is mine.
  const coveringMine = useMemo(() => {
    const out = new Map<string, NutritionAssignment>();
    athletes.forEach((a) => {
      if (a.status === 'Deactivated') return;
      const cover = getActiveAssignmentsForAthlete(a, nutritionAssignments, rosters, today)[0];
      if (cover && cover.nutritionistId === activeUserId) out.set(a.id, cover);
    });
    return out;
  }, [athletes, nutritionAssignments, rosters, today, activeUserId]);

  const stageOf = (a: Athlete) =>
    getNutritionistStage({ athlete: a, starterForm: nutritionStarterForms[a.id], plans: nutritionPlans });

  if (activeRole !== 'Nutritionist') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Nutritionist can open the Nutrition workspace."
      />
    );
  }

  const picked = pickedId ? athletes.find((a) => a.id === pickedId && coveringMine.has(a.id)) : undefined;
  if (picked) {
    const assignment = coveringMine.get(picked.id)!;
    const roster = rosters.find((r) => r.id === picked.rosterId);
    return (
      <div className="space-y-5">
        <PageHeader
          title={picked.name}
          subtitle={`${roster?.name ?? 'No roster'} · Age ${getAgeOnDate(picked.dateOfBirth, today)} · Assignment ends ${formatDateCompact(assignment.endDate)}`}
          backLabel={
            returnTo === 'nutrition-queue' ? 'Requests' : returnTo === 'athlete-profile' ? 'Athlete profile' : 'Athletes'
          }
          onBack={() => {
            setPickedId('');
            setReturnTo('');
            if (returnTo === 'nutrition-queue') setNav('nutrition-queue');
            else if (returnTo === 'athlete-profile') openAthleteProfile(picked.id, 'nutrition');
          }}
        />
        <AthleteNutritionTab athlete={picked} />
      </div>
    );
  }

  const myAssignments = nutritionAssignments.filter(
    (a) => a.nutritionistId === activeUserId && getAssignmentStatus(a, today) !== 'Ended'
  );
  const covered = athletes
    .filter((a) => coveringMine.has(a.id))
    .sort((a, b) => a.name.localeCompare(b.name));

  const groups: Group[] = [
    ...myAssignments
      .filter((a) => a.targetType === 'Roster')
      .map((a) => {
        const members = covered.filter((x) => coveringMine.get(x.id)?.id === a.id);
        return {
          key: a.id,
          rosterId: a.rosterId,
          title: rosters.find((r) => r.id === a.rosterId)?.name ?? 'Roster',
          memberCount: members.length,
          endDate: a.endDate,
          athletes: members,
        };
      }),
    {
      key: 'individual',
      title: 'Individually assigned',
      memberCount: 0,
      athletes: covered.filter((x) => coveringMine.get(x.id)?.targetType === 'Athlete'),
    },
  ];
  groups[groups.length - 1].memberCount = groups[groups.length - 1].athletes.length;

  const q = search.trim().toLowerCase();
  const matches = (a: Athlete) =>
    (!q || a.name.toLowerCase().includes(q)) && (filter === 'all' || stageOf(a).group === filter);
  const filtering = Boolean(q) || filter !== 'all';

  return (
    <div className="space-y-5">
      <PageHeader title="Athletes" subtitle="Your rosters and athletes, and what each one needs next." />

      {covered.length === 0 ? (
        <LibraryEmptyState
          variant="nothing-yet"
          title="Nothing assigned yet"
          description="No rosters or athletes are assigned to you yet. Admin assigns them."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                aria-label="Search athletes"
                placeholder="Search athletes"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter athletes">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'min-h-[44px] cursor-pointer rounded-full border px-4 text-sm font-medium',
                    filter === f.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100'
                      : 'border-slate-300 text-slate-800 dark:border-slate-700 dark:text-slate-100'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {groups.map((g) => {
            const rows = g.athletes.filter(matches);
            if (rows.length === 0 && (filtering || g.key === 'individual')) return null;
            return (
              <Card key={g.key}>
                <CardHeader className="flex flex-row flex-wrap items-center gap-2 pb-2">
                  <CardTitle className="text-base">{g.title}</CardTitle>
                  <span className="text-sm text-slate-600 dark:text-slate-300">{g.memberCount} athletes</span>
                  {g.endDate && <NutritionStatusChip kind="waiting" label={`Ends ${formatDateCompact(g.endDate)}`} />}
                  {g.rosterId && (
                    <Button
                      type="button"
                      variant="outline"
                      className="ml-auto min-h-[44px] cursor-pointer"
                      onClick={() => setSquadPreset({ rosterIds: [g.rosterId as string] })}
                    >
                      <Users className="h-4 w-4" />
                      <span>Apply squad plan</span>
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="pt-0">
                  {rows.length === 0 ? (
                    <p className="py-2 text-sm text-slate-600 dark:text-slate-300">No athletes in this roster.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {rows.map((a) => (
                        <AthleteRow
                          key={a.id}
                          athlete={a}
                          age={getAgeOnDate(a.dateOfBirth, today)}
                          stage={stageOf(a)}
                          onOpen={() => setPickedId(a.id)}
                          // C11: a later joiner in a roster that had a squad plan, with no plan yet.
                          onApplySquad={
                            g.rosterId &&
                            lastSquadBatchIdByRoster[g.rosterId] &&
                            !nutritionPlans.some((p) => p.athleteId === a.id && p.status !== 'Ended')
                              ? () =>
                                  setSquadPreset({
                                    fromBatchId: lastSquadBatchIdByRoster[g.rosterId as string],
                                    rosterIds: [g.rosterId as string],
                                    athleteIds: [a.id],
                                  })
                              : undefined
                          }
                        />
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {filtering && groups.every((g) => g.athletes.filter(matches).length === 0) && (
            <p className="text-sm text-slate-600 dark:text-slate-300">No athletes match this search or filter.</p>
          )}
        </>
      )}
      <SquadPlanSheet preset={squadPreset} onClose={() => setSquadPreset(null)} />
    </div>
  );
}

function AthleteRow({
  athlete,
  age,
  stage,
  onOpen,
  onApplySquad,
}: {
  athlete: Athlete;
  age: number;
  stage: ReturnType<typeof getNutritionistStage>;
  onOpen: () => void;
  onApplySquad?: () => void;
}) {
  const kind = stage.group === 'following' ? 'published' : 'needs-action';
  const body = (
    <>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
          {athlete.name} <span className="font-normal text-slate-600 dark:text-slate-300">· Age {age}</span>
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-300">{stage.nextAction}</div>
      </div>
      {stage.allergiesUnconfirmed && <NutritionStatusChip kind="warning" label="Allergies not confirmed" />}
      <NutritionStatusChip kind={onApplySquad ? 'needs-action' : kind} label={onApplySquad ? 'Needs plan' : stage.stage} />
    </>
  );
  return (
    <li className="flex items-center gap-2">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-[48px] min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg py-2 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800/60"
      >
        {body}
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
      </button>
      {onApplySquad && (
        <Button type="button" size="sm" variant="outline" className="min-h-[44px] shrink-0 cursor-pointer" onClick={onApplySquad}>
          Apply squad plan
        </Button>
      )}
    </li>
  );
}
