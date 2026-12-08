import { AlertCircle, Calendar, CheckCircle2, Lock, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  formatResultValue,
  formatShortMonDate,
  getAnthropometryGroup,
  getAthletePublishedResults,
  getResultDate,
} from '../../lib/libraryRules';
import { validateCheckupForSubmit } from '../../lib/nutritionRules';
import { getPublicSessions } from '../../lib/privacy';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import {
  NUTRITION_CHECKUP_TYPES,
  NUTRITION_READINESS_STAGES,
  type Athlete,
  type NutritionCheckup,
  type NutritionCheckupGoal,
  type NutritionCheckupType,
  type NutritionReadinessStage,
  type NutritionRecallRow,
} from '../../types/ams';
import {
  ErrorSummary,
  StatusChip,
  Stepper,
  StickyActionBar,
} from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { formatQuantity } from '../../lib/nutritionUnits';
import { diffDays } from '../../lib/utils';
import { CollapsibleSection, NavSafeStickyBar, NutritionStatusChip, QuantityInput, TimeSelect } from './NutritionPrimitives';
import { RecordBodyMeasureSheet } from './RecordBodyMeasureSheet';

const CHECKUP_STEPS = [
  { number: 1, name: 'A. Body' },
  { number: 2, name: 'B. Clinical' },
  { number: 3, name: 'C. Diet' },
  { number: 4, name: 'D. Training & recovery' },
  { number: 5, name: 'E. Environment' },
  { number: 6, name: 'F. Behaviour' },
  { number: 7, name: 'Output' },
];

/** One-line, purely descriptive purpose for each section (derived from the fields present). */
const SECTION_PURPOSE: Record<number, string> = {
  1: 'Body: published body measures with their date and method. Record a new measure here if needed; the check-up never waits for body data.',
  2: 'Clinical: signs noticed in the check-up conversation, plus a note.',
  3: 'Diet: what was eaten in the last 24 hours, skipped meals and fluids.',
  4: 'Training and recovery: training day types, heat exposure and fuelling around training.',
  5: 'Environment: food access, who cooks, home or hostel food, cost and travel.',
  6: 'Behaviour: readiness to change and the athlete’s concerns.',
  7: 'Output: findings, the nutrition problem statement, goals and review date.',
};

const FIELD_CLASS =
  'min-h-[48px] md:min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800';
const TEXTAREA_CLASS =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800';
const LABEL_CLASS = 'block text-sm font-medium text-slate-800 dark:text-slate-200';
const MUTED_CLASS = 'text-slate-600 dark:text-slate-300';
const ICON_BUTTON_CLASS =
  'inline-flex min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';
const SM_BUTTON_CLASS = 'h-auto min-h-[48px] md:min-h-[44px] text-sm';

function formatSavedTime(ts?: string): string | undefined {
  if (!ts) return undefined;
  return ts.split('T')[1]?.slice(0, 5) || undefined;
}

function ViewerSection({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-slate-200 p-3 space-y-2 dark:border-slate-800">
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className={`text-sm ${MUTED_CLASS}`}>{SECTION_PURPOSE[step]}</p>
      </div>
      {children}
    </section>
  );
}

