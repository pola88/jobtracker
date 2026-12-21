import { jwtVerify } from 'jose';

import type { AuthTokenPayload } from '@/lib/jwt';

/** Lives here (not in auth.ts) so the edge proxy can import it without Node-only deps. */
export const AUTH_COOKIE_NAME = 'jobtrack_token';

const encoder = new TextEncoder();

export async function verifyTokenOnEdge(token?: string) {
  if (!token) return null;
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set');
  }

  try {
    const { payload } = await jwtVerify<Partial<AuthTokenPayload>>(
      token,
      encoder.encode(secret),
      { algorithms: ['HS256'] },
    );
    return payload;
  } catch {
    return null;
  }
}
