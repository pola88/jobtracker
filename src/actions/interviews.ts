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
  updateInterviewStatus,
} from '@/lib/repository/interviews';
import { ActionResponseBase } from '@/lib/types';
import { entityIdSchema } from '@/lib/validators/id';
import {
  InterviewFormDTO,
  InterviewListQueryInput,
  interviewFormSchema,
  interviewListQuerySchema,
  interviewStatusUpdateSchema,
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
      return { success: false, message: 'Datos inválidos' };
    }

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
    const user = await requireCurrentUser();

    const parsed = interviewFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Datos inválidos' };
    }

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
      interviewId,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo actualizar la entrevista' };
  }
}

export async function deleteInterviewAction(
  interviewId: string,
): Promise<ActionResponseBase> {
  try {
    const user = await requireCurrentUser();

    const parsed = entityIdSchema().safeParse(interviewId);
    if (!parsed.success) {
      return { success: false, message: 'Datos inválidos' };
    }

    const ref = { id: parsed.data, userId: user.id };
    const interview = await findInterviewForUser(ref);
    if (!interview) {
      return { success: false, message: 'Entrevista no encontrada' };
    }

    await deleteInterview(ref);

    invalidateInterviewCaches(ref.id);
    updateTag(INTERVIEWS_SIZE_TAG);
    return { success: true, message: 'Entrevista eliminada' };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo eliminar la entrevista' };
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
      return { success: false, message: 'Datos inválidos' };
    }

    const ref = { id: parsed.data.id, userId: user.id };
    const interview = await findInterviewForUser(ref);
    if (!interview) {
      return { success: false, message: 'Entrevista no encontrada' };
    }

    await updateInterviewStatus({ ...ref, status: parsed.data.status });

    invalidateInterviewCaches(ref.id);
    return { success: true, message: 'Estado actualizado' };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'No se pudo actualizar el estado' };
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
