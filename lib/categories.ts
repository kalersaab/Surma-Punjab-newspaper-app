export const ARTICLE_CATEGORIES = [
  'general',
  'politics',
  'business',
  'technology',
  'sports',
  'entertainment',
  'health',
  'science',
  'world',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];
