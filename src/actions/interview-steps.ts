'use server';

import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import { interviewStepsTag, invalidateInterviewCaches } from '@/lib/cache-tags';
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
      return { success: false, message: 'Paso inválido' };
    }

    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!interview) {
      return { success: false, message: 'Entrevista no encontrada' };
    }

    const step = await createInterviewStep({
      interviewId: interview.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();
    updateTag(interviewStepsTag(interviewId));
    return { success: true, message: 'Paso agregado', step };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo guardar el paso' };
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
      return { success: false, message: 'Paso inválido' };
    }

    const step = await findInterviewStepForUser({
      stepId,
      interviewId,
      userId: user.id,
    });

    if (!step) {
      return { success: false, message: 'Paso no encontrado' };
    }

    const updatedStep = await updateInterviewStep({
      stepId: step.id,
      interviewId: step.interviewId,
      userId: user.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();
    updateTag(interviewStepsTag(step.interviewId));
    return { success: true, message: 'Paso actualizado', step: updatedStep };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo actualizar el paso' };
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
      return { success: false, message: 'Paso no encontrado' };
    }

    await deleteInterviewStep({
      stepId,
      interviewId: step.interviewId,
      userId: user.id,
    });

    updateTag(interviewStepsTag(step.interviewId));
    invalidateInterviewCaches();
    return { success: true, message: 'Paso eliminado' };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo eliminar el paso' };
  }
}
