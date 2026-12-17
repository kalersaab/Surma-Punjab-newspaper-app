'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useArticle } from '@/hooks/article/query';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { ApiError } from '@/utils/apiutils';
import ArticleEditor from '@/components/editor/ArticleEditor';
import type { Article, ArticleData } from '@/interfaces';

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

const toArticleData = (loaded: Article): ArticleData => ({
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

const EditorPageContent = () => {
  const searchParams = useSearchParams();
  const articleId = searchParams.get('id');
  const isReady = useRequireAuth();

  const articleQuery = useArticle(articleId, { enabled: isReady });

  if (!isReady || (articleId && articleQuery.isLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-900">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    );
  }

  const loaded = articleQuery.data?.article;
  const loadError =
    articleId && articleQuery.error
      ? articleQuery.error instanceof ApiError
        ? articleQuery.error.message
        : 'Failed to load article'
      : '';

  return (
    <ArticleEditor
      key={articleId ?? 'new'}
      articleId={articleId}
      initialArticle={loaded ? toArticleData(loaded) : emptyArticle()}
      initialError={loadError}
    />
  );
};

const EditorPage = () => {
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
};

export default EditorPage;
