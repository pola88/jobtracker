import { getLocale, getTranslations } from 'next-intl/server';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

import { createAuthToken, hashPassword, persistAuthToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { findUserByEmail } from '@/lib/repository/users';
import { registerSchema } from '@/lib/validators/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const REGISTER_ATTEMPTS_LIMIT = 5;
const REGISTER_WINDOW_MS = 60 * 60 * 1000;

export async function POST(request: Request) {
  const locale = await getLocale();
  const t = await getTranslations({ locale });

  const { allowed, retryAfterSeconds } = rateLimit({
    key: `register:${getClientIp(request.headers)}`,
    limit: REGISTER_ATTEMPTS_LIMIT,
    windowMs: REGISTER_WINDOW_MS,
  });
  if (!allowed) {
    return NextResponse.json(
      { message: t('generic_errors.too_many_requests') },
      { status: 429, headers: { 'Retry-After': retryAfterSeconds.toString() } },
    );
  }

  try {
    const body = await request.json();
    const { email, password } = registerSchema.parse(body);

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { message: t('api.register.error.repeated_email') },
        { status: 409 },
      );
    }

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash: await hashPassword(password),
      },
      select: {
        id: true,
        email: true,
        tokenVersion: true,
      },
    });

    const token = createAuthToken(user);
    const response = NextResponse.json(
      {
        user: { id: user.id, email: user.email },
      },
      { status: 201 },
    );
    await persistAuthToken(token, response.cookies);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: t('generic_errors.invalid_data'), issues: error.flatten() },
        { status: 400 },
      );
    }

    console.error(error);
    return NextResponse.json(
      { message: t('generic_errors.unknown_error') },
      { status: 500 },
    );
  }
}
