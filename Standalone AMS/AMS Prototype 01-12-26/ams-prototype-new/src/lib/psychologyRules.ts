// Psychology permission and state rules (psychology_flow.md v0.2, prompt 10 §4).
// Pure functions. Every psychology screen and store action calls these; nothing
// checks the role inline. Written as if they were the server rule.

import type {
  Athlete,
  Centre,
  EmergencyPlan,
  InstrumentCode,
  InstrumentVersion,
  MedicalCase,
  PsychAssignment,
  PsychAssignmentStatus,
  PsychCredential,
  PsychCredentialType,
  PsychologyState,
  RiskFlag,
  RiskFlagState,
  Role,
  Roster,
  ScreeningResponse,
  ScreeningResult,
  ScreeningRound,
  ScreeningRouting,
  SupportCase,
  SupportCaseState,
  TrainingSession,
  UserPerson,
} from '../types/ams';
import { addDays } from './utils';

export const PSYCH_ESCALATION_HOURS = 4; // Default
export const PSYCH_REQUIRED_LEADS = 2; // Default: 1 Lead warns, 0 blocks
export const PSYCH_ADMIN_MIN_GROUP = 5;

// ---------------------------------------------------------------------------
// Dates and ages
// ---------------------------------------------------------------------------

export function psychAgeOnDate(dateOfBirth: string, onDate: string): number {
  const [by, bm, bd] = dateOfBirth.split('-').map(Number);
  const [cy, cm, cd] = onDate.split('-').map(Number);
  let age = (cy || 0) - (by || 0);
  if (cm < bm || (cm === bm && cd < bd)) age -= 1;
  return Math.max(0, age);
}

export function isPsychMinor(athlete: Athlete, today: string): boolean {
  return psychAgeOnDate(athlete.dateOfBirth, today) < 18;
}

/** Hours between two YYYY-MM-DDTHH:mm stamps. */
export function hoursBetween(from: string, to: string): number {
  const a = new Date(`${from.length === 10 ? `${from}T00:00` : from}:00`).getTime();
  const b = new Date(`${to.length === 10 ? `${to}T00:00` : to}:00`).getTime();
  return (b - a) / 3_600_000;
}

// ---------------------------------------------------------------------------
// Centres
// ---------------------------------------------------------------------------

export function centreIdForRoster(roster: Roster | undefined): string {
  return roster?.centreId ?? 'centre-main';
}

export function centreIdForAthlete(athlete: Athlete, rosters: Roster[]): string {
  return centreIdForRoster(rosters.find((r) => r.id === athlete.rosterId));
}

// ---------------------------------------------------------------------------
// Credentials
// ---------------------------------------------------------------------------

export function credentialFor(
  psychology: PsychologyState,
  userId: string
): PsychCredential | undefined {
  return psychology.credentials.find((c) => c.userId === userId);
}

export function isCredentialExpired(cred: PsychCredential | undefined, today: string): boolean {
  return Boolean(cred?.expiresOn && cred.expiresOn < today);
}

/** Effective type: an expired Clinical credential acts as Performance. */
export function effectiveCredentialType(
  psychology: PsychologyState,
  userId: string,
  today: string
): PsychCredentialType | null {
  const cred = credentialFor(psychology, userId);
  if (!cred) return null;
  if (cred.type === 'Clinical' && isCredentialExpired(cred, today)) return 'Performance';
  return cred.type;
}

export function credentialExpiresInDays(cred: PsychCredential, today: string): number | null {
  if (!cred.expiresOn) return null;
  return Math.round(hoursBetween(today, cred.expiresOn) / 24);
}

// ---------------------------------------------------------------------------
// Assignments
// ---------------------------------------------------------------------------

export function psychAssignmentStatus(a: PsychAssignment, today: string): PsychAssignmentStatus {
  if (a.endedEarlyAt || today > a.endOn) return 'Ended';
  if (today >= addDays(a.endOn, -14)) return 'Ends soon';
  return 'Active';
}

function assignmentCoversAthlete(
  a: PsychAssignment,
  athlete: Athlete,
  rosters: Roster[],
  psychology: PsychologyState
): boolean {
  if ('athleteId' in a.target) return a.target.athleteId === athlete.id;
  const rosterId = a.target.rosterId;
  const roster = rosters.find((r) => r.id === rosterId);
  const member = athlete.rosterId === rosterId || Boolean(roster?.athleteIds.includes(athlete.id));
  if (!member) return false;
  // A roster joiner is covered only once Admin answers "Add" to the join prompt.
  const prompt = psychology.rosterJoinPrompts.find(
    (p) => p.assignmentId === a.id && p.athleteId === athlete.id
  );
  return !prompt || prompt.status === 'Added';
}

/** Active (not ended) assignments that cover this athlete, individual first. */
export function activeAssignmentsForAthlete(
  psychology: PsychologyState,
  athlete: Athlete,
  rosters: Roster[],
  today: string
): PsychAssignment[] {
  return psychology.assignments
    .filter((a) => psychAssignmentStatus(a, today) !== 'Ended')
    .filter((a) => today >= a.startOn)
    .filter((a) => assignmentCoversAthlete(a, athlete, rosters, psychology))
    .sort((x, y) => Number('athleteId' in y.target) - Number('athleteId' in x.target));
}

export function assignedPsychologistId(
  psychology: PsychologyState,
  athlete: Athlete,
  rosters: Roster[],
  today: string
): string | null {
  return activeAssignmentsForAthlete(psychology, athlete, rosters, today)[0]?.psychologistId ?? null;
}

