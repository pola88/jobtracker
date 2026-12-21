'use client';

import { Fragment, ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

import { useNavItems } from './use-nav-items';

type MobileNavProps = {
  /** Main action of the section, shown before the last item. */
  action?: ReactNode;
};

/** Replaces the sidebar on small screens. Logging out is in the settings. */
export function MobileNav({ action }: MobileNavProps) {
  const t = useTranslations('sidebar');
  const navItems = useNavItems();

  return (
    <nav
      aria-label={t('main_nav')}
      className='fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t bg-card px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden'
    >
      {navItems.map(({ href, label, icon: Icon, isActive }, index) => (
        <Fragment key={href}>
          {index === navItems.length - 1 && action}
          <Link
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex min-w-0 flex-1 flex-col items-center gap-1 rounded-sm py-1 text-xs text-muted-foreground',
              isActive && 'font-semibold text-primary',
            )}
          >
            <Icon className='size-5' />
            {label}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
