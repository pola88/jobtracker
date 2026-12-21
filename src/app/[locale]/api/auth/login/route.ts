import { getLocale, getTranslations } from 'next-intl/server';
import { type NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

import {
  createAuthToken,
  persistAuthToken,
  verifyCredentials,
} from '@/lib/auth';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { loginSchema } from '@/lib/validators/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOGIN_ATTEMPTS_LIMIT = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  const locale = await getLocale();
  const t = await getTranslations({ locale });

  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const { allowed, retryAfterSeconds } = rateLimit({
      key: `login:${getClientIp(request.headers)}:${email.toLowerCase()}`,
      limit: LOGIN_ATTEMPTS_LIMIT,
      windowMs: LOGIN_WINDOW_MS,
    });
    if (!allowed) {
      return NextResponse.json(
        { message: t('generic_errors.too_many_requests') },
        {
          status: 429,
          headers: { 'Retry-After': retryAfterSeconds.toString() },
        },
      );
    }

    const user = await verifyCredentials(email, password);
    if (!user) {
      return NextResponse.json(
        { message: t('api.login.error.invalid_credentials') },
        { status: 401 },
      );
    }

    const token = createAuthToken(user);
    const response = NextResponse.json({
      user: { id: user.id, email: user.email },
    });
    await persistAuthToken(token, response.cookies);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          message: t('api.login.error.invalid_credentials'),
          issues: error.flatten(),
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { message: t('generic_errors.unknown_error') },
      { status: 500 },
    );
  }
}
