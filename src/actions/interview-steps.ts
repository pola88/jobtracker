'use server';

import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import {
  interviewNotesTag,
  interviewStepsTag,
  invalidateInterviewCaches,
} from '@/lib/cache-tags';
import {
  createInterviewStep,
  deleteInterviewStep,
  findInterviewStepForUser,
  updateInterviewStep,
} from '@/lib/repository/interview-steps';
import { findInterviewForUser } from '@/lib/repository/interviews';
import { ActionResponseBase } from '@/lib/types';
import {
  InterviewStepDTO,
  InterviewStepFormDTO,
  interviewStepFormSchema,
} from '@/lib/validators/interview-step';

type DeleteInterviewStepAttrs = {
  stepId: string;
  interviewId: string;
};

export type ActionResponse = ActionResponseBase & {
  step?: InterviewStepDTO;
};

export async function addInterviewStepAction(
  interviewId: string,
  formData: InterviewStepFormDTO,
): Promise<ActionResponse> {
  try {
    const user = await requireCurrentUser();

    const parsed = interviewStepFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'action_errors.step_invalid' };
    }

    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!interview) {
      return { success: false, message: 'action_errors.interview_not_found' };
    }

    const step = await createInterviewStep({
      interviewId: interview.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();
    updateTag(interviewStepsTag(interviewId));
    return { success: true, step };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.step_save_failed' };
  }
}

export async function updateInterviewStepAction(
  interviewId: string,
  stepId: string,
  formData: InterviewStepFormDTO,
): Promise<ActionResponse> {
  try {
    const user = await requireCurrentUser();

    const parsed = interviewStepFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'action_errors.step_invalid' };
    }

    const step = await findInterviewStepForUser({
      stepId,
      interviewId,
      userId: user.id,
    });

    if (!step) {
      return { success: false, message: 'action_errors.step_not_found' };
    }

    const updatedStep = await updateInterviewStep({
      stepId: step.id,
      interviewId: step.interviewId,
      userId: user.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();
    updateTag(interviewStepsTag(step.interviewId));
    return { success: true, step: updatedStep };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.step_update_failed' };
  }
}

export async function deleteInterviewStepAction({
  stepId,
  interviewId,
}: DeleteInterviewStepAttrs): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();
    const step = await findInterviewStepForUser({
      stepId,
      interviewId,
      userId: user.id,
    });

    if (!step) {
      return { success: false, message: 'action_errors.step_not_found' };
    }

    await deleteInterviewStep({
      stepId,
      interviewId: step.interviewId,
      userId: user.id,
    });

    updateTag(interviewStepsTag(step.interviewId));
    // Its notes stay, without a step.
    updateTag(interviewNotesTag(step.interviewId));
    invalidateInterviewCaches();
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'action_errors.step_delete_failed' };
  }
}
