import Link from 'next/link';
import { Megaphone, Newspaper } from 'lucide-react';
import { ARTICLE_CATEGORIES } from '@/lib/categories';
import { formatLabel } from '@/lib/article-utils';
import { CurrentYear } from '@/components/public/EditionDate';

const SiteFooter = () => {
  return (
    <footer className="mt-16 border-t-2 border-zinc-900 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white">
                <Newspaper className="h-4 w-4" />
              </span>
              <span className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Surma Punjab
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Independent reporting, regional voices, and thoughtful journalism covering politics, business, sports, culture, and more.
            </p>
          </div>

          {/* Sections */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-900 dark:text-zinc-100">
              Sections
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {ARTICLE_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/?category=${category}#latest`}
                    className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
                  >
                    {formatLabel(category)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Advertise */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-900 dark:text-zinc-100">
              Advertising
            </h3>
            <div className="mt-4 rounded-xl border border-orange-200/80 bg-orange-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-700 dark:text-orange-400">
                <Megaphone className="h-3.5 w-3.5" />
                Promote your business
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Banner, sidebar, and sponsored article slots are available across Surma Punjab.
              </p>
              <Link
                href="/#advertise"
                className="mt-3 inline-block text-xs font-semibold text-orange-600 hover:underline dark:text-orange-400"
              >
                Explore ad placements →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <div className="text-center sm:text-left">
            <p>
              © <CurrentYear /> Surma Punjab. All rights reserved.
            </p>
            <p className="mt-1 text-zinc-400 dark:text-zinc-500">
              Developed by{' '}
              <span className="font-medium text-zinc-600 dark:text-zinc-300">
                Gurwinder Singh
              </span>
              {' · '}
              <a
                href="mailto:gurwindersingh957@gmail.com"
                className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
              >
                gurwindersingh957@gmail.com
              </a>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/#latest"
              className="hover:text-orange-600 dark:hover:text-orange-400"
            >
              Latest News
            </Link>
            <Link
              href="/admin/login"
              className="hover:text-orange-600 dark:hover:text-orange-400"
            >
              Editorial Desk
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
