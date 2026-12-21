'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { useHydrated } from '@/hooks/use-hydrated';
import { Link } from '@/i18n/navigation';
import { formatDate, isLaterThisWeek } from '@/lib/helpers/date';
import type { TodayDTO } from '@/lib/validators/today';

import { AddApplicationBtn } from '../interviews/add-application-button';
import { PageHeader } from '../layout/page-header';
import { Panel } from '../layout/panel';
import { InterviewItemsSkeleton } from '../skeletons/interview-items';
import { AgendaItem } from './agenda-item';
import { ExpandableList } from './expandable-list';
import { Funnel } from './funnel';
import { StalledItem } from './stalled-item';
import { TodaySearch } from './today-search';

type TodayViewProps = {
  today: TodayDTO;
};

export function TodayView({ today }: TodayViewProps) {
  const t = useTranslations('today');
  const locale = useLocale();
  const isHydrated = useHydrated();
  const { agenda, stalled, staleAfterDays, funnel } = today;

  const interviewsThisWeek = agenda.filter(
    ({ step }) =>
      step.type === 'interview' && isLaterThisWeek(step.scheduledAt),
  ).length;
  const currentDate = formatDate(
    new Date(),
    { weekday: 'long', day: 'numeric', month: 'long' },
    locale,
  );

  return (
    <>
      <PageHeader
        title={isHydrated ? currentDate : t('title')}
        description={
          isHydrated
            ? t('description', {
                interviews: interviewsThisWeek,
                stalled: stalled.length,
              })
            : undefined
        }
        search={<TodaySearch />}
        actions={<AddApplicationBtn />}
      />
      <div className='grid gap-5 px-5 py-5 md:px-8 lg:grid-cols-[1.35fr_1fr]'>
        <Panel
          title={t('agenda.title')}
          aside={
            <Link
              href='/interviews'
              className='text-sm font-semibold text-primary hover:underline'
            >
              {t('agenda.see_all')}
            </Link>
          }
        >
          {isHydrated ? (
            <ExpandableList
              items={agenda}
              getKey={({ step }) => step.id}
              renderItem={(item) => <AgendaItem item={item} />}
              emptyText={t('agenda.empty')}
            />
          ) : (
            <InterviewItemsSkeleton />
          )}
        </Panel>
        <Panel
          title={t('stalled.title')}
          aside={
            stalled.length > 0 && (
              <Badge variant='warning'>{stalled.length}</Badge>
            )
          }
        >
          {isHydrated ? (
            <ExpandableList
              items={stalled}
              getKey={({ id }) => id}
              renderItem={(interview) => (
                <StalledItem
                  interview={interview}
                  staleAfterDays={staleAfterDays}
                />
              )}
              emptyText={t('stalled.empty')}
            />
          ) : (
            <InterviewItemsSkeleton />
          )}
        </Panel>
        <div className='lg:col-span-2'>
          <Funnel funnel={funnel} />
        </div>
      </div>
    </>
  );
}
