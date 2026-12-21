'use client';

import { useMemo } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import { useIsMobile } from '@/hooks/use-mobile';
import { useRouter } from '@/i18n/navigation';
import { getDaysWithoutNews } from '@/lib/helpers/interviews';
import { cn } from '@/lib/utils';
import { InterviewListItemDTO } from '@/lib/validators/interview';

import DataTable from '../data-table';
import { Pagination } from '../data-table/pagination';
import { AddApplicationBtn } from '../interviews/add-application-button';
import { LoadError } from '../interviews/load-error';
import { PageHeader } from '../layout/page-header';
import { InterviewItemsSkeleton } from '../skeletons/interview-items';
import { getColumns } from './columns';
import { countApplications, countGroup } from './count-group';
import { InterviewCard } from './interview-card';
import { SearchInput } from './search-input';
import { SortSelect } from './sort-select';
import { StatusFilter } from './status-filter';
import type { StatusCounts } from './types';
import { useInterviewFilters } from './use-interview-filters';
import { useInterviewsPage } from './use-interviews-page';

const getRowClassName = (interview: InterviewListItemDTO) =>
  getDaysWithoutNews(interview) === null ? undefined : 'bg-warning/25';

type InterviewsListProps = {
  /** Applications of every status, whatever the filters are. */
  counts: StatusCounts;
};

export function InterviewsList({ counts }: InterviewsListProps) {
  const locale = useLocale();
  const t = useTranslations('interviews');
  const tColumns = useTranslations('interviews.columns');
  const tTable = useTranslations('table.headers');
  const router = useRouter();
  const isMobile = useIsMobile();
  const { group, search, setGroup, setSearch } = useInterviewFilters();
  const {
    page,
    hasError,
    isStale,
    pageSize,
    sort,
    setPageSize,
    setSort,
    goToPreviousPage,
    goToNextPage,
  } = useInterviewsPage({ group, search });

  // The table needs the same columns on every render to keep its cells mounted.
  const columns = useMemo(
    () => getColumns(tColumns, tTable, locale),
    [tColumns, tTable, locale],
  );
  const interviews = page?.interviews ?? null;
  const hasNothingToShow = hasError && !page;

  return (
    <>
      <PageHeader
        title={t('page.title')}
        description={t('page.description', {
          total: countApplications(counts),
          active: countGroup(counts, 'active'),
        })}
        search={<SearchInput value={search} onChange={setSearch} />}
        actions={<AddApplicationBtn />}
      />
      <div className='flex flex-col gap-4 px-5 py-5 md:px-8'>
        <div className='flex flex-col items-start gap-2 md:flex-row md:items-center'>
          <StatusFilter value={group} counts={counts} onChange={setGroup} />
          <SortSelect value={sort} onChange={setSort} />
        </div>
        {hasError && <LoadError />}
        {!hasNothingToShow && (
          <div
            aria-busy={isStale}
            className={cn(
              'transition-opacity',
              !isMobile && 'panel overflow-hidden',
              isStale && 'opacity-60',
            )}
          >
            {isMobile ? (
              <div className='flex flex-col gap-3'>
                {interviews?.map((interview) => (
                  <InterviewCard key={interview.id} interview={interview} />
                )) ?? <InterviewItemsSkeleton />}
              </div>
            ) : (
              <DataTable
                columns={columns}
                data={interviews}
                onRowClick={({ id }) => router.push(`/interviews/${id}`)}
                getRowClassName={getRowClassName}
              />
            )}
            {page?.interviews.length === 0 && (
              <p className='px-5 py-10 text-center text-sm text-muted-foreground'>
                {t(counts.total === 0 ? 'empty' : 'no_results')}
              </p>
            )}
            {page && page.interviews.length > 0 && (
              <Pagination
                firstRow={page.query.cursors.length * page.query.pageSize + 1}
                rowCount={page.interviews.length}
                total={page.total}
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
                onPreviousPage={goToPreviousPage}
                onNextPage={goToNextPage}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
