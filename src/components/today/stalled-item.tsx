import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { getDaysSince } from '@/lib/helpers/date';
import {
  getApplicationName,
  shouldSuggestGhosted,
} from '@/lib/helpers/interviews';
import type { StalledInterviewDTO } from '@/lib/validators/today';

import { FollowUpDialog } from '../interviews/dialogs/follow-up-dialog';
import { GhostedDialog } from '../interviews/dialogs/ghosted-dialog';

type StalledItemProps = {
  interview: StalledInterviewDTO;
};

export const StalledItem = ({ interview }: StalledItemProps) => {
  const t = useTranslations('interviews.next_step');
  const { id, updatedAt } = interview;
  const name = getApplicationName(interview);
  const withoutNews = t('no_news', { days: getDaysSince(updatedAt) });

  return (
    <>
      <div className='min-w-40 flex-1'>
        <Link
          href={`/interviews/${id}`}
          prefetch={false}
          className='font-semibold wrap-anywhere hover:underline'
        >
          {name}
        </Link>
        <p className='text-sm text-warning-foreground'>{withoutNews}</p>
      </div>
      {shouldSuggestGhosted(interview) ? (
        <GhostedDialog
          interviewId={id}
          description={name}
          lastChange={updatedAt}
        />
      ) : (
        <FollowUpDialog
          interviewId={id}
          description={`${name} · ${withoutNews}`}
        />
      )}
    </>
  );
};
