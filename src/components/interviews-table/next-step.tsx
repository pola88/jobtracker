import { useLocale, useTranslations } from 'next-intl';

import { formatDayAndTime, isPast } from '@/lib/helpers/date';
import { getDaysWithoutNews, isClosed } from '@/lib/helpers/interviews';
import { cn } from '@/lib/utils';
import { InterviewListItemDTO } from '@/lib/validators/interview';

type NextStepProps = {
  interview: InterviewListItemDTO;
};

/** What comes next in the process, or for how long nothing happened. */
export const NextStep = ({ interview }: NextStepProps) => {
  const t = useTranslations('interviews.next_step');
  const locale = useLocale();
  const { nextStep } = interview;

  if (nextStep && !isClosed(interview)) {
    const { title, scheduledAt } = nextStep;
    return (
      <span
        className={cn(
          'font-semibold wrap-anywhere',
          scheduledAt && isPast(scheduledAt) && 'text-warning-foreground',
        )}
      >
        {scheduledAt
          ? `${title} · ${formatDayAndTime(scheduledAt, locale)}`
          : title}
      </span>
    );
  }

  const daysWithoutNews = getDaysWithoutNews(interview);
  if (daysWithoutNews === null) return null;
  return (
    <span className='font-semibold text-warning-foreground'>
      {t('no_news', { days: daysWithoutNews })}
    </span>
  );
};
