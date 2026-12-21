import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Compass, Heart, RotateCcw, Search, SlidersHorizontal, Stamp, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { TextReveal } from '../../components/motion';
import {
  Badge,
  Breadcrumb,
  Button,
  ButtonLink,
  Container,
  DestinationCard,
  EmptyState,
  Input,
  Media,
  SectionHeading,
  Select,
  TanVienDivider,
  TopographicBackdrop,
  useToast,
} from '../../components/ui';
import { ASSET_REGISTRY, getDestinationAssetSlot } from '../../config/assets';
import { buildDestinationDetailRoute, ROUTES } from '../../constants';
import {
  CATEGORY_LABELS,
  EXPLORE_CHAPTERS,
  EXPLORE_DESTINATION_BY_ID,
  EXPLORE_DESTINATIONS,
  EXPLORE_HERO_COPY,
  filterDestinations,
  getChildDestinations,
  MUONG_CULTURAL_HIGHLIGHT,
  type ExploreDestination,
} from '../../data/destinations';
import { useDestinationFavoritesStore } from '../../stores/destinationFavorites';
import type { DestinationCategory, DestinationId, DestinationKind } from '../../types';

const VALID_CATEGORIES = new Set<string>(['nature', 'heritage', 'experience']);
const VALID_KINDS = new Set<string>(['place', 'sub-place', 'service-group']);

function parseCategoryParam(raw: string | null): DestinationCategory | 'all' {
  return raw && VALID_CATEGORIES.has(raw) ? (raw as DestinationCategory) : 'all';
}

