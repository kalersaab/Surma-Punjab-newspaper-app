import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { getArticleById } from '@/lib/articles-store';
import SiteHeader from '@/components/public/SiteHeader';
import SiteFooter from '@/components/public/SiteFooter';
import ArticleCoverImage from '@/components/public/ArticleCoverImage';

const formatLabel = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

const ArticleSkeleton = () => (
  <div className="mx-auto max-w-4xl animate-pulse px-4 py-12 sm:px-6">
    <div className="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
    <div className="mt-8 h-5 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
    <div className="mt-4 h-10 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
    <div className="mt-3 h-5 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
    <div className="mt-8 h-80 w-full rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
    <div className="mt-10 space-y-3">
      <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
    </div>
  </div>
);

const ArticleContent = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  await connection();

  const { id } = await params;

  let article;
  try {
    article = await getArticleById(id);
  } catch (error) {
    console.error('Failed to load article:', error);
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          Unable to load this story right now. Please try again later.
        </div>
      </div>
    );
  }

  if (!article || article.status !== 'published') {
    notFound();
  }

  const content = article.content?.trim()
    ? article.content
    : '<p>No content available.</p>';

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all stories
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-block rounded-full bg-orange-500 px-3 py-1 text-xs font-medium text-white sm:text-sm">
            {formatLabel(article.category)}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-4xl md:text-5xl dark:text-zinc-50">
          {article.title || 'Untitled Article'}
        </h1>

        {article.subtitle && (
          <p className="mt-3 text-lg leading-relaxed text-zinc-600 sm:text-xl dark:text-zinc-400">
            {article.subtitle}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-zinc-200 pb-6 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span className="inline-flex items-center gap-2">
            <User className="h-4 w-4" />
            {article.author || 'Unknown author'}
          </span>
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {formatDate(article.publishDate)}
          </span>
        </div>
      </header>

      {article.coverImage && (
        <div className="relative mt-8 h-72 overflow-hidden rounded-2xl border border-zinc-200 shadow-sm sm:h-[28rem] dark:border-zinc-800">
          <ArticleCoverImage
            src={article.coverImage}
            alt={article.title}
            sizes="(min-width: 1024px) 896px, 100vw"
            iconClassName="h-16 w-16"
          />
        </div>
      )}

      <div
        className="tiptap mt-8 text-zinc-800 dark:text-zinc-200"
        dangerouslySetInnerHTML={{ __html: content }}
      />

      {article.tags.length > 0 && (
        <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all stories
        </Link>
      </div>
    </article>
  );
};

const ArticlePage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<ArticleSkeleton />}>
          <ArticleContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
};

export default ArticlePage;
