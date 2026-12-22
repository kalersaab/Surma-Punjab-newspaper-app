import { callApi } from '@/utils/apiutils';
import { advertisements } from '@/utils/endpoints/advertisements';
import type {
  AdvertisementFormData,
  AdvertisementListQuery,
  AdvertisementListResponse,
  AdvertisementResponse,
  DeleteAdvertisementResponse,
} from '@/interfaces';

export class AdvertisementService {
  public list = (
    query?: AdvertisementListQuery,
    fetchProps?: RequestInit
  ): Promise<AdvertisementListResponse> =>
    callApi<AdvertisementListResponse>({
      uriEndPoint: advertisements.list.v1,
      query: {
        status: query?.status,
        placement: query?.placement,
        search: query?.search,
        stats: query?.stats ? 'true' : undefined,
      },
      fetchProps,
    });

  public get = (
    id: string,
    fetchProps?: RequestInit
  ): Promise<AdvertisementResponse> =>
    callApi<AdvertisementResponse>({
      uriEndPoint: advertisements.get.v1,
      pathParams: { id },
      fetchProps,
    });

  public create = (
    body: AdvertisementFormData,
    fetchProps?: RequestInit
  ): Promise<AdvertisementResponse> =>
    callApi<AdvertisementResponse>({
      uriEndPoint: advertisements.create.v1,
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public update = (
    id: string,
    body: AdvertisementFormData,
    fetchProps?: RequestInit
  ): Promise<AdvertisementResponse> =>
    callApi<AdvertisementResponse>({
      uriEndPoint: advertisements.update.v1,
      pathParams: { id },
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public patch = (
    id: string,
    body: Partial<AdvertisementFormData>,
    fetchProps?: RequestInit
  ): Promise<AdvertisementResponse> =>
    callApi<AdvertisementResponse>({
      uriEndPoint: advertisements.patch.v1,
      pathParams: { id },
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public remove = (
    id: string,
    fetchProps?: RequestInit
  ): Promise<DeleteAdvertisementResponse> =>
    callApi<DeleteAdvertisementResponse>({
      uriEndPoint: advertisements.remove.v1,
      pathParams: { id },
      fetchProps,
    });
}

export const advertisementService = new AdvertisementService();
