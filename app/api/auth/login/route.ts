import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import {
  issueAccessToken,
  issueRefreshToken,
  setAuthCookies,
  type AuthUser,
} from '@/lib/auth';
import { EMAIL_REGEX, normalizeEmail } from '@/lib/auth-validation';

interface LoginRequest {
  email?: string;
  password?: string;
}

interface LoginResponse {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  message?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as LoginRequest | null;
    const email = typeof body?.email === 'string' ? normalizeEmail(body.email) : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json<LoginResponse>(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json<LoginResponse>(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        passwordHash: true,
      },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json<LoginResponse>(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const authUser: AuthUser = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const accessToken = await issueAccessToken(authUser);
    const refreshToken = await issueRefreshToken(authUser);

    const response = NextResponse.json<LoginResponse>(
      {
        success: true,
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      { status: 200 }
    );

    setAuthCookies(response, accessToken, refreshToken);
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json<LoginResponse>(
      { success: false, message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
