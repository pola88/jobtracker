import { updateTag } from 'next/cache';
import 'server-only';

export const INTERVIEWS_TAG = 'interviews';

/** In every entry with data of the user. */
export const userTag = (userId: string) => `user:${userId}`;

export const interviewTag = (interviewId: string) => `interview:${interviewId}`;
export const interviewNotesTag = (interviewId: string) =>
  `interviews-notes-${interviewId}`;
export const interviewStepsTag = (interviewId: string) =>
  `interviews-steps-${interviewId}`;

export const invalidateInterviewCaches = (interviewId?: string) => {
  updateTag(INTERVIEWS_TAG);
  if (interviewId) {
    updateTag(interviewTag(interviewId));
  }
};
