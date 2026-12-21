import { callApi } from '@/utils/apiutils';
import { ads } from '@/utils/endpoints/ads';
import type {
  AdFormData,
  AdListResponse,
  AdListQuery,
  AdResponse,
  DeleteAdResponse,
} from '@/interfaces';

export class AdService {
  public list = (
    query?: AdListQuery,
    fetchProps?: RequestInit
  ): Promise<AdListResponse> =>
    callApi<AdListResponse>({
      uriEndPoint: ads.list.v1,
      query: {
        position: query?.position,
        active:
          query?.active !== undefined ? String(query.active) : undefined,
      },
      fetchProps,
    });

  public get = (id: string, fetchProps?: RequestInit): Promise<AdResponse> =>
    callApi<AdResponse>({
      uriEndPoint: ads.get.v1,
      pathParams: { id },
      fetchProps,
    });

  public create = (
    body: AdFormData,
    fetchProps?: RequestInit
  ): Promise<AdResponse> =>
    callApi<AdResponse>({
      uriEndPoint: ads.create.v1,
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public update = (
    id: string,
    body: AdFormData,
    fetchProps?: RequestInit
  ): Promise<AdResponse> =>
    callApi<AdResponse>({
      uriEndPoint: ads.update.v1,
      pathParams: { id },
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public patch = (
    id: string,
    body: Partial<AdFormData>,
    fetchProps?: RequestInit
  ): Promise<AdResponse> =>
    callApi<AdResponse>({
      uriEndPoint: ads.patch.v1,
      pathParams: { id },
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public remove = (
    id: string,
    fetchProps?: RequestInit
  ): Promise<DeleteAdResponse> =>
    callApi<DeleteAdResponse>({
      uriEndPoint: ads.remove.v1,
      pathParams: { id },
      fetchProps,
    });
}

export const adService = new AdService();
