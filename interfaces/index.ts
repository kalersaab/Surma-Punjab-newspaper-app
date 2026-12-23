export interface ArticleData {
  id?: string;
  slug?: string;
  title: string;
  subtitle: string;
  category: string;
  tags: string;
  author: string;
  content: string;
  coverImage: string;
  publishDate: string;
  status: 'draft' | 'published';
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  tags: string[];
  author: string;
  content: string;
  coverImage: string;
  publishDate: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export type ArticleFormData = Omit<
  Article,
  'id' | 'slug' | 'createdAt' | 'updatedAt' | 'tags'
> & {
  tags: string | string[];
};

export interface ArticleStats {
  total: number;
  drafts: number;
  published: number;
  publishedToday: number;
}

export interface ArticleListQuery {
  status?: Article['status'];
  category?: string;
  search?: string;
  stats?: boolean;
}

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

export interface UpdateArticlePayload {
  id: string;
  data: ArticleFormData;
}

export interface LoginCredentials extends Record<string, unknown> {
  email: string;
  password: string;
}

export interface RegisterPayload extends Record<string, unknown> {
  name: string;
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
  message?: string;
}

export interface MeResponse {
  success: boolean;
  user?: AuthUser & { createdAt?: string };
  message?: string;
}

export type AdPosition = 'left' | 'right';

export interface Ad {
  id: string;
  title: string;
  image: string;
  url: string;
  position: AdPosition;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdFormData {
  title: string;
  image: string;
  url: string;
  position: AdPosition;
  active: boolean;
}

export interface AdListQuery {
  position?: AdPosition;
  active?: boolean;
}

export interface AdListResponse {
  success: boolean;
  ads: Ad[];
  message?: string;
}

export interface AdResponse {
  success: boolean;
  ad?: Ad;
  message?: string;
}

export interface DeleteAdResponse {
  success: boolean;
  message?: string;
}

export interface UpdateAdPayload {
  id: string;
  data: AdFormData;
}

export interface PublicationSettings {
  siteName: string;
  tagline: string;
  defaultAuthor: string;
}

export type AdPlacement =
  | 'header_banner'
  | 'sidebar'
  | 'in_article'
  | 'footer_banner'
  | 'popup';

export type AdStatus = 'draft' | 'active' | 'paused';

export interface Advertisement {
  id: string;
  title: string;
  advertiser: string;
  description: string;
  imageUrl: string;
  targetUrl: string;
  placement: AdPlacement;
  status: AdStatus;
  priority: number;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdvertisementFormData {
  title: string;
  advertiser: string;
  description: string;
  imageUrl: string;
  targetUrl: string;
  placement: AdPlacement;
  status: AdStatus;
  priority: number;
  startDate: string;
  endDate: string;
}

export interface AdvertisementStats {
  total: number;
  active: number;
  draft: number;
  paused: number;
}

export interface AdvertisementListQuery {
  status?: AdStatus;
  placement?: AdPlacement;
  search?: string;
  stats?: boolean;
}

export interface AdvertisementListResponse {
  success: boolean;
  advertisements: Advertisement[];
  stats?: AdvertisementStats;
  message?: string;
}

export interface AdvertisementResponse {
  success: boolean;
  advertisement?: Advertisement;
  message?: string;
}

export interface DeleteAdvertisementResponse {
  success: boolean;
  message?: string;
}

export interface UpdateAdvertisementPayload {
  id: string;
  data: AdvertisementFormData;
}

export interface PatchAdvertisementPayload {
  id: string;
  data: Partial<AdvertisementFormData>;
}
