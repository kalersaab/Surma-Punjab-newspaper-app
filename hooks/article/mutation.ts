'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { articleService } from '@/services/articles';
import { articleKeys } from '@/hooks/article/query';
import type {
  ArticleFormData,
  ArticleResponse,
  DeleteArticleResponse,
  UpdateArticlePayload,
} from '@/interfaces';

const requireArticle = async (
  response: ArticleResponse
): Promise<ArticleResponse> => {
  if (!response.article) {
    throw new Error(response.message || 'Failed to save article');
  }
  return response;
}

export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation<ArticleResponse, Error, ArticleFormData>({
    mutationFn: async (payload) =>
      requireArticle(await articleService.create(payload)),
    onSuccess: async (response) => {
      if (response.article) {
        queryClient.setQueryData(
          articleKeys.detail(response.article.id),
          response
        );
      }
      await queryClient.invalidateQueries({ queryKey: articleKeys.all });
    },
  });
}

export const useUpdateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation<ArticleResponse, Error, UpdateArticlePayload>({
    mutationFn: async ({ id, data }) =>
      requireArticle(await articleService.update(id, data)),
    onSuccess: async (response, { id }) => {
      queryClient.setQueryData(articleKeys.detail(id), response);
      await queryClient.invalidateQueries({ queryKey: articleKeys.all });
    },
  });
}

export const useDeleteArticle = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteArticleResponse, Error, string>({
    mutationFn: (id) => articleService.remove(id),
    onSuccess: async (_response, id) => {
      queryClient.removeQueries({ queryKey: articleKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: articleKeys.all });
    },
  });
}
