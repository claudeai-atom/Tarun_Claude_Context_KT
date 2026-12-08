import { useState } from 'react';
import { openCheckInsFor } from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import { Button } from '../ui/button';
import { PsychScreeningForm } from './PsychScreeningForm';

/** Check-ins in "To do": Start / Continue, with "Not now" beside Start (no reason asked). */
export function AthleteCheckInsSection({ athleteId }: { athleteId: string }) {
  const { psychology, athletes, demoClock, psychDeclineRound } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const athlete = athletes.find((a) => a.id === athleteId);
  const [activeRoundId, setActiveRoundId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  if (!athlete) return null;

  if (activeRoundId) {
    return (
      <PsychScreeningForm
        athleteId={athleteId}
        roundId={activeRoundId}
        mode="Self"
        onExit={() => setActiveRoundId(null)}
        onSubmitted={() => {
          setActiveRoundId(null);
          setSubmitted(true);
        }}
      />
    );
  }

  const open = openCheckInsFor(psychology, athlete, today);
  return (
    <div className="space-y-3">
      {submitted && (
        <div role="status" className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
          <p className="font-semibold text-slate-900 dark:text-slate-100">Submitted. Thank you.</p>
          <p className="text-slate-700 dark:text-slate-200">
            Your psychologist will look at this. You may not see a result; they will talk to you if needed.
          </p>
        </div>
      )}
      {open.length === 0 && !submitted && (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          No check-ins right now. Your psychologist sends one when it is time.
        </p>
      )}
      {open.map(({ round, responses }) => {
        const started = responses.some((r) => r.state === 'Draft' || r.answers.some((v) => v !== null && v !== undefined));
        return (
          <div
            key={round.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
          >
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">A check-in is ready</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">Open until {formatDateCompact(round.closesOn)}</p>
            </div>
            <div className="flex gap-2">
              {!started && (
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-[48px] md:min-h-[44px]"
                  onClick={() => {
                    const res = psychDeclineRound(round.id);
                    if (!res.ok) showErrorToast(res.error ?? 'Could not save.');
                    else showActionToast('Saved. Only your psychologist sees this.', false);
                  }}
                >
                  Not now
                </Button>
              )}
              <Button
                type="button"
                className="min-h-[48px] md:min-h-[44px]"
                onClick={() => {
                  setSubmitted(false);
                  setActiveRoundId(round.id);
                }}
              >
                {started ? 'Continue' : 'Start'}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
