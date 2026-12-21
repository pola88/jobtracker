import { getLocale, getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

import { AddApplicationBtn } from '@/components/interviews/add-application-button';
import { NewInterviewModal } from '@/components/interviews/new-interview-modal';
import { AppShell } from '@/components/layout/app-shell';
import { getCurrentUser } from '@/lib/auth';

export default async function InterviewsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations({ locale, namespace: 'interviews.page' });
  return (
    <AppShell
      title={t('title')}
      description={t('description')}
      userEmail={user.email}
      actions={<AddApplicationBtn />}
      mobileAction={<AddApplicationBtn compact />}
    >
      {children}
      <NewInterviewModal />
    </AppShell>
  );
}
