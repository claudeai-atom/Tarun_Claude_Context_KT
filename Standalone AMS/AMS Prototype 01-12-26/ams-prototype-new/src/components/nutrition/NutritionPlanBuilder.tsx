import { Ban, CalendarCheck, Copy, Lock, Plus, Send, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluatePlanPublishChecks,
  findPlanConflicts,
  formatTemplateChoiceLabel,
  formatNutritionTarget,
  getLatestBodyMass,
} from '../../lib/nutritionRules';
import { formatMealTiming, formatQuantity } from '../../lib/nutritionUnits';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { cn, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import {
  ALLERGEN_OPTIONS,
  NUTRITION_DAY_TYPES,
  NUTRITION_TEMPLATE_PREFERENCES,
  type AllergenOption,
  type Athlete,
  type NutritionDayType,
  type NutritionMealItem,
  type NutritionPlan,
  type NutritionTemplatePreference,
} from '../../types/ams';
import { ConfirmDialog, StatusChip, StickyActionBar } from '../library/LibraryPrimitives';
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
  InfoCallout,
  NavSafeStickyBar,
  NutritionStatusChip,
  PlanCheckList,
  type NutritionStatusKind,
  type PlanCheckItem,
  MealTimingPicker,
  QuantityInput,
} from './NutritionPrimitives';

