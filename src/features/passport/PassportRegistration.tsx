import { useState, type FormEvent } from 'react';
import { ShieldAlert, Sparkles, Stamp } from 'lucide-react';
import {
  Badge,
  Button,
  Container,
  Input,
  Select,
  TanVienDivider,
  TopographicBackdrop,
  WildSunflowerOrnament,
  useToast,
} from '../../components/ui';
import { PASSPORT_MILESTONES } from '../../constants';
import { useProfileStore } from '../../stores/useProfileStore';
import { PROVINCE_OPTIONS } from './avatarUtils';
import { AvatarField, InterestSelector } from './ProfileFormParts';

export function PassportRegistration() {
  const createProfile = useProfileStore((s) => s.createProfile);
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [province, setProvince] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [termsError, setTermsError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);

  const levelOne = PASSPORT_MILESTONES[0];

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNameError(undefined);
    setTermsError(undefined);
    setSubmitError(undefined);

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setNameError('Vui lòng nhập tên hiển thị trên hộ chiếu.');
      return;
    }
    if (!acceptedTerms) {
      setTermsError('Bạn cần đồng ý với thể lệ mô phỏng để khởi tạo hộ chiếu.');
      return;
    }

    const res = createProfile({
      displayName: trimmedName,
      demoEmail,
      avatarUrl,
      province,
      birthDate,
      interests,
      acceptedTerms,
    });

    if (!res.ok) {
      setSubmitError(res.message ?? 'Không thể khởi tạo hộ chiếu cục bộ.');
      return;
    }

    showToast({
      variant: 'success',
      title: `Khởi tạo hộ chiếu thành công · +${levelOne.bonusXu} Xu xanh ${levelOne.title}`,
      description: `Mã hộ chiếu ${res.profile?.passportCode ?? 'BV-000001'} đã lưu trên trình duyệt.`,
    });
  };

  return (
    <section className="bv-passport-section">
      <Container>
        <div className="bv-reg-grid">
          {/* Editorial Passport Cover Preview */}
          <aside className="bv-reg-preview" aria-label="Xem trước bìa hộ chiếu Ba Vì">
            <div className="bv-passport-cover-card">
              <TopographicBackdrop className="bv-cover-topo" />
              <div className="bv-cover-inner">
                <div className="bv-cover-top">
                  <Badge variant="sunflower">Cấp 1 · +{levelOne.bonusXu} Xu</Badge>
                  <WildSunflowerOrnament size={26} />
                </div>

                <div className="bv-cover-emblem">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Ảnh đại diện xem trước" className="bv-cover-avatar" />
                  ) : (
                    <Stamp size={30} strokeWidth={1.3} aria-hidden="true" />
                  )}
                </div>

                <div className="bv-cover-titles">
                  <p className="eyebrow">CỘNG ĐỒNG DU LỊCH XANH</p>
                  <h2>Hộ Chiếu Ba Vì</h2>
                  <p className="bv-cover-subtitle">Một cuốn hộ chiếu, trăm miền ký ức</p>
                </div>

                <TanVienDivider className="bv-cover-divider" />

                <dl className="bv-cover-meta">
                  <div>
                    <dt>Chủ hộ chiếu</dt>
                    <dd>{displayName.trim() || 'Du khách Ba Vì'}</dd>
                  </div>
                  <div>
                    <dt>Mã hộ chiếu</dt>
                    <dd>BV-000001</dd>
                  </div>
                  <div>
                    <dt>Danh hiệu khởi đầu</dt>
                    <dd>{levelOne.title}</dd>
                  </div>
                </dl>

                <p className="bv-cover-sim-note">
                  Phiên bản mô phỏng cục bộ (LocalStorage) · Không xác thực tài khoản thật
                </p>
              </div>
            </div>
          </aside>

          {/* Registration Form */}
          <div className="bv-reg-form-card">
            <div className="bv-reg-form-header">
              <Badge variant="simulation">Khởi tạo hồ sơ cục bộ · LocalStorage</Badge>
              <h2>Mở Hộ Chiếu Du Lịch Ba Vì</h2>
              <p>
                Tạo hồ sơ trải nghiệm ngay trên trình duyệt để nhận danh hiệu{' '}
                <strong>{levelOne.title}</strong> và{' '}
                <strong>+{levelOne.bonusXu} Xu xanh</strong> khởi đầu vào ví cá nhân.
              </p>
            </div>

            {submitError && (
              <div className="bv-inline-alert bv-alert-warning" role="alert">
                <ShieldAlert size={18} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <form className="bv-reg-form" onSubmit={handleSubmit} noValidate>
              <Input
                label="Tên hiển thị *"
                name="displayName"
                placeholder="Ví dụ: Nguyễn Minh An"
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
                name="demoEmail"
                type="email"
                autoComplete="off"
                placeholder="demo.khach@example.invalid"
                hint="Chỉ hiển thị cục bộ trong hồ sơ demo; không gửi ra máy chủ và không dùng để xác thực."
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
                  label="Tỉnh / Thành phố (tùy chọn)"
                  name="province"
                  options={PROVINCE_OPTIONS}
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                />

                <Input
                  label="Ngày sinh (tùy chọn)"
                  name="birthDate"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                />
              </div>

              <InterestSelector selected={interests} onToggle={toggleInterest} />

              <div className="bv-terms-block">
                <label className="bv-checkbox-row">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      if (termsError) setTermsError(undefined);
                    }}
                  />
                  <span>
                    Tôi hiểu đây là tính năng mô phỏng lưu trên trình duyệt (LocalStorage),
                    không thu thập dữ liệu cá nhân thật và đồng ý với thể lệ Dấu chân Ba Vì.
                  </span>
                </label>
                {termsError && (
                  <p className="bv-field-error" role="alert">
                    {termsError}
                  </p>
                )}
              </div>

              <div className="bv-reg-submit-row">
                <Button type="submit" size="lg" leftIcon={<Sparkles size={17} aria-hidden="true" />}>
                  Khởi tạo Hộ chiếu &amp; Nhận +{levelOne.bonusXu} Xu
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
