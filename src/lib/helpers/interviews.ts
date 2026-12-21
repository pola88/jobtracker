import { getDaysSince } from '@/lib/helpers/date';
import {
  type InterviewListItemDTO,
  STATUS_GROUPS,
} from '@/lib/validators/interview';

const STALE_AFTER_DAYS = 14;

export const isClosed = ({ status }: Pick<InterviewListItemDTO, 'status'>) =>
  STATUS_GROUPS.closed.some((closedStatus) => closedStatus === status);

/**
 * Days since the last change of an open application with nothing planned.
 * Null when it doesn't need attention. Adding or editing its steps and notes
 * counts as a change.
 */
export const getDaysWithoutNews = (
  interview: InterviewListItemDTO,
): number | null => {
  if (isClosed(interview) || interview.nextStep) return null;

  const days = getDaysSince(interview.updatedAt);
  return days >= STALE_AFTER_DAYS ? days : null;
};
