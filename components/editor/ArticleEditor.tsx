'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateArticle, useUpdateArticle } from '@/hooks/article/mutation';
import { ApiError } from '@/utils/apiutils';
import RichTextEditor from '@/components/RichTextEditor';
import ArticleEditorHeader from '@/components/editor/ArticleEditorHeader';
import ArticleMetadataForm from '@/components/editor/ArticleMetadataForm';
import ArticlePreview from '@/components/editor/ArticlePreview';
import type { ArticleData } from '@/interfaces';

export interface ArticleEditorProps {
  articleId: string | null;
  initialArticle: ArticleData;
  initialError?: string;
}

const ArticleEditor = ({
  articleId,
  initialArticle,
  initialError = '',
}: ArticleEditorProps) => {
  const router = useRouter();
  const createMutation = useCreateArticle();
  const updateMutation = useUpdateArticle();
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState(initialError);
  const [article, setArticle] = useState<ArticleData>(initialArticle);

  const handleChange = (field: keyof ArticleData, value: string) => {
    setArticle((prev) => ({ ...prev, [field]: value }));
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleSave = async (status: 'draft' | 'published') => {
    setError('');
    const payload = {
      title: article.title,
      subtitle: article.subtitle,
      category: article.category,
      tags: article.tags,
      author: article.author,
      content: article.content,
      coverImage: article.coverImage,
      publishDate: article.publishDate,
      status,
    };

    try {
      const response = article.id
        ? await updateMutation.mutateAsync({ id: article.id, data: payload })
        : await createMutation.mutateAsync(payload);

      const saved = response.article!;
      setArticle((prev) => ({
        ...prev,
        id: saved.id,
        slug: saved.slug,
        status: saved.status,
        tags: saved.tags.join(', '),
      }));

      if (!articleId) {
        router.replace(`/admin/editor?id=${saved.id}`);
      }
    } catch (err) {
      console.error('Error saving article:', err);
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Failed to save article. Please try again.';
      setError(message);
    }
  };

  const handleBack = () => {
    router.push('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <ArticleEditorHeader
        title={article.id ? 'Edit Article' : 'Article Editor'}
        showPreview={showPreview}
        isSaving={isSaving}
        onBack={handleBack}
        onTogglePreview={() => setShowPreview((prev) => !prev)}
        onSave={handleSave}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!showPreview ? (
          <div className="space-y-6">
            <ArticleMetadataForm article={article} onChange={handleChange} />

            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
              <label className="block text-sm font-medium text-orange-600 dark:text-orange-400 mb-4">
                Article Content *
              </label>
              <RichTextEditor
                content={article.content}
                onChange={(content) => handleChange('content', content)}
                placeholder="Start writing your article..."
              />
            </div>
          </div>
        ) : (
          <ArticlePreview article={article} />
        )}
      </main>
    </div>
  );
};

export default ArticleEditor;
