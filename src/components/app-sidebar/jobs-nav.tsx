import { ListChecks } from 'lucide-react';

import { useTranslations } from 'next-intl';

import Nav from './nav';
import { NavItem } from './types';

const JobsNav = () => {
  const t = useTranslations('sidebar');
  const navItems: NavItem[] = [
    { href: '/interviews', label: t('interviews'), icon: ListChecks },
  ];

  return <Nav navItems={navItems} />;
};

export default JobsNav;
