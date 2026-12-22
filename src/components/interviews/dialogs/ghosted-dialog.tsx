import { useLocale, useTranslations } from 'next-intl';

import { updateInterviewStatusAction } from '@/actions/interviews';
import { formatShortDate, getDaysSince } from '@/lib/helpers/date';

import { ActionDialog } from '../../action-dialog';

type GhostedDialogProps = {
  interviewId: string;
  description: string;
  lastChange: Date;
};

export const GhostedDialog = ({
  interviewId,
  description,
  lastChange,
}: GhostedDialogProps) => {
  const t = useTranslations('dialogs.ghosted');
  const locale = useLocale();

  return (
    <ActionDialog
      triggerLabel={t('trigger')}
      title={t('trigger')}
      description={description}
      submitLabel={t('trigger')}
      onSubmit={() => updateInterviewStatusAction(interviewId, 'ghosted')}
    >
      <dl className='grid grid-cols-[1fr_auto] gap-y-1 rounded-md bg-muted p-3 text-sm'>
        <dt className='text-muted-foreground'>{t('last_change')}</dt>
        <dd className='text-right font-semibold'>
          {formatShortDate(lastChange, locale)}
        </dd>
        <dt className='text-muted-foreground'>{t('without_news')}</dt>
        <dd className='text-right font-semibold text-warning-foreground'>
          {t('days', { days: getDaysSince(lastChange) })}
        </dd>
      </dl>
      <p className='text-sm'>{t('explanation')}</p>
    </ActionDialog>
  );
};
