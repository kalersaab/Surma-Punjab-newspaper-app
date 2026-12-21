'use client';

import { ApiError } from '@/utils/apiutils';
import { useArticles } from '@/hooks/article/query';
import { Bookmark, Calendar, User } from 'lucide-react';
import AdminPageShell from '@/components/admin/AdminPageShell';
import LoadingScreen from '@/components/LoadingScreen';

const formatLabel = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const ReadingListContent = () => {
  const articlesQuery = useArticles({ status: 'published' });

  const articles = articlesQuery.data?.articles ?? [];
  const error = articlesQuery.error
    ? articlesQuery.error instanceof ApiError
      ? articlesQuery.error.message
      : 'Failed to load reading list'
    : '';

  if (articlesQuery.isLoading) {
    return <LoadingScreen fullScreen={false} />;
  }

  return (
    <>
      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {articles.length === 0 ? (
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-10 text-center">
          <Bookmark className="mx-auto h-10 w-10 text-orange-400 mb-3" />
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
            Your reading list is empty
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Published articles will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <article
              key={article.id}
              className="bg-white dark:bg-zinc-800 rounded-lg shadow overflow-hidden hover:shadow-lg hover:ring-2 hover:ring-orange-300 dark:hover:ring-orange-700 transition-all flex flex-col"
            >
              {article.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="h-44 w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="h-44 w-full bg-orange-100 dark:bg-zinc-700 flex items-center justify-center">
                  <Bookmark className="h-10 w-10 text-orange-400 dark:text-orange-500" />
                </div>
              )}
              <div className="p-5 flex flex-col flex-1">
                <span className="self-start inline-block px-2.5 py-0.5 text-xs font-medium bg-orange-500 text-white rounded-full mb-2">
                  {formatLabel(article.category)}
                </span>
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 line-clamp-2">
                  {article.title || 'Untitled Article'}
                </h2>
                {article.subtitle && (
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {article.subtitle}
                  </p>
                )}
                <div className="mt-auto pt-4">
                  <div className="pt-3 border-t border-zinc-200 dark:border-zinc-700 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {article.author || 'Unknown'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(article.publishDate)}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
};

const ReadingListPage = () => {
  return (
    <AdminPageShell title="Reading List">
      <ReadingListContent />
    </AdminPageShell>
  );
};

export default ReadingListPage;
