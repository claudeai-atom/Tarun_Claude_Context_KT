// Psychology store actions (prompt 10). Every action goes through psychologyRules.
import {
  activeInstrumentVersion,
  assignedPsychologistId,
  canOpenStep3b,
  canRunStep12,
  canSaveRouting,
  canStartScreeningAtCentre,
  centreIdForAthlete,
  centreReadiness,
  instrumentById,
  isResponseComplete,
  isRiskAnswer,
  responsesFor,
  routingFor,
  scoreResponse,
  screeningBlockedMessage,
  screeningSetFor,
  STEP1_CODES,
  validClinicalUserIds,
  escalationRecipients,
  isLeadForAthlete,
  shiftClock,
  shouldEscalate,
  canManagePsychSetup,
  canOpenSealedRecord,
  canReferToPsychology,
  hasOpenSupportCase,
  isAssignedPsychologist,
  isPsychMinor,
  PSYCH_NOTIFICATIONS,
  PSYCH_REFERRAL_NOTE_MAX,
  supportCaseFor,
} from '../lib/psychologyRules';
import { parseClock } from '../lib/utils';
import type {
  AppNotification,
  CaseNote,
  CaseSupervision,
  ResultRelease,
  SharedGoal,
  ClinicalAssessmentRecord,
  InstrumentCode,
  RiskAction,
  RiskFlag,
  RiskRecord,
  RoundRouting,
  SafeguardingDisclosure,
  ScreeningResponse,
  ScreeningResult,
  ScreeningRound,
  EmergencyPlan,
  PsychAccessLogEntry,
  PsychAssignment,
  PsychCredentialType,
  PsychologyState,
  PsychReferral,
  PsychUrgency,
  Role,
  SupportCase,
} from '../types/ams';
import { PSYCH_HELPLINE } from '../types/ams';
import type { AmsStore } from './useAmsStore';

type Result = { ok: boolean; error?: string };
type SetFn = (
  partial: Partial<AmsStore> | ((s: AmsStore) => Partial<AmsStore>)
) => void;
type GetFn = () => AmsStore;

export interface PsychologyActions {
  psychLogAccess: (athleteId: string, what: PsychAccessLogEntry['what']) => void;
  psychRecordCredential: (input: {
    userId: string;
    type: PsychCredentialType;
    registrationNo?: string;
    expiresOn?: string;
  }) => Result;
  psychSetLead: (userId: string, centreId: string, isLead: boolean) => Result;
  psychSaveEmergencyPlan: (
    input: Omit<EmergencyPlan, 'helpline' | 'updatedBy' | 'updatedAt' | 'leadUserIds'>
  ) => Result;
  psychCreateAssignment: (input: {
    psychologistId: string;
    target: PsychAssignment['target'];
    startOn: string;
    endOn: string;
  }) => Result;
  psychEndAssignment: (assignmentId: string) => Result;
  psychRespondJoinPrompt: (promptId: string, add: boolean) => Result;
  psychRemindAdmin: () => Result;
  // P2: referral, queue, support status
  psychRefer: (input: { athleteId: string; urgency: PsychUrgency; note?: string }) => Result & {
    merged?: boolean;
  };
  psychMarkSeen: (athleteId: string) => Result;
  psychSetSupportState: (athleteId: string, state: 'Support in place' | 'Closed') => Result;
  psychOpenRiskFlag: (flagId: string) => Result;
  psychDismissEventPrompt: (eventKey: string) => Result;
  // P3: screening
  psychCreateRound: (input: {
    type: ScreeningRound['type'];
    label: string;
    target: ScreeningRound['target'];
    dueFrom: string;
    closesOn: string;
    step2Mode: ScreeningRound['step2Mode'];
    extraCodes?: InstrumentCode[];
    mode?: 'Self' | 'Interview';
  }) => Result & { roundId?: string; included?: string[]; skipped?: string[] };
  psychUpdateRoundDates: (roundId: string, dueFrom: string, closesOn: string) => Result;
  psychSetResponseLanguage: (responseId: string, language: 'English' | 'Hindi') => Result;
  psychSaveAnswer: (responseId: string, itemIndex: number, value: number) => Result & { riskRaised?: boolean };
  psychDeclineRound: (roundId: string) => Result;
  psychSubmitRound: (roundId: string, athleteId: string) => Result & { riskPositive?: boolean };
  psychSaveRouting: (input: { athleteId: string; roundId: string; recheckOn?: string; noRecheck?: boolean }) => Result;
  psychSetSupervision: (athleteId: string, supervisor: CaseSupervision['supervisor']) => Result;
  psychOpenClinicalAssessment: (athleteId: string) => Result;
  psychCloseClinicalAssessment: (recordId: string) => Result;
  psychRecordExternalReferral: (input: { athleteId: string; clinician: string; date: string }) => Result;
  // P4: risk and safeguarding
  psychRunEscalations: () => void;
  psychMarkRisk: (athleteId: string) => Result & { flagId?: string };
  psychWriteRiskRecord: (input: Omit<RiskRecord, 'id' | 'at' | 'by'>) => Result;
  psychLeadRecordAction: (input: {
    flagId: string;
    action: RiskAction;
    contacted: { role: string; name: string };
    at: string;
  }) => Result;
  psychRecordDisclosure: (input: Omit<SafeguardingDisclosure, 'id' | 'at' | 'reportedBy'>) => Result;
  // P5: notes, releases, goals
  psychSaveNote: (input: {
    noteId?: string;
    athleteId: string;
    text: string;
    presentingConcern?: string;
    plan?: string;
    reviewOn?: string;
    linkedSessionId?: string;
  }) => Result;
  psychShareResult: (input: { resultId: string; plainWords: string; note?: string }) => Result;
  psychStopSharing: (releaseId: string) => Result;
  psychPublishGoal: (athleteId: string, text: string) => Result;
  psychWithdrawGoal: (goalId: string) => Result;
}

