// Psychology starting state. psychology_flow.md v0.2. Questionnaire library only; no records.
import type { InstrumentScaleOption, InstrumentVersion, PsychologyState } from '../types/ams';

const PHQ_SCALE: InstrumentScaleOption[] = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Several days' },
  { value: 2, label: 'More than half the days' },
  { value: 3, label: 'Nearly every day' },
];

const YES_NO: InstrumentScaleOption[] = [
  { value: 0, label: 'No' },
  { value: 1, label: 'Yes' },
];

const PHQ_BANDS = [
  { min: 0, max: 4, label: 'Minimal' },
  { min: 5, max: 9, label: 'Mild' },
  { min: 10, max: 14, label: 'Moderate' },
  { min: 15, max: 19, label: 'Moderately severe' },
  { min: 20, max: 27, label: 'Severe' },
];

const GAD_BANDS = [
  { min: 0, max: 4, label: 'Minimal' },
  { min: 5, max: 9, label: 'Mild' },
  { min: 10, max: 14, label: 'Moderate' },
  { min: 15, max: 21, label: 'Severe' },
];

function thresholdBands(threshold: number, max: number) {
  return [
    { min: 0, max: threshold - 1, label: 'Below threshold' },
    { min: threshold, max, label: 'At or above threshold' },
  ];
}

