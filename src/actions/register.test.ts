/** @jest-environment node */
import { silenceConsoleError } from '@/test-utils/console';

import { registerAction } from './register';

const CREDENTIALS = { email: 'user@example.com', password: 'Password1' };

const fetchMock = jest.fn<Promise<Response>, Parameters<typeof fetch>>();
const originalFetch = global.fetch;

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
  global.fetch = fetchMock;
});

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

describe('registerAction', () => {
  it('posts the credentials to the register endpoint', async () => {
    await registerAction(CREDENTIALS);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/register');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(init?.body as string)).toEqual(CREDENTIALS);
  });

  it('posts only the parsed fields', async () => {
    const untrustedValues = { ...CREDENTIALS, isAdmin: true };

    await registerAction(untrustedValues);

    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init?.body as string)).toEqual(CREDENTIALS);
  });

  it('reports success when the endpoint accepts the credentials', async () => {
    await expect(registerAction(CREDENTIALS)).resolves.toEqual({
      success: true,
    });
  });

  it.each([
    ['a malformed email', { ...CREDENTIALS, email: 'not-an-email' }],
    ['a weak password', { ...CREDENTIALS, password: 'password' }],
  ])('rejects %s without calling the endpoint', async (_label, values) => {
    await expect(registerAction(values)).resolves.toEqual({
      success: false,
      message: 'generic_errors.invalid_fields',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('surfaces the message sent by the endpoint on failure', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ message: 'Endpoint message' }, { status: 400 }),
    );

    await expect(registerAction(CREDENTIALS)).resolves.toEqual({
      success: false,
      message: 'Endpoint message',
    });
  });

  it('fails without a message when the error body is not JSON', async () => {
    fetchMock.mockResolvedValue(
      new Response('<html>Bad gateway</html>', { status: 502 }),
    );

    await expect(registerAction(CREDENTIALS)).resolves.toEqual({
      success: false,
      message: undefined,
    });
  });

  it('returns a generic failure when the request cannot be sent', async () => {
    silenceConsoleError();
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(registerAction(CREDENTIALS)).resolves.toEqual({
      success: false,
      message: 'generic_errors.request_failed',
    });
  });
});
