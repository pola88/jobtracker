import { InterviewStatus, Prisma } from '@prisma/client';
import { unstable_cache } from 'next/cache';
import 'server-only';

import {
  INTERVIEWS_TAG,
  interviewNotesTag,
  interviewStepsTag,
  interviewTag,
  userTag,
} from '@/lib/cache-tags';
import { getDaysWithoutNews } from '@/lib/helpers/interviews';
import { prisma } from '@/lib/prisma';
import {
  cursorPageCacheKey,
  findCursorPage,
} from '@/lib/repository/pagination';
import {
  UserScoped,
  UserScopedId,
  UserScopedInterview,
} from '@/lib/repository/types';
import {
  InterviewDTO,
  InterviewFormDTO,
  InterviewListItemDTO,
  InterviewListQuery,
  InterviewUpdateDTO,
  STATUS_GROUPS,
  mapInterviewToDTO,
  mapInterviewToListItemDTO,
} from '@/lib/validators/interview';
import {
  InterviewNoteDTO,
  mapInterviewNoteToDTO,
} from '@/lib/validators/interview-note';
import {
  InterviewStepDTO,
  PENDING_STEP_STATUSES,
  mapInterviewStepToDTO,
} from '@/lib/validators/interview-step';

/**
 * Cached entries outlive a deploy. Change it when the cached rows get new
 * fields, or the old entries would be read without them.
 */
const CACHE_VERSION = 'v3';

// Null instead of undefined, which Prisma skips: clearing it has to be saved.
const toNullableDecimal = (value?: number) =>
  value === undefined ? null : new Prisma.Decimal(value);

const toInterviewData = <T extends InterviewUpdateDTO>(data: T) => ({
  ...data,
  compensationLower: toNullableDecimal(data.compensationLower),
  compensationUpper: toNullableDecimal(data.compensationUpper),
});

export const touchInterview = async (
  interviewId: string,
  tx: Prisma.TransactionClient = prisma,
) =>
  tx.interview.update({
    where: { id: interviewId },
    data: { updatedAt: new Date() },
  });

export const findInterviewForUser = async ({ id, userId }: UserScopedId) =>
  prisma.interview.findFirst({
    where: { id, userId },
  });

export const createInterview = async ({
  userId,
  data,
}: UserScoped<{ data: InterviewFormDTO }>) =>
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
}: UserScopedId & { data: InterviewUpdateDTO }) =>
  prisma.interview.update({
    where: { id, userId },
    data: toInterviewData(data),
  });

export const deleteInterview = async ({ id, userId }: UserScopedId) =>
  prisma.interview.delete({ where: { id, userId } });

export const updateInterviewStatus = async ({
  id,
  userId,
  status,
  date,
}: UserScopedId & {
  status: InterviewStatus;
  /** New application date. Without it, the current one stays. */
  date?: Date;
}) =>
  prisma.interview.update({
    where: { id, userId },
    data: { status, date },
  });

type GetMetricResult = Record<InterviewStatus, number> & {
  total: number;
};

type ListFilters = UserScoped<Pick<InterviewListQuery, 'group' | 'search'>>;

interface GetInterviewsResult {
  interviews: InterviewListItemDTO[];
  nextCursor?: string;
  /** Interviews in every page. */
  total: number;
}

const toListWhere = ({
  userId,
  group,
  search,
}: ListFilters): Prisma.InterviewWhereInput => {
  const contains = { contains: search, mode: 'insensitive' } as const;
  return {
    userId,
    ...(group && { status: { in: STATUS_GROUPS[group] } }),
    ...(search && { OR: [{ company: contains }, { position: contains }] }),
  };
};

