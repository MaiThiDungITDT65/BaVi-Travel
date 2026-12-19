import { Link } from 'react-router-dom';
import { Info, MapPin, Navigation } from 'lucide-react';
import { Badge, TopographicBackdrop } from '../../../components/ui';
import { EXPLORE_DESTINATION_BY_ID } from '../../../data/destinations';
import type { DestinationId, ItineraryTemplate } from '../../../types';
import { isDestinationId } from '../../../utils';

export interface JourneyRouteMapProps {
  template: ItineraryTemplate;
}

/**
 * Schematic travel route diagram for an itinerary template.
 * Always displays an explicit GPS-pending fallback notice and never invents coordinates,
 * km distances, or travel times.
 */
export function JourneyRouteMap({ template }: JourneyRouteMapProps) {
  const waypoints = template.mapWaypoints ?? [];
  const segments = template.segments ?? [];
  const hasAnyPendingGps =
    waypoints.length === 0 || waypoints.some((wp) => wp.coordinatesStatus !== 'verified');

  // Compute clean non-geographic schematic positions arranged along a gentle serpentine curve
  const width = 620;
  const paddingX = 56;
  const usableW = width - paddingX * 2;
  const count = Math.max(waypoints.length, 1);
  const svgHeight = count <= 1 ? 120 : count <= 5 ? 175 : 210;
  const nodes = waypoints.map((wp, idx) => {
    const ratio = count === 1 ? 0.5 : idx / (count - 1);
    const x = paddingX + ratio * usableW;
    const wave = count <= 1 ? 0 : Math.sin(idx * 1.45) * (count <= 5 ? 28 : 38);
    const y = svgHeight / 2 + wave;
    return { wp, x, y };
  });

  const pathD =
    nodes.length > 1
      ? nodes
          .map((n, idx) => {
            if (idx === 0) return `M ${n.x} ${n.y}`;
            const prev = nodes[idx - 1];
            const midX = (prev.x + n.x) / 2;
            return `Q ${midX} ${prev.y} ${midX} ${(prev.y + n.y) / 2} T ${n.x} ${n.y}`;
          })
          .join(' ')
      : '';

  return (
    <section className="journey-panel" aria-labelledby="journey-map-heading">
      <div>
        <p className="eyebrow">SƠ ĐỒ TUYẾN THAM KHẢO</p>
        <h2 id="journey-map-heading" className="journey-panel-title">
          Bản đồ hành trình
        </h2>
      </div>

      {hasAnyPendingGps && (
        <div className="journey-notice journey-notice-warning" role="note">
          <Info size={18} aria-hidden />
          <div>
            <strong>Chưa có tọa độ GPS xác thực.</strong> Đây là sơ đồ tuyến minh họa theo thứ tự
            điểm dừng — không hiển thị tọa độ, quãng đường (km) hoặc thời gian di chuyển ước đoán.
          </div>
        </div>
      )}

      <div className="journey-map-shell">
        <TopographicBackdrop />

        {nodes.length > 0 && (
          <div className="journey-map-canvas">
            <svg
              viewBox={`0 0 ${width} ${svgHeight}`}
              role="img"
              aria-label={`Sơ đồ minh họa ${nodes.length} điểm dừng của lịch trình ${template.title}`}
            >
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#123d30"
                  strokeWidth="2.5"
                  strokeDasharray="7 6"
                  strokeOpacity="0.65"
                />
              )}
              {nodes.map(({ wp, x, y }) => (
                <g key={`${wp.order}-${wp.destinationId ?? wp.label}`}>
                  <circle cx={x} cy={y} r="18" fill="#123d30" />
                  <circle cx={x} cy={y} r="22" fill="none" stroke="#e1b54b" strokeWidth="1.5" strokeOpacity="0.8" />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill="#f8f5ed"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="Montserrat Variable, Montserrat, sans-serif"
                  >
                    {wp.order}
                  </text>
                  <text
                    x={x}
                    y={y > svgHeight / 2 ? y + 36 : y - 28}
                    textAnchor="middle"
                    fill="#123d30"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Montserrat Variable, Montserrat, sans-serif"
                  >
                    {wp.destinationId ?? `Đ${wp.order}`}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}

        <ol className="journey-map-list">
          {waypoints.map((wp) => {
            const dest =
              wp.destinationId && isDestinationId(wp.destinationId)
                ? EXPLORE_DESTINATION_BY_ID[wp.destinationId as DestinationId]
                : undefined;
            return (
              <li key={`${wp.order}-${wp.destinationId ?? wp.label}`} className="journey-map-item">
                <span className="journey-map-pin" aria-hidden>
                  {wp.order}
                </span>
                <div className="journey-map-item-copy">
                  <strong>{dest ? dest.name : wp.label}</strong>
                  <span className="journey-map-item-meta">
                    Ngày {wp.dayNumber} · {wp.label}
                  </span>
                  <div className="journey-stop-tags">
                    {wp.destinationId && <Badge variant="outline">{wp.destinationId}</Badge>}
                    {dest && (
                      <Link className="journey-dest-chip" to={`/kham-pha/${dest.slug}`}>
                        <MapPin size={12} aria-hidden />
                        Xem điểm đến
                      </Link>
                    )}
                    {wp.coordinatesStatus !== 'verified' && (
                      <Badge variant="simulation">GPS chờ xác thực</Badge>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {segments.length > 0 && (
          <div className="journey-notice" style={{ position: 'relative', zIndex: 1 }}>
            <Navigation size={16} aria-hidden />
            <div>
              <strong>{segments.length} chặng di chuyển dự kiến</strong> (thứ tự điểm dừng nối tiếp;
              quãng đường và thời gian thực tế cần xác minh khi có tọa độ).
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
