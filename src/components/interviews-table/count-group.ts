import { STATUS_GROUPS, type StatusGroup } from '@/lib/validators/interview';

import type { StatusCounts } from './types';

/** Applications that a filter shows. Without a group, all of them. */
export const countGroup = (counts: StatusCounts, group?: StatusGroup) =>
  group
    ? STATUS_GROUPS[group].reduce((sum, status) => sum + counts[status], 0)
    : counts.total;

/** The saved ones aren't applications yet. */
export const countApplications = (counts: StatusCounts) =>
  counts.total - counts.saved;
