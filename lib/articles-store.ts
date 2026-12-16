import type { Article as PrismaArticle, Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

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
export type ArticleStatus = 'draft' | 'published';

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ArticleCategory;
  tags: string[];
  author: string;
  content: string;
  coverImage: string;
  publishDate: string;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleInput {
  title: string;
  subtitle?: string;
  category: string;
  tags?: string | string[];
  author: string;
  content: string;
  coverImage?: string;
  publishDate?: string;
  status?: ArticleStatus;
}

export interface ArticleListQuery {
  status?: ArticleStatus;
  category?: string;
  search?: string;
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  return slug || 'article';
}

function normalizeTags(tags: string | string[] | undefined): string[] {
  const values = Array.isArray(tags) ? tags : (tags ?? '').split(',');
  const seen = new Set<string>();
  const result: string[] = [];

  for (const tag of values) {
    const trimmed = tag.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

function isCategory(value: string): value is ArticleCategory {
  return (ARTICLE_CATEGORIES as readonly string[]).includes(value);
}

function isStatus(value: unknown): value is ArticleStatus {
  return value === 'draft' || value === 'published';
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

function parsePublishDate(value: string | undefined, fallback?: Date): Date {
  if (!value) return fallback ?? new Date();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback ?? new Date();
  return parsed;
}

function serializeArticle(article: PrismaArticle): Article {
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    subtitle: article.subtitle,
    category: article.category as ArticleCategory,
    tags: article.tags,
    author: article.author,
    content: article.content,
    coverImage: article.coverImage,
    publishDate: article.publishDate.toISOString().slice(0, 10),
    status: article.status as ArticleStatus,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
  };
}

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  let candidate = base;
  let n = 2;

  while (
    await prisma.article.findFirst({
      where: {
        slug: candidate,
        ...(ignoreId ? { NOT: { id: ignoreId } } : {}),
      },
      select: { id: true },
    })
  ) {
    candidate = `${base}-${n}`;
    n += 1;
  }

  return candidate;
}

export function validateArticleInput(
  body: unknown,
  { partial = false }: { partial?: boolean } = {}
): { data: Partial<ArticleInput>; error?: string } {
  if (!body || typeof body !== 'object') {
    return { data: {}, error: 'Request body must be a JSON object' };
  }

  const input = body as Record<string, unknown>;
  const data: Partial<ArticleInput> = {};

  if (input.title !== undefined) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      return { data: {}, error: 'Title is required' };
    }
    data.title = input.title.trim();
  } else if (!partial) {
    return { data: {}, error: 'Title is required' };
  }

  if (input.subtitle !== undefined) {
    if (typeof input.subtitle !== 'string') {
      return { data: {}, error: 'Subtitle must be a string' };
    }
    data.subtitle = input.subtitle.trim();
  }

  if (input.category !== undefined) {
    if (typeof input.category !== 'string' || !isCategory(input.category)) {
      return {
        data: {},
        error: `Category must be one of: ${ARTICLE_CATEGORIES.join(', ')}`,
      };
    }
    data.category = input.category;
  } else if (!partial) {
    return { data: {}, error: 'Category is required' };
  }

  if (input.tags !== undefined) {
    if (typeof input.tags !== 'string' && !Array.isArray(input.tags)) {
      return { data: {}, error: 'Tags must be a string or an array of strings' };
    }
    data.tags = input.tags as string | string[];
  }

  if (input.author !== undefined) {
    if (typeof input.author !== 'string') {
      return { data: {}, error: 'Author must be a string' };
    }
    data.author = input.author.trim();
  } else if (!partial) {
    data.author = '';
  }

  if (input.content !== undefined) {
    if (typeof input.content !== 'string') {
      return { data: {}, error: 'Content must be a string' };
    }
    data.content = input.content;
  } else if (!partial) {
    data.content = '';
  }

  if (input.coverImage !== undefined) {
    if (typeof input.coverImage !== 'string') {
      return { data: {}, error: 'Cover image must be a string' };
    }
    data.coverImage = input.coverImage.trim();
  }

  if (input.publishDate !== undefined) {
    if (typeof input.publishDate !== 'string') {
      return { data: {}, error: 'Publish date must be a string' };
    }
    const trimmed = input.publishDate.trim();
    if (trimmed && Number.isNaN(new Date(trimmed).getTime())) {
      return { data: {}, error: 'Publish date must be a valid date' };
    }
    data.publishDate = trimmed;
  }

  if (input.status !== undefined) {
    if (!isStatus(input.status)) {
      return { data: {}, error: 'Status must be draft or published' };
    }
    data.status = input.status;
  }

  const nextStatus = data.status ?? (partial ? undefined : 'draft');
  if (!partial && nextStatus === 'published') {
    const author = data.author ?? '';
    const content = data.content ?? '';
    if (!author) {
      return { data: {}, error: 'Author is required to publish' };
    }
    if (!stripHtml(content)) {
      return { data: {}, error: 'Content is required to publish' };
    }
  }

  return { data };
}

