'use server';

import { InterviewStatus } from '@prisma/client';
import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import {
  INTERVIEWS_SIZE_TAG,
  invalidateInterviewCaches,
} from '@/lib/cache-tags';
import {
  countInterview,
  createInterview,
  deleteInterview,
  findInterviewForUser,
  getInterviewById,
  getInterviewNotes,
  getInterviewSteps,
  getInterviews,
  getMetric,
  updateInterview,
  updateInterviewStatus as updateInterviewStatusInDb,
} from '@/lib/repository/interviews';
import { ActionResponseBase } from '@/lib/types';
import {
  InterviewFormDTO,
  InterviewListQueryInput,
  interviewFormSchema,
  interviewListQuerySchema,
} from '@/lib/validators/interview';

export type ActionResponse = ActionResponseBase & {
  interviewId?: string;
};

export async function createInterviewAction(
  formData: InterviewFormDTO,
): Promise<ActionResponse> {
  try {
    const parsed = interviewFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Datos inválidos' };
    }

    const user = await requireCurrentUser();
    const interview = await createInterview({
      userId: user.id,
      data: parsed.data,
    });

    invalidateInterviewCaches();
    updateTag(INTERVIEWS_SIZE_TAG);

    return {
      success: true,
      message: 'Entrevista creada',
      interviewId: interview.id,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo crear la entrevista' };
  }
}

export async function updateInterviewAction(
  interviewId: string,
  formData: InterviewFormDTO,
): Promise<ActionResponse> {
  try {
    const parsed = interviewFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Datos inválidos' };
    }

    const user = await requireCurrentUser();

    const interview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });
    if (!interview) {
      return { success: false, message: 'Entrevista no encontrada' };
    }

    await updateInterview({
      id: interviewId,
      userId: user.id,
      data: parsed.data,
    });

    invalidateInterviewCaches(interviewId);
    return {
      success: true,
      message: 'Entrevista actualizada',
      interviewId: interviewId,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo actualizar la entrevista' };
  }
}

export async function deleteInterviewAction(
  interviewId: string,
): Promise<void> {
  try {
    if (!interviewId) {
      throw new Error('Invalid id');
    }

    const user = await requireCurrentUser();

    const existingInterview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!existingInterview) {
      return;
    }

    await deleteInterview({ id: interviewId, userId: user.id });

    invalidateInterviewCaches();
    updateTag(INTERVIEWS_SIZE_TAG);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export async function updateInterviewStatus(
  interviewId: string,
  newStatus: InterviewStatus,
): Promise<void> {
  try {
    if (!interviewId || typeof interviewId !== 'string') {
      throw new Error('Identificador inválido');
    }

    const user = await requireCurrentUser();

    const existingInterview = await findInterviewForUser({
      id: interviewId,
      userId: user.id,
    });

    if (!existingInterview) {
      return;
    }

    await updateInterviewStatusInDb({
      id: interviewId,
      userId: user.id,
      status: newStatus,
    });

    invalidateInterviewCaches(interviewId);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export const getInterviewsAction = async (query: InterviewListQueryInput) => {
  const user = await requireCurrentUser();
  const parsed = interviewListQuerySchema.parse(query);
  return getInterviews({ ...parsed, userId: user.id });
};

export const countInterviewAction = async () => {
  const user = await requireCurrentUser();
  return countInterview(user.id);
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
