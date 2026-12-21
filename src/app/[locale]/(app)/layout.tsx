import { getLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';

import { getMetricAction } from '@/actions/interviews';
import { countApplications } from '@/components/interviews-table/count-group';
import { AddApplicationBtn } from '@/components/interviews/add-application-button';
import { NewInterviewModal } from '@/components/interviews/new-interview-modal';
import { AppShell } from '@/components/layout/app-shell';
import { getCurrentUser } from '@/lib/auth';

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${await getLocale()}/login`);
  }

  const counts = await getMetricAction();
  return (
    <AppShell
      userName={user.name ?? user.email}
      applicationCount={countApplications(counts)}
      mobileAction={<AddApplicationBtn compact />}
    >
      {children}
      <NewInterviewModal />
    </AppShell>
  );
}