export function isAssignedPsychologist(
  psychology: PsychologyState,
  userId: string,
  athlete: Athlete,
  rosters: Roster[],
  today: string
): boolean {
  return activeAssignmentsForAthlete(psychology, athlete, rosters, today).some(
    (a) => a.psychologistId === userId
  );
}

// ---------------------------------------------------------------------------
// Set-up permissions (Admin writes metadata only)
// ---------------------------------------------------------------------------

export function canManagePsychSetup(activeRole: Role): boolean {
  return activeRole === 'Admin';
}

/** Staff who may refer (every staff role except Admin; athletes self-refer). */
export function canReferToPsychology(activeRole: Role): boolean {
  return activeRole !== 'Admin' && activeRole !== 'Athlete';
}

// ---------------------------------------------------------------------------
// §4 permission rules
// ---------------------------------------------------------------------------

export interface PsychViewer {
  user: UserPerson | undefined;
  activeRole: Role;
}

export function namedInternalSupervisor(
  psychology: PsychologyState,
  athleteId: string
): string | null {
  const sup = psychology.supervisions.find((s) => s.athleteId === athleteId);
  return sup && 'userId' in sup.supervisor ? sup.supervisor.userId : null;
}

/** Sealed record: assigned Psychologist (role active, assignment active) or named internal supervising clinician. */
export function canOpenSealedRecord(
  viewer: PsychViewer,
  athlete: Athlete,
  psychology: PsychologyState,
  rosters: Roster[],
  today: string
): boolean {
  const { user, activeRole } = viewer;
  if (!user || activeRole !== 'Psychologist') return false;
  const supervisorId = namedInternalSupervisor(psychology, athlete.id);
  if (supervisorId === user.id && effectiveCredentialType(psychology, user.id, today) === 'Clinical') {
    return true;
  }
  // No consent step: being assigned by Admin is enough (PM 2026-12-08).
  return isAssignedPsychologist(psychology, user.id, athlete, rosters, today);
}

export function canRunStep12(
  psychology: PsychologyState,
  userId: string,
  athleteId: string,
  today: string
): boolean {
  const type = effectiveCredentialType(psychology, userId, today);
  if (type === 'Clinical') return true;
  return type === 'Performance' && psychology.supervisions.some((s) => s.athleteId === athleteId);
}

export function canOpenStep3b(psychology: PsychologyState, userId: string, today: string): boolean {
  return effectiveCredentialType(psychology, userId, today) === 'Clinical';
}

function isCoachOfAthlete(user: UserPerson, athlete: Athlete, rosters: Roster[]): boolean {
  const roster = rosters.find((r) => r.id === athlete.rosterId);
  return Boolean(roster?.coachIds.includes(user.id));
}

export function canSeeSupportStatus(
  viewer: PsychViewer,
  athlete: Athlete,
  psychology: PsychologyState,
  rosters: Roster[],
  today: string
): boolean {
  const { user, activeRole } = viewer;
  if (!user) return false;
  if (activeRole === 'Athlete') return user.athleteId === athlete.id;
  if (activeRole === 'Psychologist')
    return isAssignedPsychologist(psychology, user.id, athlete, rosters, today);
  if (activeRole === 'Coach')
    return isCoachOfAthlete(user, athlete, rosters);
  return false;
}

export function canSeeSharedGoals(
  viewer: PsychViewer,
  athlete: Athlete,
  psychology: PsychologyState,
  rosters: Roster[],
  today: string
): boolean {
  const { user, activeRole } = viewer;
  if (!user) return false;
  if (activeRole === 'Athlete') return user.athleteId === athlete.id;
  if (activeRole === 'Psychologist')
    return isAssignedPsychologist(psychology, user.id, athlete, rosters, today);
  if (activeRole === 'Coach')
    return isCoachOfAthlete(user, athlete, rosters);
  return false;
}

export type SupportViewerKind = 'Psychologist' | 'Referrer' | 'Coach' | 'Athlete' | 'Admin';

const SUPPORT_LABELS: Record<SupportCaseState, Record<Exclude<SupportViewerKind, 'Admin'>, string | null>> = {
  None: { Psychologist: null, Referrer: null, Coach: null, Athlete: null },
  Referred: { Psychologist: 'New referral', Referrer: 'Referral received', Coach: 'Referred', Athlete: 'Request sent' },
  Seen: { Psychologist: 'Seen', Referrer: 'Referral seen', Coach: 'Seen', Athlete: 'Seen' },
  'Support in place': {
    Psychologist: 'Support in place',
    Referrer: 'Referral seen',
    Coach: 'Support in place',
    Athlete: 'Support in place',
  },
  Closed: { Psychologist: 'Closed', Referrer: 'Referral seen', Coach: 'Closed', Athlete: 'Closed' },
};

export function supportCaseFor(psychology: PsychologyState, athleteId: string): SupportCase {
  return (
    psychology.supportCases.find((c) => c.athleteId === athleteId) ?? {
      athleteId,
      state: 'None',
      referralIds: [],
      updatedAt: '',
    }
  );
}

/**
 * Viewer kind for support labels. A coach who is also the referrer gets the coach column
 * only when canSeeSupportStatus is true; otherwise the referrer column.
 */
