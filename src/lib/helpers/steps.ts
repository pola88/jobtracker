import { isPast } from '@/lib/helpers/date';
import {
  type InterviewStepDTO,
  PENDING_STEP_STATUSES,
} from '@/lib/validators/interview-step';

type StepProgress = {
  /** One per step that wasn't canceled, oldest first. */
  segments: { id: string; state: 'done' | 'current' | 'upcoming' }[];
  /** The next step without a result. */
  current?: { step: InterviewStepDTO; position: number };
};

const isPending = ({ status }: InterviewStepDTO) =>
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
    .filter(({ status }) => status !== 'canceled');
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
