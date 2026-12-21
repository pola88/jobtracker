import { InterviewStatus, Prisma } from '@prisma/client';
import { unstable_cache } from 'next/cache';
import 'server-only';

import {
  INTERVIEWS_SIZE_TAG,
  INTERVIEWS_TAG,
  interviewNotesTag,
  interviewStepsTag,
  interviewTag,
} from '@/lib/cache-tags';
import { prisma } from '@/lib/prisma';
import {
  InterviewDTO,
  InterviewFormDTO,
  InterviewListQuery,
  mapInterviewToDTO,
} from '@/lib/validators/interview';
import { InterviewNoteDTO } from '@/lib/validators/interview-note';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

const toInterviewData = (data: InterviewFormDTO) => ({
  ...data,
  compensationLower:
    data.compensationLower !== undefined
      ? new Prisma.Decimal(data.compensationLower)
      : undefined,
  compensationUpper:
    data.compensationUpper !== undefined
      ? new Prisma.Decimal(data.compensationUpper)
      : undefined,
});

export const touchInterview = async (
  interviewId: string,
  tx: Prisma.TransactionClient = prisma,
) =>
  tx.interview.update({
    where: { id: interviewId },
    data: { updatedAt: new Date() },
  });

export const findInterviewForUser = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) =>
  prisma.interview.findFirst({
    where: { id, userId },
  });

export const createInterview = async ({
  userId,
  data,
}: {
  userId: string;
  data: InterviewFormDTO;
}) =>
  prisma.interview.create({
    data: {
      ...toInterviewData(data),
      userId,
    },
  });

export const updateInterview = async ({
  id,
  userId,
  data,
}: {
  id: string;
  userId: string;
  data: InterviewFormDTO;
}) =>
  prisma.interview.update({
    where: { id, userId },
    data: toInterviewData(data),
  });

export const deleteInterview = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) => prisma.interview.delete({ where: { id, userId } });

export const updateInterviewStatus = async ({
  id,
  userId,
  status,
}: {
  id: string;
  userId: string;
  status: InterviewStatus;
}) =>
  prisma.interview.update({
    where: { id, userId },
    data: { status },
  });

export type GetInterviewsProps = InterviewListQuery & { userId: string };

type GetMetricResult = Record<InterviewStatus, number> & {
  total: number;
};

interface GetInterviewResult {
  interviews: InterviewDTO[];
  nextCursor?: string;
}

export const getInterviews = async ({
  userId,
  cursor,
  pageSize,
  sortBy,
}: GetInterviewsProps) =>
  unstable_cache(
    async (): Promise<GetInterviewResult> => {
      const rows = await prisma.interview.findMany({
        where: {
          userId,
        },
        orderBy: sortBy ?? { updatedAt: 'desc' },
        take: pageSize + 1,
        cursor: cursor ? { id: cursor } : undefined,
        skip: cursor ? 1 : 0,
      });

      const hasMore = rows.length > pageSize;
      const sliced = hasMore ? rows.slice(0, pageSize) : rows;
      const nextCursor = hasMore ? sliced[sliced.length - 1]?.id : undefined;

      return {
        interviews: sliced.map(mapInterviewToDTO),
        nextCursor,
      };
    },
    [
      'interviews-list',
      userId,
      cursor?.toString() || 'empty',
      pageSize.toString(),
      JSON.stringify(sortBy),
    ],
    {
      revalidate: false,
      tags: [INTERVIEWS_TAG],
    },
  )();

export const countInterview = async (userId: string) =>
  unstable_cache(
    async () => {
      return prisma.interview.count({
        where: { userId },
      });
    },
    ['interviews-count', userId],
    {
      revalidate: false,
      tags: [INTERVIEWS_SIZE_TAG],
    },
  )();

export const getInterviewById = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) =>
  unstable_cache(
    async (): Promise<InterviewDTO | null> => {
      const result = await prisma.interview.findFirst({
        where: { id, userId },
      });

      return result ? mapInterviewToDTO(result) : null;
    },
    ['getInterview', id, userId],
    {
      tags: [interviewTag(id)],
    },
  )();

interface InterviewChildrenProps {
  interviewId: string;
  userId: string;
}

export const getInterviewSteps = async ({
  interviewId,
  userId,
}: InterviewChildrenProps) =>
  unstable_cache(
    async (): Promise<InterviewStepDTO[]> => {
      return (await prisma.interviewStep.findMany({
        where: { interviewId, interview: { userId } },
        orderBy: { createdAt: 'desc' },
      })) as InterviewStepDTO[];
    },
    ['interview-steps', interviewId, userId],
    {
      revalidate: false,
      tags: [interviewStepsTag(interviewId)],
    },
  )();

export const getInterviewNotes = async ({
  interviewId,
  userId,
}: InterviewChildrenProps) =>
  unstable_cache(
    async (): Promise<InterviewNoteDTO[]> => {
      return (await prisma.interviewNote.findMany({
        where: { interviewId, interview: { userId } },
        orderBy: { createdAt: 'desc' },
      })) as InterviewNoteDTO[];
    },
    ['interview-notes', interviewId, userId],
    {
      revalidate: false,
      tags: [interviewNotesTag(interviewId)],
    },
  )();

export const getMetric = async (userId: string) =>
  unstable_cache(
    async (): Promise<GetMetricResult> => {
      const [grouped, total] = await Promise.all([
        prisma.interview.groupBy({
          by: ['status'],
          _count: { status: true },
          where: { userId },
        }),
        prisma.interview.count({
          where: { userId },
        }),
      ]);

      const statsMap: Record<InterviewStatus, number> = Object.values(
        InterviewStatus,
      ).reduce(
        (acc, status) => {
          acc[status] = 0;
          return acc;
        },
        {} as Record<InterviewStatus, number>,
      );
      grouped.forEach((item) => {
        statsMap[item.status as InterviewStatus] = item._count.status || 0;
      });

      return {
        ...statsMap,
        total,
      };
    },
    ['metric', userId],
    {
      tags: [INTERVIEWS_TAG, INTERVIEWS_SIZE_TAG],
    },
  )();