export function supportViewerKind(
  viewer: PsychViewer,
  athlete: Athlete,
  psychology: PsychologyState,
  rosters: Roster[],
  today: string
): SupportViewerKind | null {
  const { user, activeRole } = viewer;
  if (!user) return null;
  if (activeRole === 'Admin') return 'Admin';
  if (activeRole === 'Athlete') return user.athleteId === athlete.id ? 'Athlete' : null;
  if (activeRole === 'Psychologist' && isAssignedPsychologist(psychology, user.id, athlete, rosters, today))
    return 'Psychologist';
  if (activeRole === 'Coach' && canSeeSupportStatus(viewer, athlete, psychology, rosters, today)) return 'Coach';
  const sc = supportCaseFor(psychology, athlete.id);
  const isReferrer = psychology.referrals.some(
    (r) => sc.referralIds.includes(r.id) && r.referrerId === user.id && !r.isSelf
  );
  return isReferrer ? 'Referrer' : null;
}

/** §4 label table. `null` = render nothing. Admin never gets a label (counts only). */
export function supportLabelFor(
  kind: SupportViewerKind | null,
  supportCase: SupportCase,
  psychology: PsychologyState
): string | null {
  if (!kind || kind === 'Admin') return null;
  const label = SUPPORT_LABELS[supportCase.state][kind];
  if (kind === 'Athlete' && supportCase.state === 'Referred') {
    const hasSelf = psychology.referrals.some(
      (r) => supportCase.referralIds.includes(r.id) && r.isSelf
    );
    return hasSelf ? label : null;
  }
  return label;
}

// ---------------------------------------------------------------------------
// Centre readiness
// ---------------------------------------------------------------------------

export interface ReadinessItem {
  key: 'psychologist' | 'credential' | 'leads' | 'plan' | 'supervisor' | 'roundDates';
  label: string;
  done: boolean;
  /** Blocks screening (Lead + plan) or only warns. */
  blocking: boolean;
  fixTab: 'assignments' | 'credentials' | 'safeguarding' | 'rounds';
  detail?: string;
}

export function leadsForCentre(psychology: PsychologyState, centreId: string): string[] {
  return psychology.safeguardingLeads.filter((l) => l.centreId === centreId).map((l) => l.userId);
}

export function emergencyPlanFor(
  psychology: PsychologyState,
  centreId: string
): EmergencyPlan | undefined {
  return psychology.emergencyPlans.find((p) => p.centreId === centreId);
}

function rostersInCentre(rosters: Roster[], centreId: string): Roster[] {
  return rosters.filter((r) => centreIdForRoster(r) === centreId);
}

function assignmentsInCentre(
  psychology: PsychologyState,
  centreId: string,
  rosters: Roster[],
  athletes: Athlete[],
  today: string
): PsychAssignment[] {
  return psychology.assignments.filter((a) => {
    if (psychAssignmentStatus(a, today) === 'Ended') return false;
    if ('rosterId' in a.target) {
      const rid = a.target.rosterId;
      return centreIdForRoster(rosters.find((r) => r.id === rid)) === centreId;
    }
    const aid = a.target.athleteId;
    const ath = athletes.find((x) => x.id === aid);
    return ath ? centreIdForAthlete(ath, rosters) === centreId : false;
  });
}

export function centreReadiness(
  centre: Centre,
  psychology: PsychologyState,
  rosters: Roster[],
  athletes: Athlete[],
  today: string
): ReadinessItem[] {
  const assigned = assignmentsInCentre(psychology, centre.id, rosters, athletes, today);
  const psychIds = [...new Set(assigned.map((a) => a.psychologistId))];
  const leads = leadsForCentre(psychology, centre.id);
  const plan = emergencyPlanFor(psychology, centre.id);
  const hasClinical = psychIds.some(
    (id) => effectiveCredentialType(psychology, id, today) === 'Clinical'
  );
  const credsDone =
    psychIds.length > 0 && psychIds.every((id) => credentialFor(psychology, id) !== undefined);
  const periodicRounds = psychology.rounds.filter((r) => {
    if (r.type !== 'Periodic') return false;
    if ('rosterId' in r.target) {
      const rid = r.target.rosterId;
      return rostersInCentre(rosters, centre.id).some((x) => x.id === rid);
    }
    return false;
  });
  const items: ReadinessItem[] = [
    {
      key: 'psychologist',
      label: 'Psychologist assigned',
      done: assigned.length > 0,
      blocking: false,
      fixTab: 'assignments',
    },
    {
      key: 'credential',
      label: 'Credential recorded',
      done: credsDone,
      blocking: false,
      fixTab: 'credentials',
    },
    {
      key: 'leads',
      label: `Safeguarding Leads (${leads.length} of ${PSYCH_REQUIRED_LEADS})`,
      done: leads.length >= PSYCH_REQUIRED_LEADS,
      blocking: leads.length === 0,
      fixTab: 'safeguarding',
      detail: leads.length === 1 ? 'Only 1 Safeguarding Lead. Name a second Lead.' : undefined,
    },
    {
      key: 'plan',
      label: 'Emergency plan',
      done: Boolean(plan),
      blocking: !plan,
      fixTab: 'safeguarding',
    },
  ];
  if (!hasClinical) {
    items.push({
      key: 'supervisor',
      label: 'Supervising clinician',
      done: psychology.supervisions.some((s) => {
        const ath = athletes.find((a) => a.id === s.athleteId);
        return ath ? centreIdForAthlete(ath, rosters) === centre.id : false;
      }),
      blocking: false,
      fixTab: 'assignments',
      detail: 'No valid Clinical psychologist here. Name a supervising clinician on each case.',
    });
  }
  if (periodicRounds.length > 0) {
    items.push({
      key: 'roundDates',
      label: 'Round dates',
      done: periodicRounds.every((r) => Boolean(r.dueFrom && r.closesOn)),
      blocking: false,
      fixTab: 'rounds',
    });
  }
  return items;
}

