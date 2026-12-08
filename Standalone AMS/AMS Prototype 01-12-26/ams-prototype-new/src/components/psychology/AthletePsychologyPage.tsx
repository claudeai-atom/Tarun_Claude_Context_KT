import { useState } from 'react';
import {
  activeAssignmentsForAthlete,
  centreIdForAthlete,
  emergencyPlanFor,
  openCheckInsFor,
  supportCaseFor,
} from '../../lib/psychologyRules';
import { parseClock } from '../../lib/utils';
import { useAmsStore } from '../../store/useAmsStore';
import { LibraryEmptyState, PageHeader } from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { AthleteCheckInsSection } from './AthleteCheckInsSection';
import { AthleteSelfReferralSection } from './AthleteSelfReferralSection';
import { AthleteSharedSection } from './AthleteSharedSection';
import {
  CrisisCard,
  type JourneyStep,
  JourneySteps,
  NextStepCard,
  PrivacyNotice,
  PsychAccessLogList,
  SectionCard,
} from './PsychologyPrimitives';

/**
 * Athlete's Psychology area. No consent step (PM 2026-12-08): once Admin assigns a psychologist,
 * the psychologist can send check-ins and support the athlete straight away.
 */
export function AthletePsychologyPage() {
  const { activeRole, activeUserId, users, athletes, rosters, demoClock, psychology } = useAmsStore();
  const { date: today } = parseClock(demoClock);
  const [noticeOpen, setNoticeOpen] = useState(false);

  if (activeRole !== 'Athlete') {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only the athlete can open their Psychology area."
      />
    );
  }
  const me = users.find((u) => u.id === activeUserId);
  const athlete = athletes.find((a) => a.id === me?.athleteId);
  if (!athlete) {
    return (
      <LibraryEmptyState variant="not-available" title="Not available" description="Athlete profile not found." />
    );
  }

  const plan = emergencyPlanFor(psychology, centreIdForAthlete(athlete, rosters));
  const myLog = psychology.accessLog.filter((e) => e.athleteId === athlete.id);
  const hasPsychologist = activeAssignmentsForAthlete(psychology, athlete, rosters, today).length > 0;
  const openCheckIns = openCheckInsFor(psychology, athlete, today);
  const submitted = psychology.responses.filter((r) => r.athleteId === athlete.id && r.state === 'Submitted');
  const awaitingReview = [...new Set(submitted.map((r) => r.roundId))].some(
    (rid) => !psychology.routings.some((x) => x.athleteId === athlete.id && x.roundId === rid)
  );
  const support = supportCaseFor(psychology, athlete.id).state;
  const scrollToTodo = () =>
    document.getElementById('psy-todo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const journey: JourneyStep[] = [
    {
      label: 'Check-in',
      state: openCheckIns.length > 0 ? 'current' : submitted.length > 0 ? 'done' : 'todo',
      owner: 'You',
      status: openCheckIns.length > 0 ? 'Ready for you' : submitted.length > 0 ? 'Done' : 'Psychologist sends it',
    },
    {
      label: 'Psychologist reviews',
      state: awaitingReview ? 'current' : submitted.length > 0 ? 'done' : 'todo',
      owner: 'Psychologist',
      status: awaitingReview ? 'In progress' : submitted.length > 0 ? 'Done' : 'Later',
    },
    {
      label: 'Support if you want it',
      state:
        support === 'Referred' || support === 'Seen' || support === 'Support in place'
          ? 'current'
          : support === 'Closed'
            ? 'done'
            : 'todo',
      owner: 'You and your psychologist',
      status:
        support === 'Referred'
          ? 'Request sent'
          : support === 'Seen'
            ? 'Seen'
            : support === 'Support in place'
              ? 'Support in place'
              : support === 'Closed'
                ? 'Closed'
                : 'Any time',
    },
  ];

  const nextStep: {
    title: string;
    body: string;
    after: string;
    waiting?: boolean;
    action?: React.ReactNode;
  } = (() => {
    if (openCheckIns.length > 0) {
      return {
        title: 'A check-in is ready',
        body: `It takes a few minutes and saves as you go. Open until ${openCheckIns[0].round.closesOn}. You can also choose Not now.`,
        after: 'Your psychologist reads it. You only see a result if they choose to share one.',
        action: (
          <Button type="button" className="min-h-[48px] md:min-h-[44px]" onClick={scrollToTodo}>
            Go to my check-in
          </Button>
        ),
      };
    }
    if (!hasPsychologist) {
      return {
        waiting: true,
        title: 'No psychologist is assigned to you yet',
        body: 'Your centre Admin assigns one. Nothing is needed from you.',
        after: 'Your psychologist will send you a check-in when it is time.',
      };
    }
    if (support === 'Referred') {
      return {
        waiting: true,
        title: 'Your request has been sent',
        body: 'The psychology team will contact you.',
        after: 'This changes to "Seen" when your psychologist has read it.',
      };
    }
    if (support === 'Seen' || support === 'Support in place') {
      return {
        waiting: true,
        title: support === 'Seen' ? 'Your psychologist has seen your request' : 'Your psychologist is supporting you',
        body: 'Sessions are private. Anything they share with you appears under From your psychologist.',
        after: 'Your psychologist will agree the next session or re-check with you.',
      };
    }
    if (awaitingReview) {
      return {
        waiting: true,
        title: 'Your psychologist is reading your check-in',
        body: 'Thank you for completing it. Nothing more is needed from you.',
        after: 'If they want to talk, they will contact you. They may also share a result with you here.',
      };
    }
    return {
      waiting: true,
      title: 'Nothing to do right now',
      body: 'Your psychologist sends a check-in when it is time, for example at the start or middle of the season.',
      after: 'You will get a notification. If you want to talk sooner, use Ask to talk below.',
    };
  })();

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 overflow-x-clip pb-24 md:pb-6">
      {/* 1. Crisis card: fixed position and wording */}
      <CrisisCard plan={plan} />

      <PageHeader title="Psychology" subtitle="Your answers and notes stay with your psychologist." />

      <NextStepCard {...nextStep} />

      <JourneySteps label="Your psychology journey" steps={journey} />

      {/* 2. To do */}
      <div id="psy-todo" className="scroll-mt-4">
        <SectionCard title="To do">
          <AthleteCheckInsSection athleteId={athlete.id} />
        </SectionCard>
      </div>

      {/* 3. From your psychologist */}
      <AthleteSharedSection athleteId={athlete.id} />

      {/* 4. Ask to talk to a psychologist */}
      <AthleteSelfReferralSection athleteId={athlete.id} />

      {/* 5. Privacy */}
      <SectionCard title="Privacy">
        <div className="space-y-4">
          <Button
            type="button"
            variant="outline"
            className="min-h-[48px] md:min-h-[44px]"
            onClick={() => setNoticeOpen(true)}
          >
            What stays private
          </Button>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">Who opened my record</h3>
            <PsychAccessLogList entries={myLog} />
          </div>
        </div>
      </SectionCard>

      <Dialog open={noticeOpen} onOpenChange={setNoticeOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Privacy notice</DialogTitle>
          </DialogHeader>
          <PrivacyNotice />
        </DialogContent>
      </Dialog>
    </div>
  );
}
