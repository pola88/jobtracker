import { updateTag } from 'next/cache';
import 'server-only';

export const INTERVIEWS_TAG = 'interviews';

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
