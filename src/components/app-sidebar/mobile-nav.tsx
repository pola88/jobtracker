'use client';

import { LogOut } from 'lucide-react';
import { ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { useLogout } from '@/hooks/use-logout';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

import { useNavItems } from './use-nav-items';

const ITEM_CLASS =
  'flex flex-1 flex-col items-center gap-1 rounded-sm py-1 text-xs text-muted-foreground';

type MobileNavProps = {
  /** Main action of the section, shown in the middle of the bar. */
  action?: ReactNode;
};

/** Replaces the sidebar on small screens. */
export function MobileNav({ action }: MobileNavProps) {
  const t = useTranslations('sidebar');
  const navItems = useNavItems();
  const { logout, isLoggingOut } = useLogout();

  return (
    <nav
      aria-label={t('main_nav')}
      className='fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t bg-card px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden'
    >
      {navItems.map(({ href, label, icon: Icon, isActive }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive ? 'page' : undefined}
          className={cn(ITEM_CLASS, isActive && 'font-semibold text-primary')}
        >
          <Icon className='size-5' />
          {label}
        </Link>
      ))}
      {action}
      <button
        type='button'
        onClick={logout}
        disabled={isLoggingOut}
        className={cn(ITEM_CLASS, 'disabled:opacity-50')}
      >
        <LogOut className='size-5' />
        {t('logout')}
      </button>
    </nav>
  );
}
