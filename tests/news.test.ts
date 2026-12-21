import { describe, expect, it } from 'vitest';
import { APPROVED_R2_ORIGIN, ASSET_REGISTRY, getArticleAssetSlot } from '../src/config/assets';
import {
  ARTICLE_CATEGORIES,
  ARTICLES,
  FEATURED_ARTICLE_ID,
  filterArticles,
  findArticleBySlugOrId,
  getArticleHeadings,
  getRelatedArticles,
} from '../src/data/articles';
import { EXPLORE_DESTINATION_BY_ID } from '../src/data/destinations';
import { isDestinationId } from '../src/utils';

describe('Ba Vì News dataset & editorial helpers', () => {
  it('defines all 5 full articles with unique IDs, unique slugs, and grounded metadata', () => {
    expect(ARTICLES).toHaveLength(5);
    const ids = ARTICLES.map((a) => a.id);
    const slugs = ARTICLES.map((a) => a.slug);
    expect(new Set(ids).size).toBe(5);
    expect(new Set(slugs).size).toBe(5);
    expect(ids).toEqual(['bai-1', 'bai-2', 'bai-3', 'bai-4', 'bai-5']);
    expect(findArticleBySlugOrId(FEATURED_ARTICLE_ID)?.featured).toBe(true);
    expect(ARTICLE_CATEGORIES).toHaveLength(5);

    for (const article of ARTICLES) {
      expect(article.lead && article.lead.length > 0).toBe(true);
      expect(article.blocks && article.blocks.length > 0).toBe(true);
      expect(article.body.length).toBeGreaterThanOrEqual(8);
      expect(getArticleHeadings(article).length).toBeGreaterThanOrEqual(2);
    }

    // Verify Bài 4 preserves documentary video slot and Bài 5 preserves source attribution
    const bai4Video = findArticleBySlugOrId('bai-4')?.blocks?.find((b) => b.type === 'video');
    expect(bai4Video).toBeDefined();
    expect(findArticleBySlugOrId('bai-5')?.sourceNote).toBe('Báo Hà Nội Mới');
  });

  it('resolves valid article slugs and IDs and returns undefined for invalid routes', () => {
    expect(findArticleBySlugOrId('bai-1')?.date).toBe('04/10/2026');
    expect(findArticleBySlugOrId('ba-vi-huong-toi-khu-du-lich-quoc-gia-2030')?.id).toBe('bai-2');
    expect(findArticleBySlugOrId('BAI-3')?.category).toBe('Đời sống & Cộng đồng');
    expect(findArticleBySlugOrId('bai-khong-ton-tai')).toBeUndefined();
    expect(findArticleBySlugOrId('')).toBeUndefined();
  });

  it('supports accented & unaccented Vietnamese search and topic filtering', () => {
    expect(filterArticles(ARTICLES, { query: 'Săn mây' }).some((a) => a.id === 'bai-1')).toBe(true);
    expect(filterArticles(ARTICLES, { query: 'san may' }).some((a) => a.id === 'bai-1')).toBe(true);
    expect(filterArticles(ARTICLES, { query: 'du thuyen' }).map((a) => a.id)).toEqual(['bai-3']);
    expect(filterArticles(ARTICLES, { query: 'tan vien' }).length).toBeGreaterThanOrEqual(3);
    expect(
      filterArticles(ARTICLES, { query: 'khu du lich quoc gia' }).some((a) => a.id === 'bai-2'),
    ).toBe(true);

    expect(
      filterArticles(ARTICLES, { category: 'Văn hóa & Lễ hội' }).map((a) => a.id),
    ).toEqual(['bai-5']);
    expect(filterArticles(ARTICLES, { query: 'tu-khoa-khong-co-999' })).toEqual([]);
  });

  it('links only valid destinationIds and valid Asset Registry slots (preserving pending slots)', () => {
    for (const article of ARTICLES) {
      expect(article.coverSlotId).toBeTruthy();
      if (article.coverSlotId) {
        const coverSlot = getArticleAssetSlot(article.coverSlotId);
        expect(coverSlot.id).toBe(article.coverSlotId);
        expect(ASSET_REGISTRY[coverSlot.id]).toBeDefined();
        expect(coverSlot.status).toBe('ready');
        expect(coverSlot.src).toBeTruthy();
      }

      for (const destId of article.relatedDestinationIds ?? []) {
        expect(isDestinationId(destId)).toBe(true);
        expect(EXPLORE_DESTINATION_BY_ID[destId]).toBeDefined();
      }

      for (const block of article.blocks ?? []) {
        if (block.type === 'figure' || block.type === 'video') {
          const mediaSlot = getArticleAssetSlot(block.slotId);
          expect(mediaSlot.id).toBe(block.slotId);
          expect(ASSET_REGISTRY[mediaSlot.id]).toBeDefined();
          if (block.slotId === 'news.bai-4.video') {
            expect(mediaSlot.status).toBe('ready');
            expect(mediaSlot.src).toBeTruthy();
            expect(mediaSlot.videoSrc).toBe(`${APPROVED_R2_ORIGIN}/bavi-flycam.mp4`);
          } else {
            expect(mediaSlot.status).toBe('ready');
            expect(mediaSlot.src).toBeTruthy();
          }
        }
      }
    }
  });

  it('returns unique related articles excluding the current article', () => {
    const related = getRelatedArticles('bai-1', 3);
    expect(related).toHaveLength(3);
    expect(related.some((a) => a.id === 'bai-1')).toBe(false);
    expect(new Set(related.map((a) => a.id)).size).toBe(3);
  });
});
