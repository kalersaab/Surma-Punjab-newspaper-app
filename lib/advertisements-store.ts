import type {
  Advertisement as PrismaAdvertisement,
  Prisma,
} from '@prisma/client';
import { prisma } from '@/lib/db';
import {
  AD_PLACEMENTS,
  AD_STATUSES,
  type AdPlacement,
  type AdStatus,
} from '@/lib/advertisements';

export { AD_PLACEMENTS, AD_STATUSES };
export type { AdPlacement, AdStatus };

export interface Advertisement {
  id: string;
  title: string;
  advertiser: string;
  description: string;
  imageUrl: string;
  targetUrl: string;
  placement: AdPlacement;
  status: AdStatus;
  priority: number;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdvertisementInput {
  title: string;
  advertiser?: string;
  description?: string;
  imageUrl?: string;
  targetUrl?: string;
  placement?: AdPlacement;
  status?: AdStatus;
  priority?: number;
  startDate?: string | null;
  endDate?: string | null;
}

export interface AdvertisementListQuery {
  status?: AdStatus;
  placement?: AdPlacement;
  search?: string;
  activeNow?: boolean;
}

function isPlacement(value: unknown): value is AdPlacement {
  return (
    typeof value === 'string' &&
    (AD_PLACEMENTS as readonly string[]).includes(value)
  );
}

function isStatus(value: unknown): value is AdStatus {
  return (
    typeof value === 'string' &&
    (AD_STATUSES as readonly string[]).includes(value)
  );
}

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeImageUrl(value: string): boolean {
  if (value.startsWith('/') && !value.startsWith('//')) {
    return true;
  }
  return isSafeHttpUrl(value);
}

function parseOptionalDate(
  value: string | null | undefined
): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function formatDateOnly(value: Date | null): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

function serializeAdvertisement(ad: PrismaAdvertisement): Advertisement {
  return {
    id: ad.id,
    title: ad.title,
    advertiser: ad.advertiser,
    description: ad.description,
    imageUrl: ad.imageUrl,
    targetUrl: ad.targetUrl,
    placement: ad.placement as AdPlacement,
    status: ad.status as AdStatus,
    priority: ad.priority,
    startDate: formatDateOnly(ad.startDate),
    endDate: formatDateOnly(ad.endDate),
    createdAt: ad.createdAt.toISOString(),
    updatedAt: ad.updatedAt.toISOString(),
  };
}

export function validateAdvertisementInput(
  body: unknown,
  { partial = false }: { partial?: boolean } = {}
): { data: Partial<AdvertisementInput>; error?: string } {
  if (!body || typeof body !== 'object') {
    return { data: {}, error: 'Request body must be a JSON object' };
  }

  const input = body as Record<string, unknown>;
  const data: Partial<AdvertisementInput> = {};

  if (input.title !== undefined) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      return { data: {}, error: 'Title is required' };
    }
    data.title = input.title.trim();
  } else if (!partial) {
    return { data: {}, error: 'Title is required' };
  }

  if (input.advertiser !== undefined) {
    if (typeof input.advertiser !== 'string') {
      return { data: {}, error: 'Advertiser must be a string' };
    }
    data.advertiser = input.advertiser.trim();
  }

  if (input.description !== undefined) {
    if (typeof input.description !== 'string') {
      return { data: {}, error: 'Description must be a string' };
    }
    data.description = input.description.trim();
  }

  if (input.imageUrl !== undefined) {
    if (typeof input.imageUrl !== 'string') {
      return { data: {}, error: 'Image URL must be a string' };
    }
    const trimmed = input.imageUrl.trim();
    if (trimmed && !isSafeImageUrl(trimmed)) {
      return {
        data: {},
        error: 'Image URL must be a valid http(s) URL or relative path',
      };
    }
    data.imageUrl = trimmed;
  }

  if (input.targetUrl !== undefined) {
    if (typeof input.targetUrl !== 'string') {
      return { data: {}, error: 'Target URL must be a string' };
    }
    const trimmed = input.targetUrl.trim();
    if (trimmed && !isSafeHttpUrl(trimmed)) {
      return {
        data: {},
        error: 'Target URL must be a valid http(s) URL',
      };
    }
    data.targetUrl = trimmed;
  }

  if (input.placement !== undefined) {
    if (!isPlacement(input.placement)) {
      return {
        data: {},
        error: `Placement must be one of: ${AD_PLACEMENTS.join(', ')}`,
      };
    }
    data.placement = input.placement;
  } else if (!partial) {
    data.placement = 'sidebar';
  }

  if (input.status !== undefined) {
    if (!isStatus(input.status)) {
      return {
        data: {},
        error: `Status must be one of: ${AD_STATUSES.join(', ')}`,
      };
    }
    data.status = input.status;
  } else if (!partial) {
    data.status = 'draft';
  }

  if (input.priority !== undefined) {
    const num =
      typeof input.priority === 'string' && input.priority.trim() !== ''
        ? Number(input.priority)
        : input.priority;
    if (typeof num !== 'number' || !Number.isInteger(num) || num < 0) {
      return {
        data: {},
        error: 'Priority must be a non-negative integer',
      };
    }
    data.priority = num;
  }

  if (input.startDate !== undefined) {
    if (input.startDate === null || input.startDate === '') {
      data.startDate = null;
    } else if (typeof input.startDate !== 'string') {
      return { data: {}, error: 'Start date must be a string' };
    } else {
      const trimmed = input.startDate.trim();
      if (trimmed && Number.isNaN(new Date(trimmed).getTime())) {
        return { data: {}, error: 'Start date must be a valid date' };
      }
      data.startDate = trimmed || null;
    }
  }

  if (input.endDate !== undefined) {
    if (input.endDate === null || input.endDate === '') {
      data.endDate = null;
    } else if (typeof input.endDate !== 'string') {
      return { data: {}, error: 'End date must be a string' };
    } else {
      const trimmed = input.endDate.trim();
      if (trimmed && Number.isNaN(new Date(trimmed).getTime())) {
        return { data: {}, error: 'End date must be a valid date' };
      }
      data.endDate = trimmed || null;
    }
  }

  if (data.startDate && data.endDate) {
    if (new Date(data.endDate).getTime() < new Date(data.startDate).getTime()) {
      return {
        data: {},
        error: 'End date cannot be earlier than start date',
      };
    }
  }

  return { data };
}

