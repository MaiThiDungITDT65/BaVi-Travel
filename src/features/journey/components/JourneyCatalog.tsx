import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Container, SectionHeading } from '../../../components/ui';
import { JOURNEY_COST_DISCLAIMER } from '../../../constants';
import { ITINERARY_TEMPLATES } from '../../../data/itineraries';
import type { TripDurationPreset } from '../../../types';
import { formatTripDuration, formatVnd } from '../../../utils';
import type { JourneyFallback } from '../engine';

export type JourneyCatalogFilter = TripDurationPreset | 'all';

const DURATION_GROUPS: ReadonlyArray<{ preset: JourneyCatalogFilter; label: string }> = [
  { preset: 'all', label: 'Tất cả (30)' },
  { preset: 'half-day', label: 'Nửa ngày (5 mẫu)' },
  { preset: 'one-day', label: '1 ngày (10 mẫu)' },
  { preset: 'two-days', label: '2 ngày 1 đêm (8 mẫu)' },
  { preset: 'three-days', label: '3 ngày 2 đêm (6 mẫu)' },
  { preset: 'four-days', label: '4 ngày 3 đêm (BV30)' },
];

const RELATIVE_MATCH_COPY = 'Dựa trên những lựa chọn của bạn, chúng tôi đã tìm thấy một số hành trình tương đối phù hợp với sở thích và nhu cầu của bạn. Một vài gợi ý có thể có sự chênh lệch nhỏ về chi phí hoặc thời gian. Cùng khám phá và tìm kiếm hành trình ưng ý nhất nhé.';
const NO_RELATIVE_MATCH_COPY = 'Chưa tìm thấy hành trình đủ gần với các lựa chọn của bạn. Danh sách dưới đây được xếp theo mức độ phù hợp để bạn tham khảo. Mỗi mẫu ghi rõ những điều kiện chưa đáp ứng.';

interface JourneyCatalogProps {
  fallback: JourneyFallback | null;
  filter: JourneyCatalogFilter;
  onFilterChange: (filter: JourneyCatalogFilter) => void;
  onAdjustCriteria: () => void;
}

export function JourneyCatalog({ fallback, filter, onFilterChange, onAdjustCriteria }: JourneyCatalogProps) {
  const entries = fallback
    ? fallback.ranked.map((entry) => ({ template: entry.template, comparison: entry }))
    : ITINERARY_TEMPLATES.map((template) => ({ template, comparison: null }));
  const visibleEntries = filter === 'all'
    ? entries
    : entries.filter(({ template }) => template.duration.preset === filter);

  return (
    <section className="journey-section journey-section-tinted" id="journey-catalog">
      <Container>
        <div className="journey-shell">
          <div id="journey-catalog-heading" tabIndex={-1}>
            <SectionHeading
              eyebrow="BỘ SƯU TẬP MẪU"
              title={fallback ? 'Những hành trình dành cho bạn' : '30 lịch trình tham khảo BV01–BV30'}
              description={fallback
                ? (fallback.hasRelativeMatches ? RELATIVE_MATCH_COPY : NO_RELATIVE_MATCH_COPY)
                : 'Tất cả giá, thời gian và lộ trình dưới đây là khung mẫu tham khảo; vui lòng xác thực với đối tác trước chuyến đi.'}
              action={fallback && (
                <Button variant="secondary" size="sm" onClick={onAdjustCriteria}>
                  Điều chỉnh tiêu chí
                </Button>
              )}
            />
            {fallback && <p className="journey-helper">{JOURNEY_COST_DISCLAIMER}</p>}
          </div>

          <div className="journey-stop-tags" role="group" aria-label="Lọc lịch trình mẫu theo thời lượng">
            {DURATION_GROUPS.map(({ preset, label }) => (
              <button
                key={preset}
                type="button"
                className={`journey-pill ${filter === preset ? 'is-selected' : ''}`.trim()}
                aria-pressed={filter === preset}
                onClick={() => onFilterChange(preset)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="journey-catalog-grid">
            {visibleEntries.map(({ template, comparison }) => (
              <Link
                key={template.id}
                to={`/hanh-trinh/${template.slug ?? template.id}`}
                className="journey-catalog-card"
              >
                <div className="journey-catalog-top">
                  <span className="journey-catalog-id">{template.id}</span>
                  <Badge variant="ivory">{formatTripDuration(template.duration)}</Badge>
                </div>
                <h3>{template.title}</h3>
                <span className="journey-catalog-meta">
                  Mẫu {template.sampleGroupSize} người · {formatVnd(template.samplePerPersonCost, 'đ')}/người
                </span>
                {comparison && (
                  <div className="journey-catalog-comparison">
                    <div>
                      <Badge variant={comparison.isRelativeMatch ? 'green' : 'ivory'}>
                        {comparison.isRelativeMatch ? 'Tương đối phù hợp' : 'Tham khảo'}
                      </Badge>
                    </div>
                    {comparison.matchReasons.length > 0 && (
                      <div>
                        <p className="journey-rec-cost-label">Lý do phù hợp</p>
                        <ul className="journey-rec-reasons">
                          {comparison.matchReasons.slice(0, 3).map((reason) => <li key={reason}>{reason}</li>)}
                        </ul>
                      </div>
                    )}
                    <div>
                      <p className="journey-rec-cost-label">Điều kiện chưa đáp ứng</p>
                      <ul className="journey-rec-reasons">
                        {comparison.unmetConditions.map((reason) => <li key={reason}>{reason}</li>)}
                      </ul>
                    </div>
                    {comparison.pendingConfirmations.length > 0 && (
                      <p className="journey-rec-cost-sub">
                        {comparison.pendingConfirmations.length} mục cần xác nhận thực tế trước chuyến đi.
                      </p>
                    )}
                  </div>
                )}
                <span className="journey-catalog-meta" style={{ color: 'var(--color-forest)', fontWeight: 600 }}>
                  Xem chi tiết <ArrowUpRight size={13} aria-hidden style={{ verticalAlign: '-2px' }} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
