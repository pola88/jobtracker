import { useSearchParams } from 'next/navigation';

import {
  type StatusGroup,
  statusGroupSchema,
} from '@/lib/validators/interview';

const GROUP_PARAM = 'status';
const SEARCH_PARAM = 'q';

// Next keeps `useSearchParams` in sync with the history, without loading the
// page from the server again like the router does.
const setParam = (name: string, value?: string) => {
  const params = new URLSearchParams(window.location.search);
  if (value) params.set(name, value);
  else params.delete(name);
  window.history.replaceState(null, '', `?${params}`);
};

/**
 * Filters of the list. They live in the URL, so they are still there after
 * opening an application and going back.
 */
export const useInterviewFilters = () => {
  const searchParams = useSearchParams();

  return {
    group: statusGroupSchema.safeParse(searchParams.get(GROUP_PARAM)).data,
    search: searchParams.get(SEARCH_PARAM) ?? '',
    setGroup: (group?: StatusGroup) => setParam(GROUP_PARAM, group),
    setSearch: (search: string) => setParam(SEARCH_PARAM, search),
  };
};
