import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Link } from '@/i18n/navigation';

import { useNavItems } from './use-nav-items';

const Nav = () => {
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
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
};

export default Nav;
