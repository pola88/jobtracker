import { useSyncExternalStore } from 'react';

import {
  type ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation';

/** Router used by the component. Requires `next/navigation` to be mocked by the test. */
export const mockRouter = () => {
  const router = {
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
    push: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
  } as unknown as jest.Mocked<ReturnType<typeof useRouter>>;
  jest.mocked(useRouter).mockReturnValue(router);
  return router;
};

/**
 * Makes `useSearchParams` follow the history, like Next.js does. Call it before
 * each test, with `next/navigation` mocked.
 */
export const mockSearchParams = (initialSearch = '') => {
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const replaceState = History.prototype.replaceState;
  jest.spyOn(window.history, 'replaceState').mockImplementation((...args) => {
    replaceState.apply(window.history, args);
    listeners.forEach((listener) => listener());
  });
  window.history.replaceState(null, '', `/${initialSearch}`);

  jest.mocked(useSearchParams).mockImplementation(() => {
    const search = useSyncExternalStore(subscribe, () => location.search);
    return new URLSearchParams(search) as unknown as ReadonlyURLSearchParams;
  });
};
