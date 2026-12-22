'use server';

import { InterviewStatus } from '@prisma/client';

import { requireCurrentUser } from '@/lib/auth';
import { invalidateInterviewCaches } from '@/lib/cache-tags';
import {
  createInterview,
  deleteInterview,
  findInterviewForUser,
  getInterviewById,
  getInterviewNotes,
  getInterviewSteps,
  getInterviews,
  getMetric,
  updateInterview,
  updateInterviewStatus,
} from '@/lib/repository/interviews';
import { findInterviewsToExport } from '@/lib/repository/interviews-export';
import { ActionResponseBase } from '@/lib/types';
import { entityIdSchema } from '@/lib/validators/id';
import {
  InterviewFormDTO,
  InterviewListQueryInput,
  InterviewUpdateDTO,
  interviewFormSchema,
  interviewListQuerySchema,
  interviewStatusUpdateSchema,
  interviewUpdateSchema,
} from '@/lib/validators/interview';

export type ActionResponse = ActionResponseBase & {
  interviewId?: string;
};

export async function createInterviewAction(
  formData: InterviewFormDTO,
): Promise<ActionResponse> {
  try {
    const user = await requireCurrentUser();

    const parsed = interviewFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    const interview = await createInterview({
      userId: user.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();

    return {
      success: true,
      interviewId: interview.id,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.interview_create_failed' };
  }
}

export async function updateInterviewAction(
  interviewId: string,
  formData: InterviewUpdateDTO,
): Promise<ActionResponse> {
  try {
    const user = await requireCurrentUser();

    const parsed = interviewUpdateSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });
    if (!interview) {
      return { success: false, message: 'action_errors.interview_not_found' };
    }

    await updateInterview({
      id: interviewId,
      userId: user.id,
      data: parsed.data,
    });

    invalidateInterviewCaches(interviewId);
    return {
      success: true,
      interviewId,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.interview_update_failed' };
  }
}

export async function deleteInterviewAction(
  interviewId: string,
): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();

    const parsed = entityIdSchema().safeParse(interviewId);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    const ref = { id: parsed.data, userId: user.id };
    const interview = await findInterviewForUser(ref);
    if (!interview) {
      return { success: false, message: 'action_errors.interview_not_found' };
    }

    await deleteInterview(ref);

    invalidateInterviewCaches(ref.id);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.interview_delete_failed' };
  }
}

export async function updateInterviewStatusAction(
  interviewId: string,
  newStatus: InterviewStatus,
): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();

    const parsed = interviewStatusUpdateSchema.safeParse({
      id: interviewId,
      status: newStatus,
    });
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_data' };
    }

    const ref = { id: parsed.data.id, userId: user.id };
    const interview = await findInterviewForUser(ref);
    if (!interview) {
      return { success: false, message: 'action_errors.interview_not_found' };
    }

    const { status } = parsed.data;
    const isApplyingNow = interview.status === 'saved' && status !== 'saved';
    await updateInterviewStatus({
      ...ref,
      status,
      // Until now it was the day it was saved.
      date: isApplyingNow ? new Date() : undefined,
    });

    invalidateInterviewCaches(ref.id);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.interview_status_failed' };
  }
}

export const getInterviewsAction = async (query: InterviewListQueryInput) => {
  const user = await requireCurrentUser();
  const parsed = interviewListQuerySchema.parse(query);
  return getInterviews({
    ...parsed,
    userId: user.id,
    staleAfterDays: user.staleAfterDays,
  });
};

export const getMetricAction = async () => {
  const user = await requireCurrentUser();
  return getMetric(user.id);
};

export const getInterviewByIdAction = async (interviewId: string) => {
  const user = await requireCurrentUser();
  return getInterviewById({ id: interviewId, userId: user.id });
};

export const getInterviewNotesAction = async (interviewId: string) => {
  const user = await requireCurrentUser();
  return getInterviewNotes({ interviewId, userId: user.id });
};

export const getInterviewStepsAction = async (interviewId: string) => {
  const user = await requireCurrentUser();
  return getInterviewSteps({ interviewId, userId: user.id });
};

export const exportInterviewsAction = async () => {
  const user = await requireCurrentUser();
  return findInterviewsToExport(user.id);
};
