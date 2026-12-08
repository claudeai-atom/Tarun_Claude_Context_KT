import { CheckCircle2, CircleDot, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { PSYCH_CRISIS } from '../../lib/psychologyRules';
import { cn } from '../../lib/utils';
import type { EmergencyPlan, PsychAccessLogEntry } from '../../types/ams';
import { StatusChip } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';

export { NutritionStatusChip as PsychStatusChip } from '../nutrition/NutritionPrimitives';

/** "What stays private": shown to athletes. No consent step; the coach always sees status and shared goals. */
export function PrivacyNotice() {
  return (
    <div className="space-y-2 text-sm text-slate-800 dark:text-slate-100">
      <h3 className="text-base font-semibold">What stays private and what is shared</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Your answers, results and notes stay with your psychologist.</li>
        <li>
          Your coach sees only whether you are getting support (for example &quot;Support in place&quot;) and goals your
          psychologist chooses to share. Never what you talk about.
        </li>
        <li>
          By law, information may be shared without asking when there is a risk to your life or someone
          else&apos;s, a court order, or harm to a child.
        </li>
        <li>You can see who opened your record.</li>
      </ul>
    </div>
  );
}

/** Questionnaire whose approved wording is not loaded yet. */
export function PlaceholderWordingChip() {
  return <StatusChip label="Placeholder wording" tone="neutral" />;
}

export type JourneyStepState = 'done' | 'current' | 'todo';

export interface JourneyStep {
  label: string;
  state: JourneyStepState;
  /** Who acts at this step, e.g. "Admin" or "You". */
  owner?: string;
  /** Replaces the Done / Now / Later word, e.g. "2 waiting". */
  status?: string;
}

const STEP_STATE_WORD: Record<JourneyStepState, string> = {
  done: 'Done',
  current: 'Now',
  todo: 'Later',
};

/**
 * Where this person is in the psychology journey. Step number, label and a state word
 * on every step, so colour is never the only cue.
 */
export function JourneySteps({ steps, label }: { steps: JourneyStep[]; label: string }) {
  const currentIndex = steps.findIndex((s) => s.state === 'current');
  return (
    <nav aria-label={label} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
        {currentIndex >= 0 && steps.filter((s) => s.state === 'current').length === 1
          ? `Step ${currentIndex + 1} of ${steps.length}`
          : steps.every((s) => s.state === 'done')
            ? 'All steps done'
            : `${steps.length} steps`}
      </p>
      <ol className="grid grid-cols-1 gap-2 sm:grid-flow-col sm:auto-cols-fr">
        {steps.map((s, i) => (
          <li
            key={s.label}
            aria-current={s.state === 'current' ? 'step' : undefined}
            className={cn(
              'flex items-start gap-2 rounded-lg border px-2.5 py-2',
              s.state === 'current'
                ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/40'
                : 'border-slate-200 dark:border-slate-800'
            )}
          >
            <span
              className={cn(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                s.state === 'done'
                  ? 'bg-indigo-700 text-white dark:bg-indigo-400 dark:text-slate-950'
                  : s.state === 'current'
                    ? 'border-2 border-indigo-700 text-indigo-800 dark:border-indigo-300 dark:text-indigo-200'
                    : 'border border-slate-400 text-slate-600 dark:border-slate-600 dark:text-slate-300'
              )}
              aria-hidden="true"
            >
              {s.state === 'done' ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium leading-tight text-slate-900 dark:text-slate-100">{s.label}</span>
              <span className="block text-xs text-slate-600 dark:text-slate-300">
                {s.status ?? STEP_STATE_WORD[s.state]}
                {s.owner ? ` · ${s.owner}` : ''}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * The one thing this person should do next, what happens after, and who acts if it is not them.
 * Every psychology home screen starts with one of these.
 */
export function NextStepCard({
  title,
  body,
  after,
  action,
  secondaryAction,
  waiting,
}: {
  title: string;
  body: ReactNode;
  /** "What happens next" line. */
  after?: string;
  action?: ReactNode;
  /** Optional quieter link next to the main action. */
  secondaryAction?: ReactNode;
  /** True when someone else must act; the card says so instead of offering a button. */
  waiting?: boolean;
}) {
  return (
    <section
      aria-labelledby="psy-next-step"
      className={cn(
        'rounded-xl border-l-4 bg-white p-4 shadow-sm dark:bg-slate-900',
        waiting ? 'border-slate-400 dark:border-slate-500' : 'border-indigo-600 dark:border-indigo-400'
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
        {waiting ? 'Waiting on someone else' : 'Your next step'}
      </p>
      <h2 id="psy-next-step" className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h2>
      <div className="mt-1 text-sm text-slate-700 dark:text-slate-200">{body}</div>
      {after && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="font-semibold">What happens next:</span> {after}
        </p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {action}
          {secondaryAction}
        </div>
      )}
    </section>
  );
}

const telButton =
  'inline-flex min-h-[48px] md:min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800';

/** Tap-to-call buttons (Tele-MANAS, toll-free, centre emergency contact). */
export function CrisisCallButtons({ plan }: { plan?: EmergencyPlan }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <a href={PSYCH_CRISIS.telTeleManas} className={telButton}>
        <Phone className="h-4 w-4" aria-hidden="true" />
        {PSYCH_CRISIS.teleManas}
      </a>
      <a href={PSYCH_CRISIS.telTollFree} className={telButton}>
        <Phone className="h-4 w-4" aria-hidden="true" />
        {PSYCH_CRISIS.tollFree}
      </a>
      {plan && (
        <a href={`tel:${plan.emergencyService.replace(/\D/g, '')}`} className={cn(telButton, 'sm:col-span-2')}>
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call centre emergency contact ({plan.emergencyService})
        </a>
      )}
    </div>
  );
}

/** "Need help now?" — same position (top) and wording on every athlete psychology screen. */
export function CrisisCard({ plan }: { plan?: EmergencyPlan }) {
  return (
    <section
      aria-labelledby="psych-crisis-title"
      className="rounded-xl border-2 border-indigo-600 bg-indigo-50 p-4 dark:border-indigo-500 dark:bg-indigo-950/40"
    >
      <h2 id="psych-crisis-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {PSYCH_CRISIS.title}
      </h2>
      <p className="mt-1 mb-3 text-sm text-slate-700 dark:text-slate-200">
        Free, private help any time, day or night.
      </p>
      <CrisisCallButtons plan={plan} />
    </section>
  );
}

export function SectionCard({
  title,
  children,
  action,
  className,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900',
        className
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Done / Missing line (icon + word). */
export function DoneMissing({ done, label, detail, action }: {
  done: boolean;
  label: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
          {done ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
          ) : (
            <CircleDot className="h-4 w-4 shrink-0 text-slate-700 dark:text-slate-300" aria-hidden="true" />
          )}
          <span>{label}</span>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {done ? 'Done' : 'Missing'}
          </span>
        </div>
        {detail && !done && (
          <p className="pl-6 text-xs text-slate-600 dark:text-slate-300">{detail}</p>
        )}
      </div>
      {!done && action}
    </li>
  );
}

const WHAT_LABEL: Record<PsychAccessLogEntry['what'], string> = {
  Record: 'Opened the record',
  Result: 'Opened a result',
  Note: 'Opened a note',
  RiskRecord: 'Opened a risk record',
  Denied: 'Tried to open (no access)',
  Handover: 'Psychologist changed (handover)',
  Shared: 'Shared a result with the athlete',
  'Stopped sharing': 'Stopped sharing a result',
};

export function PsychAccessLogList({ entries }: { entries: PsychAccessLogEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-slate-600 dark:text-slate-300">
        No one has opened this record yet.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {entries.slice(0, 20).map((e) => (
        <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm">
          <span className="text-slate-900 dark:text-slate-100">
            <span className="font-medium">{e.viewerName}</span>{' '}
            <span className="text-slate-600 dark:text-slate-300">({e.viewerRole})</span>
          </span>
          <span className="text-slate-700 dark:text-slate-200">{WHAT_LABEL[e.what]}</span>
          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
            {e.at.replace('T', ' ')}
          </span>
        </li>
      ))}
    </ul>
  );
}

export const inputClass =
  'w-full min-h-[48px] md:min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

export function Field({
  id,
  label,
  required,
  error,
  helper,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helper?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-slate-900 dark:text-slate-100">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {helper && <p className="text-xs text-slate-600 dark:text-slate-300">{helper}</p>}
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-slate-900 dark:text-slate-100">
          Fix: {error}
        </p>
      )}
    </div>
  );
}

/** Confirmation used only for: share, retract share, close case. Title and buttons name the effect. */
export function PsychConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  keepLabel,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  body: string;
  confirmLabel: string;
  keepLabel: string;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-slate-700 dark:text-slate-200">{body}</p>
        {children}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" className="min-h-[48px] md:min-h-[44px]" onClick={() => onOpenChange(false)}>
            {keepLabel}
          </Button>
          <Button type="button" className="min-h-[48px] md:min-h-[44px]" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
