'use client';

import { useEffect, useState } from 'react';
import AdminPageShell from '@/components/admin/AdminPageShell';
import LoadingScreen from '@/components/LoadingScreen';
import { Button } from '@/components/ui/button';
import type { PublicationSettings } from '@/interfaces';

const STORAGE_KEY = 'newspaper-admin-settings';

const defaultSettings: PublicationSettings = {
  siteName: 'Newspaper',
  tagline: 'Latest news and stories',
  defaultAuthor: '',
};

const SettingsContent = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState<PublicationSettings>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<PublicationSettings>;
          setSettings({
            siteName: parsed.siteName ?? defaultSettings.siteName,
            tagline: parsed.tagline ?? defaultSettings.tagline,
            defaultAuthor: parsed.defaultAuthor ?? defaultSettings.defaultAuthor,
          });
        }
      } catch {
        // Ignore malformed or unavailable storage and fall back to defaults.
      }

      setIsLoading(false);
    }, 0);

    return () => window.clearTimeout(id);
  }, []);

  const handleChange = (field: keyof PublicationSettings, value: string) => {
    setSaved(false);
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
    } catch {
      // Ignore storage errors.
    }
  };

  if (isLoading) {
    return <LoadingScreen fullScreen={false} />;
  }

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
          Publication Settings
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Basic details shown for your publication.
        </p>
      </div>

      <div>
        <label
          htmlFor="siteName"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
        >
          Publication Name
        </label>
        <input
          id="siteName"
          type="text"
          value={settings.siteName}
          onChange={(e) => handleChange('siteName', e.target.value)}
          placeholder="Newspaper"
          className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>

      <div>
        <label
          htmlFor="tagline"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
        >
          Tagline
        </label>
        <input
          id="tagline"
          type="text"
          value={settings.tagline}
          onChange={(e) => handleChange('tagline', e.target.value)}
          placeholder="Latest news and stories"
          className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>

      <div>
        <label
          htmlFor="defaultAuthor"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
        >
          Default Author
        </label>
        <input
          id="defaultAuthor"
          type="text"
          value={settings.defaultAuthor}
          onChange={(e) => handleChange('defaultAuthor', e.target.value)}
          placeholder="Author name"
          className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={handleSave}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
        >
          Save Settings
        </Button>
        {saved && (
          <span className="text-sm text-orange-600 dark:text-orange-400">
            Settings saved
          </span>
        )}
      </div>
    </div>
  );
};

const SettingsPage = () => {
  return (
    <AdminPageShell title="Settings" mainClassName="max-w-3xl">
      <SettingsContent />
    </AdminPageShell>
  );
};

export default SettingsPage;
