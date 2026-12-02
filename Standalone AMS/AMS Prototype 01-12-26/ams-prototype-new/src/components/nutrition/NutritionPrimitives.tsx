import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  CircleDot,
  Clock,
  Minus,
  ShieldAlert,
  SquareMinus,
  XCircle,
} from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { StatusChip } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

/**
 * Half-circle icon for "In progress" / "Draft" / "Partly" states.
 */
export function HalfCircleIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 2a6 6 0 0 0 0 12V2Z" fill="currentColor" />
    </svg>
  );
}

export type NutritionStatusKind =
  | 'confirmed'
  | 'submitted'
  | 'published'
  | 'needs-action'
  | 'not-confirmed'
  | 'draft'
  | 'partly'
  | 'blocked'
  | 'no-data'
  | 'waiting';

/**
 * Standardized status chip for all Nutrition screens.
 * Uses only neutral/slate and indigo tones (never emerald/rose/amber),
 * always pairing an icon with a single-line word.
 */
export function NutritionStatusChip({
  kind,
  label,
  title,
}: {
  kind: NutritionStatusKind;
  label: string;
  title?: string;
}) {
  const config: Record<
    NutritionStatusKind,
    { tone: 'neutral' | 'indigo' | 'slate'; icon: ReactNode }
  > = {
    confirmed: {
      tone: 'indigo',
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    submitted: {
      tone: 'indigo',
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    published: {
      tone: 'indigo',
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    'needs-action': {
      tone: 'indigo',
      icon: <CircleDot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    'not-confirmed': {
      tone: 'neutral',
      icon: <CircleDot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    draft: {
      tone: 'neutral',
      icon: <HalfCircleIcon className="h-3.5 w-3.5 shrink-0" />,
    },
    partly: {
      tone: 'neutral',
      icon: <HalfCircleIcon className="h-3.5 w-3.5 shrink-0" />,
    },
    blocked: {
      tone: 'slate',
      icon: <SquareMinus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    'no-data': {
      tone: 'neutral',
      icon: <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    waiting: {
      tone: 'neutral',
      icon: <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
  };

  const { tone, icon } = config[kind];

  return (
    <span
      className="inline-flex max-w-full items-center whitespace-nowrap"
      title={title ?? label}
      tabIndex={0}
      aria-label={title ?? label}
    >
      <StatusChip label={label} tone={tone} icon={icon} />
    </span>
  );
}

export interface JourneyStep {
  id: string;
  label: string;
  state: 'done' | 'current' | 'todo';
}

/**
 * Slim horizontal journey tracker built on Stepper styling.
 * Shows step state only (no percentage); on phone shows "Step X of Y: {name}".
 */
export function JourneyTracker({
  steps,
  onSelectStep,
  className,
}: {
  steps: JourneyStep[];
  onSelectStep?: (stepId: string) => void;
  className?: string;
}) {
  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.state === 'current')
  );
  const currentStep = steps[currentIdx] ?? steps[0];

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 space-y-2.5',
        className
      )}
      aria-label="Nutrition journey"
    >
      <div className="flex items-center justify-between gap-2 md:hidden">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Step {currentIdx + 1} of {steps.length}: {currentStep?.label}
        </span>
      </div>
      <ol className="flex flex-wrap items-center gap-2">
        {steps.map((step, idx) => {
          const isCurrent = step.state === 'current';
          const isDone = step.state === 'done';
          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => onSelectStep?.(step.id)}
                disabled={!onSelectStep}
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'inline-flex min-h-[44px] md:min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                  onSelectStep ? 'cursor-pointer' : 'cursor-default',
                  isCurrent
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200'
                    : isDone
                    ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                )}
              >
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
                ) : isCurrent ? (
                  <CircleDot className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                )}
                <span className="font-mono tabular-nums">{idx + 1}.</span>
                <span>{step.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Single-line "Next: {action}" bar with one primary CTA (or "Nothing needed right now.").
 */
export function NextStepBar({
  actionText,
  ctaLabel,
  onAction,
  className,
}: {
  actionText?: string | null;
  ctaLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  const hasAction = Boolean(actionText && ctaLabel && onAction);
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900',
        className
      )}
    >
      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
        {hasAction ? `Next: ${actionText}` : 'Nothing needed right now.'}
      </p>
      {hasAction && (
        <Button
          type="button"
          onClick={onAction}
          className="min-h-[44px] cursor-pointer"
        >
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}

export type MealCheckState = 'Had it' | 'Partly' | 'Missed' | 'No data';

/**
 * Meal state cell using neutral hues only; states differ by icon, border pattern, and word.
 */
export function MealStateCell({
  state,
  mealName,
  timeLabel,
  className,
}: {
  state: MealCheckState;
  mealName?: string;
  timeLabel?: string;
  className?: string;
}) {
  const styles: Record<MealCheckState, { box: string; icon: ReactNode }> = {
    'Had it': {
      box: 'border-solid border-slate-700 bg-slate-100 text-slate-900 dark:border-slate-400 dark:bg-slate-800 dark:text-slate-100',
      icon: <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    Partly: {
      box: 'border-dashed border-slate-400 bg-slate-50 text-slate-800 dark:border-slate-500 dark:bg-slate-800/60 dark:text-slate-200',
      icon: <HalfCircleIcon className="h-4 w-4 shrink-0" />,
    },
    Missed: {
      box: 'border-dotted border-slate-500 bg-white text-slate-700 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-300',
      icon: <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    'No data': {
      box: 'border-solid border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
      icon: <Minus className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
  };

  const { box, icon } = styles[state];

  return (
    <div
      className={cn(
        'flex min-h-[48px] md:min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs',
        box,
        className
      )}
    >
      <div className="min-w-0">
        {mealName && (
          <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
            {mealName}
          </div>
        )}
        {timeLabel && (
          <div className="text-xs text-slate-600 dark:text-slate-300">
            {timeLabel}
          </div>
        )}
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 font-medium whitespace-nowrap">
        {icon}
        <span>{state}</span>
      </span>
    </div>
  );
}

/**
 * Presentational Safety First card (allergies + confirmation status + food preference).
 */
export function SafetyCard({
  allergies,
  allergyConfirmedDate,
  foodPreference,
  onConfirmAllergies,
  defaultCollapsed = false,
}: {
  allergies: Array<{ allergen: string; severity?: string }>;
  allergyConfirmedDate?: string | null;
  foodPreference?: string | null;
  onConfirmAllergies?: () => void;
  defaultCollapsed?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <ShieldAlert className="h-4 w-4 text-slate-700 dark:text-slate-200" aria-hidden="true" />
            <span>Safety first</span>
          </CardTitle>
          {defaultCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              aria-expanded={!collapsed}
            >
              <span>{collapsed ? 'Show' : 'Hide'}</span>
              {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </CardHeader>
      {!collapsed && (
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Allergy status
            </span>
            {allergyConfirmedDate ? (
              <NutritionStatusChip
                kind="confirmed"
                label={`Confirmed ${allergyConfirmedDate}`}
              />
            ) : (
              <NutritionStatusChip
                kind="not-confirmed"
                label="Not yet confirmed"
              />
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Allergies &amp; intolerances
            </div>
            {allergies.length === 0 ? (
              <p className="text-sm text-slate-700 dark:text-slate-200">None known</p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {allergies.map((a, idx) => (
                  <li key={`${a.allergen}-${idx}`}>
                    <StatusChip
                      tone="neutral"
                      label={a.severity ? `${a.allergen} (${a.severity})` : a.allergen}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Food preference
            </span>
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {foodPreference || 'Not set'}
            </span>
          </div>

          {!allergyConfirmedDate && onConfirmAllergies && (
            <Button
              type="button"
              variant="outline"
              onClick={onConfirmAllergies}
              className="w-full min-h-[44px] cursor-pointer"
            >
              Confirm allergies
            </Button>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export interface PlanCheckItem {
  key: string;
  label: string;
  passed: boolean;
  detail?: string;
  onJump?: () => void;
  jumpLabel?: string;
}

/**
 * Presentational checklist of publish checks (Pass / Blocked rows with optional jump link).
 */
export function PlanCheckList({
  checks,
  title = 'Plan check',
  defaultCollapsed = false,
}: {
  checks: PlanCheckItem[];
  title?: string;
  defaultCollapsed?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const blockedCount = checks.filter((c) => !c.passed).length;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-semibold">
            {title}
            {blockedCount > 0 ? ` (${blockedCount} blocked)` : ''}
          </CardTitle>
          {defaultCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              aria-expanded={!collapsed}
            >
              <span>{collapsed ? 'Show' : 'Hide'}</span>
              {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </CardHeader>
      {!collapsed && (
        <CardContent className="space-y-2">
          {checks.map((chk) => (
            <div
              key={chk.key}
              className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                  {chk.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
                  ) : (
                    <SquareMinus className="h-3.5 w-3.5 shrink-0 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                  )}
                  <span>{chk.label}</span>
                </div>
                {chk.detail && !chk.passed && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 pl-5">
                    {chk.detail}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <NutritionStatusChip
                  kind={chk.passed ? 'confirmed' : 'blocked'}
                  label={chk.passed ? 'Pass' : 'Blocked'}
                />
                {!chk.passed && chk.onJump && (
                  <button
                    type="button"
                    onClick={chk.onJump}
                    className="text-xs font-medium text-indigo-700 underline hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200 cursor-pointer"
                  >
                    {chk.jumpLabel ?? 'Fix'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}

/**
 * 5-second Undo toast helper for reversible nutrition actions.
 * Supports either delayed-commit (runs `onCommit` after 5s unless Undo is clicked)
 * or immediate-undo (action already happened, clicking Undo calls `onUndo`).
 */
export function useUndoToast() {
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      // Flush pending commits? Keep timers cleared only on unmount if cancelled;
      // actually let's NOT cancel committed timers on unmount so navigating away still commits.
      void timers;
    };
  }, []);

  const triggerUndoToast = useCallback(
    ({
      message,
      onCommit,
      onUndo,
    }: {
      message: string;
      onCommit?: () => void;
      onUndo?: () => void;
    }) => {
      let undone = false;
      let timerId: number | undefined;

      if (onCommit) {
        timerId = window.setTimeout(() => {
          if (!undone) {
            timersRef.current.delete(timerId!);
            onCommit();
          }
        }, 5000);
        timersRef.current.add(timerId);
      }

      toast.success(message, {
        duration: 5000,
        action: {
          label: 'Undo',
          onClick: () => {
            undone = true;
            if (timerId !== undefined) {
              window.clearTimeout(timerId);
              timersRef.current.delete(timerId);
            }
            onUndo?.();
            toast.info('Action undone');
          },
        },
      });
    },
    []
  );

  return { triggerUndoToast };
}

const sessionUiCache = new Map<string, unknown>();

/**
 * Persists UI-only state (selected tab / athlete) across Back and dialog open/close
 * without modifying useAmsStore.ts.
 */
export function useNutritionUiState<T>(
  key: string,
  defaultValue: T
): [T, (next: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    if (sessionUiCache.has(key)) {
      return sessionUiCache.get(key) as T;
    }
    if (typeof window !== 'undefined') {
      try {
        const raw = window.sessionStorage.getItem(`ams_nutr_ui_${key}`);
        if (raw !== null) {
          const parsed = JSON.parse(raw) as T;
          sessionUiCache.set(key, parsed);
          return parsed;
        }
      } catch {
        // ignore storage errors
      }
    }
    return defaultValue;
  });

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        sessionUiCache.set(key, resolved);
        if (typeof window !== 'undefined') {
          try {
            window.sessionStorage.setItem(`ams_nutr_ui_${key}`, JSON.stringify(resolved));
          } catch {
            // ignore storage errors
          }
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, update];
}
