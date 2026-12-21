import { useFormatter, useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import {
  STATUS_GROUPS,
  type StatusGroup,
  statusGroupSchema,
} from '@/lib/validators/interview';

import type { StatusCounts } from './types';

const FILTERS = [undefined, ...statusGroupSchema.options];

const countGroup = (counts: StatusCounts, group?: StatusGroup) =>
  group
    ? STATUS_GROUPS[group].reduce((sum, status) => sum + counts[status], 0)
    : counts.total;

type StatusFilterProps = {
  value?: StatusGroup;
  counts: StatusCounts;
  onChange: (group?: StatusGroup) => void;
};

export const StatusFilter = ({
  value,
  counts,
  onChange,
}: StatusFilterProps) => {
  const t = useTranslations('interviews.filters');
  const format = useFormatter();

  return (
    <div
      role='group'
      aria-label={t('label')}
      className='-mx-5 flex gap-2 self-stretch overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:px-0'
    >
      {FILTERS.map((group) => (
        <button
          key={group ?? 'all'}
          type='button'
          aria-pressed={group === value}
          onClick={() => onChange(group)}
          className={cn(
            'h-9 shrink-0 rounded-full border border-input bg-card px-3.5 text-sm font-semibold',
            group === value &&
              'border-foreground bg-foreground text-background',
          )}
        >
          {t(group ?? 'all')} {format.number(countGroup(counts, group))}
        </button>
      ))}
    </div>
  );
};
