import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';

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

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'articles.json');

let writeQueue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(fn, fn);
  writeQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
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

function uniqueSlug(base: string, articles: Article[], ignoreId?: string): string {
  let candidate = base;
  let n = 2;
  while (articles.some((article) => article.slug === candidate && article.id !== ignoreId)) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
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
    data.publishDate = input.publishDate.trim();
  }

  if (input.status !== undefined) {
    if (!isStatus(input.status)) {
      return { data: {}, error: 'Status must be draft or published' };
    }
    data.status = input.status;
  }

  const nextStatus = data.status ?? (partial ? undefined : 'draft');
  if (nextStatus === 'published') {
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

async function ensureStore(): Promise<Article[]> {
  await mkdir(DATA_DIR, { recursive: true });

  try {
    const raw = await readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as Article[];
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') {
      await writeFile(DATA_FILE, '[]', 'utf8');
      return [];
    }
    throw error;
  }
}

async function persist(articles: Article[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(articles, null, 2), 'utf8');
}

function toArticle(input: ArticleInput, existing: Article[] = [], current?: Article): Article {
  const now = new Date().toISOString();
  const title = input.title;
  const slug = uniqueSlug(slugify(title), existing, current?.id);
  const publishDate =
    input.publishDate ||
    current?.publishDate ||
    now.slice(0, 10);

  return {
    id: current?.id ?? crypto.randomUUID(),
    slug,
    title,
    subtitle: input.subtitle ?? current?.subtitle ?? '',
    category: (input.category as ArticleCategory) ?? current?.category ?? 'general',
    tags: normalizeTags(input.tags ?? current?.tags),
    author: input.author ?? current?.author ?? '',
    content: input.content ?? current?.content ?? '',
    coverImage: input.coverImage ?? current?.coverImage ?? '',
    publishDate,
    status: input.status ?? current?.status ?? 'draft',
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
  };
}

export function listArticles(query: ArticleListQuery = {}): Promise<Article[]> {
  return withLock(async () => {
    let articles = await ensureStore();

    if (query.status) {
      articles = articles.filter((article) => article.status === query.status);
    }
    if (query.category) {
      articles = articles.filter((article) => article.category === query.category);
    }
    if (query.search) {
      const term = query.search.toLowerCase();
      articles = articles.filter((article) => {
        return (
          article.title.toLowerCase().includes(term) ||
          article.subtitle.toLowerCase().includes(term) ||
          article.author.toLowerCase().includes(term) ||
          article.tags.some((tag) => tag.toLowerCase().includes(term))
        );
      });
    }

    return articles.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  });
}

export function getArticleById(id: string): Promise<Article | null> {
  return withLock(async () => {
    const articles = await ensureStore();
    return articles.find((article) => article.id === id || article.slug === id) ?? null;
  });
}

export function createArticle(input: ArticleInput): Promise<Article> {
  return withLock(async () => {
    const articles = await ensureStore();
    const article = toArticle(input, articles);
    articles.push(article);
    await persist(articles);
    return article;
  });
}

export function updateArticle(
  id: string,
  input: Partial<ArticleInput>
): Promise<Article | null> {
  return withLock(async () => {
    const articles = await ensureStore();
    const index = articles.findIndex(
      (article) => article.id === id || article.slug === id
    );
    if (index === -1) return null;

    const current = articles[index];
    const merged: ArticleInput = {
      title: input.title ?? current.title,
      subtitle: input.subtitle ?? current.subtitle,
      category: input.category ?? current.category,
      tags: input.tags ?? current.tags,
      author: input.author ?? current.author,
      content: input.content ?? current.content,
      coverImage: input.coverImage ?? current.coverImage,
      publishDate: input.publishDate ?? current.publishDate,
      status: input.status ?? current.status,
    };

    const updated = toArticle(merged, articles, current);
    articles[index] = updated;
    await persist(articles);
    return updated;
  });
}

export function deleteArticle(id: string): Promise<boolean> {
  return withLock(async () => {
    const articles = await ensureStore();
    const next = articles.filter(
      (article) => article.id !== id && article.slug !== id
    );
    if (next.length === articles.length) return false;
    await persist(next);
    return true;
  });
}

export async function getArticleStats() {
  const articles = await listArticles();
  const today = new Date().toISOString().slice(0, 10);

  return {
    total: articles.length,
    drafts: articles.filter((article) => article.status === 'draft').length,
    published: articles.filter((article) => article.status === 'published').length,
    publishedToday: articles.filter(
      (article) => article.status === 'published' && article.publishDate === today
    ).length,
  };
}
