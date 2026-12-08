// Read-only catalogue of the screening questionnaires built into AMS (Psychologist only).
// Sending happens from the queue or an athlete's record; this page explains what each test is.
import {
  ADULT_SET,
  hasHindiVersion,
  STEP1_CODES,
  YOUTH_OPTIONAL,
  YOUTH_SET,
  YOUTH_SET_BANNER,
} from '../../lib/psychologyRules';
import { useAmsStore } from '../../store/useAmsStore';
import type { InstrumentCode, InstrumentVersion } from '../../types/ams';
import { LibraryEmptyState, PageHeader } from '../library/LibraryPrimitives';
import { CollapsibleSection, InfoCallout } from '../nutrition/NutritionPrimitives';
import { Button } from '../ui/button';
import { NextStepCard, PlaceholderWordingChip, PsychStatusChip, SectionCard } from './PsychologyPrimitives';

/** What each instrument looks at, in plain words. */
const PSYCH_INSTRUMENT_PURPOSE: Record<InstrumentCode, string> = {
  APSQ: 'General psychological strain in athletes. Step 1 screen.',
  PHQ9: 'Low mood and depression (adults, 16+).',
  PHQA: 'Low mood and depression (adolescents, under 16).',
  GAD7: 'Anxiety and worry.',
  ASSQ: 'Sleep problems.',
  AUDITC: 'Alcohol use.',
  CAGEAID: 'Alcohol and drug use.',
  BEDAQ: 'Eating disorder risk in athletes.',
};

const CODE_ORDER: InstrumentCode[] = ['APSQ', 'PHQ9', 'PHQA', 'GAD7', 'ASSQ', 'AUDITC', 'CAGEAID', 'BEDAQ'];

const SHORT: Record<InstrumentCode, string> = {
  APSQ: 'APSQ',
  PHQ9: 'PHQ-9',
  PHQA: 'PHQ-A',
  GAD7: 'GAD-7',
  ASSQ: 'ASSQ',
  AUDITC: 'AUDIT-C',
  CAGEAID: 'CAGE-AID',
  BEDAQ: 'BEDA-Q',
};

function ageGroupFor(code: InstrumentCode): string {
  const adult = ADULT_SET.includes(code);
  const youth = YOUTH_SET.includes(code);
  const youthOptional = YOUTH_OPTIONAL.includes(code);
  if (adult && youth) return 'All ages';
  if (adult && youthOptional) return '16+ (optional under 16)';
  if (adult) return '16+';
  if (youth) return 'Under 16';
  return 'On request';
}

function CodeList({ codes }: { codes: InstrumentCode[] }) {
  return <span className="font-medium text-slate-900 dark:text-slate-100">{codes.map((c) => SHORT[c]).join(', ')}</span>;
}

export function PsychQuestionnairesPage() {
  const { activeRole, psychology, setNav } = useAmsStore();

  if (activeRole !== 'Psychologist') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only Psychologists can see the questionnaires."
      />
    );
  }

  const live = psychology.instruments.filter((i) => !i.retired);
  const step2Adult = ADULT_SET.filter((c) => !STEP1_CODES.includes(c));

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <PageHeader
        title="Questionnaires"
        subtitle="The screening tests built into AMS. Send them from your queue or an athlete's record."
        actions={
          <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setNav('psychology-queue')}>
            Go to my queue
          </Button>
        }
      />

      <NextStepCard
        waiting
        title="How these tests are used"
        body="When you start a check-in, AMS picks the right set for the athlete's age. The athlete fills it on their phone, or you fill it with them as an interview."
        after="Each result is a band, for example Moderate (12). It means look closer, never a diagnosis. Only you see the answers."
      />

      <SectionCard title="Which tests an athlete gets">
        <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
          <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">16 and over</dt>
              <dd className="mt-1 space-y-1">
                <p>
                  Step 1: <CodeList codes={STEP1_CODES} />
                </p>
                <p>
                  Step 2: <CodeList codes={step2Adult} />
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Step 2 goes to everyone by default. You can choose "only after a positive APSQ" for a round.
                </p>
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">Under 16</dt>
              <dd className="mt-1 space-y-1">
                <p>
                  Set: <CodeList codes={YOUTH_SET} />
                </p>
                <p>
                  Optional (you add them): <CodeList codes={YOUTH_OPTIONAL} />
                </p>
              </dd>
            </div>
          </dl>
          <InfoCallout word="Note">{YOUTH_SET_BANNER}</InfoCallout>
        </div>
      </SectionCard>

      <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-label="Questionnaires">
        {CODE_ORDER.map((code) => {
          const versions = live.filter((i) => i.code === code);
          const english = versions.find((v) => v.language === 'English');
          if (!english) return null;
          return (
            <li key={code}>
              <InstrumentCard code={code} instrument={english} versions={versions} hindi={hasHindiVersion(live, code)} />
            </li>
          );
        })}
      </ul>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        Cognitive tests such as the Choice Reaction &amp; Stroop Screen are in the Sports Science Library.
      </p>
    </div>
  );
}

