import { connection, NextRequest, NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import {
  AD_PLACEMENTS,
  AD_STATUSES,
  createAdvertisement,
  getAdvertisementStats,
  listAdvertisements,
  validateAdvertisementInput,
  type AdPlacement,
  type AdStatus,
} from '@/lib/advertisements-store';

export async function GET(request: NextRequest) {
  await connection();

  try {
    const user = await getAuthUser(request);
    const hasInvalidCredentials =
      !user &&
      Boolean(
        request.headers.get('authorization') ||
          request.cookies.get('accessToken')?.value
      );
    if (hasInvalidCredentials) {
      return unauthorizedResponse('Session expired. Please sign in again.');
    }

    const { searchParams } = request.nextUrl;
    const statusParam = searchParams.get('status');
    const placementParam = searchParams.get('placement');
    const search = searchParams.get('search') ?? undefined;
    const includeStats = searchParams.get('stats') === 'true';

    let status: AdStatus | undefined;
    if (
      statusParam &&
      (AD_STATUSES as readonly string[]).includes(statusParam)
    ) {
      status = statusParam as AdStatus;
    }

    let placement: AdPlacement | undefined;
    if (
      placementParam &&
      (AD_PLACEMENTS as readonly string[]).includes(placementParam)
    ) {
      placement = placementParam as AdPlacement;
    }

    let activeNow = false;
    if (!user) {
      if (status === 'draft' || status === 'paused') {
        return unauthorizedResponse();
      }
      status = 'active';
      activeNow = true;
    }

    const advertisements = await listAdvertisements({
      status,
      placement,
      search,
      activeNow,
    });
    const payload: Record<string, unknown> = {
      success: true,
      advertisements,
    };

    if (includeStats && user) {
      payload.stats = await getAdvertisementStats();
    }

    return NextResponse.json(payload);
  } catch (error) {
    console.error('List advertisements error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load advertisements' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const body = await request.json().catch(() => null);
    const { data, error } = validateAdvertisementInput(body);
    if (error) {
      return NextResponse.json(
        { success: false, message: error },
        { status: 400 }
      );
    }

    const advertisement = await createAdvertisement({
      title: data.title!,
      advertiser: data.advertiser,
      description: data.description,
      imageUrl: data.imageUrl,
      targetUrl: data.targetUrl,
      placement: data.placement,
      status: data.status,
      priority: data.priority,
      startDate: data.startDate,
      endDate: data.endDate,
    });

    return NextResponse.json({ success: true, advertisement }, { status: 201 });
  } catch (error) {
    console.error('Create advertisement error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create advertisement' },
      { status: 500 }
    );
  }
}
