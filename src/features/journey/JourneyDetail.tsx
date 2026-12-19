import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  CloudRain,
  MapPin,
  MessageSquare,
  Share2,
} from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  EmptyState,
  Media,
  PageHero,
  Tabs,
  useToast,
  type TabItem,
} from '../../components/ui';
import { getJourneyAssetSlot } from '../../config/assets';
import { EXPLORE_DESTINATION_BY_ID } from '../../data/destinations';
import { findItineraryByIdOrSlug } from '../../data/itineraries';
import { useSavedJourneysStore } from '../../stores/savedJourneys';
import type { DestinationId, TravelPreferences } from '../../types';
import { formatTripDuration, isDestinationId } from '../../utils';
import { JourneyConsultationModal } from './components/JourneyConsultationModal';
import { JourneyCostBreakdown } from './components/JourneyCostBreakdown';
import { JourneyRouteMap } from './components/JourneyRouteMap';
import {
  buildJourneyShareUrl,
  createInitialJourneyPreferences,
  estimateJourneyCost,
  getWeatherFallbackRules,
  parseJourneyShareParams,
  type JourneyCostEstimateOptions,
} from './engine';

interface JourneyLocationState {
  preferences?: TravelPreferences;
  costOptions?: JourneyCostEstimateOptions;
}

const TRANSPORT_LABELS: Readonly<Record<string, string>> = {
  motorbike: 'Xe máy',
  car: 'Ô tô cá nhân',
  'bus-shuttle': 'Xe buýt & trung chuyển',
  'rental-car': 'Ô tô thuê',
  'tour-bus': 'Xe đoàn',
};

const ACCOM_LABELS: Readonly<Record<string, string>> = {
  hotel: 'Khách sạn',
  homestay: 'Homestay',
  resort: 'Khu nghỉ dưỡng',
  villa: 'Villa',
  camping: 'Khu cắm trại',
  'already-booked': 'Đã có chỗ ở',
  suggest: 'Linh hoạt',
};

/**
 * Full itinerary detail page at `/hanh-trinh/:slugOrId`.
 * Preserves customized cost estimates when navigated from the planner and gracefully falls back
 * to canonical sample parameters on direct URL access or page reload.
 */