export interface ScreeningGate {
  allowed: boolean;
  missing: string[];
  warnings: string[];
}

/** Lead + plan block (0 Leads or no plan). Everything else only warns. */
export function canStartScreeningAtCentre(items: ReadinessItem[]): ScreeningGate {
  const missing = items.filter((i) => !i.done && i.blocking).map((i) => i.label);
  const warnings = items
    .filter((i) => !i.done && !i.blocking)
    .map((i) => i.detail ?? `${i.label}: missing`);
  return { allowed: missing.length === 0, missing, warnings };
}

export function screeningBlockedMessage(gate: ScreeningGate): string {
  return gate.allowed ? 'Screening can start' : `Screening blocked: ${gate.missing.join(', ')}`;
}

// ---------------------------------------------------------------------------
// Risk flags
// ---------------------------------------------------------------------------

export function riskFlagState(flag: RiskFlag): RiskFlagState {
  if (flag.closedByRiskRecordId) return 'Recorded';
  if (flag.leadActions.length > 0) return 'Lead acting';
  if (flag.escalatedToLeadAt && !flag.openedByPsychAt) return 'Escalated';
  if (flag.openedByPsychAt) return 'Opened';
  return 'Raised';
}

/** Only openedByPsychAt stops the 4 h timer. */
export function shouldEscalate(flag: RiskFlag, nowClock: string): boolean {
  if (flag.openedByPsychAt || flag.escalatedToLeadAt || flag.closedByRiskRecordId) return false;
  return hoursBetween(flag.raisedAt, nowClock) >= PSYCH_ESCALATION_HOURS;
}

export function canSeeRiskFlag(
  viewer: PsychViewer,
  flag: RiskFlag,
  athlete: Athlete,
  psychology: PsychologyState,
  rosters: Roster[],
  today: string
): boolean {
  const { user, activeRole } = viewer;
  if (!user) return false;
  if (activeRole === 'Psychologist' && isAssignedPsychologist(psychology, user.id, athlete, rosters, today))
    return true;
  const isLead = leadsForCentre(psychology, centreIdForAthlete(athlete, rosters)).includes(user.id);
  return isLead && Boolean(flag.escalatedToLeadAt);
}

export function isSafeguardingLeadAnywhere(psychology: PsychologyState, userId: string): boolean {
  return psychology.safeguardingLeads.some((l) => l.userId === userId);
}

/** A Safeguarding Lead can never close a flag (Y-12). */
export function canCloseRiskFlag(
  viewer: PsychViewer,
  athlete: Athlete,
  psychology: PsychologyState,
  rosters: Roster[],
  today: string
): boolean {
  const { user, activeRole } = viewer;
  return Boolean(
    user &&
      activeRole === 'Psychologist' &&
      isAssignedPsychologist(psychology, user.id, athlete, rosters, today)
  );
}

// ---------------------------------------------------------------------------
// Screening sets, scoring, rounds
// ---------------------------------------------------------------------------

export const ADULT_SET: InstrumentCode[] = ['APSQ', 'GAD7', 'PHQ9', 'ASSQ', 'AUDITC', 'CAGEAID', 'BEDAQ'];
export const YOUTH_SET: InstrumentCode[] = ['PHQA', 'GAD7', 'ASSQ', 'BEDAQ'];
export const YOUTH_OPTIONAL: InstrumentCode[] = ['AUDITC', 'CAGEAID'];
export const YOUTH_SET_BANNER = 'Youth set (under 16): contents need clinical approval before real use';

export function screeningSetFor(
  athlete: Athlete,
  today: string
): { codes: InstrumentCode[]; youth: boolean; optional: InstrumentCode[] } {
  const age = psychAgeOnDate(athlete.dateOfBirth, today);
  if (age >= 16) return { codes: ADULT_SET, youth: false, optional: [] };
  return { codes: YOUTH_SET, youth: true, optional: YOUTH_OPTIONAL };
}

export function activeInstrumentVersion(
  instruments: InstrumentVersion[],
  code: InstrumentCode,
  language: 'English' | 'Hindi' = 'English'
): InstrumentVersion | undefined {
  return instruments.find((i) => i.code === code && i.language === language && !i.retired);
}

export function hasHindiVersion(instruments: InstrumentVersion[], code: InstrumentCode): boolean {
  return instruments.some((i) => i.code === code && i.language === 'Hindi' && !i.retired);
}

/** Round state for one response, honouring the close date ("Not completed", no reminder). */
export function effectiveResponseState(
  response: ScreeningResponse,
  round: ScreeningRound | undefined,
  today: string
): ScreeningResponse['state'] {
  if (
    round &&
    today > round.closesOn &&
    (response.state === 'Not started' || response.state === 'Draft')
  ) {
    return 'Not completed';
  }
  return response.state;
}

// ---------------------------------------------------------------------------
// Admin counts
// ---------------------------------------------------------------------------

export function maskPsychCount(n: number, groupSize: number): string {
  return groupSize < PSYCH_ADMIN_MIN_GROUP ? 'Hidden (small group)' : String(n);
}

// ---------------------------------------------------------------------------
// Notifications (no content, no athlete name) — §1.7
// ---------------------------------------------------------------------------

