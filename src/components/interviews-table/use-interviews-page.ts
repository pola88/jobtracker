import { useEffect, useMemo, useState } from 'react';

import { getInterviewsAction } from '@/actions/interviews';
import type {
  InterviewListItemDTO,
  InterviewListQueryInput,
  StatusGroup,
} from '@/lib/validators/interview';
import { useInterviewStore } from '@/stores/interview';

export const SORT_OPTIONS = {
  updated: { updatedAt: 'desc' },
  applied: { date: 'desc' },
  company: { company: 'asc' },
} satisfies Record<string, InterviewListQueryInput['sortBy']>;

export type SortOption = keyof typeof SORT_OPTIONS;

type Filters = {
  group?: StatusGroup;
  search: string;
};

type PageQuery = Filters & {
  /** Cursors of the pages visited after the first one. The last is the current page. */
  cursors: string[];
  pageSize: number;
  sort: SortOption;
};

type LoadedPage = {
  /** The query that these rows answer. */
  query: PageQuery;
  interviews: InterviewListItemDTO[];
  nextCursor?: string;
  total: number;
};

const FIRST_PAGE: string[] = [];

const loadPage = async (query: PageQuery): Promise<LoadedPage> => {
  const { cursors, pageSize, sort, group, search } = query;
  const page = await getInterviewsAction({
    cursor: cursors.at(-1),
    pageSize,
    sortBy: SORT_OPTIONS[sort],
    group,
    search: search || undefined,
  });
  return { query, ...page };
};

/**
 * Loads the interviews one page at a time, and again when an interview changes.
 * The last loaded page stays available while another one loads or if it fails.
 */
export const useInterviewsPage = ({ group, search }: Filters) => {
  const filterKey = `${group}:${search}`;
  const [view, setView] = useState({
    cursors: FIRST_PAGE,
    filterKey,
    pageSize: 10,
    sort: 'updated' as SortOption,
  });
  const [page, setPage] = useState<LoadedPage | null>(null);
  const [hasError, setHasError] = useState(false);
  const updatedAt = useInterviewStore((state) => state.updatedAt);

  // A cursor only makes sense for the filters it was created with.
  if (view.filterKey !== filterKey) {
    setView({ ...view, filterKey, cursors: FIRST_PAGE });
  }

  const { cursors, pageSize, sort } = view;
  // The effect and the comparison below need the same object on every render.
  const query = useMemo<PageQuery>(
    () => ({ cursors, pageSize, sort, group, search }),
    [cursors, pageSize, sort, group, search],
  );

  useEffect(() => {
    let isCurrent = true;

    loadPage(query)
      .then((loadedPage) => {
        if (!isCurrent) return;
        const { cursors } = query;
        if (loadedPage.interviews.length === 0 && cursors.length > 0) {
          // Its last row was deleted.
          setView((prev) => ({ ...prev, cursors: cursors.slice(0, -1) }));
          return;
        }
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

  const isLoaded = page?.query === query;
  // While another page loads, the next cursor still belongs to the previous one.
  const nextCursor = isLoaded ? page.nextCursor : undefined;

  const goToPage = (newCursors: string[]) =>
    setView({ ...view, cursors: newCursors });

  return {
    page,
    hasError,
    /** The rows on screen answer an older query. */
    isStale: Boolean(page) && !isLoaded && !hasError,
    pageSize,
    sort,
    // A cursor only makes sense for the order and page size it was created with.
    setPageSize: (newPageSize: number) =>
      setView({ ...view, cursors: FIRST_PAGE, pageSize: newPageSize }),
    setSort: (newSort: SortOption) =>
      setView({ ...view, cursors: FIRST_PAGE, sort: newSort }),
    goToPreviousPage:
      cursors.length > 0 ? () => goToPage(cursors.slice(0, -1)) : undefined,
    goToNextPage: nextCursor
      ? () => goToPage([...cursors, nextCursor])
      : undefined,
  };
};
