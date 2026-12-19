import { connection, NextRequest, NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import {
  deleteArticle,
  getArticleById,
  updateArticle,
  validateArticleInput,
} from '@/lib/articles-store';

type ArticleRouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: ArticleRouteContext) {
  await connection();

  try {
    const { id } = await context.params;
    const article = await getArticleById(id);

    if (!article) {
      return NextResponse.json(
        { success: false, message: 'Article not found' },
        { status: 404 }
      );
    }

    const user = await getAuthUser(request);
    if (article.status === 'draft' && !user) {
      return unauthorizedResponse();
    }

    return NextResponse.json({ success: true, article });
  } catch (error) {
    console.error('Get article error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load article' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: ArticleRouteContext) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const { data, error } = validateArticleInput(body);
    if (error) {
      return NextResponse.json({ success: false, message: error }, { status: 400 });
    }

    const article = await updateArticle(id, data);
    if (!article) {
      return NextResponse.json(
        { success: false, message: 'Article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, article });
  } catch (error) {
    console.error('Update article error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update article' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: ArticleRouteContext) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const { data, error } = validateArticleInput(body, { partial: true });
    if (error) {
      return NextResponse.json({ success: false, message: error }, { status: 400 });
    }

    const existing = await getArticleById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Article not found' },
        { status: 404 }
      );
    }

    const nextStatus = data.status ?? existing.status;
    if (nextStatus === 'published') {
      const { error: publishError } = validateArticleInput(
        {
          title: data.title ?? existing.title,
          category: data.category ?? existing.category,
          author: data.author ?? existing.author,
          content: data.content ?? existing.content,
          status: 'published',
        },
        { partial: false }
      );
      if (publishError) {
        return NextResponse.json(
          { success: false, message: publishError },
          { status: 400 }
        );
      }
    }

    const article = await updateArticle(id, data);
    return NextResponse.json({ success: true, article });
  } catch (error) {
    console.error('Patch article error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update article' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: ArticleRouteContext) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const deleted = await deleteArticle(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Article deleted' });
  } catch (error) {
    console.error('Delete article error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete article' },
      { status: 500 }
    );
  }
}
