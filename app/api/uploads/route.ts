import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const formData = await request.formData().catch(() => null);
    const file = formData?.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'Image file is required' },
        { status: 400 }
      );
    }

    const extension = MIME_TO_EXTENSION[file.type];
    if (!extension) {
      return NextResponse.json(
        { success: false, message: 'Please upload a PNG, JPG, GIF or WebP image' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: 'Image must be smaller than 5 MB' },
        { status: 400 }
      );
    }

    const access = process.env.BLOB_ACCESS === 'private' ? 'private' : 'public';
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    const pathname = `covers/${randomUUID()}.${extension}`;

    const blob = await put(pathname, file, {
      access,
      addRandomSuffix: false,
      contentType: file.type,
      ...(token ? { token } : {}),
    });

    return NextResponse.json({
      success: true,
      url: access === 'private' ? `/api/uploads/${blob.pathname}` : blob.url,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to upload image' },
      { status: 500 }
    );
  }
}
