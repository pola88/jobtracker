import { Clock, TrendingUp } from 'lucide-react';

import { getTranslations } from 'next-intl/server';

import { getMetricAction } from '@/actions/interviews';
import { MetricCard } from '@/components/dashboard/metric-card';

export const Metrics = async () => {
  const t = await getTranslations('interviews');
  const stats = await getMetricAction();

  return (
    <div className='mb-10 grid grid-cols-2 gap-4 xl:grid-cols-4'>
      <MetricCard
        title={t('metrics.total')}
        value={stats.total}
        icon={
          <div className='shrink-0 bg-secondary rounded-lg p-3 '>
            <TrendingUp className='w-6 h-6 text-secondary-foreground' />
          </div>
        }
      />
      <MetricCard
        title={t('status.active')}
        value={stats.active}
        icon={
          <div className='shrink-0 bg-accent rounded-lg p-3 '>
            <Clock className='w-6 h-6 text-primary' />
          </div>
        }
      />
      <MetricCard
        title={t('status.stand_by')}
        value={stats.stand_by}
        icon={
          <div className='shrink-0 bg-warning rounded-lg p-3 '>
            <TrendingUp className='w-6 h-6 text-warning-foreground' />
          </div>
        }
      />
      <MetricCard
        title={t('status.rejected')}
        value={stats.rejected}
        icon={
          <div className='shrink-0 bg-danger rounded-lg p-3 '>
            <TrendingUp className='w-6 h-6 text-danger-foreground' />
          </div>
        }
      />
    </div>
  );
};
