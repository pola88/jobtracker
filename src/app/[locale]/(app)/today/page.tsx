import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { getTodayAction } from '@/actions/today';
import { TodayView } from '@/components/today/today-view';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('today');
  return { title: t('title') };
}

export default async function TodayPage() {
  return <TodayView today={await getTodayAction()} />;
}
