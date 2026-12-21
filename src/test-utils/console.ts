/**
 * Silences console.error for a test that triggers an expected error.
 * Pair it with `afterEach(() => jest.restoreAllMocks())`.
 */
export const silenceConsoleError = () =>
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
