import type { DestinationCategory } from '../types';

export const ROUTES = {
  HOME: '/',
  EXPLORE: '/kham-pha',
  NEWS: '/tin-tuc',
  JOURNEY: '/hanh-trinh',
  JOURNEY_DESIGN: '/hanh-trinh/thiet-ke',
  DAU_CHAN: '/dau-chan',
  PASSPORT: '/dau-chan/ho-chieu',
  GAMES: '/dau-chan/tro-choi',
  LUCKY_TREE: '/dau-chan/hai-loc',
  REWARDS: '/dau-chan/doi-thuong',
  VOUCHERS: '/dau-chan/voucher',
  RULES: '/dau-chan/the-le',
  SHOP: '/tinh-hoa',
  CART: '/tinh-hoa/gio-hang',
  DEV_SHOWCASE: '/dev/components',
} as const;

export function buildExploreCategoryRoute(category: DestinationCategory): string {
  return `${ROUTES.EXPLORE}?category=${encodeURIComponent(category)}`;
}

export function buildDestinationDetailRoute(slug: string): string {
  return `${ROUTES.EXPLORE}/${encodeURIComponent(slug)}`;
}

export function buildArticleDetailRoute(slug: string): string {
  return `${ROUTES.NEWS}/${encodeURIComponent(slug)}`;
}

export function buildProductDetailRoute(slug: string): string {
  return `${ROUTES.SHOP}/${encodeURIComponent(slug)}`;
}
