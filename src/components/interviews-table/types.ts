import type { InterviewStatus } from '@prisma/client';

export type StatusCounts = Record<InterviewStatus, number> & { total: number };
