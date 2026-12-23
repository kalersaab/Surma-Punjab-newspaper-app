import Image from 'next/image';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import icon from '@/app/icon.png';
import { ARTICLE_CATEGORIES } from '@/lib/categories';
import { formatLabel } from '@/lib/article-utils';
import { EditionDate } from '@/components/public/EditionDate';

const HEADER_CATEGORIES = ARTICLE_CATEGORIES.slice(0, 7);

const SiteHeader = () => {
  return (
    <header className="bg-white dark:bg-zinc-950">
      {/* Top utility bar */}
      <div className="border-b border-zinc-200/80 dark:border-zinc-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 text-xs text-zinc-500 sm:px-6 dark:text-zinc-400">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <EditionDate />
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">
              |
            </span>
            <span className="hidden sm:inline font-medium text-zinc-600 dark:text-zinc-300">
              Daily Digital Edition
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/#advertise"
              className="hidden sm:inline hover:text-orange-600 transition-colors dark:hover:text-orange-400"
            >
              Advertise
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 font-medium text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Masthead */}
      <div className="mx-auto max-w-6xl px-4 py-5 text-center sm:px-6 sm:py-6">
        <Link href="/" className="group inline-flex flex-col items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center overflow-hidden rounded-full shadow-sm transition-transform group-hover:scale-105">
              <Image
                src={icon}
                alt="Surma Punjab"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Surma Punjab
            </span>
          </div>
          <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-orange-700 dark:text-orange-400">
            Independent News · Stories · Perspective
          </span>
        </Link>
      </div>

      {/* Section navigation strip */}
      <div className="sticky top-0 z-20 border-y-2 border-zinc-900 bg-white/95 backdrop-blur dark:border-zinc-700 dark:bg-zinc-950/95">
        <nav
          aria-label="News sections"
          className="mx-auto flex max-w-6xl items-center justify-start sm:justify-center gap-1 overflow-x-auto px-4 py-2 text-xs sm:text-sm font-medium sm:px-6 no-scrollbar"
        >
          <Link
            href="/#latest"
            className="shrink-0 rounded-full px-3 py-1 text-zinc-800 transition-colors hover:bg-orange-50 hover:text-orange-600 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-orange-400"
          >
            Front Page
          </Link>
          {HEADER_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/?category=${category}#latest`}
              className="shrink-0 rounded-full px-3 py-1 text-zinc-600 transition-colors hover:bg-orange-50 hover:text-orange-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-orange-400"
            >
              {formatLabel(category)}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default SiteHeader;
