import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, RotateCcw, Search, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { TextReveal } from '../../components/motion';
import {
  ArticleCard,
  Badge,
  Breadcrumb,
  Button,
  ButtonLink,
  Container,
  EmptyState,
  Input,
  Media,
  SectionHeading,
  TanVienDivider,
} from '../../components/ui';
import { ASSET_REGISTRY, getArticleAssetSlot } from '../../config/assets';
import { buildArticleDetailRoute, ROUTES } from '../../constants';
import {
  ARTICLE_CATEGORIES,
  ARTICLES,
  FEATURED_ARTICLE_ID,
  filterArticles,
} from '../../data/articles';
import { NewsPhotoCredit } from './NewsPhotoCredit';

export function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const selectedCategory = searchParams.get('category') ?? 'all';
  const [searchInput, setSearchInput] = useState(urlQuery);
  const lastSyncedQuery = useRef(urlQuery);

  useEffect(() => {
    if (urlQuery !== lastSyncedQuery.current) {
      lastSyncedQuery.current = urlQuery;
      setSearchInput(urlQuery);
    }
  }, [urlQuery]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = window.setTimeout(() => {
      if (trimmed === urlQuery.trim()) return;
      lastSyncedQuery.current = searchInput;
      const next = new URLSearchParams(searchParams);
      if (!trimmed) {
        next.delete('q');
      } else {
        next.set('q', searchInput);
      }
      setSearchParams(next, { replace: true });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [searchInput, urlQuery, searchParams, setSearchParams]);

  const hasActiveFilter = searchInput.trim().length > 0 || selectedCategory !== 'all';

  const filteredArticles = useMemo(
    () =>
      filterArticles(ARTICLES, {
        query: searchInput,
        category: selectedCategory,
      }),
    [searchInput, selectedCategory],
  );

  const featuredArticle = useMemo(
    () => ARTICLES.find((a) => a.id === FEATURED_ARTICLE_ID) ?? ARTICLES[0],
    [],
  );

  const remainingArticles = useMemo(
    () => ARTICLES.filter((a) => a.id !== featuredArticle.id),
    [featuredArticle.id],
  );

  const updateCategory = (category: string) => {
    const next = new URLSearchParams(searchParams);
    if (!category || category === 'all') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    lastSyncedQuery.current = '';
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const heroSlot = ASSET_REGISTRY['news.hero'];
  const featuredSlot = getArticleAssetSlot(featuredArticle.coverSlotId);

  return (
    <div className="bv-news-page">
      {/* =====================================================================
          1. COMPACT EDITORIAL MASTHEAD HERO
         ===================================================================== */}
      <section className="bv-news-hero">
        <div className="bv-news-hero-media" aria-hidden="true">
          <Media
            label={heroSlot.alt}
            path={heroSlot.src}
            variant={heroSlot.mood}
            showPlaceholderBadge={false}
          />
        </div>
        <div className="bv-news-hero-scrim" aria-hidden="true" />

        <Container className="bv-news-hero-inner">
          <Breadcrumb
            items={[{ label: 'Trang chủ', to: ROUTES.HOME }, { label: 'Ba Vì News' }]}
            theme="dark"
            className="bv-news-breadcrumb"
          />

          <div className="bv-news-hero-row">
            <div>
              <p className="eyebrow bv-news-eyebrow">BA VÌ NEWS · TẠP CHÍ DU LỊCH XANH</p>
              <TextReveal>
                <h1 className="bv-news-hero-title">Câu chuyện từ miền núi Tản</h1>
              </TextReveal>
              <p className="bv-news-hero-desc">
                Góc nhìn báo chí và đời sống về mùa săn mây trên đỉnh Tản Viên, định hướng khu du
                lịch quốc gia năm 2030, diện mạo cộng đồng mới và mạch nguồn lễ hội di sản Ba Vì.
              </p>
            </div>
            <div className="bv-news-hero-cta">
              <ButtonLink to={ROUTES.EXPLORE} variant="light">
                Khám phá 20 điểm đến Ba Vì
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          2. SEARCH & EDITORIAL TOPIC NAVIGATION
         ===================================================================== */}
      <section className="bv-news-toolbar-band" aria-label="Tìm kiếm và lọc bài viết">
        <Container>
          <div className="bv-news-toolbar">
            <div className="bv-news-search-wrap">
              <Input
                label="Tìm bài viết trên Ba Vì News"
                name="news-search"
                type="search"
                autoComplete="off"
                spellCheck={false}
                placeholder="Ví dụ: săn mây, Tản Viên, khu du lịch quốc gia, du thuyền, Bản Miền…"
                leftIcon={<Search size={16} aria-hidden />}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className="bv-news-topic-row" role="group" aria-label="Chủ đề bài viết">
              <button
                type="button"
                aria-pressed={selectedCategory === 'all'}
                className={`bv-news-topic-btn ${selectedCategory === 'all' ? 'is-active' : ''}`}
                onClick={() => updateCategory('all')}
              >
                Tất cả (5)
              </button>
              {ARTICLE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  className={`bv-news-topic-btn ${selectedCategory === cat ? 'is-active' : ''}`}
                  onClick={() => updateCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="bv-news-toolbar-status">
              <p role="status" aria-live="polite" className="bv-news-count">
                {hasActiveFilter ? (
                  <>
                    Hiển thị <strong>{filteredArticles.length}</strong> / {ARTICLES.length} bài viết
                  </>
                ) : (
                  <>
                    Tuyển tập <strong>{ARTICLES.length}</strong> bài viết chuyên đề Ba Vì News
                  </>
                )}
              </p>

              {hasActiveFilter && (
                <button type="button" className="bv-news-clear-btn" onClick={clearFilters}>
                  <RotateCcw size={14} aria-hidden />
                  <span>Xóa tìm kiếm</span>
                </button>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          3. EDITORIAL MAGAZINE LISTING
         ===================================================================== */}
      <section className="section bv-news-listing">
        <Container>
          {hasActiveFilter ? (
            filteredArticles.length > 0 ? (
              <div className="bv-news-collection-grid">
                {filteredArticles.map((article) => {
                  const slot = getArticleAssetSlot(article.coverSlotId);
                  return (
                    <ArticleCard
                      key={article.id}
                      title={article.title}
                      excerpt={article.excerpt ?? article.body[0] ?? ''}
                      date={article.date}
                      category={article.category}
                      to={buildArticleDetailRoute(article.slug)}
                      imagePath={slot.src}
                      imageAlt={slot.attribution ? slot.alt : undefined}
                      imageCaption={<NewsPhotoCredit slot={slot} compact />}
                      mood={slot.mood}
                    />
                  );
                })}
              </div>
            ) : (
              <EmptyState
                eyebrow="KHÔNG TÌM THẤY BÀI VIẾT"
                title="Chưa có bài viết khớp từ khóa hoặc chủ đề đã chọn"
                icon={<BookOpen size={22} strokeWidth={1.5} />}
                action={
                  <Button
                    variant="primary"
                    leftIcon={<X size={15} aria-hidden />}
                    onClick={clearFilters}
                  >
                    Xóa tìm kiếm &amp; bộ lọc
                  </Button>
                }
              >
                Bạn có thể thử tìm kiếm tiếng Việt có dấu hoặc không dấu theo tiêu đề bài viết, địa
                danh Ba Vì, hoặc chọn lại tab Tất cả để đọc đủ 5 bài viết.
              </EmptyState>
            )
          ) : (
            <>
              {/* Featured Story */}
              <article className="bv-news-featured">
                <Link
                  to={buildArticleDetailRoute(featuredArticle.slug)}
                  className="bv-news-featured-media"
                  aria-label={featuredArticle.title}
                >
                  <Media
                    label={featuredSlot.alt}
                    path={featuredSlot.src}
                    variant={featuredSlot.mood}
                    aspectRatio="16/9"
                    hoverZoom
                  />
                </Link>

                <div className="bv-news-featured-body">
                  <div className="bv-news-featured-meta">
                    <Badge variant="sunflower">Bài viết nổi bật</Badge>
                    <span className="eyebrow">{featuredArticle.category}</span>
                    {featuredArticle.date && (
                      <span className="bv-news-featured-date">{featuredArticle.date}</span>
                    )}
                  </div>

                  <h2 className="bv-news-featured-title">
                    <Link to={buildArticleDetailRoute(featuredArticle.slug)}>
                      {featuredArticle.title}
                    </Link>
                  </h2>

                  <p className="bv-news-featured-excerpt">
                    {featuredArticle.excerpt ?? featuredArticle.body[0]}
                  </p>

                  {featuredSlot.attribution && <NewsPhotoCredit slot={featuredSlot} compact />}

                  <div className="bv-news-featured-footer">
                    <Link
                      to={buildArticleDetailRoute(featuredArticle.slug)}
                      className="button button-primary button-md"
                    >
                      <span>Đọc toàn bộ bài viết</span>
                      <ArrowUpRight size={16} aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>

              <TanVienDivider />

              {/* Remaining 4 Articles */}
              <div className="bv-news-collection-head">
                <SectionHeading
                  eyebrow="TUYỂN TẬP BÀI VIẾT"
                  title="Bốn góc nhìn khác về Ba Vì hôm nay"
                  description="Từ định hướng phát triển du lịch xanh đến công trình cộng đồng và lễ hội di sản truyền thống."
                />
              </div>

              <div className="bv-news-collection-grid">
                {remainingArticles.map((article) => {
                  const slot = getArticleAssetSlot(article.coverSlotId);
                  return (
                    <ArticleCard
                      key={article.id}
                      title={article.title}
                      excerpt={article.excerpt ?? article.body[0] ?? ''}
                      date={article.date}
                      category={article.category}
                      to={buildArticleDetailRoute(article.slug)}
                      imagePath={slot.src}
                      imageAlt={slot.attribution ? slot.alt : undefined}
                      imageCaption={<NewsPhotoCredit slot={slot} compact />}
                      mood={slot.mood}
                    />
                  );
                })}
              </div>
            </>
          )}
        </Container>
      </section>
    </div>
  );
}
