import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Droplets,
  History,
  Info,
  RotateCcw,
  Utensils,
  XCircle,
} from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeMealCoverageAndFollowed,
  didTrainingChangeForAthleteOnDate,
  getActiveActionCardsForAthlete,
  getActiveAssignmentsForAthlete,
  getAthleteEffectiveCoverageLimit,
  getPublishedPlanForAthlete,
  getSlotsForDayType,
  hasEverHadAssignmentForAthlete,
  isSlotAllDoNotFollow,
  isWithinLateEntryWindow,
  suggestDayTypeFromCalendar,
} from '../../lib/nutritionRules';
import { getPublicSessions } from '../../lib/privacy';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { addDays, cn, formatDateCompact, parseClock } from '../../lib/utils';
import { formatMealTiming, formatQuantity } from '../../lib/nutritionUnits';
import { useAmsStore } from '../../store/useAmsStore';
import type {
  Athlete,
  NutritionDayType,
  NutritionMealCheckStatus,
  NutritionMealLogEntry,
} from '../../types/ams';
import { LibraryEmptyState, StatusChip } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  CollapsibleSection,
  HalfCircleIcon,
  MealStateCell,
  type MealCheckState,
} from './NutritionPrimitives';

// Icons match MealStateCell (Had it / Partly / Missed).
const MEAL_CHECK_CHOICES: Array<{
  status: NutritionMealCheckStatus;
  icon: (props: { className?: string }) => ReactNode;
}> = [
  { status: 'Had it', icon: ({ className }) => <CheckCircle2 className={className} aria-hidden="true" /> },
  { status: 'Partly', icon: ({ className }) => <HalfCircleIcon className={className} /> },
  { status: 'Missed', icon: ({ className }) => <XCircle className={className} aria-hidden="true" /> },
];

