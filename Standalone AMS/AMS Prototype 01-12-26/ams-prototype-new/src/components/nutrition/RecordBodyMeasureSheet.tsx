// 08f Part C: "Record body measure" (Option A). The Nutritionist records a body measure from the
// check-up or Overview; it saves and publishes to the Sports Science Library as an Ad hoc result.
import { useEffect, useMemo, useState } from 'react';
import { getAnthropometryGroup } from '../../lib/libraryRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete } from '../../types/ams';
import { ConfirmDialog, DetailSheet } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { NumberStepper, TimeSelect } from './NutritionPrimitives';

const fieldClass =
  'min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

function roundedNowTime(clockTime: string): string {
  const [h, m] = clockTime.split(':').map(Number);
  const q = Math.floor((m || 0) / 15) * 15;
  return `${String(h || 0).padStart(2, '0')}:${String(q).padStart(2, '0')}`;
}

export function RecordBodyMeasureSheet({
  open,
  athlete,
  onClose,
  defaultTestId,
}: {
  open: boolean;
  athlete: Athlete;
  onClose: () => void;
  defaultTestId?: string;
}) {
  const { libraryTests, demoClock, recordAdHocBodyMeasure } = useAmsStore();
  const { date: today, time: nowTime } = parseClock(demoClock);
  const bodyTests = useMemo(
    () =>
      libraryTests.filter(
        (t) => getAnthropometryGroup(t) !== null && t.state !== 'Disabled' && !t.isTemplate
      ),
    [libraryTests]
  );
  const firstMass = bodyTests.find((t) => /body mass/i.test(t.quality) && t.unit === 'kg') ?? bodyTests[0];

  const [testId, setTestId] = useState('');
  const [value, setValue] = useState<number | undefined>(undefined);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState(roundedNowTime(nowTime));
  const [method, setMethod] = useState('');
  const [comment, setComment] = useState('');
  const [askUnusual, setAskUnusual] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTestId(defaultTestId ?? firstMass?.id ?? '');
    setValue(undefined);
    setDate(today);
    setTime(roundedNowTime(nowTime));
    setMethod('');
    setComment('');
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const test = bodyTests.find((t) => t.id === testId);
  const methods = test?.bodyMeasureMethod ? [test.bodyMeasureMethod] : [];
  const step = test ? (test.decimals === 0 ? 1 : 1 / 10 ** Math.min(test.decimals, 1)) : 0.1;

  const save = (confirmUnusual = false) => {
    if (!test) return showErrorToast('Choose a test.');
    if (value === undefined) return showErrorToast('Enter a value.');
    const res = recordAdHocBodyMeasure({
      athleteId: athlete.id,
      testId: test.id,
      value,
      performedDate: date,
      performedTime: time,
      method: method || undefined,
      comment: comment || undefined,
      confirmUnusual,
    });
    if (!res.ok && res.error === 'unusual') {
      setAskUnusual(true);
      return;
    }
    if (!res.ok) return showErrorToast(res.error ?? 'Could not save.');
    showActionToast('Published to Sports Science Library', false);
    onClose();
  };

  return (
    <>
      <DetailSheet
        open={open}
        onClose={onClose}
        title="Record body measure"
        subtitle={athlete.name}
        footer={
          <div className="space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Saves and publishes to Sports Science Library. Visible to staff and to the athlete.
            </p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" className="min-h-[44px] cursor-pointer" onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" className="min-h-[44px] cursor-pointer" onClick={() => save(false)}>
                Save
              </Button>
            </div>
          </div>
        }
      >
        {bodyTests.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">No body-measure tests exist in the Library yet.</p>
        ) : (
          <div className="space-y-4 text-sm">
            <div>
              <label htmlFor="bm-test" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                Test
              </label>
              <select id="bm-test" value={testId} onChange={(e) => setTestId(e.target.value)} className={fieldClass}>
                {bodyTests.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.unit})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="mb-1 block font-medium text-slate-900 dark:text-slate-100">Value</span>
              <NumberStepper
                label="Value"
                value={value}
                step={step}
                min={test?.validMin ?? 0}
                max={test?.validMax}
                onChange={setValue}
                unitLabel={test?.unit}
              />
              {test?.validMin !== undefined && test?.validMax !== undefined && (
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Allowed {test.validMin}–{test.validMax} {test.unit}
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="bm-date" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                  Date
                </label>
                <input id="bm-date" type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
              </div>
              <div>
                <label htmlFor="bm-time" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                  Time
                </label>
                <TimeSelect id="bm-time" label="Time" value={time} onChange={setTime} />
              </div>
            </div>
            <div>
              <label htmlFor="bm-method" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                Method {methods.length === 0 && <span className="font-normal text-slate-600 dark:text-slate-300">(optional)</span>}
              </label>
              <select id="bm-method" value={method} onChange={(e) => setMethod(e.target.value)} className={fieldClass}>
                <option value="">{methods.length > 0 ? `Default: ${methods[0]}` : 'Not specified'}</option>
                {methods.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bm-comment" className="mb-1 block font-medium text-slate-900 dark:text-slate-100">
                Comment <span className="font-normal text-slate-600 dark:text-slate-300">(optional)</span>
              </label>
              <textarea
                id="bm-comment"
                rows={2}
                maxLength={200}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className={`${fieldClass} py-2`}
              />
            </div>
          </div>
        )}
      </DetailSheet>
      <ConfirmDialog
        open={askUnusual}
        onOpenChange={setAskUnusual}
        title="Keep this value?"
        description="This value is unusual for this athlete. Check it before saving."
        confirmLabel="Keep this value"
        onConfirm={() => {
          setAskUnusual(false);
          save(true);
        }}
      />
    </>
  );
}
