'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, Newspaper, Search, User, X } from 'lucide-react';
import { ARTICLE_CATEGORIES } from '@/lib/categories';
import type { Ad, Article } from '@/interfaces';
import ArticleCoverImage from '@/components/public/ArticleCoverImage';
import AdRail from '@/components/public/AdRail';

interface ArticleBrowserProps {
  articles: Article[];
  ads?: Ad[];
}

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

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const getExcerpt = (article: Article, maxLength = 180) => {
  const text = article.subtitle.trim() || stripHtml(article.content);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
};

const getArticleHref = (article: Article) =>
  `/articles/${article.slug || article.id}`;

const ArticleBrowser = ({ articles, ads = [] }: ArticleBrowserProps) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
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
    const known = ARTICLE_CATEGORIES.filter((category) => present.has(category));
    const extra = [...present].filter(
      (category) =>
        !(ARTICLE_CATEGORIES as readonly string[]).includes(category)
    );
    return [...known, ...extra];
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
  const featuredArticle = filteredArticles[0];
  const remainingArticles = filteredArticles.slice(1);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearch('');
  };

  if (sortedArticles.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <Newspaper className="mx-auto h-12 w-12 text-orange-400" />
          <h2 className="mt-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            No published stories yet
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Check back soon for the latest news and articles.
          </p>
        </div>
      </section>
    );
  }

  const leftAds = ads.filter((ad) => ad.position === 'left');
  const rightAds = ads.filter((ad) => ad.position === 'right');
  const hasAds = leftAds.length > 0 || rightAds.length > 0;
  const gridClassName =
    leftAds.length > 0 && rightAds.length > 0
      ? 'grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)_300px]'
      : leftAds.length > 0
        ? 'grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]'
        : rightAds.length > 0
          ? 'grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]'
          : '';

  return (
    <section
      id="latest"
      className={` px-4 py-8 sm:px-6 sm:py-12 ${
        hasAds ? 'max-w-[1500px]' : 'max-w-6xl'
      }`}
    >
      <div className={gridClassName}>
        {leftAds.length > 0 && (
          <div className="hidden xl:block">
            <AdRail ads={leftAds} position="left" />
          </div>
        )}

        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Newsroom
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
              Latest stories
            </h1>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              Read the latest published news and articles.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search stories..."
              aria-label="Search stories"
              className="h-10 w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800'
                }`}
              >
                {formatLabel(category)}
              </button>
            ))}
          </div>
        )}

        {filteredArticles.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <Search className="mx-auto h-10 w-10 text-zinc-400" />
            <h2 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              No stories match your filters
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Try a different search term or category.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-600"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {featuredArticle && (
              <article className="group grid overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-lg md:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
                <Link
                  href={getArticleHref(featuredArticle)}
                  className="relative block h-64 overflow-hidden md:h-auto md:min-h-[22rem]"
                >
                  <ArticleCoverImage
                    src={featuredArticle.coverImage}
                    alt={featuredArticle.title}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    iconClassName="h-16 w-16"
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-full bg-orange-500 px-2.5 py-0.5 text-xs font-medium text-white">
                      {formatLabel(featuredArticle.category)}
                    </span>
                    <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      Featured
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold leading-tight text-zinc-900 transition-colors group-hover:text-orange-600 sm:text-3xl dark:text-zinc-50 dark:group-hover:text-orange-400">
                    <Link href={getArticleHref(featuredArticle)}>
                      {featuredArticle.title || 'Untitled Article'}
                    </Link>
                  </h2>

                  {getExcerpt(featuredArticle, 220) && (
                    <p className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {getExcerpt(featuredArticle, 220)}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      {featuredArticle.author || 'Unknown author'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      {formatDate(featuredArticle.publishDate)}
                    </span>
                  </div>

                  <Link
                    href={getArticleHref(featuredArticle)}
                    className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-600"
                  >
                    Read full story
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            )}

            {remainingArticles.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {remainingArticles.map((article) => {
                  const excerpt = getExcerpt(article);

                  return (
                    <article
                      key={article.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-all hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
                    >
                      <Link
                        href={getArticleHref(article)}
                        className="relative block h-48 overflow-hidden"
                      >
                        <ArticleCoverImage
                          src={article.coverImage}
                          alt={article.title}
                          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                          className="transition-transform duration-300 group-hover:scale-105"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="inline-block rounded-full bg-orange-500 px-2.5 py-0.5 text-xs font-medium text-white">
                            {formatLabel(article.category)}
                          </span>
                        </div>

                        <h3 className="text-lg font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
                          <Link href={getArticleHref(article)}>
                            {article.title || 'Untitled Article'}
                          </Link>
                        </h3>

                        {excerpt && (
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {excerpt}
                          </p>
                        )}

                        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            {article.author || 'Unknown author'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(article.publishDate)}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
        </div>

        {rightAds.length > 0 && (
          <div className="hidden xl:block">
            <AdRail ads={rightAds} position="right" />
          </div>
        )}
      </div>

      {hasAds && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:hidden">
          {leftAds.length > 0 && <AdRail ads={leftAds} position="left" />}
          {rightAds.length > 0 && <AdRail ads={rightAds} position="right" />}
        </div>
      )}
    </section>
  );
};

export default ArticleBrowser;