function MealLogStatusIcon({ status }: { status: NutritionMealCheckStatus }) {
  if (status === 'Had it') return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  if (status === 'Partly') return <HalfCircleIcon className="h-3.5 w-3.5 shrink-0" />;
  return <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

export function AthleteNutritionTodayView({
  athlete,
  mode,
}: {
  athlete: Athlete;
  mode: 'today' | 'week';
}) {
  const {
    demoClock,
    rosters,
    sessions,
    nutritionAssignments,
    nutritionPlans,
    nutritionMealLogs,
    nutritionActionCards,
    nutritionFollowUps,
    nutritionAdminSettings,
    nutritionInstructionAcks,
    logAthleteMealCheck,
    ateAsPlannedToday,
    undoAteAsPlanned,
    acknowledgePlanInstruction,
  } = useAmsStore();

  const { date: today } = parseClock(demoClock);
  const publicSessions = useMemo(() => getPublicSessions(sessions), [sessions]);

  const activeAssignments = getActiveAssignmentsForAthlete(
    athlete,
    nutritionAssignments,
    rosters,
    today
  );
  const primaryAssignment = activeAssignments[0];
  const hadPriorAssignment = hasEverHadAssignmentForAthlete(
    athlete,
    nutritionAssignments,
    rosters
  );
  const publishedPlan = getPublishedPlanForAthlete(athlete.id, nutritionPlans);

  const [selectedDate, setSelectedDate] = useState(today);
  const [whatChangedOpen, setWhatChangedOpen] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<NutritionMealLogEntry[] | null>(null);
  const [readGuidanceOpen, setReadGuidanceOpen] = useState(false);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedDate(today);
  }, [today, athlete.id]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const lateWindowDays = useMemo(() => {
    const list: string[] = [today];
    for (let offset = 1; offset <= 7; offset += 1) {
      const d = addDays(today, -offset);
      if (
        isWithinLateEntryWindow(d, today, nutritionAdminSettings.lateMealEntryHours)
      ) {
        list.push(d);
      }
    }
    return list;
  }, [today, nutritionAdminSettings.lateMealEntryHours]);

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)),
    [today]
  );

  const coverageLimitPct = getAthleteEffectiveCoverageLimit(
    athlete.id,
    nutritionFollowUps,
    nutritionAdminSettings
  );

  const weekSummary = useMemo(
    () =>
      computeMealCoverageAndFollowed({
        plan: publishedPlan,
        logs: nutritionMealLogs,
        dates: weekDates,
        publicSessions,
        athleteId: athlete.id,
        coverageLimitPct,
        today,
      }),
    [publishedPlan, nutritionMealLogs, weekDates, publicSessions, athlete.id, coverageLimitPct, today]
  );

  const trainingChanged = didTrainingChangeForAthleteOnDate(
    athlete.id,
    publishedPlan,
    publicSessions,
    today
  );

  const activeCards = getActiveActionCardsForAthlete(
    athlete,
    nutritionActionCards,
    rosters,
    today
  );

  // Guard: no published plan yet
  if (!publishedPlan) {
    return (
      <LibraryEmptyState
        variant="nothing-yet"
        title={
          !primaryAssignment && hadPriorAssignment ? 'Review pending' : 'Plan being prepared.'
        }
        description={
          !primaryAssignment && hadPriorAssignment
            ? 'Your nutrition support period ended. A new assignment can be arranged by your centre.'
            : 'Your nutritionist is building it. You will be told when it is ready.'
        }
      />
    );
  }

  const assignmentEnded = !primaryAssignment && hadPriorAssignment;
  const activeDayType: NutritionDayType =
    selectedDate === today
      ? publishedPlan.confirmedDayType ??
        publishedPlan.suggestedDayType ??
        suggestDayTypeFromCalendar(athlete.id, publicSessions, today)
      : publishedPlan.dayVersions.some(
          (dv) => dv.dayType === suggestDayTypeFromCalendar(athlete.id, publicSessions, selectedDate)
        )
      ? suggestDayTypeFromCalendar(athlete.id, publicSessions, selectedDate)
      : publishedPlan.confirmedDayType ?? publishedPlan.dayVersions[0]?.dayType ?? 'Hard';

  const slotsForSelectedDay = getSlotsForDayType(publishedPlan, activeDayType);
  const isSelectedDateAllowed = isWithinLateEntryWindow(
    selectedDate,
    today,
    nutritionAdminSettings.lateMealEntryHours
  );

  const instructionAcked = nutritionInstructionAcks.some(
    (a) =>
      a.athleteId === athlete.id &&
      a.planId === publishedPlan.id &&
      a.version === publishedPlan.version &&
      a.instructionKey === 'main-instruction'
  );

  const guidanceReadAcked =
    readGuidanceOpen ||
    nutritionInstructionAcks.some(
      (a) =>
        a.athleteId === athlete.id &&
        a.planId === publishedPlan.id &&
        a.version === publishedPlan.version &&
        a.instructionKey === 'timing-guidance'
    );

  const handleAteAsPlanned = () => {
    const res = ateAsPlannedToday(athlete.id);
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not save meals.');
      return;
    }
    setUndoSnapshot(res.previousSnapshot ?? []);
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setUndoSnapshot(null);
      undoTimerRef.current = null;
    }, 5000);
    showActionToast('Marked today’s planned meals as Had it.', false);
  };

  const handleUndoAteAsPlanned = () => {
    if (!undoSnapshot) return;
    undoAteAsPlanned(undoSnapshot);
    setUndoSnapshot(null);
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    showActionToast('Undid Ate as planned.', false);
  };

  if (mode === 'week') {
    return (
      <div className="space-y-4 w-full max-w-full">
        {assignmentEnded && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
            <div className="font-semibold">Review pending</div>
            <p className="mt-0.5 text-slate-600 dark:text-slate-300">
              Your support period ended. You can keep viewing your current plan.
            </p>
          </div>
        )}

        {/* Two separate measures — never combined or compared (plain text lines) */}
        <Card>
          <CardContent className="py-4 space-y-2 text-sm text-slate-700 dark:text-slate-200">
            <p>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                Logging coverage (7 days):{' '}
              </span>
              <span className="font-mono tabular-nums">
                {weekSummary.coveragePct !== null ? `${weekSummary.coveragePct}%` : 'No data'}
              </span>
              <span className="block text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                {weekSummary.mealsLogged} / {weekSummary.mealsPlanned} meals logged
              </span>
            </p>
            <p>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                Plan followed (7 days):{' '}
              </span>
              <span className="font-mono tabular-nums">
                {weekSummary.belowCoverageLimit || weekSummary.followedPct === null
                  ? 'Not enough data'
                  : `${weekSummary.followedPct}%`}
              </span>
              <span className="block text-xs text-slate-600 dark:text-slate-300">
                {weekSummary.belowCoverageLimit
                  ? `Shown when coverage reaches ${weekSummary.coverageLimitPct}%`
                  : 'Calculated from your logged meals only'}
              </span>
            </p>
          </CardContent>
        </Card>

        {/* Calm Day-by-Day Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Last 7 days</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 px-4 dark:divide-slate-800 text-sm">
            {[...weekDates].reverse().map((d) => {
              const daySum = computeMealCoverageAndFollowed({
                plan: publishedPlan,
                logs: nutritionMealLogs,
                dates: [d],
                publicSessions,
                athleteId: athlete.id,
                coverageLimitPct,
                today,
              });
              const canLateFill = isWithinLateEntryWindow(
                d,
                today,
                nutritionAdminSettings.lateMealEntryHours
              );
              // Display only: same day-type and slot selection the summary above uses.
              const dayTypeForDate: NutritionDayType =
                d === today
                  ? publishedPlan.confirmedDayType ??
                    publishedPlan.suggestedDayType ??
                    suggestDayTypeFromCalendar(athlete.id, publicSessions, d)
                  : publishedPlan.dayVersions.some(
                      (dv) => dv.dayType === suggestDayTypeFromCalendar(athlete.id, publicSessions, d)
                    )
                  ? suggestDayTypeFromCalendar(athlete.id, publicSessions, d)
                  : publishedPlan.confirmedDayType ?? publishedPlan.dayVersions[0]?.dayType ?? 'Hard';
              const daySlots =
                daySum.mealsPlanned === 0
                  ? []
                  : getSlotsForDayType(publishedPlan, dayTypeForDate).filter(
                      (sl) => !isSlotAllDoNotFollow(sl)
                    );
              return (
                <div key={d} className="py-3 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {d === today ? `Today · ${formatDateCompact(d)}` : formatDateCompact(d)}
                    </div>
                    {canLateFill && daySum.mealsPlanned > 0 && (
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Open in Today &amp; recent view
                      </span>
                    )}
                  </div>
                  {daySlots.length === 0 ? (
                    <p className="text-xs text-slate-600 dark:text-slate-300">No meals planned</p>
                  ) : (
                    <div
                      className="flex gap-2 overflow-x-auto pb-1"
                      role="list"
                      aria-label={`Meals on ${formatDateCompact(d)}`}
                    >
                      {daySlots.map((sl) => {
                        const entry = nutritionMealLogs.find(
                          (l) =>
                            l.athleteId === athlete.id &&
                            l.scheduledDate === d &&
                            (l.slotId === sl.id || l.slotName === sl.slotName)
                        );
                        const state: MealCheckState = entry ? entry.status : 'No data';
                        return (
                          <div key={sl.id} role="listitem" className="w-40 shrink-0">
                            <MealStateCell
                              state={state}
                              mealName={sl.slotName}
                              className="flex-col items-start"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    );
  }

  // TODAY VIEW
  const noMealsLoggedToday =
    selectedDate === today &&
    slotsForSelectedDay.length > 0 &&
    !slotsForSelectedDay.some((slot) =>
      nutritionMealLogs.some(
        (l) =>
          l.athleteId === athlete.id &&
          l.scheduledDate === today &&
          (l.slotId === slot.id || l.slotName === slot.slotName)
      )
    );

  const timingNotes = [
    { key: 'hydration', title: 'Hydration', text: publishedPlan.hydrationNotes },
    { key: 'before', title: 'Before training', text: publishedPlan.beforeTrainingNotes },
    { key: 'during', title: 'During training', text: publishedPlan.duringTrainingNotes },
    { key: 'after', title: 'After training', text: publishedPlan.afterTrainingNotes },
    { key: 'competition', title: 'Competition', text: publishedPlan.competitionNotes },
  ].filter((n) => n.text.trim());

  return (
    <div className="space-y-4 w-full max-w-full">
      {/* 1. Status: day type, plan version, training changed */}
      {assignmentEnded && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
          <div className="font-semibold">Review pending</div>
          <p className="mt-0.5 text-slate-600 dark:text-slate-300">
            Your support period ended. You can keep viewing your current plan.
          </p>
        </div>
      )}

      <Card>
        <CardContent className="pt-4 space-y-3 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                <Utensils className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>
                  {selectedDate === today ? 'Today' : formatDateCompact(selectedDate)}:{' '}
                  {activeDayType}
                </span>
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusChip label={`Plan v${publishedPlan.version}`} tone="neutral" />
              </div>
              {publishedPlan.goal && (
                <p className="mt-2 text-slate-700 dark:text-slate-200 font-medium">
                  {publishedPlan.goal}
                </p>
              )}
            </div>

            {(publishedPlan.versions.length > 0 || publishedPlan.whatChanged) && (
              <Button
                type="button"
                variant="outline"
                className="min-h-[48px] md:min-h-[44px] px-4 text-sm shrink-0"
                onClick={() => setWhatChangedOpen(true)}
              >
                <History className="h-4 w-4" aria-hidden="true" />
                <span>What changed</span>
              </Button>
            )}
          </div>

          {trainingChanged && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-3 text-sm text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-100"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span className="font-medium">Training changed; check today&apos;s plan.</span>
            </div>
          )}

          {/* 2. Primary first button on Today: Ate as planned */}
          {selectedDate === today && (
            <div className="pt-1 space-y-2">
              <Button
                type="button"
                className="min-h-[48px] w-full text-sm font-semibold"
                onClick={handleAteAsPlanned}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ate as planned</span>
              </Button>
              {noMealsLoggedToday && !undoSnapshot && (
                <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                  No meals logged yet today.
                </p>
              )}
              {undoSnapshot && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-sm text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100">
                  <span>All active meals for today marked Had it.</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="min-h-[48px] px-3 shrink-0"
                    onClick={handleUndoAteAsPlanned}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Undo</span>
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Day Picker for Today + Late Entry Window (48h default) */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Choose day to log">
          {lateWindowDays.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(d)}
              aria-pressed={selectedDate === d}
              className={cn(
                'min-h-[48px] md:min-h-[44px] rounded-xl border px-3.5 py-2 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                selectedDate === d
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
              )}
            >
              {d === today ? 'Today' : formatDateCompact(d)}
            </button>
          ))}
      </div>

      {/* 3. Meal cards: time, meal name, items, Had it / Partly / Missed */}
      <div className="space-y-3">
        {slotsForSelectedDay.map((slot) => {
          const allDoNotFollow = isSlotAllDoNotFollow(slot);
          const hasAnyDoNotFollow = slot.items.some((item) => Boolean(item.doNotFollow));
          const existingLog = nutritionMealLogs.find(
            (l) =>
              l.athleteId === athlete.id &&
              l.scheduledDate === selectedDate &&
              (l.slotId === slot.id || l.slotName === slot.slotName)
          );

          return (
            <Card key={slot.id}>
              <CardContent className="pt-4 space-y-3 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    {slot.timing && (
                      <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{formatMealTiming(slot.timing)}</span>
                      </div>
                    )}
                    <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {slot.slotName}
                    </div>
                  </div>

                  {hasAnyDoNotFollow ? (
                    <StatusChip
                      label="Do not follow"
                      tone="neutral"
                      icon={<AlertCircle className="h-3 w-3 shrink-0" />}
                    />
                  ) : existingLog ? (
                    <div className="text-right space-y-0.5">
                      <StatusChip
                        label={existingLog.status}
                        tone={existingLog.status === 'Had it' ? 'indigo' : 'neutral'}
                        icon={<MealLogStatusIcon status={existingLog.status} />}
                      />
                      <div className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        Logged at {existingLog.loggedAt.slice(11, 16)}
                      </div>
                    </div>
                  ) : (
                    <StatusChip
                      label="No data"
                      tone="neutral"
                      icon={<Clock className="h-3 w-3 shrink-0" />}
                    />
                  )}
                </div>

                {/* Meal Items */}
                <ul className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                  {slot.items.map((item) =>
                    item.doNotFollow ? (
                      <li
                        key={item.id}
                        className="flex flex-col gap-1 text-slate-800 dark:text-slate-200"
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                          <span>Do not follow</span>
                        </div>
                        <span className="text-slate-600 dark:text-slate-300">
                          Your nutritionist is updating this meal.
                        </span>
                      </li>
                    ) : (
                      <li key={item.id} className="text-slate-700 dark:text-slate-200">
                        <span className="font-medium">{item.foodGroup}</span>
                        {item.quantity ? (
                          <span className="text-slate-600 dark:text-slate-300"> · {formatQuantity(item.quantity, item.unit)}</span>
                        ) : null}
                      </li>
                    )
                  )}
                </ul>

                {slot.swapNotes && !allDoNotFollow && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">{slot.swapNotes}</p>
                )}

                {/* Meal Check Buttons (48px touch targets; hidden if Do not follow or outside late-entry window) */}
                {!allDoNotFollow && isSelectedDateAllowed && (
                  <div className="grid grid-cols-3 gap-2 pt-1" role="group" aria-label={`How did ${slot.slotName} go?`}>
                    {MEAL_CHECK_CHOICES.map(({ status, icon: Icon }) => {
                      const active = existingLog?.status === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            const res = logAthleteMealCheck({
                              athleteId: athlete.id,
                              planId: publishedPlan.id,
                              slotId: slot.id,
                              slotName: slot.slotName,
                              dayType: activeDayType,
                              scheduledDate: selectedDate,
                              status,
                            });
                            if (!res.ok) {
                              showErrorToast(res.error ?? 'Could not save check.');
                            }
                          }}
                          className={cn(
                            'min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                            active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{status}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Active Action Cards (if any) */}
      {activeCards.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Today&apos;s helpful reminders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {activeCards.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {c.title}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums shrink-0">
                  Until {formatDateCompact(c.validTo)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 4. Hydration and training notes (collapsed) + Timing guidance Read */}
      {(publishedPlan.instructions.trim() || timingNotes.length > 0) && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Droplets className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Instructions &amp; timing</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {timingNotes.length > 0 && (
              <div className="space-y-2">
                {timingNotes.map((n) => (
                  <CollapsibleSection key={n.key} title={n.title}>
                    <p className="text-slate-700 dark:text-slate-300">{n.text}</p>
                  </CollapsibleSection>
                ))}
              </div>
            )}

            <div>
              <Button
                type="button"
                variant="outline"
                className="min-h-[48px] md:min-h-[44px] w-full sm:w-auto"
                onClick={() => {
                  setReadGuidanceOpen(true);
                  acknowledgePlanInstruction(
                    athlete.id,
                    publishedPlan.id,
                    publishedPlan.version,
                    'timing-guidance'
                  );
                }}
              >
                <Info className="h-4 w-4" aria-hidden="true" />
                <span>{guidanceReadAcked ? 'Read ✓' : 'Read'}</span>
              </Button>
            </div>

            {/* 5. Important instruction (requires Got it) */}
            {publishedPlan.instructions.trim() && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 space-y-2 dark:border-indigo-900 dark:bg-indigo-950/30">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Important instruction
                </div>
                <p className="text-slate-700 dark:text-slate-200">
                  {publishedPlan.instructions}
                </p>
                {instructionAcked ? (
                  <StatusChip
                    label="Got it"
                    tone="indigo"
                    icon={<CheckCircle2 className="h-3 w-3 shrink-0" />}
                  />
                ) : (
                  <Button
                    type="button"
                    className="min-h-[48px] md:min-h-[44px] w-full sm:w-auto"
                    onClick={() => {
                      const res = acknowledgePlanInstruction(
                        athlete.id,
                        publishedPlan.id,
                        publishedPlan.version,
                        'main-instruction'
                      );
                      if (res.ok) showActionToast('Marked Got it.', false);
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Got it</span>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* What changed Modal (the dialog itself scrolls; no inner scroll box) */}
      <Dialog open={whatChangedOpen} onOpenChange={setWhatChangedOpen}>
        <DialogContent className="max-w-md w-[calc(100vw-24px)] rounded-xl">
          <DialogHeader>
            <DialogTitle>What changed</DialogTitle>
            <DialogDescription>
              Published plan versions for your current nutrition support.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            {publishedPlan.versions.length === 0 ? (
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="font-semibold">Version {publishedPlan.version}</div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  {publishedPlan.whatChanged || 'Initial plan published.'}
                </p>
              </div>
            ) : (
              [...publishedPlan.versions]
                .sort((a, b) => b.version - a.version)
                .map((ver) => (
                  <div
                    key={ver.version}
                    className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Version {ver.version}
                      </span>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        {formatDateCompact(ver.publishedAt.slice(0, 10))}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">
                      {ver.whatChanged}
                    </p>
                  </div>
                ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
