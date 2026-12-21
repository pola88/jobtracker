import { useLocale, useTranslations } from 'next-intl';

import { formatDayAndTime } from '@/lib/helpers/date';
import { getStepProgress } from '@/lib/helpers/steps';
import { cn } from '@/lib/utils';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

const SEGMENT_CLASS = {
  done: 'bg-primary',
  current: 'bg-sidebar-highlight',
  upcoming: 'bg-border',
};

type StepProgressProps = {
  steps: InterviewStepDTO[];
};

export const StepProgress = ({ steps }: StepProgressProps) => {
  const t = useTranslations('interview.detail');
  const locale = useLocale();
  const { segments, current } = getStepProgress(steps);
  if (segments.length === 0) return null;

  const summary = current
    ? [
        t('step_of', { position: current.position, total: segments.length }),
        current.step.title,
        current.step.scheduledAt &&
          formatDayAndTime(current.step.scheduledAt, locale),
      ]
        .filter(Boolean)
        .join(' · ')
    : t('steps_done', { count: segments.length });

  return (
    <div className='flex flex-col gap-2 md:flex-row md:items-center md:gap-3'>
      <div aria-hidden='true' className='flex flex-1 gap-1.5'>
        {segments.map(({ id, state }) => (
          <span
            key={id}
            className={cn('h-1.5 flex-1 rounded-full', SEGMENT_CLASS[state])}
          />
        ))}
      </div>
      <p className='text-xs font-semibold text-muted-foreground'>{summary}</p>
    </div>
  );
};
