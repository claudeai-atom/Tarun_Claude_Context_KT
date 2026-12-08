import { useMemo, useState, type ReactNode } from 'react';
import {
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  type LabelProps,
} from 'recharts';
import {
  formatResultValue,
  formatShortMonDate,
  getAnthropometryGroup,
  getAthletePublishedResults,
  getResultDate,
} from '../../lib/libraryRules';
import { getAthleteAvailabilityOnDate } from '../../lib/nutritionRules';
import { addDays, formatDateCompact } from '../../lib/utils';
import type {
  Athlete,
  AvailabilityStatus,
  HooperEntry,
  LibraryTest,
  MedicalCase,
  NutritionCheckup,
  TestResult,
  TrainingSession,
} from '../../types/ams';
import { ChartCard } from '../library/LibraryPrimitives';
import { ShowAllList, StatTile } from './NutritionPrimitives';

// Existing hues kept; series are told apart by line style + a direct label, never hue alone.
const SERIES_STYLE = {
  solid: { stroke: '#4f46e5', dash: undefined as string | undefined },
  dashed: { stroke: '#0284c7', dash: '6 4' },
  dotted: { stroke: '#64748b', dash: '2 3' },
} as const;

const AXIS_TICK = { fontSize: 12, fill: '#475569' };
const AXIS_LABEL_STYLE = { fontSize: 12, fill: '#475569' };

/** Direct label drawn only beside the last point of a line (series name). */
function lastPointLabel(name: string, lastIndex: number, color: string, dy = 0) {
  return function LastPointLabel(props: LabelProps) {
    if (props.index !== lastIndex) return <g />;
    const x = Number(props.x ?? 0);
    const y = Number(props.y ?? 0);
    return (
      <text x={x + 8} y={y + dy} dy={4} fontSize={12} fontWeight={600} fill={color}>
        {name}
      </text>
    );
  };
}

/** Shown in place of a line when there are fewer points than the minimum. */
function NotEnoughDataFallback({
  latestValue,
  latestDate,
  message,
  extra,
}: {
  latestValue?: ReactNode;
  latestDate?: string;
  message: string;
  extra?: string;
}) {
  return (
    <div className="space-y-2">
      {latestValue !== undefined && latestDate && (
        <StatTile value={latestValue} label={`Latest, ${latestDate}`} />
      )}
      <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
      {extra && <p className="text-xs text-slate-600 dark:text-slate-300">{extra}</p>}
    </div>
  );
}