function parseKindParam(raw: string | null): DestinationKind | 'all' {
  return raw && VALID_KINDS.has(raw) ? (raw as DestinationKind) : 'all';
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const favoriteIds = useDestinationFavoritesStore((s) => s.favoriteIds);
  const toggleFavorite = useDestinationFavoritesStore((s) => s.toggleFavorite);

  const urlQuery = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(urlQuery);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const lastSyncedUrlQuery = useRef(urlQuery);
  const category = parseCategoryParam(searchParams.get('category'));
  const kind = parseKindParam(searchParams.get('kind'));
  const stampOnly = searchParams.get('stamp') === '1';
  const savedOnly = searchParams.get('saved') === '1';

  useEffect(() => {
    if (urlQuery !== lastSyncedUrlQuery.current) {
      lastSyncedUrlQuery.current = urlQuery;
      setSearchInput(urlQuery);
    }
  }, [urlQuery]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = window.setTimeout(() => {
      if (trimmed === urlQuery.trim()) return;
      lastSyncedUrlQuery.current = searchInput;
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

  const hasActiveFilter =
    searchInput.trim().length > 0 || category !== 'all' || kind !== 'all' || stampOnly || savedOnly;

  const filteredDestinations = useMemo(
    () =>
      filterDestinations(EXPLORE_DESTINATIONS, {
        query: searchInput,
        category,
        kind,
        stampOnly,
        savedOnly,
        favoriteIds,
      }),
    [searchInput, category, kind, stampOnly, savedOnly, favoriteIds],
  );

  const favoriteSet = useMemo(() => new Set<DestinationId>(favoriteIds), [favoriteIds]);

  const updateFilterParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === 'all') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    lastSyncedUrlQuery.current = '';
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const handleToggleFavorite = (dest: ExploreDestination) => {
    const result = toggleFavorite(dest.id);
    if (!result.ok) {
      showToast({
        title: 'Không thể lưu thay đổi',
        description: 'Bộ nhớ trình duyệt đang bị đầy hoặc bị chặn. Dữ liệu cũ vẫn được giữ nguyên.',
        variant: 'warning',
      });
      return;
    }
    showToast({
      title: result.isFavorite ? `Đã lưu ${dest.name}` : `Đã bỏ lưu ${dest.name}`,
      description: result.isFavorite
        ? 'Bạn có thể mở lại từ mục Yêu thích trên thanh điều hướng.'
        : 'Địa điểm đã được xóa khỏi danh sách đã lưu.',
      variant: 'success',
    });
  };

  const scrollToSection = (elementId: string) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(elementId)?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const heroSlot = ASSET_REGISTRY['explore.hero'];
  const muongSlot = ASSET_REGISTRY['explore.muong-culture'];

  // Curated chapter groupings matching DRAFT WEBSITE.docx without losing any IDs D01–D20
  const natureLead = EXPLORE_DESTINATION_BY_ID.D01;
  const naturePrimaryIds: readonly DestinationId[] = ['D05', 'D06', 'D08', 'D13'];
  const natureSubIds: readonly DestinationId[] = ['D02', 'D03'];

  const heritageLead = EXPLORE_DESTINATION_BY_ID.D09;
  const heritageSecondaryIds: readonly DestinationId[] = ['D10', 'D11', 'D12', 'D04', 'D14'];

  const experienceLead = EXPLORE_DESTINATION_BY_ID.D07;
  const experienceServiceGroupIds: readonly DestinationId[] = [
    'D15',
    'D16',
    'D17',
    'D18',
    'D19',
    'D20',
  ];

  const renderCard = (dest: ExploreDestination, options?: { featured?: boolean; meta?: string }) => {
    const slot = getDestinationAssetSlot(dest.id);
    const metaParts = [
      options?.meta ?? dest.durationLabel,
      dest.stampId ? `Dấu mộc ${dest.stampId}` : null,
    ].filter(Boolean);

    return (
      <DestinationCard
        key={dest.id}
        title={dest.name}
        categoryLabel={CATEGORY_LABELS[dest.category]}
        description={dest.shortIntro}
        to={buildDestinationDetailRoute(dest.slug)}
        ctaLabel={dest.ctaLabel}
        imagePath={slot.src}
        mood={dest.mood}
        meta={metaParts.join(' · ')}
        featured={options?.featured}
        isFavorite={favoriteSet.has(dest.id)}
        onToggleFavorite={() => handleToggleFavorite(dest)}
      />
    );
  };

  return (
    <div className="bv-explore-page">
      {/* =====================================================================
          1. CINEMATIC HERO
         ===================================================================== */}
      <section className="bv-explore-hero">
        <div className="bv-explore-hero-media" aria-hidden="true">
          <Media
            label={heroSlot.alt}
            path={heroSlot.src}
            variant={heroSlot.mood}
            showPlaceholderBadge={false}
          />
        </div>
        <div className="bv-explore-hero-scrim" aria-hidden="true" />
        <TopographicBackdrop className="bv-explore-hero-topo" />

        <Container className="bv-explore-hero-inner">
          <Breadcrumb
            items={[{ label: 'Trang chủ', to: ROUTES.HOME }, { label: 'Khám phá Ba Vì' }]}
            theme="dark"
            className="bv-explore-breadcrumb"
          />

          <div className="bv-explore-hero-grid">
            <div className="bv-explore-hero-copy">
              <p className="eyebrow bv-explore-eyebrow">{EXPLORE_HERO_COPY.eyebrow}</p>
              <TextReveal>
                <h1 className="bv-explore-hero-title">{EXPLORE_HERO_COPY.title}</h1>
              </TextReveal>
              <p className="bv-explore-hero-desc">{EXPLORE_HERO_COPY.description}</p>

              <div className="bv-explore-hero-actions">
                <Button
                  variant="light"
                  size="lg"
                  rightIcon={<ArrowDown size={17} aria-hidden />}
                  onClick={() => scrollToSection('explore-filters')}
                >
                  Khám phá 20 điểm &amp; dịch vụ
                </Button>
                <ButtonLink to={ROUTES.JOURNEY_DESIGN} variant="secondary" size="lg">
                  Thiết kế hành trình
                </ButtonLink>
                <Button
                  variant="ghost"
                  size="lg"
                  leftIcon={
                    <Heart
                      size={16}
                      fill={savedOnly ? 'currentColor' : 'none'}
                      aria-hidden
                    />
                  }
                  className="bv-explore-hero-saved-btn"
                  onClick={() => {
                    updateFilterParam({ saved: savedOnly ? null : '1' });
                    scrollToSection('explore-filters');
                  }}
                >
                  Đã lưu ({favoriteIds.length})
                </Button>
              </div>
            </div>

            <aside className="bv-explore-hero-index" aria-label="Ba nhóm khám phá chính">
              <p className="eyebrow">CẤU TRÚC KHÁM PHÁ</p>
              <ol>
                {EXPLORE_CHAPTERS.map((chapter) => (
                  <li key={chapter.category}>
                    <button
                      type="button"
                      className="bv-explore-chapter-jump"
                      onClick={() => {
                        if (hasActiveFilter) {
                          updateFilterParam({ category: chapter.category });
                        } else {
                          scrollToSection(`chapter-${chapter.category}`);
                        }
                      }}
                    >
                      <span className="bv-explore-chapter-num">{chapter.number}</span>
                      <span>
                        <strong>{chapter.title}</strong>
                        <small>{chapter.subtitle}</small>
                      </span>
                      <ArrowUpRight size={15} aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
              <Link to={ROUTES.NEWS} className="bv-explore-news-pill">
                <span>Ba Vì News - Câu chuyện miền núi Tản</span>
                <ArrowUpRight size={15} aria-hidden />
              </Link>
            </aside>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          2. SEARCH & EDITORIAL FILTER BAR
         ===================================================================== */}
      <section id="explore-filters" className="bv-explore-filter-band" aria-label="Tìm kiếm và lọc điểm đến">
        <Container>
          <div className="bv-explore-filter-panel">
            <div className="bv-explore-filter-mobile-row">
              <div className="bv-explore-search-field">
                <Input
                  label="Tìm địa điểm hoặc trải nghiệm"
                  name="explore-search"
                  type="search"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Ví dụ: Vườn quốc gia, Đền Thượng, dã quỳ, Bản Miền…"
                  leftIcon={<Search size={16} aria-hidden />}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>

              <button
                type="button"
                className={`bv-mobile-filter-toggle ${mobileFiltersOpen ? 'is-open' : ''}`}
                aria-expanded={mobileFiltersOpen}
                aria-controls="explore-filter-collapsible"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                <SlidersHorizontal size={16} aria-hidden />
                <span>Bộ lọc</span>
                {(category !== 'all' || kind !== 'all' || stampOnly || savedOnly) && (
                  <span className="bv-mobile-filter-count">
                    {[category !== 'all', kind !== 'all', stampOnly, savedOnly].filter(Boolean).length}
                  </span>
                )}
              </button>
            </div>

            <div
              id="explore-filter-collapsible"
              className={`bv-explore-filter-collapsible ${mobileFiltersOpen ? 'is-open' : ''}`}
            >
              <div className="bv-explore-filter-top">
                <div className="bv-explore-kind-field">
                  <Select
                    label="Loại hình"
                    name="explore-kind"
                    value={kind}
                    onChange={(e) => updateFilterParam({ kind: e.target.value })}
                    options={[
                      { value: 'all', label: 'Tất cả (20 mục)' },
                      { value: 'place', label: 'Điểm tham quan chính' },
                      { value: 'sub-place', label: 'Điểm trong Vườn quốc gia' },
                      { value: 'service-group', label: 'Nhóm dịch vụ địa phương' },
                    ]}
                  />
                </div>
              </div>

              <div className="bv-explore-filter-chips">
              <div className="bv-chip-group" role="group" aria-label="Lọc theo nhóm khám phá">
                <button
                  type="button"
                  aria-pressed={category === 'all'}
                  className={`bv-filter-chip ${category === 'all' ? 'is-active' : ''}`}
                  onClick={() => updateFilterParam({ category: null })}
                >
                  Tất cả nhóm
                </button>
                {EXPLORE_CHAPTERS.map((chap) => (
                  <button
                    key={chap.category}
                    type="button"
                    aria-pressed={category === chap.category}
                    className={`bv-filter-chip ${category === chap.category ? 'is-active' : ''}`}
                    onClick={() => updateFilterParam({ category: chap.category })}
                  >
                    {chap.title}
                  </button>
                ))}
              </div>

              <div className="bv-chip-group" role="group" aria-label="Bộ lọc nhanh">
                <button
                  type="button"
                  aria-pressed={stampOnly}
                  className={`bv-filter-chip ${stampOnly ? 'is-active' : ''}`}
                  onClick={() => updateFilterParam({ stamp: stampOnly ? null : '1' })}
                >
                  <Stamp size={14} aria-hidden />
                  <span>Có dấu mộc Hộ chiếu</span>
                </button>
                <button
                  type="button"
                  aria-pressed={savedOnly}
                  className={`bv-filter-chip ${savedOnly ? 'is-active' : ''}`}
                  onClick={() => updateFilterParam({ saved: savedOnly ? null : '1' })}
                >
                  <Heart size={14} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden />
                  <span>Đã lưu ({favoriteIds.length})</span>
                </button>
              </div>
            </div>
            </div>

            <div className="bv-explore-filter-status">
              <p role="status" aria-live="polite" className="bv-explore-result-count">
                {hasActiveFilter ? (
                  <>
                    Tìm thấy <strong>{filteredDestinations.length}</strong> /{' '}
                    {EXPLORE_DESTINATIONS.length} điểm đến &amp; nhóm dịch vụ phù hợp
                  </>
                ) : (
                  <>
                    Hiển thị đầy đủ <strong>{EXPLORE_DESTINATIONS.length}</strong> điểm đến &amp; nhóm
                    dịch vụ theo 3 nhóm khám phá chính
                  </>
                )}
              </p>

              {hasActiveFilter && (
                <div className="bv-explore-active-actions">
                  {searchInput.trim().length > 0 && (
                    <Badge variant="outline">Từ khóa: “{searchInput.trim()}”</Badge>
                  )}
                  {category !== 'all' && <Badge variant="forest">{CATEGORY_LABELS[category]}</Badge>}
                  {stampOnly && <Badge variant="sunflower">Có dấu mộc</Badge>}
                  {savedOnly && <Badge variant="green">Đã lưu yêu thích</Badge>}
                  <button
                    type="button"
                    className="bv-clear-filters-btn"
                    onClick={clearAllFilters}
                  >
                    <RotateCcw size={14} aria-hidden />
                    <span>Xóa bộ lọc</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          3. FILTERED VIEW OR EDITORIAL 3-CHAPTER RHYTHM
         ===================================================================== */}
      {hasActiveFilter ? (
        <section className="section bv-explore-results">
          <Container>
            {filteredDestinations.length > 0 ? (
              <div className="bv-explore-cards-grid">
                {filteredDestinations.map((dest) =>
                  renderCard(dest, {
                    meta:
                      dest.kind === 'service-group'
                        ? `Nhóm dịch vụ · ${dest.durationLabel}`
                        : dest.durationLabel,
                  }),
                )}
              </div>
            ) : (
              <EmptyState
                eyebrow="KHÔNG TÌM THẤY KẾT QUẢ"
                title="Chưa có điểm đến phù hợp với bộ lọc hiện tại"
                icon={<Compass size={22} strokeWidth={1.5} />}
                action={
                  <Button
                    variant="primary"
                    leftIcon={<X size={15} aria-hidden />}
                    onClick={clearAllFilters}
                  >
                    Xóa toàn bộ bộ lọc
                  </Button>
                }
              >
                Bạn có thể thử tìm bằng từ khóa ngắn hơn (có dấu hoặc không dấu), bỏ bớt điều kiện
                dấu mộc / đã lưu, hoặc quay về toàn bộ danh mục 20 điểm đến Ba Vì.
              </EmptyState>
            )}
          </Container>
        </section>
      ) : (
        <>
          {/* -----------------------------------------------------------------
              CHAPTER 01: THIÊN NHIÊN & CẢNH QUAN
             ----------------------------------------------------------------- */}
          <section id="chapter-nature" className="section bv-explore-chapter">
            <Container>
              <SectionHeading
                eyebrow={EXPLORE_CHAPTERS[0].eyebrow}
                title={EXPLORE_CHAPTERS[0].title}
                description={EXPLORE_CHAPTERS[0].description}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => updateFilterParam({ category: 'nature' })}
                  >
                    Lọc riêng nhóm Thiên nhiên
                  </Button>
                }
              />

              <div className="bv-explore-lead-split">
                <div className="bv-explore-lead-card">
                  {renderCard(natureLead, {
                    featured: true,
                    meta: `${natureLead.durationLabel} · Điểm chính D01`,
                  })}
                </div>

                <aside className="bv-explore-parent-note" aria-label="Điểm thuộc Vườn quốc gia Ba Vì">
                  <span className="eyebrow">CẤU TRÚC ĐIỂM CHA &amp; ĐIỂM CON (D01)</span>
                  <h3>Ba điểm nổi bật bên trong Vườn quốc gia</h3>
                  <p>
                    Khi tham quan các điểm sau trong cùng một lượt vào cổng Vườn quốc gia Ba Vì, dự
                    toán hành trình chỉ tính vé vào Vườn một lần để tránh tính trùng chi phí:
                  </p>
                  <ul className="bv-explore-sublist">
                    {getChildDestinations('D01').map((child) => (
                      <li key={child.id}>
                        <Link to={buildDestinationDetailRoute(child.slug)}>
                          <span>
                            <strong>{child.name}</strong>
                            <small>
                              {child.durationLabel} · {child.topicLabel}
                            </small>
                          </span>
                          <ArrowUpRight size={15} aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>

              <div className="bv-explore-cards-grid bv-explore-chapter-grid">
                {naturePrimaryIds.map((id) => renderCard(EXPLORE_DESTINATION_BY_ID[id]))}
              </div>

              <div className="bv-explore-subband">
                <div className="bv-explore-subband-head">
                  <span className="eyebrow">CÁC ĐIỂM CẢNH QUAN THUỘC VƯỜN QUỐC GIA BA VÌ</span>
                  <p>Thuộc nhóm Thiên nhiên &amp; Cảnh quan (dùng chung cổng vào D01)</p>
                </div>
                <div className="bv-explore-cards-grid bv-explore-cards-two">
                  {natureSubIds.map((id) =>
                    renderCard(EXPLORE_DESTINATION_BY_ID[id], {
                      meta: `${EXPLORE_DESTINATION_BY_ID[id].durationLabel} · Thuộc D01`,
                    }),
                  )}
                </div>
              </div>
            </Container>
          </section>

          <TanVienDivider />

          {/* -----------------------------------------------------------------
              CHAPTER 02: VĂN HÓA & DI SẢN
             ----------------------------------------------------------------- */}
          <section id="chapter-heritage" className="section section-tint bv-explore-chapter">
            <Container>
              <SectionHeading
                eyebrow={EXPLORE_CHAPTERS[1].eyebrow}
                title={EXPLORE_CHAPTERS[1].title}
                description={EXPLORE_CHAPTERS[1].description}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => updateFilterParam({ category: 'heritage' })}
                  >
                    Lọc riêng nhóm Di sản
                  </Button>
                }
              />

              <div className="bv-explore-heritage-lead">
                {renderCard(heritageLead, {
                  featured: true,
                  meta: `${heritageLead.durationLabel} · Cần đăng ký đoàn trước`,
                })}
              </div>

              <div className="bv-explore-cards-grid bv-explore-chapter-grid">
                {heritageSecondaryIds.map((id) => {
                  const item = EXPLORE_DESTINATION_BY_ID[id];
                  return renderCard(item, {
                    meta: item.parent_id ? `${item.durationLabel} · Thuộc D01` : item.durationLabel,
                  });
                })}
              </div>

              <div className="bv-muong-highlight">
                <div className="bv-muong-media">
                  <Media
                    label={muongSlot.alt}
                    path={muongSlot.src}
                    variant={MUONG_CULTURAL_HIGHLIGHT.mood}
                    aspectRatio="4/3"
                    caption="Dệt thổ cẩm của người Mường · Ảnh tư liệu TTXVN"
                  />
                </div>
                <div className="bv-muong-copy">
                  <Badge variant="outline">{MUONG_CULTURAL_HIGHLIGHT.eyebrow}</Badge>
                  <h3>{MUONG_CULTURAL_HIGHLIGHT.title}</h3>
                  <p>{MUONG_CULTURAL_HIGHLIGHT.description}</p>
                  <ul>
                    {MUONG_CULTURAL_HIGHLIGHT.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="bv-muong-note">{MUONG_CULTURAL_HIGHLIGHT.verificationNote}</p>
                </div>
              </div>
            </Container>
          </section>

          {/* -----------------------------------------------------------------
              CHAPTER 03: TRẢI NGHIỆM & NGHỈ DƯỠNG
             ----------------------------------------------------------------- */}
          <section id="chapter-experience" className="section bv-explore-chapter">
            <Container>
              <SectionHeading
                eyebrow={EXPLORE_CHAPTERS[2].eyebrow}
                title={EXPLORE_CHAPTERS[2].title}
                description={EXPLORE_CHAPTERS[2].description}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => updateFilterParam({ category: 'experience' })}
                  >
                    Lọc riêng nhóm Trải nghiệm
                  </Button>
                }
              />

              <div className="bv-explore-experience-lead">
                <div>
                  {renderCard(experienceLead, {
                    featured: true,
                    meta: `${experienceLead.durationLabel} · Khu du lịch Ao Vua`,
                  })}
                </div>
                <aside className="bv-explore-tea-callout">
                  <span className="eyebrow">GỢI Ý TRẢI NGHIỆM NÔNG NGHIỆP BẢN ĐỊA</span>
                  <h3>Trải nghiệm hái chè và thưởng trà tại Ba Trại</h3>
                  <p>
                    Theo chân người trồng chè Ba Trại, tìm hiểu cách lựa chọn từng búp non, khám phá
                    quy trình chế biến và thưởng thức hương vị của chén trà vừa pha (cần hẹn trước
                    với cơ sở).
                  </p>
                  <Link to={buildDestinationDetailRoute(EXPLORE_DESTINATION_BY_ID.D13.slug)} className="text-link">
                    <span>Xem chi tiết Đồi chè Ba Trại</span>
                    <ArrowUpRight size={15} aria-hidden />
                  </Link>
                </aside>
              </div>

              <div className="bv-explore-service-notice">
                <Badge variant="sunflower">Nhóm dịch vụ tại Ba Vì (D15–D20)</Badge>
                <p>
                  Sáu thẻ dưới đây đại diện cho các <strong>nhóm dịch vụ địa phương</strong> (trang
                  trại, bãi cắm trại, tắm lá thuốc, cơ sở đặc sản, khu nghỉ dưỡng &amp; homestay/villa).
                  Tên cơ sở, địa chỉ và chỉ đường cụ thể chỉ hiển thị khi xác nhận đối tác.
                </p>
              </div>

              <div className="bv-explore-cards-grid">
                {experienceServiceGroupIds.map((id) =>
                  renderCard(EXPLORE_DESTINATION_BY_ID[id], {
                    meta: `Nhóm dịch vụ · ${EXPLORE_DESTINATION_BY_ID[id].durationLabel}`,
                  }),
                )}
              </div>
            </Container>
          </section>
        </>
      )}

      {/* =====================================================================
          4. CLOSING JOURNEY BRIDGE BAND
         ===================================================================== */}
      <section className="section bv-explore-closing bv-dark-surface">
        <Container className="bv-explore-closing-inner">
          <div>
            <p className="eyebrow bv-explore-closing-eyebrow">HÀNH TRÌNH TIẾP THEO</p>
            <h2>Đã chọn được những điểm dừng ưng ý tại Ba Vì?</h2>
            <p>
              Hãy kết nối các điểm yêu thích vào trình thiết kế hành trình để dự toán thời lượng,
              chi phí tham khảo và lộ trình phù hợp cho chuyến đi sắp tới.
            </p>
          </div>
          <div className="bv-explore-closing-actions">
            <ButtonLink to={ROUTES.JOURNEY_DESIGN} variant="light" size="lg">
              Thiết kế hành trình Ba Vì
            </ButtonLink>
            <Button
              variant="secondary"
              size="lg"
              leftIcon={<Heart size={16} aria-hidden />}
              onClick={() => {
                updateFilterParam({ saved: '1' });
                scrollToSection('explore-filters');
              }}
            >
              Xem điểm đã lưu ({favoriteIds.length})
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
