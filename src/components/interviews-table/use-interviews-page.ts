import { SortingState } from '@tanstack/react-table';
import { useEffect, useState } from 'react';

import {
  countInterviewAction,
  getInterviewsAction,
} from '@/actions/interviews';
import { InterviewDTO } from '@/lib/validators/interview';
import { useInterviewStore } from '@/stores/interview';

type PageQuery = {
  /** Cursors of the pages visited after the first one. The last is the current page. */
  cursors: string[];
  pageSize: number;
  sorting: SortingState;
};

type LoadedPage = {
  /** The query that these rows answer. */
  query: PageQuery;
  interviews: InterviewDTO[];
  nextCursor?: string;
  total: number;
};

const INITIAL_QUERY: PageQuery = {
  cursors: [],
  pageSize: 10,
  sorting: [{ id: 'updatedAt', desc: true }],
};

const loadPage = async (query: PageQuery): Promise<LoadedPage> => {
  const { cursors, pageSize, sorting } = query;
  const [{ id, desc }] = sorting;
  const [page, total] = await Promise.all([
    getInterviewsAction({
      cursor: cursors.at(-1),
      pageSize,
      sortBy: { [id]: desc ? 'desc' : 'asc' },
    }),
    countInterviewAction(),
  ]);
  return { query, total, ...page };
};

/**
 * Loads the interviews one page at a time, and again when an interview changes.
 * The last loaded page stays available while another one loads or if it fails.
 */
export const useInterviewsPage = () => {
  const [query, setQuery] = useState(INITIAL_QUERY);
  const [page, setPage] = useState<LoadedPage | null>(null);
  const [hasError, setHasError] = useState(false);
  const updatedAt = useInterviewStore((state) => state.updatedAt);

  useEffect(() => {
    let isCurrent = true;

    loadPage(query)
      .then((loadedPage) => {
        if (!isCurrent) return;
        setPage(loadedPage);
        setHasError(false);
      })
      .catch((error) => {
        if (!isCurrent) return;
        console.error(error);
        setHasError(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [query, updatedAt]);

  const { cursors, pageSize, sorting } = query;
  // While another page loads, the next cursor still belongs to the previous one.
  const nextCursor = page?.query === query ? page.nextCursor : undefined;

  const goToPage = (newCursors: string[]) =>
    setQuery({ ...query, cursors: newCursors });

  return {
    page,
    hasError,
    pageSize,
    sorting,
    // A cursor only makes sense for the order and page size it was created with.
    setPageSize: (newPageSize: number) =>
      setQuery({ ...query, cursors: [], pageSize: newPageSize }),
    setSorting: (newSorting: SortingState) =>
      setQuery({ ...query, cursors: [], sorting: newSorting }),
    goToPreviousPage:
      cursors.length > 0 ? () => goToPage(cursors.slice(0, -1)) : undefined,
    goToNextPage: nextCursor
      ? () => goToPage([...cursors, nextCursor])
      : undefined,
  };
};
