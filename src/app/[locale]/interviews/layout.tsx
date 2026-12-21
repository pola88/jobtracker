import { getLocale } from 'next-intl/server';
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
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${await getLocale()}/login`);
  }

  return (
    <AppShell
      userEmail={user.email}
      mobileAction={<AddApplicationBtn compact />}
    >
      {children}
      <NewInterviewModal />
    </AppShell>
  );
}
