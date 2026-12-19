import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { clearAuthCookies, verifyAccessToken } from '@/lib/auth';

const AUTH_PAGES = new Set(['/admin/login', '/admin/signup']);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('accessToken')?.value;
  const user = await verifyAccessToken(token);

  if (AUTH_PAGES.has(pathname)) {
    if (user) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }

    if (token) {
      const response = NextResponse.next();
      clearAuthCookies(response);
      return response;
    }

    return NextResponse.next();
  }

  if (!user) {
    const response = NextResponse.redirect(
      new URL('/admin/login', request.url)
    );
    if (token) {
      clearAuthCookies(response);
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