export async function listAdvertisements(
  query: AdvertisementListQuery = {}
): Promise<Advertisement[]> {
  const where: Prisma.AdvertisementWhereInput = {};

  if (query.status) where.status = query.status;
  if (query.placement) where.placement = query.placement;

  if (query.activeNow) {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setUTCHours(0, 0, 0, 0);
    where.status = 'active';
    where.AND = [
      { OR: [{ startDate: null }, { startDate: { lte: now } }] },
      { OR: [{ endDate: null }, { endDate: { gte: startOfToday } }] },
    ];
  }

  const ads = await prisma.advertisement.findMany({
    where,
    orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }],
  });

  let result = ads;

  if (query.search) {
    const term = query.search.toLowerCase();
    result = result.filter(
      (ad) =>
        ad.title.toLowerCase().includes(term) ||
        ad.advertiser.toLowerCase().includes(term) ||
        ad.description.toLowerCase().includes(term)
    );
  }

  return result.map(serializeAdvertisement);
}

export async function getAdvertisementById(
  id: string
): Promise<Advertisement | null> {
  const ad = await prisma.advertisement.findUnique({ where: { id } });
  return ad ? serializeAdvertisement(ad) : null;
}

export async function createAdvertisement(
  input: AdvertisementInput
): Promise<Advertisement> {
  const ad = await prisma.advertisement.create({
    data: {
      title: input.title,
      advertiser: input.advertiser ?? '',
      description: input.description ?? '',
      imageUrl: input.imageUrl ?? '',
      targetUrl: input.targetUrl ?? '',
      placement: input.placement ?? 'sidebar',
      status: input.status ?? 'draft',
      priority: input.priority ?? 0,
      startDate: parseOptionalDate(input.startDate) ?? null,
      endDate: parseOptionalDate(input.endDate) ?? null,
    },
  });

  return serializeAdvertisement(ad);
}

export async function updateAdvertisement(
  id: string,
  input: Partial<AdvertisementInput>
): Promise<Advertisement | null> {
  const current = await prisma.advertisement.findUnique({ where: { id } });
  if (!current) return null;

  const parsedStart = parseOptionalDate(input.startDate);
  const parsedEnd = parseOptionalDate(input.endDate);

  const ad = await prisma.advertisement.update({
    where: { id: current.id },
    data: {
      title: input.title ?? current.title,
      advertiser: input.advertiser ?? current.advertiser,
      description: input.description ?? current.description,
      imageUrl: input.imageUrl ?? current.imageUrl,
      targetUrl: input.targetUrl ?? current.targetUrl,
      placement: input.placement ?? current.placement,
      status: input.status ?? current.status,
      priority: input.priority ?? current.priority,
      startDate: parsedStart !== undefined ? parsedStart : current.startDate,
      endDate: parsedEnd !== undefined ? parsedEnd : current.endDate,
    },
  });

  return serializeAdvertisement(ad);
}

export async function deleteAdvertisement(id: string): Promise<boolean> {
  const result = await prisma.advertisement.deleteMany({ where: { id } });
  return result.count > 0;
}

export async function getAdvertisementStats() {
  const [total, active, draft, paused] = await Promise.all([
    prisma.advertisement.count(),
    prisma.advertisement.count({ where: { status: 'active' } }),
    prisma.advertisement.count({ where: { status: 'draft' } }),
    prisma.advertisement.count({ where: { status: 'paused' } }),
  ]);

  return { total, active, draft, paused };
}
