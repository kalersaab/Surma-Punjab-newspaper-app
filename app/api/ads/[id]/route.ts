import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import {
  deleteAd,
  getAdById,
  updateAd,
  validateAdInput,
} from '@/lib/ads-store';

type AdRouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: AdRouteContext) {
  try {
    const { id } = await context.params;
    const ad = await getAdById(id);

    if (!ad) {
      return NextResponse.json(
        { success: false, message: 'Ad not found' },
        { status: 404 }
      );
    }

    const user = await getAuthUser(request);
    if (!ad.active && !user) {
      return unauthorizedResponse();
    }

    return NextResponse.json({ success: true, ad });
  } catch (error) {
    console.error('Get ad error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load ad' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: AdRouteContext) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const { data, error } = validateAdInput(body);
    if (error) {
      return NextResponse.json({ success: false, message: error }, { status: 400 });
    }

    const ad = await updateAd(id, data);
    if (!ad) {
      return NextResponse.json(
        { success: false, message: 'Ad not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, ad });
  } catch (error) {
    console.error('Update ad error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update ad' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: AdRouteContext) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const { data, error } = validateAdInput(body, { partial: true });
    if (error) {
      return NextResponse.json({ success: false, message: error }, { status: 400 });
    }

    const ad = await updateAd(id, data);
    if (!ad) {
      return NextResponse.json(
        { success: false, message: 'Ad not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, ad });
  } catch (error) {
    console.error('Patch ad error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update ad' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: AdRouteContext) {
  try {
    const user = await getAuthUser(request);
    if (!user) return unauthorizedResponse();

    const { id } = await context.params;
    const deleted = await deleteAd(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Ad not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Ad deleted' });
  } catch (error) {
    console.error('Delete ad error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete ad' },
      { status: 500 }
    );
  }
}
