'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adService } from '@/services/ads';
import { adKeys } from '@/hooks/ad/query';
import type {
  AdFormData,
  AdResponse,
  DeleteAdResponse,
  UpdateAdPayload,
} from '@/interfaces';

const requireAd = async (response: AdResponse): Promise<AdResponse> => {
  if (!response.ad) {
    throw new Error(response.message || 'Failed to save ad');
  }
  return response;
};

export const useCreateAd = () => {
  const queryClient = useQueryClient();

  return useMutation<AdResponse, Error, AdFormData>({
    mutationFn: async (payload) => requireAd(await adService.create(payload)),
    onSuccess: async (response) => {
      if (response.ad) {
        queryClient.setQueryData(adKeys.detail(response.ad.id), response);
      }
      await queryClient.invalidateQueries({ queryKey: adKeys.all });
    },
  });
};

export const useUpdateAd = () => {
  const queryClient = useQueryClient();

  return useMutation<AdResponse, Error, UpdateAdPayload>({
    mutationFn: async ({ id, data }) =>
      requireAd(await adService.update(id, data)),
    onSuccess: async (response, { id }) => {
      queryClient.setQueryData(adKeys.detail(id), response);
      await queryClient.invalidateQueries({ queryKey: adKeys.all });
    },
  });
};

export const useDeleteAd = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteAdResponse, Error, string>({
    mutationFn: (id) => adService.remove(id),
    onSuccess: async (_response, id) => {
      queryClient.removeQueries({ queryKey: adKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: adKeys.all });
    },
  });
};
