// P5: share results (preview → confirm, stop sharing), case notes with versions, shared goals,
// read-only Hooper and attendance (read INTO psychology; nothing flows out).
import { useState } from 'react';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { addDays, cn, formatDateCompact, parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import type { Athlete, CaseNote, ScreeningResult } from '../../types/ams';
import { InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Field, inputClass, PsychConfirmDialog, PsychStatusChip, SectionCard } from './PsychologyPrimitives';

/** Exactly what the athlete will see under "My results". */
function AthleteResultPreview({ plainWords, note }: { plainWords: string; note?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
      <p className="text-slate-900 dark:text-slate-100">{plainWords}</p>
      {note && <p className="mt-1 text-slate-700 dark:text-slate-200">{note}</p>}
    </div>
  );
}

export function PsychShareControls({ result, athlete }: { result: ScreeningResult; athlete: Athlete }) {
  const { psychology, psychShareResult, psychStopSharing } = useAmsStore();
  const active = psychology.releases.find((r) => r.resultId === result.id && !r.retractedAt);
  const stopped = psychology.releases.find((r) => r.resultId === result.id && r.retractedAt);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'write' | 'preview'>('write');
  const [plainWords, setPlainWords] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [stopOpen, setStopOpen] = useState(false);

  return (
    <div className="mt-2 space-y-1">
      {active ? (
        <div className="flex flex-wrap items-center gap-2">
          <PsychStatusChip kind="confirmed" label={`Shared ${formatDateCompact(active.at.slice(0, 10))}`} />
          <Button type="button" size="sm" variant="ghost" className="min-h-[44px]" onClick={() => setStopOpen(true)}>
            Stop sharing
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {stopped && <PsychStatusChip kind="no-data" label="Sharing stopped" />}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="min-h-[44px]"
            onClick={() => {
              setStep('write');
              setError('');
              setOpen(true);
            }}
          >
            Share with athlete
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          {step === 'write' ? (
            <>
              <DialogHeader>
                <DialogTitle>Share with {athlete.name}</DialogTitle>
                <DialogDescription>
                  Write it in plain words. The score, item answers and risk records are never shared.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <Field id={`share-${result.id}-words`} label="What the athlete reads" required helper='For example "Your answers suggest some stress lately".'>
                  <textarea
                    id={`share-${result.id}-words`}
                    rows={2}
                    maxLength={200}
                    className={cn(inputClass, 'py-2')}
                    value={plainWords}
                    onChange={(e) => setPlainWords(e.target.value)}
                  />
                </Field>
                <Field id={`share-${result.id}-note`} label="Note (optional)">
                  <textarea
                    id={`share-${result.id}-note`}
                    rows={2}
                    maxLength={300}
                    className={cn(inputClass, 'py-2')}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Field>
                {error && <InfoCallout word="Fix">{error}</InfoCallout>}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    className="min-h-[44px]"
                    onClick={() => {
                      if (!plainWords.trim()) return setError('Write what the athlete will read.');
                      setError('');
                      setStep('preview');
                    }}
                  >
                    Preview
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Share this with {athlete.name}?</DialogTitle>
                <DialogDescription>This is exactly what they will see under "My results".</DialogDescription>
              </DialogHeader>
              <AthleteResultPreview plainWords={plainWords.trim()} note={note.trim() || undefined} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setStep('write')}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="min-h-[44px]"
                  onClick={() => {
                    const res = psychShareResult({ resultId: result.id, plainWords, note });
                    if (!res.ok) {
                      setStep('write');
                      return setError(res.error ?? 'Could not share.');
                    }
                    setOpen(false);
                    setPlainWords('');
                    setNote('');
                    showActionToast(`Shared. Only ${athlete.name} can see it.`, false);
                  }}
                >
                  Share
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <PsychConfirmDialog
        open={stopOpen}
        onOpenChange={setStopOpen}
        title={`Stop sharing with ${athlete.name}?`}
        body='They will see "No longer shared" in its place. This is logged.'
        confirmLabel="Stop sharing"
        keepLabel="Keep shared"
        onConfirm={() => {
          if (!active) return;
          const res = psychStopSharing(active.id);
          setStopOpen(false);
          if (!res.ok) showErrorToast(res.error ?? 'Could not stop sharing.');
          else showActionToast(`Stopped. ${athlete.name} now sees "No longer shared".`, false);
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Case notes
// ---------------------------------------------------------------------------

export function PsychNotesSection({ athlete }: { athlete: Athlete }) {
  const { psychology } = useAmsStore();
  const [adding, setAdding] = useState(false);
  const notes = psychology.notes.filter((n) => n.athleteId === athlete.id);
  return (
    <SectionCard
      title="Case notes"
      action={
        !adding ? (
          <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setAdding(true)}>
            Add note
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-3">
        {adding && <NoteForm athlete={athlete} onDone={() => setAdding(false)} />}
        {notes.length === 0 && !adding ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">No notes yet. Only you can read notes.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {notes.map((n) => (
              <NoteRow key={n.id} note={n} athlete={athlete} />
            ))}
          </ul>
        )}
      </div>
    </SectionCard>
  );
}

function NoteRow({ note, athlete }: { note: CaseNote; athlete: Athlete }) {
  const { sessions, psychLogAccess } = useAmsStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const latest = note.versions[note.versions.length - 1];
  const session = sessions.find((s) => s.id === note.linkedSessionId);
  return (
    <li className="space-y-2 py-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium text-slate-900 dark:text-slate-100">
            Note · {latest.at.replace('T', ' ')}
            {note.versions.length > 1 && ` · version ${note.versions.length}`}
          </p>
          {session && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Linked to {session.title} ({formatDateCompact(session.date)})
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="min-h-[44px]"
            onClick={() => {
              if (!open) psychLogAccess(athlete.id, 'Note');
              setOpen((v) => !v);
            }}
          >
            {open ? 'Hide' : 'Open'}
          </Button>
          {open && !editing && (
            <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setEditing(true)}>
              Edit
            </Button>
          )}
        </div>
      </div>
      {open && !editing && (
        <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <p className="whitespace-pre-wrap text-slate-900 dark:text-slate-100">{latest.text}</p>
          {latest.presentingConcern && <p className="text-slate-700 dark:text-slate-200">Presenting concern: {latest.presentingConcern}</p>}
          {latest.plan && <p className="text-slate-700 dark:text-slate-200">Plan: {latest.plan}</p>}
          {latest.reviewOn && <p className="text-slate-700 dark:text-slate-200">Review on {formatDateCompact(latest.reviewOn)}</p>}
          {note.versions.length > 1 && (
            <details className="text-xs text-slate-700 dark:text-slate-200">
              <summary className="min-h-[44px] cursor-pointer py-2 font-medium">Version history ({note.versions.length})</summary>
              <ol className="space-y-2">
                {[...note.versions].reverse().map((v, i) => (
                  <li key={v.at + i} className="rounded border border-slate-200 p-2 dark:border-slate-800">
                    <p className="font-mono tabular-nums">
                      Version {note.versions.length - i} · {v.at.replace('T', ' ')}
                    </p>
                    <p className="whitespace-pre-wrap">{v.text}</p>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      )}
      {editing && <NoteForm athlete={athlete} note={note} onDone={() => setEditing(false)} />}
    </li>
  );
}

function NoteForm({ athlete, note, onDone }: { athlete: Athlete; note?: CaseNote; onDone: () => void }) {
  const { sessions, psychSaveNote } = useAmsStore();
  const latest = note?.versions[note.versions.length - 1];
  const [text, setText] = useState(latest?.text ?? '');
  const [concern, setConcern] = useState(latest?.presentingConcern ?? '');
  const [plan, setPlan] = useState(latest?.plan ?? '');
  const [reviewOn, setReviewOn] = useState(latest?.reviewOn ?? '');
  const [linked, setLinked] = useState(note?.linkedSessionId ?? '');
  const [error, setError] = useState('');
  const privateSessions = sessions.filter((s) => s.type === 'Psychology' && s.athleteIds.includes(athlete.id));
  const id = note?.id ?? 'new';
  return (
    <form
      className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-2 dark:border-slate-800"
      onSubmit={(e) => {
        e.preventDefault();
        const res = psychSaveNote({
          noteId: note?.id,
          athleteId: athlete.id,
          text,
          presentingConcern: concern,
          plan,
          reviewOn,
          linkedSessionId: linked,
        });
        if (!res.ok) return setError(res.error ?? 'Could not save.');
        onDone();
        showActionToast(note ? 'New version saved. Only you can read notes.' : 'Note saved. Only you can read notes.', false);
      }}
    >
      <div className="sm:col-span-2">
        <Field id={`note-${id}-text`} label="Note" required>
          <textarea id={`note-${id}-text`} rows={4} className={cn(inputClass, 'py-2')} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </div>
      <Field id={`note-${id}-concern`} label="Presenting concern (optional)">
        <input id={`note-${id}-concern`} className={inputClass} value={concern} onChange={(e) => setConcern(e.target.value)} />
      </Field>
      <Field id={`note-${id}-plan`} label="Plan (optional)">
        <input id={`note-${id}-plan`} className={inputClass} value={plan} onChange={(e) => setPlan(e.target.value)} />
      </Field>
      <Field id={`note-${id}-review`} label="Review date (optional)">
        <input id={`note-${id}-review`} type="date" className={inputClass} value={reviewOn} onChange={(e) => setReviewOn(e.target.value)} />
      </Field>
      <Field id={`note-${id}-session`} label="Private session (optional)">
        <select id={`note-${id}-session`} className={inputClass} value={linked} onChange={(e) => setLinked(e.target.value)}>
          <option value="">Not linked</option>
          {privateSessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title} ({formatDateCompact(s.date)})
            </option>
          ))}
        </select>
      </Field>
      {error && <p className="font-medium text-slate-900 sm:col-span-2 dark:text-slate-100">Fix: {error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="button" variant="outline" className="min-h-[44px]" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" className="min-h-[44px]">
          {note ? 'Save new version' : 'Save note'}
        </Button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Shared goals
// ---------------------------------------------------------------------------

export function PsychGoalsSection({ athlete }: { athlete: Athlete }) {
  const { psychology, psychPublishGoal, psychWithdrawGoal } = useAmsStore();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const goals = psychology.goals.filter((g) => g.athleteId === athlete.id);
  return (
    <SectionCard title="Shared goals">
      <div className="space-y-3 text-sm">
        <p className="text-slate-700 dark:text-slate-200">
          {athlete.name} and their coach see shared goals. Never write anything clinical here.
        </p>
        {goals.length > 0 && (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {goals.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className={cn('text-slate-900 dark:text-slate-100', g.withdrawnAt && 'line-through opacity-70')}>{g.text}</span>
                {g.withdrawnAt ? (
                  <PsychStatusChip kind="no-data" label="Withdrawn" />
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="min-h-[44px]"
                    onClick={() => {
                      const res = psychWithdrawGoal(g.id);
                      if (!res.ok) showErrorToast(res.error ?? 'Could not withdraw.');
                      else showActionToast(`Goal withdrawn. ${athlete.name} and their coach no longer see it.`, false);
                    }}
                  >
                    Withdraw
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const res = psychPublishGoal(athlete.id, text);
            if (!res.ok) return setError(res.error ?? 'Could not share.');
            setText('');
            setError('');
            showActionToast(
              `Shared. ${athlete.name} and their coach can see it.`,
              false
            );
          }}
        >
          <div className="min-w-0 flex-1">
            <Field id={`goal-${athlete.id}`} label="New goal">
              <input id={`goal-${athlete.id}`} maxLength={120} className={inputClass} value={text} onChange={(e) => setText(e.target.value)} />
            </Field>
          </div>
          <Button type="submit" variant="outline" className="min-h-[44px]">
            Share goal
          </Button>
        </form>
        {error && <p className="font-medium text-slate-900 dark:text-slate-100">Fix: {error}</p>}
      </div>
    </SectionCard>
  );
}

// ---------------------------------------------------------------------------
// Read-only Hooper and attendance
// ---------------------------------------------------------------------------

export function PsychReadOnlyWellness({ athlete }: { athlete: Athlete }) {
  const { hooperEntries, sessions, demoClock } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const since14 = addDays(today, -13);
  const since30 = addDays(today, -29);
  const hooper = hooperEntries
    .filter((h) => h.athleteId === athlete.id && h.date >= since14 && h.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const marked = sessions
    .filter((s) => s.date >= since30 && s.date <= today && s.type !== 'Psychology')
    .map((s) => s.attendance?.[athlete.id])
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const present = marked.filter((r) => r.status === 'Present').length;
  return (
    <SectionCard title="Wellness and attendance (read only)">
      <div className="space-y-2 text-sm">
        {hooper.length === 0 ? (
          <p className="text-slate-600 dark:text-slate-300">No Hooper entries in the last 14 days.</p>
        ) : (
          <div>
            <p className="font-medium text-slate-900 dark:text-slate-100">Hooper total, last 14 days (lower is better)</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {hooper.map((h) => (
                <li key={h.id} className="rounded border border-slate-200 px-2 py-1 font-mono text-xs tabular-nums dark:border-slate-800">
                  {formatDateCompact(h.date)}: {h.sleep + h.stress + h.fatigue + h.soreness}
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-slate-800 dark:text-slate-100">
          Attendance, last 30 days: {marked.length ? `${present} of ${marked.length} sessions present` : 'no marked sessions'}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300">Read into psychology only. Nothing here is sent out.</p>
      </div>
    </SectionCard>
  );
}
