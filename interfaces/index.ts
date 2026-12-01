export interface ArticleData {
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