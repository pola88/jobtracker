import { ReactNode } from 'react';

import { AppSidebar } from '@/components/app-sidebar/app-sidebar';
import { MobileNav } from '@/components/app-sidebar/mobile-nav';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

type AppShellProps = {
  title: string;
  description?: string;
  userEmail: string;
  actions?: ReactNode;
  /** Shown in the bottom bar on small screens, where `actions` is hidden. */
  mobileAction?: ReactNode;
  children: ReactNode;
};

export function AppShell({
  title,
  description,
  userEmail,
  actions,
  mobileAction,
  children,
}: AppShellProps) {
  return (
    <SidebarProvider>
      <AppSidebar userEmail={userEmail} />
      <SidebarInset className='min-w-0'>
        <header className='flex items-center justify-between gap-6 border-b bg-card px-5 py-5 md:px-8'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
            {description && (
              <p className='mt-1 text-sm text-muted-foreground'>
                {description}
              </p>
            )}
          </div>
          <div className='hidden shrink-0 md:block'>{actions}</div>
        </header>
        <div className='flex-1 px-5 pt-7 pb-28 md:px-8 md:pb-8'>{children}</div>
      </SidebarInset>
      <MobileNav action={mobileAction} />
    </SidebarProvider>
  );
}
