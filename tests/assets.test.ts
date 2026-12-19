import { describe, expect, it } from 'vitest';
import { ASSET_REGISTRY, asset, resolveAssetUrl } from '../src/config/assets';
import { EXPLORE_DESTINATIONS } from '../src/data/destinations';
import { PRODUCTS_CATALOG, SHOP_SPECIALTY_SHOWCASE } from '../src/data/productsData';

const PUBLIC_CLIENT_IMAGES = new Set(
  Object.keys(import.meta.glob('../public/assets/images/**/*')).map((key) =>
    key.replace('../public/', ''),
  ),
);

const PUBLIC_DEMO_SVGS = new Set(
  Object.keys(import.meta.glob('../public/images/shop-demo/*.svg')).map((key) =>
    key.replace('../public/', ''),
  ),
);

function expectLocalAssetExists(relPath: string): void {
  expect(resolveAssetUrl(relPath)).toBeDefined();
  expect(/^(https?:)?\/\//i.test(relPath)).toBe(false);
  const exists = PUBLIC_CLIENT_IMAGES.has(relPath) || PUBLIC_DEMO_SVGS.has(relPath);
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
  });

  it('keeps unconfirmed media pending while verifying every ready registry slot exists locally', () => {
    const pendingIds = [
      'brand.logo',
      'destination.D02',
      'destination.D03',
      'destination.D16',
      'destination.D19',
      'news.bai-3.img-3',
      'news.bai-4.video',
      'journey.map.placeholder',
    ];

    for (const id of pendingIds) {
      expect(ASSET_REGISTRY[id]?.status).toBe('pending');
      expect(ASSET_REGISTRY[id]?.src).toBeNull();
    }

    // Videos must remain unintegrated in Phase 08.6.1
    expect(ASSET_REGISTRY['home.hero'].videoSrc).toBeNull();
    expect(ASSET_REGISTRY['news.bai-4.video'].videoSrc).toBeNull();

    // Bài 2 and Bài 4 share panoramic image; Bài 1–5 use first image as cover
    expect(ASSET_REGISTRY['news.bai-2.img-1'].src).toBe('assets/images/news/bai-2-img-1.jpg');
    expect(ASSET_REGISTRY['news.bai-4.img-1'].src).toBe(ASSET_REGISTRY['news.bai-2.img-1'].src);
    expect(ASSET_REGISTRY['news.bai-4.cover'].src).toBe(ASSET_REGISTRY['news.bai-2.img-1'].src);

    const readySlots = Object.values(ASSET_REGISTRY).filter((slot) => slot.status === 'ready');
    expect(readySlots.length).toBeGreaterThanOrEqual(45);
    for (const slot of readySlots) {
      expect(slot.src, `Ready slot ${slot.id} must define src`).toBeTruthy();
      expectLocalAssetExists(slot.src!);
    }
  });

  it('verifies all destination gallery, shop product, and specialty showcase local image paths exist', () => {
    for (const destination of EXPLORE_DESTINATIONS) {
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

  it('ensures every client image file under public/assets/images is referenced in code', () => {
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

    expect(PUBLIC_CLIENT_IMAGES.size).toBe(63);
    for (const rel of PUBLIC_CLIENT_IMAGES) {
      expect(referenced.has(rel), `Unreferenced client image: ${rel}`).toBe(true);
    }
  });
});
