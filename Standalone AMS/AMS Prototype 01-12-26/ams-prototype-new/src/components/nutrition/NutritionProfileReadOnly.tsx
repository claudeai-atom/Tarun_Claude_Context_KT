// Athlete profile → Nutrition tab for the Nutritionist: VIEW ONLY.
// All nutrition work (allergies, check-up, targets, plan, follow-up) happens in the Nutritionist's
// own Nutrition section; this tab only shows where the athlete is and links there.
// 08f: no consent state; plan status + warnings replace the step done-list (steps are optional).
import { ExternalLink } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import {
  canNutritionistViewAthleteProfile,
  formatNutritionTarget,
  getAthleteDisplayPlanStatus,
  getLatestBodyMass,
  getNutritionistStage,
  hasEverHadAssignmentForAthlete,
} from '../../lib/nutritionRules';
import { formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete } from '../../types/ams';
import { LibraryEmptyState } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { AnswersSummary } from './AthleteNutritionPage';
import { NutritionStatusChip, openAthleteInNutritionWorkspace, SafetyCard } from './NutritionPrimitives';

export function NutritionProfileReadOnly({ athlete }: { athlete: Athlete }) {
  const {
    activeRole,
    activeUserId,
    demoClock,
    rosters,
    nutritionAssignments,
    nutritionStarterForms,
    testResults,
    libraryTests,
    nutritionTargets,
    nutritionPlans,
    recordNutritionAccess,
    setNav,
  } = useAmsStore();
  const { date: today } = parseClock(demoClock);

  const access = useMemo(
    () => canNutritionistViewAthleteProfile(athlete, activeUserId, nutritionAssignments, rosters, today),
    [athlete, activeUserId, nutritionAssignments, rosters, today]
  );

  useEffect(() => {
    if (activeRole === 'Nutritionist' && access.canViewData) {
      recordNutritionAccess('Opened athlete Nutrition profile (view only)', athlete.id);
    }
  }, [activeRole, activeUserId, athlete.id, access.canViewData]);

  if (!access.assigned) {
    const hadPrior = hasEverHadAssignmentForAthlete(athlete, nutritionAssignments, rosters);
    return (
      <LibraryEmptyState
        variant="not-available"
        title={hadPrior ? 'Review pending' : 'Not available'}
        description={
          hadPrior
            ? 'This nutrition assignment has ended or the athlete left the roster. Access is paused until reassigned.'
            : 'This athlete is not currently assigned to you.'
        }
      />
    );
  }

  const openInNutrition = () => openAthleteInNutritionWorkspace(athlete.id, 'athlete-profile', setNav);
  const openButton = (
    <Button type="button" className="min-h-[44px] cursor-pointer" onClick={openInNutrition}>
      <ExternalLink className="h-4 w-4" />
      <span>Open in Nutrition</span>
    </Button>
  );

  const form = nutritionStarterForms[athlete.id];
  const targets = nutritionTargets.filter((t) => t.athleteId === athlete.id);
  const plans = nutritionPlans.filter((p) => p.athleteId === athlete.id);
  const published = plans.find((p) => p.status === 'Published');
  const planStatus = getAthleteDisplayPlanStatus({
    athlete,
    assignments: nutritionAssignments,
    plans: nutritionPlans,
    rosters,
    today,
  });
  const stage = getNutritionistStage({ athlete, starterForm: form, plans: nutritionPlans });
  const bodyMass = getLatestBodyMass(athlete.id, testResults, libraryTests);

  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-slate-100">Nutrition (view only)</span>
            <NutritionStatusChip
              kind={planStatus.startsWith('Published') ? 'published' : planStatus.includes('Draft') ? 'draft' : 'no-data'}
              label={planStatus}
            />
            {stage.warnings.map((w) => (
              <NutritionStatusChip key={w} kind="warning" label={w} />
            ))}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Make changes in your Nutrition section. This tab only shows them.
          </p>
        </div>
        {openButton}
      </div>

      <div className="rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="text-xs font-medium text-slate-600 dark:text-slate-300">Next in Nutrition</div>
        <div className="mt-0.5 text-slate-900 dark:text-slate-100">{stage.nextAction}</div>
        <div className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">Latest body mass</div>
        <div className="mt-0.5 text-slate-900 dark:text-slate-100">
          {bodyMass ? `${bodyMass.value.toFixed(1)} kg (${formatDateCompact(bodyMass.date)})` : 'No body mass on record'}
        </div>
      </div>

      <SafetyCard
        allergies={(form?.allergies ?? []).map((a) => ({
          allergen: a.allergen === 'Other' ? a.otherAllergen || 'Other' : a.allergen,
          severity: a.severity,
        }))}
        allergyConfirmedDate={
          form?.allergiesConfirmed
            ? `${form.allergiesConfirmed.confirmedDate} by ${form.allergiesConfirmed.confirmedByName}`
            : null
        }
        foodPreference={
          form?.foodPreference
            ? form.foodPreference === 'Other'
              ? `Other: ${form.foodPreferenceOther || 'not given'}`
              : form.foodPreference
            : null
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Starter form answers</CardTitle>
          </CardHeader>
          <CardContent>
            {form ? <AnswersSummary form={form} /> : <p className="text-slate-600 dark:text-slate-300">Not started yet.</p>}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Targets</CardTitle>
            </CardHeader>
            <CardContent>
              {targets.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-300">No targets set yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {targets.map((t) => (
                    <li key={t.id} className="py-2">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {t.customName || t.name} · {formatNutritionTarget(t, bodyMass)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">Reason: {t.reason}</div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Plan</CardTitle>
            </CardHeader>
            <CardContent className="text-slate-800 dark:text-slate-100">
              {published ? (
                <p>
                  Version {published.version} published
                  {published.publishedAt ? ` ${formatDateCompact(published.publishedAt.slice(0, 10))}` : ''}.
                </p>
              ) : (
                <p className="text-slate-600 dark:text-slate-300">
                  {plans.some((p) => p.status === 'Draft') ? 'A draft plan is being prepared.' : 'No plan yet.'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
