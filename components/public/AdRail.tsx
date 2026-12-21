'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ExternalLink, Megaphone } from 'lucide-react';
import type { Ad, AdPosition } from '@/interfaces';

interface AdRailProps {
  ads: Ad[];
  position: AdPosition;
}

const AdCard = ({ ad }: { ad: Ad }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(ad.image) && !imageFailed;
  const isExternalLink = /^https?:\/\//i.test(ad.url);

  const content = (
    <>
      <div className="relative h-52 overflow-hidden bg-orange-100 dark:bg-zinc-700">
        {showImage ? (
          <Image
            src={ad.image}
            alt={ad.title}
            fill
            unoptimized
            sizes="300px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50 dark:from-zinc-800 dark:to-zinc-900">
            <Megaphone className="h-10 w-10 text-orange-300 dark:text-zinc-600" />
          </div>
        )}
      </div>

      <div className="p-4">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
          Sponsored
        </span>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
          {ad.title}
        </h3>
        {ad.url && (
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Learn more
            <ExternalLink className="h-3 w-3" />
          </span>
        )}
      </div>
    </>
  );

  const cardClassName =
    'group block overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900';

  if (!ad.url) {
    return <article className={cardClassName}>{content}</article>;
  }

  return (
    <a
      href={ad.url}
      target={isExternalLink ? '_blank' : undefined}
      rel={isExternalLink ? 'noopener noreferrer sponsored' : undefined}
      className={cardClassName}
    >
      {content}
    </a>
  );
};

const AdRail = ({ ads, position }: AdRailProps) => {
  if (ads.length === 0) return null;

  return (
    <aside
      aria-label={`${position === 'left' ? 'Left' : 'Right'} column advertisements`}
      className="space-y-3"
    >
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
        Sponsored
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {ads.map((ad) => (
        <AdCard key={ad.id} ad={ad} />
      ))}
    </aside>
  );
};

export default AdRail;
