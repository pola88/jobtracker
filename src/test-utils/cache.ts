import { updateTag } from 'next/cache';

/**
 * Unique, sorted tags passed to `updateTag`, so assertions don't depend on
 * call order or repetition. Requires `next/cache` to be mocked by the test.
 */
export const getInvalidatedTags = () =>
  [...new Set(jest.mocked(updateTag).mock.calls.map(([tag]) => tag))].sort();
