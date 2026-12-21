import type { InterviewStatus } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { updateInterviewStatusAction } from '@/actions/interviews';
import { getSuggestedStatus } from '@/lib/helpers/steps';
import type { InterviewStepDTO } from '@/lib/validators/interview-step';
import { useInterviewStore } from '@/stores/interview';

const DURATION_MS = 30_000;

/**
 * Offers to update the status of an application after one of its steps changes.
 * Only the user changes it, by accepting.
 */
export const useStatusSuggestion = () => {
  const t = useTranslations();
  const touch = useInterviewStore((state) => state.touch);

  const applyStatus = async (interviewId: string, status: InterviewStatus) => {
    const { success } = await updateInterviewStatusAction(
      interviewId,
      status,
    ).catch(() => ({ success: false }));
    if (success) {
      touch();
    } else {
      toast.error(t('generic_errors.update_failed'), { position: 'top-right' });
    }
  };

  return (step: InterviewStepDTO, currentStatus: InterviewStatus) => {
    const suggestedStatus = getSuggestedStatus(step, currentStatus);
    if (!suggestedStatus) return;

    const { interviewId } = step;
    const status = t(`interviews.status.${suggestedStatus}`);
    toast(t('status_suggestion.title', { status }), {
      id: `status-suggestion-${interviewId}`,
      duration: DURATION_MS,
      action: {
        label: t('status_suggestion.accept'),
        onClick: () => applyStatus(interviewId, suggestedStatus),
      },
      cancel: { label: t('status_suggestion.dismiss'), onClick: () => {} },
    });
  };
};
