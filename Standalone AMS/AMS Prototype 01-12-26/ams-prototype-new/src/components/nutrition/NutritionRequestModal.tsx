import { Apple, Info } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import {
  canCoachSeeAthleteForRequest,
  getActiveAssignmentsForAthlete,
  getOpenRequestForAthlete,
} from '../../lib/nutritionRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import {
  NUTRITION_REQUEST_REASONS,
  type Athlete,
  type NutritionRequestReason,
} from '../../types/ams';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { NutritionStatusChip } from './NutritionPrimitives';

export function NutritionRequestModal({
  open,
  onClose,
  fixedAthlete,
  eligibleAthletes,
}: {
  open: boolean;
  onClose: () => void;
  fixedAthlete?: Athlete | null;
  eligibleAthletes?: Athlete[];
}) {
  const {
    activeRole,
    demoClock,
    athletes,
    rosters,
    nutritionAssignments,
    nutritionRequests,
    submitNutritionRequest,
  } = useAmsStore();

  const { date: today } = parseClock(demoClock);
  const candidateAthletes =
    eligibleAthletes ??
    athletes.filter(
      (a) =>
        a.status !== 'Deactivated' &&
        getActiveAssignmentsForAthlete(a, nutritionAssignments, rosters, today).length === 0
    );

  const [athleteId, setAthleteId] = useState(fixedAthlete?.id ?? '');
  const [reason, setReason] = useState<NutritionRequestReason>(NUTRITION_REQUEST_REASONS[0]);
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fieldId = useId();

  useEffect(() => {
    if (open) {
      setAthleteId(fixedAthlete?.id ?? candidateAthletes[0]?.id ?? '');
      setReason(NUTRITION_REQUEST_REASONS[0]);
      setNote('');
      setErrorMsg('');
    }
  }, [open, fixedAthlete?.id]);

  const selectedAth =
    fixedAthlete ?? candidateAthletes.find((a) => a.id === athleteId) ?? null;
  const openReq = selectedAth
    ? getOpenRequestForAthlete(selectedAth.id, nutritionRequests)
    : undefined;
  // 08f: no athlete agreement step, so there is no "declined" cool-down any more.

  // Display only: why "Send request" is disabled (same conditions as the disabled prop).
  const sendDisabledReason = !selectedAth
    ? 'Select an athlete.'
    : openReq
    ? 'A request is already open for this athlete.'
    : '';

  const handleSubmit = () => {
    setErrorMsg('');
    if (!selectedAth) {
      setErrorMsg('Select an athlete.');
      return;
    }
    if (openReq) {
      setErrorMsg('A request is already open for this athlete.');
      return;
    }
    if (note.length > 200) {
      setErrorMsg('Note must be 200 characters or fewer.');
      return;
    }
    const res = submitNutritionRequest({
      athleteId: selectedAth.id,
      reason,
      note,
    });
    if (!res.ok) {
      const msg = res.error ?? 'Could not submit request.';
      setErrorMsg(msg);
      showErrorToast(msg);
      return;
    }
    showActionToast(
      activeRole === 'Coach'
        ? 'Support request sent. Athlete notified to review.'
        : 'Nutrition support request sent.', false
    );
    onClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent className="max-w-md w-[calc(100vw-24px)] rounded-xl">
        <DialogHeader>
          <DialogTitle>Request nutrition support</DialogTitle>
          <DialogDescription>
            {activeRole === 'Coach'
              ? 'Send a request for one athlete on your roster. Nothing is shared until the athlete agrees.'
              : 'Send a request to your centre for nutrition support.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Required fields are marked *
          </p>
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-slate-300 bg-slate-100 p-2.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {errorMsg}
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor={`${fieldId}-who`} className="font-medium block">
              Who
            </label>
            {fixedAthlete || activeRole === 'Athlete' ? (
              <div id={`${fieldId}-who`} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100">
                {selectedAth?.name ?? 'Athlete'}
              </div>
            ) : (
              <select
                id={`${fieldId}-who`}
                value={athleteId}
                onChange={(e) => {
                  setAthleteId(e.target.value);
                  setErrorMsg('');
                }}
                className="min-h-[48px] md:min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {candidateAthletes.length === 0 ? (
                  <option value="">No unassigned roster athletes available</option>
                ) : (
                  candidateAthletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))
                )}
              </select>
            )}
          </div>

          {openReq && (
            <div className="flex items-start gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 p-2.5 text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-200">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>A request is already open for this athlete.</span>
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor={`${fieldId}-reason`} className="font-medium block">
              Reason *
            </label>
            <select
              id={`${fieldId}-reason`}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value as NutritionRequestReason)}
              className="min-h-[48px] md:min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {NUTRITION_REQUEST_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${fieldId}-note`} className="font-medium">
                Optional note
              </label>
              <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                {note.length} / 200
              </span>
            </div>
            <textarea
              id={`${fieldId}-note`}
              aria-describedby={`${fieldId}-note-help`}
              rows={3}
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 200))}
              placeholder="Practical schedule or dietary context..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <p id={`${fieldId}-note-help`} className="text-xs text-slate-600 dark:text-slate-300">
              No medical details here
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            {sendDisabledReason && (
              <p className="text-xs text-slate-600 dark:text-slate-300 sm:mr-auto">
                {sendDisabledReason}
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              className="min-h-[48px] md:min-h-[44px] w-full sm:w-auto"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="min-h-[48px] md:min-h-[44px] w-full sm:w-auto"
              disabled={!selectedAth || Boolean(openReq) }
              onClick={handleSubmit}
            >
              Send request
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Coach-only control shown on an own-roster athlete's row or profile.
 * Hidden once a Nutritionist is assigned to that athlete.
 * Coach sees ONLY request status (Waiting, Assigned, Not taken forward, Already covered) — never nutrition details.
 */
export function CoachNutritionRequestControl({
  athlete,
  compact = false,
}: {
  athlete: Athlete;
  compact?: boolean;
}) {
  const {
    activeRole,
    activeUserId,
    demoClock,
    rosters,
    nutritionAssignments,
    nutritionRequests,
    recordNutritionAccess,
  } = useAmsStore();

  const [open, setOpen] = useState(false);

  if (activeRole !== 'Coach') return null;
  if (!canCoachSeeAthleteForRequest(athlete, activeUserId, rosters)) return null;

  const { date: today } = parseClock(demoClock);
  const isAssigned =
    getActiveAssignmentsForAthlete(athlete, nutritionAssignments, rosters, today).length > 0;

  const latestReq = [...nutritionRequests]
    .filter((r) => r.athleteId === athlete.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  const openReq = getOpenRequestForAthlete(athlete.id, nutritionRequests);

  // Rule N3: Request nutrition support button hidden once assigned; requester still sees request status
  if (isAssigned && !latestReq) return null;

  return (
    <>
      <div className="inline-flex flex-wrap items-center gap-1.5">
        {latestReq && (
          <NutritionStatusChip
            kind={latestReq.status === 'Assigned' ? 'confirmed' : 'waiting'}
            label={latestReq.status}
          />
        )}
        {!isAssigned && !openReq && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={
              compact
                ? 'min-h-[44px] text-xs'
                : 'min-h-[48px] md:min-h-[44px]'
            }
            onClick={() => {
              recordNutritionAccess('Opened nutrition support request dialog', athlete.id);
              setOpen(true);
            }}
          >
            <Apple className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Request nutrition support</span>
          </Button>
        )}
      </div>

      <NutritionRequestModal
        open={open}
        onClose={() => setOpen(false)}
        fixedAthlete={athlete}
      />
    </>
  );
}
