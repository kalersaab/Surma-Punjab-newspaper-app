import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { getArticleById } from '@/lib/articles-store';
import {
  estimateReadTime,
  formatDate,
  formatLabel,
  formatShortDate,
  getArticleHref,
} from '@/lib/article-utils';
import {
  loadActiveAdsByPlacement,
  loadPublicArticles,
} from '@/lib/public-data';
import SiteHeader from '@/components/public/SiteHeader';
import SiteFooter from '@/components/public/SiteFooter';
import ArticleCoverImage from '@/components/public/ArticleCoverImage';
import { AdBanner, AdHousePlaceholder } from '@/components/public/AdBanner';
import { AdPopup } from '@/components/public/AdPopup';
import { ReadingProgressBar } from '@/components/public/ReadingProgressBar';
import { ShareArticleButton } from '@/components/public/ShareArticleButton';

const ArticleSkeleton = () => (
  <div className="mx-auto max-w-6xl animate-pulse px-4 py-10 sm:px-6">
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8 space-y-5">
        <div className="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-5 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-12 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-5 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-80 w-full rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="space-y-3 pt-4">
          <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
      <div className="lg:col-span-4 space-y-6">
        <div className="h-64 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-72 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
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

  const [{ articles: allArticles }, ads] = await Promise.all([
    loadPublicArticles(),
    loadActiveAdsByPlacement(),
  ]);

  const otherArticles = allArticles.filter((item) => item.id !== article.id);
  const sameCategory = otherArticles.filter(
    (item) => item.category === article.category
  );
  const relatedArticles = [
    ...sameCategory,
    ...otherArticles.filter((item) => item.category !== article.category),
  ].slice(0, 3);
  const latestSidebar = otherArticles.slice(0, 5);

  const headerAd = ads.header_banner[0];
  const inArticleAd = ads.in_article[0];
  const sidebarAds = ads.sidebar.slice(0, 3);
  const footerAd = ads.footer_banner[0];
  const popupAd = ads.popup[0];

  const content = article.content?.trim()
    ? article.content
    : '<p>No content available.</p>';
  const authorName = article.author || 'Staff Reporter';
  const authorInitial = authorName.charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 space-y-8">
      {headerAd && <AdBanner ad={headerAd} variant="header_banner" />}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Main Article Column */}
        <article className="lg:col-span-8 min-w-0">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to front page
            </Link>
            <Link
              href={`/?category=${article.category}#latest`}
              className="rounded-full bg-orange-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-orange-700"
            >
              {formatLabel(article.category)}
            </Link>
          </div>

          <header className="mt-6">
            <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-zinc-950 sm:text-4xl md:text-[2.75rem] dark:text-zinc-50">
              {article.title || 'Untitled Article'}
            </h1>

            {article.subtitle && (
              <p className="mt-4 font-serif text-lg sm:text-xl leading-relaxed text-zinc-600 dark:text-zinc-400">
                {article.subtitle}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-200 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 font-serif text-lg font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                  {authorInitial}
                </span>
                <div className="text-sm">
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {authorName}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(article.publishDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {estimateReadTime(article.content)}
                    </span>
                  </div>
                </div>
              </div>

              <ShareArticleButton title={article.title || 'Surma Punjab'} />
            </div>
          </header>

          {article.coverImage && (
            <figure className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800">
              <div className="relative h-72 sm:h-[26rem] w-full">
                <ArticleCoverImage
                  src={article.coverImage}
                  alt={article.title}
                  sizes="(min-width: 1024px) 740px, 100vw"
                  iconClassName="h-16 w-16"
                />
              </div>
            </figure>
          )}

          <div
            className="tiptap tiptap-article mt-8 text-zinc-800 dark:text-zinc-200"
            dangerouslySetInnerHTML={{ __html: content }}
          />

          {inArticleAd && <AdBanner ad={inArticleAd} variant="in_article" />}

          {article.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Topics:
              </span>
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-800 dark:border-orange-900/50 dark:bg-orange-900/25 dark:text-orange-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Related Stories */}
          {relatedArticles.length > 0 && (
            <section className="mt-12 border-t-2 border-zinc-900 pt-6 dark:border-zinc-700">
              <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-zinc-50">
                Related Stories
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                {relatedArticles.map((related) => (
                  <Link
                    key={related.id}
                    href={getArticleHref(related)}
                    className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className="relative h-32 w-full overflow-hidden">
                      <ArticleCoverImage
                        src={related.coverImage}
                        alt={related.title}
                        sizes="(min-width: 640px) 240px, 100vw"
                        className="transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                        {formatLabel(related.category)}
                      </span>
                      <h3 className="mt-1 font-serif text-base font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400 line-clamp-2">
                        {related.title || 'Untitled Article'}
                      </h3>
                      <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatShortDate(related.publishDate)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Sticky Reading Sidebar */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="lg:sticky lg:top-16 space-y-8">
            {/* Sidebar Advertisement Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
                  Advertisements
                </span>
                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              </div>

              {sidebarAds.length > 0 ? (
                <div className="space-y-4">
                  {sidebarAds.map((ad) => (
                    <AdBanner key={ad.id} ad={ad} variant="sidebar" />
                  ))}
                </div>
              ) : (
                <AdHousePlaceholder variant="sidebar" />
              )}
            </div>

            {latestSidebar.length > 0 && (
              <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="border-b-2 border-orange-500 pb-2">
                  <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-zinc-50">
                    More Headlines
                  </h2>
                </div>
                <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
                  {latestSidebar.map((item) => (
                    <li key={item.id} className="py-3 first:pt-2 last:pb-1">
                      <Link
                        href={getArticleHref(item)}
                        className="group block"
                      >
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                          {formatLabel(item.category)}
                        </span>
                        <h3 className="mt-0.5 font-serif text-base font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400 line-clamp-2">
                          {item.title || 'Untitled Article'}
                        </h3>
                        <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {formatShortDate(item.publishDate)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Banner Advertisement */}
      <div className="pt-4">
        {footerAd ? (
          <AdBanner ad={footerAd} variant="footer_banner" />
        ) : (
          <AdHousePlaceholder variant="banner" />
        )}
      </div>

      <AdPopup ad={popupAd} />
    </div>
  );
};

const ArticlePage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f6] dark:bg-zinc-950">
      <ReadingProgressBar />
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
