'use client';

import type { ReactNode } from 'react';
import AdminNavDrawer from '@/components/AdminNavDrawer';
import LoadingScreen from '@/components/LoadingScreen';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { cn } from '@/lib/utils';

interface AdminPageShellProps {
  title: string;
  children: ReactNode;
  headerActions?: ReactNode;
  mainClassName?: string;
  loadingMessage?: string;
}

const AdminPageShell = ({
  title,
  children,
  headerActions,
  mainClassName,
  loadingMessage = 'Loading...',
}: AdminPageShellProps) => {
  const isReady = useRequireAuth();

  if (!isReady) {
    return <LoadingScreen message={loadingMessage} />;
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <header className="bg-white dark:bg-zinc-800 shadow">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <AdminNavDrawer />
            <h1 className="truncate text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {title}
            </h1>
          </div>

          {headerActions && (
            <div className="flex items-center gap-2">{headerActions}</div>
          )}
        </div>
      </header>

      <main
        className={cn(
          'mx-auto px-4 py-8 sm:px-6 lg:px-8',
          mainClassName ?? 'max-w-7xl'
        )}
      >
        {children}
      </main>
    </div>
  );
};

export default AdminPageShell;
