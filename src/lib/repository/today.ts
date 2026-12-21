import { DateTime } from 'luxon';
import 'server-only';

import { type FunnelInterview } from '@/lib/helpers/funnel';
import { prisma } from '@/lib/prisma';
import type { UserScoped } from '@/lib/repository/types';
import { STATUS_GROUPS } from '@/lib/validators/interview';
import type { TrackingDTO } from '@/lib/validators/settings';
import {
  type AgendaItemDTO,
  type StalledInterviewDTO,
  mapInterviewToAgendaItems,
  mapInterviewToStalledDTO,
} from '@/lib/validators/today';

// These queries depend on the current time, so they aren't cached.

const INTERVIEW_SUMMARY = {
  id: true,
  company: true,
  position: true,
  status: true,
} as const;

const IS_OPEN = { status: { notIn: STATUS_GROUPS.closed } };

const HAS_DATE = {
  status: 'scheduled',
  scheduledAt: { not: null },
} as const;

/** Every step with a date and no result, also the ones that already passed. */
export const findAgenda = async (userId: string): Promise<AgendaItemDTO[]> => {
  const interviews = await prisma.interview.findMany({
    where: { userId, ...IS_OPEN, steps: { some: HAS_DATE } },
    // All the steps are needed to know the place of each one.
    select: { ...INTERVIEW_SUMMARY, steps: true },
  });

  return interviews
    .flatMap(mapInterviewToAgendaItems)
    .sort(
      (a, b) => a.step.scheduledAt.getTime() - b.step.scheduledAt.getTime(),
    );
};

/** Same rule as `getDaysWithoutNews`, longest silence first. */
export const findStalledInterviews = async ({
  userId,
  staleAfterDays,
  ghostedAfterDays,
}: UserScoped<TrackingDTO>): Promise<StalledInterviewDTO[]> => {
  const interviews = await prisma.interview.findMany({
    where: {
      userId,
      // A saved one has nobody to answer yet.
      status: { notIn: [...STATUS_GROUPS.closed, 'saved'] },
      updatedAt: {
        lte: DateTime.now().minus({ days: staleAfterDays }).toJSDate(),
      },
      steps: { none: HAS_DATE },
    },
    select: {
      ...INTERVIEW_SUMMARY,
      updatedAt: true,
      steps: {
        select: { type: true },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: [{ updatedAt: 'asc' }, { id: 'asc' }],
  });

  return interviews.map((interview) =>
    mapInterviewToStalledDTO(interview, ghostedAfterDays),
  );
};

export const findFunnelInterviews = async ({
  userId,
  days,
}: {
  userId: string;
  days: number;
}): Promise<FunnelInterview[]> =>
  prisma.interview.findMany({
    where: {
      userId,
      status: { not: 'saved' },
      date: { gte: DateTime.now().minus({ days }).toJSDate() },
    },
    select: { status: true, steps: { select: { type: true } } },
  });
