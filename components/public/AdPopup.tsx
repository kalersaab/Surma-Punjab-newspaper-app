'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Advertisement } from '@/interfaces';

interface AdPopupProps {
  ad?: Advertisement;
}

export const AdPopup = ({ ad }: AdPopupProps) => {
  const [visible, setVisible] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
    if (!ad) return;
    try {
      window.sessionStorage.setItem(`sp_popup_dismissed_${ad.id}`, '1');
    } catch {
      // Ignore storage errors.
    }
  }, [ad]);

  useEffect(() => {
    if (!ad) return;

    const storageKey = `sp_popup_dismissed_${ad.id}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) return;
    } catch {
      // Ignore storage access errors.
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [ad]);

  useEffect(() => {
    if (!visible) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismiss();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, dismiss]);

  if (!ad || !visible) return null;

  return (
    <aside
      role="dialog"
      aria-label={`Sponsored: ${ad.title}`}
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
    >
      <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-2 dark:border-zinc-800">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
          Sponsored{ad.advertiser ? ` · ${ad.advertiser}` : ''}
        </span>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close advertisement"
          className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {ad.imageUrl && !imageFailed && (
        <div className="relative h-40 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ad.imageUrl}
            alt={ad.title}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="p-4">
        <h3 className="font-serif text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
          {ad.title}
        </h3>
        {ad.description && (
          <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
            {ad.description}
          </p>
        )}
        {ad.targetUrl && (
          <a
            href={ad.targetUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={dismiss}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Learn more
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </aside>
  );
};
