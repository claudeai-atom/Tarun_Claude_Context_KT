// Admin counts (§6.9): per centre and roster, counts only. Any group under 5 shows "Hidden (small group)".
import { Download } from 'lucide-react';
import { adminCounts, PSYCH_COUNT_COLUMNS, type PsychCountsRow } from '../../lib/psychologyRules';
import { showActionToast } from '../../lib/toast';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import { Button } from '../ui/button';
import { SectionCard } from './PsychologyPrimitives';

function toCsv(centreName: string, rows: PsychCountsRow[], today: string): string {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const header = ['Group', ...PSYCH_COUNT_COLUMNS.map((c) => c.label)];
  const lines = rows.map((r) => [r.label, ...PSYCH_COUNT_COLUMNS.map((c) => String(r[c.key]))]);
  return [
    `Psychology counts for Regional Director,${esc(centreName)},${today}`,
    'Counts only. Groups under 5 are hidden. No names, scores or bands.',
    header.map(esc).join(','),
    ...lines.map((l) => l.map(esc).join(',')),
  ].join('\n');
}

export function AdminPsychCountsTab({ centreId }: { centreId: string }) {
  const { centres, psychology, rosters, athletes, sessions, demoClock } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const centre = centres.find((c) => c.id === centreId);
  if (!centre) return null;
  const { centre: centreRow, rosters: rows } = adminCounts(centre, psychology, rosters, athletes, sessions, today);
  const all = [centreRow, ...rows];

  return (
    <SectionCard
      title="Counts"
      action={
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px]"
          onClick={() => {
            const blob = new Blob([toCsv(centre.name, all, today)], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `psychology-counts-${centre.id}-${today}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            showActionToast('Export downloaded. It holds counts only, with small groups hidden.', false);
          }}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export for Regional Director
        </Button>
      }
    >
      <p className="mb-3 text-sm text-slate-700 dark:text-slate-200">
        Counts only. No names, scores or bands. Any group under 5 shows "Hidden (small group)". Declined and Not
        completed are counted separately.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
              <th scope="col" className="py-2 pr-3 font-semibold">Group</th>
              {PSYCH_COUNT_COLUMNS.map((c) => (
                <th key={c.key} scope="col" className="py-2 pr-3 font-semibold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {all.map((r, i) => (
              <tr key={r.key} className={i === 0 ? 'border-b-2 border-slate-200 font-medium dark:border-slate-700' : 'border-b border-slate-100 dark:border-slate-800'}>
                <th scope="row" className="py-2 pr-3 font-medium text-slate-900 dark:text-slate-100">
                  {r.label}
                </th>
                {PSYCH_COUNT_COLUMNS.map((c) => (
                  <td key={c.key} className="py-2 pr-3 font-mono tabular-nums text-slate-800 dark:text-slate-100">
                    {String(r[c.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
