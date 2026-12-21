import { describe, expect, it } from 'vitest';
import {
  APPROVED_R2_ORIGIN,
  ASSET_REGISTRY,
  asset,
  BRAND_LOGOS,
  getPassportStampAssetSlot,
  resolveAssetUrl,
} from '../src/config/assets';
import { STAMP_IDS } from '../src/constants';
import { EXPLORE_DESTINATIONS } from '../src/data/destinations';
import { PRODUCTS_CATALOG, SHOP_SPECIALTY_SHOWCASE } from '../src/data/productsData';
import { formatPublicCode } from '../src/utils';

const PUBLIC_CLIENT_IMAGES = new Set(
  Object.keys(import.meta.glob('../public/assets/images/**/*')).map((key) =>
    key.replace('../public/', ''),
  ),
);

const PUBLIC_BRANDING_FILES = new Set(
  Object.keys(import.meta.glob('../public/assets/branding/*.webp')).map((key) =>
    key.replace('../public/', ''),
  ),
);

const PUBLIC_DEMO_SVGS = new Set(
  Object.keys(import.meta.glob('../public/images/shop-demo/*.svg')).map((key) =>
    key.replace('../public/', ''),
  ),
);

const PUBLIC_CLIENT_VIDEOS = new Set(
  Object.keys(import.meta.glob('../public/assets/videos/*')).map((key) =>
    key.replace('../public/', ''),
  ),
);

