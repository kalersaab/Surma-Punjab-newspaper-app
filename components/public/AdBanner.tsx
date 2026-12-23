'use client';

import { useState } from 'react';
import { ArrowUpRight, Megaphone } from 'lucide-react';
import type { Advertisement } from '@/interfaces';

type AdVariant = 'header_banner' | 'sidebar' | 'in_article' | 'footer_banner';

interface AdBannerProps {
  ad: Advertisement;
  variant: AdVariant;
}

const AdWrapper = ({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className: string;
}) => {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className={className}
      >
        {children}
      </a>
    );
  }

  return <div className={className}>{children}</div>;
};

export const AdBanner = ({ ad, variant }: AdBannerProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(ad.imageUrl) && !imageFailed;

  if (variant === 'header_banner' || variant === 'footer_banner') {
    return (
      <div className="w-full">
        <div className="mb-1.5 flex items-center justify-between px-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">
            Advertisement
          </span>
          {ad.advertiser && (
            <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
              {ad.advertiser}
            </span>
          )}
        </div>
        <AdWrapper
          href={ad.targetUrl}
          className="group relative flex flex-col sm:flex-row items-stretch overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-sm transition-all hover:border-orange-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-orange-700"
        >
          {showImage ? (
            <div className="relative h-28 sm:h-24 sm:w-56 md:w-72 shrink-0 overflow-hidden bg-zinc-100 dark:bg-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ad.imageUrl}
                alt={ad.title}
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          ) : (
            <div className="hidden sm:flex sm:w-20 shrink-0 items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 dark:from-zinc-800 dark:to-zinc-900">
              <Megaphone className="h-6 w-6 text-orange-500 dark:text-orange-400" />
            </div>
          )}

          <div className="flex flex-1 flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
            <div className="min-w-0">
              <h3 className="font-serif text-lg font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
                {ad.title}
              </h3>
              {ad.description && (
                <p className="mt-0.5 line-clamp-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {ad.description}
                </p>
              )}
            </div>

            {ad.targetUrl && (
              <span className="inline-flex shrink-0 items-center gap-1 self-start sm:self-center rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors group-hover:bg-orange-600 dark:bg-zinc-100 dark:text-zinc-900 dark:group-hover:bg-orange-500 dark:group-hover:text-white">
                Learn more
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </AdWrapper>
      </div>
    );
  }

  if (variant === 'in_article') {
    return (
      <div className="my-8 rounded-2xl border border-orange-200/70 bg-gradient-to-r from-orange-50/70 via-white to-amber-50/50 p-4 sm:p-5 dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/70">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-700/80 dark:text-orange-400">
            Sponsored
            {ad.advertiser && (
              <span className="font-normal normal-case tracking-normal text-zinc-500 dark:text-zinc-400">
                · {ad.advertiser}
              </span>
            )}
          </span>
        </div>

        <AdWrapper
          href={ad.targetUrl}
          className="group flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
        >
          {showImage && (
            <div className="relative h-40 sm:h-28 sm:w-44 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ad.imageUrl}
                alt={ad.title}
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="font-serif text-xl font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
              {ad.title}
            </h3>
            {ad.description && (
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {ad.description}
              </p>
            )}
            {ad.targetUrl && (
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 transition-colors group-hover:text-orange-700 dark:text-orange-400 dark:group-hover:text-orange-300">
                Visit sponsor
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </AdWrapper>
      </div>
    );
  }

  // sidebar variant
  return (
    <AdWrapper
      href={ad.targetUrl}
      className="group block overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-sm transition-all hover:border-orange-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-orange-700"
    >
      {showImage ? (
        <div className="relative h-44 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ad.imageUrl}
            alt={ad.title}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-zinc-900/75 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            Sponsored
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between border-b border-zinc-100 bg-orange-50/70 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-800/70">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400">
            Sponsored
          </span>
          <Megaphone className="h-3.5 w-3.5 text-orange-500 dark:text-orange-400" />
        </div>
      )}

      <div className="p-4">
        {ad.advertiser && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            {ad.advertiser}
          </p>
        )}
        <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
          {ad.title}
        </h3>
        {ad.description && (
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {ad.description}
          </p>
        )}
        {ad.targetUrl && (
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
            Learn more
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        )}
      </div>
    </AdWrapper>
  );
};

export const AdHousePlaceholder = ({
  variant = 'sidebar',
}: {
  variant?: 'sidebar' | 'banner';
}) => {
  if (variant === 'banner') {
    return (
      <div
        id="advertise"
        className="rounded-2xl border border-dashed border-orange-300/80 bg-gradient-to-r from-orange-50/80 via-[#faf9f6] to-amber-50/80 px-6 py-6 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dark:border-zinc-700 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/80"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-700 dark:text-orange-400">
              Partner With Us
            </p>
            <h3 className="mt-0.5 font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Advertise on Surma Punjab
            </h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Reach engaged daily readers with banner, sidebar, and sponsored story placements.
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center self-start sm:self-center rounded-full border border-orange-300 bg-white px-4 py-2 text-xs font-semibold text-orange-700 dark:border-orange-700/60 dark:bg-zinc-900 dark:text-orange-400">
          Ad Space Available
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-orange-300/80 bg-gradient-to-b from-orange-50/70 to-amber-50/40 p-5 text-center dark:border-zinc-700 dark:from-zinc-900 dark:to-zinc-900/60">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
        <Megaphone className="h-5 w-5" />
      </div>
      <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-700 dark:text-orange-400">
        Advertisement
      </p>
      <h3 className="mt-1 font-serif text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Your Brand Here
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        Feature your business to Surma Punjab readers across web and mobile.
      </p>
    </div>
  );
};
