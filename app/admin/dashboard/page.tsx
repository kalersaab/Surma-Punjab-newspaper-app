'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth';
import { useArticles } from '@/hooks/article/query';
import { useDeleteArticle } from '@/hooks/article/mutation';
import { ApiError } from '@/utils/apiutils';
import { LogOut, Pencil, Trash2, X, FileText, Plus, Calendar, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AdminPageShell from '@/components/admin/AdminPageShell';
import ConfirmDialog from '@/components/ConfirmDialog';
import LoadingScreen from '@/components/LoadingScreen';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
} from '@/components/ui/drawer';
import type { Article } from '@/interfaces';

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

const DashboardHeaderActions = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await authService.logout().catch(() => undefined);
    queryClient.clear();
    window.location.replace('/admin/login');
  };

  return (
    <>
      <Button
        onClick={() => router.push('/admin/editor')}
        className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
      >
        <Plus className="h-4 w-4" />
        New Article
      </Button>
      <Button
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2 bg-red-600 dark:bg-red-50 text-white dark:text-zinc-900 rounded-lg hover:bg-red-800 dark:hover:bg-red-200 transition-colors"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </Button>
    </>
  );
};

const DashboardContent = () => {
  const router = useRouter();
  const [error, setError] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const articlesQuery = useArticles({ stats: true });

  const deleteMutation = useDeleteArticle();

  const articles = articlesQuery.data?.articles ?? [];
  const stats = articlesQuery.data?.stats ?? null;
  const displayError =
    error ||
    (articlesQuery.error
      ? articlesQuery.error instanceof ApiError
        ? articlesQuery.error.message
        : 'Failed to load articles'
      : '');
  const isDeleting = deleteMutation.isPending;

  const openArticle = (article: Article) => {
    setSelectedArticle(article);
    setIsDrawerOpen(true);
  };

  const handleEdit = (article: Article) => {
    router.push(`/admin/editor?id=${article.id}`);
  };

  const handleDelete = (article: Article) => {
    setError('');
    setArticleToDelete(article);
  };

  const confirmDelete = async () => {
    if (!articleToDelete) return;

    setError('');
    try {
      await deleteMutation.mutateAsync(articleToDelete.id);
      setIsDrawerOpen(false);
      setSelectedArticle(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to delete article'
      );
    } finally {
      setArticleToDelete(null);
    }
  };

  if (articlesQuery.isLoading) {
    return <LoadingScreen fullScreen={false} />;
  }

  return (
    <>
      {displayError && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
          {displayError}
        </div>
      )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow border-t-4 border-orange-500 p-6">
            <h3 className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-2">
              Total Articles
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats?.total ?? articles.length}
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow border-t-4 border-orange-400 p-6">
            <h3 className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-2">
              Published Today
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats?.publishedToday ?? 0}
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow border-t-4 border-orange-400 p-6">
            <h3 className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-2">
              Draft Articles
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats?.drafts ??
                articles.filter((article) => article.status === 'draft').length}
            </p>
          </div>
        </div>

        {/* Articles */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-orange-600 dark:text-orange-400">
              Articles
            </h2>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {articles.length} {articles.length === 1 ? 'article' : 'articles'}
            </span>
          </div>

          {articles.length === 0 ? (
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-10 text-center">
              <FileText className="mx-auto h-10 w-10 text-orange-400 mb-3" />
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
                No articles yet
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5">
                Write your first article to see it here.
              </p>
              <Button
                onClick={() => router.push('/admin/editor')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
              >
                <Plus className="h-4 w-4" />
                New Article
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => openArticle(article)}
                  className="group text-left bg-white dark:bg-zinc-800 rounded-lg shadow overflow-hidden hover:shadow-lg hover:ring-2 hover:ring-orange-300 dark:hover:ring-orange-700 transition-all flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                >
                  {article.coverImage ? (
                    <Image
                      src={article.coverImage}
                      alt={article.title}
                      width={800}
                      height={450}
                      unoptimized
                      className="h-44 w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="h-44 w-full bg-orange-100 dark:bg-zinc-700 flex items-center justify-center">
                      <FileText className="h-10 w-10 text-orange-400 dark:text-orange-500" />
                    </div>
                  )}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-medium bg-orange-500 text-white rounded-full">
                        {formatLabel(article.category)}
                      </span>
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          article.status === 'published'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                        }`}
                      >
                        {formatLabel(article.status)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 group-hover:text-orange-600 dark:group-hover:text-orange-400 line-clamp-2 transition-colors">
                      {article.title || 'Untitled Article'}
                    </h3>
                    {article.subtitle && (
                      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                        {article.subtitle}
                      </p>
                    )}
                    <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-700 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{article.author || 'Unknown author'}</span>
                      <span>{formatDate(article.publishDate)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      <Drawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        direction="right"
      >
        <DrawerContent>
          <div className="flex items-center justify-between border-b border-orange-100 dark:border-zinc-800 px-6 py-4 shrink-0">
            <span className="text-sm font-medium text-orange-600 dark:text-orange-400">
              Article Preview
            </span>
            <DrawerClose asChild>
              <button
                type="button"
                aria-label="Close preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-zinc-800 hover:text-orange-700 dark:hover:text-orange-400 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </DrawerClose>
          </div>

          {selectedArticle && (
            <>
              <div className="flex-1 overflow-y-auto">
                {selectedArticle.coverImage && (
                  <Image
                    src={selectedArticle.coverImage}
                    alt={selectedArticle.title}
                    width={1200}
                    height={448}
                    unoptimized
                    className="w-full h-56 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}

                <article className="px-6 py-6">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-block px-2.5 py-0.5 text-xs font-medium bg-orange-500 text-white rounded-full">
                      {formatLabel(selectedArticle.category)}
                    </span>
                    <span
                      className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                        selectedArticle.status === 'published'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      }`}
                    >
                      {formatLabel(selectedArticle.status)}
                    </span>
                  </div>

                  <DrawerTitle asChild>
                    <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                      {selectedArticle.title || 'Untitled Article'}
                    </h2>
                  </DrawerTitle>
                  <DrawerDescription className="sr-only">
                    {selectedArticle.subtitle ||
                      `Preview of ${selectedArticle.title || 'article'}`}
                  </DrawerDescription>

                  {selectedArticle.subtitle && (
                    <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
                      {selectedArticle.subtitle}
                    </p>
                  )}

                  <div className="mt-4 pb-5 border-b border-zinc-200 dark:border-zinc-700 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-600 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      {selectedArticle.author || 'Unknown'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      {formatDate(selectedArticle.publishDate)}
                    </span>
                  </div>

                  <div
                    className="tiptap mt-5 text-zinc-800 dark:text-zinc-200"
                    dangerouslySetInnerHTML={{
                      __html:
                        selectedArticle.content || '<p>No content yet...</p>',
                    }}
                  />

                  {selectedArticle.tags.length > 0 && (
                    <div className="mt-8 pt-5 border-t border-zinc-200 dark:border-zinc-700 flex flex-wrap gap-2">
                      {selectedArticle.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 text-sm bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-400 rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              </div>

              <DrawerFooter className="border-t border-orange-100 dark:border-zinc-800 flex-row items-center justify-between gap-3 shrink-0">
                <Button
                  onClick={() => handleEdit(selectedArticle)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Article
                </Button>
                <Button
                  onClick={() => handleDelete(selectedArticle)}
                  disabled={isDeleting}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-red-200 dark:border-red-800 bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={articleToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setArticleToDelete(null);
        }}
        title="Delete article?"
        description={
          <>
            Delete &ldquo;{articleToDelete?.title || 'this article'}&rdquo;? This
            cannot be undone.
          </>
        }
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        isPending={isDeleting}
        destructive
        onConfirm={confirmDelete}
      />
    </>
  );
};

const AdminDashboard = () => {
  return (
    <AdminPageShell
      title="Surma Punjab Admin Dashboard"
      headerActions={<DashboardHeaderActions />}
    >
      <DashboardContent />
    </AdminPageShell>
  );
};

export default AdminDashboard;
