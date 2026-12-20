import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  Compass,
  Edit3,
  MessageSquareHeart,
  QrCode,
  Star,
  Trash2,
} from 'lucide-react';
import { Badge, Button, ButtonLink, Modal, useToast } from '../../components/ui';
import { CHECK_IN_REWARDS, ROUTES } from '../../constants';
import { FEEDBACK_HIGHLIGHT_OPTIONS, STAMP_DETAILS_BY_ID } from '../../data/passportData';
import { usePassportStore } from '../../stores/usePassportStore';
import type { StampId, TravelMemory } from '../../types';
import { formatDateVi } from '../../utils';
import { resizeMemoryPhotoToDataUrl } from './avatarUtils';
import { StampSeal } from './StampSeal';

interface StampDetailModalProps {
  open: boolean;
  onClose: () => void;
  stampId: StampId | null;
  profileId: string;
  onOpenCheckIn: (stampId: StampId) => void;
}

export function StampDetailModal({
  open,
  onClose,
  stampId,
  profileId,
  onOpenCheckIn,
}: StampDetailModalProps) {
  const passport = usePassportStore((s) => s.passport);
  const saveMemory = usePassportStore((s) => s.saveMemory);
  const deleteMemory = usePassportStore((s) => s.deleteMemory);
  const submitFeedback = usePassportStore((s) => s.submitFeedback);
  const { showToast } = useToast();

  const photoInputId = useId();
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [showMemoryForm, setShowMemoryForm] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [caption, setCaption] = useState('');
  const [memoryError, setMemoryError] = useState<string | null>(null);

  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [highlights, setHighlights] = useState<string[]>(['Cảnh quan thiên nhiên']);
  const [suggestion, setSuggestion] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setEditingMemoryId(null);
    setShowMemoryForm(false);
    setPhotoDataUrl(undefined);
    setCaption('');
    setMemoryError(null);
    setShowFeedbackForm(false);
    setRating(5);
    setHighlights(['Cảnh quan thiên nhiên']);
    setSuggestion('');
    setFeedbackError(null);
  }, [open, stampId]);

  if (!stampId) return null;

  const detail = STAMP_DETAILS_BY_ID[stampId];
  const checkIn = passport?.checkIns.find((c) => c.stampId === stampId);
  const memories = (passport?.memories ?? []).filter((m) => m.stampId === stampId);
  const hasPhotoReward = memories.some((m) => Boolean(m.photoDataUrl));

  const startNewMemory = () => {
    setEditingMemoryId(null);
    setPhotoDataUrl(undefined);
    setCaption('');
    setMemoryError(null);
    setShowMemoryForm(true);
  };

  const startEditMemory = (memory: TravelMemory) => {
    setEditingMemoryId(memory.id);
    setPhotoDataUrl(memory.photoDataUrl);
    setCaption(memory.caption ?? '');
    setMemoryError(null);
    setShowMemoryForm(true);
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMemoryError(null);
    const res = await resizeMemoryPhotoToDataUrl(file);
    if (!res.ok) {
      setMemoryError(res.error);
      return;
    }
    setPhotoDataUrl(res.dataUrl);
  };

  const handleSaveMemory = (e: FormEvent) => {
    e.preventDefault();
    setMemoryError(null);
    if (!photoDataUrl && !caption.trim()) {
      setMemoryError('Vui lòng chọn ảnh hoặc nhập nội dung kỷ niệm.');
      return;
    }

    const res = saveMemory({
      profileId,
      stampId,
      photoDataUrl,
      caption,
      memoryId: editingMemoryId ?? undefined,
    });
    if (!res.ok) {
      setMemoryError('Không thể lưu kỷ niệm trên thiết bị này.');
      return;
    }

    setShowMemoryForm(false);
    setEditingMemoryId(null);
    showToast({
      variant: 'success',
      title:
        (res.bonusXu ?? 0) > 0
          ? `Đã lưu kỷ niệm · +${res.bonusXu} Xu xanh`
          : editingMemoryId
            ? 'Đã cập nhật kỷ niệm'
            : 'Đã lưu kỷ niệm mới',
    });
  };

  const handleDeleteMemory = (memoryId: string) => {
    const res = deleteMemory(memoryId);
    if (res.ok) {
      showToast({ variant: 'info', title: 'Đã xóa kỷ niệm khỏi nhật ký' });
    }
  };

  const handleFeedbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    if (highlights.length === 0 && suggestion.trim().length < 5) {
      setFeedbackError('Vui lòng chọn ít nhất 1 điểm hài lòng hoặc nhập góp ý từ 5 ký tự.');
      return;
    }
    const res = submitFeedback({
      profileId,
      stampId,
      rating,
      highlights,
      suggestion,
    });
    if (!res.ok) {
      setFeedbackError('Không thể lưu phản hồi.');
      return;
    }
    setShowFeedbackForm(false);
    showToast({
      variant: 'success',
      title:
        (res.bonusXu ?? 0) > 0
          ? `Đã gửi phản hồi · +${res.bonusXu} Xu xanh`
          : 'Đã cập nhật phản hồi',
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${detail.stampId} · ${detail.stampName}`}
      description={`${detail.destinationName} (${detail.destinationId}) · ${detail.categoryLabel}`}
      size="lg"
    >
      {!checkIn ? (
        <div className="bv-stamp-detail-locked">
          <div className="bv-stamp-detail-hero is-locked">
            <StampSeal
              stampId={stampId}
              name={detail.stampName}
              unlocked={false}
              size="modal"
            />
            <div>
              <Badge variant="outline">Chưa nhận dấu mộc</Badge>
              <h4>{detail.destinationName}</h4>
              <p className="bv-stamp-motif-note">Họa tiết dấu mộc: {detail.illustrationLabel}</p>
            </div>
          </div>

          <p className="bv-detail-desc">{detail.shortDescription}</p>
          <p className="bv-detail-proposal">{detail.qrProposalNote}</p>

          <div className="bv-reward-breakdown-box">
            <Badge variant="sunflower">+{CHECK_IN_REWARDS.QR_CHECK_IN_XU} Xu check-in</Badge>
            <Badge variant="ivory">+{CHECK_IN_REWARDS.FIRST_PHOTO_XU} Xu ảnh đầu tiên</Badge>
            <Badge variant="ivory">+{CHECK_IN_REWARDS.FIRST_FEEDBACK_XU} Xu phản hồi đầu tiên</Badge>
          </div>

          <div className="bv-modal-actions-end">
            <ButtonLink to={ROUTES.EXPLORE} variant="secondary" size="sm" onClick={onClose}>
              <Compass size={15} aria-hidden="true" />
              <span>Khám phá điểm đến</span>
            </ButtonLink>
            <Button
              variant="primary"
              leftIcon={<QrCode size={16} aria-hidden="true" />}
              onClick={() => {
                onClose();
                onOpenCheckIn(stampId);
              }}
            >
              Check-in điểm này ngay ({detail.demoCode})
            </Button>
          </div>
        </div>
      ) : (
        <div className="bv-stamp-detail-unlocked">
          <div className="bv-stamp-detail-hero is-unlocked">
            <StampSeal
              stampId={stampId}
              name={detail.stampName}
              unlocked
              size="modal"
            />
            <div>
              <div className="bv-passport-badges">
                <Badge variant="sunflower">Đã đóng dấu</Badge>
                <Badge variant="green">+{CHECK_IN_REWARDS.QR_CHECK_IN_XU} Xu check-in</Badge>
                {hasPhotoReward && (
                  <Badge variant="green">+{CHECK_IN_REWARDS.FIRST_PHOTO_XU} Xu ảnh</Badge>
                )}
                {checkIn.feedback && (
                  <Badge variant="green">+{CHECK_IN_REWARDS.FIRST_FEEDBACK_XU} Xu phản hồi</Badge>
                )}
              </div>
              <h4>{detail.destinationName}</h4>
              <p className="bv-stamp-motif-note">
                Check-in ngày {formatDateVi(checkIn.date)} · {detail.illustrationLabel}
              </p>
            </div>
          </div>

          {/* Memories section */}
          <div className="bv-detail-subblock">
            <div className="bv-detail-subhead">
              <h5>Khoảnh khắc &amp; Kỷ niệm ({memories.length})</h5>
              <Button variant="secondary" size="sm" leftIcon={<Camera size={15} />} onClick={startNewMemory}>
                Thêm kỷ niệm
              </Button>
            </div>

            {showMemoryForm && (
              <form className="bv-inline-form-card" onSubmit={handleSaveMemory}>
                <div className="bv-avatar-buttons">
                  <label htmlFor={photoInputId} className="button button-secondary button-sm bv-file-trigger">
                    <Camera size={15} aria-hidden="true" />
                    <span>{photoDataUrl ? 'Đổi ảnh' : 'Tải ảnh kỷ niệm'}</span>
                  </label>
                  <input
                    id={photoInputId}
                    type="file"
                    accept="image/*"
                    className="bv-sr-only"
                    onChange={handlePhotoChange}
                  />
                  {photoDataUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 size={15} />}
                      onClick={() => setPhotoDataUrl(undefined)}
                    >
                      Bỏ ảnh
                    </Button>
                  )}
                </div>
                {photoDataUrl && (
                  <div className="bv-memory-photo-preview">
                    <img src={photoDataUrl} alt="Xem trước ảnh kỷ niệm" />
                  </div>
                )}
                <textarea
                  rows={3}
                  className="bv-textarea"
                  placeholder="Ghi lại kỷ niệm của bạn tại đây..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
                {memoryError && (
                  <p className="bv-field-error" role="alert">
                    {memoryError}
                  </p>
                )}
                <div className="bv-modal-actions-end">
                  <Button variant="ghost" size="sm" onClick={() => setShowMemoryForm(false)}>
                    Hủy
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    {editingMemoryId ? 'Cập nhật kỷ niệm' : 'Lưu kỷ niệm'}
                  </Button>
                </div>
              </form>
            )}

            {memories.length === 0 ? (
              <p className="bv-field-hint">
                Chưa có kỷ niệm nào tại đây. Thêm ảnh đầu tiên để nhận +{CHECK_IN_REWARDS.FIRST_PHOTO_XU}{' '}
                Xu xanh.
              </p>
            ) : (
              <ul className="bv-detail-memory-list">
                {memories.map((m) => (
                  <li key={m.id} className="bv-detail-memory-item">
                    {m.photoDataUrl && (
                      <img src={m.photoDataUrl} alt={`Kỷ niệm tại ${detail.destinationName}`} />
                    )}
                    <div className="bv-detail-memory-copy">
                      <p>{m.caption || 'Khoảnh khắc đáng nhớ tại Ba Vì'}</p>
                      <small>{formatDateVi(m.updatedAt ?? m.createdAt)}</small>
                    </div>
                    <div className="bv-detail-memory-actions">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Sửa kỷ niệm"
                        onClick={() => startEditMemory(m)}
                      >
                        <Edit3 size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Xóa kỷ niệm"
                        onClick={() => handleDeleteMemory(m.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Feedback section */}
          <div className="bv-detail-subblock">
            <div className="bv-detail-subhead">
              <h5>Phản hồi trải nghiệm</h5>
              {!checkIn.feedback && !showFeedbackForm && (
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<MessageSquareHeart size={15} />}
                  onClick={() => setShowFeedbackForm(true)}
                >
                  Gửi phản hồi (+{CHECK_IN_REWARDS.FIRST_FEEDBACK_XU} Xu)
                </Button>
              )}
            </div>

            {checkIn.feedback && (
              <div className="bv-feedback-summary">
                <div className="bv-feedback-stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      fill={i < checkIn.feedback!.rating ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  ))}
                  <span>({checkIn.feedback.rating}/5 sao)</span>
                </div>
                {checkIn.feedback.highlights.length > 0 && (
                  <div className="bv-interest-tags">
                    {checkIn.feedback.highlights.map((h) => (
                      <Badge key={h} variant="ivory">
                        {h}
                      </Badge>
                    ))}
                  </div>
                )}
                {checkIn.feedback.suggestion && (
                  <p className="bv-feedback-note">“{checkIn.feedback.suggestion}”</p>
                )}
              </div>
            )}

            {showFeedbackForm && (
              <form className="bv-inline-form-card" onSubmit={handleFeedbackSubmit}>
                <div className="bv-star-row" role="group" aria-label="Chọn số sao">
                  {([1, 2, 3, 4, 5] as const).map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} sao`}
                      aria-pressed={rating >= star}
                      className={`bv-star-btn ${rating >= star ? 'is-active' : ''}`}
                      onClick={() => setRating(star)}
                    >
                      <Star size={18} fill={rating >= star ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
                <div className="bv-interest-grid">
                  {FEEDBACK_HIGHLIGHT_OPTIONS.map((item) => {
                    const selected = highlights.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={selected}
                        className={`bv-interest-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() =>
                          setHighlights((prev) =>
                            prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
                          )
                        }
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  rows={2}
                  className="bv-textarea"
                  placeholder="Góp ý cải thiện (tùy chọn)..."
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                />
                {feedbackError && (
                  <p className="bv-field-error" role="alert">
                    {feedbackError}
                  </p>
                )}
                <div className="bv-modal-actions-end">
                  <Button variant="ghost" size="sm" onClick={() => setShowFeedbackForm(false)}>
                    Hủy
                  </Button>
                  <Button type="submit" variant="primary" size="sm" leftIcon={<CheckCircle2 size={14} />}>
                    Gửi phản hồi
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
