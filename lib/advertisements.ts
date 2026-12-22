export const AD_PLACEMENTS = [
  'header_banner',
  'sidebar',
  'in_article',
  'footer_banner',
  'popup',
] as const;

export type AdPlacement = (typeof AD_PLACEMENTS)[number];

export const AD_STATUSES = ['draft', 'active', 'paused'] as const;

export type AdStatus = (typeof AD_STATUSES)[number];

export const AD_PLACEMENT_LABELS: Record<AdPlacement, string> = {
  header_banner: 'Header Banner',
  sidebar: 'Sidebar',
  in_article: 'In-Article',
  footer_banner: 'Footer Banner',
  popup: 'Popup',
};

export const AD_STATUS_LABELS: Record<AdStatus, string> = {
  draft: 'Draft',
  active: 'Active',
  paused: 'Paused',
};