const findInterviewsPage = async (query: UserScoped<InterviewListQuery>) => {
  const where = toListWhere(query);
  const [page, total] = await Promise.all([
    findCursorPage(query, (pageArgs) =>
      prisma.interview.findMany({
        where,
        include: {
          steps: {
            select: { title: true, status: true, scheduledAt: true },
            where: {
              status: { in: PENDING_STEP_STATUSES },
              // A follow-up waits for an answer: it isn't what comes next.
              NOT: { type: 'follow_up', status: 'waiting' },
            },
            orderBy: [
              // In the order of the enum: "scheduled" goes before "waiting".
              { status: 'asc' },
              { scheduledAt: { sort: 'asc', nulls: 'last' } },
            ],
            take: 1,
          },
        },
        // Rows can tie on the sorted column. Without a unique one to break the
        // tie, their order can change between pages and the cursor skips rows.
        orderBy: [query.sortBy ?? { updatedAt: 'desc' }, { id: 'asc' }],
        ...pageArgs,
      }),
    ),
    prisma.interview.count({ where }),
  ]);
  return { ...page, total };
};

export const getInterviews = async ({
  staleAfterDays,
  ...query
}: UserScoped<InterviewListQuery> & {
  staleAfterDays: number;
}): Promise<GetInterviewsResult> => {
  const readPage = () => findInterviewsPage(query);
  // Every text typed in the search would add an entry that is hardly reused.
  const { rows, nextCursor, total } = query.search
    ? await readPage()
    : await unstable_cache(
        readPage,
        cursorPageCacheKey(
          `interviews-list-${CACHE_VERSION}-${query.group ?? 'all'}`,
          query.userId,
          query,
        ),
        {
          revalidate: false,
          tags: [INTERVIEWS_TAG, userTag(query.userId)],
        },
      )();

  // Cached entries are JSON: mapping them outside the cache restores the dates.
  // So does counting the days, that change without touching the entry.
  const interviews = rows.map((row) => {
    const interview = mapInterviewToListItemDTO(row);
    const daysWithoutNews = getDaysWithoutNews(interview, staleAfterDays);
    return { ...interview, daysWithoutNews };
  });
  return { interviews, nextCursor, total };
};

export const getInterviewById = async ({
  id,
  userId,
}: UserScopedId): Promise<InterviewDTO | null> => {
  const interview = await unstable_cache(
    async () => prisma.interview.findFirst({ where: { id, userId } }),
    ['getInterview', CACHE_VERSION, id, userId],
    {
      tags: [interviewTag(id), userTag(userId)],
    },
  )();

  // Cached entries are JSON: mapping them outside the cache restores the dates.
  return interview && mapInterviewToDTO(interview);
};

export const getInterviewSteps = async ({
  interviewId,
  userId,
}: UserScopedInterview): Promise<InterviewStepDTO[]> => {
  const steps = await unstable_cache(
    async () =>
      prisma.interviewStep.findMany({
        where: { interviewId, interview: { userId } },
        orderBy: { createdAt: 'desc' },
      }),
    ['interview-steps', CACHE_VERSION, interviewId, userId],
    {
      revalidate: false,
      tags: [interviewStepsTag(interviewId), userTag(userId)],
    },
  )();

  // Cached entries are JSON: mapping them outside the cache restores the dates.
  return steps.map(mapInterviewStepToDTO);
};

export const getInterviewNotes = async ({
  interviewId,
  userId,
}: UserScopedInterview): Promise<InterviewNoteDTO[]> => {
  const notes = await unstable_cache(
    async () =>
      prisma.interviewNote.findMany({
        where: { interviewId, interview: { userId } },
        orderBy: { createdAt: 'desc' },
      }),
    ['interview-notes', CACHE_VERSION, interviewId, userId],
    {
      revalidate: false,
      tags: [interviewNotesTag(interviewId), userTag(userId)],
    },
  )();

  // Cached entries are JSON: mapping them outside the cache restores the dates.
  return notes.map(mapInterviewNoteToDTO);
};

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
    ['metric', CACHE_VERSION, userId],
    {
      tags: [INTERVIEWS_TAG, userTag(userId)],
    },
  )();
