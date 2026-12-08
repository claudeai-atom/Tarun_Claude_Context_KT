// Athlete "Nutrition" (prompt 08e Part D, 08f Part A). Work out the stage, then render ONLY that stage's screen:
// Not assigned → Starter form (skippable) → Waiting for plan → Active (Today | Week | About me).
// 08f: no in-app consent anywhere; the centre collects consent offline. Access = assignment only.
import { Apple, Check, Info, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import {
  getActiveAssignmentsForAthlete,
  getOpenRequestForAthlete,
  getPublishedPlanForAthlete,
  hasEverHadAssignmentForAthlete,
} from '../../lib/nutritionRules';
import { cn, formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete, NutritionStarterForm } from '../../types/ams';
import { PageHeader } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { AthleteNutritionTodayView } from './AthleteNutritionTodayView';
import { NutritionStatusChip, useNutritionUiState } from './NutritionPrimitives';
import { NutritionRequestModal } from './NutritionRequestModal';
import { StarterFormWizard } from './StarterFormWizard';

const SETUP_STEPS = ['About you', 'Your plan'] as const;

/** Small 3-step header for the setup stages only. */
function SetupSteps({ current }: { current: 0 | 1 }) {
  return (
    <ol className="grid grid-cols-2 gap-2" aria-label="Setup steps">
      {SETUP_STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className={cn(
              'flex min-h-[48px] items-center gap-2 rounded-xl border px-3 text-sm font-medium',
              active
                ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            )}
          >
            <span
              aria-hidden
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs',
                done ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-slate-600'
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span>{label}</span>
            <span className="sr-only">{done ? '(done)' : active ? '(current)' : '(to do)'}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Read-only "Who sees your nutrition data" (08f): no buttons, nothing to accept. */
function WhoCanSeeTable({ nutritionist, coachNames, coachView }: { nutritionist?: { name: string }; coachNames: string[]; coachView: string }) {
  const coachSees =
    coachView === 'Plan and follow-up'
      ? 'Your plan summary and how often you log meals'
      : coachView === 'Follow-up only'
      ? 'How often you log meals (not what you eat)'
      : '';
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
        <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <span>Who sees your nutrition data</span>
      </div>
      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <th scope="col" className="w-2/5 py-1.5 pr-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              Who
            </th>
            <th scope="col" className="py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              What they see
            </th>
          </tr>
        </thead>
        <tbody className="align-top text-slate-700 dark:text-slate-300">
          <tr className="border-b border-slate-100 dark:border-slate-800">
            <td className="break-words py-2 pr-2">
              <strong className="text-slate-900 dark:text-slate-100">Nutritionist</strong>
              {nutritionist ? ` (${nutritionist.name})` : ''}
            </td>
            <td className="break-words py-2">Your plan, meal logs, allergies and body measures.</td>
          </tr>
          <tr>
            <td className="break-words py-2 pr-2">
              <strong className="text-slate-900 dark:text-slate-100">Coach</strong>
              {coachNames.length > 0 ? ` (${coachNames.join(', ')})` : ''}
            </td>
            <td className="break-words py-2">{coachSees || 'Nothing from Nutrition'}</td>
          </tr>
        </tbody>
      </table>
      <p className="pt-1 text-slate-600 dark:text-slate-300">Psychology notes are never included.</p>
    </div>
  );
}

/** Read-only summary of the starter-form answers. */
export function AnswersSummary({ form }: { form: NutritionStarterForm }) {
  const rows: Array<[string, string]> = [
    [
      'Food preference',
      form.foodPreference
        ? form.foodPreference === 'Other'
          ? `Other: ${form.foodPreferenceOther || 'not given'}`
          : form.foodPreference
        : 'Not given',
    ],
    [
      'Allergies and intolerances',
      form.noKnownAllergies
        ? 'None known'
        : form.allergies.length === 0
        ? 'Not given'
        : form.allergies
            .map((a) => `${a.allergen === 'Other' ? a.otherAllergen || 'Other' : a.allergen} (${a.severity})`)
            .join(', '),
    ],
    ['Foods to avoid', form.foodsToAvoid.trim() || 'None listed'],
    ['Daily routine', form.dailyRoutine.trim() || 'Not given'],
    ['Meal times', form.mealTimes.trim() || 'Not given'],
    [
      'Supplements',
      form.noSupplementsTaken
        ? 'None taken'
        : form.supplements.length === 0
        ? 'None listed'
        : form.supplements.map((s) => s.what || 'Item').join(', '),
    ],
  ];
  return (
    <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
      {rows.map(([k, v]) => (
        <div key={k} className="py-2.5">
          <dt className="text-xs font-medium text-slate-600 dark:text-slate-300">{k}</dt>
          <dd className="mt-0.5 text-slate-900 dark:text-slate-100">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AthleteNutritionPage() {
  const {
    activeRole,
    activeUserId,
    demoClock,
    users,
    athletes,
    rosters,
    nutritionAssignments,
    nutritionRequests,
    nutritionPlans,
    nutritionAdminSettings,
    nutritionStarterForms,
  } = useAmsStore();

  const [requestOpen, setRequestOpen] = useState(false);
  // 08f: the starter form is skippable ("Skip for now"); the athlete can come back to it from About me.
  const [skippedFor, setSkippedFor] = useNutritionUiState<string[]>('athlete_starter_skipped', []);
  const [section, setSection] = useState<'today' | 'week' | 'about'>('today');
  const [editingAnswers, setEditingAnswers] = useState(false);

  if (activeRole !== 'Athlete') {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-14 text-center">
          <Lock className="mb-2 h-6 w-6 text-slate-500" />
          <h2 className="text-base font-semibold">Not available</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Only Athlete can open My Nutrition.</p>
        </CardContent>
      </Card>
    );
  }

  const athlete: Athlete | undefined = athletes.find(
    (a) => a.id === users.find((u) => u.id === activeUserId)?.athleteId
  );
  if (!athlete) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-slate-600 dark:text-slate-300">
          Athlete profile not found.
        </CardContent>
      </Card>
    );
  }

  const { date: today } = parseClock(demoClock);
  const primaryAssignment = getActiveAssignmentsForAthlete(athlete, nutritionAssignments, rosters, today)[0];
  const nutritionist = primaryAssignment ? users.find((u) => u.id === primaryAssignment.nutritionistId) : undefined;
  const hadPriorAssignment = hasEverHadAssignmentForAthlete(athlete, nutritionAssignments, rosters);
  const publishedPlan = getPublishedPlanForAthlete(athlete.id, nutritionPlans);
  const form = nutritionStarterForms[athlete.id];
  const openRequest = getOpenRequestForAthlete(athlete.id, nutritionRequests);
  const myRequests = nutritionRequests
    .filter((r) => r.athleteId === athlete.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // 08f: a coach request goes straight to Admin; the athlete just sees a read-only notice.
  const coachNotice = myRequests.find((r) => r.requestedByRole === 'Coach' && r.status === 'Waiting');
  const coachNames = Array.from(
    new Set(
      rosters
        .filter((r) => r.id === athlete.rosterId || r.athleteIds.includes(athlete.id))
        .flatMap((r) => r.coachIds.map((cid) => users.find((u) => u.id === cid)?.name))
        .filter((n): n is string => Boolean(n))
    )
  );

  const skipped = skippedFor.includes(athlete.id);
  const stage: 'not-assigned' | 'starter' | 'waiting' | 'active' = !primaryAssignment
    ? 'not-assigned'
    : publishedPlan
    ? 'active'
    : form?.status !== 'Submitted' && !skipped
    ? 'starter'
    : 'waiting';

  return (
    <div className="w-full max-w-full space-y-4 overflow-x-clip pb-24 md:pb-6">
      <PageHeader title="Nutrition" subtitle={nutritionist ? `Your nutritionist: ${nutritionist.name}` : undefined} />

      {stage === 'starter' && <SetupSteps current={0} />}
      {stage === 'waiting' && <SetupSteps current={1} />}

      {stage === 'not-assigned' && (
        <>
          {coachNotice && (
            <Card className="border-indigo-200 dark:border-indigo-900">
              <CardContent className="flex items-start gap-2.5 pt-4 text-sm">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden />
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Coach {coachNotice.requestedByName} requested nutrition support for you.
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Requested {formatDateCompact(coachNotice.createdAt.slice(0, 10))}. Your centre Admin will decide.
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {hadPriorAssignment && (
            <Card>
              <CardContent className="py-4 text-sm">
                <div className="font-semibold text-slate-900 dark:text-slate-100">Review pending</div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  Your nutrition support period ended or your roster changed. Your centre can set up a new assignment if needed.
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Request nutrition support</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {openRequest ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      Waiting since {formatDateCompact(openRequest.createdAt.slice(0, 10))}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">Reason: {openRequest.reason}</div>
                  </div>
                  <NutritionStatusChip kind="waiting" label={openRequest.status} />
                </div>
              ) : (
                <>
                  <p className="text-slate-600 dark:text-slate-300">
                    You do not have a nutritionist yet. Ask your centre for one.
                  </p>
                  <Button type="button" className="min-h-[48px] w-full sm:w-auto" onClick={() => setRequestOpen(true)}>
                    <Apple className="h-4 w-4" />
                    <span>Request nutrition support</span>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {stage === 'starter' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Tell your nutritionist about your food. Takes about 5 minutes.
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-[48px] w-full sm:w-auto"
              onClick={() => setSkippedFor([...skippedFor, athlete.id])}
            >
              Skip for now
            </Button>
          </div>
          <StarterFormWizard athleteId={athlete.id} />
        </div>
      )}

      {stage === 'waiting' && !(form?.status === 'Submitted') && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Your nutritionist is preparing your plan.</CardTitle>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You skipped the starter form. Filling it in helps your nutritionist plan around your food.
            </p>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              className="min-h-[48px] w-full sm:w-auto"
              onClick={() => setSkippedFor(skippedFor.filter((id) => id !== athlete.id))}
            >
              Fill in the starter form
            </Button>
          </CardContent>
        </Card>
      )}

      {stage === 'waiting' && form?.status === 'Submitted' && (
        editingAnswers && !form.checkupOpened ? (
          <StarterFormWizard athleteId={athlete.id} onDoneEditing={() => setEditingAnswers(false)} onSubmitted={() => setEditingAnswers(false)} />
        ) : (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Your nutritionist is preparing your plan.</CardTitle>
              <p className="text-sm text-slate-600 dark:text-slate-300">Here is what you told them.</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <AnswersSummary form={form} />
              {!form.checkupOpened ? (
                <Button type="button" variant="outline" className="min-h-[48px] w-full sm:w-auto" onClick={() => setEditingAnswers(true)}>
                  Edit my answers
                </Button>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Your check-up has started, so changes go through your nutritionist.
                </p>
              )}
            </CardContent>
          </Card>
        )
      )}

      {stage === 'active' && (
        <>
          <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Nutrition sections">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'Week' },
                { id: 'about', label: 'About me' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={section === t.id}
                onClick={() => setSection(t.id)}
                className={cn(
                  'min-h-[48px] cursor-pointer rounded-xl border px-2 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                  section === t.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {(section === 'today' || section === 'week') && <AthleteNutritionTodayView athlete={athlete} mode={section} />}

          {section === 'about' && (
            <>
              {form && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">What you told your nutritionist</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AnswersSummary form={form} />
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Who sees your nutrition data</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <WhoCanSeeTable nutritionist={nutritionist} coachNames={coachNames} coachView={nutritionAdminSettings.coachView} />
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}

      <NutritionRequestModal open={requestOpen} onClose={() => setRequestOpen(false)} fixedAthlete={athlete} />
    </div>
  );
}
