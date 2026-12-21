'use client';

import { useQuery } from '@tanstack/react-query';
import { adService } from '@/services/ads';
import type { AdListQuery } from '@/interfaces';

export const adKeys = {
  all: ['ads'] as const,
  list: (query?: AdListQuery) => ['ads', query ?? {}] as const,
  detail: (id: string | null) => ['ad', id] as const,
};

export const useAds = (
  query?: AdListQuery,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: adKeys.list(query),
    queryFn: () => adService.list(query),
    enabled: options?.enabled ?? true,
  });
};

export const useAd = (
  id: string | null,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: adKeys.detail(id),
    queryFn: () => adService.get(id!),
    enabled: (options?.enabled ?? true) && Boolean(id),
  });
};
