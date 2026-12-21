import { Clock, TrendingUp } from 'lucide-react';

import { getTranslations } from 'next-intl/server';

import { getMetricAction } from '@/actions/interviews';
import { MetricCard } from '@/components/dashboard/metric-card';

export const Metrics = async () => {
  const t = await getTranslations('interviews');
  const stats = await getMetricAction();

  return (
    <div className='flex gap-4 mb-10'>
      <MetricCard
        title={t('metrics.total')}
        value={stats.total}
        icon={
          <div className='shrink-0 bg-indigo-50 rounded-lg p-3 '>
            <TrendingUp className='w-6 h-6 text-indigo-600' />
          </div>
        }
      />
      <MetricCard
        title={t('status.active')}
        value={stats.active}
        icon={
          <div className='shrink-0 bg-blue-50 rounded-lg p-3 '>
            <Clock className='w-6 h-6 text-blue-600' />
          </div>
        }
      />
      <MetricCard
        title={t('status.stand_by')}
        value={stats.stand_by}
        icon={
          <div className='shrink-0 bg-yellow-50 rounded-lg p-3 '>
            <TrendingUp className='w-6 h-6 text-yellow-600' />
          </div>
        }
      />
      <MetricCard
        title={t('status.rejected')}
        value={stats.rejected}
        icon={
          <div className='shrink-0 bg-red-50 rounded-lg p-3 '>
            <TrendingUp className='w-6 h-6 text-red-600' />
          </div>
        }
      />
    </div>
  );
};