function placeholderItems(prefix: string, count: number, riskIndex?: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i + 1}`,
    text: `Item ${i + 1} (placeholder wording)`,
    ...(riskIndex === i ? { riskThreshold: 1 } : {}),
  }));
}

const PHQ9_ITEMS_EN = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
  'Trouble concentrating on things, such as reading the newspaper or watching television',
  'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
  'Thoughts that you would be better off dead or of hurting yourself in some way',
];

const GAD7_ITEMS_EN = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid as if something awful might happen',
];

function buildInstruments(): InstrumentVersion[] {
  const base = { version: '1.0', retired: false };
  return [
    {
      ...base,
      id: 'inst-apsq-en',
      code: 'APSQ',
      name: 'Athlete Psychological Strain Questionnaire (APSQ)',
      language: 'English',
      items: placeholderItems('apsq', 10),
      scale: [1, 2, 3, 4, 5].map((v) => ({ value: v, label: `${v} (placeholder scale)` })),
      bands: thresholdBands(17, 50),
      attribution: 'IOC Sport Mental Health Assessment Tool 1 (SMHAT-1). Placeholder wording until the approved text is added.',
      demoWording: true,
    },
    {
      ...base,
      id: 'inst-gad7-en',
      code: 'GAD7',
      name: 'GAD-7',
      language: 'English',
      items: GAD7_ITEMS_EN.map((t, i) => ({ id: `gad7-${i + 1}`, text: t })),
      scale: PHQ_SCALE,
      bands: GAD_BANDS,
      attribution: 'Spitzer, Kroenke, Williams, Löwe. No permission required to reproduce.',
      demoWording: false,
    },
    {
      ...base,
      id: 'inst-gad7-hi',
      code: 'GAD7',
      name: 'GAD-7 (Hindi)',
      language: 'Hindi',
      items: placeholderItems('gad7hi', 7),
      scale: PHQ_SCALE,
      bands: GAD_BANDS,
      attribution: 'Hindi version. Placeholder wording until the approved text is added.',
      demoWording: true,
    },
    {
      ...base,
      id: 'inst-phq9-en',
      code: 'PHQ9',
      name: 'PHQ-9',
      language: 'English',
      items: PHQ9_ITEMS_EN.map((t, i) => ({
        id: `phq9-${i + 1}`,
        text: t,
        ...(i === 8 ? { riskThreshold: 1 } : {}),
      })),
      scale: PHQ_SCALE,
      bands: PHQ_BANDS,
      attribution: 'Kroenke, Spitzer, Williams. No permission required to reproduce.',
      demoWording: false,
    },
    {
      ...base,
      id: 'inst-phq9-hi',
      code: 'PHQ9',
      name: 'PHQ-9 (Hindi)',
      language: 'Hindi',
      items: placeholderItems('phq9hi', 9, 8),
      scale: PHQ_SCALE,
      bands: PHQ_BANDS,
      attribution: 'Hindi version. Placeholder wording until the approved text is added.',
      demoWording: true,
    },
    {
      ...base,
      id: 'inst-phqa-en',
      code: 'PHQA',
      name: 'PHQ-A (adolescent)',
      language: 'English',
      items: [
        ...placeholderItems('phqa', 9, 8),
        { id: 'phqa-10', text: 'Item 10 (placeholder wording, suicide question)', scale: YES_NO, riskThreshold: 1 },
      ],
      scale: PHQ_SCALE,
      bands: PHQ_BANDS,
      attribution: 'PHQ-A. Placeholder wording; needs clinical approval.',
      demoWording: true,
    },
    {
      ...base,
      id: 'inst-assq-en',
      code: 'ASSQ',
      name: 'Athlete Sleep Screening Questionnaire (ASSQ)',
      language: 'English',
      items: placeholderItems('assq', 5),
      scale: [0, 1, 2, 3, 4].map((v) => ({ value: v, label: `${v} (placeholder scale)` })),
      bands: thresholdBands(8, 20),
      attribution: 'ASSQ. Placeholder wording until the approved text is added.',
      demoWording: true,
    },
    {
      ...base,
      id: 'inst-auditc-en',
      code: 'AUDITC',
      name: 'AUDIT-C',
      language: 'English',
      items: [
        {
          id: 'auditc-1',
          text: 'How often do you have a drink containing alcohol?',
          scale: [
            { value: 0, label: 'Never' },
            { value: 1, label: 'Monthly or less' },
            { value: 2, label: '2-4 times a month' },
            { value: 3, label: '2-3 times a week' },
            { value: 4, label: '4 or more times a week' },
          ],
        },
        {
          id: 'auditc-2',
          text: 'How many standard drinks containing alcohol do you have on a typical day?',
          scale: [
            { value: 0, label: '1 or 2' },
            { value: 1, label: '3 or 4' },
            { value: 2, label: '5 or 6' },
            { value: 3, label: '7 to 9' },
            { value: 4, label: '10 or more' },
          ],
        },
        {
          id: 'auditc-3',
          text: 'How often do you have six or more drinks on one occasion?',
          scale: [
            { value: 0, label: 'Never' },
            { value: 1, label: 'Less than monthly' },
            { value: 2, label: 'Monthly' },
            { value: 3, label: 'Weekly' },
            { value: 4, label: 'Daily or almost daily' },
          ],
        },
      ],
      scale: [],
      // Threshold depends on gender (men ≥4, women ≥3): see scoreResponse().
      bands: thresholdBands(4, 12),
      attribution: 'WHO AUDIT-C.',
      demoWording: false,
    },
    {
      ...base,
      id: 'inst-cageaid-en',
      code: 'CAGEAID',
      name: 'CAGE-AID',
      language: 'English',
      items: [
        'Have you ever felt that you ought to cut down on your drinking or drug use?',
        'Have people annoyed you by criticizing your drinking or drug use?',
        'Have you ever felt bad or guilty about your drinking or drug use?',
        'Have you ever had a drink or used drugs first thing in the morning to steady your nerves or to get rid of a hangover (eye-opener)?',
      ].map((t, i) => ({ id: `cageaid-${i + 1}`, text: t })),
      scale: YES_NO,
      bands: thresholdBands(2, 4),
      attribution: 'CAGE-AID (Brown & Rounds).',
      demoWording: false,
    },
    {
      ...base,
      id: 'inst-bedaq-en',
      code: 'BEDAQ',
      name: 'Brief Eating Disorder in Athletes Questionnaire (BEDA-Q)',
      language: 'English',
      items: placeholderItems('bedaq', 6),
      scale: [0, 1, 2, 3].map((v) => ({ value: v, label: `${v} (placeholder scale)` })),
      bands: thresholdBands(4, 18),
      attribution: 'BEDA-Q. Placeholder wording until the approved text is added.',
      demoWording: true,
    },
  ];
}

/**
 * Psychology starts empty: no people, consents, rounds, results or flags.
 * Every record is created through the real journey, starting with Admin set-up
 * (Safeguarding Leads, emergency plan, credentials, assignments).
 * Only the questionnaire library is preloaded, because it is reference content, not a record.
 */
export function createPsychologySeedData(_today: string): PsychologyState {
  return {
    credentials: [],
    safeguardingLeads: [],
    emergencyPlans: [],
    assignments: [],
    rosterJoinPrompts: [],
    referrals: [],
    supportCases: [],
    supervisions: [],
    instruments: buildInstruments(),
    rounds: [],
    responses: [],
    results: [],
    routings: [],
    clinicalRecords: [],
    notes: [],
    releases: [],
    goals: [],
    riskFlags: [],
    riskRecords: [],
    disclosures: [],
    accessLog: [],
    dismissedEventPrompts: [],
  };
}