function InstrumentCard({
  code,
  instrument,
  versions,
  hindi,
}: {
  code: InstrumentCode;
  instrument: InstrumentVersion;
  versions: InstrumentVersion[];
  hindi: boolean;
}) {
  const riskItems = instrument.items
    .map((item, i) => ({ item, n: i + 1 }))
    .filter(({ item }) => item.riskThreshold !== undefined);
  const placeholder = versions.some((v) => v.demoWording);
  const scale = instrument.scale.length > 0 ? instrument.scale : instrument.items[0]?.scale ?? [];
  const itemScales = instrument.scale.length === 0;

  return (
    <article className="h-full rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{instrument.name}</h2>
          <p className="text-sm text-slate-700 dark:text-slate-200">{PSYCH_INSTRUMENT_PURPOSE[code]}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STEP1_CODES.includes(code) && <PsychStatusChip kind="confirmed" label="Step 1" />}
          {riskItems.length > 0 && <PsychStatusChip kind="needs-action" label="Has a risk item" />}
          {placeholder && <PlaceholderWordingChip />}
        </div>
      </header>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-slate-600 dark:text-slate-300">Age group</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">{ageGroupFor(code)}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-600 dark:text-slate-300">Items</dt>
          <dd className="font-medium tabular-nums text-slate-900 dark:text-slate-100">{instrument.items.length}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-600 dark:text-slate-300">Languages</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">{hindi ? 'English, Hindi' : 'English'}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-600 dark:text-slate-300">Version</dt>
          <dd className="font-medium tabular-nums text-slate-900 dark:text-slate-100">{instrument.version}</dd>
        </div>
      </dl>

      {riskItems.length > 0 && (
        <p className="mt-3 text-sm text-slate-800 dark:text-slate-100">
          <span className="font-semibold">Risk item {riskItems.map((r) => r.n).join(', ')}:</span> an answer at or above
          the threshold triggers the risk path, alerts you, and shows the athlete a help screen with crisis contacts.
        </p>
      )}

      <div className="mt-3">
        <table className="w-full text-sm">
          <caption className="mb-1 text-left text-xs font-semibold text-slate-600 dark:text-slate-300">
            Scoring bands (total score)
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Score range</th>
              <th scope="col">Band</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {instrument.bands.map((b) => (
              <tr key={b.label}>
                <td className="py-1 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {b.min}–{b.max}
                </td>
                <td className="py-1 text-slate-900 dark:text-slate-100">{b.label}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {code === 'AUDITC' && (
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Threshold is 4 or more for men and 3 or more for everyone else.
          </p>
        )}
      </div>

      {scale.length > 0 && (
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
          <span className="font-semibold">Answers{itemScales ? ' (first item)' : ''}:</span>{' '}
          {scale.map((o) => `${o.value} = ${o.label}`).join(' · ')}
          {itemScales ? '. Each item has its own answer list.' : ''}
        </p>
      )}

      {placeholder && (
        <p className="mt-2 text-xs text-slate-700 dark:text-slate-200">
          {instrument.demoWording ? 'The English items are placeholders. ' : 'The Hindi version uses placeholder items. '}
          Real wording to be added after licence and clinical approval.
        </p>
      )}

      <div className="mt-3">
        <CollapsibleSection title="Preview items" summary={`${instrument.items.length} items`}>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-800 dark:text-slate-100">
            {instrument.items.map((item) => (
              <li key={item.id}>
                {item.text}
                {item.riskThreshold !== undefined && (
                  <span className="ml-1 text-xs font-semibold text-slate-700 dark:text-slate-200">(risk item)</span>
                )}
              </li>
            ))}
          </ol>
        </CollapsibleSection>
      </div>

      <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">Source: {instrument.attribution}</p>
    </article>
  );
}
