'use client';

import { LogOut } from 'lucide-react';

import { useTranslations } from 'next-intl';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useLogout } from '@/hooks/use-logout';

import Nav from './nav';

type AppSidebarProps = {
  userEmail: string;
  applicationCount: number;
};

export function AppSidebar({ userEmail, applicationCount }: AppSidebarProps) {
  const t = useTranslations('sidebar');
  const { logout, isLoggingOut } = useLogout();

  return (
    <Sidebar>
      <SidebarHeader className='flex-row items-center gap-2.5 px-4 pt-6 pb-4'>
        <span
          aria-hidden='true'
          className='flex size-7 items-center justify-center rounded-sm bg-sidebar-primary text-sm font-extrabold text-sidebar-primary-foreground'
        >
          J
        </span>
        <span className='font-bold tracking-tight text-sidebar-accent-foreground'>
          JobTrack
        </span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav aria-label={t('main_nav')}>
            <Nav applicationCount={applicationCount} />
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className='border-t border-sidebar-border'>
        <p
          title={userEmail}
          className='truncate px-2 pt-1 text-sm font-semibold text-sidebar-accent-foreground'
        >
          {userEmail}
        </p>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} disabled={isLoggingOut}>
              <LogOut />
              <span>{t('logout')}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
