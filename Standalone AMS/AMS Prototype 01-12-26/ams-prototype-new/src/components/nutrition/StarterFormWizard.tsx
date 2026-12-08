import { AlertCircle, CheckCircle2, Circle, Lock, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { validateStarterFormForSubmit } from '../../lib/nutritionRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { cn } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import {
  ALLERGEN_OPTIONS,
  FOOD_PREFERENCE_OPTIONS,
  type AllergenOption,
  type AllergySeverity,
  type FoodPreferenceOption,
  type NutritionAllergyRow,
  type NutritionStarterForm,
  type NutritionSupplementRow,
} from '../../types/ams';
import {
  ErrorSummary,
  Stepper,
  StickyActionBar,
} from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { NavSafeStickyBar } from './NutritionPrimitives';

const STARTER_STEPS = [
  '1. Food preference',
  '2. Allergies and intolerances',
  '3. Foods to avoid',
  '4. Daily routine and meal times',
  '5. Supplements already taken',
  '6. Review',
];

const SEVERITIES: AllergySeverity[] = ['Mild', 'Moderate', 'Severe'];

const FIELD_CLASS =
  'min-h-[48px] md:min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900';
const TEXTAREA_CLASS =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800';
const LABEL_CLASS = 'block text-sm font-medium text-slate-800 dark:text-slate-200';
const HELP_CLASS = 'mt-0.5 text-sm text-slate-600 dark:text-slate-300';
const EDIT_LINK_CLASS =
  'min-h-[48px] md:min-h-[44px] px-2 text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 rounded';

function makeEmptyStarterForm(athleteId: string): NutritionStarterForm {
  return {
    athleteId,
    status: 'Not started',
    currentStep: 1,
    checkupOpened: false,
    noKnownAllergies: false,
    allergies: [],
    foodsToAvoid: '',
    dailyRoutine: '',
    mealTimes: '',
    noSupplementsTaken: false,
    supplements: [],
  };
}

function formatSavedTimeLabel(lastSavedAt?: string): string | undefined {
  if (!lastSavedAt) return undefined;
  const hhmm = lastSavedAt.split('T')[1]?.slice(0, 5);
  return hhmm || undefined;
}

/** Inline copy of the ErrorSummary messages for one step (identical text). */
function StepInlineErrors({
  id,
  messages,
}: {
  id: string;
  messages: string[];
}) {
  if (messages.length === 0) return null;
  return (
    <ul id={id} className="space-y-1">
      {messages.map((msg, i) => (
        <li
          key={`${id}-${i}`}
          className="flex items-start gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-slate-700 dark:text-slate-200" aria-hidden />
          <span>{msg}</span>
        </li>
      ))}
    </ul>
  );
}

/** Explicit "none" option card (toggle) used for None known / None taken. */
function NoneOptionCard({
  label,
  pressed,
  disabled,
  onToggle,
}: {
  label: string;
  pressed: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        'flex w-full min-h-[48px] md:min-h-[44px] items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left text-sm font-medium cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
        pressed
          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
      )}
    >
      {pressed ? (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-indigo-700 dark:text-indigo-300" aria-hidden />
      ) : (
        <Circle className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
      )}
      <span>{label}</span>
    </button>
  );
}

