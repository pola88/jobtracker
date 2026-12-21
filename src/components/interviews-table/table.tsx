'use client';

import { useMemo } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import { useModal } from '@/hooks/use-modal';

import DataTable from '../data-table';
import { LoadError } from '../interviews/load-error';
import { SHOW_INTERVIEW_MODAL } from '../interviews/modal-names';
import { getColumns } from './columns';
import { useInterviewsPage } from './use-interviews-page';

export function InterviewsTable() {
  const locale = useLocale();
  const t = useTranslations('interviews.columns');
  const tTable = useTranslations('table.headers');
  const { toggleModal } = useModal({ modalName: SHOW_INTERVIEW_MODAL });
  const {
    page,
    hasError,
    pageSize,
    sorting,
    setPageSize,
    setSorting,
    goToPreviousPage,
    goToNextPage,
  } = useInterviewsPage();

  // The table needs the same columns on every render to keep its cells mounted.
  const columns = useMemo(
    () => getColumns(t, tTable, locale),
    [t, tTable, locale],
  );
  const hasNothingToShow = hasError && !page;

  return (
    <div className='glass-panel rounded-xl border'>
      {hasError && (
        <div className='px-4'>
          <LoadError />
        </div>
      )}
      {!hasNothingToShow && (
        <DataTable
          columns={columns}
          data={page?.interviews ?? null}
          onRowClick={({ id }) => toggleModal({ id })}
          sorting={sorting}
          onSortingChange={setSorting}
          pagination={{
            pageSize,
            countElement: page?.total ?? 0,
            onPageSizeChange: setPageSize,
            onPreviousPage: goToPreviousPage,
            onNextPage: goToNextPage,
          }}
        />
      )}
    </div>
  );
}
