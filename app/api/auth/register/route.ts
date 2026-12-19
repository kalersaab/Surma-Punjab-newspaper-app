import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import {
  issueAccessToken,
  issueRefreshToken,
  setAuthCookies,
  type AuthUser,
} from '@/lib/auth';
import {
  EMAIL_REGEX,
  normalizeEmail,
  validatePassword,
} from '@/lib/auth-validation';

interface RegisterRequest {
  name?: string;
  email?: string;
  password?: string;
}

interface RegisterResponse {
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
    const body = (await request.json().catch(() => null)) as RegisterRequest | null;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? normalizeEmail(body.email) : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!name || !email || !password) {
      return NextResponse.json<RegisterResponse>(
        { success: false, message: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    if (name.length < 2) {
      return NextResponse.json<RegisterResponse>(
        { success: false, message: 'Name must be at least 2 characters' },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json<RegisterResponse>(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return NextResponse.json<RegisterResponse>(
        { success: false, message: passwordError },
        { status: 400 }
      );
    }

    const passwordHash = hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        // First account becomes admin for bootstrap convenience.
        role: (await prisma.user.count()) === 0 ? 'admin' : 'author',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    const authUser: AuthUser = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const accessToken = await issueAccessToken(authUser);
    const refreshToken = await issueRefreshToken(authUser);

    const response = NextResponse.json<RegisterResponse>(
      {
        success: true,
        accessToken,
        refreshToken,
        user,
      },
      { status: 201 }
    );

    setAuthCookies(response, accessToken, refreshToken);
    return response;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return NextResponse.json<RegisterResponse>(
        { success: false, message: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    console.error('Register error:', error);
    return NextResponse.json<RegisterResponse>(
      { success: false, message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