export function StarterFormWizard({
  athleteId,
  onSubmitted,
  onDoneEditing,
  embedded = false,
}: {
  athleteId: string;
  onSubmitted?: () => void;
  onDoneEditing?: () => void;
  embedded?: boolean;
}) {
  const {
    activeRole,
    nutritionStarterForms,
    saveNutritionStarterDraft,
    submitNutritionStarterForm,
  } = useAmsStore();

  const storedForm =
    nutritionStarterForms[athleteId] ?? makeEmptyStarterForm(athleteId);

  const [step, setStep] = useState<number>(storedForm.currentStep || 1);
  const [errors, setErrors] = useState<
    Array<{ field: string; label: string; message: string }>
  >([]);

  useEffect(() => {
    setStep(storedForm.currentStep || 1);
    setErrors([]);
  }, [athleteId]);

  const isLockedForAthlete = storedForm.checkupOpened && activeRole === 'Athlete';
  const savedTimeLabel = formatSavedTimeLabel(storedForm.lastSavedAt);

  const goStep = (nextStep: number) => {
    const clamped = Math.max(1, Math.min(6, nextStep));
    setStep(clamped);
    if (!isLockedForAthlete) {
      saveNutritionStarterDraft(athleteId, { currentStep: clamped });
    }
  };

  const addAllergyRow = () => {
    const newRow: NutritionAllergyRow = {
      id: `alg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      allergen: 'Peanut',
      severity: 'Mild',
      note: '',
    };
    saveNutritionStarterDraft(
      athleteId,
      {
        noKnownAllergies: false,
        allergies: [...storedForm.allergies, newRow],
      },
      'allergies'
    );
  };

  const updateAllergyRow = (rowId: string, patch: Partial<NutritionAllergyRow>) => {
    saveNutritionStarterDraft(
      athleteId,
      {
        noKnownAllergies: false,
        allergies: storedForm.allergies.map((r) =>
          r.id === rowId ? { ...r, ...patch } : r
        ),
      },
      'allergies'
    );
  };

  const removeAllergyRow = (rowId: string) => {
    saveNutritionStarterDraft(
      athleteId,
      {
        allergies: storedForm.allergies.filter((r) => r.id !== rowId),
      },
      'allergies'
    );
  };

  const addSupplementRow = () => {
    const newRow: NutritionSupplementRow = {
      id: `sup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      what: '',
      whoAdvised: '',
      note: '',
    };
    saveNutritionStarterDraft(
      athleteId,
      {
        noSupplementsTaken: false,
        supplements: [...storedForm.supplements, newRow],
      },
      'supplements'
    );
  };

  const updateSupplementRow = (
    rowId: string,
    patch: Partial<NutritionSupplementRow>
  ) => {
    saveNutritionStarterDraft(
      athleteId,
      {
        noSupplementsTaken: false,
        supplements: storedForm.supplements.map((r) =>
          r.id === rowId ? { ...r, ...patch } : r
        ),
      },
      'supplements'
    );
  };

  const removeSupplementRow = (rowId: string) => {
    saveNutritionStarterDraft(
      athleteId,
      {
        supplements: storedForm.supplements.filter((r) => r.id !== rowId),
      },
      'supplements'
    );
  };

  const handleSubmit = () => {
    if (isLockedForAthlete) {
      showErrorToast('Changes go through your nutritionist.');
      return;
    }
    const validation = validateStarterFormForSubmit(storedForm);
    setErrors(validation);
    if (validation.length > 0) {
      showErrorToast(validation[0].message);
      return;
    }
    const res = submitNutritionStarterForm(athleteId);
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not submit starter form.');
      return;
    }
    showActionToast(
      activeRole === 'Nutritionist'
        ? 'Starter form saved and submitted.'
        : 'Starter form submitted.', false
    );
    onSubmitted?.();
    onDoneEditing?.();
  };

  // Presentation helpers: errors grouped by the step anchor ids the validator uses.
  const stepErrorMessages = (n: number) =>
    errors.filter((e) => e.field === `starter-step-${n}`).map((e) => e.message);
  const stepErrorId = (n: number) => `starter-step-${n}-error`;
  const describedBy = (n: number) =>
    stepErrorMessages(n).length > 0 ? stepErrorId(n) : undefined;
  const stepName = (STARTER_STEPS[step - 1] ?? '').replace(/^\d+\.\s*/, '');
  const allergenName = (row: NutritionAllergyRow) =>
    row.allergen === 'Other' ? row.otherAllergen || 'Other' : row.allergen;

  const reviewRow = (n: number, title: string, body: ReactNode) => (
    <div
      id={`starter-step-${n}`}
      tabIndex={-1}
      aria-describedby={describedBy(n)}
      className="p-3 space-y-1 focus:outline-2 focus:outline-indigo-600"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</span>
        <button type="button" onClick={() => goStep(n)} className={EDIT_LINK_CLASS}>
          Edit
        </button>
      </div>
      {body}
      <StepInlineErrors id={stepErrorId(n)} messages={stepErrorMessages(n)} />
    </div>
  );

  return (
    <Card className={cn(embedded ? 'border-indigo-200 dark:border-indigo-900/70' : '')}>
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 space-y-3">
        <div>
          <CardTitle className="text-base">
            {activeRole === 'Nutritionist'
              ? 'Starter form (assisted entry)'
              : 'Starter form'}
          </CardTitle>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            {storedForm.status === 'Submitted'
              ? 'Submitted · You can update answers while preparing for your Nutrition check-up.'
              : 'Drafts save automatically as you go.'}
          </p>
        </div>

        <Stepper
          steps={STARTER_STEPS.map((name, idx) => ({
            number: idx + 1,
            name: name.replace(/^\d+\.\s*/, ''),
          }))}
          currentStep={step}
          onSelectStep={goStep}
        />
      </CardHeader>

      <CardContent className="pt-4 space-y-5 text-sm [&_input]:scroll-mb-32 [&_textarea]:scroll-mb-32 [&_select]:scroll-mb-32 [&_button]:scroll-mb-32">
        {isLockedForAthlete && (
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            <Lock className="h-4 w-4 shrink-0 mt-0.5 text-slate-600 dark:text-slate-300" />
            <div>
              <div className="font-semibold">Changes go through your nutritionist.</div>
              <div className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                Your Nutrition check-up has started, so edits to this starter form are managed with your nutritionist.
              </div>
            </div>
          </div>
        )}

        <ErrorSummary errors={errors} />

        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Step {step} of {STARTER_STEPS.length}: {stepName}
        </p>

        {/* STEP 1: FOOD PREFERENCE */}
        {step === 1 && (
          <div
            id="starter-step-1"
            tabIndex={-1}
            role="group"
            aria-labelledby="starter-step-1-title"
            aria-describedby={describedBy(1)}
            className="space-y-4 focus:outline-none"
          >
            <div>
              <h3 id="starter-step-1-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                1. Food preference
              </h3>
              <p className={HELP_CLASS}>
                Select the option that best describes what you eat.
              </p>
            </div>
            <StepInlineErrors id={stepErrorId(1)} messages={stepErrorMessages(1)} />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FOOD_PREFERENCE_OPTIONS.map((opt) => {
                const selected = storedForm.foodPreference === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={selected}
                    disabled={isLockedForAthlete}
                    onClick={() =>
                      saveNutritionStarterDraft(
                        athleteId,
                        {
                          foodPreference: opt as FoodPreferenceOption,
                          foodPreferenceOther:
                            opt === 'Other' ? storedForm.foodPreferenceOther ?? '' : undefined,
                        },
                        'foodPreference'
                      )
                    }
                    className={cn(
                      'min-h-[48px] md:min-h-[44px] rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                      selected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {storedForm.foodPreference === 'Other' && (
              <div className="space-y-1">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Required fields are marked *
                </p>
                <label htmlFor="starter-food-other" className={LABEL_CLASS}>
                  Please describe *
                </label>
                <input
                  id="starter-food-other"
                  disabled={isLockedForAthlete}
                  aria-describedby={describedBy(1)}
                  value={storedForm.foodPreferenceOther ?? ''}
                  onChange={(e) =>
                    saveNutritionStarterDraft(
                      athleteId,
                      { foodPreferenceOther: e.target.value },
                      'foodPreference'
                    )
                  }
                  placeholder="Describe your food preference..."
                  className={FIELD_CLASS}
                />
              </div>
            )}
          </div>
        )}

        {/* STEP 2: ALLERGIES AND INTOLERANCES */}
        {step === 2 && (
          <div
            id="starter-step-2"
            tabIndex={-1}
            role="group"
            aria-labelledby="starter-step-2-title"
            aria-describedby={describedBy(2)}
            className="space-y-4 focus:outline-none"
          >
            <div>
              <h3 id="starter-step-2-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                2. Allergies and intolerances
              </h3>
              <p className={HELP_CLASS}>
                Select &ldquo;None known&rdquo; or list each food allergy or intolerance.
              </p>
            </div>
            <StepInlineErrors id={stepErrorId(2)} messages={stepErrorMessages(2)} />

            <NoneOptionCard
              label="None known"
              pressed={storedForm.noKnownAllergies}
              disabled={isLockedForAthlete}
              onToggle={() =>
                saveNutritionStarterDraft(
                  athleteId,
                  {
                    noKnownAllergies: !storedForm.noKnownAllergies,
                    allergies: !storedForm.noKnownAllergies ? [] : storedForm.allergies,
                  },
                  'allergies'
                )
              }
            />

            {!storedForm.noKnownAllergies && (
              <div className="space-y-3">
                {storedForm.allergies.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="Selected allergies and intolerances">
                    {storedForm.allergies.map((row) => (
                      <li
                        key={`chip-${row.id}`}
                        className={cn(
                          'inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-indigo-200 bg-indigo-50 text-sm font-medium text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-100',
                          isLockedForAthlete ? 'px-3 py-1.5' : 'pl-3'
                        )}
                      >
                        <span>
                          {allergenName(row)} · {row.severity}
                        </span>
                        {!isLockedForAthlete && (
                          <button
                            type="button"
                            onClick={() => removeAllergyRow(row.id)}
                            aria-label={`Remove ${allergenName(row)}`}
                            className="inline-flex min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] items-center justify-center rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                          >
                            <X className="h-4 w-4" aria-hidden />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {storedForm.allergies.map((row, idx) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-3 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Item {idx + 1}
                      </span>
                      {!isLockedForAthlete && (
                        <button
                          type="button"
                          onClick={() => removeAllergyRow(row.id)}
                          aria-label={`Remove allergy ${idx + 1}`}
                          className="min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`${row.id}-allergen`} className={LABEL_CLASS}>
                        Allergen
                      </label>
                      <select
                        id={`${row.id}-allergen`}
                        disabled={isLockedForAthlete}
                        aria-describedby={describedBy(2)}
                        value={row.allergen}
                        onChange={(e) =>
                          updateAllergyRow(row.id, {
                            allergen: e.target.value as AllergenOption,
                            otherAllergen:
                              e.target.value === 'Other' ? row.otherAllergen ?? '' : undefined,
                          })
                        }
                        className={FIELD_CLASS}
                      >
                        {ALLERGEN_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`${row.id}-severity`} className={LABEL_CLASS}>
                        Severity
                      </label>
                      <select
                        id={`${row.id}-severity`}
                        disabled={isLockedForAthlete}
                        value={row.severity}
                        onChange={(e) =>
                          updateAllergyRow(row.id, {
                            severity: e.target.value as AllergySeverity,
                          })
                        }
                        className={FIELD_CLASS}
                      >
                        {SEVERITIES.map((sev) => (
                          <option key={sev} value={sev}>
                            {sev}
                          </option>
                        ))}
                      </select>
                    </div>
                    {row.allergen === 'Other' && (
                      <input
                        disabled={isLockedForAthlete}
                        aria-label={`Allergen name, item ${idx + 1}`}
                        aria-describedby={describedBy(2)}
                        value={row.otherAllergen ?? ''}
                        onChange={(e) =>
                          updateAllergyRow(row.id, { otherAllergen: e.target.value })
                        }
                        placeholder="Specify allergen..."
                        className={FIELD_CLASS}
                      />
                    )}
                    <input
                      disabled={isLockedForAthlete}
                      aria-label={`Note, item ${idx + 1}`}
                      value={row.note ?? ''}
                      onChange={(e) => updateAllergyRow(row.id, { note: e.target.value })}
                      placeholder="Optional note (e.g., reaction or trigger context)"
                      className={FIELD_CLASS}
                    />
                  </div>
                ))}

                {!isLockedForAthlete && (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-[48px] md:min-h-[44px]"
                    onClick={addAllergyRow}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add allergy or intolerance</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: FOODS TO AVOID */}
        {step === 3 && (
          <div className="space-y-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                <label htmlFor="starter-foods-avoid">3. Foods to avoid</label>
              </h3>
              <p className={HELP_CLASS}>
                List any foods you prefer not to eat or avoid for cultural, religious, or personal reasons.
              </p>
            </div>
            <textarea
              id="starter-foods-avoid"
              disabled={isLockedForAthlete}
              rows={4}
              value={storedForm.foodsToAvoid}
              onChange={(e) =>
                saveNutritionStarterDraft(
                  athleteId,
                  { foodsToAvoid: e.target.value },
                  'foodsToAvoid'
                )
              }
              placeholder="Optional — e.g., mushrooms, very spicy food before morning training..."
              className={TEXTAREA_CLASS}
            />
          </div>
        )}

        {/* STEP 4: DAILY ROUTINE AND MEAL TIMES */}
        {step === 4 && (
          <div
            id="starter-step-4"
            tabIndex={-1}
            role="group"
            aria-labelledby="starter-step-4-title"
            aria-describedby={describedBy(4)}
            className="space-y-4 focus:outline-none"
          >
            <div>
              <h3 id="starter-step-4-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                4. Daily routine and meal times
              </h3>
              <p className={HELP_CLASS}>
                Share your usual training, study/work schedule, and normal meal times.
              </p>
            </div>
            <StepInlineErrors id={stepErrorId(4)} messages={stepErrorMessages(4)} />
            <div className="space-y-1">
              <label htmlFor="starter-daily-routine" className={LABEL_CLASS}>Daily routine</label>
              <textarea
                id="starter-daily-routine"
                disabled={isLockedForAthlete}
                aria-describedby={describedBy(4)}
                rows={3}
                value={storedForm.dailyRoutine}
                onChange={(e) =>
                  saveNutritionStarterDraft(
                    athleteId,
                    { dailyRoutine: e.target.value },
                    'routine'
                  )
                }
                placeholder="e.g., Morning session 06:30, classes 10:00–13:00, evening gym 16:30"
                className={TEXTAREA_CLASS}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="starter-meal-times" className={LABEL_CLASS}>Usual meal times</label>
              <textarea
                id="starter-meal-times"
                disabled={isLockedForAthlete}
                aria-describedby={describedBy(4)}
                rows={3}
                value={storedForm.mealTimes}
                onChange={(e) =>
                  saveNutritionStarterDraft(
                    athleteId,
                    { mealTimes: e.target.value },
                    'routine'
                  )
                }
                placeholder="e.g., Pre-session snack 06:00, breakfast 09:00, lunch 13:30, dinner 20:30"
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>
        )}

        {/* STEP 5: SUPPLEMENTS ALREADY TAKEN */}
        {step === 5 && (
          <div
            id="starter-step-5"
            tabIndex={-1}
            role="group"
            aria-labelledby="starter-step-5-title"
            aria-describedby={describedBy(5)}
            className="space-y-4 focus:outline-none"
          >
            <div>
              <h3 id="starter-step-5-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                5. Supplements already taken
              </h3>
              <p className={HELP_CLASS}>
                Telling us is fine. No one is blamed.
              </p>
            </div>
            <StepInlineErrors id={stepErrorId(5)} messages={stepErrorMessages(5)} />

            <NoneOptionCard
              label="None taken"
              pressed={storedForm.noSupplementsTaken}
              disabled={isLockedForAthlete}
              onToggle={() =>
                saveNutritionStarterDraft(
                  athleteId,
                  {
                    noSupplementsTaken: !storedForm.noSupplementsTaken,
                    supplements: !storedForm.noSupplementsTaken
                      ? []
                      : storedForm.supplements,
                  },
                  'supplements'
                )
              }
            />

            {!storedForm.noSupplementsTaken && (
              <div className="space-y-3">
                {storedForm.supplements.map((sup, idx) => (
                  <div
                    key={sup.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-3 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Supplement {idx + 1}
                      </span>
                      {!isLockedForAthlete && (
                        <button
                          type="button"
                          onClick={() => removeSupplementRow(sup.id)}
                          aria-label={`Remove supplement ${idx + 1}`}
                          className="min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`${sup.id}-what`} className={LABEL_CLASS}>
                        What
                      </label>
                      <input
                        id={`${sup.id}-what`}
                        disabled={isLockedForAthlete}
                        aria-describedby={describedBy(5)}
                        value={sup.what}
                        onChange={(e) =>
                          updateSupplementRow(sup.id, { what: e.target.value })
                        }
                        placeholder="Product or item name"
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`${sup.id}-who`} className={LABEL_CLASS}>
                        Who advised
                      </label>
                      <input
                        id={`${sup.id}-who`}
                        disabled={isLockedForAthlete}
                        aria-describedby={describedBy(5)}
                        value={sup.whoAdvised}
                        onChange={(e) =>
                          updateSupplementRow(sup.id, { whoAdvised: e.target.value })
                        }
                        placeholder="e.g., S&C Coach, Family, Self"
                        className={FIELD_CLASS}
                      />
                    </div>
                    <input
                      disabled={isLockedForAthlete}
                      aria-label={`Note, supplement ${idx + 1}`}
                      value={sup.note ?? ''}
                      onChange={(e) =>
                        updateSupplementRow(sup.id, { note: e.target.value })
                      }
                      placeholder="Optional note (when or why you take it)"
                      className={FIELD_CLASS}
                    />
                  </div>
                ))}

                {!isLockedForAthlete && (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-[48px] md:min-h-[44px]"
                    onClick={addSupplementRow}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add supplement</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 6: REVIEW */}
        {step === 6 && (
          <div className="space-y-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                6. Review
              </h3>
              <p className={HELP_CLASS}>
                Check your answers below before submitting.
              </p>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {reviewRow(
                1,
                'Food preference',
                <div className="text-slate-800 dark:text-slate-200">
                  {storedForm.foodPreference
                    ? storedForm.foodPreference === 'Other'
                      ? `Other: ${storedForm.foodPreferenceOther || '—'}`
                      : storedForm.foodPreference
                    : 'Not selected'}
                </div>
              )}

              {reviewRow(
                2,
                'Allergies and intolerances',
                <div className="text-slate-800 dark:text-slate-200">
                  {storedForm.noKnownAllergies
                    ? 'None known'
                    : storedForm.allergies.length === 0
                    ? 'Not answered'
                    : storedForm.allergies
                        .map(
                          (a) =>
                            `${a.allergen === 'Other' ? a.otherAllergen || 'Other' : a.allergen} (${a.severity})${a.note ? ` — ${a.note}` : ''}`
                        )
                        .join('; ')}
                </div>
              )}

              {reviewRow(
                3,
                'Foods to avoid',
                <div className="text-slate-800 dark:text-slate-200">
                  {storedForm.foodsToAvoid.trim() || 'None listed'}
                </div>
              )}

              {reviewRow(
                4,
                'Daily routine and meal times',
                <div className="text-slate-800 dark:text-slate-200 space-y-1">
                  <div>
                    <span className="text-slate-600 dark:text-slate-300">Routine:</span>{' '}
                    {storedForm.dailyRoutine.trim() || 'Not entered'}
                  </div>
                  <div>
                    <span className="text-slate-600 dark:text-slate-300">Meal times:</span>{' '}
                    {storedForm.mealTimes.trim() || 'Not entered'}
                  </div>
                </div>
              )}

              {reviewRow(
                5,
                'Supplements already taken',
                <div className="text-slate-800 dark:text-slate-200">
                  {storedForm.noSupplementsTaken
                    ? 'None taken'
                    : storedForm.supplements.length === 0
                    ? 'None listed'
                    : storedForm.supplements
                        .map(
                          (s) =>
                            `${s.what || 'Item'} (advised by ${s.whoAdvised || '—'})${s.note ? ` — ${s.note}` : ''}`
                        )
                        .join('; ')}
                </div>
              )}
            </div>

            {storedForm.status === 'Submitted' && (
              <div className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 p-2.5 text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Starter form submitted</span>
              </div>
            )}
          </div>
        )}

        <NavSafeStickyBar>
          <StickyActionBar
            saveStatus={{
              state: storedForm.lastSavedAt ? 'saved' : 'idle',
              timeLabel: savedTimeLabel,
            }}
            leftActions={
              <div className="flex items-center gap-2">
                {onDoneEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-[48px] md:min-h-[44px]"
                    onClick={onDoneEditing}
                  >
                    Close
                  </Button>
                )}
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-[48px] md:min-h-[44px]"
                    onClick={() => goStep(step - 1)}
                  >
                    Back
                  </Button>
                )}
              </div>
            }
            rightActions={
              <div className="flex items-center gap-2">
                {step < 6 ? (
                  <Button
                    type="button"
                    className="min-h-[48px] md:min-h-[44px]"
                    onClick={() => goStep(step + 1)}
                  >
                    Next
                  </Button>
                ) : (
                  !isLockedForAthlete && (
                    <Button
                      type="button"
                      className="min-h-[48px] md:min-h-[44px]"
                      onClick={handleSubmit}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {storedForm.status === 'Submitted'
                          ? 'Save updates'
                          : 'Submit starter form'}
                      </span>
                    </Button>
                  )
                )}
              </div>
            }
          />
        </NavSafeStickyBar>
      </CardContent>
    </Card>
  );
}
