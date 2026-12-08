// Athlete Nutrition workspace detail (08e Part C.3, 08f Part B). Used inside the Nutritionist's
// Nutrition › Athletes screen, and by Admin on the athlete profile (privacy summary only).
// 08f: tabs, not a locked stepper — Overview · Plan · Follow-up · Assessment (Check-up + Targets).
// No tab is disabled; check-up and targets are optional. Overview shows the NUTRITION profile only;
// the overall athlete profile is opened separately from the global Athletes nav.
import { AlertCircle, ClipboardEdit, Plus, Scale } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatShortMonDate } from '../../lib/libraryRules';
import {
  canNutritionistViewAthleteProfile,
  computeNutritionReviewPrompts,
  evaluatePlanPublishChecks,
  getActiveAssignmentsForAthlete,
  getAssignmentStatus,
  getAthleteDisplayPlanStatus,
  getLatestBodyMass,
  getNutritionistStage,
  hasEverHadAssignmentForAthlete,
} from '../../lib/nutritionRules';
import { getPublicSessions } from '../../lib/privacy';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { cn, diffDays, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import {
  NUTRITION_CHECKUP_TYPES,
  type Athlete,
  type NutritionCheckupType,
  type NutritionFieldAttribution,
} from '../../types/ams';
import { LibraryEmptyState, StatusChip } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { NutritionCheckupViewer, NutritionCheckupWizard } from './NutritionCheckupWizard';
import { NutritionLogsAndCardsPanel } from './NutritionLogsAndCardsPanel';
import { NutritionPlanBuilder } from './NutritionPlanBuilder';
import {
  NumberStepper,
  NutritionStatusChip,
  PlanCheckList,
  SafetyCard,
  useNutritionUiState,
} from './NutritionPrimitives';
import { NutritionTargetsPanel } from './NutritionTargetsPanel';
import { NutritionTrendsRow } from './NutritionTrendsRow';
import { RecordBodyMeasureSheet } from './RecordBodyMeasureSheet';
import { StarterFormWizard } from './StarterFormWizard';

function AttributionLine({ attr }: { attr?: NutritionFieldAttribution }) {
  if (!attr) return null;
  return (
    <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
      Entered by {attr.enteredByName} ({attr.enteredByRole}) ·{' '}
      <span className="font-mono tabular-nums">{attr.enteredAt.replace('T', ' ')}</span>
    </div>
  );
}

type WorkspaceTab = 'overview' | 'plan' | 'followup' | 'assessment';

const TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'plan', label: 'Plan' },
  { id: 'followup', label: 'Follow-up' },
  { id: 'assessment', label: 'Assessment' },
];

