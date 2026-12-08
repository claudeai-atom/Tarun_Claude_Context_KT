import { useState } from 'react';
import { hasOpenSupportCase, supportCaseFor, supportLabelFor } from '../../lib/psychologyRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { useAmsStore } from '../../store/useAmsStore';
import { Button } from '../ui/button';
import { PsychReferralForm } from './PsychReferralForm';
import { PsychStatusChip, SectionCard } from './PsychologyPrimitives';

/** "Ask to talk to a psychologist": private self-referral. The coach is not told. */
export function AthleteSelfReferralSection({ athleteId }: { athleteId: string }) {
  const { psychology, psychRefer } = useAmsStore();
  const [open, setOpen] = useState(false);
  const label = supportLabelFor('Athlete', supportCaseFor(psychology, athleteId), psychology);
  const merging = hasOpenSupportCase(psychology, athleteId);

  return (
    <SectionCard
      title="Ask to talk to a psychologist"
      action={label ? <PsychStatusChip kind={label === 'Request sent' ? 'waiting' : 'confirmed'} label={label} /> : undefined}
    >
      {open ? (
        <PsychReferralForm
          mode="self"
          merging={merging}
          onCancel={() => setOpen(false)}
          onSubmit={({ urgency, note }) => {
            const res = psychRefer({ athleteId, urgency, note });
            if (!res.ok) {
              showErrorToast(res.error ?? 'Could not send your request.');
              return;
            }
            setOpen(false);
            showActionToast('Sent. Only the psychology team sees this.', false);
          }}
        />
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-200">
            Private. Your coach is not told.
          </p>
          <Button
            type="button"
            variant="outline"
            className="min-h-[48px] md:min-h-[44px]"
            onClick={() => setOpen(true)}
          >
            {merging ? 'Add to open referral' : 'Ask to talk'}
          </Button>
        </div>
      )}
    </SectionCard>
  );
}
