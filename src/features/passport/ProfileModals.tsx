import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, RotateCcw, ShieldAlert } from 'lucide-react';
import { Badge, Button, Input, Modal, Select, useToast } from '../../components/ui';
import { useProfileStore, type LocalUserProfile } from '../../stores/useProfileStore';
import { formatDateVi } from '../../utils';
import { PROVINCE_OPTIONS } from './avatarUtils';
import { AvatarField, InterestSelector } from './ProfileFormParts';

interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: LocalUserProfile;
}

export function EditProfileModal({ open, onClose, profile }: EditProfileModalProps) {
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [demoEmail, setDemoEmail] = useState(profile.demoEmail ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile.avatarUrl);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [province, setProvince] = useState(profile.province ?? '');
  const [birthDate, setBirthDate] = useState(profile.birthDate ?? '');
  const [interests, setInterests] = useState<string[]>(profile.interests ?? []);
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    setDisplayName(profile.displayName);
    setDemoEmail(profile.demoEmail ?? '');
    setAvatarUrl(profile.avatarUrl);
    setAvatarError(null);
    setProvince(profile.province ?? '');
    setBirthDate(profile.birthDate ?? '');
    setInterests(profile.interests ?? []);
    setNameError(undefined);
    setSubmitError(undefined);
  }, [open, profile]);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNameError(undefined);
    setSubmitError(undefined);

    if (!displayName.trim()) {
      setNameError('Tên hiển thị không được để trống.');
      return;
    }

    const res = updateProfile({
      displayName,
      demoEmail: demoEmail.trim() ? demoEmail.trim() : null,
      avatarUrl: avatarUrl ?? null,
      province: province || null,
      birthDate: birthDate || null,
      interests,
    });

    if (!res.ok) {
      setSubmitError(res.message ?? 'Không thể cập nhật hồ sơ.');
      return;
    }

    showToast({
      variant: 'success',
      title: 'Đã cập nhật hồ sơ hộ chiếu',
      description: 'Thay đổi đã được lưu cục bộ và đồng bộ lên thanh điều hướng.',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chỉnh sửa hồ sơ hộ chiếu"
      description="Cập nhật thông tin cá nhân mô phỏng lưu trên trình duyệt của bạn."
      size="lg"
    >
      <form className="bv-modal-form" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <div className="bv-inline-alert bv-alert-warning" role="alert">
            <ShieldAlert size={18} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <Input
          label="Tên hiển thị *"
          name="editDisplayName"
          maxLength={60}
          required
          value={displayName}
          error={nameError}
          onChange={(e) => {
            setDisplayName(e.target.value);
            if (nameError) setNameError(undefined);
          }}
        />

        <Input
          label="Email mô phỏng (tùy chọn · không dùng email thật)"
          name="editDemoEmail"
          type="email"
          autoComplete="off"
          placeholder="demo.khach@example.invalid"
          value={demoEmail}
          onChange={(e) => setDemoEmail(e.target.value)}
        />

        <AvatarField
          avatarUrl={avatarUrl}
          error={avatarError}
          onChange={setAvatarUrl}
          onError={setAvatarError}
        />

        <div className="bv-form-two-col">
          <Select
            label="Tỉnh / Thành phố"
            name="editProvince"
            options={PROVINCE_OPTIONS}
            value={province}
            onChange={(e) => setProvince(e.target.value)}
          />
          <Input
            label="Ngày sinh"
            name="editBirthDate"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
          />
        </div>

        <InterestSelector selected={interests} onToggle={toggleInterest} />

        <div className="bv-modal-actions-end">
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary">
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </Modal>
  );
}

interface SharePassportModalProps {
  open: boolean;
  onClose: () => void;
  profile: LocalUserProfile;
  levelTitle: string;
  stampCount: number;
  greenCoins: number;
}

export function SharePassportModal({
  open,
  onClose,
  profile,
  levelTitle,
  stampCount,
  greenCoins,
}: SharePassportModalProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const summaryText = [
    `HỘ CHIẾU BA VÌ (Bản mô phỏng cục bộ)`,
    `Chủ hộ chiếu: ${profile.displayName}`,
    `Mã hộ chiếu: ${profile.passportCode ?? 'BV-000001'}`,
    `Danh hiệu: ${levelTitle}`,
    `Dấu mộc: ${stampCount}/12`,
    `Số dư Xu xanh: ${greenCoins} Xu`,
    `Ngày tham gia: ${formatDateVi(profile.createdAt)}`,
  ].join('\n');

  const handleCopy = async () => {
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = summaryText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
      showToast({
        variant: 'success',
        title: 'Đã sao chép tóm tắt hộ chiếu',
        description: 'Bạn có thể dán để chia sẻ hành trình Ba Vì của mình.',
      });
    } else {
      showToast({
        variant: 'warning',
        title: 'Không thể tự động sao chép',
        description: 'Vui lòng chọn và sao chép trực tiếp nội dung bên trên.',
      });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chia sẻ Hộ chiếu Ba Vì"
      description="Thẻ tóm tắt hành trình được tạo cục bộ trên trình duyệt, không đồng bộ ra máy chủ."
      size="md"
    >
      <div className="bv-share-card">
        <div className="bv-share-card-head">
          <Badge variant="simulation">Bản tóm tắt mô phỏng cục bộ</Badge>
          <span className="bv-share-code">{profile.passportCode ?? 'BV-000001'}</span>
        </div>
        <h3>{profile.displayName}</h3>
        <p className="bv-share-level">{levelTitle}</p>
        <dl className="bv-share-stats">
          <div>
            <dt>Dấu mộc</dt>
            <dd>{stampCount}/12</dd>
          </div>
          <div>
            <dt>Xu xanh</dt>
            <dd>{greenCoins} Xu</dd>
          </div>
          <div>
            <dt>Ngày tham gia</dt>
            <dd>{formatDateVi(profile.createdAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="bv-modal-actions-end">
        <Button variant="ghost" onClick={onClose}>
          Đóng
        </Button>
        <Button
          variant="primary"
          leftIcon={copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          onClick={handleCopy}
        >
          {copied ? 'Đã sao chép' : 'Sao chép tóm tắt'}
        </Button>
      </div>
    </Modal>
  );
}

interface ResetProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResetProfileModal({ open, onClose }: ResetProfileModalProps) {
  const resetDemoProfile = useProfileStore((s) => s.resetDemoProfile);
  const { showToast } = useToast();

  const handleConfirm = () => {
    resetDemoProfile();
    onClose();
    showToast({
      variant: 'info',
      title: 'Đã đặt lại hồ sơ mô phỏng',
      description: 'Hồ sơ và ví Xu xanh cục bộ trên trình duyệt này đã được làm mới.',
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Đặt lại hồ sơ mô phỏng?"
      description="Thao tác này chỉ xóa hồ sơ, ví Xu xanh và trạng thái Dấu chân Ba Vì trên trình duyệt hiện tại."
      size="sm"
    >
      <p className="bv-reset-copy">
        Danh sách điểm đến yêu thích (Khám phá Ba Vì) vẫn được giữ nguyên. Bạn có thể khởi tạo lại
        hộ chiếu mới ngay sau đó.
      </p>
      <div className="bv-modal-actions-end">
        <Button variant="ghost" onClick={onClose}>
          Giữ lại hồ sơ
        </Button>
        <Button
          variant="primary"
          leftIcon={<RotateCcw size={16} aria-hidden="true" />}
          onClick={handleConfirm}
        >
          Xác nhận đặt lại
        </Button>
      </div>
    </Modal>
  );
}
