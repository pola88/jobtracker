'use server';

import { requireCurrentUser } from '@/lib/auth';
import { FUNNEL_DAYS, getFunnel } from '@/lib/helpers/funnel';
import {
  findAgenda,
  findFunnelInterviews,
  findStalledInterviews,
} from '@/lib/repository/today';
import type { TodayDTO } from '@/lib/validators/today';

export const getTodayAction = async (): Promise<TodayDTO> => {
  const {
    id: userId,
    staleAfterDays,
    ghostedAfterDays,
  } = await requireCurrentUser();
  const [agenda, stalled, funnelInterviews] = await Promise.all([
    findAgenda(userId),
    findStalledInterviews({ userId, staleAfterDays, ghostedAfterDays }),
    findFunnelInterviews({ userId, days: FUNNEL_DAYS }),
  ]);
  return {
    agenda,
    stalled,
    staleAfterDays,
    funnel: getFunnel(funnelInterviews),
  };
};
