/** @jest-environment node */
import { NextRequest } from 'next/server';

import { verifyTokenOnEdge } from '@/lib/edge-auth';
import { getSafeRedirectPath } from '@/lib/helpers/redirect';

import proxy from './proxy';

jest.mock('@/lib/edge-auth', () => ({
  AUTH_COOKIE_NAME: 'token',
  verifyTokenOnEdge: jest.fn(),
}));

const ORIGIN = 'https://jobtrack.example';

const request = async (pathname: string) => {
  const response = await proxy(new NextRequest(`${ORIGIN}${pathname}`));
  const location = response.headers.get('location');
  return location ? new URL(location) : null;
};

describe('proxy', () => {
  beforeEach(() => jest.mocked(verifyTokenOnEdge).mockResolvedValue(null));

  it('sends a signed-out user to the login page of the same locale', async () => {
    const location = await request('/es/interviews');

    expect(location?.pathname).toBe('/es/login');
    const redirectTo = location!.searchParams.get('redirectTo');
    expect(redirectTo).toBe('/es/interviews');
    expect(getSafeRedirectPath(redirectTo)).toBe('/interviews');
  });

  it.each(['/es/login', '/en/register', '/es/api/auth/login'])(
    'lets a signed-out user open %s',
    async (pathname) => {
      expect(await request(pathname)).toBeNull();
    },
  );

  it.each(['/enlogin', '/es/loginx'])(
    'does not treat %s as a public page',
    async (pathname) => {
      expect((await request(pathname))?.pathname).toMatch(/^\/(en|es)\/login$/);
    },
  );
});
