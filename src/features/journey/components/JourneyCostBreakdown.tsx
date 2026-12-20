import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Badge } from '../../../components/ui';
import { formatVnd } from '../../../utils';
import type { CostCategory, JourneyCostEstimate } from '../engine';

const CATEGORY_LABELS: Readonly<Record<CostCategory, string>> = {
  transport: 'Phương tiện',
  tickets: 'Vé tham quan',
  food: 'Ăn uống',
  lodging: 'Lưu trú',
  experience: 'Trải nghiệm',
  contingency: 'Dự phòng',
  shared: 'Dùng chung',
};

export interface JourneyCostBreakdownProps {
  estimate: JourneyCostEstimate;
  isAlreadyBooked?: boolean;
}

/**
 * Itemized cost breakdown distinguishing complete sample estimates from partial known sums.
 * Unknown/unquoted costs are listed separately under "Cần xác nhận" and NEVER treated as 0đ.
 */
export function JourneyCostBreakdown({
  estimate,
  isAlreadyBooked = false,
}: JourneyCostBreakdownProps) {
  const isPartial = !estimate.isCompleteTotal;
  const primaryLabel = isPartial
    ? 'Phần đã biết / người'
    : isAlreadyBooked
      ? 'Dự kiến còn cần chi / người'
      : 'Tổng dự kiến / người';

  return (
    <section className="journey-panel" aria-labelledby="journey-cost-heading">
      <div>
        <p className="eyebrow">DỰ TOÁN CHI PHÍ</p>
        <h2 id="journey-cost-heading" className="journey-panel-title">
          Dự toán tách khoản ({estimate.groupSize} người)
        </h2>
        <div className="journey-stop-tags" style={{ marginTop: '0.5rem' }}>
          {isPartial ? (
            <Badge variant="sunflower">Chưa phải tổng hoàn chỉnh</Badge>
          ) : (
            <Badge variant="green">
              {estimate.usesExactSamplePricing ? 'Đủ các khoản mẫu' : 'Đã điều chỉnh theo lựa chọn'}
            </Badge>
          )}
          {isAlreadyBooked && <Badge variant="outline">Đã trừ tiền phòng mẫu</Badge>}
        </div>
      </div>

      {isPartial ? (
        <div className="journey-notice journey-notice-warning" role="status">
          <AlertTriangle size={18} aria-hidden />
          <div>
            <strong>Chưa phải tổng dự toán hoàn chỉnh.</strong> Các khoản chưa có báo giá được tách
            riêng ở mục “Cần xác nhận” bên dưới và không được tính là 0đ.
          </div>
        </div>
      ) : (
        <div className="journey-notice" role="status">
          <CheckCircle2 size={18} aria-hidden />
          <div>
            {isAlreadyBooked
              ? 'Khoản lưu trú mẫu đã được trừ; số liệu dưới đây là phần dự kiến còn cần chi.'
              : 'Tất cả hạng mục mẫu đều đã được tách khoản minh bạch để tham khảo.'}
          </div>
        </div>
      )}

      <div className="journey-cost-summary-grid">
        <div className="journey-cost-kpi journey-cost-kpi-primary">
          <span className="journey-meta-label">{primaryLabel}</span>
          <span className="journey-cost-kpi-value">
            {formatVnd(estimate.knownPerPersonTotal, 'đ')}
          </span>
        </div>
        <div className="journey-cost-kpi">
          <span className="journey-meta-label">
            {isPartial ? 'Phần đã biết cả nhóm' : 'Tổng cả nhóm'}
          </span>
          <span className="journey-cost-kpi-value">
            {formatVnd(estimate.knownGroupTotal, 'đ')}
          </span>
        </div>
      </div>

      {estimate.personalItems.length > 0 && (
        <div>
          <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.92rem', color: 'var(--color-forest)' }}>
            Chi phí theo từng người (× {estimate.groupSize})
          </h3>
          <table className="journey-cost-table">
            <thead>
              <tr>
                <th>Hạng mục</th>
                <th>Nhóm</th>
                <th>Đơn giá / người</th>
              </tr>
            </thead>
            <tbody>
              {estimate.personalItems.map((item, idx) => (
                <tr key={`p-${item.category}-${idx}`}>
                  <td>{item.label}</td>
                  <td>{CATEGORY_LABELS[item.category]}</td>
                  <td>{formatVnd(item.perPersonAmount ?? 0, 'đ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {estimate.groupSharedItems.length > 0 && (
        <div>
          <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.92rem', color: 'var(--color-forest)' }}>
            Chi phí dùng chung cả nhóm
          </h3>
          <table className="journey-cost-table">
            <thead>
              <tr>
                <th>Hạng mục</th>
                <th>Nhóm</th>
                <th>Tổng nhóm</th>
              </tr>
            </thead>
            <tbody>
              {estimate.groupSharedItems.map((item, idx) => (
                <tr key={`s-${item.category}-${idx}`}>
                  <td>{item.label}</td>
                  <td>{CATEGORY_LABELS[item.category]}</td>
                  <td>{formatVnd(item.groupSharedAmount ?? 0, 'đ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {estimate.pendingItems.length > 0 && (
        <div className="journey-notice journey-notice-warning">
          <AlertTriangle size={18} aria-hidden />
          <div>
            <strong>Cần xác nhận ({estimate.pendingItems.length} khoản chưa có báo giá)</strong>
            <ul className="journey-cost-pending-list">
              {estimate.pendingItems.map((item, idx) => (
                <li key={`pending-${item.category}-${idx}`}>
                  <strong>{item.label}</strong> ({CATEGORY_LABELS[item.category]}): {item.reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {estimate.roomPlan && (
        <p className="journey-helper" style={{ margin: 0 }}>
          <strong>Ghi chú phòng nghỉ:</strong> {estimate.roomPlan.note}
        </p>
      )}

      {estimate.adjustmentsApplied.length > 0 && (
        <div>
          <strong style={{ fontSize: 'var(--text-caption)', color: 'var(--color-forest)' }}>
            Điều chỉnh đã áp dụng:
          </strong>
          <ul className="journey-notes-list" style={{ marginTop: '0.35rem' }}>
            {estimate.adjustmentsApplied.map((adj, idx) => (
              <li key={idx}>{adj}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="journey-cost-disclaimer">{estimate.estimateDisclaimer}</p>
    </section>
  );
}
