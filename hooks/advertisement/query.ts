'use client';

import { useQuery } from '@tanstack/react-query';
import { advertisementService } from '@/services/advertisements';
import type { AdvertisementListQuery } from '@/interfaces';

export const advertisementKeys = {
  all: ['advertisements'] as const,
  list: (query?: AdvertisementListQuery) =>
    ['advertisements', query ?? {}] as const,
  detail: (id: string | null) => ['advertisement', id] as const,
};

export const useAdvertisements = (
  query?: AdvertisementListQuery,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: advertisementKeys.list(query),
    queryFn: () => advertisementService.list(query),
    enabled: options?.enabled ?? true,
  });
};

export const useAdvertisement = (
  id: string | null,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: advertisementKeys.detail(id),
    queryFn: () => advertisementService.get(id!),
    enabled: (options?.enabled ?? true) && Boolean(id),
  });
};
