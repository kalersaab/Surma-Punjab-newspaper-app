import { connection, NextRequest, NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import {
  createArticle,
  getArticleStats,
  listArticles,
  validateArticleInput,
  type ArticleStatus,
} from '@/lib/articles-store';

export async function GET(request: NextRequest) {
  await connection();

  try {
    const user = await getAuthUser(request);
    const hasInvalidCredentials =
      !user &&
      Boolean(
        request.headers.get('authorization') ||
          request.cookies.get('accessToken')?.value
      );
    if (hasInvalidCredentials) {
      return unauthorizedResponse('Session expired. Please sign in again.');
    }

    const { searchParams } = request.nextUrl;
    const statusParam = searchParams.get('status');
    const category = searchParams.get('category') ?? undefined;
    const search = searchParams.get('search') ?? undefined;
    const includeStats = searchParams.get('stats') === 'true';

    let status: ArticleStatus | undefined;
    if (statusParam === 'draft' || statusParam === 'published') {
      status = statusParam;
    }

    if (!user) {
      if (status === 'draft') {
        return unauthorizedResponse();
      }
      status = 'published';
    }

    const articles = await listArticles({ status, category, search });
    const payload: Record<string, unknown> = {
      success: true,
      articles,
    };

    if (includeStats && user) {
      payload.stats = await getArticleStats();
    }

    return NextResponse.json(payload);
  } catch (error) {
    console.error('List articles error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load articles' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const body = await request.json().catch(() => null);
    const { data, error } = validateArticleInput(body);
    if (error) {
      return NextResponse.json({ success: false, message: error }, { status: 400 });
    }

    const article = await createArticle({
      title: data.title!,
      subtitle: data.subtitle,
      category: data.category!,
      tags: data.tags,
      author: data.author ?? '',
      content: data.content ?? '',
      coverImage: data.coverImage,
      publishDate: data.publishDate,
      status: data.status ?? 'draft',
    });

    return NextResponse.json({ success: true, article }, { status: 201 });
  } catch (error) {
    console.error('Create article error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create article' },
      { status: 500 }
    );
  }
}
