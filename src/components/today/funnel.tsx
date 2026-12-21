import { useFormatter, useTranslations } from 'next-intl';

import {
  FUNNEL_DAYS,
  FUNNEL_STAGES,
  type FunnelDTO,
  type FunnelStage,
} from '@/lib/helpers/funnel';
import { cn } from '@/lib/utils';

import { TodayPanel } from './today-panel';

const STAGE_CLASS: Record<FunnelStage, string> = {
  no_response: 'bg-sidebar',
  in_process: 'bg-primary',
  offers: 'bg-sidebar-highlight',
  closed: 'bg-input',
};

type FunnelProps = {
  funnel: FunnelDTO;
};

export const Funnel = ({ funnel }: FunnelProps) => {
  const t = useTranslations('today.funnel');
  const format = useFormatter();
  const { total, stages, responseRate, offerRate } = funnel;
  const formatRate = (rate: number) =>
    format.number(rate, { style: 'percent', maximumFractionDigits: 0 });

  return (
    <TodayPanel
      title={t('title', { days: FUNNEL_DAYS })}
      aside={
        total > 0 && (
          <p className='text-sm text-muted-foreground'>
            {t('summary', {
              total,
              responses: formatRate(responseRate),
              offers: formatRate(offerRate),
            })}
          </p>
        )
      }
    >
      {total === 0 ? (
        <p className='p-5 text-sm text-muted-foreground'>{t('empty')}</p>
      ) : (
        <div className='flex flex-col gap-4 p-5'>
          <div aria-hidden='true' className='flex h-10 gap-0.5'>
            {FUNNEL_STAGES.filter((stage) => stages[stage] > 0).map((stage) => (
              <span
                key={stage}
                title={`${t(stage)}: ${format.number(stages[stage])}`}
                style={{ flexGrow: stages[stage] }}
                className={cn('min-w-1.5 basis-0 rounded', STAGE_CLASS[stage])}
              />
            ))}
          </div>
          <dl className='grid grid-cols-2 gap-3 text-sm md:grid-cols-4'>
            {FUNNEL_STAGES.map((stage) => (
              <div key={stage} className='flex items-center gap-2'>
                <span
                  aria-hidden='true'
                  className={cn('size-3 shrink-0 rounded', STAGE_CLASS[stage])}
                />
                <dt className='text-muted-foreground'>{t(stage)}</dt>
                <dd className='font-bold'>{format.number(stages[stage])}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </TodayPanel>
  );
};