/** Plain list-style table: header row + first 8 rows, then "Show all (n)". */
function TrendTable<T>({
  columns,
  rows,
  rowKey,
  renderCells,
}: {
  columns: { label: string; align?: 'right' }[];
  rows: T[];
  rowKey: (row: T) => string;
  renderCells: (row: T) => ReactNode[];
}) {
  const gridStyle = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` };
  return (
    <div className="text-sm">
      <div
        className="grid gap-2 border-b border-slate-200 pb-1.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-300"
        style={gridStyle}
      >
        {columns.map((c) => (
          <div key={c.label} className={c.align === 'right' ? 'text-right' : undefined}>
            {c.label}
          </div>
        ))}
      </div>
      <ShowAllList
        items={rows}
        renderItem={(row) => (
          <div
            key={rowKey(row)}
            className="grid gap-2 border-b border-slate-100 py-1.5 dark:border-slate-800"
            style={gridStyle}
          >
            {renderCells(row).map((cell, i) => (
              <div
                key={columns[i]?.label ?? i}
                className={`min-w-0 break-words ${columns[i]?.align === 'right' ? 'text-right' : ''}`}
              >
                {cell}
              </div>
            ))}
          </div>
        )}
      />
    </div>
  );
}

export function NutritionTrendsRow({
  athlete,
  today,
  hooperEntries,
  publicSessions,
  cases,
  testResults,
  libraryTests,
  checkups,
}: {
  athlete: Athlete;
  today: string;
  hooperEntries: HooperEntry[];
  publicSessions: TrainingSession[];
  cases: MedicalCase[];
  testResults: TestResult[];
  libraryTests: LibraryTest[];
  checkups: NutritionCheckup[];
}) {
  // 1. Hooper trend (last 14 days, 3 lines <= 3 lines, >= 4 points required for LineChart)
  const hooperPoints = useMemo(() => {
    const cutoff = addDays(today, -13);
    return hooperEntries
      .filter((h) => h.athleteId === athlete.id && h.date >= cutoff && h.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((h) => ({
        date: h.date,
        label: h.date.slice(5),
        Sleep: h.sleep,
        Fatigue: h.fatigue,
        Soreness: h.soreness,
        Stress: h.stress,
      }));
  }, [hooperEntries, athlete.id, today]);

  // 2. Session load trend ("Load, not calories", 1 line, >= 4 points required)
  const loadPoints = useMemo(() => {
    const cutoff = addDays(today, -27);
    const byDate = new Map<string, { totalLoad: number; count: number }>();
    publicSessions
      .filter(
        (s) =>
          s.date >= cutoff &&
          s.date <= today &&
          s.athleteIds.includes(athlete.id) &&
          !s.attendance[athlete.id]?.addedInError &&
          s.explicitState !== 'Cancelled' &&
          s.outcome !== 'Not Conducted'
      )
      .forEach((s) => {
        const rec = s.attendance[athlete.id];
        if (!rec || rec.status !== 'Present' || typeof rec.rpe !== 'number') return;
        const [sh, sm] = s.startTime.split(':').map(Number);
        const [eh, em] = s.endTime.split(':').map(Number);
        const defaultMins = Math.max(0, eh * 60 + em - (sh * 60 + sm));
        const mins = rec.minutesOverride ?? defaultMins;
        const load = Math.round(rec.rpe * mins);
        const cur = byDate.get(s.date) ?? { totalLoad: 0, count: 0 };
        byDate.set(s.date, { totalLoad: cur.totalLoad + load, count: cur.count + 1 });
      });

    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, info]) => ({
        date,
        label: date.slice(5),
        Load: info.totalLoad,
        sessions: info.count,
      }));
  }, [publicSessions, athlete.id, today]);

  // 3. Availability trend (last 10 days, 1 line, no clinical diagnosis)
  const availabilityPoints = useMemo(() => {
    const scoreOf = (status: AvailabilityStatus) =>
      status === 'Fit' ? 2 : status === 'Restricted' ? 1 : 0;

    return Array.from({ length: 10 }, (_, idx) => {
      const date = addDays(today, idx - 9);
      const st = getAthleteAvailabilityOnDate(athlete, cases, date);
      return {
        date,
        label: date.slice(5),
        status: st,
        Score: scoreOf(st),
      };
    });
  }, [athlete, cases, today]);

  // 4. Published anthropometry (from Sports Science Library, read-only)
  const anthroSeriesList = useMemo(() => {
    const published = getAthletePublishedResults(athlete.id, testResults);
    const byTest = new Map<string, TestResult[]>();
    published.forEach((r) => {
      const t = libraryTests.find((x) => x.id === r.testId);
      if (!t || !getAnthropometryGroup(t)) return;
      const arr = byTest.get(t.id) ?? [];
      arr.push(r);
      byTest.set(t.id, arr);
    });
    return Array.from(byTest.entries()).map(([testId, list]) => {
      const test = libraryTests.find((t) => t.id === testId)!;
      const sorted = [...list].sort((a, b) => getResultDate(a).localeCompare(getResultDate(b)));
      return {
        test,
        points: sorted.map((r) => ({
          id: r.id,
          date: getResultDate(r),
          label: formatShortMonDate(getResultDate(r)),
          value: typeof r.finalValue === 'number' ? r.finalValue : null,
          formatted: formatResultValue(r.finalValue, test),
          method: test.bodyMeasureMethod ?? r.method ?? test.methodBrief ?? 'Standard method',
        })),
      };
    });
  }, [athlete.id, testResults, libraryTests]);

  const [selectedAnthroId, setSelectedAnthroId] = useState<string>('');
  const activeAnthro =
    anthroSeriesList.find((s) => s.test.id === selectedAnthroId) ?? anthroSeriesList[0];

  // 5. Goals from Nutrition check-ups
  const latestCheckupWithGoals = useMemo(() => {
    return checkups
      .filter((c) => c.athleteId === athlete.id && c.output.goals.length > 0)
      .sort((a, b) => b.lastSavedAt.localeCompare(a.lastSavedAt))[0];
  }, [checkups, athlete.id]);

  const goalPoints = useMemo(() => {
    if (!latestCheckupWithGoals) return [];
    return latestCheckupWithGoals.output.goals.map((g, idx) => ({
      index: idx + 1,
      label: `G${idx + 1}`,
      description: g.description,
      measure: g.measure,
      targetDate: g.targetDate,
    }));
  }, [latestCheckupWithGoals]);

  const latestHooper = hooperPoints[hooperPoints.length - 1];
  const latestLoad = loadPoints[loadPoints.length - 1];
  const currentAvail = availabilityPoints[availabilityPoints.length - 1];
  const latestAnthroPoint = activeAnthro?.points[activeAnthro.points.length - 1];

  const hooperLast = hooperPoints.length - 1;
  const loadLast = loadPoints.length - 1;
  const availLast = availabilityPoints.length - 1;
  const fitDays = availabilityPoints.filter((p) => p.status === 'Fit').length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Nutrition trends
        </h3>
        <span className="text-xs text-slate-600 dark:text-slate-300">
          Separate monitoring trends with source and date · No combined score
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. Hooper trend */}
        <ChartCard
          title="Morning Check (Hooper)"
          subtitle="Source: Morning Check · 1–7 scale, higher = greater strain"
          summary={
            !latestHooper
              ? 'No Morning Check entries in the last 14 days.'
              : `Latest Sleep ${latestHooper.Sleep}, Fatigue ${latestHooper.Fatigue}, Soreness ${latestHooper.Soreness} on ${formatDateCompact(latestHooper.date)}; ${hooperPoints.length} entries in 14 days.`
          }
          chartSlot={
            hooperPoints.length < 4 ? (
              <NotEnoughDataFallback
                latestValue={
                  latestHooper
                    ? `Sleep ${latestHooper.Sleep} · Fatigue ${latestHooper.Fatigue} · Soreness ${latestHooper.Soreness}`
                    : undefined
                }
                latestDate={latestHooper ? formatDateCompact(latestHooper.date) : undefined}
                message="Not enough data (at least 4 entries needed for a trend line)"
              />
            ) : (
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={hooperPoints}
                    accessibilityLayer
                    margin={{ top: 12, right: 72, bottom: 20, left: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="label"
                      tick={AXIS_TICK}
                      label={{ value: 'Date (MM-DD)', position: 'insideBottom', offset: -12, style: AXIS_LABEL_STYLE }}
                    />
                    <YAxis
                      domain={[1, 7]}
                      tick={AXIS_TICK}
                      width={44}
                      label={{ value: 'Score (1–7)', angle: -90, position: 'insideLeft', style: AXIS_LABEL_STYLE }}
                    />
                    <RechartsTooltip />
                    <Line
                      type="monotone"
                      dataKey="Sleep"
                      stroke={SERIES_STYLE.solid.stroke}
                      strokeWidth={2}
                      isAnimationActive={false}
                    >
                      <LabelList content={lastPointLabel('Sleep', hooperLast, SERIES_STYLE.solid.stroke, -10)} />
                    </Line>
                    <Line
                      type="monotone"
                      dataKey="Fatigue"
                      stroke={SERIES_STYLE.dashed.stroke}
                      strokeDasharray={SERIES_STYLE.dashed.dash}
                      strokeWidth={2}
                      isAnimationActive={false}
                    >
                      <LabelList content={lastPointLabel('Fatigue', hooperLast, SERIES_STYLE.dashed.stroke, 2)} />
                    </Line>
                    <Line
                      type="monotone"
                      dataKey="Soreness"
                      stroke={SERIES_STYLE.dotted.stroke}
                      strokeDasharray={SERIES_STYLE.dotted.dash}
                      strokeWidth={2}
                      isAnimationActive={false}
                    >
                      <LabelList content={lastPointLabel('Soreness', hooperLast, SERIES_STYLE.dotted.stroke, 14)} />
                    </Line>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )
          }
          tableSlot={
            hooperPoints.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-600 dark:text-slate-300">Not enough data</p>
            ) : (
              <TrendTable
                columns={[
                  { label: 'Date' },
                  { label: 'Sleep', align: 'right' },
                  { label: 'Fatigue', align: 'right' },
                  { label: 'Soreness', align: 'right' },
                ]}
                rows={[...hooperPoints].reverse()}
                rowKey={(row) => row.date}
                renderCells={(row) => [
                  <span className="font-mono tabular-nums">{row.date}</span>,
                  <span className="font-mono tabular-nums">{row.Sleep}</span>,
                  <span className="font-mono tabular-nums">{row.Fatigue}</span>,
                  <span className="font-mono tabular-nums">{row.Soreness}</span>,
                ]}
              />
            )
          }
        />

        {/* 2. Session load trend ("Load, not calories") */}
        <ChartCard
          title="Session load"
          subtitle="Load, not calories"
          summary={
            !latestLoad
              ? 'No rated public sessions recorded in the last 28 days.'
              : `Latest Load ${latestLoad.Load} AU on ${formatDateCompact(latestLoad.date)}; ${loadPoints.length} training days with staff-rated effort × minutes (public sessions) in 28 days.`
          }
          chartSlot={
            loadPoints.length < 4 ? (
              <NotEnoughDataFallback
                latestValue={latestLoad ? `${latestLoad.Load} AU` : undefined}
                latestDate={latestLoad ? formatDateCompact(latestLoad.date) : undefined}
                message="Not enough data (at least 4 session days needed for a trend line)"
              />
            ) : (
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={loadPoints}
                    accessibilityLayer
                    margin={{ top: 12, right: 72, bottom: 20, left: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="label"
                      tick={AXIS_TICK}
                      label={{ value: 'Date (MM-DD)', position: 'insideBottom', offset: -12, style: AXIS_LABEL_STYLE }}
                    />
                    <YAxis
                      tick={AXIS_TICK}
                      width={52}
                      label={{ value: 'Load (AU)', angle: -90, position: 'insideLeft', style: AXIS_LABEL_STYLE }}
                    />
                    <RechartsTooltip />
                    <Line
                      type="monotone"
                      dataKey="Load"
                      name="Load (AU)"
                      stroke={SERIES_STYLE.solid.stroke}
                      strokeWidth={2}
                      isAnimationActive={false}
                    >
                      <LabelList content={lastPointLabel('Load', loadLast, SERIES_STYLE.solid.stroke)} />
                    </Line>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )
          }
          tableSlot={
            loadPoints.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-600 dark:text-slate-300">Not enough data</p>
            ) : (
              <TrendTable
                columns={[
                  { label: 'Date' },
                  { label: 'Sessions', align: 'right' },
                  { label: 'Load (AU)', align: 'right' },
                ]}
                rows={[...loadPoints].reverse()}
                rowKey={(row) => row.date}
                renderCells={(row) => [
                  <span className="font-mono tabular-nums">{row.date}</span>,
                  <span className="font-mono tabular-nums">{row.sessions}</span>,
                  <span className="font-mono tabular-nums">{row.Load} AU</span>,
                ]}
              />
            )
          }
        />

        {/* 3. Availability trend */}
        <ChartCard
          title="Training availability"
          subtitle="Source: Availability · last 10 days"
          summary={`Current status: ${currentAvail?.status ?? 'Fit'} on ${formatDateCompact(today)}; Fit on ${fitDays} of ${availabilityPoints.length} days (2 = Fit, 1 = Restricted, 0 = Unfit).`}
          chartSlot={
            availabilityPoints.length < 4 ? (
              <NotEnoughDataFallback
                latestValue={currentAvail?.status}
                latestDate={currentAvail ? formatDateCompact(currentAvail.date) : undefined}
                message="Not enough data"
              />
            ) : (
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={availabilityPoints}
                    accessibilityLayer
                    margin={{ top: 12, right: 96, bottom: 20, left: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="label"
                      tick={AXIS_TICK}
                      label={{ value: 'Date (MM-DD)', position: 'insideBottom', offset: -12, style: AXIS_LABEL_STYLE }}
                    />
                    <YAxis
                      domain={[0, 2]}
                      ticks={[0, 1, 2]}
                      tickFormatter={(v) => (v === 2 ? 'Fit' : v === 1 ? 'Restr' : 'Unfit')}
                      tick={AXIS_TICK}
                      width={52}
                    />
                    <RechartsTooltip
                      formatter={(val) =>
                        Number(val) === 2
                          ? 'Fit'
                          : Number(val) === 1
                          ? 'Restricted'
                          : 'Unfit'
                      }
                    />
                    <Line
                      type="stepAfter"
                      dataKey="Score"
                      name="Availability"
                      stroke="#475569"
                      strokeWidth={2}
                      isAnimationActive={false}
                    >
                      <LabelList content={lastPointLabel('Availability', availLast, '#475569')} />
                    </Line>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )
          }
          tableSlot={
            <TrendTable
              columns={[{ label: 'Date' }, { label: 'Status' }]}
              rows={[...availabilityPoints].reverse()}
              rowKey={(row) => row.date}
              renderCells={(row) => [
                <span className="font-mono tabular-nums">{row.date}</span>,
                <span>{row.status}</span>,
              ]}
            />
          }
        />

        {/* 4. Published Anthropometry */}
        <ChartCard
          title="Published anthropometry"
          subtitle="Source: Sports Science Library"
          headerExtra={
            anthroSeriesList.length > 1 ? (
              <select
                aria-label="Select anthropometry measure"
                value={activeAnthro?.test.id ?? ''}
                onChange={(e) => setSelectedAnthroId(e.target.value)}
                className="min-h-[48px] md:min-h-[44px] max-w-full rounded-lg border border-slate-200 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {anthroSeriesList.map((s) => (
                  <option key={s.test.id} value={s.test.id}>
                    {s.test.name}
                  </option>
                ))}
              </select>
            ) : null
          }
          summary={
            !activeAnthro
              ? 'Not published — no published body measures in Sports Science Library.'
              : `Latest: ${latestAnthroPoint?.formatted ?? '—'} on ${latestAnthroPoint?.label} (${latestAnthroPoint?.method}); ${activeAnthro.points.length} published result${activeAnthro.points.length === 1 ? '' : 's'}.`
          }
          chartSlot={
            !activeAnthro ? (
              <p className="py-6 text-center text-sm text-slate-600 dark:text-slate-300">Not published</p>
            ) : activeAnthro.points.length < 4 ? (
              <NotEnoughDataFallback
                latestValue={latestAnthroPoint?.formatted}
                latestDate={latestAnthroPoint?.label}
                message={`Not enough data for line chart (${activeAnthro.points.length} published result${
                  activeAnthro.points.length === 1 ? '' : 's'
                }; 4 needed)`}
                extra="Switch to Table view to see all published values, dates, and methods."
              />
            ) : (
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={activeAnthro.points}
                    accessibilityLayer
                    margin={{ top: 12, right: 24, bottom: 20, left: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="label"
                      tick={AXIS_TICK}
                      label={{ value: 'Date', position: 'insideBottom', offset: -12, style: AXIS_LABEL_STYLE }}
                    />
                    <YAxis
                      tick={AXIS_TICK}
                      width={52}
                      label={{
                        value: activeAnthro.test.unit,
                        angle: -90,
                        position: 'insideLeft',
                        style: AXIS_LABEL_STYLE,
                      }}
                    />
                    <RechartsTooltip />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name={`${activeAnthro.test.name} (${activeAnthro.test.unit})`}
                      stroke={SERIES_STYLE.solid.stroke}
                      strokeWidth={2}
                      connectNulls
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )
          }
          tableSlot={
            !activeAnthro ? (
              <p className="py-6 text-center text-sm text-slate-600 dark:text-slate-300">Not published</p>
            ) : (
              <TrendTable
                columns={[{ label: 'Date' }, { label: 'Value' }, { label: 'Method' }]}
                rows={[...activeAnthro.points].reverse()}
                rowKey={(pt) => pt.id}
                renderCells={(pt) => [
                  <span className="font-mono tabular-nums">{pt.date}</span>,
                  <span className="font-mono font-semibold tabular-nums">{pt.formatted}</span>,
                  <span className="text-slate-600 dark:text-slate-300">{pt.method}</span>,
                ]}
              />
            )
          }
        />
      </div>

      {/* 5. Nutrition check-up goals (list, no chart) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Nutrition check-up goals
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {`Source: Nutrition check-up${
              latestCheckupWithGoals?.submittedAt
                ? ` · ${formatDateCompact(latestCheckupWithGoals.submittedAt.slice(0, 10))}`
                : ''
            }`}
          </p>
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300">
          {goalPoints.length === 0
            ? 'No nutrition check-up goals set yet.'
            : `${goalPoints.length} active goal${goalPoints.length === 1 ? '' : 's'} with measure and target date.`}
        </p>
        {goalPoints.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-600 dark:text-slate-300">Not enough data</p>
        ) : (
          <ShowAllList
            items={goalPoints}
            className="divide-y divide-slate-100 dark:divide-slate-800"
            renderItem={(g) => (
              <div key={g.label} className="py-2.5 text-sm">
                <div className="font-medium text-slate-900 dark:text-slate-100">{g.description}</div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Measure: {g.measure || '—'} · Target date:{' '}
                  <span className="font-mono tabular-nums">{g.targetDate || '—'}</span>
                </div>
              </div>
            )}
          />
        )}
      </section>
    </div>
  );
}
