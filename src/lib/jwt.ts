import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';

const EXPIRES_IN = (process.env.JWT_EXPIRES_IN ??
  '7d') as SignOptions['expiresIn'];

function getSecret(): Secret {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      'JWT_SECRET is not set. Please add it to your environment variables.',
    );
  }
  return secret;
}

export type AuthTokenPayload = {
  sub: string;
  email: string;
  /** Must match `User.tokenVersion`; bumping it revokes every issued token. */
  ver: number;
};

const JWT_ALGORITHM = 'HS256';

export function signJwt(
  payload: AuthTokenPayload,
  options: Omit<SignOptions, 'algorithm'> = {},
): string {
  return jwt.sign(payload, getSecret(), {
    expiresIn: EXPIRES_IN,
    ...options,
    algorithm: JWT_ALGORITHM,
  });
}

export function verifyJwt<T>(token: string): T | null {
  try {
    return jwt.verify(token, getSecret(), {
      algorithms: [JWT_ALGORITHM],
    }) as T;
  } catch {
    return null;
  }
}