export function NutritionCheckupViewer({
  checkup,
  athlete,
}: {
  checkup: NutritionCheckup;
  athlete: Athlete;
}) {
  const { testResults, libraryTests } = useAmsStore();

  const anthroRows = useMemo(() => {
    const published = getAthletePublishedResults(athlete.id, testResults);
    return published
      .map((r) => {
        const test = libraryTests.find((t) => t.id === r.testId);
        if (!test || !getAnthropometryGroup(test)) return null;
        return {
          id: r.id,
          test,
          result: r,
          date: getResultDate(r),
          method: test.bodyMeasureMethod ?? r.method ?? test.methodBrief ?? 'Standard method',
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [athlete.id, testResults, libraryTests]);

  return (
    <Card>
      <CardHeader className="border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">
              Nutrition check-up #{checkup.versionNumber} · {checkup.type}
            </CardTitle>
            <p className={`mt-0.5 text-sm ${MUTED_CLASS}`}>
              {checkup.formVersionLabel} · Submitted{' '}
              <span className="font-mono tabular-nums">
                {checkup.submittedAt?.replace('T', ' ') ?? checkup.lastSavedAt.replace('T', ' ')}
              </span>{' '}
              by {checkup.createdByName}
            </p>
          </div>
          <StatusChip
            label="Read-only"
            tone="neutral"
            icon={<Lock className="h-3 w-3" />}
          />
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-3 text-sm text-slate-800 dark:text-slate-200">
        <ViewerSection step={1} title="A. Body (read-only)">
          {anthroRows.length === 0 ? (
            <div className={MUTED_CLASS}>Not published</div>
          ) : (
            <ul className="space-y-1">
              {anthroRows.slice(0, 4).map((row) => (
                <li key={row.id}>
                  {row.test.name}:{' '}
                  <span className="font-mono font-semibold tabular-nums">
                    {formatResultValue(row.result.finalValue, row.test)}
                  </span>{' '}
                  <span className={MUTED_CLASS}>
                    ({formatShortMonDate(row.date)} · {row.method})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </ViewerSection>

        <ViewerSection step={2} title="B. Clinical notes">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Tiredness', active: checkup.clinical.tiredness },
              { label: 'Frequent illness', active: checkup.clinical.frequentIllness },
              { label: 'Stomach issues', active: checkup.clinical.stomachIssues },
              { label: 'Appetite changes', active: checkup.clinical.appetite },
            ]
              .filter((i) => i.active)
              .map((i) => (
                <StatusChip key={i.label} label={i.label} tone="slate" />
              ))}
            {!checkup.clinical.tiredness &&
              !checkup.clinical.frequentIllness &&
              !checkup.clinical.stomachIssues &&
              !checkup.clinical.appetite && (
                <span className={MUTED_CLASS}>None ticked</span>
              )}
          </div>
          {checkup.clinical.note && <p>{checkup.clinical.note}</p>}
        </ViewerSection>

        <ViewerSection step={3} title="C. Diet (24-hour recall)">
          {checkup.diet.recallRows.length === 0 ? (
            <div className={MUTED_CLASS}>No recall rows entered.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className={`border-b border-slate-200 text-xs font-medium dark:border-slate-800 ${MUTED_CLASS}`}>
                <tr>
                  <th className="py-1 pr-3">Time</th>
                  <th className="py-1 px-2">What was eaten</th>
                  <th className="py-1 pl-2">How much</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {checkup.diet.recallRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-1 pr-3 font-mono tabular-nums">{row.time || '—'}</td>
                    <td className="py-1 px-2">{row.whatEaten || '—'}</td>
                    <td className="py-1 pl-2">{formatQuantity(row.quantity, row.unit) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="space-y-1 pt-1">
            <div>
              <span className={MUTED_CLASS}>Skipped meals:</span>{' '}
              {checkup.diet.skippedMeals || 'None noted'}
            </div>
            <div>
              <span className={MUTED_CLASS}>Fluids:</span> {checkup.diet.fluids || '—'}
            </div>
          </div>
        </ViewerSection>

        <ViewerSection step={4} title="D. Training & recovery">
          <div className="space-y-1">
            <div>Day types: {checkup.trainingRecovery.dayTypes || '—'}</div>
            <div>Heat exposure: {checkup.trainingRecovery.heatExposure || '—'}</div>
            <div>Around training: {checkup.trainingRecovery.fuellingAroundTraining || '—'}</div>
          </div>
        </ViewerSection>

        <ViewerSection step={5} title="E. Environment">
          <div className="space-y-1">
            <div>Food access: {checkup.environment.foodAccess || '—'}</div>
            <div>Who cooks: {checkup.environment.whoCooks || '—'}</div>
            <div>Home / hostel: {checkup.environment.homeOrHostelFood || '—'}</div>
            <div>Cost: {checkup.environment.cost || '—'}</div>
            <div>Travel: {checkup.environment.travel || '—'}</div>
          </div>
        </ViewerSection>

        <ViewerSection step={6} title="F. Behaviour">
          <div className="space-y-1">
            <div>Readiness: {checkup.behaviour.readinessToChange || '—'}</div>
            <div>Concerns: {checkup.behaviour.concerns || 'None reported'}</div>
          </div>
        </ViewerSection>

        <ViewerSection step={7} title="Output">
          <div className={`text-sm ${MUTED_CLASS}`}>
            Review date:{' '}
            <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {checkup.output.reviewDate || 'Not set'}
            </span>
          </div>
          <div>
            <span className={MUTED_CLASS}>Findings:</span> {checkup.output.findings || '—'}
          </div>
          <dl className="divide-y divide-slate-200 rounded-lg bg-slate-50 px-3 dark:divide-slate-700 dark:bg-slate-800/40">
            <div className="py-2">
              <dt className={`text-sm font-medium ${MUTED_CLASS}`}>What</dt>
              <dd>{checkup.output.problemStatement.what || '—'}</dd>
            </div>
            <div className="py-2">
              <dt className={`text-sm font-medium ${MUTED_CLASS}`}>Because of</dt>
              <dd>{checkup.output.problemStatement.becauseOf || '—'}</dd>
            </div>
            <div className="py-2">
              <dt className={`text-sm font-medium ${MUTED_CLASS}`}>Shown by</dt>
              <dd>{checkup.output.problemStatement.shownBy || '—'}</dd>
            </div>
          </dl>
          {checkup.output.goals.length > 0 && (
            <div className="space-y-1">
              <div className="font-semibold text-slate-900 dark:text-slate-100">Goals</div>
              <ul className="space-y-1">
                {checkup.output.goals.map((g) => (
                  <li key={g.id} className="rounded border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">
                    <span className="font-medium">{g.description}</span> · Measure: {g.measure} · Target:{' '}
                    <span className="font-mono tabular-nums">{g.targetDate}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ViewerSection>
      </CardContent>
    </Card>
  );
}

export function NutritionCheckupWizard({
  checkup,
  athlete,
  onSubmitted,
}: {
  checkup: NutritionCheckup;
  athlete: Athlete;
  onSubmitted?: () => void;
}) {
  const {
    demoClock,
    sessions,
    testResults,
    libraryTests,
    saveNutritionCheckupDraft,
    submitNutritionCheckup,
  } = useAmsStore();

  const { date: today } = parseClock(demoClock);
  const [step, setStep] = useState<number>(checkup.currentStep || 1);
  const [bodyMeasureOpen, setBodyMeasureOpen] = useState(false);
  const [errors, setErrors] = useState<
    Array<{ field: string; label: string; message: string }>
  >([]);

  useEffect(() => {
    setStep(checkup.currentStep || 1);
    setErrors([]);
  }, [checkup.id]);

  const anthroRows = useMemo(() => {
    const published = getAthletePublishedResults(athlete.id, testResults);
    return published
      .map((r) => {
        const test = libraryTests.find((t) => t.id === r.testId);
        if (!test || !getAnthropometryGroup(test)) return null;
        return {
          id: r.id,
          test,
          result: r,
          date: getResultDate(r),
          method: test.bodyMeasureMethod ?? r.method ?? test.methodBrief ?? 'Standard method',
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [athlete.id, testResults, libraryTests]);

  const upcomingPublicSessions = useMemo(() => {
    return getPublicSessions(sessions)
      .filter(
        (s) =>
          s.date >= today &&
          s.explicitState !== 'Cancelled' &&
          s.athleteIds.includes(athlete.id) &&
          !s.attendance[athlete.id]?.addedInError
      )
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
      .slice(0, 6);
  }, [sessions, today, athlete.id]);

  const goStep = (next: number) => {
    const clamped = Math.max(1, Math.min(7, next));
    setStep(clamped);
    saveNutritionCheckupDraft(checkup.id, { currentStep: clamped });
  };

  const addRecallRow = () => {
    const row: NutritionRecallRow = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: '',
      whatEaten: '',
      quantity: undefined,
      unit: 'g',
    };
    saveNutritionCheckupDraft(checkup.id, {
      diet: {
        ...checkup.diet,
        recallRows: [...checkup.diet.recallRows, row],
      },
    });
  };

  const updateRecallRow = (rowId: string, patch: Partial<NutritionRecallRow>) => {
    saveNutritionCheckupDraft(checkup.id, {
      diet: {
        ...checkup.diet,
        recallRows: checkup.diet.recallRows.map((r) =>
          r.id === rowId ? { ...r, ...patch } : r
        ),
      },
    });
  };

  const removeRecallRow = (rowId: string) => {
    saveNutritionCheckupDraft(checkup.id, {
      diet: {
        ...checkup.diet,
        recallRows: checkup.diet.recallRows.filter((r) => r.id !== rowId),
      },
    });
  };

  const addGoal = () => {
    const g: NutritionCheckupGoal = {
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      description: '',
      measure: '',
      targetDate: today,
    };
    saveNutritionCheckupDraft(checkup.id, {
      output: {
        ...checkup.output,
        goals: [...checkup.output.goals, g],
      },
    });
  };

  const updateGoal = (goalId: string, patch: Partial<NutritionCheckupGoal>) => {
    saveNutritionCheckupDraft(checkup.id, {
      output: {
        ...checkup.output,
        goals: checkup.output.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g)),
      },
    });
  };

  const removeGoal = (goalId: string) => {
    saveNutritionCheckupDraft(checkup.id, {
      output: {
        ...checkup.output,
        goals: checkup.output.goals.filter((g) => g.id !== goalId),
      },
    });
  };

  const handleSubmit = () => {
    const validation = validateCheckupForSubmit(checkup);
    setErrors(validation);
    if (validation.length > 0) {
      setStep(7);
      return;
    }
    const res = submitNutritionCheckup(checkup.id);
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not submit Nutrition check-up.');
      return;
    }
    showActionToast('Nutrition check-up submitted.', false);
    onSubmitted?.();
  };

  const savedAtTime = formatSavedTime(checkup.lastSavedAt);
  const saveStatus = {
    state: 'saved' as const,
    timeLabel: savedAtTime ? `at ${savedAtTime}` : undefined,
  };

  // Presentation helpers: inline error text is the same message the ErrorSummary shows.
  const fieldError = (field: string) => errors.find((e) => e.field === field)?.message;
  const inlineError = (field: string) => {
    const msg = fieldError(field);
    if (!msg) return null;
    return (
      <p
        id={`${field}-error`}
        className="flex items-start gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100"
      >
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-slate-700 dark:text-slate-200" aria-hidden />
        <span>{msg}</span>
      </p>
    );
  };
  const errorProps = (field: string) =>
    fieldError(field)
      ? { 'aria-invalid': true as const, 'aria-describedby': `${field}-error` }
      : {};

  const ticked = (
    [
      { label: 'Tiredness', active: checkup.clinical.tiredness },
      { label: 'Frequent illness', active: checkup.clinical.frequentIllness },
      { label: 'Stomach issues', active: checkup.clinical.stomachIssues },
      { label: 'Appetite changes', active: checkup.clinical.appetite },
    ] as const
  )
    .filter((i) => i.active)
    .map((i) => i.label);

  const earlierSections: Array<{ step: number; value: string }> = [
    {
      step: 1,
      value:
        anthroRows.length === 0
          ? 'Not published'
          : anthroRows
              .slice(0, 4)
              .map((r) => `${r.test.name}: ${formatResultValue(r.result.finalValue, r.test)}`)
              .join(' · '),
    },
    { step: 2, value: ticked.length > 0 ? ticked.join(', ') : 'None ticked' },
    {
      step: 3,
      value:
        checkup.diet.recallRows.length === 0
          ? 'No recall rows entered.'
          : `Recall rows: ${checkup.diet.recallRows.length}`,
    },
    { step: 4, value: `Day types: ${checkup.trainingRecovery.dayTypes || '—'}` },
    { step: 5, value: `Food access: ${checkup.environment.foodAccess || '—'}` },
    { step: 6, value: `Readiness: ${checkup.behaviour.readinessToChange || '—'}` },
  ];

  return (
    <div className="space-y-4 text-sm">
      <Card>
        <CardContent className="py-3 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip label={checkup.formVersionLabel} tone="indigo" />
            <StatusChip label="Draft" tone="neutral" />
          </div>
          <label className="flex flex-wrap items-center gap-2 text-slate-800 dark:text-slate-200">
            <span className="font-medium">Check-up type</span>
            <select
              value={checkup.type}
              onChange={(e) =>
                saveNutritionCheckupDraft(checkup.id, {
                  type: e.target.value as NutritionCheckupType,
                })
              }
              className="min-h-[48px] md:min-h-[44px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {NUTRITION_CHECKUP_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <Stepper steps={CHECKUP_STEPS} currentStep={step} onSelectStep={goStep} />
      <ErrorSummary errors={errors} />
      <RecordBodyMeasureSheet open={bodyMeasureOpen} athlete={athlete} onClose={() => setBodyMeasureOpen(false)} />

      <Card>
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 space-y-1">
          <p className={`text-sm font-medium ${MUTED_CLASS}`}>
            Step {step} of {CHECKUP_STEPS.length}: {CHECKUP_STEPS[step - 1]?.name}
          </p>
          <CardTitle className="text-base">{CHECKUP_STEPS[step - 1]?.name}</CardTitle>
          <p className={`text-sm ${MUTED_CLASS}`}>{SECTION_PURPOSE[step]}</p>
        </CardHeader>
        <CardContent className="pt-4 space-y-4 text-slate-800 dark:text-slate-200 [&_input]:scroll-mb-32 [&_textarea]:scroll-mb-32 [&_select]:scroll-mb-32 [&_button]:scroll-mb-32">
          {step === 1 && (
            <div className="space-y-3">
              <p className={MUTED_CLASS}>
                Published body measures from Sports Science Library. A measure you record here publishes there too. If none is
                available, continue: mark it &quot;Not available&quot; by moving to the next step.
              </p>
              {anthroRows.length === 0 ? (
                <div className={`space-y-3 rounded-lg border border-dashed border-slate-300 py-8 text-center dark:border-slate-700 ${MUTED_CLASS}`}>
                  <div>No body measures from Sports Science Library</div>
                  <Button type="button" className="min-h-[44px] cursor-pointer" onClick={() => setBodyMeasureOpen(true)}>
                    Record body measure
                  </Button>
                </div>
              ) : (
                <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {(() => {
                    const latestMass = anthroRows.find((r) => r.test.unit === 'kg' && /body mass/i.test(r.test.quality));
                    const age = latestMass ? diffDays(latestMass.date, today) : null;
                    return age !== null && age > 30 ? (
                      <NutritionStatusChip kind="warning" label={`Measured ${age} days ago`} />
                    ) : (
                      <span />
                    );
                  })()}
                  <Button type="button" variant="outline" className="min-h-[44px] cursor-pointer" onClick={() => setBodyMeasureOpen(true)}>
                    Record new measure
                  </Button>
                </div>
                <table className="w-full text-left text-sm">
                  <thead className={`border-b border-slate-200 text-xs font-medium dark:border-slate-800 ${MUTED_CLASS}`}>
                    <tr>
                      <th className="py-2 pr-3">Measure</th>
                      <th className="py-2 px-2">Value</th>
                      <th className="py-2 px-2">Date</th>
                      <th className="py-2 pl-2">Method</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {anthroRows.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 pr-3 font-medium">{row.test.name}</td>
                        <td className="py-2 px-2 font-mono font-semibold tabular-nums">
                          {formatResultValue(row.result.finalValue, row.test)}
                        </td>
                        <td className="py-2 px-2 font-mono tabular-nums">{row.date}</td>
                        <td className={`py-2 pl-2 ${MUTED_CLASS}`}>{row.method}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className={MUTED_CLASS}>
                Nutritionist&apos;s own clinical check-up notes.
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'tiredness', label: 'Tiredness' },
                    { key: 'frequentIllness', label: 'Frequent illness' },
                    { key: 'stomachIssues', label: 'Stomach issues' },
                    { key: 'appetite', label: 'Appetite changes' },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex min-h-[48px] md:min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 cursor-pointer dark:border-slate-800"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={checkup.clinical[item.key]}
                      onChange={(e) =>
                        saveNutritionCheckupDraft(checkup.id, {
                          clinical: { ...checkup.clinical, [item.key]: e.target.checked },
                        })
                      }
                    />
                    <span className="font-medium">{item.label}</span>
                  </label>
                ))}
              </div>
              <div className="space-y-1">
                <label htmlFor="checkup-clinical-note" className={LABEL_CLASS}>Note</label>
                <textarea
                  id="checkup-clinical-note"
                  rows={3}
                  value={checkup.clinical.note}
                  onChange={(e) =>
                    saveNutritionCheckupDraft(checkup.id, {
                      clinical: { ...checkup.clinical, note: e.target.value },
                    })
                  }
                  placeholder="Nutritionist notes from check-up conversation..."
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      24-hour diet recall
                    </div>
                    <p className={`text-sm ${MUTED_CLASS}`}>
                      Free-text recall (no automated nutrient calculations).
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className={SM_BUTTON_CLASS}
                    onClick={addRecallRow}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add row</span>
                  </Button>
                </div>
                <div className="space-y-2">
                  {checkup.diet.recallRows.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="space-y-1">
                          <label htmlFor={`${row.id}-time`} className={LABEL_CLASS}>Time</label>
                          <TimeSelect
                            id={`${row.id}-time`}
                            label="Time"
                            value={row.time}
                            onChange={(time) => updateRecallRow(row.id, { time })}
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor={`${row.id}-what`} className={LABEL_CLASS}>What was eaten</label>
                          <input
                            id={`${row.id}-what`}
                            value={row.whatEaten}
                            onChange={(e) => updateRecallRow(row.id, { whatEaten: e.target.value })}
                            placeholder="What was eaten"
                            className={FIELD_CLASS}
                          />
                        </div>
                        <div className="space-y-1">
                          <span className={LABEL_CLASS}>How much</span>
                          <QuantityInput
                            label="How much"
                            quantity={row.quantity}
                            unit={row.unit ?? 'g'}
                            onChange={({ quantity, unit }) => updateRecallRow(row.id, { quantity, unit })}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRecallRow(row.id)}
                        aria-label="Remove recall row"
                        className={ICON_BUTTON_CLASS}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="checkup-skipped-meals" className={LABEL_CLASS}>Skipped meals</label>
                <input
                  id="checkup-skipped-meals"
                  value={checkup.diet.skippedMeals}
                  onChange={(e) =>
                    saveNutritionCheckupDraft(checkup.id, {
                      diet: { ...checkup.diet, skippedMeals: e.target.value },
                    })
                  }
                  placeholder="e.g., Skips pre-evening snack on Tue/Thu"
                  className={FIELD_CLASS}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="checkup-fluids" className={LABEL_CLASS}>Fluids</label>
                <input
                  id="checkup-fluids"
                  value={checkup.diet.fluids}
                  onChange={(e) =>
                    saveNutritionCheckupDraft(checkup.id, {
                      diet: { ...checkup.diet, fluids: e.target.value },
                    })
                  }
                  placeholder="e.g., Plain water 2 bottles/day"
                  className={FIELD_CLASS}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="checkup-day-types" className={LABEL_CLASS}>Training day types</label>
                  <input
                    id="checkup-day-types"
                    value={checkup.trainingRecovery.dayTypes}
                    onChange={(e) =>
                      saveNutritionCheckupDraft(checkup.id, {
                        trainingRecovery: {
                          ...checkup.trainingRecovery,
                          dayTypes: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g., Hard double days Mon/Wed/Fri; Rest Sunday"
                    className={FIELD_CLASS}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="checkup-heat" className={LABEL_CLASS}>Heat exposure</label>
                  <input
                    id="checkup-heat"
                    value={checkup.trainingRecovery.heatExposure}
                    onChange={(e) =>
                      saveNutritionCheckupDraft(checkup.id, {
                        trainingRecovery: {
                          ...checkup.trainingRecovery,
                          heatExposure: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g., Outdoor midday sun or warm hall"
                    className={FIELD_CLASS}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="checkup-fuelling" className={LABEL_CLASS}>Fuelling around training</label>
                  <textarea
                    id="checkup-fuelling"
                    rows={2}
                    value={checkup.trainingRecovery.fuellingAroundTraining}
                    onChange={(e) =>
                      saveNutritionCheckupDraft(checkup.id, {
                        trainingRecovery: {
                          ...checkup.trainingRecovery,
                          fuellingAroundTraining: e.target.value,
                        },
                      })
                    }
                    placeholder="What athlete takes before, during, and after training"
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 p-3 space-y-2 dark:border-slate-800">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                  <Calendar className="h-4 w-4 text-slate-500" aria-hidden />
                  <span>Upcoming public sessions (read-only)</span>
                </div>
                {upcomingPublicSessions.length === 0 ? (
                  <div className={MUTED_CLASS}>No upcoming public sessions scheduled.</div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {upcomingPublicSessions.map((s) => (
                      <li key={s.id} className="py-1.5 flex flex-wrap items-center justify-between gap-x-2">
                        <span className="font-medium">{s.title}</span>
                        <span className={`font-mono text-xs tabular-nums ${MUTED_CLASS}`}>
                          {s.date} · {s.startTime}–{s.endTime}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              {(
                [
                  { key: 'foodAccess', label: 'Food access' },
                  { key: 'whoCooks', label: 'Who cooks' },
                  { key: 'homeOrHostelFood', label: 'Home or hostel food' },
                  { key: 'cost', label: 'Cost' },
                  { key: 'travel', label: 'Travel' },
                ] as const
              ).map((field) => (
                <div key={field.key} className="space-y-1">
                  <label htmlFor={`checkup-env-${field.key}`} className={LABEL_CLASS}>
                    {field.label}
                  </label>
                  <input
                    id={`checkup-env-${field.key}`}
                    value={checkup.environment[field.key]}
                    onChange={(e) =>
                      saveNutritionCheckupDraft(checkup.id, {
                        environment: { ...checkup.environment, [field.key]: e.target.value },
                      })
                    }
                    className={FIELD_CLASS}
                  />
                </div>
              ))}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="checkup-readiness" className={LABEL_CLASS}>Readiness to change</label>
                <select
                  id="checkup-readiness"
                  value={checkup.behaviour.readinessToChange}
                  onChange={(e) =>
                    saveNutritionCheckupDraft(checkup.id, {
                      behaviour: {
                        ...checkup.behaviour,
                        readinessToChange: e.target.value as NutritionReadinessStage | '',
                      },
                    })
                  }
                  className={FIELD_CLASS}
                >
                  <option value="">Select readiness stage</option>
                  {NUTRITION_READINESS_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="checkup-concerns" className={LABEL_CLASS}>Athlete concerns</label>
                <textarea
                  id="checkup-concerns"
                  rows={3}
                  value={checkup.behaviour.concerns}
                  onChange={(e) =>
                    saveNutritionCheckupDraft(checkup.id, {
                      behaviour: { ...checkup.behaviour, concerns: e.target.value },
                    })
                  }
                  placeholder="Any practical barriers or concerns raised by the athlete..."
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <CollapsibleSection
                title="Sections A to F"
                summary="Check earlier sections and edit any of them"
              >
                <dl className="divide-y divide-slate-100 px-4 pb-2 dark:divide-slate-800">
                  {earlierSections.map((s) => (
                    <div key={s.step} className="flex items-start justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <dt className="font-semibold text-slate-900 dark:text-slate-100">
                          {CHECKUP_STEPS[s.step - 1].name}
                        </dt>
                        <dd className={`break-words ${MUTED_CLASS}`}>{s.value}</dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => goStep(s.step)}
                        aria-label={`Edit ${CHECKUP_STEPS[s.step - 1].name}`}
                        className="min-h-[48px] md:min-h-[44px] shrink-0 rounded px-2 text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </dl>
              </CollapsibleSection>

              <div className="space-y-1">
                <label htmlFor="checkup-findings" className={LABEL_CLASS}>Findings</label>
                <textarea
                  id="checkup-findings"
                  rows={2}
                  value={checkup.output.findings}
                  onChange={(e) =>
                    saveNutritionCheckupDraft(checkup.id, {
                      output: { ...checkup.output, findings: e.target.value },
                    })
                  }
                  placeholder="Summary of check-up findings..."
                  className={TEXTAREA_CLASS}
                />
              </div>

              <fieldset className="rounded-lg border border-slate-200 p-3 space-y-3 dark:border-slate-800">
                <legend className="px-1 font-semibold text-slate-900 dark:text-slate-100">
                  Nutrition problem statement (all 3 parts required)
                </legend>
                <p className={`text-sm ${MUTED_CLASS}`}>Required fields are marked *</p>
                <div className="space-y-1">
                  <label htmlFor="checkup-what" className={LABEL_CLASS}>
                    What *
                  </label>
                  <input
                    id="checkup-what"
                    {...errorProps('checkup-what')}
                    value={checkup.output.problemStatement.what}
                    onChange={(e) =>
                      saveNutritionCheckupDraft(checkup.id, {
                        output: {
                          ...checkup.output,
                          problemStatement: {
                            ...checkup.output.problemStatement,
                            what: e.target.value,
                          },
                        },
                      })
                    }
                    className={FIELD_CLASS}
                  />
                  {inlineError('checkup-what')}
                </div>
                <div className="space-y-1">
                  <label htmlFor="checkup-because" className={LABEL_CLASS}>
                    Because of *
                  </label>
                  <input
                    id="checkup-because"
                    {...errorProps('checkup-because')}
                    value={checkup.output.problemStatement.becauseOf}
                    onChange={(e) =>
                      saveNutritionCheckupDraft(checkup.id, {
                        output: {
                          ...checkup.output,
                          problemStatement: {
                            ...checkup.output.problemStatement,
                            becauseOf: e.target.value,
                          },
                        },
                      })
                    }
                    className={FIELD_CLASS}
                  />
                  {inlineError('checkup-because')}
                </div>
                <div className="space-y-1">
                  <label htmlFor="checkup-shownby" className={LABEL_CLASS}>
                    Shown by *
                  </label>
                  <input
                    id="checkup-shownby"
                    {...errorProps('checkup-shownby')}
                    value={checkup.output.problemStatement.shownBy}
                    onChange={(e) =>
                      saveNutritionCheckupDraft(checkup.id, {
                        output: {
                          ...checkup.output,
                          problemStatement: {
                            ...checkup.output.problemStatement,
                            shownBy: e.target.value,
                          },
                        },
                      })
                    }
                    className={FIELD_CLASS}
                  />
                  {inlineError('checkup-shownby')}
                </div>
              </fieldset>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">Goals</div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className={SM_BUTTON_CLASS}
                    onClick={addGoal}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add goal</span>
                  </Button>
                </div>
                {checkup.output.goals.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="space-y-1">
                        <label htmlFor={`${g.id}-desc`} className={LABEL_CLASS}>Goal</label>
                        <input
                          id={`${g.id}-desc`}
                          value={g.description}
                          onChange={(e) => updateGoal(g.id, { description: e.target.value })}
                          placeholder="Goal description"
                          className={FIELD_CLASS}
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor={`${g.id}-measure`} className={LABEL_CLASS}>Measure</label>
                        <input
                          id={`${g.id}-measure`}
                          value={g.measure}
                          onChange={(e) => updateGoal(g.id, { measure: e.target.value })}
                          placeholder="Measure (how checked)"
                          className={FIELD_CLASS}
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor={`${g.id}-target`} className={LABEL_CLASS}>Target date</label>
                        <input
                          id={`${g.id}-target`}
                          type="date"
                          value={g.targetDate}
                          onChange={(e) => updateGoal(g.id, { targetDate: e.target.value })}
                          className={`${FIELD_CLASS} font-mono`}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeGoal(g.id)}
                      aria-label="Remove goal"
                      className={ICON_BUTTON_CLASS}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <label htmlFor="checkup-review-date" className={LABEL_CLASS}>Review date</label>
                <input
                  id="checkup-review-date"
                  type="date"
                  value={checkup.output.reviewDate}
                  onChange={(e) =>
                    saveNutritionCheckupDraft(checkup.id, {
                      output: { ...checkup.output, reviewDate: e.target.value },
                    })
                  }
                  className={`${FIELD_CLASS} font-mono`}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <NavSafeStickyBar>
        <StickyActionBar
          saveStatus={saveStatus}
          leftActions={
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={SM_BUTTON_CLASS}
              disabled={step <= 1}
              onClick={() => goStep(step - 1)}
            >
              Previous
            </Button>
          }
          rightActions={
            <>
              {step < 7 ? (
                <Button
                  type="button"
                  size="sm"
                  className={SM_BUTTON_CLASS}
                  onClick={() => goStep(step + 1)}
                >
                  Next
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  className={SM_BUTTON_CLASS}
                  onClick={handleSubmit}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Submit check-up</span>
                </Button>
              )}
            </>
          }
        />
      </NavSafeStickyBar>
    </div>
  );
}
