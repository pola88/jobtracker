import type { InterviewStatus } from '@prisma/client';

import { isPast } from '@/lib/helpers/date';
import { isClosed } from '@/lib/helpers/interviews';
import {
  type InterviewStepDTO,
  PENDING_STEP_STATUSES,
} from '@/lib/validators/interview-step';

type StepProgress = {
  /** One per step of the process that wasn't canceled, oldest first. */
  segments: { id: string; state: 'done' | 'current' | 'upcoming' }[];
  /** The next step without a result. */
  current?: { step: InterviewStepDTO; position: number };
};

export const isPending = ({ status }: Pick<InterviewStepDTO, 'status'>) =>
  PENDING_STEP_STATUSES.includes(status);

// Without a date, a pending step is still to come and a finished one is old.
const getSortTime = (step: InterviewStepDTO) =>
  step.scheduledAt?.getTime() ?? (isPending(step) ? Infinity : -Infinity);

export const sortStepsNewestFirst = (steps: InterviewStepDTO[]) =>
  [...steps].sort((a, b) => {
    const timeA = getSortTime(a);
    const timeB = getSortTime(b);
    // Subtracting two infinities gives NaN.
    return timeA === timeB ? 0 : timeB - timeA;
  });

export const getStepProgress = (steps: InterviewStepDTO[]): StepProgress => {
  const oldestFirst = sortStepsNewestFirst(steps)
    .reverse()
    .filter(
      ({ type, status }) => type !== 'follow_up' && status !== 'canceled',
    );
  const currentIndex = oldestFirst.findIndex(isPending);

  return {
    segments: oldestFirst.map((step, index) => {
      if (!isPending(step)) return { id: step.id, state: 'done' };
      return {
        id: step.id,
        state: index === currentIndex ? 'current' : 'upcoming',
      };
    }),
    current:
      currentIndex === -1
        ? undefined
        : { step: oldestFirst[currentIndex], position: currentIndex + 1 },
  };
};

/** Date of the most recent step that already happened. */
export const getLastStepDate = (steps: InterviewStepDTO[]) =>
  sortStepsNewestFirst(steps).find(
    ({ status, scheduledAt }) =>
      status !== 'canceled' && scheduledAt && isPast(scheduledAt),
  )?.scheduledAt;

const STATUSES_BEFORE_ACTIVE: InterviewStatus[] = [
  'saved',
  'applied',
  'stand_by',
];

/**
 * Status that the application should probably have after a step changes. Null
 * when the current one still makes sense.
 */
export const getSuggestedStatus = (
  { type, status }: Pick<InterviewStepDTO, 'type' | 'status'>,
  currentStatus: InterviewStatus,
): InterviewStatus | null => {
  if (isClosed({ status: currentStatus })) return null;
  if (type === 'follow_up' || status === 'canceled') return null;

  if (type === 'offer') {
    if (status === 'passed') return 'accepted';
    if (status === 'failed') return 'not_interested';
    return currentStatus === 'offer' ? null : 'offer';
  }

  if (status === 'failed') return 'rejected';
  return STATUSES_BEFORE_ACTIVE.includes(currentStatus) ? 'active' : null;
};
