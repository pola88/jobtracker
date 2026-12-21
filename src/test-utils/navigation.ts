import { useRouter } from 'next/navigation';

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
