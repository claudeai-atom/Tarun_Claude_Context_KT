// One question per screen, "Question {n} of {total}" plus the set name; resumes at the first
// unanswered question; autosaves every answer (prompt 10 §6.4).
import { useMemo, useState } from 'react';
import {
  centreIdForAthlete,
  emergencyPlanFor,
  hasHindiVersion,
  instrumentById,
  isRiskAnswer,
  responsesFor,
  screeningSetFor,
  YOUTH_SET_BANNER,
} from '../../lib/psychologyRules';
import { showErrorToast } from '../../lib/toast';
import { cn, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { InstrumentItem, InstrumentVersion, ScreeningResponse } from '../../types/ams';
import { InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { inputClass, PlaceholderWordingChip } from './PsychologyPrimitives';
import { RiskHelpPanel } from './PsychRiskUi';

interface Slot {
  response: ScreeningResponse;
  instrument: InstrumentVersion;
  item: InstrumentItem;
  itemIndex: number;
  partIndex: number;
}

export function PsychScreeningForm({
  athleteId,
  roundId,
  mode,
  onSubmitted,
  onExit,
}: {
  athleteId: string;
  roundId: string;
  mode: 'Self' | 'Interview';
  onSubmitted: (result: { riskPositive: boolean }) => void;
  onExit: () => void;
}) {
  const { psychology, athletes, rosters, demoClock, psychSaveAnswer, psychSetResponseLanguage, psychSubmitRound } =
    useAmsStore();
  const { date: today } = parseClock(demoClock);
  const athlete = athletes.find((a) => a.id === athleteId)!;
  const set = screeningSetFor(athlete, today);
  const setName = set.youth ? 'Youth set' : 'Screening set (16+)';

  const responses = responsesFor(psychology, athleteId, roundId).filter(
    (r) => r.state !== 'Submitted' && r.state !== 'Declined'
  );
  const slots = useMemo<Slot[]>(() => {
    const out: Slot[] = [];
    responses.forEach((response, partIndex) => {
      const instrument = instrumentById(psychology, response.instrumentVersionId);
      if (!instrument) return;
      instrument.items.forEach((item, itemIndex) => out.push({ response, instrument, item, itemIndex, partIndex }));
    });
    return out;
  }, [responses, psychology]);

  const answerOf = (slot: Slot) => slot.response.answers[slot.itemIndex];
  const firstUnanswered = slots.findIndex((sl) => answerOf(sl) === null || answerOf(sl) === undefined);
  // Coming back resumes at the first unanswered question.
  const [pos, setPos] = useState(firstUnanswered === -1 ? slots.length : firstUnanswered);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState('');
  // Self mode: help panel straight after a risk answer is saved (not a modal, no score shown).
  const [helpOpen, setHelpOpen] = useState(false);

  if (slots.length === 0) {
    return (
      <InfoCallout word="Done">Nothing left to fill in this check-in.</InfoCallout>
    );
  }

  const total = slots.length;
  const atReview = pos >= total;
  const slot = atReview ? null : slots[pos];
  const value = slot ? answerOf(slot) : null;
  const options = slot ? slot.item.scale ?? slot.instrument.scale : [];
  const firstOfPart = slot ? slot.itemIndex === 0 : false;
  const partAnswered = slot
    ? slot.response.answers.some((v) => v !== null && v !== undefined)
    : false;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{setName}</p>
          <p className="text-sm text-slate-700 dark:text-slate-200">
            {atReview ? 'Ready to submit' : `Question ${pos + 1} of ${total}`}
            {mode === 'Interview' && ' · Interview mode'}
          </p>
        </div>
        <span aria-live="polite" className="text-xs font-medium text-slate-600 dark:text-slate-300">
          {savedAt ? `Saved ${savedAt}` : ''}
        </span>
      </div>
      {set.youth && <InfoCallout word="Note">{YOUTH_SET_BANNER}</InfoCallout>}

      {helpOpen && (
        <RiskHelpPanel
          plan={emergencyPlanFor(psychology, centreIdForAthlete(athlete, rosters))}
          onContinue={() => {
            setHelpOpen(false);
            setPos((p) => Math.min(p + 1, total));
          }}
        />
      )}

      {slot && !helpOpen && (
        <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Part {slot.partIndex + 1} of {responses.length}: {slot.instrument.name}
            </p>
            {slot.instrument.demoWording && <PlaceholderWordingChip />}
          </div>
          {firstOfPart &&
            (hasHindiVersion(psychology.instruments, slot.instrument.code) ? (
              <div className="space-y-1">
                <label htmlFor={`lang-${slot.response.id}`} className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                  Language
                </label>
                <select
                  id={`lang-${slot.response.id}`}
                  className={inputClass}
                  value={slot.response.language}
                  disabled={partAnswered}
                  onChange={(e) => {
                    const res = psychSetResponseLanguage(slot.response.id, e.target.value as 'English' | 'Hindi');
                    if (!res.ok) showErrorToast(res.error ?? 'Could not change the language.');
                  }}
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                </select>
                {partAnswered && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">Language is fixed once you start answering.</p>
                )}
              </div>
            ) : (
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">English only</p>
            ))}
          <fieldset>
            <legend className="text-base font-medium text-slate-900 dark:text-slate-100">{slot.item.text}</legend>
            <div className="mt-3 grid grid-cols-1 gap-2" role="radiogroup">
              {options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={value === o.value}
                  onClick={() => {
                    const res = psychSaveAnswer(slot.response.id, slot.itemIndex, o.value);
                    if (!res.ok) {
                      showErrorToast(res.error ?? 'Could not save your answer.');
                      return;
                    }
                    setError('');
                    setSavedAt(parseClock(useAmsStore.getState().demoClock).time);
                    if (mode === 'Self' && isRiskAnswer(slot.instrument, slot.itemIndex, o.value)) setHelpOpen(true);
                  }}
                  className={cn(
                    'min-h-[48px] md:min-h-[44px] rounded-lg border px-3 text-left text-sm font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                    value === o.value
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100'
                      : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {atReview && (
        <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
          <p className="font-medium text-slate-900 dark:text-slate-100">All {total} questions are answered.</p>
          <p className="text-slate-700 dark:text-slate-200">
            {mode === 'Self'
              ? 'Your answers go only to your psychologist.'
              : 'Answers are saved as an interview in the sealed record.'}
          </p>
        </div>
      )}

      {error && <InfoCallout word="Fix">{error}</InfoCallout>}

      <div className={helpOpen ? 'hidden' : 'flex flex-wrap justify-between gap-2'}>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-[48px] md:min-h-[44px]"
            disabled={pos === 0}
            onClick={() => setPos((p) => Math.max(0, p - 1))}
          >
            Back
          </Button>
          <Button type="button" variant="ghost" className="min-h-[48px] md:min-h-[44px]" onClick={onExit}>
            Save and exit
          </Button>
        </div>
        {atReview ? (
          <Button
            type="button"
            className="min-h-[48px] md:min-h-[44px]"
            onClick={() => {
              const res = psychSubmitRound(roundId, athleteId);
              if (!res.ok) {
                setError(res.error ?? 'Could not submit.');
                const gap = slots.findIndex((sl) => answerOf(sl) === null || answerOf(sl) === undefined);
                if (gap >= 0) setPos(gap);
                return;
              }
              onSubmitted({ riskPositive: Boolean(res.riskPositive) });
            }}
          >
            Submit
          </Button>
        ) : (
          <Button
            type="button"
            className="min-h-[48px] md:min-h-[44px]"
            disabled={value === null || value === undefined}
            onClick={() => setPos((p) => p + 1)}
          >
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
