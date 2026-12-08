// Nutrition › Requests (08f Part E, formerly "Nutrition queue"): coach review requests and the
// Nutritionist's athletes with what is waiting. Rows open the athlete inside Nutrition › Athletes,
// never the shared athlete profile. 08f: no consent state.
import { Flag } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  canNutritionistViewAthleteProfile,
  getAgeOnDate,
  getAthleteDisplayPlanStatus,
} from '../../lib/nutritionRules';
import { showActionToast } from '../../lib/toast';
import { cn, formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete } from '../../types/ams';
import {
  DataTable,
  FilterBar,
  LibraryEmptyState,
  PageHeader,
  type DataTableColumn,
} from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { NutritionStatusChip, openAthleteInNutritionWorkspace } from './NutritionPrimitives';

interface QueueRow {
  athlete: Athlete;
  rosterName: string;
  age: number;
  starterStatus: 'Not started' | 'Draft' | 'Submitted';
  planStatus: string;
  waitingSinceDate: string;
}

export function NutritionQueuePage() {
  const {
    activeRole,
    activeUserId,
    demoClock,
    athletes,
    rosters,
    nutritionAssignments,
    nutritionStarterForms,
    nutritionPlans,
    nutritionFollowUps,
    nutritionCoachReviewRequests,
    markCoachReviewRequestReviewed,
    setNav,
    recordNutritionAccess,
  } = useAmsStore();
  // Work happens inside the Nutritionist's Nutrition section, never on the shared athlete profile.
  const openInWorkspace = (athleteId: string) =>
    openAthleteInNutritionWorkspace(athleteId, 'nutrition-queue', setNav);

  const [needsActionOnly, setNeedsActionOnly] = useState(false);
  const [rosterFilter, setRosterFilter] = useState('ALL');
  const [formFilter, setFormFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (activeRole === 'Nutritionist') {
      recordNutritionAccess('Opened Nutrition requests');
    }
  }, [activeRole, activeUserId]);

  const { date: today } = parseClock(demoClock);

  const rows = useMemo<QueueRow[]>(() => {
    if (activeRole !== 'Nutritionist') return [];
    const items: QueueRow[] = [];
    for (const ath of athletes) {
      if (ath.status === 'Deactivated') continue;
      const access = canNutritionistViewAthleteProfile(
        ath,
        activeUserId,
        nutritionAssignments,
        rosters,
        today
      );
      if (!access.assigned || !access.assignment) continue;
      if (access.assignment.nutritionistId !== activeUserId) continue;

      const roster = rosters.find((r) => r.id === ath.rosterId);
      const form = nutritionStarterForms[ath.id];
      const starterStatus: QueueRow['starterStatus'] = form?.status ?? 'Not started';
      const waitingSinceDate = access.assignment.startDate;
      const planStatus = getAthleteDisplayPlanStatus({
        athlete: ath,
        assignments: nutritionAssignments,
        plans: nutritionPlans,
        rosters,
        today,
      });

      items.push({
        athlete: ath,
        rosterName: roster?.name ?? 'Unassigned',
        age: getAgeOnDate(ath.dateOfBirth, today),
        starterStatus,
        planStatus,
        waitingSinceDate,
      });
    }

    // Oldest first
    return items.sort((a, b) => a.waitingSinceDate.localeCompare(b.waitingSinceDate));
  }, [
    activeRole,
    athletes,
    activeUserId,
    nutritionAssignments,
    rosters,
    nutritionStarterForms,
    nutritionPlans,
    today,
  ]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (q && !row.athlete.name.toLowerCase().includes(q)) return false;
      if (needsActionOnly) {
        const needs =
          row.starterStatus !== 'Submitted' ||
          !row.planStatus.startsWith('Published');
        if (!needs) return false;
      }
      if (rosterFilter !== 'ALL' && row.athlete.rosterId !== rosterFilter) return false;
      if (formFilter !== 'ALL' && row.starterStatus !== formFilter) return false;
      return true;
    });
  }, [rows, search, needsActionOnly, rosterFilter, formFilter]);

  if (activeRole !== 'Nutritionist') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Nutritionist can view Nutrition requests."
      />
    );
  }

  const columns: DataTableColumn<QueueRow>[] = [
    {
      key: 'name',
      header: 'Athlete',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {row.athlete.name}
          </span>
          {nutritionFollowUps[row.athlete.id]?.needsReminder && (
            <NutritionStatusChip kind="needs-action" label="Needs a reminder" />
          )}
        </div>
      ),
    },
    {
      key: 'roster',
      header: 'Roster',
      render: (row) => (
        <span className="text-sm">{row.rosterName}</span>
      ),
    },
    {
      key: 'age',
      header: 'Age',
      render: (row) => (
        <span className="font-mono text-sm tabular-nums">{row.age}</span>
      ),
    },
    {
      key: 'starter',
      header: 'Starter form',
      render: (row) => {
        return (
          <NutritionStatusChip
            kind={
              row.starterStatus === 'Submitted'
                ? 'submitted'
                : row.starterStatus === 'Draft'
                ? 'draft'
                : 'not-confirmed'
            }
            label={
              row.starterStatus === 'Submitted'
                ? 'Starter form submitted'
                : `Starter form: ${row.starterStatus}`
            }
          />
        );
      },
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (row) => (
        <NutritionStatusChip
          kind={
            row.planStatus.startsWith('Published')
              ? 'published'
              : row.planStatus.includes('Draft')
              ? 'draft'
              : 'no-data'
          }
          label={row.planStatus}
        />
      ),
    },
    {
      key: 'waiting',
      header: 'Assigned since',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
          {`Assigned since ${formatDateCompact(row.waitingSinceDate)}`}
        </span>
      ),
    },
  ];

  const waitingCoachReviews = nutritionCoachReviewRequests.filter(
    (r) => r.status === 'Waiting'
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Requests"
        subtitle="Coach review requests, and which of your athletes need something next."
      />

      {waitingCoachReviews.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Coach review requests ({waitingCoachReviews.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 dark:divide-slate-800">
            {waitingCoachReviews.map((req) => {
              const ath = athletes.find((a) => a.id === req.athleteId);
              return (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm first:pt-1 last:pb-1"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {ath?.name ?? req.athleteId}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Coach asked for a nutrition review · {req.coachName} ·{' '}
                      <span className="font-mono tabular-nums">
                        {formatDateCompact(req.createdAt.slice(0, 10))}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="min-h-[44px] cursor-pointer"
                      onClick={() => openInWorkspace(req.athleteId)}
                    >
                      Open
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="min-h-[44px] cursor-pointer"
                      onClick={() => {
                        markCoachReviewRequestReviewed(req.id);
                        showActionToast('Marked reviewed.', false);
                      }}
                    >
                      Mark reviewed
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search athlete..."
        quickFilters={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={needsActionOnly}
              onClick={() => setNeedsActionOnly((v) => !v)}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors cursor-pointer',
                needsActionOnly
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              )}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Needs action</span>
            </button>
            <select
              aria-label="Filter by roster"
              value={rosterFilter}
              onChange={(e) => setRosterFilter(e.target.value)}
              className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="ALL">All rosters</option>
              {rosters.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by starter form status"
              value={formFilter}
              onChange={(e) => setFormFilter(e.target.value)}
              className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="ALL">All statuses</option>
              <option value="Not started">Starter form: Not started</option>
              <option value="Draft">Starter form: Draft</option>
              <option value="Submitted">Starter form: Submitted</option>
            </select>
          </div>
        }
        activeChips={[
          ...(needsActionOnly
            ? [
                {
                  key: 'needs-action',
                  label: 'Needs action',
                  onRemove: () => setNeedsActionOnly(false),
                },
              ]
            : []),
          ...(rosterFilter !== 'ALL'
            ? [
                {
                  key: 'roster',
                  label: `Roster: ${rosters.find((r) => r.id === rosterFilter)?.name ?? rosterFilter}`,
                  onRemove: () => setRosterFilter('ALL'),
                },
              ]
            : []),
          ...(formFilter !== 'ALL'
            ? [
                {
                  key: 'status',
                  label: `Status: ${formFilter}`,
                  onRemove: () => setFormFilter('ALL'),
                },
              ]
            : []),
        ]}
        onClearAll={() => {
          setSearch('');
          setNeedsActionOnly(false);
          setRosterFilter('ALL');
          setFormFilter('ALL');
        }}
        shownCount={filteredRows.length}
        totalCount={rows.length}
      />

      <DataTable
        rows={filteredRows}
        columns={columns}
        rowKey={(r) => r.athlete.id}
        onRowClick={(r) => openInWorkspace(r.athlete.id)}
        renderPhoneCard={(r) => ({
          title: r.athlete.name,
          subtitle: `${r.rosterName} · Age ${r.age}`,
          badge: (
            <NutritionStatusChip
              kind={
                r.starterStatus === 'Submitted'
                  ? 'submitted'
                  : r.starterStatus === 'Draft'
                  ? 'draft'
                  : 'not-confirmed'
              }
              label={
                r.starterStatus === 'Submitted'
                  ? 'Starter form submitted'
                  : `Starter form: ${r.starterStatus}`
              }
            />
          ),
          facts: [
            { label: 'Plan', value: r.planStatus },
            {
              label: 'Assigned since',
              value: formatDateCompact(r.waitingSinceDate),
            },
          ],
        })}
        emptySlot={
          rows.length === 0 ? (
            <LibraryEmptyState
              variant="nothing-yet"
              title="No athletes are assigned to you yet."
              description="Admin assigns athletes to Nutritionists."
            />
          ) : (
            <LibraryEmptyState
              variant="no-match"
              title="No matching athletes"
              description="No assigned athletes match the current filters."
              ctaLabel="Clear filters"
              onCta={() => {
                setSearch('');
                setNeedsActionOnly(false);
                setRosterFilter('ALL');
                setFormFilter('ALL');
              }}
            />
          )
        }
      />
    </div>
  );
}
