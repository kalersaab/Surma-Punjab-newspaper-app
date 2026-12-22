'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

export const EditionDate = () => {
  const formatted = useSyncExternalStore(
    emptySubscribe,
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    () => ''
  );

  if (!formatted) {
    return <span className="inline-block h-3.5 w-32" aria-hidden="true" />;
  }

  return <span>{formatted}</span>;
};

export const CurrentYear = () => {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => String(new Date().getFullYear()),
    () => '2026'
  );

  return <>{year}</>;
};
