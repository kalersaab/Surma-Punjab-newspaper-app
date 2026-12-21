import { Suspense } from 'react';
import { connection } from 'next/server';
import { listArticles } from '@/lib/articles-store';
import { listAds } from '@/lib/ads-store';
import type { Ad, Article } from '@/interfaces';
import SiteHeader from '@/components/public/SiteHeader';
import SiteFooter from '@/components/public/SiteFooter';
import ArticleBrowser from '@/components/public/ArticleBrowser';

const FeedSkeleton = () => {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 py-12 sm:px-6">
      <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-3 h-10 w-64 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-8 grid overflow-hidden rounded-2xl border border-zinc-200 bg-white md:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="h-64 bg-zinc-200 md:h-96 dark:bg-zinc-800" />
        <div className="space-y-4 p-8">
          <div className="h-5 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-8 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
};

const loadPublishedArticles = async (): Promise<{
  articles: Article[];
  failed: boolean;
}> => {
  try {
    const articles = await listArticles({ status: 'published' });
    return { articles, failed: false };
  } catch (error) {
    console.error('Failed to load published articles:', error);
    return { articles: [], failed: true };
  }
};

const loadActiveAds = async (): Promise<Ad[]> => {
  try {
    return await listAds({ active: true });
  } catch (error) {
    console.error('Failed to load ads:', error);
    return [];
  }
};

const PublishedArticles = async () => {
  await connection();

  const [{ articles, failed }, ads] = await Promise.all([
    loadPublishedArticles(),
    loadActiveAds(),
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

  return <ArticleBrowser articles={articles} ads={ads} />;
};

const Home = () => {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<FeedSkeleton />}>
          <PublishedArticles />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Home;
