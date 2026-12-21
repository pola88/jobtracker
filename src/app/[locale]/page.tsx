import { getLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Home() {
  const user = await getCurrentUser();

  redirect(`/${await getLocale()}${user ? '/interviews' : '/login'}`);
}
