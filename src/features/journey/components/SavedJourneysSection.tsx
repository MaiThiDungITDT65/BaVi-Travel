import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, Trash2 } from 'lucide-react';
import { Badge, Button, EmptyState, SectionHeading } from '../../../components/ui';
import { ITINERARY_BY_ID } from '../../../data/itineraries';
import { useSavedJourneysStore } from '../../../stores/savedJourneys';
import type { CanonicalItineraryTemplateId } from '../../../types';
import { formatDateVi, formatTripDuration, formatVnd } from '../../../utils';
import { estimateJourneyCost } from '../engine';

const STORAGE_ERROR_LABELS: Readonly<Record<string, string>> = {
  unavailable: 'Trình duyệt hiện không hỗ trợ lưu trữ LocalStorage.',
  'malformed-json': 'Dữ liệu hành trình đã lưu bị lỗi định dạng — dữ liệu gốc được giữ nguyên để tránh mất mát.',
  'validation-failed': 'Cấu trúc dữ liệu hành trình đã lưu không hợp lệ — đang hiển thị danh sách trống.',
  'migration-failed': 'Không thể nâng cấp phiên bản dữ liệu hành trình cũ.',
  'unsupported-version': 'Dữ liệu được lưu bởi phiên bản mới hơn — hệ thống không ghi đè dữ liệu hiện có.',
  'quota-exceeded': 'Bộ nhớ trình duyệt đã đầy; không thể lưu thêm thay đổi.',
  'write-failed': 'Không thể ghi dữ liệu hành trình xuống trình duyệt.',
};

/**
 * Displays locally saved journeys on `/hanh-trinh`, preserving personalized preferences
 * and cost estimates across browser reloads.
 */
export function SavedJourneysSection() {
  const savedJourneys = useSavedJourneysStore((state) => state.savedJourneys);
  const hydrated = useSavedJourneysStore((state) => state.hydrated);
  const lastStorageError = useSavedJourneysStore((state) => state.lastStorageError);
  const hydrate = useSavedJourneysStore((state) => state.hydrate);
  const removeJourney = useSavedJourneysStore((state) => state.removeJourney);

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  return (
    <section className="journey-section journey-section-tinted" id="saved-journeys">
      <div className="container">
        <div className="journey-shell">
          <SectionHeading
            eyebrow="LƯU TRỮ CỤC BỘ"
            title="Hành trình đã lưu"
            description="Lưu trên trình duyệt (LocalStorage) để mở lại tùy chọn và dự toán cá nhân hóa sau khi tải lại trang."
          />

          {lastStorageError && (
            <div className="journey-notice journey-notice-error" role="alert">
              <AlertTriangle size={18} aria-hidden />
              <div>
                <strong>Lỗi lưu trữ dữ liệu:</strong>{' '}
                {STORAGE_ERROR_LABELS[lastStorageError] ?? 'Không thể đọc/ghi dữ liệu hành trình.'}
              </div>
            </div>
          )}

          {savedJourneys.length === 0 ? (
            <EmptyState
              eyebrow="HÀNH TRÌNH ĐÃ LƯU"
              title="Chưa có hành trình nào được lưu"
            >
              Hãy chọn một gợi ý hành trình hoặc mở trang chi tiết lịch trình để nhấn “Lưu hành
              trình”. Các tùy chọn và dự toán của bạn sẽ được giữ lại trên trình duyệt này.
            </EmptyState>
          ) : (
            <div className="journey-saved-grid">
              {savedJourneys.map((item) => {
                const template = item.templateId
                  ? ITINERARY_BY_ID[item.templateId as CanonicalItineraryTemplateId]
                  : undefined;
                const liveEstimate = template
                  ? estimateJourneyCost(template, item.preferences, item.costOptions)
                  : undefined;
                const costPerPerson =
                  liveEstimate?.knownPerPersonTotal ?? item.itinerary.cost?.perPersonEstimated ?? 0;
                const isPartial = liveEstimate
                  ? !liveEstimate.isCompleteTotal
                  : Boolean(item.itinerary.cost?.hasPendingItems);
                const groupSize = liveEstimate?.groupSize ?? item.itinerary.cost?.groupSize ?? 1;
                const slugOrId = template?.slug ?? item.templateId ?? '';
                const reopenPath = `/hanh-trinh/${slugOrId}?saved=${encodeURIComponent(item.id)}`;

                return (
                  <article key={item.id} className="journey-saved-card">
                    <div className="journey-rec-body">
                      <div className="journey-rec-badges">
                        {item.templateId && <Badge variant="forest">{item.templateId}</Badge>}
                        {template && (
                          <Badge variant="ivory">{formatTripDuration(template.duration)}</Badge>
                        )}
                        {isPartial ? (
                          <Badge variant="sunflower">Chưa đủ báo giá</Badge>
                        ) : (
                          <Badge variant="green">Đã lưu</Badge>
                        )}
                      </div>

                      <h3 className="journey-rec-title">{item.name}</h3>
                      <p className="journey-helper" style={{ margin: 0 }}>
                        Lưu ngày {formatDateVi(item.savedAt)} · {groupSize} người
                      </p>

                      <div className="journey-rec-cost">
                        <span className="journey-rec-cost-label">
                          {isPartial ? 'Phần chi phí đã biết / người' : 'Dự kiến / người'}
                        </span>
                        <span className="journey-rec-cost-value">
                          {formatVnd(costPerPerson, 'đ')}
                        </span>
                      </div>
                    </div>

                    <div className="journey-rec-footer">
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Trash2 size={14} aria-hidden />}
                        onClick={() => removeJourney(item.id)}
                      >
                        Xóa
                      </Button>
                      {slugOrId && (
                        <Link
                          to={reopenPath}
                          state={{ preferences: item.preferences, costOptions: item.costOptions }}
                          className="button button-primary button-sm"
                        >
                          <span>Mở lại</span>
                          <ArrowUpRight size={15} className="button-arrow" aria-hidden />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