/** Tab bar (08f): every tab is always enabled. Phones get a select. */
function TabNav({ current, onSelect }: { current: WorkspaceTab; onSelect: (t: WorkspaceTab) => void }) {
  return (
    <nav aria-label="Athlete nutrition sections">
      <div className="sm:hidden">
        <label htmlFor="nutrition-tab-select" className="mb-1 block text-sm font-medium text-slate-900 dark:text-slate-100">
          Section
        </label>
        <select
          id="nutrition-tab-select"
          value={current}
          onChange={(e) => onSelect(e.target.value as WorkspaceTab)}
          className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          {TABS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <div role="tablist" className="hidden gap-2 sm:flex">
        {TABS.map((t) => {
          const selected = t.id === current;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelect(t.id)}
              className={cn(
                'min-h-[44px] cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                selected
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AthleteNutritionTab({ athlete }: { athlete: Athlete }) {
  const {
    activeRole,
    activeUserId,
    demoClock,
    users,
    rosters,
    cases,
    hooperEntries,
    sessions,
    testResults,
    libraryTests,
    nutritionAssignments,
    nutritionStarterForms,
    nutritionCheckups,
    nutritionWeightLimits,
    nutritionDismissedPrompts,
    nutritionTargets,
    nutritionPlans,
    confirmNutritionAllergies,
    recordNutritionAccess,
    startNutritionCheckup,
    setNutritionWeightLimit,
    dismissNutritionReviewPrompt,
  } = useAmsStore();

  const { date: today } = parseClock(demoClock);
  const form = nutritionStarterForms[athlete.id];
  const athleteCheckups = useMemo(
    () =>
      nutritionCheckups
        .filter((c) => c.athleteId === athlete.id)
        .sort((a, b) => b.versionNumber - a.versionNumber),
    [nutritionCheckups, athlete.id]
  );
  const draftCheckup = athleteCheckups.find((c) => c.status === 'Draft');
  const submittedCheckups = athleteCheckups.filter((c) => c.status === 'Submitted');
  const athleteTargets = nutritionTargets.filter((t) => t.athleteId === athlete.id);
  const athletePlans = nutritionPlans.filter((p) => p.athleteId === athlete.id);
  const publishedPlan = athletePlans.find((p) => p.status === 'Published');
  const draftPlan = athletePlans.find((p) => p.status === 'Draft');

  const [tab, setTab] = useNutritionUiState<WorkspaceTab>(`athlete_tab_${athlete.id}`, 'overview');
  const [assessmentSection, setAssessmentSection] = useState<'checkup' | 'targets'>('checkup');
  const [editingStarter, setEditingStarter] = useState(false);
  const [bodyMeasureOpen, setBodyMeasureOpen] = useState(false);
  const [newCheckupType, setNewCheckupType] = useState<NutritionCheckupType>('Intake');
  const [weightLimitInput, setWeightLimitInput] = useState('');

  const nutriAccess = useMemo(
    () => canNutritionistViewAthleteProfile(athlete, activeUserId, nutritionAssignments, rosters, today),
    [athlete, activeUserId, nutritionAssignments, rosters, today]
  );

  // Record access log every time a Nutritionist opens nutrition data for an athlete.
  useEffect(() => {
    if (activeRole === 'Nutritionist' && nutriAccess.canViewData) {
      recordNutritionAccess('Opened athlete Nutrition profile', athlete.id);
    }
  }, [activeRole, activeUserId, athlete.id, nutriAccess.canViewData]);

  const currentWeightLimit = nutritionWeightLimits[athlete.id];
  useEffect(() => {
    setEditingStarter(false);
    setWeightLimitInput(
      currentWeightLimit?.maxDeltaKg !== undefined ? String(currentWeightLimit.maxDeltaKg) : ''
    );
  }, [athlete.id, currentWeightLimit?.maxDeltaKg]);

  const publicSessions = useMemo(() => getPublicSessions(sessions), [sessions]);

  const reviewPrompts = useMemo(() => {
    if (activeRole !== 'Nutritionist' || !nutriAccess.canViewData) return [];
    return computeNutritionReviewPrompts({
      athlete,
      today,
      starterForm: nutritionStarterForms[athlete.id],
      checkups: nutritionCheckups,
      targets: nutritionTargets,
      plans: nutritionPlans,
      weightLimit: nutritionWeightLimits[athlete.id],
      dismissedPrompts: nutritionDismissedPrompts,
      hooperEntries,
      publicSessions,
      cases,
      testResults,
      libraryTests,
    });
  }, [
    activeRole,
    nutriAccess.canViewData,
    athlete,
    today,
    nutritionStarterForms,
    nutritionCheckups,
    nutritionTargets,
    nutritionPlans,
    nutritionWeightLimits,
    nutritionDismissedPrompts,
    hooperEntries,
    publicSessions,
    cases,
    testResults,
    libraryTests,
  ]);

  // Role gate: ONLY Nutritionist and Admin can see this tab
  if (activeRole !== 'Nutritionist' && activeRole !== 'Admin') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Nutritionist and Admin can view this Nutrition tab."
      />
    );
  }

  // Admin-only minimal summary (NO diet, starter form, plan, or message details)
  if (activeRole === 'Admin') {
    const currentAssignment = getActiveAssignmentsForAthlete(athlete, nutritionAssignments, rosters, today)[0];
    const nutritionist = currentAssignment
      ? users.find((u) => u.id === currentAssignment.nutritionistId)
      : undefined;
    const onFile = athlete.dataConsentOnFile;

    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nutrition support summary (Admin privacy view)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-300">Nutrition support</div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                Nutrition support: {currentAssignment ? 'Active' : 'None'}
              </div>
              {currentAssignment && (
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {nutritionist?.name ?? 'Nutritionist'} · Ends{' '}
                  <span className="font-mono tabular-nums">{currentAssignment.endDate}</span> (
                  {getAssignmentStatus(currentAssignment, today)})
                </div>
              )}
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-300">Data consent on file (informational)</div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                {onFile?.recorded ? 'Recorded' : 'Not recorded'}
              </div>
              {onFile && (
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {onFile.recordedByName} · {onFile.recordedAt.slice(0, 10)}
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Diet details, starter-form answers, nutrition check-ups, targets, and plans are hidden from Admin.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Nutritionist guard: access = the covering active assignment is mine (08f: no consent step).
  const hadPriorAssignment = hasEverHadAssignmentForAthlete(athlete, nutritionAssignments, rosters);

  if (!nutriAccess.assigned) {
    return (
      <LibraryEmptyState
        variant="not-available"
        title={hadPriorAssignment ? 'Review pending' : 'Not available'}
        description={
          hadPriorAssignment
            ? 'This nutrition assignment has ended or the athlete left the roster. Access is paused until reassigned.'
            : 'This athlete is not currently assigned to you.'
        }
      />
    );
  }

  const activeOrDraftPlan = draftPlan ?? publishedPlan;
  const planDisplayStatus = getAthleteDisplayPlanStatus({
    athlete,
    assignments: nutritionAssignments,
    plans: nutritionPlans,
    rosters,
    today,
  });
  const stage = getNutritionistStage({ athlete, starterForm: form, plans: nutritionPlans });
  const bodyMass = getLatestBodyMass(athlete.id, testResults, libraryTests);
  const bodyMassAgeDays = bodyMass ? diffDays(bodyMass.date, today) : null;
  const bodyMassStale = bodyMassAgeDays !== null && bodyMassAgeDays > 30;

  const goTo = (t: WorkspaceTab, editStarter = false) => {
    setEditingStarter(editStarter);
    setTab(t);
  };
  const goAssessment = (section: 'checkup' | 'targets') => {
    setAssessmentSection(section);
    goTo('assessment');
  };

  const confirmAllergies = () => {
    const res = confirmNutritionAllergies(athlete.id);
    if (!res.ok) showErrorToast(res.error ?? 'Could not confirm allergies.');
    else showActionToast('Allergies confirmed. Only you and the athlete see allergy details.', false);
  };

  const handleStartCheckup = () => {
    const res = startNutritionCheckup(athlete.id, newCheckupType);
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not start Nutrition check-up.');
      return;
    }
    goAssessment('checkup');
    showActionToast(
      draftCheckup
        ? 'Opened draft Nutrition check-up.'
        : 'Started Nutrition check-up. Starter form edits by athlete are now locked.',
      false
    );
  };

  // 08f: deep links / review prompt jump targets map to the new tabs.
  const jumpForTarget = (target?: string) => {
    if (target === 'checkup') goAssessment('checkup');
    else if (target === 'targets') goAssessment('targets');
    else if (target === 'plans' || target === 'meals') goTo('plan');
    else if (target === 'profile') goTo('overview');
    else goTo('followup');
  };

  // One "Next" card from getNutritionistStage (a suggestion, never a lock).
  const nextCta =
    stage.stage === 'Following plan' && reviewPrompts.length > 0
      ? { text: `Review prompt: ${reviewPrompts[0].type}`, label: 'Open prompt', onAction: () => jumpForTarget(reviewPrompts[0].jumpTarget) }
      : stage.stage === 'Following plan'
      ? { text: stage.nextAction, label: 'Go to Follow-up', onAction: () => goTo('followup') }
      : { text: stage.nextAction, label: stage.stage === 'Draft plan' ? 'Open draft plan' : 'Create a plan', onAction: () => goTo('plan') };

  const planChecks = activeOrDraftPlan
    ? evaluatePlanPublishChecks({
        plan: activeOrDraftPlan,
        starterForm: form,
        athleteTargets,
        athlete,
        today,
      }).checks.map((c) => ({
        key: c.key,
        label: c.severity === 'warning' ? `${c.label} (warning only)` : c.label,
        passed: c.passed,
        detail: c.reason,
        jumpLabel: c.jumpTarget === 'targets' ? 'Targets' : c.jumpTarget === 'profile' ? 'Overview' : 'Plan',
        onJump: () => (c.jumpTarget === 'targets' ? goAssessment('targets') : c.jumpTarget === 'profile' ? goTo('overview') : goTo('plan')),
      }))
    : [];

  const safetyAllergies = (form?.allergies ?? []).map((a) => ({
    allergen: a.allergen === 'Other' ? a.otherAllergen || 'Other' : a.allergen,
    severity: a.severity,
  }));
  const foodPrefLabel = form?.foodPreference
    ? form.foodPreference === 'Other'
      ? `Other: ${form.foodPreferenceOther || '—'}`
      : form.foodPreference
    : null;

  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <NutritionStatusChip
          kind={planDisplayStatus.startsWith('Published') ? 'published' : planDisplayStatus.includes('Draft') ? 'draft' : 'no-data'}
          label={planDisplayStatus}
        />
        {stage.allergiesUnconfirmed && <NutritionStatusChip kind="warning" label="Allergies not confirmed" />}
      </div>

      <TabNav current={tab} onSelect={(t) => goTo(t)} />

      {tab === 'overview' &&
        (editingStarter ? (
          <StarterFormWizard athleteId={athlete.id} embedded onDoneEditing={() => setEditingStarter(false)} />
        ) : (
          <div className="space-y-4">
            <Card className="border-indigo-200 dark:border-indigo-900">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0 space-y-2">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">Next: {nextCta.text}</div>
                  {stage.warnings.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {stage.warnings.map((w) => (
                        <NutritionStatusChip key={w} kind="warning" label={w} />
                      ))}
                      {stage.allergiesUnconfirmed && form && (
                        <Button type="button" size="sm" variant="outline" className="min-h-[44px] cursor-pointer" onClick={confirmAllergies}>
                          Confirm allergies
                        </Button>
                      )}
                    </div>
                  )}
                </div>
                <Button type="button" className="min-h-[44px] cursor-pointer" onClick={nextCta.onAction}>
                  {nextCta.label}
                </Button>
              </CardContent>
            </Card>

            <SafetyCard
              allergies={safetyAllergies}
              allergyConfirmedDate={
                form?.allergiesConfirmed
                  ? `${form.allergiesConfirmed.confirmedDate} by ${form.allergiesConfirmed.confirmedByName}`
                  : null
              }
              foodPreference={foodPrefLabel}
              onConfirmAllergies={form && !form.allergiesConfirmed ? confirmAllergies : undefined}
            />

            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">Latest body mass</div>
                  <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {bodyMass ? `${bodyMass.value.toFixed(1)} kg (${formatShortMonDate(bodyMass.date)})` : 'No body mass on record'}
                  </div>
                  {bodyMassStale && <NutritionStatusChip kind="warning" label={`Measured ${bodyMassAgeDays} days ago`} />}
                </div>
                {(!bodyMass || bodyMassStale) && (
                  <Button type="button" variant="outline" className="min-h-[44px] cursor-pointer" onClick={() => setBodyMeasureOpen(true)}>
                    <Scale className="h-4 w-4" />
                    <span>Record body measure</span>
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">Nutrition profile</CardTitle>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {form?.status === 'Submitted'
                        ? 'Starter form submitted · Psychology notes are never included.'
                        : form?.status === 'Draft'
                        ? 'Starter form: Draft · Psychology notes are never included.'
                        : 'Starter form: Not started · You can fill it for the athlete.'}
                      {form?.checkupOpened ? ' · Athlete starter-form edits locked after check-up opened.' : ''}
                    </p>
                  </div>
                  <Button type="button" variant="outline" className="min-h-[44px] cursor-pointer" onClick={() => setEditingStarter(true)}>
                    <ClipboardEdit className="h-4 w-4" />
                    <span>Fill or edit starter form for athlete</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100 pt-4 dark:divide-slate-800">
                <div className="py-3 first:pt-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Food preference
                  </div>
                  <div className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                    {form?.foodPreference
                      ? form.foodPreference === 'Other'
                        ? `Other: ${form.foodPreferenceOther || '—'}`
                        : form.foodPreference
                      : 'Not yet entered'}
                  </div>
                  <AttributionLine attr={form?.foodPreferenceAttr} />
                </div>

                <div className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Allergies and intolerances
                    </span>
                    {form && (
                      <NutritionStatusChip
                        kind={form.allergiesConfirmed ? 'confirmed' : 'not-confirmed'}
                        label={
                          form.allergiesConfirmed
                            ? `Confirmed ${form.allergiesConfirmed.confirmedDate} by ${form.allergiesConfirmed.confirmedByName}`
                            : 'Not yet confirmed'
                        }
                      />
                    )}
                  </div>
                  <div className="mt-1.5 text-sm text-slate-700 dark:text-slate-200">
                    {!form
                      ? 'Not yet entered'
                      : form.noKnownAllergies
                      ? 'None known'
                      : form.allergies.length === 0
                      ? 'Not yet entered'
                      : (
                        <ul className="space-y-1.5">
                          {form.allergies.map((a) => (
                            <li key={a.id} className="flex flex-wrap items-center gap-2">
                              <span className="font-medium">
                                {a.allergen === 'Other' ? a.otherAllergen || 'Other' : a.allergen}
                              </span>
                              <StatusChip tone="neutral" label={a.severity} />
                              {a.note && (
                                <span className="text-slate-600 dark:text-slate-300">
                                  — {a.note}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                  </div>
                  <AttributionLine attr={form?.allergiesAttr} />
                </div>

                <div className="py-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Foods to avoid
                  </div>
                  <div className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                    {form?.foodsToAvoid.trim() || 'None listed'}
                  </div>
                  <AttributionLine attr={form?.foodsToAvoidAttr} />
                </div>

                <div className="py-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Daily routine and meal times
                  </div>
                  <div className="mt-1 space-y-1 text-sm text-slate-700 dark:text-slate-200">
                    <div>
                      <span className="text-slate-600 dark:text-slate-300">Routine:</span>{' '}
                      {form?.dailyRoutine.trim() || 'Not yet entered'}
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-300">Meal times:</span>{' '}
                      {form?.mealTimes.trim() || 'Not yet entered'}
                    </div>
                  </div>
                  <AttributionLine attr={form?.routineAttr} />
                </div>

                <div className="py-3 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Supplements already taken
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      Telling us is fine. No one is blamed.
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm text-slate-700 dark:text-slate-200">
                    {!form
                      ? 'Not yet entered'
                      : form.noSupplementsTaken
                      ? 'None taken'
                      : form.supplements.length === 0
                      ? 'None listed'
                      : (
                        <ul className="space-y-1">
                          {form.supplements.map((s) => (
                            <li key={s.id}>
                              <span className="font-medium">{s.what}</span> · advised by{' '}
                              {s.whoAdvised}
                              {s.note ? ` — ${s.note}` : ''}
                            </li>
                          ))}
                        </ul>
                      )}
                  </div>
                  <AttributionLine attr={form?.supplementsAttr} />
                </div>
              </CardContent>
            </Card>

          </div>
        ))}

      {tab === 'plan' && (
        <div className="space-y-4">
          {planChecks.length > 0 && <PlanCheckList checks={planChecks} defaultCollapsed={false} />}
          <NutritionPlanBuilder
            athlete={athlete}
            onJumpToSection={(target) => {
              if (target === 'profile') goTo('overview');
              if (target === 'targets') goAssessment('targets');
            }}
          />
        </div>
      )}

      {tab === 'assessment' && (
        <div className="space-y-4">
          <div role="group" aria-label="Assessment sections" className="flex flex-wrap gap-2">
            {(
              [
                { id: 'checkup', label: 'Check-up' },
                { id: 'targets', label: 'Targets' },
              ] as const
            ).map((sct) => (
              <button
                key={sct.id}
                type="button"
                aria-pressed={assessmentSection === sct.id}
                onClick={() => setAssessmentSection(sct.id)}
                className={cn(
                  'min-h-[44px] cursor-pointer rounded-full border px-4 text-sm font-medium',
                  assessmentSection === sct.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100'
                    : 'border-slate-300 text-slate-800 dark:border-slate-700 dark:text-slate-100'
                )}
              >
                {sct.label}
              </button>
            ))}
            <span className="self-center text-xs text-slate-600 dark:text-slate-300">Both are optional.</span>
          </div>

          {assessmentSection === 'targets' && <NutritionTargetsPanel athlete={athlete} />}

          {assessmentSection === 'checkup' && (
            <div className="space-y-4">
          {!draftCheckup && (
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor={`checkup-type-${athlete.id}`} className="text-sm font-medium">
                    Check-up type
                  </label>
                  <select
                    id={`checkup-type-${athlete.id}`}
                    value={newCheckupType}
                    onChange={(e) => setNewCheckupType(e.target.value as NutritionCheckupType)}
                    className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {NUTRITION_CHECKUP_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="button" className="min-h-[44px] cursor-pointer" onClick={handleStartCheckup}>
                  <Plus className="h-4 w-4" />
                  <span>Start nutrition check-up</span>
                </Button>
              </CardContent>
            </Card>
          )}
          {draftCheckup && <NutritionCheckupWizard checkup={draftCheckup} athlete={athlete} />}
          {submittedCheckups.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Submitted Nutrition check-ups ({submittedCheckups.length})
              </div>
              {submittedCheckups.map((chk) => (
                <NutritionCheckupViewer key={chk.id} checkup={chk} athlete={athlete} />
              ))}
            </div>
          )}
          {athleteCheckups.length === 0 && (
            <LibraryEmptyState
              variant="nothing-yet"
              title="No nutrition check-up yet"
              description="Choose a check-up type above and select Start nutrition check-up."
            />
          )}
            </div>
          )}
        </div>
      )}

      {tab === 'followup' && (
        <div className="space-y-4">
          {reviewPrompts.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <AlertCircle className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  <span>Review prompts ({reviewPrompts.length}): review only, nothing changed automatically</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {reviewPrompts.map((p) => (
                  <div
                    key={p.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{p.type}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">{p.detail}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button type="button" size="sm" variant="outline" className="min-h-[44px] cursor-pointer" onClick={() => jumpForTarget(p.jumpTarget)}>
                        Open
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="min-h-[44px] cursor-pointer"
                        onClick={() => dismissNutritionReviewPrompt(p.key)}
                      >
                        Dismiss
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Weight change review limit (kg)</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {currentWeightLimit?.maxDeltaKg !== undefined
                    ? `Current limit: ${currentWeightLimit.maxDeltaKg} kg (set by ${currentWeightLimit.setByName})`
                    : 'Not set'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <NumberStepper
                  label="Weight change review limit in kg"
                  value={weightLimitInput === '' ? undefined : Number(weightLimitInput)}
                  step={0.5}
                  min={0}
                  unitLabel="kg"
                  onChange={(n) => setWeightLimitInput(n === undefined ? '' : String(n))}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-[44px] cursor-pointer"
                  onClick={() => {
                    const val = Number(weightLimitInput);
                    if (!weightLimitInput.trim()) {
                      setNutritionWeightLimit(athlete.id, undefined);
                      showActionToast('Weight change limit cleared (Not set).', false);
                      return;
                    }
                    if (Number.isNaN(val) || val <= 0) {
                      showErrorToast('Enter a positive number in kg.');
                      return;
                    }
                    setNutritionWeightLimit(athlete.id, val);
                    showActionToast(`Weight change review limit set to ${val} kg. Only you see it.`, false);
                  }}
                >
                  Save limit
                </Button>
              </div>
            </CardContent>
          </Card>

          <NutritionLogsAndCardsPanel athlete={athlete} />

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Training context for follow-up (read only)</CardTitle>
            </CardHeader>
            <CardContent>
              <NutritionTrendsRow
                athlete={athlete}
                today={today}
                hooperEntries={hooperEntries}
                publicSessions={publicSessions}
                cases={cases}
                testResults={testResults}
                libraryTests={libraryTests}
                checkups={nutritionCheckups}
              />
            </CardContent>
          </Card>
        </div>
      )}

      <RecordBodyMeasureSheet open={bodyMeasureOpen} athlete={athlete} onClose={() => setBodyMeasureOpen(false)} />
    </div>
  );
}
