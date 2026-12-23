import { listArticles } from '@/lib/articles-store';
import {
  listAdvertisements,
  type AdPlacement,
} from '@/lib/advertisements-store';
import type { Advertisement, Article } from '@/interfaces';

export type GroupedAds = Record<AdPlacement, Advertisement[]>;

export const createEmptyGroupedAds = (): GroupedAds => ({
  header_banner: [],
  sidebar: [],
  in_article: [],
  footer_banner: [],
  popup: [],
});

export async function loadPublicArticles(): Promise<{
  articles: Article[];
  failed: boolean;
}> {
  try {
    const articles = await listArticles({ status: 'published' });
    return { articles, failed: false };
  } catch (error) {
    console.error('Failed to load published articles:', error);
    return { articles: [], failed: true };
  }
}

export async function loadActiveAdsByPlacement(): Promise<GroupedAds> {
  const grouped = createEmptyGroupedAds();
  try {
    const ads = await listAdvertisements({ activeNow: true });
    for (const ad of ads) {
      if (grouped[ad.placement]) {
        grouped[ad.placement].push(ad);
      }
    }
  } catch (error) {
    // Gracefully fall back if the advertisements table/migration is not yet applied.
    console.error('Failed to load active advertisements:', error);
  }
  return grouped;
}
