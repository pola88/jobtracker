'use client';

import { SortingState } from '@tanstack/react-table';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react';

import { useLocale, useTranslations } from 'next-intl';

import {
  countInterviewAction,
  getInterviewsAction,
} from '@/actions/interviews';
import { useModal } from '@/hooks/use-modal';
import { InterviewDTO } from '@/lib/validators/interview';
import { useInterviewStore } from '@/stores/interview';

import DataTable from '../data-table';
import { SHOW_INTERVIEW_MODAL } from '../interviews/modal-names';
import { getColumns } from './columns';

export function InterviewsTable() {
  const locale = useLocale();
  const t = useTranslations('interviews.columns');
  const tTable = useTranslations('table.headers');

  const [sorting, setSorting] = useState<SortingState>([
    { id: 'updatedAt', desc: true },
  ]);
  const [isLoading, startTransition] = useTransition();
  const updatedAt = useInterviewStore((state) => state.updatedAt);
  const { toggleModal } = useModal({ modalName: SHOW_INTERVIEW_MODAL });

  const [fetchResult, setFetchResult] = useState<{
    nextCursor?: string;
    interviews: InterviewDTO[] | null;
    totalInterview: number;
  }>({ interviews: null, totalInterview: 0 });

  const [currentCursor, setCurrentCursor] = useState<string | null | undefined>(
    null,
  );
  const [prevCursor, setPrevCursor] = useState<string | null | undefined>(
    undefined,
  );
  const [pageSize, setPageSize] = useState<number>(10);

  useEffect(() => {
    startTransition(() => {
      const fetchInterviews = async () => {
        const sortBy = {
          [sorting[0].id]: sorting[0].desc ? 'desc' : 'asc',
        };
        const [result, totalInterview] = await Promise.all([
          getInterviewsAction({
            cursor: currentCursor,
            pageSize,
            sortBy,
          }),
          countInterviewAction(),
        ]);
        setFetchResult({
          nextCursor: result.nextCursor,
          interviews: result.interviews,
          totalInterview,
        });
      };
      fetchInterviews();
    });
  }, [currentCursor, pageSize, updatedAt, sorting]);

  const handleOnRowClick = useCallback(
    (row: InterviewDTO) => {
      toggleModal({ id: row.id });
    },
    [toggleModal],
  );
  const columns = useMemo(
    () => getColumns(t, tTable, locale),
    [t, tTable, locale],
  );

  return (
    <div className='glass-panel rounded-xl border'>
      <DataTable
        columns={columns}
        data={fetchResult.interviews}
        onRowClick={handleOnRowClick}
        isLoading={isLoading}
        onPageSizeChange={setPageSize}
        setCursor={(cursor) => {
          setPrevCursor(currentCursor);
          setCurrentCursor(cursor);
        }}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={{
          prevCursor: prevCursor,
          nextCursor: fetchResult.nextCursor,
          pageSize,
          countElement: fetchResult.totalInterview,
        }}
      />
    </div>
  );
}
