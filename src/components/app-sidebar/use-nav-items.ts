import { CalendarCheck, ListChecks, Settings } from 'lucide-react';

import { useTranslations } from 'next-intl';

import { usePathname } from '@/i18n/navigation';

import { NavItem } from './types';

/** Main sections of the app, shared by the sidebar and the mobile bar. */
export const useNavItems = (): NavItem[] => {
  const t = useTranslations('sidebar');
  const pathname = usePathname();

  return [
    { href: '/today', label: t('today'), icon: CalendarCheck },
    { href: '/interviews', label: t('interviews'), icon: ListChecks },
    { href: '/settings', label: t('settings'), icon: Settings },
  ].map((item) => ({
    ...item,
    isActive: pathname === item.href || pathname.startsWith(`${item.href}/`),
  }));
};
