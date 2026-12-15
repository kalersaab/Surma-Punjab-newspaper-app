'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService } from '@/services/auth';
import { articleService } from '@/services/articles';
import { ApiError } from '@/utils/apiutils';
import RichTextEditor from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';
import { ArticleData } from '@/interfaces';

const emptyArticle = (): ArticleData => ({
  title: '',
  subtitle: '',
  category: 'general',
  tags: '',
  author: '',
  content: '',
  coverImage: '',
  publishDate: new Date().toISOString().split('T')[0],
  status: 'draft',
});

function EditorPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const articleId = searchParams.get('id');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState('');

  const [article, setArticle] = useState<ArticleData>(emptyArticle);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push('/admin/login');
      return;
    }

    const load = async () => {
      try {
        if (articleId) {
          const response = await articleService.get(articleId);
          if (response.article) {
            const loaded = response.article;
            setArticle({
              id: loaded.id,
              slug: loaded.slug,
              title: loaded.title,
              subtitle: loaded.subtitle,
              category: loaded.category,
              tags: loaded.tags.join(', '),
              author: loaded.author,
              content: loaded.content,
              coverImage: loaded.coverImage,
              publishDate: loaded.publishDate,
              status: loaded.status,
            });
          }
        } else {
          setArticle(emptyArticle());
        }
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : 'Failed to load article';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [router, articleId]);

  const handleChange = (field: keyof ArticleData, value: string) => {
    setArticle((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (status: 'draft' | 'published') => {
    setIsSaving(true);
    setError('');
    try {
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

      const response = article.id
        ? await articleService.update(article.id, payload)
        : await articleService.create(payload);

      if (!response.article) {
        throw new Error(response.message || 'Failed to save article');
      }

      setArticle((prev) => ({
        ...prev,
        id: response.article!.id,
        slug: response.article!.slug,
        status: response.article!.status,
        tags: response.article!.tags.join(', '),
      }));

      if (!article.id) {
        router.replace(`/admin/editor?id=${response.article.id}`);
      }
    } catch (err) {
      console.error('Error saving article:', err);
      const message =
        err instanceof ApiError ? err.message : 'Failed to save article. Please try again.';
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    router.push('/admin/dashboard');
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
      <header className="bg-white dark:bg-zinc-800 shadow sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button
                onClick={handleBack}
                className="px-3 py-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
              >
                ← Back
              </button>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                {article.id ? 'Edit Article' : 'Article Editor'}
              </h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="px-4 py-2 border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
              >
                {showPreview ? 'Edit' : 'Preview'}
              </button>
              <button
                onClick={() => handleSave('draft')}
                disabled={isSaving}
                className="px-4 py-2 border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
              >
                Save Draft
              </button>
              <Button 
                onClick={() => handleSave('published')}
                disabled={isSaving}
                className="px-4 py-2 bg-blue-500 dark:bg-blue-50 text-white dark:text-zinc-900 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-200 transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Publishing...' : 'Publish'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!showPreview ? (
          <div className="space-y-6">
            {/* Article Metadata */}
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 space-y-6">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
                Article Information
              </h2>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={article.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="Enter article title..."
                  className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50 focus:border-transparent text-2xl font-bold"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={article.subtitle}
                  onChange={(e) => handleChange('subtitle', e.target.value)}
                  placeholder="Enter article subtitle..."
                  className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Category *
                  </label>
                  <select
                    value={article.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50 focus:border-transparent"
                  >
                    <option value="general">General</option>
                    <option value="politics">Politics</option>
                    <option value="business">Business</option>
                    <option value="technology">Technology</option>
                    <option value="sports">Sports</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="health">Health</option>
                    <option value="science">Science</option>
                    <option value="world">World</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Author *
                  </label>
                  <input
                    type="text"
                    value={article.author}
                    onChange={(e) => handleChange('author', e.target.value)}
                    placeholder="Author name"
                    className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={article.publishDate}
                    onChange={(e) => handleChange('publishDate', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Cover Image */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={article.coverImage}
                  onChange={(e) => handleChange('coverImage', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50 focus:border-transparent"
                />
                {article.coverImage && (
                  <div className="mt-3">
                    <img
                      src={article.coverImage}
                      alt="Cover preview"
                      className="max-h-48 rounded-lg object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={article.tags}
                  onChange={(e) => handleChange('tags', e.target.value)}
                  placeholder="breaking news, local, trending"
                  className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50 focus:border-transparent"
                />
              </div>
            </div>

            {/* Article Content */}
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-4">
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
          /* Preview Mode */
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-8 max-w-4xl mx-auto">
            <article className="prose prose-lg dark:prose-invert max-w-none">
              {/* Cover Image */}
              {article.coverImage && (
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full h-96 object-cover rounded-lg mb-6"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              )}

              {/* Category Badge */}
              <div className="mb-4">
                <span className="inline-block px-3 py-1 text-sm font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-full">
                  {article.category}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-4xl font-bold mb-2">{article.title || 'Untitled Article'}</h1>

              {/* Subtitle */}
              {article.subtitle && (
                <p className="text-xl text-zinc-600 dark:text-zinc-400 mb-4">{article.subtitle}</p>
              )}

              {/* Meta Info */}
              <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400 mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-700">
                <span>By {article.author || 'Unknown'}</span>
                <span>•</span>
                <span>{new Date(article.publishDate).toLocaleDateString()}</span>
              </div>

              {/* Content */}
              <div dangerouslySetInnerHTML={{ __html: article.content || '<p>No content yet...</p>' }} />

              {/* Tags */}
              {article.tags && (
                <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-700">
                  <div className="flex flex-wrap gap-2">
                    {article.tags.split(',').map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 text-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-full"
                      >
                        #{tag.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          </div>
        )}
      </main>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-zinc-500">
          Loading editor...
        </div>
      }
    >
      <EditorPageContent />
    </Suspense>
  );
}
