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
