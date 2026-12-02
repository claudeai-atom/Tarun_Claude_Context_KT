import {
  AlertCircle,
  ClipboardEdit,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  canNutritionistViewAthleteProfile,
  computeNutritionReviewPrompts,
  evaluatePlanPublishChecks,
  getActiveAssignmentsForAthlete,
  getAssignmentStatus,
  getAthleteConsentStatus,
  getAthleteDisplayPlanStatus,
  hasEverHadAssignmentForAthlete,
} from '../../lib/nutritionRules';
import { getPublicSessions } from '../../lib/privacy';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import {
  NUTRITION_CHECKUP_TYPES,
  type Athlete,
  type NutritionCheckupType,
  type NutritionFieldAttribution,
} from '../../types/ams';
import { LibraryEmptyState, PageHeader, StatusChip } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { AthleteStatusLine } from '../ui/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { NutritionCheckupViewer, NutritionCheckupWizard } from './NutritionCheckupWizard';
import {
  CreateActionCardDialog,
  NutritionLogsAndCardsPanel,
} from './NutritionLogsAndCardsPanel';
import { NutritionPlanBuilder } from './NutritionPlanBuilder';
import {
  JourneyTracker,
  NextStepBar,
  NutritionStatusChip,
  PlanCheckList,
  SafetyCard,
  useNutritionUiState,
  useUndoToast,
} from './NutritionPrimitives';
import { NutritionTargetsPanel } from './NutritionTargetsPanel';
import { NutritionTemplatesPage } from './NutritionTemplatesPage';
import { NutritionTrendsRow } from './NutritionTrendsRow';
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

