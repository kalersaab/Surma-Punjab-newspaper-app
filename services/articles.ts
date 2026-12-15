import { callApi } from "@/utils/apiutils";
import { articles } from "@/utils/endpoints/articles";
import type { Article, ArticleFormData, ArticleStats } from "@/interfaces";

export interface ArticleListResponse {
  success: boolean;
  articles: Article[];
  stats?: ArticleStats;
  message?: string;
}

export interface ArticleResponse {
  success: boolean;
  article?: Article;
  message?: string;
}

export interface DeleteArticleResponse {
  success: boolean;
  message?: string;
}

export class ArticleService {
  public list = (
    query?: {
      status?: Article["status"];
      category?: string;
      search?: string;
      stats?: boolean;
    },
    fetchProps?: RequestInit
  ): Promise<ArticleListResponse> =>
    callApi<ArticleListResponse>({
      uriEndPoint: articles.list.v1,
      query: {
        status: query?.status,
        category: query?.category,
        search: query?.search,
        stats: query?.stats ? "true" : undefined,
      },
      fetchProps,
    });

  public get = (id: string, fetchProps?: RequestInit): Promise<ArticleResponse> =>
    callApi<ArticleResponse>({
      uriEndPoint: articles.get.v1,
      pathParams: { id },
      fetchProps,
    });

  public create = (
    body: ArticleFormData,
    fetchProps?: RequestInit
  ): Promise<ArticleResponse> =>
    callApi<ArticleResponse>({
      uriEndPoint: articles.create.v1,
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public update = (
    id: string,
    body: ArticleFormData,
    fetchProps?: RequestInit
  ): Promise<ArticleResponse> =>
    callApi<ArticleResponse>({
      uriEndPoint: articles.update.v1,
      pathParams: { id },
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public patch = (
    id: string,
    body: Partial<ArticleFormData>,
    fetchProps?: RequestInit
  ): Promise<ArticleResponse> =>
    callApi<ArticleResponse>({
      uriEndPoint: articles.patch.v1,
      pathParams: { id },
      body: body as unknown as Record<string, unknown>,
      fetchProps,
    });

  public remove = (
    id: string,
    fetchProps?: RequestInit
  ): Promise<DeleteArticleResponse> =>
    callApi<DeleteArticleResponse>({
      uriEndPoint: articles.remove.v1,
      pathParams: { id },
      fetchProps,
    });
}

export const articleService = new ArticleService();
