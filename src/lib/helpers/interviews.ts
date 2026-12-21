import { getDaysSince } from '@/lib/helpers/date';
import {
  type InterviewListItemDTO,
  STATUS_GROUPS,
} from '@/lib/validators/interview';
import type { StalledInterviewDTO } from '@/lib/validators/today';

/** Days without changes until an open application needs attention. */
export const STALE_AFTER_DAYS = 14;

const GHOSTED_AFTER_DAYS = 28;

export const isClosed = ({ status }: Pick<InterviewListItemDTO, 'status'>) =>
  STATUS_GROUPS.closed.some((closedStatus) => closedStatus === status);

/**
 * Days since the last change of an open application without a scheduled date.
 * Null when it doesn't need attention. Adding or editing its steps and notes
 * counts as a change. `findStalledInterviews` applies the same rule.
 */
export const getDaysWithoutNews = (
  interview: InterviewListItemDTO,
): number | null => {
  const { nextStep, status, updatedAt } = interview;
  const hasDate = nextStep?.status === 'scheduled' && nextStep.scheduledAt;
  if (isClosed(interview) || status === 'saved' || hasDate) return null;

  const days = getDaysSince(updatedAt);
  return days >= STALE_AFTER_DAYS ? days : null;
};

/** A second message is unlikely to help after a follow-up or a long silence. */
export const shouldSuggestGhosted = ({
  updatedAt,
  hasUnansweredFollowUp,
}: StalledInterviewDTO): boolean =>
  hasUnansweredFollowUp || getDaysSince(updatedAt) >= GHOSTED_AFTER_DAYS;

/** "Globant · Tech Lead", or only the company when there is no position. */
export const getApplicationName = ({
  company,
  position,
}: Pick<InterviewListItemDTO, 'company' | 'position'>): string =>
  position ? `${company} · ${position}` : company;
