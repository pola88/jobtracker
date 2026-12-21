import { updateTag } from 'next/cache';
import 'server-only';

export const INTERVIEWS_TAG = 'interviews';
export const INTERVIEWS_SIZE_TAG = 'interviews-size';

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

export const CLIENTS_SIZE_TAG = 'client-size';

export const businessProfileTag = (id: string) => `business-profile-${id}`;
export const businessProfilesTag = (isClient: boolean) =>
  `business-profiles-${isClient ? 'clients' : 'own'}`;

export const INVOICE_LINE_ITEMS_TAG = 'invoice-line-items';
export const INVOICE_LINE_ITEMS_SIZE_TAG = 'invoice-line-items-size';
