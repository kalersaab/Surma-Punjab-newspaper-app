import { connection, NextRequest, NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import {
  deleteAdvertisement,
  getAdvertisementById,
  updateAdvertisement,
  validateAdvertisementInput,
} from '@/lib/advertisements-store';

type AdvertisementRouteContext = { params: Promise<{ id: string }> };

export async function GET(
  request: NextRequest,
  context: AdvertisementRouteContext
) {
  await connection();

  try {
    const { id } = await context.params;
    const advertisement = await getAdvertisementById(id);

    if (!advertisement) {
      return NextResponse.json(
        { success: false, message: 'Advertisement not found' },
        { status: 404 }
      );
    }

    const user = await getAuthUser(request);
    if (advertisement.status !== 'active' && !user) {
      return unauthorizedResponse();
    }

    return NextResponse.json({ success: true, advertisement });
  } catch (error) {
    console.error('Get advertisement error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load advertisement' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: AdvertisementRouteContext
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const { data, error } = validateAdvertisementInput(body);
    if (error) {
      return NextResponse.json(
        { success: false, message: error },
        { status: 400 }
      );
    }

    const advertisement = await updateAdvertisement(id, data);
    if (!advertisement) {
      return NextResponse.json(
        { success: false, message: 'Advertisement not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, advertisement });
  } catch (error) {
    console.error('Update advertisement error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update advertisement' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: AdvertisementRouteContext
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const { data, error } = validateAdvertisementInput(body, { partial: true });
    if (error) {
      return NextResponse.json(
        { success: false, message: error },
        { status: 400 }
      );
    }

    const existing = await getAdvertisementById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Advertisement not found' },
        { status: 404 }
      );
    }

    const nextStart =
      data.startDate !== undefined ? data.startDate : existing.startDate;
    const nextEnd =
      data.endDate !== undefined ? data.endDate : existing.endDate;
    if (
      nextStart &&
      nextEnd &&
      new Date(nextEnd).getTime() < new Date(nextStart).getTime()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'End date cannot be earlier than start date',
        },
        { status: 400 }
      );
    }

    const advertisement = await updateAdvertisement(id, data);
    return NextResponse.json({ success: true, advertisement });
  } catch (error) {
    console.error('Patch advertisement error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update advertisement' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: AdvertisementRouteContext
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const deleted = await deleteAdvertisement(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Advertisement not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Advertisement deleted',
    });
  } catch (error) {
    console.error('Delete advertisement error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete advertisement' },
      { status: 500 }
    );
  }
}