export function JourneyDetail() {
  const { slugOrId } = useParams<{ slugOrId: string }>();
  const location = useLocation();
  const state = (location.state as JourneyLocationState | null) ?? null;
  const { showToast } = useToast();

  const hydrated = useSavedJourneysStore((s) => s.hydrated);
  const hydrate = useSavedJourneysStore((s) => s.hydrate);
  const savedJourneys = useSavedJourneysStore((s) => s.savedJourneys);
  const saveJourney = useSavedJourneysStore((s) => s.saveJourney);

  const [shareUrlBox, setShareUrlBox] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  useEffect(() => {
    setShareUrlBox(null);
  }, [location.pathname, location.search]);

  const template = findItineraryByIdOrSlug(slugOrId);

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const savedParamId = searchParams.get('saved');
  const savedRecord = savedParamId
    ? savedJourneys.find((item) => item.id === savedParamId)
    : undefined;
  const savedMissing = Boolean(savedParamId && hydrated && !savedRecord);

  const shareParsed = useMemo(
    () => (template ? parseJourneyShareParams(location.search, template) : null),
    [location.search, template],
  );

  if (!template) {
    return (
      <>
        <PageHero
          eyebrow="HÀNH TRÌNH BA VÌ"
          title="Chưa tìm thấy lịch trình"
          description="Mã hoặc đường dẫn lịch trình không tồn tại trong bộ 30 lịch trình mẫu."
          breadcrumbs={[
            { label: 'Trang chủ', to: '/' },
            { label: 'Hành trình Ba Vì', to: '/hanh-trinh' },
            { label: 'Không tìm thấy' },
          ]}
        />
        <section className="journey-section">
          <Container>
            <EmptyState
              eyebrow="404"
              title="Lịch trình không tồn tại"
              action={<ButtonLink to="/hanh-trinh">Quay lại Gợi ý hành trình</ButtonLink>}
            >
              Mời bạn quay về trang Hành trình Ba Vì để chọn lại từ bảng hỏi hoặc duyệt danh sách
              30 lịch trình mẫu BV01–BV30.
            </EmptyState>
          </Container>
        </section>
      </>
    );
  }

  const effectivePreferences: TravelPreferences =
    state?.preferences ??
    savedRecord?.preferences ??
    shareParsed?.preferences ?? {
      ...createInitialJourneyPreferences(),
      companion: template.suitableCompanions[0] ?? 'friends',
      adults: template.sampleGroupSize,
      children: 0,
      duration: template.duration.preset,
      durationSpec: template.duration,
      origin: template.defaultOrigin,
      transport: template.defaultTransport,
      accommodation: template.defaultAccommodation,
      interests: template.interests.slice(0, 3),
      style: template.styles[0] ?? 'balanced',
    };

  const costOptions: JourneyCostEstimateOptions =
    state?.costOptions ?? savedRecord?.costOptions ?? shareParsed?.costOptions ?? {};
  const costEstimate = estimateJourneyCost(template, effectivePreferences, costOptions);
  const weatherRules = getWeatherFallbackRules(template);
  const coverSlot = getJourneyAssetSlot(template.coverSlotId);

  const handleSave = () => {
    const res = saveJourney({
      template,
      preferences: effectivePreferences,
      costOptions,
    });
    if (res.ok) {
      setSavedFeedback(true);
      showToast({
        variant: 'success',
        title: 'Đã lưu hành trình',
        description: `${template.id} — ${template.title} đã được lưu trên trình duyệt.`,
      });
      setTimeout(() => setSavedFeedback(false), 2500);
    } else {
      showToast({
        variant: 'warning',
        title: 'Không thể lưu hành trình',
        description:
          res.error === 'quota-exceeded'
            ? 'Bộ nhớ trình duyệt đã đầy.'
            : 'Có lỗi khi ghi dữ liệu xuống LocalStorage.',
      });
    }
  };

  const handleShare = async () => {
    const built = buildJourneyShareUrl(template, effectivePreferences, costOptions);
    setShareUrlBox(built.url);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(built.url);
        showToast({
          variant: 'success',
          title: 'Đã sao chép liên kết chia sẻ',
          description: 'Liên kết chỉ chứa tham số chuyến đi, không kèm thông tin cá nhân.',
        });
      }
    } catch {
      showToast({
        variant: 'info',
        title: 'Sẵn sàng sao chép thủ công',
        description: 'Vui lòng sao chép liên kết trong hộp bên dưới.',
      });
    }
  };

  const dayTabs: TabItem[] = template.days.map((day) => ({
    id: `day-${day.dayNumber}`,
    label: `Ngày ${day.dayNumber}`,
    content: (
      <div className="journey-shell" style={{ gap: '1rem', paddingTop: '1rem' }}>
        <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          {day.title}
        </h3>
        <ol className="journey-timeline">
          {day.stops.map((stop, idx) => {
            const dest =
              stop.destinationId && isDestinationId(stop.destinationId)
                ? EXPLORE_DESTINATION_BY_ID[stop.destinationId as DestinationId]
                : undefined;
            return (
              <li key={`${day.dayNumber}-${idx}`} className="journey-stop">
                <span className="journey-stop-time">
                  {stop.start === stop.end ? stop.start : `${stop.start} – ${stop.end}`}
                </span>
                <div className="journey-stop-content">
                  <p className="journey-stop-label">{stop.label}</p>
                  <div className="journey-stop-tags">
                    {dest && (
                      <Link className="journey-dest-chip" to={`/kham-pha/${dest.slug}`}>
                        <MapPin size={12} aria-hidden />
                        {dest.name}
                      </Link>
                    )}
                    {stop.isTicketCoveredByParent && (
                      <Badge variant="green">Chung vé cổng VQG (D01)</Badge>
                    )}
                    {stop.needsConfirmation && (
                      <Badge variant="simulation">Cần xác nhận thực tế</Badge>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    ),
  }));

  return (
    <>
      <PageHero
        eyebrow={`${template.id} · ${formatTripDuration(template.duration).toUpperCase()}`}
        title={template.title}
        description={template.tagline}
        breadcrumbs={[
          { label: 'Trang chủ', to: '/' },
          { label: 'Hành trình Ba Vì', to: '/hanh-trinh' },
          { label: template.id },
        ]}
        actions={
          <ButtonLink to="/hanh-trinh" variant="light" showArrow={false}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <ArrowLeft size={15} aria-hidden />
              <span>Quay lại Gợi ý hành trình</span>
            </span>
          </ButtonLink>
        }
      />

      <section className="journey-section">
        <Container>
          <div className="journey-shell">
            {savedMissing && (
              <div className="journey-notice journey-notice-warning" role="status">
                <AlertTriangle size={18} aria-hidden />
                <div>
                  Không tìm thấy bản lưu hành trình theo mã trong đường dẫn (có thể đã bị xóa).
                  Đang hiển thị khung lịch trình mẫu của {template.id}.
                </div>
              </div>
            )}

            {shareParsed?.hadInvalidParams && shareParsed.fallbackNotice && (
              <div className="journey-notice journey-notice-warning" role="status">
                <AlertTriangle size={18} aria-hidden />
                <div>{shareParsed.fallbackNotice}</div>
              </div>
            )}

            <div className="journey-action-bar" role="group" aria-label="Thao tác với hành trình">
              <div className="journey-action-bar-group">
                <Button
                  variant={savedFeedback ? 'secondary' : 'primary'}
                  size="sm"
                  leftIcon={savedFeedback ? <Check size={15} aria-hidden /> : <Bookmark size={15} aria-hidden />}
                  onClick={handleSave}
                >
                  {savedFeedback ? 'Đã lưu hành trình' : 'Lưu hành trình'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Share2 size={15} aria-hidden />}
                  onClick={() => void handleShare()}
                >
                  Chia sẻ liên kết
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<MessageSquare size={15} aria-hidden />}
                  onClick={() => setConsultOpen(true)}
                >
                  Yêu cầu tư vấn (Mô phỏng)
                </Button>
              </div>
              <Badge variant="simulation">Không gửi dữ liệu ra ngoài</Badge>
            </div>

            {shareUrlBox && (
              <div className="journey-share-box" role="status">
                <label htmlFor="journey-share-url">
                  Liên kết chia sẻ (không chứa thông tin cá nhân)
                </label>
                <input
                  id="journey-share-url"
                  type="text"
                  readOnly
                  className="journey-input"
                  value={shareUrlBox}
                  onFocus={(e) => e.currentTarget.select()}
                />
              </div>
            )}

            <div className="journey-detail-cover">
              <Media
                label={template.title}
                path={coverSlot.src}
                variant={coverSlot.mood}
                aspectRatio="21/9"
                placeholderText={coverSlot.recommendedSize}
              />
            </div>

            <div className="journey-detail-meta-strip">
              <div className="journey-meta-cell">
                <span className="journey-meta-label">Thời lượng</span>
                <span className="journey-meta-value">{formatTripDuration(template.duration)}</span>
              </div>
              <div className="journey-meta-cell">
                <span className="journey-meta-label">Quy mô dự toán</span>
                <span className="journey-meta-value">
                  {costEstimate.groupSize} người (mẫu {template.sampleGroupSize})
                </span>
              </div>
              <div className="journey-meta-cell">
                <span className="journey-meta-label">Phương tiện mẫu</span>
                <span className="journey-meta-value">
                  {TRANSPORT_LABELS[template.defaultTransport] ?? template.defaultTransport}
                </span>
              </div>
              <div className="journey-meta-cell">
                <span className="journey-meta-label">Lưu trú</span>
                <span className="journey-meta-value">
                  {template.defaultAccommodation
                    ? ACCOM_LABELS[template.defaultAccommodation] ?? template.defaultAccommodation
                    : 'Không qua đêm'}
                </span>
              </div>
            </div>

            <div className="journey-detail-grid">
              <div className="journey-shell">
                <section className="journey-panel" aria-labelledby="journey-overview-heading">
                  <div>
                    <p className="eyebrow">TỔNG QUAN</p>
                    <h2 id="journey-overview-heading" className="journey-panel-title">
                      Giới thiệu hành trình
                    </h2>
                  </div>
                  <p style={{ margin: 0, lineHeight: 1.7, color: 'var(--color-ink)' }}>
                    {template.summary}
                  </p>
                  <div className="journey-stop-tags">
                    {template.destinationIds.map((id) => {
                      const dest = isDestinationId(id)
                        ? EXPLORE_DESTINATION_BY_ID[id as DestinationId]
                        : undefined;
                      if (!dest) return <Badge key={id} variant="outline">{id}</Badge>;
                      return (
                        <Link key={id} className="journey-dest-chip" to={`/kham-pha/${dest.slug}`}>
                          <MapPin size={12} aria-hidden />
                          {dest.name}
                        </Link>
                      );
                    })}
                  </div>
                </section>

                <section className="journey-panel" aria-labelledby="journey-schedule-heading">
                  <div>
                    <p className="eyebrow">LỊCH TRÌNH DỰ KIẾN</p>
                    <h2 id="journey-schedule-heading" className="journey-panel-title">
                      Lịch trình chi tiết theo ngày
                    </h2>
                  </div>
                  {dayTabs.length === 1 ? (
                    dayTabs[0].content
                  ) : (
                    <Tabs
                      items={dayTabs}
                      variant="editorial"
                      ariaLabel="Chọn ngày trong lịch trình"
                    />
                  )}
                </section>

                <JourneyRouteMap template={template} />
              </div>

              <div className="journey-shell">
                <JourneyCostBreakdown
                  estimate={costEstimate}
                  isAlreadyBooked={effectivePreferences.accommodation === 'already-booked'}
                />

                <section className="journey-panel" aria-labelledby="journey-notes-heading">
                  <div>
                    <p className="eyebrow">LƯU Ý & THỜI TIẾT</p>
                    <h2 id="journey-notes-heading" className="journey-panel-title">
                      Chuẩn bị & phương án dự phòng
                    </h2>
                  </div>

                  {template.notes.length > 0 && (
                    <ul className="journey-notes-list">
                      {template.notes.map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  )}

                  <div className="journey-notice">
                    <CloudRain size={18} aria-hidden />
                    <div>
                      <strong>Nếu thời tiết thay đổi:</strong> {template.weatherFallback}
                    </div>
                  </div>

                  {weatherRules.length > 0 && (
                    <ul className="journey-notes-list">
                      {weatherRules.map((rule) => (
                        <li key={rule.activity}>
                          <strong>{rule.activity}:</strong> {rule.fallbackGuidance}
                        </li>
                      ))}
                    </ul>
                  )}

                  {template.requiresConfirmation && template.requiresConfirmation.length > 0 && (
                    <div className="journey-notice journey-notice-warning">
                      <div>
                        <strong>Thông tin cần xác nhận trước chuyến đi:</strong>
                        <ul className="journey-cost-pending-list">
                          {template.requiresConfirmation.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </section>

                <div className="journey-detail-actions">
                  <ButtonLink to="/hanh-trinh" variant="secondary">
                    Thiết kế hành trình khác
                  </ButtonLink>
                  <ButtonLink to="/kham-pha" variant="ghost">
                    Khám phá điểm đến
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <JourneyConsultationModal
        open={consultOpen}
        onClose={() => setConsultOpen(false)}
        template={template}
        defaultGroupSize={costEstimate.groupSize}
        defaultPreferredDate={effectivePreferences.departureDate}
      />
    </>
  );
}