export const PSYCH_NOTIFICATIONS = {
  checkInReady: 'A check-in is ready',
  sharedWithYou: 'Your psychologist shared something with you',
  newItem: 'You have a new item',
  riskRaised: 'Urgent: an item needs your attention',
  riskEscalated: 'A risk flag needs attention',
  leadAction: 'A Safeguarding Lead recorded an action',
  referralSeen: 'Your referral has been seen',
  remindAdmin: 'Psychology set-up needs attention',
} as const;

export const PSYCH_CRISIS = {
  title: 'Need help now?',
  teleManas: 'Call Tele-MANAS 14416',
  tollFree: 'Call 1800-891-4416 (free, 24×7)',
  telTeleManas: 'tel:14416',
  telTollFree: 'tel:18008914416',
} as const;

// ---------------------------------------------------------------------------
// Referral (P2): one open referral per athlete
// ---------------------------------------------------------------------------

/** Referred, Seen and Support in place keep the case open; a new referral is added to it. */
export function hasOpenSupportCase(psychology: PsychologyState, athleteId: string): boolean {
  const state = supportCaseFor(psychology, athleteId).state;
  return state === 'Referred' || state === 'Seen' || state === 'Support in place';
}

export const PSYCH_REFERRAL_NOTE_MAX = 200;

export function psychAgeGroup(athlete: Athlete, today: string): 'Under 16' | '16-17' | '18+' {
  const age = psychAgeOnDate(athlete.dateOfBirth, today);
  if (age < 16) return 'Under 16';
  if (age < 18) return '16-17';
  return '18+';
}

// ---------------------------------------------------------------------------
// Psychologist queue (§6.4): fixed section order, oldest first, one action per row
// ---------------------------------------------------------------------------

export type PsychQueueSectionKey =
  | 'risk'
  | 'referrals'
  | 'review'
  | 'ready'
  | 'recheck'
  | 'event';

export const PSYCH_QUEUE_SECTIONS: Array<{ key: PsychQueueSectionKey; title: string; screening: boolean }> = [
  { key: 'risk', title: 'Risk flags', screening: false },
  { key: 'referrals', title: 'New referrals', screening: false },
  { key: 'review', title: 'To review', screening: true },
  { key: 'ready', title: 'Ready to screen', screening: true },
  { key: 'recheck', title: 'Re-checks due', screening: true },
  { key: 'event', title: 'Consider a check-in', screening: true },
];

export interface PsychQueueRow {
  section: PsychQueueSectionKey;
  athleteId: string;
  centreId: string;
  item: string;
  /** YYYY-MM-DD or YYYY-MM-DDTHH:mm; sorted oldest first. */
  waitingSince: string;
  urgency?: 'Routine' | 'Soon';
  flagId?: string;
  flagState?: RiskFlagState;
  roundId?: string;
  eventKey?: string;
}

/** Event prompts look back this many days for a new injury case (flow §3.4, OPEN Y-5). */
export const PSYCH_EVENT_PROMPT_DAYS = 7;

export function psychQueueFor(input: {
  psychology: PsychologyState;
  psychologistId: string;
  athletes: Athlete[];
  rosters: Roster[];
  cases: MedicalCase[];
  today: string;
}): Record<PsychQueueSectionKey, PsychQueueRow[]> {
  const { psychology, psychologistId, athletes, rosters, cases, today } = input;
  const out: Record<PsychQueueSectionKey, PsychQueueRow[]> = {
    risk: [],
    referrals: [],
    review: [],
    ready: [],
    recheck: [],
    event: [],
  };
  const mine = athletes.filter(
    (a) =>
      a.status !== 'Deactivated' &&
      isAssignedPsychologist(psychology, psychologistId, a, rosters, today)
  );
  for (const a of mine) {
    const centreId = centreIdForAthlete(a, rosters);
    const coveredSince =
      activeAssignmentsForAthlete(psychology, a, rosters, today)
        .filter((x) => x.psychologistId === psychologistId)
        .map((x) => x.startOn)
        .sort()[0] ?? today;

    // 1. Risk flags: every flag not closed by a risk record.
    for (const f of psychology.riskFlags.filter((x) => x.athleteId === a.id && !x.closedByRiskRecordId)) {
      const state = riskFlagState(f);
      out.risk.push({
        section: 'risk',
        athleteId: a.id,
        centreId,
        item: state === 'Raised' || state === 'Escalated' ? 'Risk flag raised' : 'Risk record not written',
        waitingSince: f.raisedAt,
        flagId: f.id,
        flagState: state,
      });
    }

    // 2. New referrals.
    const sc = supportCaseFor(psychology, a.id);
    if (sc.state === 'Referred') {
      const refs = psychology.referrals.filter((r) => sc.referralIds.includes(r.id));
      const oldest = refs.map((r) => r.createdAt).sort()[0] ?? sc.updatedAt;
      out.referrals.push({
        section: 'referrals',
        athleteId: a.id,
        centreId,
        item: refs.some((r) => r.isSelf) ? 'Asked to talk' : 'New referral',
        waitingSince: oldest,
        urgency: refs.some((r) => r.urgency === 'Soon') ? 'Soon' : 'Routine',
      });
    }

    // 3. To review: submitted responses in a round with no routing set yet.
    const submitted = psychology.responses.filter((r) => r.athleteId === a.id && r.state === 'Submitted');
    const roundIds = [...new Set(submitted.map((r) => r.roundId))];
    for (const roundId of roundIds) {
      if (psychology.routings.some((x) => x.athleteId === a.id && x.roundId === roundId)) continue;
      const times = submitted.filter((r) => r.roundId === roundId).map((r) => r.submittedAt ?? '').sort();
      out.review.push({
        section: 'review',
        athleteId: a.id,
        centreId,
        item: 'Check-in submitted',
        waitingSince: times[0] || today,
        roundId,
      });
    }

    // 4a. Ready to screen: assigned, never screened.
    const anyResponse = psychology.responses.some((r) => r.athleteId === a.id);
    if (!anyResponse) {
      out.ready.push({
        section: 'ready',
        athleteId: a.id,
        centreId,
        item: 'Induction due',
        waitingSince: coveredSince,
      });
    }

    // 5. Re-checks due: re-check date reached, nothing sent since.
    for (const rt of psychology.routings.filter((x) => x.athleteId === a.id && x.recheckOn && !x.noRecheck)) {
      if (rt.recheckOn! > today) continue;
      const sentSince = psychology.responses.some(
        (r) => r.athleteId === a.id && (r.sentAt ?? '') >= rt.setAt
      );
      if (sentSince) continue;
      out.recheck.push({
        section: 'recheck',
        athleteId: a.id,
        centreId,
        item: 'Re-check due',
        waitingSince: rt.recheckOn!,
        roundId: rt.roundId,
      });
    }

    // 6. Event prompts: a new injury case. No detail is carried.
    const since = addDays(today, -PSYCH_EVENT_PROMPT_DAYS);
    for (const c of cases.filter((x) => x.athleteId === a.id && x.reasonCategory === 'Injury')) {
      const date = c.reportedAt.slice(0, 10);
      const key = `${a.id}:${c.id}`;
      if (date < since || date > today || psychology.dismissedEventPrompts.includes(key)) continue;
      out.event.push({
        section: 'event',
        athleteId: a.id,
        centreId,
        item: 'Consider a check-in',
        waitingSince: date,
        eventKey: key,
      });
    }
  }
  for (const key of Object.keys(out) as PsychQueueSectionKey[]) {
    out[key].sort((x, y) => x.waitingSince.localeCompare(y.waitingSince));
  }
  // "Soon" rows before "Routine", oldest first within each.
  out.referrals.sort(
    (x, y) =>
      Number(y.urgency === 'Soon') - Number(x.urgency === 'Soon') ||
      x.waitingSince.localeCompare(y.waitingSince)
  );
  return out;
}

