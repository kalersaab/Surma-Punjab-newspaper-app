import { NextRequest, NextResponse } from 'next/server';

export type UserRole = 'admin' | 'editor' | 'author';

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

interface TokenPayload extends AuthUser {
  iat: number;
  exp: number;
}

const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function encodePayload(payload: TokenPayload): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

function decodePayload(token: string): TokenPayload | null {
  try {
    const json = Buffer.from(token, 'base64url').toString('utf8');
    const parsed = JSON.parse(json) as Partial<TokenPayload>;
    if (
      typeof parsed.userId !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.role !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (!['admin', 'editor', 'author'].includes(parsed.role)) return null;
    if (Date.now() > parsed.exp) return null;

    return {
      userId: parsed.userId,
      email: parsed.email,
      name: parsed.name,
      role: parsed.role as UserRole,
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function issueAccessToken(user: AuthUser): string {
  const now = Date.now();
  return encodePayload({ ...user, iat: now, exp: now + ACCESS_TTL_MS });
}

export function issueRefreshToken(user: AuthUser): string {
  const now = Date.now();
  return encodePayload({ ...user, iat: now, exp: now + REFRESH_TTL_MS });
}

export function getAuthUser(request: NextRequest): AuthUser | null {
  const header = request.headers.get('authorization');
  const bearer =
    header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  const cookieToken = request.cookies.get('accessToken')?.value;
  const token = bearer || cookieToken;

  if (!token) return null;
  const payload = decodePayload(token);
  if (!payload) return null;

  return {
    userId: payload.userId,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  };
}

export function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string
): void {
  const secure = process.env.NODE_ENV === 'production';

  response.cookies.set('accessToken', accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    maxAge: ACCESS_TTL_MS / 1000,
    path: '/',
  });

  response.cookies.set('refreshToken', refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    maxAge: REFRESH_TTL_MS / 1000,
    path: '/',
  });
}

export function clearAuthCookies(response: NextResponse): void {
  const secure = process.env.NODE_ENV === 'production';
  response.cookies.set('accessToken', '', {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });
  response.cookies.set('refreshToken', '', {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ success: false, message }, { status: 401 });
}
