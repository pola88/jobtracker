import { useFormatter } from 'next-intl';

import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Link } from '@/i18n/navigation';

import { useNavItems } from './use-nav-items';

type NavProps = {
  applicationCount: number;
};

const Nav = ({ applicationCount }: NavProps) => {
  const format = useFormatter();
  const navItems = useNavItems();

  return (
    <SidebarMenu>
      {navItems.map(({ href, label, icon: Icon, isActive }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton asChild isActive={isActive}>
            <Link href={href} aria-current={isActive ? 'page' : undefined}>
              <Icon />
              <span>{label}</span>
            </Link>
          </SidebarMenuButton>
          {href === '/interviews' && (
            <SidebarMenuBadge>
              {format.number(applicationCount)}
            </SidebarMenuBadge>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
};

export default Nav;
