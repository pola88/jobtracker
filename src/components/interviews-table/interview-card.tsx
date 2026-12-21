import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { formatShortDate } from '@/lib/helpers/date';
import { getDaysWithoutNews } from '@/lib/helpers/interviews';
import { cn } from '@/lib/utils';
import { InterviewListItemDTO } from '@/lib/validators/interview';

import { InterviewStatusBadge } from '../interview-status';
import { NextStep } from './next-step';

type InterviewCardProps = {
  interview: InterviewListItemDTO;
};

/** Replaces a row of the table on small screens. */
export const InterviewCard = ({ interview }: InterviewCardProps) => {
  const t = useTranslations('interview.detail');
  const locale = useLocale();
  const { id, company, position, date, status } = interview;

  return (
    <Link
      href={`/interviews/${id}`}
      // The list would load every application on it in advance.
      prefetch={false}
      className={cn(
        'panel flex flex-col gap-1.5 p-4 text-sm',
        getDaysWithoutNews(interview) !== null &&
          'border-warning-foreground/30',
      )}
    >
      <span className='flex items-start justify-between gap-3'>
        <span className='min-w-0 text-base font-semibold wrap-anywhere'>
          {company}
        </span>
        <InterviewStatusBadge status={status} className='w-auto shrink-0' />
      </span>
      <span className='text-muted-foreground'>
        {position && `${position} · `}
        {t(status === 'saved' ? 'saved_on' : 'applied_on', {
          date: formatShortDate(date, locale),
        })}
      </span>
      <NextStep interview={interview} />
    </Link>
  );
};
