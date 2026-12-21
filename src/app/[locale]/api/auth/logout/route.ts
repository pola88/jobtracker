import { getLocale, getTranslations } from 'next-intl/server';
import { NextResponse } from 'next/server';

import { clearAuthToken, getCurrentUser, revokeUserTokens } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const locale = await getLocale();
  const t = await getTranslations({ locale });
  const user = await getCurrentUser();
  if (user) {
    await revokeUserTokens(user.id);
  }

  const response = NextResponse.json({ message: t('api.logout.success') });
  await clearAuthToken(response.cookies);
  return response;
}