export function NutritionPlanBuilder({
  athlete,
  assignmentEnded = false,
  onJumpToSection,
}: {
  athlete: Athlete;
  assignmentEnded?: boolean;
  onJumpToSection?: (target: 'profile' | 'targets') => void;
}) {
  const {
    demoClock,
    athletes,
    nutritionTemplates,
    nutritionPlans,
    nutritionStarterForms,
    nutritionTargets,
    testResults,
    libraryTests,
    nutritionSquadBatches,
    setPlanAllergenReviewed,
    createNutritionPlan,
    createNewPlanVersionDraft,
    saveNutritionPlanDraft,
    confirmPlanDayType,
    publishNutritionPlan,
    endNutritionPlan,
  } = useAmsStore();

  const { date: today } = parseClock(demoClock);
  const bodyMass = getLatestBodyMass(athlete.id, testResults, libraryTests);

  const athletePlans = useMemo(
    () =>
      nutritionPlans
        .filter((p) => p.athleteId === athlete.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [nutritionPlans, athlete.id]
  );

  const draftPlan = athletePlans.find((p) => p.status === 'Draft');
  const publishedPlan = athletePlans.find((p) => p.status === 'Published');
  const endedPlans = athletePlans.filter((p) => p.status === 'Ended');

  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const activePlan =
    athletePlans.find((p) => p.id === selectedPlanId) ??
    draftPlan ??
    publishedPlan ??
    endedPlans[0];

  const [activeDayTab, setActiveDayTab] = useState<NutritionDayType>('Hard');
  const [newPlanModalOpen, setNewPlanModalOpen] = useState(false);
  const [newSourceType, setNewSourceType] = useState<'Template' | 'Copy' | 'Blank'>('Template');
  const [selectedTplId, setSelectedTplId] = useState('');
  const [selectedCopyPlanId, setSelectedCopyPlanId] = useState('');
  const [endPlanTarget, setEndPlanTarget] = useState<NutritionPlan | null>(null);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);

  const activeTemplates = useMemo(
    () => nutritionTemplates.filter((t) => t.status === 'Active'),
    [nutritionTemplates]
  );

  const copyablePlans = useMemo(
    () => nutritionPlans.filter((p) => p.versions.length > 0 || p.dayVersions.length > 0),
    [nutritionPlans]
  );

  const starterForm = nutritionStarterForms[athlete.id];
  const athleteTargets = nutritionTargets.filter((t) => t.athleteId === athlete.id);

  const checkResult = useMemo(() => {
    if (!activePlan) return null;
    return evaluatePlanPublishChecks({
      plan: activePlan,
      starterForm,
      athleteTargets,
      athlete,
      today,
    });
  }, [activePlan, starterForm, athleteTargets, athlete, today]);

  const effectiveDayVersion = activePlan
    ? activePlan.dayVersions.find((dv) => dv.dayType === activeDayTab) ?? activePlan.dayVersions[0]
    : undefined;

  const openNewPlanModal = () => {
    setNewSourceType(activeTemplates.length > 0 ? 'Template' : 'Blank');
    setSelectedTplId(activeTemplates[0]?.id ?? '');
    setSelectedCopyPlanId(copyablePlans[0]?.id ?? '');
    setNewPlanModalOpen(true);
  };

  const handleCreatePlan = () => {
    const res = createNutritionPlan({
      athleteId: athlete.id,
      sourceType: newSourceType,
      sourceTemplateId: newSourceType === 'Template' ? selectedTplId : undefined,
      copiedFromPlanId: newSourceType === 'Copy' ? selectedCopyPlanId : undefined,
    });
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not create plan.');
      return;
    }
    showActionToast(
      newSourceType === 'Copy'
        ? 'Plan copied without athlete name, allergies, or personal notes.'
        : 'New draft plan created.', false
    );
    if (res.planId) setSelectedPlanId(res.planId);
    setNewPlanModalOpen(false);
  };

  const addDayVersion = (dayType: NutritionDayType) => {
    if (!activePlan || activePlan.status !== 'Draft') return;
    if (activePlan.dayVersions.some((d) => d.dayType === dayType)) {
      setActiveDayTab(dayType);
      return;
    }
    saveNutritionPlanDraft(activePlan.id, {
      dayVersions: [
        ...activePlan.dayVersions,
        {
          id: `dv-${Date.now()}`,
          dayType,
          slots: [
            {
              id: `slot-${Date.now()}`,
              slotName: 'Breakfast',
              timing: { mode: 'Clock', time: '08:00' },
              items: [],
            },
          ],
        },
      ],
    });
    setActiveDayTab(dayType);
  };

  const updateDaySlots = (
    dayVersionId: string,
    updater: (slots: NonNullable<typeof effectiveDayVersion>['slots']) => NonNullable<typeof effectiveDayVersion>['slots']
  ) => {
    if (!activePlan || activePlan.status !== 'Draft') return;
    saveNutritionPlanDraft(activePlan.id, {
      dayVersions: activePlan.dayVersions.map((dv) =>
        dv.id === dayVersionId ? { ...dv, slots: updater(dv.slots) } : dv
      ),
    });
  };

  const addItemToPlanSlot = (dayVersionId: string, slotId: string) => {
    const item: NutritionMealItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodGroup: '',
      quantity: 100,
      unit: 'g',
      allergenTags: [],
      preferenceTag:
        starterForm?.foodPreference && starterForm.foodPreference !== 'Other'
          ? starterForm.foodPreference
          : 'Veg',
    };
    updateDaySlots(dayVersionId, (slots) =>
      slots.map((s) => (s.id === slotId ? { ...s, items: [...s.items, item] } : s))
    );
  };

  const handlePublish = () => {
    if (!activePlan) return;
    const res = publishNutritionPlan(activePlan.id, activePlan.whatChanged);
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not publish plan.');
      return;
    }
    showActionToast(`Plan v${activePlan.version} published.`, false);
  };

  const jumpToCheckTarget = (jumpTarget: 'profile' | 'meals' | 'targets') => {
    if (jumpTarget === 'meals') {
      document
        .getElementById('plan-meals-section')
        ?.scrollIntoView({ behavior: 'smooth' });
    } else {
      onJumpToSection?.(jumpTarget);
    }
  };

  const planChecks: PlanCheckItem[] = checkResult
    ? checkResult.checks.map((chk) => ({
        key: chk.key,
        label: chk.label,
        passed: chk.passed,
        detail: chk.reason,
        onJump: () => jumpToCheckTarget(chk.jumpTarget),
        jumpLabel: 'Go to',
      }))
    : [];

  const planAllergenClashes = useMemo(
    () =>
      activePlan
        ? Array.from(new Set(findPlanConflicts(activePlan, starterForm).allergyConflicts.flatMap((c) => c.matchedAllergens)))
        : [],
    [activePlan, starterForm]
  );

  // Read-only: per-item conflict sentences, same wording as the publish checks.
  const itemConflictText = useMemo(() => {
    const map = new Map<string, string[]>();
    if (!activePlan) return map;
    const conflicts = findPlanConflicts(activePlan, starterForm);
    const push = (k: string, msg: string) => map.set(k, [...(map.get(k) ?? []), msg]);
    for (const c of conflicts.allergyConflicts) {
      push(
        `${c.dayType}|${c.itemId}`,
        `Allergy conflict in ${c.foodGroup} (${c.matchedAllergens.join(', ')}).`
      );
    }
    for (const c of conflicts.preferenceConflicts) {
      push(`${c.dayType}|${c.itemId}`, `Food-preference conflict in ${c.foodGroup}.`);
    }
    return map;
  }, [activePlan, starterForm]);

  // "What changed" preview for the publish confirm (display-only, from existing data).
  const previousPublished = activePlan
    ? activePlan.versions.slice(-1)[0] ??
      (publishedPlan && publishedPlan.id !== activePlan.id ? publishedPlan : undefined)
    : undefined;
  const countSlots = (dvs: NutritionPlan['dayVersions']) =>
    dvs.reduce((n, dv) => n + dv.slots.length, 0);

  const fieldCls =
    'w-full min-h-[48px] md:min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-70 dark:border-slate-700 dark:bg-slate-800';
  const btnCls = 'min-h-[48px] md:min-h-[44px]';

  const planStatusKind = (status: NutritionPlan['status']): NutritionStatusKind =>
    status === 'Published' ? 'published' : status === 'Draft' ? 'draft' : 'no-data';

  return (
    <div className="space-y-4 text-sm">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {assignmentEnded && (
            <StatusChip label="Review pending" tone="slate" icon={<Lock className="h-3.5 w-3.5" />} />
          )}
          {athletePlans.length > 0 && (
            <select
              aria-label="Select athlete plan"
              value={activePlan?.id ?? ''}
              onChange={(e) => setSelectedPlanId(e.target.value)}
              className="min-h-[48px] md:min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {athletePlans.map((p) => (
                <option key={p.id} value={p.id}>
                  v{p.version} · {p.status}
                  {p.publishedAt ? ` (${p.publishedAt.slice(0, 10)})` : ''}
                </option>
              ))}
            </select>
          )}
        </div>
        <Button
          type="button"
          variant={activePlan ? 'outline' : 'default'}
          className={btnCls}
          onClick={openNewPlanModal}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New plan</span>
        </Button>
      </div>

      {!activePlan ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <div className="text-base font-semibold">Plan: None</div>
            <p className="text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              Start a nutrition plan from one of your templates, copy another plan without personal details, or start blank.
            </p>
            <Button type="button" className={btnCls} onClick={openNewPlanModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New plan</span>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Plan Summary & Lifecycle Controls */}
          <Card>
            <CardHeader className="border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">
                    Nutrition plan v{activePlan.version}
                  </CardTitle>
                  <NutritionStatusChip
                    kind={planStatusKind(activePlan.status)}
                    label={
                      activePlan.status === 'Published'
                        ? `Published (v${activePlan.version})`
                        : activePlan.status
                    }
                  />
                  {assignmentEnded && <StatusChip label="Review pending" tone="slate" />}
                  {/* 08f Part F: squad plan origin + customised flag */}
                  {activePlan.batchId && (
                    <StatusChip
                      tone="neutral"
                      label={`From squad plan · ${(nutritionSquadBatches.find((b) => b.id === activePlan.batchId)?.createdAt ?? activePlan.createdAt).slice(0, 10)}`}
                    />
                  )}
                  {activePlan.customised && <StatusChip tone="indigo" label="Customised" />}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activePlan.status === 'Published' && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        className={btnCls}
                        onClick={() => {
                          const res = createNewPlanVersionDraft(activePlan.id);
                          if (res.ok && res.planId) {
                            setSelectedPlanId(res.planId);
                            showActionToast('Created new Draft version.', false);
                          }
                        }}
                      >
                        Revise (new version)
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className={btnCls}
                        onClick={() => setEndPlanTarget(activePlan)}
                      >
                        End plan
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-4 space-y-5">
              {activePlan.status === 'Ended' && (
                <InfoCallout word="Ended">
                  Ended by {activePlan.endedByName} on{' '}
                  <span className="font-mono">{activePlan.endedAt?.replace('T', ' ')}</span> ·
                  Reason: {activePlan.endReason}
                </InfoCallout>
              )}

              {/* Day-type suggestion from calendar + confirm (never recalculates targets) */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="min-w-0">
                  <span className="font-medium">
                    Calendar day-type suggestion for {today}:{' '}
                    <strong>{activePlan.suggestedDayType ?? 'Moderate'}</strong>
                  </span>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Confirming day type updates today&apos;s meal view only and never recalculates targets.
                    {activePlan.confirmedDayType &&
                      ` · Confirmed: ${activePlan.confirmedDayType}`}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Confirm day type"
                    value={
                      activePlan.confirmedDayType ?? activePlan.suggestedDayType ?? 'Moderate'
                    }
                    onChange={(e) => {
                      const chosen = e.target.value as NutritionDayType;
                      confirmPlanDayType(activePlan.id, chosen);
                      setActiveDayTab(chosen);
                      showActionToast(`Confirmed day type: ${chosen}.`, false);
                    }}
                    className="min-h-[48px] md:min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {NUTRITION_DAY_TYPES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    className={btnCls}
                    onClick={() => {
                      const d =
                        activePlan.confirmedDayType ??
                        activePlan.suggestedDayType ??
                        'Moderate';
                      confirmPlanDayType(activePlan.id, d);
                      setActiveDayTab(d);
                      showActionToast(`Confirmed day type: ${d}.`, false);
                    }}
                  >
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Confirm day type</span>
                  </Button>
                </div>
              </div>

              {/* Metadata & Goal */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label htmlFor="plan-goal" className="text-sm font-medium block">
                    Goal
                  </label>
                  {activePlan.status === 'Draft' ? (
                    <input
                      id="plan-goal"
                      value={activePlan.goal}
                      onChange={(e) =>
                        saveNutritionPlanDraft(activePlan.id, { goal: e.target.value })
                      }
                      placeholder="Plain-language goal for this plan..."
                      className={fieldCls}
                    />
                  ) : (
                    <div id="plan-goal" className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                      {activePlan.goal || '—'}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="plan-start" className="text-sm font-medium block">
                      Start date
                    </label>
                    <input
                      id="plan-start"
                      type="date"
                      disabled={activePlan.status !== 'Draft'}
                      value={activePlan.startDate}
                      onChange={(e) =>
                        saveNutritionPlanDraft(activePlan.id, { startDate: e.target.value })
                      }
                      className={`${fieldCls} font-mono`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="plan-review" className="text-sm font-medium block">
                      Review date
                    </label>
                    <input
                      id="plan-review"
                      type="date"
                      disabled={activePlan.status !== 'Draft'}
                      value={activePlan.reviewDate}
                      onChange={(e) =>
                        saveNutritionPlanDraft(activePlan.id, { reviewDate: e.target.value })
                      }
                      className={`${fieldCls} font-mono`}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label htmlFor="plan-what-changed" className="text-sm font-medium block">
                    What changed
                  </label>
                  <input
                    id="plan-what-changed"
                    disabled={activePlan.status !== 'Draft'}
                    value={activePlan.whatChanged}
                    onChange={(e) =>
                      saveNutritionPlanDraft(activePlan.id, { whatChanged: e.target.value })
                    }
                    placeholder="Summary of changes in this version"
                    className={fieldCls}
                  />
                </div>
              </div>

              {/* Linked Targets */}
              <div className="space-y-2">
                <div className="font-semibold">Linked targets</div>
                {athleteTargets.length === 0 ? (
                  <div className="text-slate-600 dark:text-slate-300">
                    No targets set yet. You can add targets on the Targets tab.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {athleteTargets.map((t) => {
                      const checked = activePlan.targetIds.includes(t.id);
                      return (
                        <label
                          key={t.id}
                          className="flex min-h-[48px] md:min-h-[44px] items-start gap-2 rounded-lg border border-slate-200 p-3 cursor-pointer dark:border-slate-800"
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 h-4 w-4"
                            disabled={activePlan.status !== 'Draft'}
                            checked={checked}
                            onChange={() => {
                              const nextIds = checked
                                ? activePlan.targetIds.filter((id) => id !== t.id)
                                : [...activePlan.targetIds, t.id];
                              saveNutritionPlanDraft(activePlan.id, { targetIds: nextIds });
                            }}
                          />
                          <div className="min-w-0">
                            <div className="font-medium">
                              {t.name === 'Other' && t.customName ? t.customName : t.name}:{' '}
                              {formatNutritionTarget(t, bodyMass)}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300">
                              Reason: {t.reason}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Day types | meal editor | plan check */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[200px_minmax(0,1fr)_320px] lg:items-start">
            {/* Left: day types */}
            <nav aria-label="Day types" className="space-y-3">
              <div className="text-sm font-semibold">Day types</div>
              <div
                role="tablist"
                aria-orientation="vertical"
                className="flex flex-wrap gap-2 lg:flex-col"
              >
                {activePlan.dayVersions.map((dv) => {
                  const selected = effectiveDayVersion?.id === dv.id;
                  return (
                    <button
                      key={dv.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveDayTab(dv.dayType)}
                      className={cn(
                        'min-h-[48px] md:min-h-[44px] rounded-lg border px-3 text-left text-sm font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                        selected
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-200'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      )}
                    >
                      {dv.dayType}
                    </button>
                  );
                })}
              </div>
              {activePlan.status === 'Draft' &&
                NUTRITION_DAY_TYPES.some(
                  (d) => !activePlan.dayVersions.some((dv) => dv.dayType === d)
                ) && (
                  <div className="flex flex-wrap gap-2 lg:flex-col">
                    {NUTRITION_DAY_TYPES.filter(
                      (d) => !activePlan.dayVersions.some((dv) => dv.dayType === d)
                    ).map((d) => (
                      <Button
                        key={d}
                        type="button"
                        size="sm"
                        variant="outline"
                        className={cn(btnCls, 'lg:justify-start')}
                        onClick={() => addDayVersion(d)}
                      >
                        + {d}
                      </Button>
                    ))}
                  </div>
                )}
            </nav>

            {/* Centre: meal editor for the selected day type */}
            <Card id="plan-meals-section" className="min-w-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Day-type meal options &amp; swaps
                  {effectiveDayVersion ? ` · ${effectiveDayVersion.dayType}` : ''}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {effectiveDayVersion && (
                  <div className="space-y-3">
                    {effectiveDayVersion.slots.map((slot) => (
                      <div
                        key={slot.id}
                        className="rounded-lg border border-slate-200 p-3 space-y-3 dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {activePlan.status === 'Draft' ? (
                            <div className="grid grid-cols-1 gap-2 flex-1 min-w-0 sm:grid-cols-2">
                              <input
                                aria-label="Meal slot name"
                                value={slot.slotName}
                                onChange={(e) =>
                                  updateDaySlots(effectiveDayVersion.id, (slots) =>
                                    slots.map((s) =>
                                      s.id === slot.id ? { ...s, slotName: e.target.value } : s
                                    )
                                  )
                                }
                                className={`${fieldCls} font-semibold`}
                              />
                              <MealTimingPicker
                                label="Meal timing"
                                value={slot.timing}
                                onChange={(timing) =>
                                  updateDaySlots(effectiveDayVersion.id, (slots) =>
                                    slots.map((s) => (s.id === slot.id ? { ...s, timing } : s))
                                  )
                                }
                              />
                            </div>
                          ) : (
                            <div>
                              <span className="font-semibold">{slot.slotName}</span>{' '}
                              <span className="text-xs text-slate-600 dark:text-slate-300">
                                · {formatMealTiming(slot.timing)}
                              </span>
                            </div>
                          )}

                          {activePlan.status === 'Draft' && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className={btnCls}
                              onClick={() => addItemToPlanSlot(effectiveDayVersion.id, slot.id)}
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                              <span>Add item</span>
                            </Button>
                          )}
                        </div>

                        {slot.items.map((item) => {
                          const conflictLines =
                            itemConflictText.get(`${effectiveDayVersion.dayType}|${item.id}`) ?? [];
                          return (
                            <div
                              key={item.id}
                              className={cn(
                                'rounded-lg border p-3 space-y-2',
                                item.doNotFollow
                                  ? 'border-slate-900 bg-slate-100 dark:border-slate-300 dark:bg-slate-800'
                                  : 'border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-800/30'
                              )}
                            >
                              {item.doNotFollow && (
                                <div className="flex flex-wrap items-center gap-2">
                                  <StatusChip
                                    label="Do not follow"
                                    tone="slate"
                                    icon={<Ban className="h-3.5 w-3.5" />}
                                  />
                                  {item.doNotFollowReason && (
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                      {item.doNotFollowReason}
                                    </span>
                                  )}
                                </div>
                              )}

                              {conflictLines.length > 0 && (
                                <div className="flex flex-wrap items-start gap-2">
                                  <NutritionStatusChip kind="blocked" label="Blocked" />
                                  <div className="min-w-0 space-y-0.5 text-sm text-slate-800 dark:text-slate-200">
                                    {conflictLines.map((line) => (
                                      <p key={line}>{line}</p>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {activePlan.status === 'Draft' ? (
                                <>
                                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.5fr_1fr_130px_auto] items-center">
                                    <input
                                      aria-label="Food group / item"
                                      value={item.foodGroup}
                                      onChange={(e) =>
                                        updateDaySlots(effectiveDayVersion.id, (slots) =>
                                          slots.map((s) =>
                                            s.id === slot.id
                                              ? {
                                                  ...s,
                                                  items: s.items.map((it) =>
                                                    it.id === item.id
                                                      ? { ...it, foodGroup: e.target.value }
                                                      : it
                                                  ),
                                                }
                                              : s
                                          )
                                        )
                                      }
                                      placeholder="Food group / item"
                                      className={fieldCls}
                                    />
                                    <QuantityInput
                                      label="Amount"
                                      quantity={item.quantity}
                                      unit={item.unit}
                                      onChange={({ quantity, unit }) =>
                                        updateDaySlots(effectiveDayVersion.id, (slots) =>
                                          slots.map((s) =>
                                            s.id === slot.id
                                              ? {
                                                  ...s,
                                                  items: s.items.map((it) =>
                                                    it.id === item.id ? { ...it, quantity: quantity ?? 0, unit } : it
                                                  ),
                                                }
                                              : s
                                          )
                                        )
                                      }
                                    />
                                    <select
                                      aria-label="Preference tag"
                                      value={item.preferenceTag}
                                      onChange={(e) =>
                                        updateDaySlots(effectiveDayVersion.id, (slots) =>
                                          slots.map((s) =>
                                            s.id === slot.id
                                              ? {
                                                  ...s,
                                                  items: s.items.map((it) =>
                                                    it.id === item.id
                                                      ? {
                                                          ...it,
                                                          preferenceTag: e.target
                                                            .value as NutritionTemplatePreference,
                                                        }
                                                      : it
                                                  ),
                                                }
                                              : s
                                          )
                                        )
                                      }
                                      className={fieldCls}
                                    >
                                      {NUTRITION_TEMPLATE_PREFERENCES.map((p) => (
                                        <option key={p} value={p}>
                                          {p}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDaySlots(effectiveDayVersion.id, (slots) =>
                                          slots.map((s) =>
                                            s.id === slot.id
                                              ? {
                                                  ...s,
                                                  items: s.items.filter((it) => it.id !== item.id),
                                                }
                                              : s
                                          )
                                        )
                                      }
                                      aria-label="Remove item"
                                      className="inline-flex h-12 w-12 md:h-11 md:w-11 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                      Allergens:
                                    </span>
                                    {ALLERGEN_OPTIONS.map((alg) => (
                                      <label
                                        key={alg}
                                        className="inline-flex min-h-[48px] md:min-h-[44px] items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs cursor-pointer dark:border-slate-700 dark:bg-slate-900"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={item.allergenTags.includes(alg)}
                                          onChange={() => {
                                            const has = item.allergenTags.includes(alg);
                                            const nextTags: AllergenOption[] = has
                                              ? item.allergenTags.filter((x) => x !== alg)
                                              : [...item.allergenTags, alg];
                                            updateDaySlots(effectiveDayVersion.id, (slots) =>
                                              slots.map((s) =>
                                                s.id === slot.id
                                                  ? {
                                                      ...s,
                                                      items: s.items.map((it) =>
                                                        it.id === item.id
                                                          ? { ...it, allergenTags: nextTags }
                                                          : it
                                                      ),
                                                    }
                                                  : s
                                              )
                                            );
                                          }}
                                        />
                                        <span>{alg}</span>
                                      </label>
                                    ))}
                                  </div>
                                </>
                              ) : (
                                <div>
                                  <div className="font-medium">{item.foodGroup}</div>
                                  <div className="text-xs text-slate-600 dark:text-slate-300">
                                    Amount: {formatQuantity(item.quantity, item.unit)} · Preference: {item.preferenceTag}
                                    {item.allergenTags.length > 0
                                      ? ` · Allergens: ${item.allergenTags.join(', ')}`
                                      : ''}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {activePlan.status === 'Draft' ? (
                          <input
                            aria-label="Swap options"
                            value={slot.swapNotes ?? ''}
                            onChange={(e) =>
                              updateDaySlots(effectiveDayVersion.id, (slots) =>
                                slots.map((s) =>
                                  s.id === slot.id ? { ...s, swapNotes: e.target.value } : s
                                )
                              )
                            }
                            placeholder="Swap options (optional)"
                            className={fieldCls}
                          />
                        ) : (
                          slot.swapNotes && (
                            <div className="text-xs text-slate-600 dark:text-slate-300">
                              <span className="font-medium">Swaps:</span> {slot.swapNotes}
                            </div>
                          )
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Right: plan check (Draft and Published) */}
            {checkResult && (
              <div id="plan-publish-checks" className="min-w-0 lg:sticky lg:top-4">
                <div className="hidden lg:block">
                  <PlanCheckList checks={planChecks} title="Check before publishing" />
                </div>
                <div className="lg:hidden">
                  <PlanCheckList
                    checks={planChecks}
                    title="Check before publishing"
                    defaultCollapsed
                  />
                </div>
              </div>
            )}
          </div>

          {/* Hydration, Around Training, Competition, Instructions */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Hydration, training and instructions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {(
                [
                  { key: 'hydrationNotes', label: 'Hydration' },
                  { key: 'beforeTrainingNotes', label: 'Before training' },
                  { key: 'duringTrainingNotes', label: 'During training' },
                  { key: 'afterTrainingNotes', label: 'After training' },
                  { key: 'competitionNotes', label: 'Competition notes' },
                  { key: 'instructions', label: 'Instructions' },
                ] as const
              ).map((field) => (
                <div key={field.key} className="space-y-1">
                  <label htmlFor={`plan-${field.key}`} className="text-sm font-medium block">
                    {field.label}
                  </label>
                  {activePlan.status === 'Draft' ? (
                    <textarea
                      id={`plan-${field.key}`}
                      rows={2}
                      value={activePlan[field.key]}
                      onChange={(e) =>
                        saveNutritionPlanDraft(activePlan.id, {
                          [field.key]: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  ) : (
                    <div
                      id={`plan-${field.key}`}
                      className="rounded-lg border border-slate-200 px-3 py-2 min-h-[44px] text-slate-700 dark:border-slate-800 dark:text-slate-300"
                    >
                      {activePlan[field.key] || '—'}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Earlier versions (readable by Nutritionist) */}
          {activePlan.versions.length > 0 && (
            <CollapsibleSection
              title={`Earlier published versions (${activePlan.versions.length})`}
            >
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {[...activePlan.versions].reverse().map((snap) => (
                  <div key={snap.version} className="py-3 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">
                        Version {snap.version} · Published by {snap.publishedByName}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {snap.publishedAt.replace('T', ' ')}
                      </span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <span className="font-medium">What changed:</span> {snap.whatChanged}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Goal: {snap.goal || '—'} · Targets included: {snap.targetSnapshots.length} ·
                      Day versions: {snap.dayVersions.map((d) => d.dayType).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleSection>
          )}

          {/* 08f decision 2: a known allergen in the plan needs a "Reviewed" tick, not a block on the flow. */}
          {activePlan.status === 'Draft' && planAllergenClashes.length > 0 && (
            <Card>
              <CardContent className="space-y-2 py-4 text-sm">
                <div className="font-medium text-slate-900 dark:text-slate-100">
                  This plan contains known allergens: {planAllergenClashes.join(', ')}
                </div>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-5 w-5"
                    checked={Boolean(activePlan.allergenReviewedBy)}
                    onChange={(e) => {
                      const res = setPlanAllergenReviewed(activePlan.id, e.target.checked);
                      if (!res.ok) showErrorToast(res.error ?? 'Could not save.');
                    }}
                  />
                  <span>
                    Reviewed for {planAllergenClashes.join(', ')}
                    {activePlan.allergenReviewedBy
                      ? ` · ${activePlan.allergenReviewedBy}, ${activePlan.allergenReviewedAt?.replace('T', ' ')}`
                      : ''}
                  </span>
                </label>
              </CardContent>
            </Card>
          )}

          {/* Publish Bar for Draft Plans */}
          {activePlan.status === 'Draft' && checkResult && (
            <NavSafeStickyBar>
              <StickyActionBar
                saveStatus={{ state: 'idle' }}
                leftActions={
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    {checkResult.allPassed ? (
                      <span>Ready to publish as v{activePlan.version}.</span>
                    ) : (
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        Blocked: {checkResult.firstBlockingReason}
                      </span>
                    )}
                  </div>
                }
                rightActions={
                  <Button
                    type="button"
                    className={btnCls}
                    disabled={!checkResult.allPassed}
                    onClick={() => setPublishConfirmOpen(true)}
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Publish plan</span>
                  </Button>
                }
              />
            </NavSafeStickyBar>
          )}
        </>
      )}

      {/* New Plan Modal */}
      <Dialog open={newPlanModalOpen} onOpenChange={setNewPlanModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New plan</DialogTitle>
            <DialogDescription>
              Start from one of your templates, copy another plan, or start blank.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <div role="radiogroup" aria-label="Start from" className="grid grid-cols-1 gap-2">
              {(['Template', 'Copy', 'Blank'] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  role="radio"
                  aria-checked={newSourceType === src}
                  onClick={() => setNewSourceType(src)}
                  className={cn(
                    'min-h-[48px] md:min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                    newSourceType === src
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200'
                      : 'border-slate-200 dark:border-slate-700'
                  )}
                >
                  {src === 'Template'
                    ? 'From template'
                    : src === 'Copy'
                    ? 'Copy plan'
                    : 'Blank'}
                </button>
              ))}
            </div>

            {newSourceType === 'Template' && (
              <div className="space-y-1">
                <label htmlFor="new-plan-template" className="text-sm font-medium block">
                  Template
                </label>
                {activeTemplates.length === 0 ? (
                  <div className="text-slate-600 dark:text-slate-300">No templates yet. Create one under Templates.</div>
                ) : (
                  <select
                    id="new-plan-template"
                    value={selectedTplId}
                    onChange={(e) => setSelectedTplId(e.target.value)}
                    className={fieldCls}
                  >
                    {activeTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {formatTemplateChoiceLabel(t)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {newSourceType === 'Copy' && (
              <div className="space-y-2">
                <label htmlFor="new-plan-copy" className="text-sm font-medium block">
                  Plan to copy
                </label>
                {copyablePlans.length === 0 ? (
                  <div className="text-slate-600 dark:text-slate-300">No existing plans to copy.</div>
                ) : (
                  <select
                    id="new-plan-copy"
                    value={selectedCopyPlanId}
                    onChange={(e) => setSelectedCopyPlanId(e.target.value)}
                    className={fieldCls}
                  >
                    {copyablePlans.map((p) => {
                      const owner = athletes.find((a) => a.id === p.athleteId);
                      return (
                        <option key={p.id} value={p.id}>
                          {owner?.name ?? p.athleteId} · v{p.version} ({p.status})
                        </option>
                      );
                    })}
                  </select>
                )}
                <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
                  <Copy className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Copying strips athlete name, allergies, personal notes, targets, and version history.
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className={btnCls}
                onClick={() => setNewPlanModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className={btnCls}
                disabled={
                  (newSourceType === 'Template' && !selectedTplId) ||
                  (newSourceType === 'Copy' && !selectedCopyPlanId)
                }
                onClick={handleCreatePlan}
              >
                Create draft plan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Publish Plan Confirm */}
      <ConfirmDialog
        open={publishConfirmOpen && Boolean(activePlan)}
        onOpenChange={setPublishConfirmOpen}
        title={`Publish plan for ${athlete.name}?`}
        description={`This publishes version v${activePlan?.version ?? ''} of the nutrition plan.`}
        confirmLabel="Publish plan"
        extraContent={
          activePlan ? (
            <div className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
              <div className="font-semibold">What changed</div>
              <p className="text-slate-700 dark:text-slate-300">
                {activePlan.whatChanged.trim() || '—'}
              </p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-slate-600 dark:text-slate-300">This version</dt>
                <dd>
                  v{activePlan.version} · {activePlan.dayVersions.length} day type
                  {activePlan.dayVersions.length === 1 ? '' : 's'} ·{' '}
                  {countSlots(activePlan.dayVersions)} meal slot
                  {countSlots(activePlan.dayVersions) === 1 ? '' : 's'}
                </dd>
                {previousPublished && (
                  <>
                    <dt className="text-slate-600 dark:text-slate-300">Last published</dt>
                    <dd>
                      v{previousPublished.version} · {previousPublished.dayVersions.length} day type
                      {previousPublished.dayVersions.length === 1 ? '' : 's'} ·{' '}
                      {countSlots(previousPublished.dayVersions)} meal slot
                      {countSlots(previousPublished.dayVersions) === 1 ? '' : 's'}
                    </dd>
                  </>
                )}
                <dt className="text-slate-600 dark:text-slate-300">Day types</dt>
                <dd>{activePlan.dayVersions.map((d) => d.dayType).join(', ') || '—'}</dd>
              </dl>
            </div>
          ) : undefined
        }
        onConfirm={() => handlePublish()}
      />

      {/* End Plan Confirm */}
      <ConfirmDialog
        open={Boolean(endPlanTarget)}
        onOpenChange={(o) => {
          if (!o) setEndPlanTarget(null);
        }}
        title={`End plan for ${athlete.name}?`}
        description="Plans are only ended manually by a Nutritionist. Enter a short reason."
        confirmLabel="End plan"
        reasonRequired
        reasonLabel="Reason for ending plan"
        onConfirm={(reason) => {
          if (!endPlanTarget) return;
          const res = endNutritionPlan(endPlanTarget.id, reason);
          if (res.ok) showActionToast('Nutrition plan ended.', false);
          else showErrorToast(res.error ?? 'Could not end plan.');
          setEndPlanTarget(null);
        }}
      />
    </div>
  );
}
