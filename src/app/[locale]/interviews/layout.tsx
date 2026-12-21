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
  if (!(await getCurrentUser())) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations({ locale, namespace: 'interviews.page' });
  return (
    <AppShell
      title='Job tracker'
      description={t('description')}
      actions={<AddApplicationBtn />}
    >
      <>
        {children}
        <NewInterviewModal />
      </>
    </AppShell>
  );
}
