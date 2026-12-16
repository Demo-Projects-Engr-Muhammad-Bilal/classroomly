'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, CalendarCheck, LogOut, PanelLeftClose, PanelLeftOpen, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/layout/BrandMark';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { useSession } from '@/context/SessionContext';
import { useSidebar } from '@/context/SidebarContext';
import { cn } from '@/lib/utils';

const teacherLinks = [
  { href: '/', label: 'Students', icon: Users },
  { href: '/attendance', label: 'Attendance', icon: CalendarCheck },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
];
const studentLinks = [{ href: '/student', label: 'My attendance', icon: CalendarCheck }];

export default function AppSidebar() {
  const pathname = usePathname();
  const { user, ready, isStudent, signOut } = useSession();
  const { collapsed, toggleSidebar } = useSidebar();
  const links = !ready ? [] : isStudent ? studentLinks : teacherLinks;

  return (
    <aside className="app-sidebar">
      <div className="flex h-12 shrink-0 items-center gap-2.5 md:h-16 md:px-4">
        <Link
          href={isStudent ? '/student' : '/'}
          className="flex items-center gap-2.5 rounded-md"
          aria-label="Classroomly home"
        >
          <BrandMark className="size-8 shrink-0" />
          <span className="sidebar-text text-[15px] font-semibold tracking-tight">Classroomly</span>
        </Link>
      </div>

      <nav
        className="order-last -mx-1 flex w-full gap-1 overflow-x-auto px-1 pb-1 md:order-none md:mx-0 md:w-auto md:flex-1 md:flex-col md:px-3 md:py-2"
        aria-label="Main navigation"
      >
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              title={label}
              className={cn(
                'sidebar-item flex h-9 shrink-0 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                active && 'bg-muted font-medium text-foreground',
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="sidebar-text">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-1 md:ml-0 md:flex-col md:items-stretch md:gap-0.5 md:border-t md:p-3">
        {user && (
          <div className="sidebar-text hidden px-3 pb-2 pt-1 md:block">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.role === 'teacher' ? 'Teacher' : 'Student'}</p>
          </div>
        )}
        <div className="md:hidden">
          <ThemeToggle />
        </div>
        <div className="hidden md:block">
          <ThemeToggle withLabel />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="sidebar-item justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
          onClick={signOut}
          title="Sign out"
        >
          <LogOut />
          <span className="sidebar-text hidden md:inline">Sign out</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="sidebar-item hidden justify-start gap-3 px-3 text-muted-foreground hover:text-foreground md:flex"
          onClick={toggleSidebar}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          <span className="sidebar-text">Collapse</span>
        </Button>
      </div>
    </aside>
  );
}
