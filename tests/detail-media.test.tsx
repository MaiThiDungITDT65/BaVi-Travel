import { renderToStaticMarkup } from 'react-dom/server';
import { HashRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { getArticleAssetSlot, getDestinationAssetSlot, getJourneyAssetSlot } from '../src/config/assets';
import { ARTICLES } from '../src/data/articles';
import { EXPLORE_DESTINATIONS } from '../src/data/destinations';
import { ITINERARY_BY_ID, ITINERARY_TEMPLATES } from '../src/data/itineraries';
import { PRODUCT_BY_ID, PRODUCTS_CATALOG } from '../src/data/productsData';

function renderHashRoute(route: string) {
  const windowStub = {
    location: new URL(`https://example.test/BaVi-Travel/#${route}`),
    history: { state: { idx: 0 } },
    document: { querySelector: () => null },
  } as unknown as Window;

  return renderToStaticMarkup(<HashRouter window={windowStub}><App /></HashRouter>);
}

function getFirstGalleryStage(markup: string) {
  return markup.split('class="bv-gallery-stage"')[1]?.split('class="bv-gallery-bar"')[0];
}

describe('detail media on a fresh hash route', () => {
  const product = PRODUCT_BY_ID['sp-01'];
  const article = ARTICLES.find((item) => item.id === 'bai-3')!;
  const itinerary = ITINERARY_BY_ID.BV01;

  it('renders the Home travel map as a full-frame lazy WebP under the Vite base', () => {
    const map = renderHashRoute('/').split('class="bv-route-card"')[1]?.split('</figure>')[0];
    expect(map).toContain('src="/BaVi-Travel/assets/images/home/bavi-tourism-map.webp"');
    expect(map).toContain('width="1402" height="1122" loading="lazy"');
    expect(map).toContain('object-fit:contain');
    expect(map).toContain('Bản đồ du lịch Ba Vì minh họa bằng AI');
    expect(map).not.toMatch(/<svg|<figcaption|bv-route-card-top/);
  });

  it.each([
    ['/tinh-hoa', `/tinh-hoa/${product.slug}`, product.image_url],
    ['/tin-tuc', `/tin-tuc/${article.slug}`, getArticleAssetSlot(article.coverSlotId).src],
  ])('uses the matching cover from %s on %s', (list, detail, path) => {
    expect(path).toBeTruthy();
    const src = `src="/BaVi-Travel/${path}"`;
    expect(renderHashRoute(list)).toContain(src);
    expect(getFirstGalleryStage(renderHashRoute(detail))).toContain(src);
  });

  it('uses the Explore list cover in the D01 detail hero', () => {
    const path = getDestinationAssetSlot('D01').src;
    expect(path).toBeTruthy();
    const src = `src="/BaVi-Travel/${path}"`;
    const hero = renderHashRoute('/kham-pha/D01')
      .split('class="bv-detail-hero-media"')[1]?.split('</section>')[0];
    expect(renderHashRoute('/kham-pha')).toContain(src);
    expect(hero).toContain(src);
  });

  it('uses the Journey result cover slot when opening BV01 without navigation state', () => {
    const path = getJourneyAssetSlot(itinerary.coverSlotId).src;
    expect(path).toBeTruthy();
    expect(getFirstGalleryStage(renderHashRoute('/hanh-trinh/BV01')))
      .toContain(`src="/BaVi-Travel/${path}"`);
  });

  it('uses the Minh Hồng packaging cover and keeps the full-frame documentary gallery', () => {
    const list = renderHashRoute('/tinh-hoa');
    const detail = renderHashRoute('/tinh-hoa/mien-dong-minh-hong');
    expect(list).toMatch(/mien-dong-minh-hong-bao-bi\.jpg"[^>]*object-fit:contain/);
    expect(getFirstGalleryStage(detail)).toMatch(/mien-dong-minh-hong-bao-bi\.jpg"[^>]*object-fit:contain/);
    expect(detail).toMatch(/mien-dong-minh-hong-phoi\.jpg"[^>]*object-fit:contain/);
    expect(detail).toContain('mien-dong-minh-hong-01.jpg');
    expect(detail).toContain('Khánh Long / Báo ảnh Việt Nam - TTXVN');
    expect(detail).toContain('href="https://vietnam.vnanet.vn/vietnamese/tin-tuc/mien-dong-minh-hong-135731.html"');
    expect(detail).toContain('Chờ xác nhận quyền sử dụng công khai');
    expect(list + detail).not.toContain('mien-dong-minh-hong-02.jpg');
  });

  it('displays the Bài 3 library photograph uncropped with attribution and its rights status', () => {
    const detail = renderHashRoute(`/tin-tuc/${article.slug}`);
    expect(detail).toMatch(/bai-3-img-3\.jpg"[^>]*width="1200" height="800"[^>]*object-fit:contain/);
    expect(detail).toContain('Học sinh đọc sách tại thư viện Trường THCS Tản Đà.');
    expect(detail).toContain('Giang Huy - Thanh Hằng / VnExpress');
    expect(detail).toContain('href="https://vnexpress.net/truong-cong-lap-nhu-du-thuyen-5-sao-duoi-chan-nui-ba-vi-5143958.html"');
    expect(detail).toContain('Chờ xác nhận quyền sử dụng công khai');
    expect(detail).not.toContain('bai-3-phong-ngoai-ngu.jpg');
  });

  it('reuses the credited Mường weaving photo in the Explore feature', () => {
    const feature = renderHashRoute('/kham-pha').split('class="bv-muong-media"')[1]?.split('</figure>')[0];
    expect(feature).toMatch(/tho-cam-nguoi-muong-01\.jpg"[^>]*object-fit:contain/);
    expect(feature).toContain('Ảnh tư liệu TTXVN');
  });

  it('renders a dimensioned Bài 5 cover with the archival caption', () => {
    const article = ARTICLES.find((item) => item.id === 'bai-5')!;
    const detail = renderHashRoute(`/tin-tuc/${article.slug}`);
    expect(getFirstGalleryStage(detail)).toContain('width="900" height="600"');
    expect(detail).toContain('Ảnh tư liệu năm 2015 tại cổng đền Thượng, minh họa cho bài viết về lễ dâng hương năm 2026.');
  });

  it('shows compact credit on News/related cards and full caption & attribution on Bài 4 detail', () => {
    const article = ARTICLES.find((item) => item.id === 'bai-4')!;
    const relatedHost = ARTICLES.find((item) => item.id === 'bai-1')!;
    const list = renderHashRoute('/tin-tuc');
    const relatedSection =
      renderHashRoute(`/tin-tuc/${relatedHost.slug}`)
        .split('class="bv-article-related-grid"')[1]
        ?.split('</section>')[0] ?? '';
    const detail = renderHashRoute(`/tin-tuc/${article.slug}`);
    const stage = getFirstGalleryStage(detail);

    for (const cardView of [list, relatedSection]) {
      expect(cardView).toContain('alt="Đỉnh Ba Vì trong hoàng hôn nhìn từ Đông Anh, Hà Nội"');
      expect(cardView).toContain('bv-news-photo-credit-compact');
      expect(cardView).toContain('Ảnh: <a href="https://commons.wikimedia.org/wiki/File:Mount_Bavi_in_sunset.jpg"');
      expect(cardView).toContain('>NKSTTSSHNVN</a>');
      expect(cardView).toContain('<a href="https://creativecommons.org/licenses/by-sa/4.0/"');
      expect(cardView).toContain('>CC BY-SA 4.0</a>');
      expect(cardView).not.toContain('ảnh tư liệu 16/11/2021');
      expect(cardView).not.toContain('Bản ảnh không chỉnh sửa.');
    }

    expect(detail).toContain('alt="Đỉnh Ba Vì trong hoàng hôn nhìn từ Đông Anh, Hà Nội"');
    expect(detail).toContain('ảnh tư liệu 16/11/2021');
    expect(detail).toContain('NKSTTSSHNVN / Wikimedia Commons');
    expect(detail).toContain('href="https://commons.wikimedia.org/wiki/File:Mount_Bavi_in_sunset.jpg"');
    expect(detail).toContain('href="https://creativecommons.org/licenses/by-sa/4.0/"');
    expect(detail).toContain('Bản ảnh không chỉnh sửa.');
    expect(stage).toMatch(/bai-4-img-1\.jpg"[^>]*width="1280" height="853"[^>]*object-fit:contain/);
    expect(detail.match(/src="[^"]*bai-4-img-1\.jpg"/g)).toHaveLength(1);
    expect(detail).toContain('Video Flycam');
    expect(detail).toContain('Huyện Ba Vì qua góc nhìn flycam');
    expect(detail).toContain('bavi-flycam.mp4');
  });

  it('renders 3 uniform News ArticleCards in the Home news section', () => {
    const homeNews = renderHashRoute('/').split('class="section bv-news-section"')[1]?.split('</section>')[0] ?? '';
    expect(homeNews.match(/class="bv-card bv-article-card bv-article-vertical"/g)).toHaveLength(3);
    expect(homeNews.match(/class="bv-card-media-wrap"/g)).toHaveLength(3);
    expect(homeNews.match(/class="bv-card-meta-row"/g)).toHaveLength(3);
    expect(homeNews.match(/class="bv-article-title"/g)).toHaveLength(3);
    expect(homeNews.match(/class="bv-card-desc"/g)).toHaveLength(3);
    expect(homeNews.match(/class="bv-card-footer"/g)).toHaveLength(3);
  });
});

describe('canonical list and detail covers', () => {
  it('renders the same cover for every Explore card, detail hero, and first gallery image', () => {
    const list = renderHashRoute('/kham-pha');
    for (const destination of EXPLORE_DESTINATIONS) {
      const src = `src="/BaVi-Travel/${getDestinationAssetSlot(destination.id).src}"`;
      const detail = renderHashRoute(`/kham-pha/${destination.id}`);
      const hero = detail.split('class="bv-detail-hero-media"')[1]?.split('</section>')[0];
      expect(list, destination.id).toContain(src);
      expect(hero, destination.id).toContain(src);
      expect(getFirstGalleryStage(detail), destination.id).toContain(src);
    }
  });

  it('renders every News and Shop list cover on its direct detail route', () => {
    const news = renderHashRoute('/tin-tuc');
    const shop = renderHashRoute('/tinh-hoa');
    for (const article of ARTICLES) {
      const src = `src="/BaVi-Travel/${getArticleAssetSlot(article.coverSlotId).src}"`;
      expect(news, article.id).toContain(src);
      expect(getFirstGalleryStage(renderHashRoute(`/tin-tuc/${article.slug}`)), article.id).toContain(src);
    }
    for (const product of PRODUCTS_CATALOG) {
      const src = `src="/BaVi-Travel/${product.image_url}"`;
      expect(shop, product.id).toContain(src);
      expect(getFirstGalleryStage(renderHashRoute(`/tinh-hoa/${product.slug}`)), product.id).toContain(src);
    }
  });
});

describe('Phase 08.8.1 — Journey details', () => {
  it('preserves the overview and first-day timeline on all 30 detail routes without the map or location chips', () => {
    for (const template of ITINERARY_TEMPLATES) {
      const markup = renderHashRoute(`/hanh-trinh/${template.id}`);
      const detail = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
      const cover = getJourneyAssetSlot(template.coverSlotId);
      expect(template.destinationIds, template.id).toContain(cover.id.replace('destination.', ''));
      expect(getFirstGalleryStage(detail), template.id).toContain(`src="/BaVi-Travel/${cover.src}"`);
      expect(detail, template.id).toContain(renderToStaticMarkup(template.summary));
      for (const stop of template.days[0].stops) {
        expect(detail, template.id).toContain(
          `class="journey-stop-label">${renderToStaticMarkup(stop.label)}</p>`,
        );
      }
      expect(detail, template.id).not.toMatch(/journey-(map-|dest-chip)|lucide-map-pin|chờ xác thực GPS|GPS chờ xác thực|tọa độ GPS/i);
      expect(detail, template.id).not.toContain('<div class="journey-stop-tags"></div>');
      expect(detail, template.id).toContain('Lưu hành trình');
      expect(detail, template.id).toContain('Chia sẻ liên kết');
    }
  });

  it('describes the schedule and cost estimate in the Journey introduction', () => {
    const planner = renderHashRoute('/hanh-trinh');
    expect(planner).toContain('kèm lịch trình dự kiến và dự toán tách khoản minh bạch');
    expect(planner).not.toMatch(/sơ đồ tuyến|bản đồ hành trình/i);
  });
});
