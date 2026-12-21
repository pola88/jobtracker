import type { User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import type { ResponseCookies } from 'next/dist/server/web/spec-extension/cookies';
import { cookies } from 'next/headers';

import { AuthTokenPayload, signJwt, verifyJwt } from '@/lib/jwt';
import { prisma } from '@/lib/prisma';

export const AUTH_COOKIE_NAME = 'jobtrack_token';
const cookieConfig = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
};

type CookieJar = Awaited<ReturnType<typeof cookies>> | ResponseCookies;

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

// Precomputed hash used to keep login timing constant when the user doesn't exist.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('dummy-password', 10);

export async function verifyCredentials(email: string, password: string) {
  const user = await findUserByEmail(email);
  const isValid = await verifyPassword(
    password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );
  return user && isValid ? user : null;
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
}

export function createAuthToken(
  user: Pick<User, 'id' | 'email' | 'tokenVersion'>,
) {
  return signJwt({ sub: user.id, email: user.email, ver: user.tokenVersion });
}

/** Invalidates every token issued for the user (e.g. on logout). */
export async function revokeUserTokens(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { tokenVersion: { increment: 1 } },
  });
}

export async function persistAuthToken(token: string, jar?: CookieJar) {
  const target = jar ?? (await cookies());
  target.set(AUTH_COOKIE_NAME, token, cookieConfig);
}

export async function clearAuthToken(jar?: CookieJar) {
  const target = jar ?? (await cookies());
  target.delete(AUTH_COOKIE_NAME);
}

export function decodeAuthToken(token?: string) {
  if (!token) return null;
  return verifyJwt<AuthTokenPayload>(token);
}

export async function getCurrentUser() {
  const token = await getTokenFromCookie();
  const decoded = decodeAuthToken(token);
  if (!decoded?.sub) return null;

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
  });
  if (!user || user.tokenVersion !== decoded.ver) return null;

  return user;
}

export async function getTokenFromCookie() {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  return token;
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Not authenticated');
  }
  return user;
}
