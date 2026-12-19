import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Badge, Button, Modal } from '../../../components/ui';
import { useSavedJourneysStore } from '../../../stores/savedJourneys';
import type { ItineraryTemplate, JourneyConsultationDraft } from '../../../types';
import type { ConsultationValidationError } from '../engine';

export interface JourneyConsultationModalProps {
  open: boolean;
  onClose: () => void;
  template: ItineraryTemplate;
  defaultGroupSize: number;
  defaultPreferredDate?: string;
}

/**
 * Local-only simulated consultation request modal.
 * Explicitly states simulation mode and NEVER sends data to any server or third party.
 */
export function JourneyConsultationModal({
  open,
  onClose,
  template,
  defaultGroupSize,
  defaultPreferredDate,
}: JourneyConsultationModalProps) {
  const submitConsultationDraft = useSavedJourneysStore((state) => state.submitConsultationDraft);

  const [contactName, setContactName] = useState('');
  const [phoneOrEmailDemo, setPhoneOrEmailDemo] = useState('');
  const [preferredDate, setPreferredDate] = useState(defaultPreferredDate ?? '');
  const [groupSize, setGroupSize] = useState(defaultGroupSize);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<ConsultationValidationError[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [submittedDraft, setSubmittedDraft] = useState<JourneyConsultationDraft | null>(null);

  const resetAndClose = () => {
    setErrors([]);
    setStorageError(null);
    setSubmittedDraft(null);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStorageError(null);
    const res = submitConsultationDraft({
      templateId: template.id,
      contactName,
      phoneOrEmailDemo,
      preferredDate: preferredDate || undefined,
      groupSize,
      note: note || undefined,
    });

    if (!res.ok) {
      setErrors(res.validationErrors ?? []);
      if (res.storageError) {
        setStorageError(
          res.storageError === 'quota-exceeded'
            ? 'Bộ nhớ trình duyệt đã đầy; không thể lưu bản nháp mô phỏng.'
            : 'Không thể lưu bản nháp mô phỏng xuống LocalStorage.',
        );
      }
      return;
    }

    setErrors([]);
    setSubmittedDraft(res.draft ?? null);
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title="Yêu cầu tư vấn (Mô phỏng)"
      description={`Tham khảo lịch trình ${template.id} — ${template.title}`}
      size="md"
    >
      {submittedDraft ? (
        <div className="journey-shell" style={{ gap: '1rem' }}>
          <div className="journey-notice" role="status">
            <CheckCircle2 size={20} aria-hidden />
            <div>
              <strong>Đã ghi nhận yêu cầu mô phỏng thành công.</strong>
              <p className="journey-helper" style={{ margin: '0.35rem 0 0' }}>
                Mã bản nháp cục bộ: <code>{submittedDraft.id}</code>. Dữ liệu chỉ được lưu trên
                trình duyệt của bạn để minh họa quy trình và <strong>không gửi ra ngoài</strong>.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button
              variant="secondary"
              onClick={() => {
                setSubmittedDraft(null);
                setContactName('');
                setPhoneOrEmailDemo('');
                setNote('');
              }}
            >
              Tạo yêu cầu khác
            </Button>
            <Button variant="primary" onClick={resetAndClose}>
              Đóng
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="journey-consult-form" noValidate>
          <div className="journey-notice journey-notice-warning" role="note">
            <AlertTriangle size={18} aria-hidden />
            <div>
              <Badge variant="simulation">MÔ PHỎNG CỤC BỘ</Badge>{' '}
              Biểu mẫu này chỉ kiểm tra hợp lệ và lưu bản nháp trên LocalStorage. Không có dữ liệu
              thật nào được gửi tới máy chủ hay đối tác.
            </div>
          </div>

          <div className="journey-field">
            <label htmlFor="consult-name">Họ tên người liên hệ (minh họa)</label>
            <input
              id="consult-name"
              type="text"
              className="journey-input"
              placeholder="Ví dụ: Nguyễn Minh An"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </div>

          <div className="journey-field">
            <label htmlFor="consult-contact">Số điện thoại hoặc email minh họa</label>
            <input
              id="consult-contact"
              type="text"
              className="journey-input"
              placeholder="VD: 0912345678 hoặc demo@example.com"
              value={phoneOrEmailDemo}
              onChange={(e) => setPhoneOrEmailDemo(e.target.value)}
            />
          </div>

          <div className="journey-sub-grid">
            <div className="journey-field">
              <label htmlFor="consult-group">Số lượng khách</label>
              <input
                id="consult-group"
                type="number"
                min={1}
                max={200}
                className="journey-input"
                value={groupSize}
                onChange={(e) => setGroupSize(Math.floor(Number(e.target.value) || 0))}
              />
            </div>
            <div className="journey-field">
              <label htmlFor="consult-date">Ngày dự kiến (tùy chọn)</label>
              <input
                id="consult-date"
                type="date"
                className="journey-input"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
              />
            </div>
          </div>

          <div className="journey-field">
            <label htmlFor="consult-note">Ghi chú thêm (tùy chọn)</label>
            <textarea
              id="consult-note"
              rows={3}
              className="journey-input"
              placeholder="Yêu cầu ăn chay, đón khách, câu hỏi cần xác nhận…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {(errors.length > 0 || storageError) && (
            <div className="journey-notice journey-notice-error" role="alert">
              <AlertTriangle size={18} aria-hidden />
              <div>
                <strong>Vui lòng kiểm tra lại:</strong>
                <ul>
                  {errors.map((err) => (
                    <li key={err.field}>{err.message}</li>
                  ))}
                  {storageError && <li>{storageError}</li>}
                </ul>
              </div>
            </div>
          )}

          <div className="journey-form-actions" style={{ marginTop: 0, paddingTop: '1rem' }}>
            <Button variant="secondary" onClick={resetAndClose}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Gửi yêu cầu mô phỏng
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
