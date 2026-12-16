import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  QrCode,
  ShieldAlert,
  Sparkles,
  Stamp as StampIcon,
  Star,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Input, Modal, useToast } from '../../components/ui';
import { CHECK_IN_REWARDS, STAMP_REGISTRY } from '../../constants';
import {
  FEEDBACK_HIGHLIGHT_OPTIONS,
  resolveStampIdFromDemoCode,
  STAMP_DETAILS_BY_ID,
} from '../../data/passportData';
import { usePassportStore, type CheckInStampResult } from '../../stores/usePassportStore';
import type { StampId } from '../../types';
import { resizeMemoryPhotoToDataUrl } from './avatarUtils';

interface CheckInWizardModalProps {
  open: boolean;
  onClose: () => void;
  profileId: string;
  initialStampId?: StampId | null;
}

type WizardStep = 1 | 2 | 3 | 4;
type InputMethod = 'qr-demo' | 'alt-code-demo';

export function CheckInWizardModal({
  open,
  onClose,
  profileId,
  initialStampId,
}: CheckInWizardModalProps) {
  const passport = usePassportStore((s) => s.passport);
  const checkInStamp = usePassportStore((s) => s.checkInStamp);
  const saveMemory = usePassportStore((s) => s.saveMemory);
  const submitFeedback = usePassportStore((s) => s.submitFeedback);
  const { showToast } = useToast();

  const photoInputId = useId();
  const [step, setStep] = useState<WizardStep>(1);
  const [method, setMethod] = useState<InputMethod>('alt-code-demo');
  const [selectedStampId, setSelectedStampId] = useState<StampId>('P01');
  const [codeInput, setCodeInput] = useState('BAVI-P01');
  const [stepError, setStepError] = useState<string | null>(null);
  const [checkInOutcome, setCheckInOutcome] = useState<CheckInStampResult | null>(null);

  // Step 3: Memory
  const [memoryPhoto, setMemoryPhoto] = useState<string | undefined>(undefined);
  const [memoryCaption, setMemoryCaption] = useState('');
  const [memoryError, setMemoryError] = useState<string | null>(null);

  // Step 4: Feedback
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [highlights, setHighlights] = useState<string[]>(['Cảnh quan thiên nhiên']);
  const [suggestion, setSuggestion] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const currentCheckIns = usePassportStore.getState().passport?.checkIns;
    const defaultStamp =
      initialStampId ??
      (STAMP_REGISTRY.find((s) => !currentCheckIns?.some((c) => c.stampId === s.id))?.id as
        | StampId
        | undefined) ??
      'P01';
    setStep(1);
    setMethod(initialStampId ? 'qr-demo' : 'alt-code-demo');
    setSelectedStampId(defaultStamp);
    setCodeInput(`BAVI-${defaultStamp}`);
    setStepError(null);
    setCheckInOutcome(null);
    setMemoryPhoto(undefined);
    setMemoryCaption('');
    setMemoryError(null);
    setRating(5);
    setHighlights(['Cảnh quan thiên nhiên']);
    setSuggestion('');
    setFeedbackError(null);
  }, [open, initialStampId]);

  const activeStampId =
    method === 'qr-demo' ? selectedStampId : resolveStampIdFromDemoCode(codeInput);
  const activeDetail = activeStampId ? STAMP_DETAILS_BY_ID[activeStampId] : null;
  const alreadyCheckedIn = Boolean(
    activeStampId && passport?.checkIns.some((c) => c.stampId === activeStampId),
  );

  const handleConfirmCheckIn = (e: FormEvent) => {
    e.preventDefault();
    setStepError(null);

    const targetId =
      method === 'qr-demo' ? selectedStampId : resolveStampIdFromDemoCode(codeInput);
    if (!targetId) {
      setStepError('Mã chưa khớp địa điểm nào. Vui lòng nhập mã dạng BAVI-P01 đến BAVI-P12.');
      return;
    }

    const res = checkInStamp({ profileId, stampId: targetId, method });
    if (!res.ok) {
      if (res.duplicate) {
        setStepError('Bạn đã nhận dấu mộc tại địa điểm này rồi. Không cộng trùng Xu check-in.');
      } else {
        setStepError('Không thể lưu check-in vào LocalStorage. Vui lòng kiểm tra dung lượng bộ nhớ.');
      }
      return;
    }

    setSelectedStampId(targetId);
    setCheckInOutcome(res);
    setStep(2);
    const totalEarned = (res.checkInXu ?? 0) + (res.milestoneBonusXu ?? 0);
    showToast({
      variant: 'success',
      title: `Nhận dấu mộc ${STAMP_DETAILS_BY_ID[targetId].stampName} (+${totalEarned} Xu)`,
      description: `Bộ sưu tập hiện tại: ${res.totalStamps}/${CHECK_IN_REWARDS.TOTAL_STAMPS} dấu mộc.`,
    });
  };

  const handleMemoryPhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMemoryError(null);
    const res = await resizeMemoryPhotoToDataUrl(file);
    if (!res.ok) {
      setMemoryError(res.error);
      return;
    }
    setMemoryPhoto(res.dataUrl);
  };

  const handleSaveMemory = (e: FormEvent) => {
    e.preventDefault();
    setMemoryError(null);
    if (!memoryPhoto && !memoryCaption.trim()) {
      setMemoryError('Vui lòng tải lên một bức ảnh hoặc viết đôi dòng kỷ niệm trước khi lưu.');
      return;
    }

    const res = saveMemory({
      profileId,
      stampId: selectedStampId,
      photoDataUrl: memoryPhoto,
      caption: memoryCaption,
    });
    if (!res.ok) {
      setMemoryError('Không thể lưu kỷ niệm vào bộ nhớ cục bộ.');
      return;
    }

    if ((res.bonusXu ?? 0) > 0) {
      showToast({
        variant: 'success',
        title: `Đã lưu khoảnh khắc · +${res.bonusXu} Xu xanh`,
        description: 'Thưởng ảnh kỷ niệm đầu tiên tại địa điểm.',
      });
    } else {
      showToast({
        variant: 'info',
        title: 'Đã lưu kỷ niệm vào nhật ký hành trình',
      });
    }
    setStep(4);
  };

  const toggleHighlight = (label: string) => {
    setHighlights((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const handleSubmitFeedback = (e: FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);

    if (highlights.length === 0 && suggestion.trim().length < 5) {
      setFeedbackError('Vui lòng chọn ít nhất 1 điểm hài lòng hoặc nhập góp ý từ 5 ký tự.');
      return;
    }

    const res = submitFeedback({
      profileId,
      stampId: selectedStampId,
      rating,
      highlights,
      suggestion,
    });
    if (!res.ok) {
      setFeedbackError('Không thể lưu phản hồi vào LocalStorage.');
      return;
    }

    showToast({
      variant: 'success',
      title:
        (res.bonusXu ?? 0) > 0
          ? `Cảm ơn phản hồi của bạn · +${res.bonusXu} Xu xanh`
          : 'Đã lưu phản hồi trải nghiệm',
      description: STAMP_DETAILS_BY_ID[selectedStampId].destinationName,
    });
    onClose();
  };

  const stepLabels = ['1. Quét / Nhập mã', '2. Đóng dấu', '3. Khoảnh khắc', '4. Phản hồi'];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Check-in nhận dấu mộc Ba Vì"
      description="Quy trình mô phỏng 4 bước tại điểm đến (LocalStorage · không xác thực vị trí GPS thật)."
      size="lg"
    >
      <div className="bv-wizard">
        <div className="bv-wizard-head">
          <Badge variant="simulation">Check-in QR mô phỏng · Không xác thực vị trí thực tế</Badge>
          <ol className="bv-wizard-steps" aria-label="Tiến trình 4 bước check-in">
            {stepLabels.map((label, idx) => {
              const stepNum = (idx + 1) as WizardStep;
              const isCurrent = step === stepNum;
              const isDone = step > stepNum;
              return (
                <li
                  key={label}
                  className={`bv-wizard-step ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`}
                >
                  {label}
                </li>
              );
            })}
          </ol>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <form className="bv-modal-form" onSubmit={handleConfirmCheckIn}>
            <div className="bv-method-switch" role="group" aria-label="Phương thức check-in mô phỏng">
              <button
                type="button"
                aria-pressed={method === 'alt-code-demo'}
                className={`bv-filter-btn ${method === 'alt-code-demo' ? 'is-active' : ''}`}
                onClick={() => {
                  setMethod('alt-code-demo');
                  setStepError(null);
                }}
              >
                Nhập mã thay thế (BAVI-P01..P12)
              </button>
              <button
                type="button"
                aria-pressed={method === 'qr-demo'}
                className={`bv-filter-btn ${method === 'qr-demo' ? 'is-active' : ''}`}
                onClick={() => {
                  setMethod('qr-demo');
                  setStepError(null);
                }}
              >
                Mô phỏng quét QR tại điểm
              </button>
            </div>

            {method === 'alt-code-demo' ? (
              <div className="bv-code-panel">
                <Input
                  label="Mã điểm check-in mô phỏng"
                  name="demoCheckInCode"
                  placeholder="Ví dụ: BAVI-P01 hoặc P01"
                  value={codeInput}
                  hint="Chọn nhanh bên dưới hoặc nhập mã từ BAVI-P01 đến BAVI-P12."
                  onChange={(e) => {
                    setCodeInput(e.target.value);
                    if (stepError) setStepError(null);
                  }}
                />
                <div className="bv-code-chips" role="group" aria-label="Chọn nhanh mã địa điểm">
                  {STAMP_REGISTRY.map((s) => {
                    const sid = s.id as StampId;
                    const done = passport?.checkIns.some((c) => c.stampId === sid);
                    const isPicked = codeInput.trim().toUpperCase() === `BAVI-${sid}`;
                    return (
                      <button
                        key={sid}
                        type="button"
                        className={`bv-code-chip ${isPicked ? 'is-selected' : ''} ${done ? 'is-checked' : ''}`}
                        onClick={() => {
                          setCodeInput(`BAVI-${sid}`);
                          setSelectedStampId(sid);
                          setStepError(null);
                        }}
                      >
                        {sid} {done ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bv-qr-sim-panel">
                <div className="bv-qr-frame">
                  <QrCode size={44} strokeWidth={1.3} aria-hidden="true" />
                  <p>
                    Khung mô phỏng camera quét mã QR tại điểm{' '}
                    <strong>{STAMP_DETAILS_BY_ID[selectedStampId].destinationName}</strong>
                  </p>
                </div>
                <div className="bv-qr-select-grid" role="group" aria-label="Chọn điểm đến đang đứng">
                  {STAMP_REGISTRY.map((s) => {
                    const sid = s.id as StampId;
                    const detail = STAMP_DETAILS_BY_ID[sid];
                    const done = passport?.checkIns.some((c) => c.stampId === sid);
                    return (
                      <button
                        key={sid}
                        type="button"
                        aria-pressed={selectedStampId === sid}
                        className={`bv-qr-place-btn ${selectedStampId === sid ? 'is-selected' : ''}`}
                        onClick={() => {
                          setSelectedStampId(sid);
                          setCodeInput(detail.demoCode);
                          setStepError(null);
                        }}
                      >
                        <span>
                          {sid} · {detail.destinationName}
                        </span>
                        {done && <Badge variant="green">Đã có</Badge>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeDetail && (
              <div className="bv-checkin-preview-box">
                <div>
                  <span className="bv-stamp-code">
                    {activeDetail.stampId} · {activeDetail.destinationId}
                  </span>
                  <h4>
                    {activeDetail.destinationName} — {activeDetail.stampName}
                  </h4>
                  <p>{activeDetail.shortDescription}</p>
                </div>
                <Badge variant={alreadyCheckedIn ? 'outline' : 'sunflower'}>
                  {alreadyCheckedIn ? 'Đã check-in' : `+${CHECK_IN_REWARDS.QR_CHECK_IN_XU} Xu`}
                </Badge>
              </div>
            )}

            {stepError && (
              <div className="bv-inline-alert bv-alert-warning" role="alert">
                <div className="bv-inline-alert-content">
                  <ShieldAlert size={18} aria-hidden="true" />
                  <span>{stepError}</span>
                </div>
              </div>
            )}

            <div className="bv-modal-actions-end">
              <Button variant="ghost" onClick={onClose}>
                Đóng
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={!activeDetail || alreadyCheckedIn}
                leftIcon={<StampIcon size={16} aria-hidden="true" />}
              >
                {alreadyCheckedIn
                  ? 'Địa điểm này đã nhận dấu'
                  : `Xác nhận nhận dấu (+${CHECK_IN_REWARDS.QR_CHECK_IN_XU} Xu)`}
              </Button>
            </div>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && checkInOutcome && (
          <div className="bv-wizard-celebrate">
            <div className="bv-stamp-seal-hero">
              <StampIcon size={34} strokeWidth={1.4} aria-hidden="true" />
            </div>
            <p className="eyebrow">CHÚC MỪNG BẠN!</p>
            <h3>Bạn đã chinh phục {STAMP_DETAILS_BY_ID[selectedStampId].destinationName}</h3>
            <p className="bv-celebrate-sub">
              Dấu mộc mới: <strong>{STAMP_DETAILS_BY_ID[selectedStampId].stampName}</strong> · Bộ
              sưu tập: {checkInOutcome.totalStamps}/{CHECK_IN_REWARDS.TOTAL_STAMPS} dấu mộc
            </p>
            <div className="bv-celebrate-badges">
              <Badge variant="sunflower" size="md">
                +{checkInOutcome.checkInXu ?? 30} Xu xanh
              </Badge>
              {(checkInOutcome.unlockedMilestones ?? []).map((m) => (
                <Badge key={m.level} variant="forest" size="md">
                  Mở danh hiệu {m.title}: +{m.bonusXu} Xu
                  {m.luckyTurnsGranted > 0 ? ` & +${m.luckyTurnsGranted} lượt Hái lộc` : ''}
                </Badge>
              ))}
            </div>
            <div className="bv-modal-actions-end">
              <Button variant="ghost" onClick={onClose}>
                Xem hộ chiếu ngay
              </Button>
              <Button
                variant="primary"
                leftIcon={<Camera size={16} aria-hidden="true" />}
                onClick={() => setStep(3)}
              >
                Tiếp tục: Lưu khoảnh khắc (+{CHECK_IN_REWARDS.FIRST_PHOTO_XU} Xu)
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <form className="bv-modal-form" onSubmit={handleSaveMemory}>
            <div className="bv-step-intro">
              <h4>Khoảnh khắc Ba Vì của bạn</h4>
              <p>
                Tải lên một bức ảnh kỷ niệm và viết cảm nhận tại{' '}
                <strong>{STAMP_DETAILS_BY_ID[selectedStampId].destinationName}</strong>. Thưởng +
                {CHECK_IN_REWARDS.FIRST_PHOTO_XU} Xu xanh cho ảnh hợp lệ đầu tiên tại mỗi địa điểm.
              </p>
            </div>

            <div className="bv-memory-upload-box">
              <div className="bv-avatar-buttons">
                <label htmlFor={photoInputId} className="button button-secondary button-sm bv-file-trigger">
                  <Camera size={15} aria-hidden="true" />
                  <span>{memoryPhoto ? 'Chọn ảnh khác' : 'Tải ảnh kỷ niệm'}</span>
                </label>
                <input
                  id={photoInputId}
                  type="file"
                  accept="image/*"
                  className="bv-sr-only"
                  onChange={handleMemoryPhotoChange}
                />
                {memoryPhoto && (
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 size={15} aria-hidden="true" />}
                    onClick={() => setMemoryPhoto(undefined)}
                  >
                    Bỏ ảnh
                  </Button>
                )}
              </div>
              {memoryPhoto && (
                <div className="bv-memory-photo-preview">
                  <img src={memoryPhoto} alt="Xem trước ảnh kỷ niệm" />
                </div>
              )}
            </div>

            <div className="bv-field">
              <label htmlFor="wizard-memory-caption" className="bv-label">
                Điều gì khiến bạn nhớ nhất về nơi này?
              </label>
              <textarea
                id="wizard-memory-caption"
                rows={3}
                className="bv-textarea"
                placeholder="Viết một vài dòng về trải nghiệm của bạn..."
                maxLength={400}
                value={memoryCaption}
                onChange={(e) => setMemoryCaption(e.target.value)}
              />
            </div>

            {memoryError && (
              <p className="bv-field-error" role="alert">
                {memoryError}
              </p>
            )}

            <div className="bv-modal-actions-end">
              <Button variant="ghost" onClick={() => setStep(4)}>
                Bỏ qua
              </Button>
              <Button type="submit" variant="primary" leftIcon={<Sparkles size={15} aria-hidden="true" />}>
                Lưu kỷ niệm
              </Button>
            </div>
          </form>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <form className="bv-modal-form" onSubmit={handleSubmitFeedback}>
            <div className="bv-step-intro">
              <h4>Ba Vì trong mắt bạn</h4>
              <p>
                Thưởng +{CHECK_IN_REWARDS.FIRST_FEEDBACK_XU} Xu xanh cho phản hồi hợp lệ đầu tiên
                tại mỗi địa điểm (không phụ thuộc số sao đánh giá).
              </p>
            </div>

            <div className="bv-field">
              <span className="bv-label">Mức độ hài lòng</span>
              <div className="bv-star-row" role="group" aria-label="Đánh giá từ 1 đến 5 sao">
                {([1, 2, 3, 4, 5] as const).map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} sao`}
                    aria-pressed={rating >= star}
                    className={`bv-star-btn ${rating >= star ? 'is-active' : ''}`}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      size={20}
                      fill={rating >= star ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <fieldset className="bv-interest-fieldset">
              <legend className="bv-label">Điều gì khiến bạn hài lòng nhất?</legend>
              <div className="bv-interest-grid">
                {FEEDBACK_HIGHLIGHT_OPTIONS.map((item) => {
                  const selected = highlights.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      className={`bv-interest-chip ${selected ? 'is-selected' : ''}`}
                      onClick={() => toggleHighlight(item)}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="bv-field">
              <label htmlFor="wizard-feedback-suggestion" className="bv-label">
                Bạn mong muốn điều gì được cải thiện? (tùy chọn)
              </label>
              <textarea
                id="wizard-feedback-suggestion"
                rows={3}
                className="bv-textarea"
                placeholder="Nhập nội dung góp ý..."
                maxLength={500}
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
              />
            </div>

            {feedbackError && (
              <p className="bv-field-error" role="alert">
                {feedbackError}
              </p>
            )}

            <div className="bv-modal-actions-end">
              <Button variant="ghost" onClick={onClose}>
                Hoàn tất sau
              </Button>
              <Button
                type="submit"
                variant="primary"
                leftIcon={<CheckCircle2 size={16} aria-hidden="true" />}
              >
                Gửi phản hồi (+{CHECK_IN_REWARDS.FIRST_FEEDBACK_XU} Xu)
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
