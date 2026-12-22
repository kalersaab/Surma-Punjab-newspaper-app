import { Suspense } from 'react';
import { connection } from 'next/server';
import {
  loadActiveAdsByPlacement,
  loadPublicArticles,
} from '@/lib/public-data';
import SiteHeader from '@/components/public/SiteHeader';
import SiteFooter from '@/components/public/SiteFooter';
import ArticleBrowser from '@/components/public/ArticleBrowser';

const FeedSkeleton = () => {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-9 w-64 rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="h-80 bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-4 p-8">
              <div className="h-4 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-8 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="h-72 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-56 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
};

const PublishedFeed = async ({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) => {
  await connection();

  const resolvedParams = await searchParams;
  const rawCategory = Array.isArray(resolvedParams.category)
    ? resolvedParams.category[0]
    : resolvedParams.category;
  const initialCategory = rawCategory?.trim() || 'all';

  const [{ articles, failed }, ads] = await Promise.all([
    loadPublicArticles(),
    loadActiveAdsByPlacement(),
  ]);

  if (failed) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          Unable to load stories right now. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <ArticleBrowser
      key={initialCategory}
      articles={articles}
      ads={ads}
      initialCategory={initialCategory}
    />
  );
};

const Home = ({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f6] dark:bg-zinc-950">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<FeedSkeleton />}>
          <PublishedFeed searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Home;
