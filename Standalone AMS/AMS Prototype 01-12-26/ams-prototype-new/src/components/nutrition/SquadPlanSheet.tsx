// 08f Part F: "Apply squad plan" — apply templates to many athletes at once. One plan per athlete.
// Steps: 1 Athletes · 2 Templates by day type · 3 Preview (Ready / Needs fix / Skipped / Excluded) · 4 Confirm.
import { useEffect, useMemo, useState } from 'react';
import { getActiveAssignmentsForAthlete, isAthleteInRoster, previewSquadPlan } from '../../lib/nutritionRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { addDays, cn, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import { NUTRITION_DAY_TYPES, type NutritionDayType, type NutritionSquadBatch } from '../../types/ams';
import { DetailSheet } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { NutritionStatusChip, openAthleteInNutritionWorkspace } from './NutritionPrimitives';

export interface SquadPlanPreset {
  rosterIds?: string[];
  athleteIds?: string[]; // limit to these athletes (later joiner, C11)
  templateId?: string; // from a template row ("Apply to athletes")
  fromBatchId?: string; // pre-fill from an earlier squad plan
}

const STEPS = ['Athletes', 'Templates', 'Preview', 'Confirm'] as const;
const field =
  'min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

export function SquadPlanSheet({ preset, onClose }: { preset: SquadPlanPreset | null; onClose: () => void }) {
  const {
    activeUserId,
    demoClock,
    users,
    athletes,
    rosters,
    nutritionAssignments,
    nutritionTemplates,
    nutritionPlans,
    nutritionStarterForms,
    nutritionTargets,
    nutritionSquadBatches,
    applySquadPlan,
    setNav,
  } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const open = Boolean(preset);

  const [step, setStep] = useState(0);
  const [rosterIds, setRosterIds] = useState<string[]>([]);
  const [athleteIds, setAthleteIds] = useState<string[]>([]);
  const [byDay, setByDay] = useState<Partial<Record<NutritionDayType, string>>>({});
  const [goal, setGoal] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [reviewDate, setReviewDate] = useState(addDays(today, 21));
  const [onExisting, setOnExisting] = useState<'Skip' | 'Replace'>('Skip');
  const [includeCustomised, setIncludeCustomised] = useState<string[]>([]);
  const [result, setResult] = useState<NutritionSquadBatch | null>(null);
  const [showNames, setShowNames] = useState(false);

  // Rosters I cover (any active roster assignment of mine).
  const myRosterIds = useMemo(
    () =>
      Array.from(
        new Set(
          nutritionAssignments
            .filter((a) => a.nutritionistId === activeUserId && a.targetType === 'Roster' && a.rosterId && a.endDate >= today)
            .map((a) => a.rosterId as string)
        )
      ),
    [nutritionAssignments, activeUserId, today]
  );
  const activeTemplates = nutritionTemplates.filter((t) => t.status === 'Active'); // C10: retired hidden

  useEffect(() => {
    if (!preset) return;
    const batch = preset.fromBatchId ? nutritionSquadBatches.find((b) => b.id === preset.fromBatchId) : undefined;
    const rIds = preset.rosterIds ?? batch?.rosterIds ?? [];
    setRosterIds(rIds);
    setAthleteIds(
      preset.athleteIds ??
        athletes.filter((a) => a.status !== 'Deactivated' && rIds.some((rid) => isAthleteInRoster(a, rid, rosters))).map((a) => a.id)
    );
    const tpl = preset.templateId ? nutritionTemplates.find((t) => t.id === preset.templateId) : undefined;
    setByDay(batch ? { ...batch.templateByDayType } : tpl ? { [tpl.dayType]: tpl.id } : {});
    setGoal(batch?.goal ?? '');
    setStartDate(today);
    setReviewDate(addDays(today, 21));
    setOnExisting('Skip');
    setIncludeCustomised([]);
    setResult(null);
    setShowNames(false);
    setStep(preset.athleteIds || batch ? 1 : 0);
  }, [preset]); // eslint-disable-line react-hooks/exhaustive-deps

  const rosterMembers = (rid: string) =>
    athletes.filter((a) => a.status !== 'Deactivated' && isAthleteInRoster(a, rid, rosters));
  const candidateAthletes = Array.from(
    new Map(
      [
        ...rosterIds.flatMap(rosterMembers),
        ...athletes.filter((a) => (preset?.athleteIds ?? []).includes(a.id)),
      ].map((a) => [a.id, a])
    ).values()
  ).sort((a, b) => a.name.localeCompare(b.name));

  const input = {
    nutritionistId: activeUserId,
    rosterIds,
    athleteIds,
    templateByDayType: byDay,
    goal,
    startDate,
    reviewDate,
    onExisting,
    includeCustomisedIds: includeCustomised,
  };
  const preview = useMemo(
    () =>
      step >= 2
        ? previewSquadPlan(input, {
            athletes,
            rosters,
            assignments: nutritionAssignments,
            templates: nutritionTemplates,
            plans: nutritionPlans,
            starterForms: nutritionStarterForms,
            targets: nutritionTargets,
            nutritionistNames: Object.fromEntries(users.map((u) => [u.id, u.name])),
            today,
          })
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step, rosterIds, athleteIds, byDay, goal, onExisting, includeCustomised, nutritionPlans, nutritionTemplates]
  );
  const counts = {
    Ready: preview.filter((r) => r.status === 'Ready').length,
    'Needs fix': preview.filter((r) => r.status === 'Needs fix').length,
    Skipped: preview.filter((r) => r.status === 'Skipped').length,
    Excluded: preview.filter((r) => r.status === 'Excluded').length,
  };

  const canNext =
    (step === 0 && athleteIds.length > 0) ||
    (step === 1 && Object.values(byDay).some(Boolean) && goal.trim().length > 0 && reviewDate > startDate) ||
    step === 2;

  const run = (publish: boolean) => {
    const res = applySquadPlan({ ...input, publish });
    if (!res.ok || !res.batchId) return showErrorToast(res.error ?? 'Could not apply the squad plan.');
    const c = res.counts!;
    showActionToast(`Published ${c.published} · Drafts to fix ${c.drafts} · Skipped ${c.skipped} · Excluded ${c.excluded}`, false);
    setResult(useAmsStore.getState().nutritionSquadBatches.find((b) => b.id === res.batchId) ?? null);
  };

  const nameOf = (id: string) => athletes.find((a) => a.id === id)?.name ?? id;
  const chipKind = (st: string) =>
    st === 'Ready' || st === 'Published' ? 'published' : st === 'Needs fix' || st === 'Draft' ? 'warning' : 'no-data';

  const footer = result ? (
    <div className="flex justify-end">
      <Button type="button" className="min-h-[44px] cursor-pointer" onClick={onClose}>
        Done
      </Button>
    </div>
  ) : (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button
        type="button"
        variant="outline"
        className="min-h-[44px] cursor-pointer"
        onClick={() => (step === 0 ? onClose() : setStep(step - 1))}
      >
        {step === 0 ? 'Cancel' : 'Back'}
      </Button>
      {step < 3 ? (
        <Button type="button" className="min-h-[44px] cursor-pointer" disabled={!canNext} onClick={() => setStep(step + 1)}>
          Next
        </Button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="min-h-[44px] cursor-pointer" onClick={() => run(false)}>
            Save all as drafts
          </Button>
          <Button type="button" className="min-h-[44px] cursor-pointer" onClick={() => run(true)}>
            Publish ready ones
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <DetailSheet open={open} onClose={onClose} title="Apply squad plan" subtitle={result ? 'Done' : `Step ${step + 1} of 4: ${STEPS[step]}`} footer={footer}>
      {result ? (
        <div className="space-y-3 text-sm">
          <div className="rounded-xl border border-slate-200 p-3 font-medium text-slate-900 dark:border-slate-800 dark:text-slate-100">
            Published {result.outcomes.filter((o) => o.outcome === 'Published').length} · Drafts to fix{' '}
            {result.outcomes.filter((o) => o.outcome === 'Draft').length} · Skipped{' '}
            {result.outcomes.filter((o) => o.outcome === 'Skipped').length} · Excluded{' '}
            {result.outcomes.filter((o) => o.outcome === 'Excluded').length}
          </div>
          <button
            type="button"
            aria-expanded={showNames}
            onClick={() => setShowNames((v) => !v)}
            className="min-h-[44px] cursor-pointer text-sm font-medium text-indigo-700 dark:text-indigo-300"
          >
            {showNames ? 'Hide names' : 'Show names'}
          </button>
          {showNames && (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.outcomes.map((o) => (
                <li key={o.athleteId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">{nameOf(o.athleteId)}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">{o.reason}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <NutritionStatusChip kind={chipKind(o.outcome)} label={o.outcome} />
                    {o.outcome === 'Draft' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="min-h-[44px] cursor-pointer"
                        onClick={() => {
                          onClose();
                          openAthleteInNutritionWorkspace(o.athleteId, '', setNav);
                        }}
                      >
                        Fix
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          {step === 0 && (
            <>
              <fieldset className="space-y-2">
                <legend className="mb-1 font-medium text-slate-900 dark:text-slate-100">Rosters</legend>
                <div className="flex flex-wrap gap-2">
                  {myRosterIds.map((rid) => {
                    const on = rosterIds.includes(rid);
                    return (
                      <button
                        key={rid}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          const members = rosterMembers(rid).map((a) => a.id);
                          setRosterIds(on ? rosterIds.filter((x) => x !== rid) : [...rosterIds, rid]);
                          setAthleteIds(on ? athleteIds.filter((x) => !members.includes(x)) : Array.from(new Set([...athleteIds, ...members])));
                        }}
                        className={cn(
                          'min-h-[44px] cursor-pointer rounded-full border px-4 font-medium',
                          on
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100'
                            : 'border-slate-300 text-slate-800 dark:border-slate-700 dark:text-slate-100'
                        )}
                      >
                        {rosters.find((r) => r.id === rid)?.name ?? rid}
                      </button>
                    );
                  })}
                  {myRosterIds.length === 0 && <p className="text-slate-600 dark:text-slate-300">No rosters are assigned to you.</p>}
                </div>
              </fieldset>
              {rosterIds.map((rid) => {
                const members = rosterMembers(rid);
                const allOn = members.every((m) => athleteIds.includes(m.id));
                return (
                  <fieldset key={rid} className="space-y-1 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <legend className="px-1 font-medium text-slate-900 dark:text-slate-100">
                      {rosters.find((r) => r.id === rid)?.name}
                    </legend>
                    <label className="flex min-h-[44px] items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        className="h-5 w-5"
                        checked={allOn}
                        onChange={() =>
                          setAthleteIds(
                            allOn
                              ? athleteIds.filter((x) => !members.some((m) => m.id === x))
                              : Array.from(new Set([...athleteIds, ...members.map((m) => m.id)]))
                          )
                        }
                      />
                      Select all
                    </label>
                    {members.map((m) => {
                      const cover = getActiveAssignmentsForAthlete(m, nutritionAssignments, rosters, today)[0];
                      return (
                        <label key={m.id} className="flex min-h-[44px] items-center gap-2">
                          <input
                            type="checkbox"
                            className="h-5 w-5"
                            checked={athleteIds.includes(m.id)}
                            onChange={(e) =>
                              setAthleteIds(e.target.checked ? [...athleteIds, m.id] : athleteIds.filter((x) => x !== m.id))
                            }
                          />
                          <span>{m.name}</span>
                          {cover && cover.nutritionistId !== activeUserId && (
                            <span className="text-xs text-slate-600 dark:text-slate-300">
                              (covered by {users.find((u) => u.id === cover.nutritionistId)?.name ?? 'another Nutritionist'})
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </fieldset>
                );
              })}
              {rosterIds.length === 0 && candidateAthletes.length > 0 && (
                <ul className="space-y-1">
                  {candidateAthletes.map((a) => (
                    <li key={a.id}>{a.name}</li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-slate-600 dark:text-slate-300">{athleteIds.length} athletes selected.</p>
            </>
          )}

          {step === 1 && (
            <>
              <p className="text-slate-600 dark:text-slate-300">Choose a template for each day type you want. At least one is required.</p>
              {NUTRITION_DAY_TYPES.map((d) => (
                <div key={d}>
                  <label htmlFor={`sq-${d}`} className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                    {d}
                  </label>
                  <select
                    id={`sq-${d}`}
                    value={byDay[d] ?? ''}
                    onChange={(e) => setByDay({ ...byDay, [d]: e.target.value || undefined })}
                    className={field}
                  >
                    <option value="">Not used</option>
                    {activeTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} · {t.dayType} · {t.preference} · v{t.version}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              <div>
                <label htmlFor="sq-goal" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                  Goal *
                </label>
                <input id="sq-goal" value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={160} className={field} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="sq-start" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                    Start date
                  </label>
                  <input id="sq-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={field} />
                </div>
                <div>
                  <label htmlFor="sq-review" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                    Review date
                  </label>
                  <input id="sq-review" type="date" min={startDate} value={reviewDate} onChange={(e) => setReviewDate(e.target.value)} className={field} />
                </div>
              </div>
            </>
          )}

          {step >= 2 && (
            <>
              <fieldset className="space-y-1">
                <legend className="mb-1 font-medium text-slate-900 dark:text-slate-100">If athlete already has a plan</legend>
                {(['Skip', 'Replace'] as const).map((o) => (
                  <label key={o} className="flex min-h-[44px] items-center gap-2">
                    <input type="radio" name="sq-existing" className="h-5 w-5" checked={onExisting === o} onChange={() => setOnExisting(o)} disabled={step === 3} />
                    {o === 'Skip' ? 'Skip (default)' : 'Replace (new version of their plan)'}
                  </label>
                ))}
              </fieldset>
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Ready {counts.Ready} · Needs fix {counts['Needs fix']} · Skipped {counts.Skipped} · Excluded {counts.Excluded}
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {preview.map((r) => (
                  <li key={r.athleteId} className="flex flex-wrap items-start justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{r.athleteName}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">{r.reason}</div>
                      {r.notes.map((n) => (
                        <NutritionStatusChip key={n} kind="warning" label={n} />
                      ))}
                      {r.status === 'Needs fix' && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">Created as a draft; fix it after you confirm.</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {r.customised && step === 2 && (
                        <label className="flex min-h-[44px] items-center gap-1.5 text-xs">
                          <input
                            type="checkbox"
                            className="h-5 w-5"
                            checked={includeCustomised.includes(r.athleteId)}
                            onChange={(e) =>
                              setIncludeCustomised(
                                e.target.checked ? [...includeCustomised, r.athleteId] : includeCustomised.filter((x) => x !== r.athleteId)
                              )
                            }
                          />
                          Include customised
                        </label>
                      )}
                      <NutritionStatusChip kind={chipKind(r.status)} label={r.status} />
                    </div>
                  </li>
                ))}
              </ul>
              {step === 3 && (
                <p className="text-slate-700 dark:text-slate-200">
                  "Publish ready ones" publishes {counts.Ready} plans and saves {counts['Needs fix']} as drafts to fix. "Save all as
                  drafts" publishes nothing.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </DetailSheet>
  );
}
