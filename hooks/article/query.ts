'use client';

import { useQuery } from '@tanstack/react-query';
import { articleService } from '@/services/articles';
import type { ArticleListQuery } from '@/interfaces';

export const articleKeys = {
  all: ['articles'] as const,
  list: (query?: ArticleListQuery) => ['articles', query ?? {}] as const,
  detail: (id: string | null) => ['article', id] as const,
};

export const useArticles = (
  query?: ArticleListQuery,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: articleKeys.list(query),
    queryFn: () => articleService.list(query),
    enabled: options?.enabled ?? true,
  });
}

export const useArticle = (
  id: string | null,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: articleKeys.detail(id),
    queryFn: () => articleService.get(id!),
    enabled: (options?.enabled ?? true) && Boolean(id),
  });
}
