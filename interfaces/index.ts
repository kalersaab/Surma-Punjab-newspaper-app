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