// ---------------------------------------------------------------------------
// P3 Screening: scoring, bands, routing (§6.4 demo bands only)
// ---------------------------------------------------------------------------

export const STEP1_CODES: InstrumentCode[] = ['APSQ'];

export function instrumentById(
  psychology: PsychologyState,
  instrumentVersionId: string
): InstrumentVersion | undefined {
  return psychology.instruments.find((i) => i.id === instrumentVersionId);
}

/** Items that carry their own scale (e.g. PHQ-A suicide question) are risk-only, not scored. */
function scoredItemIndexes(instrument: InstrumentVersion): number[] {
  if (instrument.code === 'PHQA') {
    return instrument.items.map((it, i) => (it.scale ? -1 : i)).filter((i) => i >= 0);
  }
  return instrument.items.map((_, i) => i);
}

/** AUDIT-C: ≥4 (men) / ≥3 (women). Other genders use the lower threshold (cautious). */
function auditCThreshold(athlete: Athlete): number {
  return athlete.gender === 'Male' ? 4 : 3;
}

export interface ScoredResponse {
  rawScore: number;
  band: string;
  positive: boolean;
  riskItemPositive: boolean;
}

/** Risk item answered at or above its threshold (PHQ-9/PHQ-A item 9 ≥1; PHQ-A suicide question yes). */
export function isRiskAnswer(instrument: InstrumentVersion, itemIndex: number, value: number | null): boolean {
  const t = instrument.items[itemIndex]?.riskThreshold;
  return t !== undefined && value !== null && value !== undefined && value >= t;
}

export function scoreResponse(
  instrument: InstrumentVersion,
  answers: Array<number | null>,
  athlete: Athlete
): ScoredResponse {
  const rawScore = scoredItemIndexes(instrument).reduce((n, i) => n + (answers[i] ?? 0), 0);
  let band = instrument.bands.find((b) => rawScore >= b.min && rawScore <= b.max)?.label ?? 'Not scored';
  if (instrument.code === 'AUDITC') {
    band = rawScore >= auditCThreshold(athlete) ? 'At or above threshold' : 'Below threshold';
  }
  // Positive: threshold instruments at/above threshold; PHQ-9, PHQ-A, GAD-7 at Moderate band or above.
  const positive =
    band === 'At or above threshold' ||
    band === 'Moderate' ||
    band === 'Moderately severe' ||
    band === 'Severe';
  const riskItemPositive = answers.some((v, i) => isRiskAnswer(instrument, i, v));
  return { rawScore, band, positive, riskItemPositive };
}

/** Display: "Moderate (12)". Neutral styling only. */
export function resultLabel(result: Pick<ScreeningResult, 'band' | 'rawScore'>): string {
  return `${result.band} (${result.rawScore})`;
}

export function isResultPositive(result: ScreeningResult): boolean {
  return (
    result.band === 'At or above threshold' ||
    result.band === 'Moderate' ||
    result.band === 'Moderately severe' ||
    result.band === 'Severe'
  );
}

/**
 * Routing for one athlete in one round:
 * any Step 2 positive or a risk item → Step 3b;
 * APSQ positive with all Step 2 negative → Step 3a; else None.
 */
