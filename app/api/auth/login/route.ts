import { NextRequest, NextResponse } from 'next/server';

interface LoginRequest {
  email: string;
  password: string;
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

const ADMIN_CREDENTIALS = {
  email: 'admin@newspaper.com',
  password: 'admin123',
  user: {
    id: '1',
    email: 'admin@newspaper.com',
    name: 'Admin User',
    role: 'admin',
  },
};

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email and password are required',
        } as LoginResponse,
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email format',
        } as LoginResponse,
        { status: 400 }
      );
    }

    if (
      email.toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() &&
      password === ADMIN_CREDENTIALS.password
    ) {
      const accessToken = generateToken(ADMIN_CREDENTIALS.user, '15m');
      const refreshToken = generateToken(ADMIN_CREDENTIALS.user, '7d');

      const response = NextResponse.json(
        {
          success: true,
          accessToken,
          refreshToken,
          user: ADMIN_CREDENTIALS.user,
        } as LoginResponse,
        { status: 200 }
      );

      response.cookies.set('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 15, // 15 minutes
        path: '/',
      });

      response.cookies.set('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });

      return response;
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Invalid email or password',
      } as LoginResponse,
      { status: 401 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'An internal server error occurred',
      } as LoginResponse,
      { status: 500 }
    );
  }
}

function generateToken(
  user: { id: string; email: string; role: string },
  expiresIn: string
): string {

  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    iat: Date.now(),
    exp: expiresIn,
  };
  
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}
