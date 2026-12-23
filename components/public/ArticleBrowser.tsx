'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Clock,
  Newspaper,
  Search,
  User,
  X,
} from 'lucide-react';
import { ARTICLE_CATEGORIES } from '@/lib/categories';
import {
  estimateReadTime,
  formatLabel,
  formatShortDate,
  getArticleHref,
  getExcerpt,
} from '@/lib/article-utils';
import type { Advertisement, Article } from '@/interfaces';
import type { GroupedAds } from '@/lib/public-data';
import ArticleCoverImage from '@/components/public/ArticleCoverImage';
import { AdBanner, AdHousePlaceholder } from '@/components/public/AdBanner';
import { AdPopup } from '@/components/public/AdPopup';

interface ArticleBrowserProps {
  articles: Article[];
  ads: GroupedAds;
  initialCategory?: string;
}

const ArticleBrowser = ({
  articles,
  ads,
  initialCategory = 'all',
}: ArticleBrowserProps) => {
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || 'all'
  );
  const [search, setSearch] = useState('');

  const sortedArticles = useMemo(
    () =>
      [...articles].sort(
        (a, b) =>
          new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
      ),
    [articles]
  );

  const categories = useMemo(() => {
    const present = new Set(sortedArticles.map((article) => article.category));
    const known = ARTICLE_CATEGORIES.filter((category) =>
      present.has(category)
    );
    const extra = [...present].filter(
      (category) =>
        !(ARTICLE_CATEGORIES as readonly string[]).includes(category)
    );
    return [...known, ...extra];
  }, [sortedArticles]);

  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of sortedArticles) {
      for (const tag of article.tags) {
        const clean = tag.trim();
        if (!clean) continue;
        counts.set(clean, (counts.get(clean) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([tag]) => tag);
  }, [sortedArticles]);

  const filteredArticles = useMemo(() => {
    const term = search.trim().toLowerCase();

    return sortedArticles.filter((article) => {
      if (selectedCategory !== 'all' && article.category !== selectedCategory) {
        return false;
      }

      if (!term) return true;

      return [
        article.title,
        article.subtitle,
        article.author,
        article.category,
        article.tags.join(' '),
      ].some((value) => value.toLowerCase().includes(term));
    });
  }, [sortedArticles, selectedCategory, search]);

  const hasFilters = selectedCategory !== 'all' || search.trim() !== '';
  const leadStory = filteredArticles[0];
  const secondaryStories = filteredArticles.slice(1, 3);
  const moreStories = filteredArticles.slice(3);
  const topReads = sortedArticles.slice(0, 5);

  const headerAd: Advertisement | undefined = ads.header_banner[0];
  const inFeedAd: Advertisement | undefined = ads.in_article[0];
  const footerAd: Advertisement | undefined = ads.footer_banner[0];
  const sidebarAds: Advertisement[] = ads.sidebar.slice(0, 3);
  const popupAd: Advertisement | undefined = ads.popup[0];

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearch('');
  };

  if (sortedArticles.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
        {headerAd && <AdBanner ad={headerAd} variant="header_banner" />}

        <div className="rounded-2xl border border-zinc-200 bg-white p-14 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <Newspaper className="mx-auto h-12 w-12 text-orange-400" />
          <h1 className="mt-4 font-serif text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            No published stories yet
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Check back soon for the latest news and stories from Surma Punjab.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
            {footerAd ? (
              <AdBanner ad={footerAd} variant="footer_banner" />
            ) : (
              <AdHousePlaceholder variant="banner" />
            )}
          </div>
          <div>
            {sidebarAds[0] ? (
              <AdBanner ad={sidebarAds[0]} variant="sidebar" />
            ) : (
              <AdHousePlaceholder variant="sidebar" />
            )}
          </div>
        </div>

        <AdPopup ad={popupAd} />
      </section>
    );
  }

  return (
    <section
      id="latest"
      className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-8"
    >
      {/* Top Header Banner Ad */}
      {headerAd && <AdBanner ad={headerAd} variant="header_banner" />}

      {/* Edition Intro & Search Bar */}
      <div className="flex flex-col gap-5 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600 dark:text-orange-400">
              {selectedCategory === 'all'
                ? 'Front Page'
                : `${formatLabel(selectedCategory)} Desk`}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
              {selectedCategory === 'all'
                ? "Today's Headlines"
                : formatLabel(selectedCategory)}
            </h1>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search headlines, authors..."
              aria-label="Search stories"
              className="h-10 w-full rounded-full border border-zinc-300 bg-white pl-9 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-zinc-900 text-white dark:bg-orange-500 dark:text-white'
                  : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-orange-50 hover:text-orange-600 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  selectedCategory === category
                    ? 'bg-zinc-900 text-white dark:bg-orange-500 dark:text-white'
                    : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-orange-50 hover:text-orange-600 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800'
                }`}
              >
                {formatLabel(category)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main 12-Column Editorial Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Main Editorial Column */}
        <div className="lg:col-span-8 space-y-10 min-w-0">
          {filteredArticles.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <Search className="mx-auto h-10 w-10 text-zinc-400" />
              <h2 className="mt-3 font-serif text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                No stories match your filters
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                Try another keyword or browse all news sections.
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-full bg-orange-600 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-orange-700"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Lead Featured Story */}
              {leadStory && (
                <article className="group overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                  <Link
                    href={getArticleHref(leadStory)}
                    className="relative block h-64 sm:h-80 md:h-96 overflow-hidden"
                  >
                    <ArticleCoverImage
                      src={leadStory.coverImage}
                      alt={leadStory.title}
                      sizes="(min-width: 1024px) 740px, 100vw"
                      iconClassName="h-16 w-16"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-orange-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow-sm">
                      {formatLabel(leadStory.category)}
                    </span>
                  </Link>

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold uppercase tracking-[0.16em] text-orange-600 dark:text-orange-400">
                        Lead Story
                      </span>
                      <span aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {estimateReadTime(leadStory.content)}
                      </span>
                    </div>

                    <h2 className="mt-3 font-serif text-3xl font-bold leading-tight tracking-tight text-zinc-950 transition-colors group-hover:text-orange-600 sm:text-4xl dark:text-zinc-50 dark:group-hover:text-orange-400">
                      <Link href={getArticleHref(leadStory)}>
                        {leadStory.title || 'Untitled Article'}
                      </Link>
                    </h2>

                    {getExcerpt(leadStory, 220) && (
                      <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {getExcerpt(leadStory, 220)}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
                          <User className="h-3.5 w-3.5" />
                          {leadStory.author || 'Staff Reporter'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatShortDate(leadStory.publishDate)}
                        </span>
                      </div>

                      <Link
                        href={getArticleHref(leadStory)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
                      >
                        Read full story
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* Secondary 2-Column Stories */}
              {secondaryStories.length > 0 && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {secondaryStories.map((article) => {
                    const excerpt = getExcerpt(article, 130);
                    return (
                      <article
                        key={article.id}
                        className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                      >
                        <Link
                          href={getArticleHref(article)}
                          className="relative block h-48 overflow-hidden"
                        >
                          <ArticleCoverImage
                            src={article.coverImage}
                            alt={article.title}
                            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                            className="transition-transform duration-500 group-hover:scale-105"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
                            <span className="text-orange-600 dark:text-orange-400">
                              {formatLabel(article.category)}
                            </span>
                            <span className="font-normal normal-case tracking-normal text-zinc-500 dark:text-zinc-400">
                              {estimateReadTime(article.content)}
                            </span>
                          </div>
                          <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
                            <Link href={getArticleHref(article)}>
                              {article.title || 'Untitled Article'}
                            </Link>
                          </h3>
                          {excerpt && (
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                              {excerpt}
                            </p>
                          )}
                          <div className="mt-auto pt-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                            <span>{article.author || 'Staff Reporter'}</span>
                            <span>{formatShortDate(article.publishDate)}</span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* In-Feed Advertisement */}
              {inFeedAd && <AdBanner ad={inFeedAd} variant="in_article" />}

              {/* More Stories List */}
              {moreStories.length > 0 && (
                <div>
                  <div className="mb-5 flex items-center gap-3 border-b-2 border-zinc-900 pb-2 dark:border-zinc-700">
                    <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-zinc-50">
                      More Stories
                    </h2>
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {moreStories.length}{' '}
                      {moreStories.length === 1 ? 'article' : 'articles'}
                    </span>
                  </div>

                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {moreStories.map((article) => {
                      const excerpt = getExcerpt(article, 150);
                      return (
                        <article
                          key={article.id}
                          className="group py-6 first:pt-2 flex flex-col sm:flex-row gap-5"
                        >
                          <Link
                            href={getArticleHref(article)}
                            className="relative h-44 sm:h-32 sm:w-48 shrink-0 overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800"
                          >
                            <ArticleCoverImage
                              src={article.coverImage}
                              alt={article.title}
                              sizes="(min-width: 640px) 192px, 100vw"
                              className="transition-transform duration-500 group-hover:scale-105"
                            />
                          </Link>

                          <div className="flex flex-1 flex-col justify-between min-w-0">
                            <div>
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                                <span className="font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                                  {formatLabel(article.category)}
                                </span>
                                <span className="text-zinc-300 dark:text-zinc-700">
                                  |
                                </span>
                                <span className="text-zinc-500 dark:text-zinc-400">
                                  {estimateReadTime(article.content)}
                                </span>
                              </div>
                              <h3 className="mt-1.5 font-serif text-xl font-bold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
                                <Link href={getArticleHref(article)}>
                                  {article.title || 'Untitled Article'}
                                </Link>
                              </h3>
                              {excerpt && (
                                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                  {excerpt}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                              <span className="inline-flex items-center gap-1">
                                <User className="h-3.5 w-3.5" />
                                {article.author || 'Staff Reporter'}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                {formatShortDate(article.publishDate)}
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Editorial Sidebar */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="lg:sticky lg:top-16 space-y-8">
            {/* Latest / Top Reads */}
            <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-between border-b-2 border-orange-500 pb-2">
                <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-zinc-50">
                  Latest Briefs
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                  Top {topReads.length}
                </span>
              </div>

              <ol className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
                {topReads.map((article, index) => (
                  <li key={article.id} className="py-3.5 first:pt-2 last:pb-1">
                    <Link
                      href={getArticleHref(article)}
                      className="group flex items-start gap-3.5"
                    >
                      <span className="font-serif text-2xl font-bold leading-none text-orange-200 transition-colors group-hover:text-orange-500 dark:text-zinc-700 dark:group-hover:text-orange-400">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                          {formatLabel(article.category)}
                        </span>
                        <h3 className="mt-0.5 font-serif text-base font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400 line-clamp-2">
                          {article.title || 'Untitled Article'}
                        </h3>
                        <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {formatShortDate(article.publishDate)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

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

            {/* Popular Topics */}
            {popularTags.length > 0 && (
              <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="font-serif text-lg font-bold text-zinc-950 dark:text-zinc-50">
                  Trending Topics
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {popularTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSearch(tag)}
                      className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-orange-700 dark:hover:text-orange-400"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Footer Banner Advertisement Section */}
      <div className="pt-4">
        {footerAd ? (
          <AdBanner ad={footerAd} variant="footer_banner" />
        ) : (
          <AdHousePlaceholder variant="banner" />
        )}
      </div>

      {/* Optional Dismissible Popup Ad */}
      <AdPopup ad={popupAd} />
    </section>
  );
};

export default ArticleBrowser;
