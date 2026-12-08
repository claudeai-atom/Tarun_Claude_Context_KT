// Psychology flow types (psychology_flow.md v0.2, prototype update 10).
// Data class 'psychology': stricter than medical. Nothing outside the psychology
// components, psychologyRules.ts, AthleteProfilePage, AppShell and the athlete
// experience may read the `psychology` store slice.

export type PsychCredentialType = 'Clinical' | 'Performance';

export interface PsychCredential {
  userId: string;
  type: PsychCredentialType;
  registrationNo?: string;
  expiresOn?: string; // YYYY-MM-DD
  recordedBy: string;
  recordedAt: string; // YYYY-MM-DDTHH:mm
}

export interface SafeguardingLead {
  userId: string;
  centreId: string;
  setBy: string;
  setAt: string;
}

export const PSYCH_HELPLINE = 'Tele-MANAS 14416 / 1800-891-4416';

export interface EmergencyPlan {
  centreId: string;
  leadUserIds: string[];
  regionalDirectorContact: string;
  emergencyService: string;
  psychiatricService: string;
  policeStation: string;
  sjpuContact?: string;
  helpline: string; // fixed PSYCH_HELPLINE
  updatedBy: string;
  updatedAt: string;
}

export type PsychAssignmentStatus = 'Active' | 'Ends soon' | 'Ended';

export interface PsychAssignment {
  id: string;
  psychologistId: string;
  target: { rosterId: string } | { athleteId: string };
  startOn: string;
  endOn: string; // required
  endedEarlyAt?: string;
  createdBy: string;
  createdAt: string;
}

export interface PsychRosterJoinPrompt {
  id: string;
  assignmentId: string;
  rosterId: string;
  athleteId: string;
  createdAt: string;
  status: 'Pending' | 'Added' | 'Not now';
  decidedAt?: string;
}


export type PsychUrgency = 'Routine' | 'Soon';

export interface PsychReferral {
  id: string;
  athleteId: string;
  referrerId: string;
  referrerRole: string;
  isSelf: boolean;
  urgency: PsychUrgency;
  note?: string; // ≤200
  createdAt: string;
}

export type SupportCaseState = 'None' | 'Referred' | 'Seen' | 'Support in place' | 'Closed';

export interface SupportCase {
  athleteId: string;
  state: SupportCaseState;
  referralIds: string[];
  recheckOn?: string;
  noRecheck?: boolean;
  updatedAt: string;
}

export interface CaseSupervision {
  athleteId: string;
  supervisor: { userId: string } | { externalName: string; registrationNo: string };
  setBy: string;
  setAt: string;
}

export type InstrumentCode =
  | 'APSQ'
  | 'GAD7'
  | 'PHQ9'
  | 'PHQA'
  | 'ASSQ'
  | 'AUDITC'
  | 'CAGEAID'
  | 'BEDAQ';

export interface InstrumentScaleOption {
  value: number;
  label: string;
}

export interface InstrumentItem {
  id: string;
  text: string;
  /** Item-specific scale; falls back to the instrument scale. */
  scale?: InstrumentScaleOption[];
  /** Risk item (PHQ-9 / PHQ-A item 9 ≥1; PHQ-A suicide question = yes). */
  riskThreshold?: number;
}

export interface InstrumentVersion {
  id: string;
  code: InstrumentCode;
  name: string;
  language: 'English' | 'Hindi';
  version: string;
  items: InstrumentItem[];
  scale: InstrumentScaleOption[];
  bands: Array<{ min: number; max: number; label: string }>;
  attribution: string;
  demoWording: boolean;
  retired: boolean;
}

export type ScreeningRoundType = 'Induction' | 'Periodic' | 'Event';

export interface ScreeningRound {
  id: string;
  type: ScreeningRoundType;
  label: string;
  target: { rosterId: string } | { athleteId: string };
  dueFrom: string;
  closesOn: string;
  step2Mode: 'All' | 'AfterPositiveAPSQ';
  createdBy: string;
  createdAt: string;
}

export type ScreeningResponseState =
  | 'Not started'
  | 'Draft'
  | 'Submitted'
  | 'Declined'
  | 'Not completed';

export interface ScreeningResponse {
  id: string;
  roundId: string;
  athleteId: string;
  instrumentVersionId: string;
  answers: Array<number | null>;
  mode: 'Self' | 'Interview';
  language: 'English' | 'Hindi';
  state: ScreeningResponseState;
  sentAt?: string;
  submittedAt?: string;
  updatedAt?: string;
}

