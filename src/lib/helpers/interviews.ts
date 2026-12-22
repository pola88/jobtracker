import { getDaysSince } from '@/lib/helpers/date';
import {
  type InterviewListItemDTO,
  STATUS_GROUPS,
} from '@/lib/validators/interview';

export const isClosed = ({ status }: Pick<InterviewListItemDTO, 'status'>) =>
  STATUS_GROUPS.closed.some((closedStatus) => closedStatus === status);

/**
 * Days since the last change of an open application without a scheduled date.
 * Null when it doesn't need attention. Adding or editing its steps and notes
 * counts as a change. `findStalledInterviews` applies the same rule.
 */
export const getDaysWithoutNews = (
  interview: Pick<InterviewListItemDTO, 'status' | 'nextStep' | 'updatedAt'>,
  staleAfterDays: number,
): number | null => {
  const { nextStep, status, updatedAt } = interview;
  const hasDate = nextStep?.status === 'scheduled' && nextStep.scheduledAt;
  if (isClosed(interview) || status === 'saved' || hasDate) return null;

  const days = getDaysSince(updatedAt);
  return days >= staleAfterDays ? days : null;
};

/** "Globant · Tech Lead", or only the company when there is no position. */
export const getApplicationName = ({
  company,
  position,
}: Pick<InterviewListItemDTO, 'company' | 'position'>): string =>
  position ? `${company} · ${position}` : company;
