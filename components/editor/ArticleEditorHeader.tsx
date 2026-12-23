'use client';

import AdminNavDrawer from '@/components/AdminNavDrawer';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface ArticleEditorHeaderProps {
  title: string;
  showPreview: boolean;
  isSaving: boolean;
  onBack: () => void;
  onTogglePreview: () => void;
  onSave: (status: 'draft' | 'published') => void;
}

const secondaryButtonClasses =
  'px-4 py-2 border border-orange-200 dark:border-zinc-600 text-orange-700 dark:text-orange-400 rounded-lg hover:bg-orange-50 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50';

const ArticleEditorHeader = ({
  title,
  showPreview,
  isSaving,
  onBack,
  onTogglePreview,
  onSave,
}: ArticleEditorHeaderProps) => {
  return (
    <header className="bg-white dark:bg-zinc-800 shadow sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <AdminNavDrawer />
            <Button
              variant="ghost"
              onClick={onBack}
              className="px-3 py-2 text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-400 transition-colors"
            >
              
              <ArrowLeft className="h-5 w-5" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {title}
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onTogglePreview}
              className={secondaryButtonClasses}
            >
              {showPreview ? 'Edit' : 'Preview'}
            </button>
            <button
              type="button"
              onClick={() => onSave('draft')}
              disabled={isSaving}
              className={secondaryButtonClasses}
            >
              Save Draft
            </button>
            <Button
              type="button"
              onClick={() => onSave('published')}
              disabled={isSaving}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 shadow-sm"
            >
              {isSaving ? 'Publishing...' : 'Publish'}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default ArticleEditorHeader;
