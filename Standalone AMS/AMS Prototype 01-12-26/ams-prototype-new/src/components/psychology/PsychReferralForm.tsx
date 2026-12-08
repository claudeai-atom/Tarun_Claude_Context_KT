import { useState } from 'react';
import { PSYCH_REFERRAL_NOTE_MAX } from '../../lib/psychologyRules';
import { cn } from '../../lib/utils';
import type { PsychUrgency } from '../../types/ams';
import { CollapsibleSection, InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { Field, inputClass } from './PsychologyPrimitives';

const URGENCY_OPTIONS: Array<{ value: PsychUrgency; hint: string }> = [
  { value: 'Routine', hint: 'In the next couple of weeks' },
  { value: 'Soon', hint: 'In the next few days' },
];

/** Red-flag points (SMHRT-1 style), staff only. */
export function SignsToLookFor() {
  return (
    <CollapsibleSection title="Signs to look for" summary="Read before you refer">
      <div className="space-y-2 text-sm text-slate-800 dark:text-slate-100">
        <ul className="list-disc space-y-1 pl-5">
          <li>Withdrawn, quieter than usual, or avoiding the team.</li>
          <li>Sleep, appetite or energy changed for more than two weeks.</li>
          <li>Losing interest in training or things they used to enjoy.</li>
          <li>Talking about feeling hopeless, trapped or a burden.</li>
          <li>Drinking or using substances more than before.</li>
        </ul>
        <p className="font-semibold">
          If someone talks about harming themselves, stay with them and call your Safeguarding Lead or
          Tele-MANAS 14416 now.
        </p>
      </div>
    </CollapsibleSection>
  );
}

export function PsychReferralForm({
  mode,
  merging,
  onSubmit,
  onCancel,
}: {
  mode: 'staff' | 'self';
  /** An open referral exists: the button reads "Add to open referral". */
  merging: boolean;
  onSubmit: (input: { urgency: PsychUrgency; note: string }) => void;
  onCancel?: () => void;
}) {
  // Neither urgency option is pre-selected.
  const [urgency, setUrgency] = useState<PsychUrgency | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const idPrefix = mode === 'staff' ? 'psy-ref' : 'psy-self';

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!urgency) {
          setError('Choose Routine or Soon.');
          return;
        }
        onSubmit({ urgency, note });
      }}
    >
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">
          {mode === 'self' ? 'How soon would you like to talk?' : 'Urgency'}
          <span aria-hidden="true"> *</span>
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup">
          {URGENCY_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={urgency === o.value}
              onClick={() => {
                setUrgency(o.value);
                setError('');
              }}
              className={cn(
                'min-h-[48px] md:min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                urgency === o.value
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                  : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
              )}
            >
              <span className="block font-semibold">{o.value}</span>
              <span className="block text-xs text-slate-600 dark:text-slate-300">{o.hint}</span>
            </button>
          ))}
        </div>
        {error && <InfoCallout word="Fix">{error}</InfoCallout>}
      </fieldset>

      <Field
        id={`${idPrefix}-note`}
        label="Note (optional)"
        helper="Only your psychologist reads this. No need to give a reason."
      >
        <textarea
          id={`${idPrefix}-note`}
          value={note}
          maxLength={PSYCH_REFERRAL_NOTE_MAX}
          onChange={(e) => setNote(e.target.value.slice(0, PSYCH_REFERRAL_NOTE_MAX))}
          rows={3}
          className={cn(inputClass, 'py-2')}
        />
        <p className="text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300" aria-live="polite">
          {note.length}/{PSYCH_REFERRAL_NOTE_MAX}
        </p>
      </Field>

      {mode === 'staff' && (
        <p className="text-sm text-slate-700 dark:text-slate-200">
          You won&apos;t see why, or what happens in sessions.
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" className="min-h-[48px] md:min-h-[44px]" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" className="min-h-[48px] md:min-h-[44px]">
          {merging ? 'Add to open referral' : mode === 'self' ? 'Send request' : 'Send referral'}
        </Button>
      </div>
    </form>
  );
}
