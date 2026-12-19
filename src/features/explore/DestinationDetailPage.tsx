import {
  AlertCircle,
  Calendar,
  Clock,
  Compass,
  Heart,
  MapPin,
  Stamp as StampIcon,
  Ticket,
  Umbrella,
  Users,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { TextReveal } from '../../components/motion';
import {
  Badge,
  Breadcrumb,
  Button,
  ButtonLink,
  Container,
  DestinationCard,
  EmptyState,
  ImageGallery,
  Media,
  PageHero,
  SectionHeading,
  TopographicBackdrop,
  useToast,
} from '../../components/ui';
import { getDestinationAssetSlot } from '../../config/assets';
import { buildDestinationDetailRoute, ROUTES } from '../../constants';
import {
  CATEGORY_LABELS,
  EXPLORE_DESTINATION_BY_ID,
  findDestinationBySlugOrId,
  getChildDestinations,
  getRelatedDestinations,
  getStampForDestination,
  KIND_LABELS,
} from '../../data/destinations';
import { useDestinationFavoritesStore } from '../../stores/destinationFavorites';
import { formatVnd } from '../../utils';

export function DestinationDetailPage() {
  const { slugOrId } = useParams<{ slugOrId: string }>();
  const { showToast } = useToast();
  const favoriteIds = useDestinationFavoritesStore((s) => s.favoriteIds);
  const toggleFavorite = useDestinationFavoritesStore((s) => s.toggleFavorite);

  const destination = findDestinationBySlugOrId(slugOrId);

  if (!destination) {
    return (
      <div className="bv-detail-not-found">
        <PageHero
          eyebrow="KHÁM PHÁ BA VÌ · 404"
          title="Chưa tìm thấy điểm đến này"
          description="Mã hoặc đường dẫn địa điểm không tồn tại trong danh mục Khám phá Ba Vì."
          breadcrumbs={[
            { label: 'Trang chủ', to: ROUTES.HOME },
            { label: 'Khám phá Ba Vì', to: ROUTES.EXPLORE },
            { label: 'Không tìm thấy' },
          ]}
        />
        <Container className="section">
          <EmptyState
            eyebrow="ĐỊA ĐIỂM KHÔNG TỒN TẠI"
            title="Mời bạn quay lại danh mục 20 điểm & nhóm dịch vụ Ba Vì"
            icon={<Compass size={22} strokeWidth={1.5} />}
            action={
              <div className="bv-detail-empty-actions">
                <ButtonLink to={ROUTES.EXPLORE} variant="primary">
                  Về trang Khám phá Ba Vì
                </ButtonLink>
                <ButtonLink to={ROUTES.HOME} variant="secondary">
                  Về trang chủ
                </ButtonLink>
              </div>
            }
          >
            Bạn có thể tìm kiếm trực tiếp theo tên địa điểm (có dấu hoặc không dấu) hoặc duyệt theo
            ba nhóm: Thiên nhiên &amp; Cảnh quan, Văn hóa &amp; Di sản, Trải nghiệm &amp; Nghỉ dưỡng.
          </EmptyState>
        </Container>
      </div>
    );
  }

  const slot = getDestinationAssetSlot(destination.id);
  const stamp = getStampForDestination(destination.id);
  const parentDestination = destination.parent_id
    ? EXPLORE_DESTINATION_BY_ID[destination.parent_id]
    : undefined;
  const childDestinations = getChildDestinations(destination.id);
  const relatedDestinations = getRelatedDestinations(destination);
  const favoriteSet = new Set(favoriteIds);
  const isSaved = favoriteSet.has(destination.id);
  const isServiceGroup = destination.kind === 'service-group';
  const journeyHref = `${ROUTES.JOURNEY_DESIGN}?destination=${encodeURIComponent(destination.id)}`;

  const handleToggleSave = (target = destination) => {
    const res = toggleFavorite(target.id);
    if (!res.ok) {
      showToast({
        title: 'Không thể cập nhật yêu thích',
        description: 'Bộ nhớ trình duyệt gặp giới hạn dung lượng. Trạng thái trước đó được giữ nguyên.',
        variant: 'warning',
      });
      return;
    }
    showToast({
      title: res.isFavorite ? `Đã lưu ${target.name}` : `Đã bỏ lưu ${target.name}`,
      description: res.isFavorite
        ? 'Đã đồng bộ vào danh sách Yêu thích trên thanh điều hướng.'
        : 'Đã gỡ khỏi danh sách điểm đến yêu thích.',
      variant: 'success',
    });
  };

  return (
    <div className="bv-detail-page">
      {/* =====================================================================
          1. DESTINATION CINEMATIC HERO
         ===================================================================== */}
      <section className="bv-detail-hero">
        <div className="bv-detail-hero-media" aria-hidden="true">
          <Media
            label={destination.name}
            path={slot.src}
            variant={destination.mood}
            showPlaceholderBadge={false}
          />
        </div>
        <div className="bv-detail-hero-scrim" aria-hidden="true" />
        <TopographicBackdrop className="bv-detail-hero-topo" />

        <Container className="bv-detail-hero-inner">
          <Breadcrumb
            items={[
              { label: 'Trang chủ', to: ROUTES.HOME },
              { label: 'Khám phá Ba Vì', to: ROUTES.EXPLORE },
              {
                label: CATEGORY_LABELS[destination.category],
                to: `${ROUTES.EXPLORE}?category=${destination.category}`,
              },
              { label: destination.name },
            ]}
            theme="dark"
            className="bv-detail-breadcrumb"
          />

          <div className="bv-detail-badges">
            <Badge variant="ivory">{CATEGORY_LABELS[destination.category]}</Badge>
            <Badge variant="outline">{KIND_LABELS[destination.kind]}</Badge>
            {stamp && (
              <Badge variant="sunflower">
                Dấu mộc {stamp.id} · {stamp.name}
              </Badge>
            )}
            {destination.seasonal && <Badge variant="green">Trải nghiệm theo mùa</Badge>}
            {destination.reservation_required && <Badge variant="simulation">Cần hẹn/đặt trước</Badge>}
          </div>

          <TextReveal>
            <h1 className="bv-detail-title">{destination.name}</h1>
          </TextReveal>
          <p className="bv-detail-tagline">{destination.tagline}</p>

          <div className="bv-detail-hero-actions">
            <Button
              variant={isSaved ? 'accent' : 'light'}
              size="lg"
              aria-pressed={isSaved}
              leftIcon={<Heart size={17} fill={isSaved ? 'currentColor' : 'none'} aria-hidden />}
              onClick={() => handleToggleSave(destination)}
            >
              {isSaved ? 'Đã lưu điểm đến' : 'Lưu vào yêu thích'}
            </Button>
            <ButtonLink to={journeyHref} variant="secondary" size="lg">
              Đưa vào Hành trình Ba Vì
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          2. MAIN STORYTELLING + STICKY FACT SIDEBAR
         ===================================================================== */}
      <section className="section bv-detail-body">
        <Container className="bv-detail-layout">
          <div className="bv-detail-main">
            {/* Conditional Parent or Service-Group Transparency Notice */}
            {parentDestination && (
              <div className="bv-detail-notice" role="note">
                <AlertCircle size={18} aria-hidden />
                <div>
                  <strong>Thuộc khuôn viên {parentDestination.name} ({parentDestination.id})</strong>
                  <p>
                    Khi tham quan điểm này trong cùng một lượt vào cổng{' '}
                    <Link to={buildDestinationDetailRoute(parentDestination.slug)}>
                      {parentDestination.name}
                    </Link>
                    , vé vào Vườn quốc gia chỉ tính một lần (không tính trùng vé cổng).
                  </p>
                </div>
              </div>
            )}

            {isServiceGroup && (
              <div className="bv-detail-notice is-service" role="note">
                <AlertCircle size={18} aria-hidden />
                <div>
                  <strong>Nhóm dịch vụ địa phương · Cần xác nhận cơ sở cụ thể</strong>
                  <p>
                    Trang này giới thiệu nhóm dịch vụ <strong>{destination.name}</strong> (
                    {destination.id}). Để giữ tính chính xác, hệ thống không gán tọa độ giả hay tên
                    đơn vị chưa kiểm chứng; địa chỉ và lịch đặt chỗ cụ thể sẽ hiển thị khi xác nhận
                    đối tác.
                  </p>
                </div>
              </div>
            )}

            {/* Intro & Highlights */}
            <div className="bv-detail-block">
              <p className="eyebrow">GIỚI THIỆU ĐIỂM ĐẾN</p>
              <h2>Câu chuyện &amp; điểm nhấn</h2>
              <p className="bv-detail-lead">{destination.shortIntro}</p>
              {destination.storyParagraphs.map((paragraph, idx) => (
                <p key={idx} className="bv-detail-paragraph">
                  {paragraph}
                </p>
              ))}

              <ul className="bv-detail-highlights">
                {destination.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Experiences */}
            {destination.experiences && destination.experiences.length > 0 && (
              <div className="bv-detail-block">
                <p className="eyebrow">TRẢI NGHIỆM NÊN KHÁM PHÁ</p>
                <h2>Hoạt động gợi ý tại đây</h2>
                <ol className="bv-detail-exp-list">
                  {destination.experiences.map((exp, idx) => (
                    <li key={exp}>
                      <span className="bv-detail-exp-num">0{idx + 1}</span>
                      <span>{exp}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Child destinations (for D01 Vườn quốc gia Ba Vì) */}
            {childDestinations.length > 0 && (
              <div className="bv-detail-block">
                <p className="eyebrow">CÁC ĐIỂM BÊN TRONG KHUÔN VIÊN</p>
                <h2>Điểm tham quan trực thuộc {destination.name}</h2>
                <p className="bv-detail-paragraph">
                  Các điểm dưới đây nằm trong cùng khuôn viên {destination.id} và dùng chung vé vào
                  cổng khi đi trong cùng một lượt:
                </p>
                <div className="bv-detail-child-grid">
                  {childDestinations.map((child) => (
                    <Link
                      key={child.id}
                      to={buildDestinationDetailRoute(child.slug)}
                      className="bv-detail-child-card"
                    >
                      <span className="eyebrow">{child.id} · {child.topicLabel}</span>
                      <strong>{child.name}</strong>
                      <p>{child.shortIntro}</p>
                      <small>{child.durationLabel}</small>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Gallery */}
            <div className="bv-detail-block">
              <p className="eyebrow">THƯ VIỆN HÌNH ẢNH</p>
              <h2>
                {destination.galleryItems.some((item) => Boolean(item.path))
                  ? 'Không gian hình ảnh điểm đến'
                  : 'Không gian minh họa (Chờ ảnh chính thức từ khách hàng)'}
              </h2>
              <ImageGallery
                key={destination.id}
                items={destination.galleryItems}
                aspectRatio="16/9"
                allowLightbox
              />
            </div>

            {/* Facilities, Suitability & Needs Confirmation */}
            <div className="bv-detail-block bv-detail-info-grid">
              {destination.facilities && destination.facilities.length > 0 && (
                <div className="bv-detail-info-card">
                  <h3>Tiện ích &amp; không gian</h3>
                  <ul>
                    {destination.facilities.map((fac) => (
                      <li key={fac}>{fac}</li>
                    ))}
                  </ul>
                </div>
              )}

              {destination.suitable_for && destination.suitable_for.length > 0 && (
                <div className="bv-detail-info-card">
                  <h3>
                    <Users size={16} aria-hidden />
                    <span>Đối tượng phù hợp</span>
                  </h3>
                  <ul>
                    {destination.suitable_for.map((group) => (
                      <li key={group}>{group}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bv-detail-info-card bv-detail-confirm-card">
                <h3>Hạng mục cần xác nhận trước chuyến đi</h3>
                <ul>
                  {destination.needsConfirmation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              {(destination.rain_fallback || destination.accessibility) && (
                <div className="bv-detail-info-card">
                  <h3>
                    <Umbrella size={16} aria-hidden />
                    <span>Khả năng tiếp cận &amp; thời tiết</span>
                  </h3>
                  {destination.accessibility && <p>{destination.accessibility}</p>}
                  {destination.rain_fallback && (
                    <p>
                      <strong>Phương án khi mưa:</strong> {destination.rain_fallback}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Passport Stamp Integration (Read-only navigation via STAMP_REGISTRY) */}
            {stamp && (
              <div className="bv-detail-stamp-card">
                <div className="bv-detail-stamp-badge" aria-hidden="true">
                  <StampIcon size={24} />
                  <span>{stamp.id}</span>
                </div>
                <div className="bv-detail-stamp-copy">
                  <span className="eyebrow">DẤU MỘC HỘ CHIẾU BA VÌ (MÔ PHỎNG)</span>
                  <h3>
                    Dấu mộc {stamp.id}: {stamp.name}
                  </h3>
                  <p>
                    Biểu tượng gợi ý: <strong>{stamp.illustrationLabel}</strong>. Điểm đến này thuộc
                    bộ 12 dấu mộc khám phá trong Hộ chiếu Ba Vì.
                  </p>
                </div>
                <ButtonLink to={ROUTES.PASSPORT} variant="primary">
                  Mở Hộ chiếu Ba Vì
                </ButtonLink>
              </div>
            )}
          </div>

          {/* Sticky Sidebar Facts */}
          <aside className="bv-detail-sidebar" aria-label="Thông tin tham khảo điểm đến">
            <div className="bv-detail-fact-box">
              <div className="bv-detail-fact-head">
                <span className="eyebrow">THÔNG TIN THAM KHẢO · {destination.id}</span>
                <Badge variant={destination.verification_status === 'estimated' ? 'sunflower' : 'outline'}>
                  {destination.verification_status === 'estimated'
                    ? 'Tham khảo từ mẫu'
                    : 'Chờ xác nhận chi tiết'}
                </Badge>
              </div>

              <dl className="bv-detail-facts">
                <div>
                  <dt>
                    <Clock size={15} aria-hidden />
                    <span>Thời gian tham quan</span>
                  </dt>
                  <dd>{destination.durationLabel}</dd>
                </div>

                <div>
                  <dt>
                    <Calendar size={15} aria-hidden />
                    <span>Thời điểm phù hợp</span>
                  </dt>
                  <dd>{destination.season ?? 'Quanh năm (xác nhận theo thời tiết)'}</dd>
                </div>

                <div>
                  <dt>
                    <Clock size={15} aria-hidden />
                    <span>Giờ hoạt động</span>
                  </dt>
                  <dd>{destination.opening_hours ?? 'Chờ xác nhận giờ mở cửa chính thức'}</dd>
                </div>

                <div>
                  <dt>
                    <Ticket size={15} aria-hidden />
                    <span>Giá vé &amp; chi phí tham khảo</span>
                  </dt>
                  <dd>
                    {typeof destination.adult_price === 'number' && (
                      <strong className="bv-detail-price">
                        Vé tham quan mẫu: {formatVnd(destination.adult_price)} / người lớn
                        {typeof destination.parking_fee === 'number'
                          ? ` · Gửi xe ~${formatVnd(destination.parking_fee)}`
                          : ''}
                      </strong>
                    )}
                    <span>
                      {destination.feeNote ??
                        'Chờ xác nhận mức vé hoặc chi phí dịch vụ theo cơ sở cụ thể.'}
                    </span>
                  </dd>
                </div>

                <div>
                  <dt>
                    <MapPin size={15} aria-hidden />
                    <span>Vị trí &amp; di chuyển</span>
                  </dt>
                  <dd>{destination.locationNote}</dd>
                </div>
              </dl>

              <div className="bv-detail-sidebar-actions">
                <Button
                  variant={isSaved ? 'accent' : 'primary'}
                  fullWidth
                  aria-pressed={isSaved}
                  leftIcon={<Heart size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden />}
                  onClick={() => handleToggleSave(destination)}
                >
                  {isSaved ? 'Đã lưu trong Yêu thích' : 'Lưu điểm đến'}
                </Button>
                <ButtonLink to={journeyHref} variant="secondary" className="bv-detail-full-link">
                  Đưa vào Hành trình Ba Vì
                </ButtonLink>
              </div>
            </div>
          </aside>
        </Container>
      </section>

      {/* =====================================================================
          3. RELATED DESTINATIONS
         ===================================================================== */}
      {relatedDestinations.length > 0 && (
        <section className="section section-tint bv-detail-related">
          <Container>
            <SectionHeading
              eyebrow="ĐIỂM ĐẾN LIÊN QUAN"
              title="Tiếp nối hành trình tại Ba Vì"
              description="Các điểm tham quan và trải nghiệm thuận tuyến hoặc cùng mạch câu chuyện."
              action={
                <ButtonLink to={ROUTES.EXPLORE} variant="secondary" size="sm">
                  Xem toàn bộ 20 điểm
                </ButtonLink>
              }
            />

            <div className="bv-explore-cards-grid bv-detail-related-grid">
              {relatedDestinations.map((rel) => {
                const relSlot = getDestinationAssetSlot(rel.id);
                return (
                  <DestinationCard
                    key={rel.id}
                    title={rel.name}
                    categoryLabel={CATEGORY_LABELS[rel.category]}
                    description={rel.shortIntro}
                    to={buildDestinationDetailRoute(rel.slug)}
                    ctaLabel={rel.ctaLabel}
                    imagePath={relSlot.src}
                    mood={rel.mood}
                    meta={rel.durationLabel}
                    isFavorite={favoriteSet.has(rel.id)}
                    onToggleFavorite={() => handleToggleSave(rel)}
                  />
                );
              })}
            </div>
          </Container>
        </section>
      )}
    </div>
  );
}
