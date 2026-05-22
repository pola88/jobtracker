'use server';

import { InterviewStatus, Prisma } from '@prisma/client';
import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  GetInterviewsProps,
  countInterview,
  getInterviewNotes,
  getInterviewSteps,
  getInterviews,
  getMetric,
} from '@/lib/repository/interviews';
import { ActionResponseBase } from '@/lib/types';
import {
  InterviewFormDTO,
  interviewFormSchema,
} from '@/lib/validators/interview';

export type ActionResponse = ActionResponseBase & {
  interviewId?: string;
};

export const invalidateInterviewCaches = async (id?: string) => {
  updateTag('interviews');
  if (id) {
    updateTag(`interview:${id}`);
  }
};

export const touchInterview = async (
  interviewId: string,
  tx: Prisma.TransactionClient = prisma,
) =>
  tx.interview.update({
    where: {
      id: interviewId,
    },
    data: {
      updatedAt: new Date(),
    },
  });

export async function createInterviewAction(
  formData: InterviewFormDTO,
): Promise<ActionResponse> {
  try {
    const parsed = interviewFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Datos inválidos' };
    }

    const { ...interviewData } = parsed.data;

    const user = await requireCurrentUser();
    const interview = await prisma.interview.create({
      data: {
        ...interviewData,
        compensationLower:
          interviewData.compensationLower !== undefined
            ? new Prisma.Decimal(interviewData.compensationLower)
            : undefined,
        compensationUpper:
          interviewData.compensationUpper !== undefined
            ? new Prisma.Decimal(interviewData.compensationUpper)
            : undefined,
        userId: user.id,
      },
    });

    invalidateInterviewCaches();
    updateTag('interviews-size');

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

    const { ...interviewData } = parsed.data;

    const user = await requireCurrentUser();

    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
    });
    if (!interview || interview.userId !== user.id) {
      return { success: false, message: 'Entrevista no encontrada' };
    }

    await prisma.interview.update({
      where: { id: interviewId },
      data: {
        ...interviewData,
        compensationLower:
          interviewData.compensationLower !== undefined
            ? new Prisma.Decimal(interviewData.compensationLower)
            : null,
        compensationUpper:
          interviewData.compensationUpper !== undefined
            ? new Prisma.Decimal(interviewData.compensationUpper)
            : null,
      },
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

    const existingInterview = await prisma.interview.findUnique({
      where: { id: interviewId },
    });

    if (!existingInterview || existingInterview.userId !== user.id) {
      return;
    }

    await prisma.interview.delete({
      where: { id: interviewId },
    });

    invalidateInterviewCaches();
    updateTag('interviews-size');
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

    const existingInterview = await prisma.interview.findUnique({
      where: { id: interviewId, userId: user.id },
    });

    if (!existingInterview) {
      return;
    }

    await prisma.interview.update({
      where: { id: interviewId },
      data: {
        status: newStatus,
      },
    });

    invalidateInterviewCaches(interviewId);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export const getInterviewsAction = async (
  opts: Omit<GetInterviewsProps, 'userId'>,
) => {
  const user = await requireCurrentUser();
  return getInterviews({
    userId: user.id,
    ...opts,
  });
};

export const countInterviewAction = async () => {
  const user = await requireCurrentUser();
  return countInterview(user.id);
};

export const getMetricAction = async () => {
  const user = await requireCurrentUser();
  return getMetric(user.id);
};

export const getInterviewNotesAction = async (interviewId: string) => {
  return getInterviewNotes(interviewId);
};

export const getInterviewStepsAction = async (interviewId: string) => {
  return getInterviewSteps(interviewId);
};