export type ScreeningRouting = 'None' | 'Step 3a' | 'Step 3b';

export interface ScreeningResult {
  id: string;
  responseId: string;
  athleteId: string;
  roundId: string;
  instrumentVersionId: string;
  rawScore: number;
  band: string;
  subscales?: Record<string, number>;
  riskItemPositive: boolean;
  computedAt: string;
}

/** Routing is per athlete per round (set on review). */
export interface RoundRouting {
  athleteId: string;
  roundId: string;
  routing: ScreeningRouting;
  recheckOn?: string;
  noRecheck?: boolean;
  setBy: string;
  setAt: string;
}

export interface ClinicalAssessmentRecord {
  id: string;
  athleteId: string;
  kind: 'Internal' | 'External referral';
  openedBy: string;
  openedAt: string;
  closedBy?: string;
  closedAt?: string;
  externalClinician?: string;
  externalDate?: string;
}

export interface CaseNoteVersion {
  text: string;
  presentingConcern?: string;
  plan?: string;
  reviewOn?: string;
  at: string;
}

export interface CaseNote {
  id: string;
  athleteId: string;
  authorId: string;
  versions: CaseNoteVersion[];
  linkedSessionId?: string;
}

export interface ResultRelease {
  id: string;
  resultId: string;
  athleteId: string;
  releasedBy: string;
  plainWords: string;
  note?: string;
  at: string;
  retractedAt?: string;
  retractedBy?: string;
}

export interface SharedGoal {
  id: string;
  athleteId: string;
  text: string;
  publishedBy: string;
  at: string;
  withdrawnAt?: string;
}

export interface RiskLeadAction {
  leadId: string;
  action: RiskAction;
  contacted: { role: string; name: string };
  at: string;
}

export interface RiskFlag {
  id: string;
  athleteId: string;
  source: 'Item' | 'Session';
  responseId?: string;
  raisedAt: string;
  openedByPsychAt?: string;
  escalatedToLeadAt?: string;
  leadActions: RiskLeadAction[];
  closedByRiskRecordId?: string;
}

export type RiskFlagState = 'Raised' | 'Opened' | 'Escalated' | 'Lead acting' | 'Recorded';

export const RISK_ACTIONS = [
  'Spoke with athlete',
  'Safety plan made',
  'Contacted Safeguarding Lead',
  'Contacted emergency services',
  'Referred to psychiatrist',
  'Other',
] as const;
export type RiskAction = (typeof RISK_ACTIONS)[number];

export interface RiskRecord {
  id: string;
  flagId: string;
  actions: RiskAction[];
  contacted: Array<{ role: string; name: string }>;
  minimumInfoShared: string;
  necessaryOnlyConfirmed: boolean;
  guardianInformed: 'Yes' | 'No' | 'Not applicable';
  guardianReason?: string;
  at: string;
  by: string;
}

export interface SafeguardingDisclosure {
  id: string;
  athleteId: string;
  reportedBy: string;
  policeStationOrSjpu: string;
  reportedAt: string;
  complaintRef: string;
  regionalDirectorInformed: boolean;
  at: string;
}

export interface PsychAccessLogEntry {
  id: string;
  athleteId: string;
  viewerId: string;
  viewerName: string;
  viewerRole: string;
  what: 'Record' | 'Result' | 'Note' | 'RiskRecord' | 'Denied' | 'Handover' | 'Shared' | 'Stopped sharing';
  at: string;
}

/** The whole psychology store slice. */
export interface PsychologyState {
  credentials: PsychCredential[];
  safeguardingLeads: SafeguardingLead[];
  emergencyPlans: EmergencyPlan[];
  assignments: PsychAssignment[];
  rosterJoinPrompts: PsychRosterJoinPrompt[];
  referrals: PsychReferral[];
  supportCases: SupportCase[];
  supervisions: CaseSupervision[];
  instruments: InstrumentVersion[];
  rounds: ScreeningRound[];
  responses: ScreeningResponse[];
  results: ScreeningResult[];
  routings: RoundRouting[];
  clinicalRecords: ClinicalAssessmentRecord[];
  notes: CaseNote[];
  releases: ResultRelease[];
  goals: SharedGoal[];
  riskFlags: RiskFlag[];
  riskRecords: RiskRecord[];
  disclosures: SafeguardingDisclosure[];
  accessLog: PsychAccessLogEntry[];
  /** "Not now" on event check-in prompts, keyed `${athleteId}:${caseId}`. */
  dismissedEventPrompts: string[];
}