const STAMP_SVG_RAW = import.meta.glob('../public/assets/images/passport/stamps/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function expectLocalAssetExists(relPath: string): void {
  expect(resolveAssetUrl(relPath)).toBeDefined();
  expect(/^(https?:)?\/\//i.test(relPath)).toBe(false);
  const exists =
    PUBLIC_CLIENT_IMAGES.has(relPath) ||
    PUBLIC_BRANDING_FILES.has(relPath) ||
    PUBLIC_DEMO_SVGS.has(relPath);
  expect(exists, `Missing public asset: ${relPath}`).toBe(true);
}

describe('assets', () => {
  it('resolves relative paths against Vite BASE_URL without double slashes', () => {
    const resolved = asset('/assets/images/home/hero.webp');
    expect(resolved.endsWith('assets/images/home/hero.webp')).toBe(true);
    expect(resolved.includes('//assets')).toBe(false);
  });

  it('rejects external hotlinks and unsafe protocols in resolveAssetUrl', () => {
    expect(resolveAssetUrl('https://langnho.com/image.jpg')).toBeUndefined();
    expect(resolveAssetUrl('http://example.com/a.png')).toBeUndefined();
    expect(resolveAssetUrl('//cdn.example.com/a.png')).toBeUndefined();
    expect(resolveAssetUrl('javascript:alert(1)')).toBeUndefined();
    expect(resolveAssetUrl('')).toBeUndefined();
    expect(resolveAssetUrl(null)).toBeUndefined();

    expect(resolveAssetUrl(`${APPROVED_R2_ORIGIN}/bavi-hero-tvc.mp4`)).toBe(
      `${APPROVED_R2_ORIGIN}/bavi-hero-tvc.mp4`,
    );
    expect(resolveAssetUrl(`${APPROVED_R2_ORIGIN}/`)).toBeUndefined();
    expect(resolveAssetUrl(`${APPROVED_R2_ORIGIN}.evil.com/bavi-hero-tvc.mp4`)).toBeUndefined();
  });

  it('verifies approved client branding logos and favicon exist locally', () => {
    const logoPaths = Object.values(BRAND_LOGOS);
    expect(logoPaths).toHaveLength(4);
    expect(PUBLIC_BRANDING_FILES.size).toBe(4);
    for (const rel of logoPaths) {
      expectLocalAssetExists(rel);
    }
    expect(ASSET_REGISTRY['brand.logo']?.status).toBe('ready');
    expect(ASSET_REGISTRY['brand.logo']?.src).toBe(BRAND_LOGOS.headerLight);
    expect(ASSET_REGISTRY['brand.logo.dark']?.src).toBe(BRAND_LOGOS.headerDark);
    expect(ASSET_REGISTRY['brand.icon']?.src).toBe(BRAND_LOGOS.icon);
  });

  it('verifies all 12 clean passport stamp SVGs P01–P12 exist and contain zero DEMO labels', () => {
    expect(STAMP_IDS).toHaveLength(12);
    expect(Object.keys(STAMP_SVG_RAW)).toHaveLength(12);

    for (const stampId of STAMP_IDS) {
      const slot = getPassportStampAssetSlot(stampId);
      expect(slot?.status).toBe('ready');
      expect(slot?.src).toBe(`assets/images/passport/stamps/${stampId.toLowerCase()}.svg`);
      expectLocalAssetExists(slot!.src!);

      const rawSvg = STAMP_SVG_RAW[`../public/${slot!.src!}`];
      expect(rawSvg).toBeTruthy();
      expect(rawSvg.toUpperCase()).not.toContain('DEMO');
    }
  });

  it('keeps unconfirmed media pending while verifying every ready registry slot exists locally', () => {
    const pendingIds = [
      'journey.map.placeholder',
    ];

    for (const id of pendingIds) {
      expect(ASSET_REGISTRY[id]?.status).toBe('pending');
      expect(ASSET_REGISTRY[id]?.src).toBeNull();
    }

    // All 20 canonical destinations D01–D20 are now ready
    for (const dest of EXPLORE_DESTINATIONS) {
      expect(ASSET_REGISTRY[`destination.${dest.id}`]?.status).toBe('ready');
      expect(ASSET_REGISTRY[`destination.${dest.id}`]?.src).toBeTruthy();
    }

    // Hero TVC and Bài 4 flycam videos are served from the approved Cloudflare R2 bucket
    const heroVideoUrl = `${APPROVED_R2_ORIGIN}/bavi-hero-tvc.mp4`;
    const flycamVideoUrl = `${APPROVED_R2_ORIGIN}/bavi-flycam.mp4`;
    expect(ASSET_REGISTRY['home.hero'].videoSrc).toBe(heroVideoUrl);
    expect(resolveAssetUrl(ASSET_REGISTRY['home.hero'].videoSrc)).toBe(heroVideoUrl);
    expect(ASSET_REGISTRY['news.bai-4.video'].status).toBe('ready');
    expect(ASSET_REGISTRY['news.bai-4.video'].src).toBe('assets/images/news/bai-4-img-1.jpg');
    expect(ASSET_REGISTRY['news.bai-4.video'].videoSrc).toBe(flycamVideoUrl);
    expect(resolveAssetUrl(ASSET_REGISTRY['news.bai-4.video'].videoSrc)).toBe(flycamVideoUrl);
    expect(PUBLIC_CLIENT_VIDEOS.size).toBe(0);

    expect(ASSET_REGISTRY['news.bai-2.cover'].src).toBe('assets/images/news/bai-2-img-1.jpg');
    expect(ASSET_REGISTRY['news.bai-2.img-1'].src).toBe('assets/images/news/bai-2-img-1.jpg');
    expect(ASSET_REGISTRY['news.bai-2.img-2'].src).toBe('assets/images/news/bai-2-img-2.jpg');
    const article4Cover = ASSET_REGISTRY['news.bai-4.cover'];
    expect(article4Cover.src).toBe('assets/images/news/bai-4-img-1.jpg');
    expect(ASSET_REGISTRY['news.bai-4.img-1'].src).toBe(article4Cover.src);
    expect(article4Cover.attribution).toMatchObject({ license: 'CC BY-SA 4.0' });
    for (const id of [
      'news.bai-3.img-3',
      'shop.specialty.mien-dong-minh-hong',
      'shop.specialty.mien-dong-minh-hong.drying',
    ]) {
      expect(ASSET_REGISTRY[id].status).toBe('ready');
      expect(ASSET_REGISTRY[id].attribution).toMatchObject({ rightsStatus: 'rights-pending' });
    }

    const readySlots = Object.values(ASSET_REGISTRY).filter((slot) => slot.status === 'ready');
    expect(readySlots.length).toBeGreaterThanOrEqual(60);
    for (const slot of readySlots) {
      expect(slot.src, `Ready slot ${slot.id} must define src`).toBeTruthy();
      expectLocalAssetExists(slot.src!);
    }
  });

  it('verifies all destination gallery, shop product, and specialty showcase local image paths exist', () => {
    for (const destination of EXPLORE_DESTINATIONS) {
      expect(destination.galleryItems[0]?.path).toBe(ASSET_REGISTRY[destination.assetSlotId].src);
      for (const item of destination.galleryItems) {
        if (item.path) {
          expectLocalAssetExists(item.path);
        }
      }
    }

    for (const product of PRODUCTS_CATALOG) {
      if (product.image_url) {
        expectLocalAssetExists(product.image_url);
      }
      for (const item of product.galleryItems) {
        if (item.path) {
          expectLocalAssetExists(item.path);
        }
      }
    }

    for (const specialty of SHOP_SPECIALTY_SHOWCASE) {
      expect(specialty.galleryItems.length).toBeGreaterThanOrEqual(1);
      for (const item of specialty.galleryItems) {
        expect(item.path).toBeTruthy();
        expectLocalAssetExists(item.path!);
      }
    }
  });

  it('ensures every client image & clean stamp file under public/assets/images is referenced in code', () => {
    const referenced = new Set<string>();
    for (const slot of Object.values(ASSET_REGISTRY)) {
      if (slot.src) referenced.add(slot.src);
    }
    for (const dest of EXPLORE_DESTINATIONS) {
      for (const item of dest.galleryItems) {
        if (item.path) referenced.add(item.path);
      }
    }
    for (const product of PRODUCTS_CATALOG) {
      if (product.image_url) referenced.add(product.image_url);
      for (const item of product.galleryItems) {
        if (item.path) referenced.add(item.path);
      }
    }
    for (const specialty of SHOP_SPECIALTY_SHOWCASE) {
      for (const item of specialty.galleryItems) {
        if (item.path) referenced.add(item.path);
      }
    }

    // 78 active photos + 1 Home map illustration + 12 clean stamp SVGs.
    expect(PUBLIC_CLIENT_IMAGES.size).toBe(91);
    for (const path of [
      'assets/images/news/bai-3-img-3.jpg',
      'assets/images/shop/mien-dong-minh-hong-01.jpg',
      'assets/images/shop/mien-dong-minh-hong-bao-bi.jpg',
      'assets/images/shop/mien-dong-minh-hong-phoi.jpg',
    ]) {
      expect(PUBLIC_CLIENT_IMAGES.has(path), path).toBe(true);
    }
    for (const path of [
      'assets/images/news/bai-3-phong-ngoai-ngu.jpg',
      'assets/images/news/bai-4-ban-mien.jpg',
      'assets/images/shop/mien-dong-minh-hong-02.jpg',
    ]) {
      expect(PUBLIC_CLIENT_IMAGES.has(path), path).toBe(false);
    }
    for (const rel of PUBLIC_CLIENT_IMAGES) {
      expect(referenced.has(rel), `Unreferenced public asset: ${rel}`).toBe(true);
      expect(rel.toLowerCase()).not.toContain('tram-an');
    }
  });

  it('strips internal DEMO- prefix from guest-facing voucher and order codes', () => {
    expect(formatPublicCode('DEMO-BV-V02-001')).toBe('BV-V02-001');
    expect(formatPublicCode('DEMO-ORD-20261220-1234')).toBe('ORD-20261220-1234');
    expect(formatPublicCode('BV-V01-001')).toBe('BV-V01-001');
  });
});
