import 'server-only';

import { prisma } from '@/lib/prisma';
import { touchInterview } from '@/lib/repository/interviews';
import { InterviewStepFormDTO } from '@/lib/validators/interview-step';

const toInterviewStepData = (data: InterviewStepFormDTO) => ({
  title: data.title,
  scheduledAt: data.scheduledAt,
  status: data.status,
  notes: data.notes,
});

export const createInterviewStep = async ({
  interviewId,
  data,
}: {
  interviewId: string;
  data: InterviewStepFormDTO;
}) =>
  prisma.$transaction(async (tx) => {
    await tx.interviewStep.create({
      data: { interviewId, ...toInterviewStepData(data) },
    });
    await touchInterview(interviewId, tx);
  });

export const findInterviewStepForUser = async ({
  stepId,
  interviewId,
  userId,
}: {
  stepId: string;
  interviewId: string;
  userId: string;
}) =>
  prisma.interviewStep.findFirst({
    where: {
      id: stepId,
      interview: { id: interviewId, userId },
    },
    select: { id: true, interviewId: true },
  });

export const updateInterviewStep = async ({
  stepId,
  interviewId,
  userId,
  data,
}: {
  stepId: string;
  interviewId: string;
  userId: string;
  data: InterviewStepFormDTO;
}) =>
  prisma.interviewStep.update({
    where: { id: stepId, interview: { id: interviewId, userId } },
    data: toInterviewStepData(data),
  });

export const findInterviewStepByIdForUser = async ({
  stepId,
  interviewId,
  userId,
}: {
  stepId: string;
  interviewId: string;
  userId: string;
}) =>
  prisma.interviewStep.findFirst({
    where: {
      id: stepId,
      interview: { id: interviewId, userId },
    },
  });

export const deleteInterviewStep = async ({
  stepId,
  interviewId,
  userId,
}: {
  stepId: string;
  interviewId: string;
  userId: string;
}) =>
  prisma.$transaction(async (tx) => {
    await tx.interviewStep.delete({
      where: { id: stepId, interview: { id: interviewId, userId } },
    });
    await touchInterview(interviewId, tx);
  });
