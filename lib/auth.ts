import { NextRequest, NextResponse } from 'next/server';

export interface AuthUser {
  userId: string;
  email: string;
  role: string;
}

export function getAuthUser(request: NextRequest): AuthUser | null {
  const header = request.headers.get('authorization');
  const bearer =
    header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  const cookieToken = request.cookies.get('accessToken')?.value;
  const token = bearer || cookieToken;

  if (!token) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(token, 'base64').toString('utf8')
    ) as Partial<AuthUser>;

    if (!payload.userId || !payload.email || !payload.role) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ success: false, message }, { status: 401 });
}
