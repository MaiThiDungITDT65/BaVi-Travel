import { useId, type ChangeEvent } from 'react';
import { Trash2, Upload, UserRound } from 'lucide-react';
import { Button } from '../../components/ui';
import { INTEREST_OPTIONS, resizeAvatarFileToDataUrl } from './avatarUtils';

interface AvatarFieldProps {
  avatarUrl?: string;
  error?: string | null;
  onChange: (nextUrl: string | undefined) => void;
  onError: (msg: string | null) => void;
}

export function AvatarField({ avatarUrl, error, onChange, onError }: AvatarFieldProps) {
  const inputId = useId();

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    onError(null);
    const res = await resizeAvatarFileToDataUrl(file);
    if (!res.ok) {
      onError(res.error);
      return;
    }
    onChange(res.dataUrl);
  };

  return (
    <div className="bv-field">
      <span className="bv-label">Ảnh đại diện (tùy chọn)</span>
      <div className="bv-avatar-field-row">
        <div className="bv-avatar-preview" aria-hidden="true">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" />
          ) : (
            <UserRound size={26} strokeWidth={1.5} />
          )}
        </div>
        <div className="bv-avatar-actions">
          <div className="bv-avatar-buttons">
            <label htmlFor={inputId} className="button button-secondary button-sm bv-file-trigger">
              <Upload size={15} aria-hidden="true" />
              <span>{avatarUrl ? 'Đổi ảnh' : 'Chọn ảnh'}</span>
            </label>
            <input
              id={inputId}
              type="file"
              accept="image/*"
              className="bv-sr-only"
              onChange={handleFileChange}
            />
            {avatarUrl && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 size={15} aria-hidden="true" />}
                onClick={() => {
                  onError(null);
                  onChange(undefined);
                }}
              >
                Xóa ảnh
              </Button>
            )}
          </div>
          <p className="bv-field-hint">
            Tự động nén vuông 160×160 px để phù hợp giới hạn LocalStorage trình duyệt.
          </p>
        </div>
      </div>
      {error && (
        <p className="bv-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface InterestSelectorProps {
  selected: readonly string[];
  onToggle: (interest: string) => void;
}

export function InterestSelector({ selected, onToggle }: InterestSelectorProps) {
  return (
    <fieldset className="bv-interest-fieldset">
      <legend className="bv-label">Nhóm sở thích khám phá (tùy chọn)</legend>
      <div className="bv-interest-grid">
        {INTEREST_OPTIONS.map((item) => {
          const isActive = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isActive}
              className={`bv-interest-chip ${isActive ? 'is-selected' : ''}`}
              onClick={() => onToggle(item)}
            >
              {item}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
