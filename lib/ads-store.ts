import type { Ad as PrismaAd, Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

export type AdPosition = 'left' | 'right';

export interface Ad {
  id: string;
  title: string;
  image: string;
  url: string;
  position: AdPosition;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdInput {
  title: string;
  image?: string;
  url?: string;
  position: AdPosition;
  active?: boolean;
}

export interface AdListQuery {
  position?: AdPosition;
  active?: boolean;
}

function isAdPosition(value: unknown): value is AdPosition {
  return value === 'left' || value === 'right';
}

function isValidAdUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function serializeAd(ad: PrismaAd): Ad {
  return {
    id: ad.id,
    title: ad.title,
    image: ad.image,
    url: ad.url,
    position: ad.position as AdPosition,
    active: ad.active,
    createdAt: ad.createdAt.toISOString(),
    updatedAt: ad.updatedAt.toISOString(),
  };
}

export function validateAdInput(
  body: unknown,
  { partial = false }: { partial?: boolean } = {}
): { data: Partial<AdInput>; error?: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { data: {}, error: 'Request body must be a JSON object' };
  }

  const input = body as Record<string, unknown>;
  const data: Partial<AdInput> = {};

  if (input.title !== undefined) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      return { data: {}, error: 'Title is required' };
    }
    data.title = input.title.trim();
  } else if (!partial) {
    return { data: {}, error: 'Title is required' };
  }

  if (input.position !== undefined) {
    if (!isAdPosition(input.position)) {
      return { data: {}, error: 'Position must be left or right' };
    }
    data.position = input.position;
  } else if (!partial) {
    return { data: {}, error: 'Position is required' };
  }

  if (input.image !== undefined) {
    if (typeof input.image !== 'string') {
      return { data: {}, error: 'Image must be a string' };
    }
    data.image = input.image.trim();
  } else if (!partial) {
    data.image = '';
  }

  if (input.url !== undefined) {
    if (typeof input.url !== 'string') {
      return { data: {}, error: 'Link URL must be a string' };
    }
    const url = input.url.trim();
    if (!isValidAdUrl(url)) {
      return {
        data: {},
        error: 'Link URL must start with http://, https://, or /',
      };
    }
    data.url = url;
  } else if (!partial) {
    data.url = '';
  }

  if (input.active !== undefined) {
    if (typeof input.active !== 'boolean') {
      return { data: {}, error: 'Active must be true or false' };
    }
    data.active = input.active;
  } else if (!partial) {
    data.active = true;
  }

  return { data };
}

export async function listAds(query: AdListQuery = {}): Promise<Ad[]> {
  const where: Prisma.AdWhereInput = {};

  if (query.position) where.position = query.position;
  if (query.active !== undefined) where.active = query.active;

  const ads = await prisma.ad.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return ads.map(serializeAd);
}

export async function getAdById(id: string): Promise<Ad | null> {
  const ad = await prisma.ad.findUnique({ where: { id } });
  return ad ? serializeAd(ad) : null;
}

export async function createAd(input: AdInput): Promise<Ad> {
  const ad = await prisma.ad.create({
    data: {
      title: input.title,
      image: input.image ?? '',
      url: input.url ?? '',
      position: input.position,
      active: input.active ?? true,
    },
  });

  return serializeAd(ad);
}

export async function updateAd(
  id: string,
  input: Partial<AdInput>
): Promise<Ad | null> {
  const current = await prisma.ad.findUnique({ where: { id } });
  if (!current) return null;

  const ad = await prisma.ad.update({
    where: { id: current.id },
    data: {
      title: input.title ?? current.title,
      image: input.image ?? current.image,
      url: input.url ?? current.url,
      position: input.position ?? current.position,
      active: input.active ?? current.active,
    },
  });

  return serializeAd(ad);
}

export async function deleteAd(id: string): Promise<boolean> {
  const result = await prisma.ad.deleteMany({ where: { id } });
  return result.count > 0;
}
