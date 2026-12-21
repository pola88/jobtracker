import 'server-only';

import { prisma } from '@/lib/prisma';
import { touchInterview } from '@/lib/repository/interviews';
import { UserScopedInterview } from '@/lib/repository/types';
import {
  InterviewStepDTO,
  InterviewStepFormDTO,
  mapInterviewStepToDTO,
} from '@/lib/validators/interview-step';

type InterviewStepRef = UserScopedInterview & { stepId: string };

const toInterviewStepData = (data: InterviewStepFormDTO) => ({
  type: data.type,
  title: data.title,
  scheduledAt: data.scheduledAt,
  status: data.status,
  // Prisma skips undefined, which would keep the old notes when they're cleared.
  notes: data.notes ?? null,
});

const stepWhere = ({ stepId, interviewId, userId }: InterviewStepRef) => ({
  id: stepId,
  interview: { id: interviewId, userId },
});

export const createInterviewStep = async ({
  interviewId,
  data,
}: {
  interviewId: string;
  data: InterviewStepFormDTO;
}): Promise<InterviewStepDTO> =>
  prisma.$transaction(async (tx) => {
    const step = await tx.interviewStep.create({
      data: { interviewId, ...toInterviewStepData(data) },
    });
    await touchInterview(interviewId, tx);
    return mapInterviewStepToDTO(step);
  });

export const findInterviewStepForUser = async (ref: InterviewStepRef) =>
  prisma.interviewStep.findFirst({
    where: stepWhere(ref),
    select: { id: true, interviewId: true },
  });

export const updateInterviewStep = async ({
  data,
  ...ref
}: InterviewStepRef & {
  data: InterviewStepFormDTO;
}): Promise<InterviewStepDTO> =>
  prisma.$transaction(async (tx) => {
    const step = await tx.interviewStep.update({
      where: stepWhere(ref),
      data: toInterviewStepData(data),
    });
    await touchInterview(ref.interviewId, tx);
    return mapInterviewStepToDTO(step);
  });

export const deleteInterviewStep = async (ref: InterviewStepRef) =>
  prisma.$transaction(async (tx) => {
    await tx.interviewStep.delete({ where: stepWhere(ref) });
    await touchInterview(ref.interviewId, tx);
  });
