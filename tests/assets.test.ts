import { describe, expect, it } from 'vitest';
import { ASSET_REGISTRY, asset, resolveAssetUrl } from '../src/config/assets';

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

  it('defines pending home and branding asset slots without external URLs', () => {
    const slots = Object.values(ASSET_REGISTRY);
    expect(slots.length).toBeGreaterThanOrEqual(8);
    expect(slots.every((slot) => slot.status === 'pending')).toBe(true);
    expect(slots.every((slot) => slot.src === null)).toBe(true);
  });
});
