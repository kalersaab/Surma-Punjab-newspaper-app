import { connection, NextRequest, NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  await connection();

  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return unauthorizedResponse();

    const user = await prisma.user.findUnique({
      where: { id: authUser.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) return unauthorizedResponse();

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Me error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load user' },
      { status: 500 }
    );
  }
}
