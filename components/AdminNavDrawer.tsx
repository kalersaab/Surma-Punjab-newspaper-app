'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bookmark,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Newspaper,
  PlusSquare,
  Settings,
} from 'lucide-react';
import { authService } from '@/services/auth';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

const navItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'New Article', href: '/admin/editor', icon: PlusSquare },
  { label: 'Ads', href: '/admin/ads', icon: Megaphone },
  { label: 'Advertisements', href: '/admin/advertisements', icon: Megaphone },
  { label: 'Reading List', href: '/admin/reading-list', icon: Bookmark },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

const AdminNavDrawer = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    setOpen(false);
    await authService.logout().catch(() => undefined);
    window.location.replace('/admin/login');
  };

  return (
    <Drawer open={open} onOpenChange={setOpen} direction="left">
      <DrawerTrigger asChild>
        <button
          type="button"
          aria-label="Open navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-zinc-700 hover:text-orange-700 dark:hover:text-orange-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          <Menu className="h-5 w-5" />
        </button>
      </DrawerTrigger>

      <DrawerContent className="data-[vaul-drawer-direction=left]:w-80 data-[vaul-drawer-direction=left]:max-w-[90vw]">
        <div className="flex items-center gap-2.5 border-b border-orange-100 bg-orange-50 dark:border-zinc-800 dark:bg-zinc-800 px-5 py-4 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-white shadow-sm">
            <Newspaper className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <DrawerTitle className="text-base font-bold text-orange-600 dark:text-orange-400">
              Surma Punjab Admin
            </DrawerTitle>
            <DrawerDescription className="text-xs text-orange-600 dark:text-orange-400">
              Manage your publication
            </DrawerDescription>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin/dashboard'
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <DrawerClose key={item.href} asChild>
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-orange-50 dark:hover:bg-zinc-800 hover:text-orange-600 dark:hover:text-orange-400'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </DrawerClose>
            );
          })}
        </nav>

        <div className="border-t border-orange-100 dark:border-zinc-800 p-3 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default AdminNavDrawer;
