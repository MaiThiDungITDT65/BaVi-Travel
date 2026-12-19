import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, Bookmark } from 'lucide-react';
import { Badge, Button, EmptyState, Media, useToast } from '../../../components/ui';
import { getJourneyAssetSlot } from '../../../config/assets';
import { ITINERARY_BY_ID } from '../../../data/itineraries';
import { useSavedJourneysStore } from '../../../stores/savedJourneys';
import type { CanonicalItineraryTemplateId, TravelPreferences } from '../../../types';
import { formatTripDuration, formatVnd } from '../../../utils';
import type { JourneyCostEstimateOptions, JourneyRecommendationResult } from '../engine';
import { isOvernightTrip } from '../engine';

export interface JourneyResultsProps {
  result: JourneyRecommendationResult;
  preferences: TravelPreferences;
  costOptions: JourneyCostEstimateOptions;
  onJumpToStep: (step: 1 | 2 | 3) => void;
}

/**
 * Displays up to 3 recommendations from the offline rule-based engine ("Gợi ý hành trình").
 * Never labels recommendations as "AI" and never renders match percentages.
 */
export function JourneyResults({
  result,
  preferences,
  costOptions,
  onJumpToStep,
}: JourneyResultsProps) {
  const saveJourney = useSavedJourneysStore((s) => s.saveJourney);
  const { showToast } = useToast();

  const resolveRecoveryStep = (actionLabel: string): 1 | 2 | 3 => {
    const lower = actionLabel.toLowerCase();
    if (lower.includes('phương tiện') || lower.includes('chỗ ở')) return 3;
    return 1;
  };

  return (
    <div className="journey-shell" id="journey-results" aria-live="polite">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1rem',
        }}
      >
        <div>
          <p className="eyebrow">KẾT QUẢ GỢI Ý HÀNH TRÌNH</p>
          <h2 className="journey-panel-title" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.1rem)' }}>
            {result.recommendations.length > 0
              ? `${result.recommendations.length} gợi ý hành trình phù hợp`
              : 'Chưa có hành trình khớp điều kiện'}
          </h2>
          <p className="journey-helper" style={{ marginTop: '0.25rem' }}>
            Hiển thị tối đa 3 phương án theo bộ lọc thực tế; ưu tiên lý do phù hợp và tách rõ các
            hạng mục cần xác nhận.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => onJumpToStep(1)}>
          Điều chỉnh tiêu chí
        </Button>
      </div>

      {result.exceptions.map((ex) => (
        <div key={ex.type} className="journey-exception-card" role="alert">
          <h3>
            <AlertTriangle size={18} aria-hidden />
            {ex.title}
          </h3>
          <p>{ex.message}</p>
          <div className="journey-exception-actions">
            {ex.actions
              .filter(
                (action) =>
                  !(
                    action.toLowerCase().includes('chỗ ở') &&
                    !isOvernightTrip(preferences.duration, preferences.durationSpec)
                  ),
              )
              .map((action) => (
              <Button
                key={action}
                variant="secondary"
                size="sm"
                onClick={() => onJumpToStep(resolveRecoveryStep(action))}
              >
                {action}
              </Button>
            ))}
          </div>
        </div>
      ))}

      {result.recommendations.length === 0 ? (
        <EmptyState
          eyebrow="GỢI Ý HÀNH TRÌNH"
          title="Chưa tìm thấy lịch trình phù hợp"
          action={
            <Button variant="primary" onClick={() => onJumpToStep(1)}>
              Sửa tiêu chí tìm kiếm
            </Button>
          }
        >
          Hệ thống không tự động đề xuất phương án vượt trần ngân sách hoặc vi phạm yêu cầu bắt
          buộc. Bạn có thể điều chỉnh thời lượng, phương tiện, chỗ ở hoặc ngân sách để xem lại gợi ý.
        </EmptyState>
      ) : (
        <div className="journey-results-grid">
          {result.recommendations.map((rec) => {
            const template = ITINERARY_BY_ID[rec.templateId as CanonicalItineraryTemplateId];
            const slot = getJourneyAssetSlot(template?.coverSlotId);
            const isPartial = !rec.costEstimate.isCompleteTotal;
            const detailPath = `/hanh-trinh/${template?.slug ?? rec.templateId}`;

            return (
              <article key={rec.templateId} className="journey-rec-card">
                <div>
                  <div className="journey-rec-media">
                    <Media
                      label={template?.title ?? rec.itinerary.name}
                      path={slot.src}
                      variant={slot.mood}
                      aspectRatio="16/10"
                      placeholderText={slot.recommendedSize}
                    />
                  </div>
                  <div className="journey-rec-body">
                    <div className="journey-rec-badges">
                      <Badge variant="forest">{rec.templateId}</Badge>
                      {template && (
                        <Badge variant="ivory">{formatTripDuration(template.duration)}</Badge>
                      )}
                      {rec.filterStatus === 'needs-confirmation' ? (
                        <Badge variant="sunflower">Cần xác nhận</Badge>
                      ) : (
                        <Badge variant="green">Phù hợp</Badge>
                      )}
                    </div>

                    <h3 className="journey-rec-title">{rec.itinerary.name}</h3>
                    {template?.tagline && (
                      <p className="journey-rec-tagline">{template.tagline}</p>
                    )}

                    {rec.score.matchReasons.length > 0 && (
                      <div>
                        <p className="journey-rec-cost-label" style={{ margin: '0 0 0.3rem' }}>
                          Lý do phù hợp
                        </p>
                        <ul className="journey-rec-reasons">
                          {rec.score.matchReasons.slice(0, 3).map((reason, idx) => (
                            <li key={idx}>{reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="journey-rec-cost">
                      <span className="journey-rec-cost-label">
                        {isPartial ? 'Phần chi phí đã biết / người' : 'Dự kiến / người'}
                      </span>
                      <span className="journey-rec-cost-value">
                        {formatVnd(rec.costEstimate.knownPerPersonTotal, 'đ')}
                      </span>
                      <span className="journey-rec-cost-sub">
                        {isPartial
                          ? 'Chưa gồm khoản chưa có báo giá (xem chi tiết).'
                          : `Nhóm ${rec.costEstimate.groupSize} người · ${formatVnd(rec.costEstimate.knownGroupTotal, 'đ')}`}
                      </span>
                    </div>

                    {rec.pendingConfirmations.length > 0 && (
                      <p className="journey-rec-cost-sub" style={{ margin: 0 }}>
                        <AlertTriangle
                          size={13}
                          aria-hidden
                          style={{ verticalAlign: '-2px', marginRight: '0.3rem' }}
                        />
                        {rec.pendingConfirmations.length} mục cần xác nhận thực tế trước chuyến đi.
                      </p>
                    )}
                  </div>
                </div>

                <div className="journey-rec-footer">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Bookmark size={14} aria-hidden />}
                    onClick={() => {
                      if (!template) return;
                      const saved = saveJourney({ template, preferences, costOptions });
                      showToast(
                        saved.ok
                          ? {
                              variant: 'success',
                              title: 'Đã lưu hành trình',
                              description: `${template.id} đã được lưu để mở lại sau.`,
                            }
                          : {
                              variant: 'warning',
                              title: 'Chưa thể lưu',
                              description: 'Kiểm tra dung lượng lưu trữ của trình duyệt.',
                            },
                      );
                    }}
                  >
                    Lưu
                  </Button>
                  <Link
                    to={detailPath}
                    state={{ preferences, costOptions }}
                    className="button button-primary button-sm"
                  >
                    <span>Xem chi tiết</span>
                    <ArrowUpRight size={15} className="button-arrow" aria-hidden />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