export function routingFor(psychology: PsychologyState, results: ScreeningResult[]): ScreeningRouting {
  const withCode = results.map((r) => ({ r, code: instrumentById(psychology, r.instrumentVersionId)?.code }));
  const risk = results.some((r) => r.riskItemPositive);
  const step2Positive = withCode.some(({ r, code }) => code && !STEP1_CODES.includes(code) && isResultPositive(r));
  if (risk || step2Positive) return 'Step 3b';
  const apsqPositive = withCode.some(({ r, code }) => code === 'APSQ' && isResultPositive(r));
  return apsqPositive ? 'Step 3a' : 'None';
}

export const ROUTING_LABEL: Record<ScreeningRouting, string> = {
  None: 'No further step',
  'Step 3a': 'Step 3a: brief support and re-check',
  'Step 3b': 'Step 3b: clinical assessment',
};

/** Step 3a can't be saved without a re-check date or "No re-check" (Y-14, E29). */
export function canSaveRouting(routing: ScreeningRouting, recheckOn?: string, noRecheck?: boolean): boolean {
  if (routing !== 'Step 3a') return true;
  return Boolean(recheckOn) || Boolean(noRecheck);
}

/** E12: a result in a different language from the previous result of the same instrument. */
export function isDifferentLanguage(psychology: PsychologyState, result: ScreeningResult): boolean {
  const inst = instrumentById(psychology, result.instrumentVersionId);
  if (!inst) return false;
  const previous = psychology.results
    .filter(
      (r) =>
        r.athleteId === result.athleteId &&
        r.id !== result.id &&
        r.computedAt < result.computedAt &&
        instrumentById(psychology, r.instrumentVersionId)?.code === inst.code
    )
    .sort((a, b) => b.computedAt.localeCompare(a.computedAt))[0];
  if (!previous) return false;
  return instrumentById(psychology, previous.instrumentVersionId)?.language !== inst.language;
}

export function responsesFor(
  psychology: PsychologyState,
  athleteId: string,
  roundId: string
): ScreeningResponse[] {
  return psychology.responses.filter((r) => r.athleteId === athleteId && r.roundId === roundId);
}

export function isResponseComplete(psychology: PsychologyState, response: ScreeningResponse): boolean {
  const inst = instrumentById(psychology, response.instrumentVersionId);
  if (!inst) return false;
  return inst.items.every((_, i) => response.answers[i] !== null && response.answers[i] !== undefined);
}

/** Athlete's open check-ins: round started, not closed, something left to fill. */
export function openCheckInsFor(
  psychology: PsychologyState,
  athlete: Athlete,
  today: string
): Array<{ round: ScreeningRound; responses: ScreeningResponse[] }> {
  const out: Array<{ round: ScreeningRound; responses: ScreeningResponse[] }> = [];
  for (const round of psychology.rounds) {
    if (today < round.dueFrom || today > round.closesOn) continue;
    const mine = responsesFor(psychology, athlete.id, round.id).filter((r) => r.mode === 'Self');
    if (mine.length === 0) continue;
    if (mine.some((r) => r.state === 'Declined')) continue;
    if (mine.every((r) => r.state === 'Submitted')) continue;
    out.push({ round, responses: mine });
  }
  return out;
}

/** Who can be named as an internal supervising clinician: valid Clinical credential. */
export function validClinicalUserIds(psychology: PsychologyState, today: string): string[] {
  return psychology.credentials
    .filter((c) => effectiveCredentialType(psychology, c.userId, today) === 'Clinical')
    .map((c) => c.userId);
}

/** E4: an internal Step 3b record left open by someone who can no longer open Step 3b. */
export function clinicalNeedsClinician(
  psychology: PsychologyState,
  athleteId: string,
  today: string
): boolean {
  return psychology.clinicalRecords.some(
    (r) =>
      r.athleteId === athleteId &&
      r.kind === 'Internal' &&
      !r.closedAt &&
      effectiveCredentialType(psychology, r.openedBy, today) !== 'Clinical'
  );
}

// ---------------------------------------------------------------------------
// P4 Risk and safeguarding
// ---------------------------------------------------------------------------