type NutritionSubTab = 'overview' | 'logs' | 'checkup' | 'targets' | 'plans';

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
    nutritionConsents,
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

  const [subTab, setSubTab] = useNutritionUiState<NutritionSubTab>(
    `athlete_subtab_${athlete.id}`,
    'overview'
  );
  const [editingStarter, setEditingStarter] = useState(false);
  const [newCheckupType, setNewCheckupType] = useState<NutritionCheckupType>('Intake');
  const [weightLimitInput, setWeightLimitInput] = useState('');
  const { triggerUndoToast } = useUndoToast();

  const { date: today } = parseClock(demoClock);

  const nutriAccess = useMemo(
    () =>
      canNutritionistViewAthleteProfile(
        athlete,
        activeUserId,
        nutritionAssignments,
        nutritionConsents,
        rosters,
        today
      ),
    [athlete, activeUserId, nutritionAssignments, nutritionConsents, rosters, today]
  );

  // Record access log every time Nutritionist opens consented nutrition data for an athlete
  useEffect(() => {
    if (activeRole === 'Nutritionist' && nutriAccess.canViewData) {
      recordNutritionAccess('Opened athlete Nutrition profile', athlete.id);
    }
  }, [activeRole, activeUserId, athlete.id, nutriAccess.canViewData]);

  const currentWeightLimit = nutritionWeightLimits[athlete.id];

  useEffect(() => {
    setEditingStarter(false);
    setWeightLimitInput(
      currentWeightLimit?.maxDeltaKg !== undefined
        ? String(currentWeightLimit.maxDeltaKg)
        : ''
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

  const athleteCheckups = useMemo(
    () =>
      nutritionCheckups
        .filter((c) => c.athleteId === athlete.id)
        .sort((a, b) => b.versionNumber - a.versionNumber),
    [nutritionCheckups, athlete.id]
  );

  const draftCheckup = athleteCheckups.find((c) => c.status === 'Draft');
  const submittedCheckups = athleteCheckups.filter((c) => c.status === 'Submitted');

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
    const activeAssignments = getActiveAssignmentsForAthlete(
      athlete,
      nutritionAssignments,
      rosters,
      today
    );
    const currentAssignment = activeAssignments[0];
    const consentState = getAthleteConsentStatus(athlete, nutritionConsents, today);
    const nutritionist = currentAssignment
      ? users.find((u) => u.id === currentAssignment.nutritionistId)
      : undefined;

    const supportLabel = currentAssignment
      ? consentState.hasActiveConsent
        ? 'Active'
        : 'Pending'
      : 'None';

    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Nutrition support summary (Admin privacy view)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-300">Nutrition support</div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                Nutrition support: {supportLabel}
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
              <div className="text-xs text-slate-600 dark:text-slate-300">Consent status</div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                {consentState.status}
              </div>
              {consentState.record?.guardianConsent && (
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Guardian ref: {consentState.record.guardianConsent.reference} (
                  {consentState.record.guardianConsent.date})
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

  // Nutritionist guards
  const hadPriorAssignment = hasEverHadAssignmentForAthlete(
    athlete,
    nutritionAssignments,
    rosters
  );

  if (!nutriAccess.assigned || nutriAccess.assignment?.nutritionistId !== activeUserId) {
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

  if (!nutriAccess.consented) {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Consent pending"
        description="Waiting for consent before nutrition profile, training load, and morning check data can be shown."
      />
    );
  }

  const form = nutritionStarterForms[athlete.id];
  const athleteTargets = nutritionTargets.filter((t) => t.athleteId === athlete.id);
  const athletePlans = nutritionPlans.filter((p) => p.athleteId === athlete.id);
  const publishedPlan = athletePlans.find((p) => p.status === 'Published');
  const draftPlan = athletePlans.find((p) => p.status === 'Draft');
  const activeOrDraftPlan = draftPlan ?? publishedPlan;

  const planDisplayStatus = getAthleteDisplayPlanStatus({
    athlete,
    assignments: nutritionAssignments,
    plans: nutritionPlans,
    rosters,
    today,
    consented: nutriAccess.consented,
  });

  const handleStartCheckup = () => {
    const res = startNutritionCheckup(athlete.id, newCheckupType);
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not start Nutrition check-up.');
      return;
    }
    setEditingStarter(false);
    setSubTab('checkup');
    showActionToast(
      draftCheckup
        ? 'Opened draft Nutrition check-up.'
        : 'Started Nutrition check-up. Starter form edits by athlete are now locked.'
    );
  };

  // Derive JourneyTracker steps from existing data
  const starterDone = form?.status === 'Submitted';
  const checkupDone = submittedCheckups.length > 0;
  const targetsDone = athleteTargets.length > 0;
  const planDone = Boolean(publishedPlan);

  const journeySteps = [
    { id: 'consent', label: 'Consent', state: 'done' as const },
    {
      id: 'starter',
      label: 'Starter form',
      state: starterDone ? ('done' as const) : ('current' as const),
    },
    {
      id: 'checkup',
      label: 'Check-up',
      state: checkupDone
        ? ('done' as const)
        : starterDone
        ? ('current' as const)
        : ('todo' as const),
    },
    {
      id: 'targets',
      label: 'Targets',
      state: targetsDone
        ? ('done' as const)
        : checkupDone
        ? ('current' as const)
        : ('todo' as const),
    },
    {
      id: 'plan',
      label: 'Plan',
      state: planDone
        ? ('done' as const)
        : targetsDone
        ? ('current' as const)
        : ('todo' as const),
    },
    {
      id: 'following',
      label: 'Following',
      state: planDone ? ('current' as const) : ('todo' as const),
    },
  ];

  // Derive single NextStepBar action
  const nextStep = (() => {
    if (!starterDone) {
      return {
        actionText: 'Complete starter form',
        ctaLabel: 'Fill / edit starter form',
        onAction: () => {
          setEditingStarter(true);
          setSubTab('overview');
        },
      };
    }
    if (form && !form.allergiesConfirmed) {
      return {
        actionText: 'Confirm athlete allergies before publishing a plan',
        ctaLabel: 'Confirm allergies',
        onAction: () => {
          const res = confirmNutritionAllergies(athlete.id);
          if (!res.ok) showErrorToast(res.error ?? 'Could not confirm allergies.');
          else showActionToast('Allergies confirmed.');
        },
      };
    }
    if (!checkupDone) {
      return {
        actionText: draftCheckup ? 'Finish nutrition check-up draft' : 'Start nutrition check-up',
        ctaLabel: draftCheckup ? 'Continue check-up draft' : 'Start nutrition check-up',
        onAction: draftCheckup
          ? () => {
              setEditingStarter(false);
              setSubTab('checkup');
            }
          : handleStartCheckup,
      };
    }
    if (!targetsDone) {
      return {
        actionText: 'Set nutrition targets with reasons',
        ctaLabel: 'Go to Targets',
        onAction: () => {
          setEditingStarter(false);
          setSubTab('targets');
        },
      };
    }
    if (!planDone) {
      return {
        actionText: draftPlan ? 'Review and publish nutrition plan' : 'Create a nutrition plan',
        ctaLabel: 'Go to Plans',
        onAction: () => {
          setEditingStarter(false);
          setSubTab('plans');
        },
      };
    }
    if (reviewPrompts.length > 0) {
      const first = reviewPrompts[0];
      return {
        actionText: `Review prompt: ${first.type}`,
        ctaLabel: 'Open prompt',
        onAction: () => {
          setEditingStarter(false);
          if (first.jumpTarget === 'checkup') setSubTab('checkup');
          else if (first.jumpTarget === 'targets') setSubTab('targets');
          else if (first.jumpTarget === 'plan') setSubTab('plans');
          else setSubTab('overview');
        },
      };
    }
    return { actionText: null };
  })();

  // Plan check items for right-column PlanCheckList
  const consentState = getAthleteConsentStatus(athlete, nutritionConsents, today);
  const planChecks = activeOrDraftPlan
    ? evaluatePlanPublishChecks({
        plan: activeOrDraftPlan,
        starterForm: form,
        athleteTargets,
        athlete,
        today,
        consentState,
      }).checks.map((c) => ({
        key: c.key,
        label: c.label,
        passed: c.passed,
        detail: c.reason,
        jumpLabel: c.jumpTarget === 'targets' ? 'Targets' : c.jumpTarget === 'profile' ? 'Profile' : 'Plans',
        onJump: () => {
          setEditingStarter(false);
          if (c.jumpTarget === 'targets') setSubTab('targets');
          else if (c.jumpTarget === 'profile' || c.jumpTarget === 'consent') setSubTab('overview');
          else setSubTab('plans');
        },
      }))
    : [
        {
          key: 'allergies',
          label: 'Allergies confirmed by the Nutritionist',
          passed: Boolean(form?.allergiesConfirmed),
          detail: form?.allergiesConfirmed ? undefined : 'Confirm allergies in Overview before publishing.',
          jumpLabel: 'Overview',
          onJump: () => setSubTab('overview'),
        },
        {
          key: 'plan-exists',
          label: 'Nutrition plan created',
          passed: false,
          detail: 'Create a draft plan in Plans.',
          jumpLabel: 'Plans',
          onJump: () => setSubTab('plans'),
        },
      ];

  const safetyAllergies = (form?.allergies ?? []).map((a) => ({
    allergen: a.allergen === 'Other' ? a.otherAllergen || 'Other' : a.allergen,
    severity: a.severity,
  }));

  const foodPrefLabel = form?.foodPreference
    ? form.foodPreference === 'Other'
      ? `Other: ${form.foodPreferenceOther || '—'}`
      : form.foodPreference
    : null;

  const renderRightCards = (collapsedOnMobile: boolean) => (
    <div className="space-y-4">
      <SafetyCard
        allergies={safetyAllergies}
        allergyConfirmedDate={form?.allergiesConfirmed?.confirmedDate ?? null}
        foodPreference={foodPrefLabel}
        defaultCollapsed={collapsedOnMobile}
        onConfirmAllergies={
          form && !form.allergiesConfirmed
            ? () => {
                const res = confirmNutritionAllergies(athlete.id);
                if (!res.ok) showErrorToast(res.error ?? 'Could not confirm allergies.');
                else showActionToast('Allergies confirmed.');
              }
            : undefined
        }
      />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Today</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Training availability (read-only)
          </div>
          <AthleteStatusLine athlete={athlete} cases={cases} today={today} />
        </CardContent>
      </Card>

      <PlanCheckList checks={planChecks} defaultCollapsed={collapsedOnMobile} />
    </div>
  );

  const tabQuestions: Record<NutritionSubTab, string> = {
    overview: 'Is the athlete profile complete and are allergies confirmed?',
    logs: 'How consistently is the athlete logging and following meals?',
    checkup: 'What did the nutrition check-up find and what are the goals?',
    targets: 'What nutrition targets are set and why?',
    plans: 'Is the athlete plan ready to publish or update?',
  };

  return (
    <div className="space-y-4 text-sm">
      {/* Journey Tracker & Next Step Bar */}
      <JourneyTracker
        steps={journeySteps}
        onSelectStep={(stepId) => {
          if (stepId === 'starter') {
            setEditingStarter(true);
            setSubTab('overview');
          } else if (stepId === 'checkup') {
            setEditingStarter(false);
            setSubTab('checkup');
          } else if (stepId === 'targets') {
            setEditingStarter(false);
            setSubTab('targets');
          } else if (stepId === 'plan') {
            setEditingStarter(false);
            setSubTab('plans');
          } else if (stepId === 'following') {
            setEditingStarter(false);
            setSubTab('logs');
          } else {
            setEditingStarter(false);
            setSubTab('overview');
          }
        }}
      />

      <NextStepBar
        actionText={nextStep.actionText}
        ctaLabel={nextStep.ctaLabel}
        onAction={nextStep.onAction}
      />

      {/* Top Status & Quick Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <NutritionStatusChip
            kind={planDisplayStatus.startsWith('Published') ? 'published' : planDisplayStatus.includes('Draft') ? 'draft' : 'no-data'}
            label={planDisplayStatus}
          />
          <span className="text-xs text-slate-600 dark:text-slate-300">
            Assignment ends{' '}
            <span className="font-mono tabular-nums">{nutriAccess.assignment.endDate}</span> (
            {getAssignmentStatus(nutriAccess.assignment, today)})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-[44px] cursor-pointer"
            onClick={() => {
              setEditingStarter((v) => !v);
              setSubTab('overview');
            }}
          >
            <ClipboardEdit className="h-4 w-4" />
            <span>{editingStarter ? 'View Nutrition profile' : 'Fill / edit starter form'}</span>
          </Button>
        </div>
      </div>

      {/* Review Prompts (ask a person to look only; never auto-change anything) */}
      {reviewPrompts.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              <span>Review prompts ({reviewPrompts.length}) — review only, nothing changed automatically</span>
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
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="min-h-[44px] cursor-pointer"
                    onClick={() => {
                      setEditingStarter(false);
                      if (p.jumpTarget === 'profile' || p.jumpTarget === 'trends') {
                        setSubTab('overview');
                      } else if (p.jumpTarget === 'checkup') {
                        setSubTab('checkup');
                      } else if (p.jumpTarget === 'targets') {
                        setSubTab('targets');
                      } else {
                        setSubTab('plans');
                      }
                    }}
                  >
                    Open
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="min-h-[44px] cursor-pointer"
                    onClick={() => {
                      triggerUndoToast({
                        message: `Dismissed prompt: ${p.type}`,
                        onCommit: () => dismissNutritionReviewPrompt(p.key),
                      });
                    }}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Narrow-screen collapsed right cards above tabs */}
      <div className="lg:hidden">{renderRightCards(true)}</div>

      {/* Desktop 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 lg:col-span-8 xl:col-span-9">
          {/* Sub-navigation within Athlete Nutrition Tab */}
          <Tabs
            value={subTab}
            onValueChange={(v) => {
              setEditingStarter(false);
              setSubTab(v as NutritionSubTab);
            }}
          >
            <TabsList className="flex-wrap h-auto">
              <TabsTrigger value="overview">Overview &amp; Trends</TabsTrigger>
              <TabsTrigger value="logs">Logs &amp; Cards</TabsTrigger>
              <TabsTrigger value="checkup">
                Nutrition check-up ({athleteCheckups.length})
              </TabsTrigger>
              <TabsTrigger value="targets">
                Targets ({athleteTargets.length})
              </TabsTrigger>
              <TabsTrigger value="plans">
                Plans ({athletePlans.length})
              </TabsTrigger>
            </TabsList>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {tabQuestions[subTab]}
            </p>

            {/* TAB 1: Overview, Trends, Weight Limit & Nutrition Profile */}
            <TabsContent value="overview" className="mt-4 space-y-4">
              {/* Weight change limit setting (No default; shows "Not set" until typed) */}
              <Card>
                <CardContent className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      Weight change review limit (kg)
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {currentWeightLimit?.maxDeltaKg !== undefined
                        ? `Current limit: ${currentWeightLimit.maxDeltaKg} kg (set by ${currentWeightLimit.setByName})`
                        : 'Not set'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      aria-label="Weight change review limit in kg"
                      value={weightLimitInput}
                      onChange={(e) => setWeightLimitInput(e.target.value)}
                      placeholder="Not set"
                      className="min-h-[44px] w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-[44px] cursor-pointer"
                      onClick={() => {
                        const val = Number(weightLimitInput);
                        if (!weightLimitInput.trim()) {
                          setNutritionWeightLimit(athlete.id, undefined);
                          showActionToast('Weight change limit cleared (Not set).');
                          return;
                        }
                        if (Number.isNaN(val) || val <= 0) {
                          showErrorToast('Enter a positive number in kg.');
                          return;
                        }
                        setNutritionWeightLimit(athlete.id, val);
                        showActionToast(`Weight change review limit set to ${val} kg.`);
                      }}
                    >
                      Save limit
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {editingStarter ? (
                <StarterFormWizard
                  athleteId={athlete.id}
                  embedded
                  onDoneEditing={() => setEditingStarter(false)}
                />
              ) : (
                <>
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

                  {/* Nutrition Profile (from starter form, with per-field attribution & allergy confirmation) */}
                  <Card>
                    <CardHeader className="border-b border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <CardTitle className="text-base">Nutrition Profile</CardTitle>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                            {form?.status === 'Submitted'
                              ? 'Starter form submitted · Psychology notes are never included.'
                              : form?.status === 'Draft'
                              ? 'Starter form: Draft · Psychology notes are never included.'
                              : 'Starter form: Not started · You can complete it using assisted entry above.'}
                            {form?.checkupOpened
                              ? ' · Athlete starter-form edits locked after check-up opened.'
                              : ''}
                          </p>
                        </div>
                        {form && !form.allergiesConfirmed && (
                          <Button
                            type="button"
                            className="min-h-[44px] cursor-pointer"
                            onClick={() => {
                              const res = confirmNutritionAllergies(athlete.id);
                              if (!res.ok) showErrorToast(res.error ?? 'Could not confirm allergies.');
                              else showActionToast('Allergies confirmed.');
                            }}
                          >
                            <ShieldCheck className="h-4 w-4" />
                            <span>Confirm allergies</span>
                          </Button>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="pt-4 divide-y divide-slate-100 dark:divide-slate-800">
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
                                  ? `Confirmed ${form.allergiesConfirmed.confirmedDate}`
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
                </>
              )}
            </TabsContent>

            {/* TAB 2: Meal Logs, Coverage, Action Cards & Coach Visibility */}
            <TabsContent value="logs" className="mt-4">
              <NutritionLogsAndCardsPanel athlete={athlete} />
            </TabsContent>

            {/* TAB 3: Nutrition Check-up */}
            <TabsContent value="checkup" className="mt-4 space-y-4">
              {!draftCheckup && (
                <Card>
                  <CardContent className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor={`checkup-type-${athlete.id}`}
                        className="text-sm font-medium"
                      >
                        Check-up type:
                      </label>
                      <select
                        id={`checkup-type-${athlete.id}`}
                        value={newCheckupType}
                        onChange={(e) =>
                          setNewCheckupType(e.target.value as NutritionCheckupType)
                        }
                        className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        {NUTRITION_CHECKUP_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      type="button"
                      className="min-h-[44px] cursor-pointer"
                      onClick={handleStartCheckup}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Start nutrition check-up</span>
                    </Button>
                  </CardContent>
                </Card>
              )}

              {draftCheckup && (
                <NutritionCheckupWizard checkup={draftCheckup} athlete={athlete} />
              )}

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
                  description="Choose a check-up type above and click Start nutrition check-up."
                />
              )}
            </TabsContent>

            {/* TAB 4: Targets with reasons */}
            <TabsContent value="targets" className="mt-4">
              <NutritionTargetsPanel athlete={athlete} />
            </TabsContent>

            {/* TAB 5: Plans */}
            <TabsContent value="plans" className="mt-4">
              <NutritionPlanBuilder
                athlete={athlete}
                onJumpToSection={(target) => {
                  if (target === 'profile' || target === 'consent') setSubTab('overview');
                  if (target === 'targets') setSubTab('targets');
                }}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Desktop sticky right column */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20">
          {renderRightCards(false)}
        </aside>
      </div>
    </div>
  );
}

/**
 * Nutritionist sidebar "Nutrition" view: browse assigned athletes (profiles, check-ups,
 * targets, plans) AND manage Nutrition > Templates.
 */
export function NutritionWorkspacePage() {
  const {
    activeRole,
    activeUserId,
    demoClock,
    athletes,
    rosters,
    nutritionAssignments,
    nutritionConsents,
    selectedAthleteId,
  } = useAmsStore();

  const { date: today } = parseClock(demoClock);

  const assignedAthletes = useMemo(() => {
    if (activeRole !== 'Nutritionist') return [];
    return athletes
      .filter((a) => {
        if (a.status === 'Deactivated') return false;
        const access = canNutritionistViewAthleteProfile(
          a,
          activeUserId,
          nutritionAssignments,
          nutritionConsents,
          rosters,
          today
        );
        return access.assigned && access.assignment?.nutritionistId === activeUserId;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [activeRole, activeUserId, athletes, nutritionAssignments, nutritionConsents, rosters, today]);

  const [section, setSection] = useNutritionUiState<'athletes' | 'templates'>(
    'workspace_section',
    'athletes'
  );
  const [pickedId, setPickedId] = useNutritionUiState<string>('workspace_athlete', '');
  const [actionCardModalOpen, setActionCardModalOpen] = useState(false);

  const effectiveAthlete =
    assignedAthletes.find((a) => a.id === pickedId) ??
    assignedAthletes.find((a) => a.id === selectedAthleteId) ??
    assignedAthletes[0];

  if (activeRole !== 'Nutritionist') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Nutritionist can open the Nutrition workspace."
      />
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nutrition"
        subtitle={
          section === 'athletes'
            ? 'Where is this athlete in their nutrition support, and what is next?'
            : 'Which meal templates are approved for building athlete plans?'
        }
        actions={
          <Button
            type="button"
            className="min-h-[44px] cursor-pointer"
            onClick={() => setActionCardModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            <span>Create action card</span>
          </Button>
        }
      />
      <CreateActionCardDialog
        open={actionCardModalOpen}
        onOpenChange={setActionCardModalOpen}
        defaultAthleteId={effectiveAthlete?.id}
        defaultRosterId={effectiveAthlete?.rosterId}
      />

      <Tabs
        value={section}
        onValueChange={(v) => setSection(v as 'athletes' | 'templates')}
      >
        <TabsList>
          <TabsTrigger value="athletes">
            Assigned athletes ({assignedAthletes.length})
          </TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="athletes" className="mt-4 space-y-4">
          {assignedAthletes.length === 0 ? (
            <LibraryEmptyState
              variant="nothing-yet"
              title="No athletes are assigned to you yet."
              description="No athletes are assigned to you yet. Admin assigns athletes to Nutritionists."
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-800 dark:bg-slate-900">
                <label
                  htmlFor="workspace-athlete-select"
                  className="font-medium text-slate-700 dark:text-slate-200"
                >
                  Assigned athlete
                </label>
                <select
                  id="workspace-athlete-select"
                  value={effectiveAthlete?.id ?? ''}
                  onChange={(e) => setPickedId(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {assignedAthletes.map((a) => {
                    const c = getAthleteConsentStatus(a, nutritionConsents, today);
                    return (
                      <option key={a.id} value={a.id}>
                        {a.name} ({c.hasActiveConsent ? 'Consented' : 'Consent pending'})
                      </option>
                    );
                  })}
                </select>
              </div>

              {effectiveAthlete && <AthleteNutritionTab athlete={effectiveAthlete} />}
            </>
          )}
        </TabsContent>

        <TabsContent value="templates" className="mt-4">
          <NutritionTemplatesPage embedded />
        </TabsContent>
      </Tabs>
    </div>
  );
}