let counter = 0;
const pid = (prefix: string) =>
  `${prefix}-${(++counter).toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/** Neutral notification: fixed text, no athlete name, no content. */
export function psychNotification(
  message: string,
  clock: string,
  target: { userId?: string; role?: Role }
): AppNotification {
  return {
    id: pid('psy-notif'),
    targetUserId: target.userId,
    targetRole: target.role,
    message,
    createdAt: clock,
    read: false,
  };
}

function userForAthlete(s: AmsStore, athleteId: string) {
  return s.users.find((u) => u.athleteId === athleteId);
}


function sealedOk(s: AmsStore, athleteId: string): boolean {
  const athlete = s.athletes.find((a) => a.id === athleteId);
  const { date: today } = parseClock(s.demoClock);
  const user = s.users.find((u) => u.id === s.activeUserId);
  return Boolean(
    athlete && canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today)
  );
}

export function createPsychologyActions(set: SetFn, get: GetFn): PsychologyActions {
  const notifyAthlete = (s: AmsStore, athleteId: string, message: string) => {
    const u = userForAthlete(s, athleteId);
    if (!u) return;
    set((st) => ({ notifications: [psychNotification(message, st.demoClock, { userId: u.id }), ...st.notifications] }));
  };
  const withPsych = (fn: (p: PsychologyState, s: AmsStore) => Partial<PsychologyState>) =>
    set((s) => ({ psychology: { ...s.psychology, ...fn(s.psychology, s) } }));

  const notAdmin: Result = { ok: false, error: 'Only Admin can change psychology set-up.' };

  return {
    psychLogAccess: (athleteId, what) => {
      const s = get();
      const viewer = s.users.find((u) => u.id === s.activeUserId);
      const entry: PsychAccessLogEntry = {
        id: pid('psy-log'),
        athleteId,
        viewerId: s.activeUserId,
        viewerName: viewer?.name ?? s.activeRole,
        viewerRole: s.activeRole,
        what,
        at: s.demoClock,
      };
      withPsych((p) => ({ accessLog: [entry, ...p.accessLog].slice(0, 300) }));
    },

    psychRecordCredential: ({ userId, type, registrationNo, expiresOn }) => {
      const s = get();
      if (!canManagePsychSetup(s.activeRole)) return notAdmin;
      if (type === 'Clinical' && !registrationNo?.trim())
        return { ok: false, error: 'Enter the registration number for a Clinical credential.' };
      withPsych((p) => ({
        credentials: [
          ...p.credentials.filter((c) => c.userId !== userId),
          {
            userId,
            type,
            registrationNo: registrationNo?.trim() || undefined,
            expiresOn: expiresOn || undefined,
            recordedBy: s.activeUserId,
            recordedAt: s.demoClock,
          },
        ],
      }));
      return { ok: true };
    },

    psychSetLead: (userId, centreId, isLead) => {
      const s = get();
      if (!canManagePsychSetup(s.activeRole)) return notAdmin;
      withPsych((p) => {
        const rest = p.safeguardingLeads.filter(
          (l) => !(l.userId === userId && l.centreId === centreId)
        );
        const leads = isLead
          ? [...rest, { userId, centreId, setBy: s.activeUserId, setAt: s.demoClock }]
          : rest;
        return {
          safeguardingLeads: leads,
          emergencyPlans: p.emergencyPlans.map((pl) =>
            pl.centreId === centreId
              ? { ...pl, leadUserIds: leads.filter((l) => l.centreId === centreId).map((l) => l.userId) }
              : pl
          ),
        };
      });
      return { ok: true };
    },

    psychSaveEmergencyPlan: (input) => {
      const s = get();
      if (!canManagePsychSetup(s.activeRole)) return notAdmin;
      const required: Array<[keyof typeof input, string]> = [
        ['regionalDirectorContact', 'Regional Director contact'],
        ['emergencyService', 'Emergency service'],
        ['psychiatricService', 'Psychiatric service'],
        ['policeStation', 'Police station'],
      ];
      const missing = required.filter(([k]) => !String(input[k] ?? '').trim()).map(([, l]) => l);
      if (missing.length) return { ok: false, error: `Fill in: ${missing.join(', ')}.` };
      withPsych((p) => ({
        emergencyPlans: [
          ...p.emergencyPlans.filter((pl) => pl.centreId !== input.centreId),
          {
            ...input,
            sjpuContact: input.sjpuContact?.trim() || undefined,
            leadUserIds: p.safeguardingLeads
              .filter((l) => l.centreId === input.centreId)
              .map((l) => l.userId),
            helpline: PSYCH_HELPLINE,
            updatedBy: s.activeUserId,
            updatedAt: s.demoClock,
          },
        ],
      }));
      return { ok: true };
    },

    psychCreateAssignment: ({ psychologistId, target, startOn, endOn }) => {
      const s = get();
      if (!canManagePsychSetup(s.activeRole)) return notAdmin;
      if (!endOn) return { ok: false, error: 'Choose an end date.' };
      if (endOn < startOn) return { ok: false, error: 'End date must be on or after the start date.' };
      const { date: today } = parseClock(s.demoClock);
      const assignment: PsychAssignment = {
        id: pid('psy-assign'),
        psychologistId,
        target,
        startOn,
        endOn,
        createdBy: s.activeUserId,
        createdAt: s.demoClock,
      };
      // Handover (E7): if this replaces another psychologist, log it (no content shown to Admin).
      const coveredAthleteIds =
        'athleteId' in target
          ? [target.athleteId]
          : s.athletes.filter((a) => a.rosterId === target.rosterId).map((a) => a.id);
      const replaced = s.psychology.assignments.filter(
        (a) =>
          a.psychologistId !== psychologistId &&
          !a.endedEarlyAt &&
          today <= a.endOn &&
          (('rosterId' in a.target && 'rosterId' in target && a.target.rosterId === target.rosterId) ||
            ('athleteId' in a.target && coveredAthleteIds.includes(a.target.athleteId)))
      );
      const handoverLogs: PsychAccessLogEntry[] =
        replaced.length > 0
          ? coveredAthleteIds.map((athleteId) => ({
              id: pid('psy-log'),
              athleteId,
              viewerId: s.activeUserId,
              viewerName: s.users.find((u) => u.id === s.activeUserId)?.name ?? 'Admin',
              viewerRole: 'Admin',
              what: 'Handover' as const,
              at: s.demoClock,
            }))
          : [];
      withPsych((p) => ({
        assignments: [
          assignment,
          ...p.assignments.map((a) =>
            replaced.some((r) => r.id === a.id) ? { ...a, endedEarlyAt: s.demoClock } : a
          ),
        ],
        accessLog: [...handoverLogs, ...p.accessLog],
      }));
      return { ok: true };
    },

    psychEndAssignment: (assignmentId) => {
      const s = get();
      if (!canManagePsychSetup(s.activeRole)) return notAdmin;
      withPsych((p) => ({
        assignments: p.assignments.map((a) =>
          a.id === assignmentId ? { ...a, endedEarlyAt: s.demoClock } : a
        ),
      }));
      return { ok: true };
    },

    psychRespondJoinPrompt: (promptId, add) => {
      const s = get();
      if (!canManagePsychSetup(s.activeRole)) return notAdmin;
      withPsych((p) => ({
        rosterJoinPrompts: p.rosterJoinPrompts.map((jp) =>
          jp.id === promptId
            ? { ...jp, status: add ? 'Added' : 'Not now', decidedAt: s.demoClock }
            : jp
        ),
      }));
      return { ok: true };
    },

    psychRemindAdmin: () => {
      set((st) => ({
        notifications: [
          psychNotification(PSYCH_NOTIFICATIONS.remindAdmin, st.demoClock, { role: 'Admin' }),
          ...st.notifications,
        ],
      }));
      return { ok: true };
    },

    psychRefer: ({ athleteId, urgency, note }) => {
      const s = get();
      const me = s.users.find((u) => u.id === s.activeUserId);
      const isSelf = s.activeRole === 'Athlete';
      if (isSelf ? me?.athleteId !== athleteId : !canReferToPsychology(s.activeRole))
        return { ok: false, error: 'You cannot refer this athlete.' };
      if (!urgency) return { ok: false, error: 'Choose Routine or Soon.' };
      const trimmed = note?.trim() ?? '';
      if (trimmed.length > PSYCH_REFERRAL_NOTE_MAX)
        return { ok: false, error: `Keep the note to ${PSYCH_REFERRAL_NOTE_MAX} characters.` };
      const athlete = s.athletes.find((a) => a.id === athleteId);
      if (!athlete) return { ok: false, error: 'Athlete not found.' };
      const merged = hasOpenSupportCase(s.psychology, athleteId);
      const referral: PsychReferral = {
        id: pid('psy-ref'),
        athleteId,
        referrerId: s.activeUserId,
        referrerRole: s.activeRole,
        isSelf,
        urgency,
        note: trimmed || undefined,
        createdAt: s.demoClock,
      };
      withPsych((p) => {
        const current = supportCaseFor(p, athleteId);
        const next: SupportCase = merged
          ? { ...current, referralIds: [...current.referralIds, referral.id], updatedAt: s.demoClock }
          : { athleteId, state: 'Referred', referralIds: [referral.id], updatedAt: s.demoClock };
        return {
          referrals: [...p.referrals, referral],
          supportCases: [...p.supportCases.filter((c) => c.athleteId !== athleteId), next],
        };
      });
      const { date: today } = parseClock(s.demoClock);
      const psychId = assignedPsychologistId(s.psychology, athlete, s.rosters, today);
      if (psychId) {
        set((st) => ({
          notifications: [
            psychNotification(PSYCH_NOTIFICATIONS.newItem, st.demoClock, { userId: psychId }),
            ...st.notifications,
          ],
        }));
      }
      return { ok: true, merged };
    },

    psychMarkSeen: (athleteId) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const { date: today } = parseClock(s.demoClock);
      if (
        !athlete ||
        s.activeRole !== 'Psychologist' ||
        !isAssignedPsychologist(s.psychology, s.activeUserId, athlete, s.rosters, today)
      )
        return { ok: false, error: 'Only the assigned psychologist can mark this seen.' };
      const sc = supportCaseFor(s.psychology, athleteId);
      if (sc.state !== 'Referred') return { ok: false, error: 'This referral is already seen.' };
      withPsych((p) => ({
        supportCases: p.supportCases.map((c) =>
          c.athleteId === athleteId ? { ...c, state: 'Seen', updatedAt: s.demoClock } : c
        ),
      }));
      const referrerIds = [
        ...new Set(
          s.psychology.referrals
            .filter((r) => sc.referralIds.includes(r.id) && !r.isSelf)
            .map((r) => r.referrerId)
        ),
      ];
      if (referrerIds.length) {
        set((st) => ({
          notifications: [
            ...referrerIds.map((userId) =>
              psychNotification(PSYCH_NOTIFICATIONS.referralSeen, st.demoClock, { userId })
            ),
            ...st.notifications,
          ],
        }));
      }
      return { ok: true };
    },

    psychSetSupportState: (athleteId, state) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      if (
        !athlete ||
        !canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today)
      )
        return { ok: false, error: 'Only the assigned psychologist can change support status.' };
      withPsych((p) => {
        const current = supportCaseFor(p, athleteId);
        return {
          supportCases: [
            ...p.supportCases.filter((c) => c.athleteId !== athleteId),
            { ...current, state, updatedAt: s.demoClock },
          ],
        };
      });
      return { ok: true };
    },

    psychOpenRiskFlag: (flagId) => {
      const s = get();
      const flag = s.psychology.riskFlags.find((f) => f.id === flagId);
      const athlete = s.athletes.find((a) => a.id === flag?.athleteId);
      const { date: today } = parseClock(s.demoClock);
      if (
        !flag ||
        !athlete ||
        s.activeRole !== 'Psychologist' ||
        !isAssignedPsychologist(s.psychology, s.activeUserId, athlete, s.rosters, today)
      )
        return { ok: false, error: 'Only the assigned psychologist can open this flag.' };
      // Only openedByPsychAt stops the 4 h timer.
      if (!flag.openedByPsychAt) {
        withPsych((p) => ({
          riskFlags: p.riskFlags.map((f) => (f.id === flagId ? { ...f, openedByPsychAt: s.demoClock } : f)),
        }));
      }
      get().psychLogAccess(athlete.id, 'Record');
      return { ok: true };
    },

    psychDismissEventPrompt: (eventKey) => {
      const s = get();
      if (s.activeRole !== 'Psychologist') return { ok: false, error: 'Only the psychologist can do this.' };
      withPsych((p) => ({ dismissedEventPrompts: [...new Set([...p.dismissedEventPrompts, eventKey])] }));
      return { ok: true };
    },

    psychCreateRound: ({ type, label, target, dueFrom, closesOn, step2Mode, extraCodes = [], mode = 'Self' }) => {
      const s = get();
      const { date: today } = parseClock(s.demoClock);
      const isAdmin = s.activeRole === 'Admin';
      const isPsych = s.activeRole === 'Psychologist';
      if (!isAdmin && !isPsych) return { ok: false, error: 'Only Admin or the Psychologist can create a round.' };
      if (isAdmin && !('rosterId' in target)) return { ok: false, error: 'Admin creates rounds for a roster.' };
      if (!dueFrom || !closesOn) return { ok: false, error: 'Choose a start date and a close date.' };
      if (closesOn < dueFrom) return { ok: false, error: 'The close date must be on or after the start date.' };
      const candidates =
        'athleteId' in target
          ? s.athletes.filter((a) => a.id === target.athleteId)
          : s.athletes.filter((a) => a.rosterId === target.rosterId && a.status !== 'Deactivated');
      if (candidates.length === 0) return { ok: false, error: 'No athletes in this target.' };
      // Centre gate (0 Leads or no emergency plan blocks).
      const centreIds = [...new Set(candidates.map((a) => centreIdForAthlete(a, s.rosters)))];
      for (const cid of centreIds) {
        const centre = s.centres.find((c) => c.id === cid);
        if (!centre) continue;
        const gate = canStartScreeningAtCentre(centreReadiness(centre, s.psychology, s.rosters, s.athletes, today));
        if (!gate.allowed) return { ok: false, error: screeningBlockedMessage(gate) };
      }
      const included: string[] = [];
      const skipped: string[] = [];
      const roundId = pid('psy-round');
      const responses: ScreeningResponse[] = [];
      for (const a of candidates) {
        const psychId = assignedPsychologistId(s.psychology, a, s.rosters, today);
        if (isPsych && psychId !== s.activeUserId) {
          skipped.push(a.id);
          continue;
        }
        if (!psychId) {
          skipped.push(a.id);
          continue;
        }
        if (!canRunStep12(s.psychology, psychId, a.id, today)) {
          if ('athleteId' in target) return { ok: false, error: 'Name a supervising clinician first.' };
          skipped.push(a.id);
          continue;
        }
        // Set by age on the day the round is created (E5); retired versions are never used (E13).
        const set = screeningSetFor(a, today);
        let codes = [...set.codes, ...extraCodes.filter((c) => set.optional.includes(c))];
        if (step2Mode === 'AfterPositiveAPSQ' && codes.some((c) => STEP1_CODES.includes(c))) {
          codes = codes.filter((c) => STEP1_CODES.includes(c));
        }
        for (const code of codes) {
          const inst = activeInstrumentVersion(s.psychology.instruments, code, 'English');
          if (!inst) continue;
          responses.push({
            id: pid('psy-resp'),
            roundId,
            athleteId: a.id,
            instrumentVersionId: inst.id,
            answers: [],
            mode,
            language: 'English',
            state: 'Not started',
            sentAt: s.demoClock,
          });
        }
        included.push(a.id);
      }
      if (included.length === 0)
        return { ok: false, error: 'No athlete can be included yet (assignment or supervision missing).', skipped };
      const round: ScreeningRound = {
        id: roundId,
        type,
        label: label.trim() || `${type} round`,
        target,
        dueFrom,
        closesOn,
        step2Mode,
        createdBy: s.activeUserId,
        createdAt: s.demoClock,
      };
      withPsych((p) => ({ rounds: [...p.rounds, round], responses: [...p.responses, ...responses] }));
      if (mode === 'Self') {
        const notes = included
          .map((aid) => userForAthlete(s, aid))
          .filter((u): u is NonNullable<typeof u> => Boolean(u))
          .map((u) => psychNotification(PSYCH_NOTIFICATIONS.checkInReady, s.demoClock, { userId: u.id }));
        set((st) => ({ notifications: [...notes, ...st.notifications] }));
      }
      return { ok: true, roundId, included, skipped };
    },

    psychUpdateRoundDates: (roundId, dueFrom, closesOn) => {
      const s = get();
      const round = s.psychology.rounds.find((r) => r.id === roundId);
      if (!round) return { ok: false, error: 'Round not found.' };
      if (s.activeRole !== 'Admin' && round.createdBy !== s.activeUserId)
        return { ok: false, error: 'Only Admin or the round creator can change dates.' };
      if (!dueFrom || !closesOn || closesOn < dueFrom)
        return { ok: false, error: 'The close date must be on or after the start date.' };
      withPsych((p) => ({ rounds: p.rounds.map((r) => (r.id === roundId ? { ...r, dueFrom, closesOn } : r)) }));
      return { ok: true };
    },

    psychSetResponseLanguage: (responseId, language) => {
      const s = get();
      const resp = s.psychology.responses.find((r) => r.id === responseId);
      const current = resp && instrumentById(s.psychology, resp.instrumentVersionId);
      if (!resp || !current) return { ok: false, error: 'Check-in not found.' };
      if (resp.answers.some((v) => v !== null && v !== undefined))
        return { ok: false, error: 'Language can only change before the first answer.' };
      const next = activeInstrumentVersion(s.psychology.instruments, current.code, language);
      if (!next) return { ok: false, error: 'English only.' };
      withPsych((p) => ({
        responses: p.responses.map((r) =>
          r.id === responseId ? { ...r, instrumentVersionId: next.id, language } : r
        ),
      }));
      return { ok: true };
    },

    psychSaveAnswer: (responseId, itemIndex, value) => {
      const s = get();
      const resp = s.psychology.responses.find((r) => r.id === responseId);
      const athlete = s.athletes.find((a) => a.id === resp?.athleteId);
      const round = s.psychology.rounds.find((r) => r.id === resp?.roundId);
      const inst = resp && instrumentById(s.psychology, resp.instrumentVersionId);
      if (!resp || !athlete || !round || !inst) return { ok: false, error: 'Check-in not found.' };
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      const isSelf = s.activeRole === 'Athlete' && user?.athleteId === athlete.id;
      const isInterviewer =
        s.activeRole === 'Psychologist' &&
        canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today);
      if (!isSelf && !isInterviewer) return { ok: false, error: 'You cannot answer this check-in.' };
      if (resp.state === 'Submitted' || resp.state === 'Declined' || today > round.closesOn)
        return { ok: false, error: 'This check-in is closed.' };
      const answers = [...resp.answers];
      while (answers.length < inst.items.length) answers.push(null);
      answers[itemIndex] = value;
      // Risk flag is raised when the risk answer is SAVED, including a draft (Y-9, E21).
      const riskNow = isRiskAnswer(inst, itemIndex, value);
      const existingFlag = s.psychology.riskFlags.some((f) => f.responseId === responseId);
      const flag: RiskFlag | null =
        riskNow && !existingFlag
          ? {
              id: pid('psy-flag'),
              athleteId: athlete.id,
              source: 'Item',
              responseId,
              raisedAt: s.demoClock,
              // The Psychologist filling an interview has seen it: the 4 h timer never runs.
              ...(isInterviewer ? { openedByPsychAt: s.demoClock } : {}),
              leadActions: [],
            }
          : null;
      withPsych((p) => ({
        responses: p.responses.map((r) =>
          r.id === responseId
            ? { ...r, answers, state: 'Draft', mode: isInterviewer ? 'Interview' : r.mode, updatedAt: s.demoClock }
            : r
        ),
        riskFlags: flag ? [flag, ...p.riskFlags] : p.riskFlags,
      }));
      if (flag) {
        const psychId = assignedPsychologistId(s.psychology, athlete, s.rosters, today);
        if (psychId && psychId !== s.activeUserId) {
          set((st) => ({
            notifications: [
              psychNotification(PSYCH_NOTIFICATIONS.riskRaised, st.demoClock, { userId: psychId }),
              ...st.notifications,
            ],
          }));
        }
      }
      return { ok: true, riskRaised: Boolean(flag) };
    },

    psychDeclineRound: (roundId) => {
      const s = get();
      const me = s.users.find((u) => u.id === s.activeUserId);
      if (s.activeRole !== 'Athlete' || !me?.athleteId) return { ok: false, error: 'Only the athlete can decline.' };
      const athleteId = me.athleteId;
      withPsych((p) => ({
        responses: p.responses.map((r) =>
          r.roundId === roundId && r.athleteId === athleteId && r.state !== 'Submitted'
            ? { ...r, state: 'Declined', updatedAt: s.demoClock }
            : r
        ),
      }));
      return { ok: true };
    },

    psychSubmitRound: (roundId, athleteId) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const round = s.psychology.rounds.find((r) => r.id === roundId);
      if (!athlete || !round) return { ok: false, error: 'Check-in not found.' };
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      const isSelf = s.activeRole === 'Athlete' && user?.athleteId === athleteId;
      const isInterviewer =
        s.activeRole === 'Psychologist' &&
        canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today);
      if (!isSelf && !isInterviewer) return { ok: false, error: 'You cannot submit this check-in.' };
      if (today > round.closesOn) return { ok: false, error: 'This check-in is closed.' };
      const pending = responsesFor(s.psychology, athleteId, roundId).filter(
        (r) => r.state !== 'Submitted' && r.state !== 'Declined'
      );
      if (pending.length === 0) return { ok: false, error: 'Nothing to submit.' };
      if (pending.some((r) => !isResponseComplete(s.psychology, r)))
        return { ok: false, error: 'Answer every question before you submit.' };
      const results: ScreeningResult[] = pending.map((r) => {
        const inst = instrumentById(s.psychology, r.instrumentVersionId)!;
        const scored = scoreResponse(inst, r.answers, athlete);
        return {
          id: pid('psy-res'),
          responseId: r.id,
          athleteId,
          roundId,
          instrumentVersionId: r.instrumentVersionId,
          rawScore: scored.rawScore,
          band: scored.band,
          riskItemPositive: scored.riskItemPositive,
          computedAt: s.demoClock,
        };
      });
      // Step-2 mode "After positive APSQ": send the rest of the set once APSQ is positive.
      const extra: ScreeningResponse[] = [];
      const apsqResult = results.find(
        (r) => instrumentById(s.psychology, r.instrumentVersionId)?.code === 'APSQ'
      );
      if (round.step2Mode === 'AfterPositiveAPSQ' && apsqResult && apsqResult.band === 'At or above threshold') {
        const have = new Set(
          responsesFor(s.psychology, athleteId, roundId).map(
            (r) => instrumentById(s.psychology, r.instrumentVersionId)?.code
          )
        );
        for (const code of screeningSetFor(athlete, today).codes.filter((c) => !have.has(c))) {
          const inst = activeInstrumentVersion(s.psychology.instruments, code, 'English');
          if (!inst) continue;
          extra.push({
            id: pid('psy-resp'),
            roundId,
            athleteId,
            instrumentVersionId: inst.id,
            answers: [],
            mode: isInterviewer ? 'Interview' : 'Self',
            language: 'English',
            state: 'Not started',
            sentAt: s.demoClock,
          });
        }
      }
      const ids = new Set(pending.map((r) => r.id));
      withPsych((p) => ({
        responses: [
          ...p.responses.map((r) =>
            ids.has(r.id)
              ? { ...r, state: 'Submitted' as const, submittedAt: s.demoClock, mode: isInterviewer ? 'Interview' as const : r.mode }
              : r
          ),
          ...extra,
        ],
        results: [...p.results, ...results],
      }));
      if (isSelf) {
        const psychId = assignedPsychologistId(s.psychology, athlete, s.rosters, today);
        set((st) => ({
          notifications: [
            ...(psychId ? [psychNotification(PSYCH_NOTIFICATIONS.newItem, st.demoClock, { userId: psychId })] : []),
            ...(extra.length && user ? [psychNotification(PSYCH_NOTIFICATIONS.checkInReady, st.demoClock, { userId: user.id })] : []),
            ...st.notifications,
          ],
        }));
      }
      return { ok: true, riskPositive: results.some((r) => r.riskItemPositive) };
    },

    psychSaveRouting: ({ athleteId, roundId, recheckOn, noRecheck }) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      if (!athlete || !canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today))
        return { ok: false, error: 'Only the assigned psychologist can set routing.' };
      const results = s.psychology.results.filter((r) => r.athleteId === athleteId && r.roundId === roundId);
      if (results.length === 0) return { ok: false, error: 'No submitted results in this round.' };
      const routing = routingFor(s.psychology, results);
      if (!canSaveRouting(routing, recheckOn, noRecheck))
        return { ok: false, error: 'Pick a re-check date or tick "No re-check".' };
      const entry: RoundRouting = {
        athleteId,
        roundId,
        routing,
        recheckOn: routing === 'Step 3a' && !noRecheck ? recheckOn : undefined,
        noRecheck: routing === 'Step 3a' ? Boolean(noRecheck) : undefined,
        setBy: s.activeUserId,
        setAt: s.demoClock,
      };
      withPsych((p) => ({
        routings: [...p.routings.filter((r) => !(r.athleteId === athleteId && r.roundId === roundId)), entry],
      }));
      return { ok: true };
    },

    psychSetSupervision: (athleteId, supervisor) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const { date: today } = parseClock(s.demoClock);
      if (
        !athlete ||
        s.activeRole !== 'Psychologist' ||
        !isAssignedPsychologist(s.psychology, s.activeUserId, athlete, s.rosters, today)
      )
        return { ok: false, error: 'Only the assigned psychologist can name a supervisor.' };
      if ('userId' in supervisor) {
        if (!validClinicalUserIds(s.psychology, today).includes(supervisor.userId))
          return { ok: false, error: 'Choose a user with a valid Clinical credential.' };
      } else if (!supervisor.externalName.trim() || !supervisor.registrationNo.trim()) {
        return { ok: false, error: 'Enter the clinician name and registration number.' };
      }
      const entry: CaseSupervision = { athleteId, supervisor, setBy: s.activeUserId, setAt: s.demoClock };
      withPsych((p) => ({ supervisions: [...p.supervisions.filter((x) => x.athleteId !== athleteId), entry] }));
      return { ok: true };
    },

    psychOpenClinicalAssessment: (athleteId) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      if (
        !athlete ||
        !canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today) ||
        !canOpenStep3b(s.psychology, s.activeUserId, today)
      )
        return { ok: false, error: 'Only a Clinical psychologist can open Step 3b.' };
      if (s.psychology.clinicalRecords.some((r) => r.athleteId === athleteId && r.kind === 'Internal' && !r.closedAt))
        return { ok: false, error: 'A clinical assessment is already open.' };
      const rec: ClinicalAssessmentRecord = {
        id: pid('psy-clin'),
        athleteId,
        kind: 'Internal',
        openedBy: s.activeUserId,
        openedAt: s.demoClock,
      };
      withPsych((p) => ({ clinicalRecords: [...p.clinicalRecords, rec] }));
      return { ok: true };
    },

    psychCloseClinicalAssessment: (recordId) => {
      const s = get();
      const { date: today } = parseClock(s.demoClock);
      const rec = s.psychology.clinicalRecords.find((r) => r.id === recordId);
      const athlete = s.athletes.find((a) => a.id === rec?.athleteId);
      const user = s.users.find((u) => u.id === s.activeUserId);
      if (
        !rec ||
        !athlete ||
        !canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today) ||
        !canOpenStep3b(s.psychology, s.activeUserId, today)
      )
        return { ok: false, error: 'Only a Clinical psychologist can close Step 3b.' };
      withPsych((p) => ({
        clinicalRecords: p.clinicalRecords.map((r) =>
          r.id === recordId ? { ...r, closedBy: s.activeUserId, closedAt: s.demoClock } : r
        ),
      }));
      return { ok: true };
    },

    psychRecordExternalReferral: ({ athleteId, clinician, date }) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      if (!athlete || !canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today))
        return { ok: false, error: 'Only the assigned psychologist can record this.' };
      if (!clinician.trim() || !date) return { ok: false, error: 'Enter the clinician name and the date.' };
      const rec: ClinicalAssessmentRecord = {
        id: pid('psy-clin'),
        athleteId,
        kind: 'External referral',
        openedBy: s.activeUserId,
        openedAt: s.demoClock,
        externalClinician: clinician.trim(),
        externalDate: date,
      };
      withPsych((p) => ({ clinicalRecords: [...p.clinicalRecords, rec] }));
      return { ok: true };
    },

    psychRunEscalations: () => {
      const s = get();
      const { date: today } = parseClock(s.demoClock);
      const due = s.psychology.riskFlags.filter((f) => shouldEscalate(f, s.demoClock));
      if (due.length === 0) return;
      const notes: AppNotification[] = [];
      const ids = new Set(due.map((f) => f.id));
      for (const f of due) {
        const athlete = s.athletes.find((a) => a.id === f.athleteId);
        if (!athlete) continue;
        for (const leadId of escalationRecipients(s.psychology, athlete, s.rosters, today)) {
          notes.push(psychNotification(PSYCH_NOTIFICATIONS.riskEscalated, s.demoClock, { userId: leadId }));
        }
      }
      withPsych((p) => ({
        riskFlags: p.riskFlags.map((f) =>
          ids.has(f.id) ? { ...f, escalatedToLeadAt: shiftClock(f.raisedAt, 4 * 60) } : f
        ),
      }));
      if (notes.length) set((st) => ({ notifications: [...notes, ...st.notifications] }));
    },

    psychMarkRisk: (athleteId) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === athleteId);
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      if (!athlete || !canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today))
        return { ok: false, error: 'Only the assigned psychologist can mark risk.' };
      const flag: RiskFlag = {
        id: pid('psy-flag'),
        athleteId,
        source: 'Session',
        raisedAt: s.demoClock,
        openedByPsychAt: s.demoClock,
        leadActions: [],
      };
      withPsych((p) => ({ riskFlags: [flag, ...p.riskFlags] }));
      return { ok: true, flagId: flag.id };
    },

    psychWriteRiskRecord: (input) => {
      const s = get();
      const flag = s.psychology.riskFlags.find((f) => f.id === input.flagId);
      const athlete = s.athletes.find((a) => a.id === flag?.athleteId);
      const { date: today } = parseClock(s.demoClock);
      if (
        !flag ||
        !athlete ||
        s.activeRole !== 'Psychologist' ||
        !isAssignedPsychologist(s.psychology, s.activeUserId, athlete, s.rosters, today)
      )
        return { ok: false, error: 'Only the assigned psychologist can write the risk record.' };
      if (flag.closedByRiskRecordId) return { ok: false, error: 'This flag already has a risk record.' };
      if (input.actions.length === 0) return { ok: false, error: 'Choose at least one action.' };
      if (input.contacted.some((c) => !c.role.trim() || !c.name.trim()))
        return { ok: false, error: 'Fill in role and name for each person contacted, or remove the row.' };
      if (!input.necessaryOnlyConfirmed) return { ok: false, error: 'Tick "I shared only what was necessary".' };
      if (isPsychMinor(athlete, today) && input.guardianInformed === 'Not applicable')
        return { ok: false, error: 'For under-18s, choose Yes or No for "Guardian informed".' };
      if (input.guardianInformed === 'No' && !input.guardianReason?.trim())
        return { ok: false, error: 'Give a reason the guardian was not informed.' };
      const record: RiskRecord = {
        ...input,
        contacted: input.contacted.map((c) => ({ role: c.role.trim(), name: c.name.trim() })),
        minimumInfoShared: input.minimumInfoShared.trim(),
        guardianReason: input.guardianInformed === 'No' ? input.guardianReason?.trim() : undefined,
        id: pid('psy-rr'),
        at: s.demoClock,
        by: s.activeUserId,
      };
      withPsych((p) => ({
        riskRecords: [...p.riskRecords, record],
        riskFlags: p.riskFlags.map((f) =>
          f.id === flag.id
            ? { ...f, closedByRiskRecordId: record.id, openedByPsychAt: f.openedByPsychAt ?? s.demoClock }
            : f
        ),
      }));
      return { ok: true };
    },

    psychLeadRecordAction: ({ flagId, action, contacted, at }) => {
      const s = get();
      const flag = s.psychology.riskFlags.find((f) => f.id === flagId);
      const athlete = s.athletes.find((a) => a.id === flag?.athleteId);
      const { date: today } = parseClock(s.demoClock);
      if (!flag || !athlete || !flag.escalatedToLeadAt || !isLeadForAthlete(s.psychology, s.activeUserId, athlete, s.rosters))
        return { ok: false, error: 'Only a Safeguarding Lead can record an action on an escalated flag.' };
      if (flag.closedByRiskRecordId) return { ok: false, error: 'This flag is already recorded.' };
      if (!action || !contacted.role.trim() || !contacted.name.trim() || !at)
        return { ok: false, error: 'Choose the action, who was contacted and the time.' };
      withPsych((p) => ({
        riskFlags: p.riskFlags.map((f) =>
          f.id === flagId
            ? {
                ...f,
                leadActions: [
                  ...f.leadActions,
                  { leadId: s.activeUserId, action, contacted: { role: contacted.role.trim(), name: contacted.name.trim() }, at },
                ],
              }
            : f
        ),
      }));
      const psychId = assignedPsychologistId(s.psychology, athlete, s.rosters, today);
      if (psychId) {
        set((st) => ({
          notifications: [
            psychNotification(PSYCH_NOTIFICATIONS.leadAction, st.demoClock, { userId: psychId }),
            ...st.notifications,
          ],
        }));
      }
      return { ok: true };
    },

    psychRecordDisclosure: (input) => {
      const s = get();
      const athlete = s.athletes.find((a) => a.id === input.athleteId);
      const { date: today } = parseClock(s.demoClock);
      const user = s.users.find((u) => u.id === s.activeUserId);
      if (!athlete || !canOpenSealedRecord({ user, activeRole: s.activeRole }, athlete, s.psychology, s.rosters, today))
        return { ok: false, error: 'Only the assigned psychologist can record a disclosure.' };
      if (!input.policeStationOrSjpu.trim() || !input.reportedAt || !input.complaintRef.trim())
        return { ok: false, error: 'Fill in where it was reported, when, and the complaint reference.' };
      const d: SafeguardingDisclosure = {
        ...input,
        policeStationOrSjpu: input.policeStationOrSjpu.trim(),
        complaintRef: input.complaintRef.trim(),
        id: pid('psy-disc'),
        reportedBy: s.activeUserId,
        at: s.demoClock,
      };
      withPsych((p) => ({ disclosures: [...p.disclosures, d] }));
      return { ok: true };
    },

    psychSaveNote: ({ noteId, athleteId, text, presentingConcern, plan, reviewOn, linkedSessionId }) => {
      const s = get();
      if (!sealedOk(s, athleteId)) return { ok: false, error: 'Only the assigned psychologist can write notes.' };
      if (!text.trim()) return { ok: false, error: 'Write the note.' };
      const version = {
        text: text.trim(),
        presentingConcern: presentingConcern?.trim() || undefined,
        plan: plan?.trim() || undefined,
        reviewOn: reviewOn || undefined,
        at: s.demoClock,
      };
      if (noteId) {
        const existing = s.psychology.notes.find((n) => n.id === noteId && n.athleteId === athleteId);
        if (!existing) return { ok: false, error: 'Note not found.' };
        // "Edit" creates a new version; history is kept.
        withPsych((p) => ({
          notes: p.notes.map((n) =>
            n.id === noteId ? { ...n, versions: [...n.versions, version], linkedSessionId: linkedSessionId || undefined } : n
          ),
        }));
      } else {
        const note: CaseNote = {
          id: pid('psy-note'),
          athleteId,
          authorId: s.activeUserId,
          versions: [version],
          linkedSessionId: linkedSessionId || undefined,
        };
        withPsych((p) => ({ notes: [note, ...p.notes] }));
      }
      return { ok: true };
    },

    psychShareResult: ({ resultId, plainWords, note }) => {
      const s = get();
      const result = s.psychology.results.find((r) => r.id === resultId);
      if (!result || !sealedOk(s, result.athleteId))
        return { ok: false, error: 'Only the assigned psychologist can share a result.' };
      if (!plainWords.trim()) return { ok: false, error: 'Write what the athlete will read.' };
      if (s.psychology.releases.some((r) => r.resultId === resultId && !r.retractedAt))
        return { ok: false, error: 'This result is already shared.' };
      const release: ResultRelease = {
        id: pid('psy-rel'),
        resultId,
        athleteId: result.athleteId,
        releasedBy: s.activeUserId,
        plainWords: plainWords.trim(),
        note: note?.trim() || undefined,
        at: s.demoClock,
      };
      withPsych((p) => ({ releases: [release, ...p.releases] }));
      get().psychLogAccess(result.athleteId, 'Shared');
      notifyAthlete(s, result.athleteId, PSYCH_NOTIFICATIONS.sharedWithYou);
      return { ok: true };
    },

    psychStopSharing: (releaseId) => {
      const s = get();
      const rel = s.psychology.releases.find((r) => r.id === releaseId);
      if (!rel || !sealedOk(s, rel.athleteId)) return { ok: false, error: 'Only the assigned psychologist can stop sharing.' };
      if (rel.retractedAt) return { ok: false, error: 'Already stopped.' };
      withPsych((p) => ({
        releases: p.releases.map((r) =>
          r.id === releaseId ? { ...r, retractedAt: s.demoClock, retractedBy: s.activeUserId } : r
        ),
      }));
      get().psychLogAccess(rel.athleteId, 'Stopped sharing');
      return { ok: true };
    },

    psychPublishGoal: (athleteId, text) => {
      const s = get();
      if (!sealedOk(s, athleteId)) return { ok: false, error: 'Only the assigned psychologist can share a goal.' };
      if (!text.trim()) return { ok: false, error: 'Write the goal.' };
      if (text.trim().length > 120) return { ok: false, error: 'Keep the goal to 120 characters.' };
      const goal: SharedGoal = {
        id: pid('psy-goal'),
        athleteId,
        text: text.trim(),
        publishedBy: s.activeUserId,
        at: s.demoClock,
      };
      withPsych((p) => ({ goals: [goal, ...p.goals] }));
      notifyAthlete(s, athleteId, PSYCH_NOTIFICATIONS.sharedWithYou);
      return { ok: true };
    },

    psychWithdrawGoal: (goalId) => {
      const s = get();
      const goal = s.psychology.goals.find((g) => g.id === goalId);
      if (!goal || !sealedOk(s, goal.athleteId)) return { ok: false, error: 'Only the assigned psychologist can withdraw a goal.' };
      withPsych((p) => ({
        goals: p.goals.map((g) => (g.id === goalId ? { ...g, withdrawnAt: s.demoClock } : g)),
      }));
      return { ok: true };
    },
  };
}
