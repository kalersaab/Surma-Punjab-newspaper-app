'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication on mount
    if (!authService.isAuthenticated()) {
      router.push('/admin/login');
      return;
    }
    const id = window.setTimeout(() => setIsLoading(false), 0);
    return () => window.clearTimeout(id);
  }, [router]);

  const handleLogout = () => {
    authService.clearTokens();
    router.push('/admin/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-900">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      {/* Header */}
      <header className="bg-white dark:bg-zinc-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Newspaper Admin Dashboard
          </h1>
          <Button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 dark:bg-red-50 text-white dark:text-zinc-900 rounded-lg hover:bg-red-800 dark:hover:bg-red-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Total Articles
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              0
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Published Today
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              0
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Draft Articles
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              0
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => router.push('/admin/editor')}
              className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow text-left"
            >
              <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                New Article
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Create a new article
              </p>
            </button>

            <button className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow text-left">
              <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                Manage Users
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                View and manage users
              </p>
            </button>

            <button className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow text-left">
              <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                Categories
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Manage article categories
              </p>
            </button>

            <button className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow text-left">
              <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                Settings
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Configure system settings
              </p>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