/** Shift a YYYY-MM-DDTHH:mm stamp by minutes (local, no timezone maths beyond the browser's). */
export function shiftClock(clock: string, minutes: number): string {
  const d = new Date(`${clock}:00`);
  d.setMinutes(d.getMinutes() + minutes);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "3 h 20 min" since a stamp. */
export function timeSince(from: string, now: string): string {
  const mins = Math.max(0, Math.round(hoursBetween(from, now) * 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

/**
 * Fallback recipients: the centre's Safeguarding Leads, excluding the assigned Psychologist
 * (E2: if the Psychologist is a Lead, the fallback goes to the other Lead).
 */
export function escalationRecipients(
  psychology: PsychologyState,
  athlete: Athlete,
  rosters: Roster[],
  today: string
): string[] {
  const psychId = assignedPsychologistId(psychology, athlete, rosters, today);
  return leadsForCentre(psychology, centreIdForAthlete(athlete, rosters)).filter((id) => id !== psychId);
}

/** Is this user a Safeguarding Lead for the athlete's centre? (role-independent, E18) */
export function isLeadForAthlete(
  psychology: PsychologyState,
  userId: string,
  athlete: Athlete,
  rosters: Roster[]
): boolean {
  return leadsForCentre(psychology, centreIdForAthlete(athlete, rosters)).includes(userId);
}

/** Flags a Lead may see: escalated, at a centre where they are a Lead. Open flags first. */
export function flagsForLead(
  psychology: PsychologyState,
  userId: string,
  athletes: Athlete[],
  rosters: Roster[]
): RiskFlag[] {
  return psychology.riskFlags
    .filter((f) => {
      const a = athletes.find((x) => x.id === f.athleteId);
      return Boolean(a && f.escalatedToLeadAt && isLeadForAthlete(psychology, userId, a, rosters));
    })
    .sort(
      (x, y) =>
        Number(Boolean(x.closedByRiskRecordId)) - Number(Boolean(y.closedByRiskRecordId)) ||
        x.raisedAt.localeCompare(y.raisedAt)
    );
}

export const RISK_FLAG_STATE_LABEL: Record<RiskFlagState, string> = {
  Raised: 'Raised',
  Opened: 'Opened',
  Escalated: 'Escalated',
  'Lead acting': 'Lead acting',
  Recorded: 'Recorded',
};

export const RISK_HELP = {
  title: "You don't have to handle this alone",
  continue: 'Continue the questions',
} as const;

// ---------------------------------------------------------------------------
// P5 Admin counts (§6.9): counts only, groups under 5 hidden, no names/scores/bands
// ---------------------------------------------------------------------------

export interface PsychCountsRow {
  key: string;
  label: string;
  groupSize: number;
  inductionDone: string;
  roundsDue: string;
  checkInsCompleted: string;
  referralsOpen: string;
  sessionsHeld: string;
  declined: string;
  notCompleted: string;
}

function countsFor(
  key: string,
  label: string,
  athleteIds: string[],
  rosterIds: string[],
  psychology: PsychologyState,
  sessions: TrainingSession[],
  today: string
): PsychCountsRow {
  const n = athleteIds.length;
  const ids = new Set(athleteIds);
  const roundById = new Map(psychology.rounds.map((r) => [r.id, r]));
  const inductionDone = athleteIds.filter((aid) =>
    psychology.responses.some(
      (r) => r.athleteId === aid && r.state === 'Submitted' && roundById.get(r.roundId)?.type === 'Induction'
    )
  ).length;
  const rosterRounds = psychology.rounds.filter(
    (r) => 'rosterId' in r.target && rosterIds.includes((r.target as { rosterId: string }).rosterId) && r.dueFrom <= today
  );
  // One check-in = one athlete in one round.
  const pairs = new Map<string, ScreeningResponse['state'][]>();
  for (const r of psychology.responses) {
    if (!ids.has(r.athleteId)) continue;
    const k = `${r.roundId}|${r.athleteId}`;
    pairs.set(k, [...(pairs.get(k) ?? []), effectiveResponseState(r, roundById.get(r.roundId), today)]);
  }
  const states = [...pairs.values()];
  const completed = states.filter((st) => st.every((x) => x === 'Submitted')).length;
  const declined = states.filter((st) => st.includes('Declined')).length;
  const notCompleted = states.filter((st) => !st.includes('Declined') && st.includes('Not completed')).length;
  const referralsOpen = psychology.supportCases.filter(
    (c) => ids.has(c.athleteId) && (c.state === 'Referred' || c.state === 'Seen')
  ).length;
  const sessionsHeld = sessions.filter(
    (s) => s.type === 'Psychology' && s.date <= today && s.athleteIds.some((a) => ids.has(a))
  ).length;
  const mask = (v: string | number) => maskPsychCount(0, n) === 'Hidden (small group)' ? 'Hidden (small group)' : String(v);
  return {
    key,
    label,
    groupSize: n,
    inductionDone: mask(n ? `${Math.round((inductionDone / n) * 100)}%` : '0%'),
    roundsDue: mask(rosterRounds.length),
    checkInsCompleted: mask(completed),
    referralsOpen: mask(referralsOpen),
    sessionsHeld: mask(sessionsHeld),
    declined: mask(declined),
    notCompleted: mask(notCompleted),
  };
}

export function adminCounts(
  centre: Centre,
  psychology: PsychologyState,
  rosters: Roster[],
  athletes: Athlete[],
  sessions: TrainingSession[],
  today: string
): { centre: PsychCountsRow; rosters: PsychCountsRow[] } {
  const centreRosters = rosters.filter((r) => centreIdForRoster(r) === centre.id);
  const active = athletes.filter((a) => a.status !== 'Deactivated');
  const rows = centreRosters.map((r) =>
    countsFor(
      r.id,
      r.name,
      active.filter((a) => a.rosterId === r.id).map((a) => a.id),
      [r.id],
      psychology,
      sessions,
      today
    )
  );
  const centreRow = countsFor(
    centre.id,
    `${centre.name} (all rosters)`,
    active.filter((a) => centreIdForAthlete(a, rosters) === centre.id).map((a) => a.id),
    centreRosters.map((r) => r.id),
    psychology,
    sessions,
    today
  );
  return { centre: centreRow, rosters: rows };
}

export const PSYCH_COUNT_COLUMNS: Array<{ key: keyof PsychCountsRow; label: string }> = [
  { key: 'inductionDone', label: 'Induction screening done' },
  { key: 'roundsDue', label: 'Rounds due' },
  { key: 'checkInsCompleted', label: 'Check-ins completed' },
  { key: 'referralsOpen', label: 'Referrals open' },
  { key: 'sessionsHeld', label: 'Sessions held' },
  { key: 'declined', label: 'Declined' },
  { key: 'notCompleted', label: 'Not completed' },
];
