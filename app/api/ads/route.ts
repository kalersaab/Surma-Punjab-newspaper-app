import { connection, NextRequest, NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import {
  createAd,
  listAds,
  validateAdInput,
  type AdPosition,
} from '@/lib/ads-store';

export async function GET(request: NextRequest) {
  await connection();

  try {
    const user = await getAuthUser(request);
    const { searchParams } = request.nextUrl;
    const positionParam = searchParams.get('position');
    const activeParam = searchParams.get('active');

    let position: AdPosition | undefined;
    if (positionParam) {
      if (positionParam !== 'left' && positionParam !== 'right') {
        return NextResponse.json(
          { success: false, message: 'Position must be left or right' },
          { status: 400 }
        );
      }
      position = positionParam;
    }

    let active: boolean | undefined;
    if (user && (activeParam === 'true' || activeParam === 'false')) {
      active = activeParam === 'true';
    } else if (!user) {
      active = true;
    }

    const ads = await listAds({ position, active });
    return NextResponse.json({ success: true, ads });
  } catch (error) {
    console.error('List ads error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load ads' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const body = await request.json().catch(() => null);
    const { data, error } = validateAdInput(body);
    if (error) {
      return NextResponse.json({ success: false, message: error }, { status: 400 });
    }

    const ad = await createAd({
      title: data.title!,
      image: data.image,
      url: data.url,
      position: data.position!,
      active: data.active ?? true,
    });

    return NextResponse.json({ success: true, ad }, { status: 201 });
  } catch (error) {
    console.error('Create ad error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create ad' },
      { status: 500 }
    );
  }
}
