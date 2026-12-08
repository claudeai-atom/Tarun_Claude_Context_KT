import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatNutritionTarget,
  getLatestBodyMass,
  isTargetAllowedForAthlete,
  isUnder18OnDate,
  NUTRITION_AUTHORITY_ORDER,
} from '../../lib/nutritionRules';
import { getTargetUnitsFor, isPerKgUnit, type NutritionTargetUnit } from '../../lib/nutritionUnits';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { addDays, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import {
  NUTRITION_TARGET_NAMES,
  type Athlete,
  type NutritionReferenceRow,
  type NutritionTarget,
  type NutritionTargetName,
} from '../../types/ams';
import { ConfirmDialog, LibraryEmptyState } from '../library/LibraryPrimitives';
import { CollapsibleSection, InfoCallout, TargetValueInput } from './NutritionPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export function NutritionTargetsPanel({ athlete }: { athlete: Athlete }) {
  const {
    demoClock,
    nutritionTargets,
    nutritionReferenceValues,
    testResults,
    libraryTests,
    saveNutritionTarget,
    deleteNutritionTarget,
    updateNutritionReferenceValues,
  } = useAmsStore();

  const { date: today } = parseClock(demoClock);
  const under18 = isUnder18OnDate(athlete, today);
  // 08f: g/kg units use the latest published body mass; without one they are disabled.
  const bodyMass = getLatestBodyMass(athlete.id, testResults, libraryTests);

  const athleteTargets = useMemo(
    () =>
      nutritionTargets
        .filter((t) => t.athleteId === athlete.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [nutritionTargets, athlete.id]
  );

  // Target Editor State (zero defaults/suggestions)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState<NutritionTargetName>('Carbohydrate');
  const [customName, setCustomName] = useState('');
  const [valueKind, setValueKind] = useState<'Single' | 'Range'>('Single');
  const [value, setValue] = useState<number | undefined>(undefined);
  const [min, setMin] = useState<number | undefined>(undefined);
  const [max, setMax] = useState<number | undefined>(undefined);
  const [unit, setUnit] = useState<NutritionTargetUnit>('g/day');
  const [source, setSource] = useState('');
  const [reason, setReason] = useState('');
  const [date, setDate] = useState(today);
  const [reviewDate, setReviewDate] = useState(addDays(today, 21));
  const [isWeightLossTarget, setIsWeightLossTarget] = useState(false);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Reference values editing (18+ only)
  const [editingRefs, setEditingRefs] = useState(false);
  const [refVersion, setRefVersion] = useState(nutritionReferenceValues.version);
  const [refSourceLine, setRefSourceLine] = useState(nutritionReferenceValues.sourceLine);
  const [refRows, setRefRows] = useState<NutritionReferenceRow[]>(nutritionReferenceValues.rows);

  const openNewForm = () => {
    setEditingId(null);
    setName('Carbohydrate');
    setCustomName('');
    setValueKind('Single');
    setValue(undefined);
    setMin(undefined);
    setMax(undefined);
    setUnit(bodyMass ? 'g/kg/day' : 'g/day');
    setSource('');
    setReason('');
    setDate(today);
    setReviewDate(addDays(today, 21));
    setIsWeightLossTarget(false);
    setShowForm(true);
  };

  const openEditForm = (t: NutritionTarget) => {
    setEditingId(t.id);
    setName(t.name);
    setCustomName(t.customName ?? '');
    setValueKind(t.valueKind);
    setValue(t.value);
    setMin(t.min);
    setMax(t.max);
    setUnit(t.unit);
    setSource(t.source);
    setReason(t.reason);
    setDate(t.date);
    setReviewDate(t.reviewDate);
    setIsWeightLossTarget(Boolean(t.isWeightLossTarget));
    setShowForm(true);
  };

  const liveGuard = isTargetAllowedForAthlete(
    { name, customName, unit, reason, isWeightLossTarget },
    athlete,
    today
  );

  const handleSaveTarget = () => {
    const res = saveNutritionTarget(
      athlete.id,
      {
        name,
        customName: name === 'Other' ? customName.trim() : undefined,
        valueKind,
        value: valueKind === 'Single' ? value : undefined,
        min: valueKind === 'Range' ? min : undefined,
        max: valueKind === 'Range' ? max : undefined,
        unit,
        source: source.trim(),
        reason: reason.trim(),
        isWeightLossTarget,
        date,
        reviewDate,
      },
      editingId ?? undefined
    );
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not save target.');
      return;
    }
    showActionToast(editingId ? 'Target updated.' : 'Target saved.', false);
    setShowForm(false);
    setEditingId(null);
  };

  const handleSaveRefs = () => {
    const res = updateNutritionReferenceValues({
      version: refVersion,
      sourceLine: refSourceLine,
      rows: refRows,
    });
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not update reference values.');
      return;
    }
    showActionToast('Reference values updated.', false);
    setEditingRefs(false);
  };

  const inputCls =
    'w-full min-h-[48px] md:min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900';
  const targetLabel = (t: NutritionTarget) =>
    t.name === 'Other' && t.customName ? t.customName : t.name;
  const dash = (v?: string | null) => (v && v.trim() ? v : '—');

  return (
    <div className="space-y-4 text-sm">
      {/* Athlete Targets List & Entry */}
      <Card>
        <CardHeader className="border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <CardTitle className="text-base">Targets with reasons</CardTitle>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                Every value or range is entered by the Nutritionist with a required reason. No automatic calculations or suggested numbers.
              </p>
            </div>
            {!showForm && (
              <Button
                type="button"
                className="min-h-[48px] md:min-h-[44px]"
                onClick={openNewForm}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add target</span>
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="pt-4 space-y-4">
          {showForm && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {editingId ? 'Edit target' : 'New nutrition target'}
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Required fields are marked *
                </p>
              </div>

              {!liveGuard.allowed && <InfoCallout word="Blocked">{liveGuard.message}</InfoCallout>}

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label htmlFor="nt-target-name" className="block text-sm font-medium">
                    Target *
                  </label>
                  <select
                    id="nt-target-name"
                    value={name}
                    onChange={(e) => {
                      const next = e.target.value as NutritionTargetName;
                      setName(next);
                      const units = getTargetUnitsFor(next);
                      if (!units.includes(unit)) setUnit(units.find((u) => bodyMass || !isPerKgUnit(u)) ?? units[0]);
                    }}
                    className={inputCls}
                  >
                    {NUTRITION_TARGET_NAMES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                {name === 'Other' && (
                  <div className="space-y-1">
                    <label htmlFor="nt-custom-name" className="block text-sm font-medium">
                      Custom name *
                    </label>
                    <input
                      id="nt-custom-name"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="e.g., Iron-rich food pairing"
                      className={inputCls}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <span className="block text-sm font-medium">Value or range *</span>
                    <TargetValueInput
                      label="Target"
                      valueKind={valueKind}
                      value={value}
                      min={min}
                      max={max}
                      step={unit.startsWith('mg') || unit === 'ml' ? 5 : 0.1}
                      onChange={(v) => {
                        setValueKind(v.valueKind);
                        setValue(v.value);
                        setMin(v.min);
                        setMax(v.max);
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="nt-unit" className="block text-sm font-medium">
                      Unit *
                    </label>
                    <select
                      id="nt-unit"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value as NutritionTargetUnit)}
                      className={inputCls}
                    >
                      {getTargetUnitsFor(name).map((u) => (
                        <option key={u} value={u} disabled={isPerKgUnit(u) && !bodyMass}>
                          {u}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {bodyMass
                        ? `Per-kg units use ${bodyMass.value.toFixed(1)} kg (${bodyMass.date}).`
                        : 'No body mass on record — record one or use g/day.'}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="nt-reason" className="block text-sm font-medium">
                    Reason (required) *
                  </label>
                  <textarea
                    id="nt-reason"
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Why this target applies to this athlete right now..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="nt-source" className="block text-sm font-medium">
                    Source
                  </label>
                  <input
                    id="nt-source"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="e.g., Position paper or check-up notes"
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="nt-date" className="block text-sm font-medium">
                      Date
                    </label>
                    <input
                      id="nt-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="nt-review-date" className="block text-sm font-medium">
                      Review date
                    </label>
                    <input
                      id="nt-review-date"
                      type="date"
                      value={reviewDate}
                      onChange={(e) => setReviewDate(e.target.value)}
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>
              </div>

              <label className="inline-flex min-h-[48px] md:min-h-[44px] items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={isWeightLossTarget}
                  onChange={(e) => setIsWeightLossTarget(e.target.checked)}
                />
                <span>Weight-loss target</span>
              </label>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {!liveGuard.allowed && (
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    Blocked: {liveGuard.message}
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-[48px] md:min-h-[44px]"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="min-h-[48px] md:min-h-[44px]"
                  disabled={!liveGuard.allowed}
                  onClick={handleSaveTarget}
                >
                  Save target
                </Button>
              </div>
            </div>
          )}

          {athleteTargets.length === 0 ? (
            <LibraryEmptyState
              variant="nothing-yet"
              title="No targets yet"
              description={`No targets set yet for ${athlete.name}.`}
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    <tr>
                      <th scope="col" className="py-2 pr-3">Target</th>
                      <th scope="col" className="py-2 px-2">Value</th>
                      <th scope="col" className="py-2 px-2">Unit</th>
                      <th scope="col" className="py-2 px-2">Source</th>
                      <th scope="col" className="py-2 px-2">Reason *</th>
                      <th scope="col" className="py-2 px-2">Set by</th>
                      <th scope="col" className="py-2 px-2">Date</th>
                      <th scope="col" className="py-2 px-2">Review date</th>
                      <th scope="col" className="py-2 pl-2 text-right">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {athleteTargets.map((t) => (
                      <tr key={t.id} className="align-top">
                        <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                          {targetLabel(t)}
                        </td>
                        <td className="py-2.5 px-2 font-mono tabular-nums">{dash(formatNutritionTarget(t, bodyMass))}</td>
                        <td className="py-2.5 px-2">{dash(t.unit)}</td>
                        <td className="py-2.5 px-2 text-slate-600 dark:text-slate-300">{dash(t.source)}</td>
                        <td className="py-2.5 px-2 text-slate-800 dark:text-slate-200">{dash(t.reason)}</td>
                        <td className="py-2.5 px-2 text-slate-600 dark:text-slate-300">{dash(t.setByName)}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums whitespace-nowrap">{dash(t.date)}</td>
                        <td className="py-2.5 px-2 font-mono tabular-nums whitespace-nowrap">
                          {t.reviewDate || 'Not set'}
                        </td>
                        <td className="py-2 pl-2">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-[44px]"
                              onClick={() => openEditForm(t)}
                              aria-label={`Edit ${targetLabel(t)}`}
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-[44px]"
                              onClick={() => setDeleteConfirmId(t.id)}
                              aria-label={`Delete ${targetLabel(t)}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              <span>Delete</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  Required fields are marked *
                </p>
              </div>

              {/* Phone list */}
              <div className="space-y-3 md:hidden">
                {athleteTargets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-slate-200 p-3.5 space-y-2 dark:border-slate-800"
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {targetLabel(t)}
                    </div>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                      <dt className="text-slate-600 dark:text-slate-300">Value</dt>
                      <dd className="font-mono tabular-nums">
                        {dash(formatNutritionTarget(t, bodyMass))}
                      </dd>
                      <dt className="text-slate-600 dark:text-slate-300">Reason *</dt>
                      <dd>{dash(t.reason)}</dd>
                      <dt className="text-slate-600 dark:text-slate-300">Source</dt>
                      <dd>{dash(t.source)}</dd>
                      <dt className="text-slate-600 dark:text-slate-300">Set by</dt>
                      <dd>{dash(t.setByName)}</dd>
                      <dt className="text-slate-600 dark:text-slate-300">Date</dt>
                      <dd className="font-mono tabular-nums">{dash(t.date)}</dd>
                      <dt className="text-slate-600 dark:text-slate-300">Review date</dt>
                      <dd className="font-mono tabular-nums">{t.reviewDate || 'Not set'}</dd>
                    </dl>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-[48px]"
                        onClick={() => openEditForm(t)}
                        aria-label={`Edit ${targetLabel(t)}`}
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-[48px]"
                        onClick={() => setDeleteConfirmId(t.id)}
                        aria-label={`Delete ${targetLabel(t)}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Required fields are marked *
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Reference Values Panel (Adult 18+ only; hidden for Under 18) */}
      {under18 ? (
        <InfoCallout word="Under 18">
          Reference ranges are not shown for athletes under 18. Use your own qualified judgement.
        </InfoCallout>
      ) : (
        <CollapsibleSection
          title="Reference values (adult athletes only)"
          summary={`${nutritionReferenceValues.sourceLine} · Version ${nutritionReferenceValues.version}`}
          defaultOpen={false}
        >
          <div className="space-y-3">
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                className="min-h-[48px] md:min-h-[44px]"
                onClick={() => {
                  if (!editingRefs) {
                    setRefVersion(nutritionReferenceValues.version);
                    setRefSourceLine(nutritionReferenceValues.sourceLine);
                    setRefRows(nutritionReferenceValues.rows);
                  }
                  setEditingRefs((v) => !v);
                }}
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>{editingRefs ? 'Cancel edit' : 'Edit reference values'}</span>
              </Button>
            </div>
            {editingRefs ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="nt-ref-version" className="block text-sm font-medium">
                      Version
                    </label>
                    <input
                      id="nt-ref-version"
                      value={refVersion}
                      onChange={(e) => setRefVersion(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="nt-ref-source" className="block text-sm font-medium">
                      Source line
                    </label>
                    <input
                      id="nt-ref-source"
                      value={refSourceLine}
                      onChange={(e) => setRefSourceLine(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  {refRows.map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-3 rounded-lg border border-slate-200 p-2 dark:border-slate-800"
                    >
                      <input
                        aria-label="Nutrient / Timing"
                        value={row.nutrient}
                        onChange={(e) =>
                          setRefRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, nutrient: e.target.value } : r
                            )
                          )
                        }
                        className={inputCls}
                      />
                      <input
                        aria-label="Adult reference range"
                        value={row.rangeText}
                        onChange={(e) =>
                          setRefRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, rangeText: e.target.value } : r
                            )
                          )
                        }
                        className={inputCls}
                      />
                      <input
                        aria-label="Context"
                        value={row.notes}
                        onChange={(e) =>
                          setRefRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, notes: e.target.value } : r
                            )
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    className="min-h-[48px] md:min-h-[44px]"
                    onClick={handleSaveRefs}
                  >
                    Save reference values
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    <tr>
                      <th scope="col" className="py-2 pr-3">Nutrient / Timing</th>
                      <th scope="col" className="py-2 px-2">Adult reference range</th>
                      <th scope="col" className="py-2 pl-2">Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {nutritionReferenceValues.rows.map((row) => (
                      <tr key={row.id} className="align-top">
                        <td className="py-2 pr-3 font-medium">{row.nutrient}</td>
                        <td className="py-2 px-2 font-mono tabular-nums">{row.rangeText}</td>
                        <td className="py-2 pl-2 text-slate-600 dark:text-slate-300">
                          {dash(row.notes)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Last updated by {nutritionReferenceValues.updatedByName} (
                  {nutritionReferenceValues.updatedAt.replace('T', ' ')})
                </div>
              </div>
            )}
          </div>
        </CollapsibleSection>
      )}

      {/* Order of authority short help list */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Order of authority</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-sm text-slate-700 dark:text-slate-300">
            {NUTRITION_AUTHORITY_ORDER.map((item, idx) => (
              <li
                key={item}
                className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800"
              >
                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 mr-1.5">
                  {idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteConfirmId)}
        onOpenChange={(o) => {
          if (!o) setDeleteConfirmId(null);
        }}
        title="Delete nutrition target?"
        description="This removes the target from future draft plans. Earlier published plan snapshots keep their target records."
        confirmLabel="Delete target"
        destructive
        onConfirm={() => {
          if (!deleteConfirmId) return;
          const res = deleteNutritionTarget(deleteConfirmId);
          if (res.ok) showActionToast('Target removed.', false);
          setDeleteConfirmId(null);
        }}
      />
    </div>
  );
}

