import { ReactNode } from 'react';

import { AppSidebar } from '@/components/app-sidebar/app-sidebar';
import { MobileNav } from '@/components/app-sidebar/mobile-nav';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

type AppShellProps = {
  userEmail: string;
  applicationCount: number;
  /** Main action of the section, in the bottom bar of small screens. */
  mobileAction?: ReactNode;
  children: ReactNode;
};

export const AppShell = ({
  userEmail,
  applicationCount,
  mobileAction,
  children,
}: AppShellProps) => (
  <SidebarProvider>
    <AppSidebar userEmail={userEmail} applicationCount={applicationCount} />
    <SidebarInset className='min-w-0 pb-20 md:pb-0'>{children}</SidebarInset>
    <MobileNav action={mobileAction} />
  </SidebarProvider>
);
