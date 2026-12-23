import { Suspense } from 'react';
import { connection } from 'next/server';
import {
  loadActiveAdsByPlacement,
  loadPublicArticles,
} from '@/lib/public-data';
import SiteHeader from '@/components/public/SiteHeader';
import SiteFooter from '@/components/public/SiteFooter';
import ArticleBrowser from '@/components/public/ArticleBrowser';
import LoadingScreen from '@/components/LoadingScreen';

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
        <Suspense
          fallback={
            <LoadingScreen fullScreen={false} message="Loading stories..." />
          }
        >
          <PublishedFeed searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Home;