export async function listArticles(query: ArticleListQuery = {}): Promise<Article[]> {
  const where: Prisma.ArticleWhereInput = {};

  if (query.status) where.status = query.status;
  if (query.category) where.category = query.category;

  const articles = await prisma.article.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
  });

  let result = articles;

  if (query.search) {
    const term = query.search.toLowerCase();
    result = result.filter((article) => {
      return (
        article.title.toLowerCase().includes(term) ||
        article.subtitle.toLowerCase().includes(term) ||
        article.author.toLowerCase().includes(term) ||
        article.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }

  return result.map(serializeArticle);
}

export async function getArticleById(id: string): Promise<Article | null> {
  const article = await prisma.article.findFirst({
    where: { OR: [{ id }, { slug: id }] },
  });

  return article ? serializeArticle(article) : null;
}

export async function createArticle(input: ArticleInput): Promise<Article> {
  const slug = await uniqueSlug(slugify(input.title));

  const article = await prisma.article.create({
    data: {
      slug,
      title: input.title,
      subtitle: input.subtitle ?? '',
      category: input.category,
      tags: normalizeTags(input.tags),
      author: input.author,
      content: input.content,
      coverImage: input.coverImage ?? '',
      publishDate: parsePublishDate(input.publishDate),
      status: input.status ?? 'draft',
    },
  });

  return serializeArticle(article);
}

export async function updateArticle(
  id: string,
  input: Partial<ArticleInput>
): Promise<Article | null> {
  const current = await prisma.article.findFirst({
    where: { OR: [{ id }, { slug: id }] },
  });
  if (!current) return null;

  const title = input.title ?? current.title;
  const slug = await uniqueSlug(slugify(title), current.id);

  const article = await prisma.article.update({
    where: { id: current.id },
    data: {
      slug,
      title,
      subtitle: input.subtitle ?? current.subtitle,
      category: input.category ?? current.category,
      tags: input.tags !== undefined ? normalizeTags(input.tags) : current.tags,
      author: input.author ?? current.author,
      content: input.content ?? current.content,
      coverImage: input.coverImage ?? current.coverImage,
      publishDate:
        input.publishDate !== undefined
          ? parsePublishDate(input.publishDate, current.publishDate)
          : current.publishDate,
      status: input.status ?? current.status,
    },
  });

  return serializeArticle(article);
}

export async function deleteArticle(id: string): Promise<boolean> {
  const result = await prisma.article.deleteMany({
    where: { OR: [{ id }, { slug: id }] },
  });

  return result.count > 0;
}

export async function getArticleStats() {
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setUTCDate(startOfTomorrow.getUTCDate() + 1);

  const [total, drafts, published, publishedToday] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: 'draft' } }),
    prisma.article.count({ where: { status: 'published' } }),
    prisma.article.count({
      where: {
        status: 'published',
        publishDate: { gte: startOfToday, lt: startOfTomorrow },
      },
    }),
  ]);

  return { total, drafts, published, publishedToday };
}
