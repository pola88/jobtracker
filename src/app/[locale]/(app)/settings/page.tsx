import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { getSettingsAction } from '@/actions/settings';
import { PageHeader } from '@/components/layout/page-header';
import { DataPanel } from '@/components/settings/data-panel';
import { PasswordPanel } from '@/components/settings/password-panel';
import { ProfilePanel } from '@/components/settings/profile-panel';
import { TrackingPanel } from '@/components/settings/tracking-panel';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('settings');
  return { title: t('title') };
}

export default async function SettingsPage() {
  const t = await getTranslations('settings');
  const { email, name, staleAfterDays, ghostedAfterDays } =
    await getSettingsAction();

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <div className='grid gap-5 px-5 py-5 md:px-8 lg:grid-cols-2'>
        <ProfilePanel email={email} name={name} />
        <TrackingPanel
          staleAfterDays={staleAfterDays}
          ghostedAfterDays={ghostedAfterDays}
        />
        <PasswordPanel />
        <DataPanel />
      </div>
    </>
  );
}
