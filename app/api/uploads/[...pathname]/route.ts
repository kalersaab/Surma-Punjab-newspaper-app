import { NextRequest, NextResponse } from 'next/server';
import { get } from '@vercel/blob';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ pathname: string[] }> }
) {
  try {
    const { pathname } = await params;
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    const result = await get(pathname.join('/'), {
      access: 'private',
      ...(token ? { token } : {}),
    });

    if (!result || result.statusCode !== 200 || !result.stream) {
      return NextResponse.json(
        { success: false, message: 'Image not found' },
        { status: 404 }
      );
    }

    return new NextResponse(result.stream, {
      headers: {
        'Content-Type': result.blob.contentType ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Fetch uploaded image error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load image' },
      { status: 500 }
    );
  }
}
