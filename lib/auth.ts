import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

export type UserRole = 'admin' | 'editor' | 'author';

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

type TokenType = 'access' | 'refresh';

const ACCESS_TTL_SECONDS = 15 * 60 * 60;
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const JWT_ALGORITHM = 'HS256';
const JWT_ISSUER = 'newspaper-app';
const JWT_AUDIENCE = 'newspaper-app';

let cachedSecret: Uint8Array | undefined;

function getJwtSecret(): Uint8Array {
  if (cachedSecret) return cachedSecret;

  const secret = process.env.JWT_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET is not set');
    }
    cachedSecret = new TextEncoder().encode(
      'newspaper-app-development-secret-do-not-use-in-production'
    );
    return cachedSecret;
  }

  cachedSecret = new TextEncoder().encode(secret);
  return cachedSecret;
}

function isUserRole(value: unknown): value is UserRole {
  return value === 'admin' || value === 'editor' || value === 'author';
}

async function signToken(
  user: AuthUser,
  tokenType: TokenType,
  ttlSeconds: number
): Promise<string> {
  const issuedAt = Math.floor(Date.now() / 1000);

  return new SignJWT({
    userId: user.userId,
    email: user.email,
    name: user.name,
    role: user.role,
    tokenType,
  })
    .setProtectedHeader({ alg: JWT_ALGORITHM, typ: 'JWT' })
    .setSubject(user.userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + ttlSeconds)
    .setJti(crypto.randomUUID())
    .sign(getJwtSecret());
}

async function verifyToken(
  token: string,
  expectedType: TokenType
): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: [JWT_ALGORITHM],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      clockTolerance: 5,
    });

    if (
      payload.tokenType !== expectedType ||
      typeof payload.userId !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.name !== 'string' ||
      typeof payload.exp !== 'number' ||
      !isUserRole(payload.role)
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function issueAccessToken(user: AuthUser): Promise<string> {
  return signToken(user, 'access', ACCESS_TTL_SECONDS);
}

export function issueRefreshToken(user: AuthUser): Promise<string> {
  return signToken(user, 'refresh', REFRESH_TTL_SECONDS);
}

export async function verifyAccessToken(
  token: string | undefined
): Promise<AuthUser | null> {
  if (!token) return null;
  return verifyToken(token, 'access');
}

export async function getAuthUser(request: NextRequest): Promise<AuthUser | null> {
  const header = request.headers.get('authorization');
  const bearer =
    header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  const cookieToken = request.cookies.get('accessToken')?.value;
  const token = bearer || cookieToken;

  return verifyAccessToken(token);
}

export async function getRefreshUser(
  token: string | undefined
): Promise<AuthUser | null> {
  if (!token) return null;
  return verifyToken(token, 'refresh');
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
    maxAge: ACCESS_TTL_SECONDS,
    path: '/',
  });

  response.cookies.set('refreshToken', refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    maxAge: REFRESH_TTL_SECONDS,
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
