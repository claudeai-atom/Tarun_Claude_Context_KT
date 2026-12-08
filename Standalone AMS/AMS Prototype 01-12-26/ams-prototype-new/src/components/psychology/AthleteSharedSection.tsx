import { useAmsStore } from '../../store/useAmsStore';
import { SectionCard } from './PsychologyPrimitives';

/** "From your psychologist": released results and shared goals. */
export function AthleteSharedSection({ athleteId }: { athleteId: string }) {
  const { psychology } = useAmsStore();
  const releases = psychology.releases.filter((r) => r.athleteId === athleteId);
  const goals = psychology.goals.filter((g) => g.athleteId === athleteId && !g.withdrawnAt);
  const empty = releases.length === 0 && goals.length === 0;
  return (
    <SectionCard title="From your psychologist">
      {empty ? (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Nothing shared yet. Your psychologist decides what to share with you.
        </p>
      ) : (
        <div className="space-y-4">
          {releases.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">My results</h3>
              <ul className="space-y-2">
                {releases.map((r) => (
                  <li key={r.id} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
                    {r.retractedAt ? (
                      <span className="text-slate-600 dark:text-slate-300">No longer shared</span>
                    ) : (
                      <>
                        <p className="text-slate-900 dark:text-slate-100">{r.plainWords}</p>
                        {r.note && <p className="mt-1 text-slate-700 dark:text-slate-200">{r.note}</p>}
                        <p className="mt-1 font-mono text-xs text-slate-600 dark:text-slate-300">{r.at.slice(0, 10)}</p>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {goals.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">Goals</h3>
              <ul className="space-y-2">
                {goals.map((g) => (
                  <li key={g.id} className="rounded-lg border border-slate-200 p-3 text-sm text-slate-900 dark:border-slate-800 dark:text-slate-100">
                    {g.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </SectionCard>
  );
}
