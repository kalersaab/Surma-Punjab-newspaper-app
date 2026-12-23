'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { advertisementService } from '@/services/advertisements';
import { advertisementKeys } from '@/hooks/advertisement/query';
import type {
  AdvertisementFormData,
  AdvertisementResponse,
  DeleteAdvertisementResponse,
  PatchAdvertisementPayload,
  UpdateAdvertisementPayload,
} from '@/interfaces';

const requireAdvertisement = (
  response: AdvertisementResponse
): AdvertisementResponse => {
  if (!response.advertisement) {
    throw new Error(response.message || 'Failed to save advertisement');
  }
  return response;
};

export const useCreateAdvertisement = () => {
  const queryClient = useQueryClient();

  return useMutation<AdvertisementResponse, Error, AdvertisementFormData>({
    mutationFn: async (payload) =>
      requireAdvertisement(await advertisementService.create(payload)),
    onSuccess: async (response) => {
      if (response.advertisement) {
        queryClient.setQueryData(
          advertisementKeys.detail(response.advertisement.id),
          response
        );
      }
      await queryClient.invalidateQueries({ queryKey: advertisementKeys.all });
    },
  });
};

export const useUpdateAdvertisement = () => {
  const queryClient = useQueryClient();

  return useMutation<AdvertisementResponse, Error, UpdateAdvertisementPayload>({
    mutationFn: async ({ id, data }) =>
      requireAdvertisement(await advertisementService.update(id, data)),
    onSuccess: async (response, { id }) => {
      queryClient.setQueryData(advertisementKeys.detail(id), response);
      await queryClient.invalidateQueries({ queryKey: advertisementKeys.all });
    },
  });
};

export const usePatchAdvertisement = () => {
  const queryClient = useQueryClient();

  return useMutation<AdvertisementResponse, Error, PatchAdvertisementPayload>({
    mutationFn: async ({ id, data }) =>
      requireAdvertisement(await advertisementService.patch(id, data)),
    onSuccess: async (response, { id }) => {
      queryClient.setQueryData(advertisementKeys.detail(id), response);
      await queryClient.invalidateQueries({ queryKey: advertisementKeys.all });
    },
  });
};

export const useDeleteAdvertisement = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteAdvertisementResponse, Error, string>({
    mutationFn: (id) => advertisementService.remove(id),
    onSuccess: async (_response, id) => {
      queryClient.removeQueries({ queryKey: advertisementKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: advertisementKeys.all });
    },
  });
};
