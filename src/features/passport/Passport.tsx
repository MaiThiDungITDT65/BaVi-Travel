import { useEffect, useMemo, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Edit3,
  Gift,
  Lock,
  MoreHorizontal,
  QrCode,
  RotateCcw,
  Share2,
  ShieldAlert,
  Stamp as StampIcon,
  Ticket,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  EmptyState,
  Container,
  PageHero,
  Tabs,
  TopographicBackdrop,
  useToast,
  type TabItem,
} from '../../components/ui';
import {
  CHECK_IN_REWARDS,
  LUCKY_TREE_RULES,
  PASSPORT_MILESTONES,
  ROUTES,
  STAMP_REGISTRY,
} from '../../constants';
import { ASSET_REGISTRY } from '../../config/assets';
import { STAMP_DETAILS_BY_ID } from '../../data/passportData';
import { useDeveloperBHydration } from '../../stores/syncDeveloperBBridge';
import {
  getPassportMilestoneForStampCount,
  getPassportProgressPercent,
  usePassportStore,
} from '../../stores/usePassportStore';
import { useProfileStore } from '../../stores/useProfileStore';
import {
  countActiveVouchers,
  deriveBalanceFromTransactions,
  deriveTotalEarned,
  deriveTotalSpent,
  useRewardStore,
} from '../../stores/useRewardStore';
import type { RewardSource, StampId } from '../../types';
import { formatDateVi } from '../../utils';
import { AmbassadorCertificateModal } from './AmbassadorCertificateModal';
import { CheckInWizardModal } from './CheckInWizardModal';
import { DauChanSubNav } from './DauChanSubNav';
import { PassportRegistration } from './PassportRegistration';
import { EditProfileModal, ResetProfileModal, SharePassportModal } from './ProfileModals';
import { RulesView } from './RulesView';
import { StampDetailModal } from './StampDetailModal';
import { StampSeal } from './StampSeal';
import './Passport.css';

type LedgerFilter = 'all' | 'credit' | 'debit';
type StampFilter = 'all' | 'unlocked' | 'locked';

const SOURCE_LABELS: Record<RewardSource, string> = {
  'profile-init': 'Khởi tạo hồ sơ',
  'check-in': 'Check-in địa điểm',
  'memory-photo': 'Ảnh kỷ niệm',
  feedback: 'Góp ý trải nghiệm',
  'passport-milestone': 'Cột mốc danh hiệu',
  game: 'Trò chơi',
  'lucky-tree': 'Hái lộc Ba Vì',
  'lucky-tree-nv20': 'Mốc NV20 trong ngày',
  'voucher-redeem': 'Đổi thưởng voucher',
};

function describeStorageError(code: string): string {
  switch (code) {
    case 'quota-exceeded':
      return 'Bộ nhớ trình duyệt đã đầy (QuotaExceededError). Dữ liệu mới chưa được ghi để tránh làm hỏng dữ liệu cũ.';
    case 'malformed-json':
    case 'validation-failed':
      return 'Phát hiện dữ liệu lưu trữ cục bộ cũ bị lỗi định dạng. Hệ thống đang dùng bản tạm an toàn và giữ nguyên dữ liệu gốc chưa ghi đè.';
    case 'unsupported-version':
      return 'Dữ liệu đã lưu thuộc phiên bản mới hơn ứng dụng hiện tại và chưa bị ghi đè.';
    default:
      return 'Không thể truy cập đầy đủ bộ nhớ trình duyệt. Trải nghiệm đang chạy tạm thời.';
  }
}

function PassportOverviewView() {
  const profile = useProfileStore((s) => s.profile);
  const profileStorageError = useProfileStore((s) => s.lastStorageError);
  const clearProfileError = useProfileStore((s) => s.clearStorageError);

  const passport = usePassportStore((s) => s.passport);
  const passportStorageError = usePassportStore((s) => s.lastStorageError);
  const clearPassportError = usePassportStore((s) => s.clearStorageError);
  const deleteMemory = usePassportStore((s) => s.deleteMemory);

  const snapshot = useRewardStore((s) => s.snapshot);
  const rewardStorageError = useRewardStore((s) => s.lastStorageError);
  const clearRewardError = useRewardStore((s) => s.clearStorageError);

  const { showToast } = useToast();

  const [editOpen, setEditOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [checkInInitialStamp, setCheckInInitialStamp] = useState<StampId | null>(null);
  const [detailStampId, setDetailStampId] = useState<StampId | null>(null);
  const [certificateOpen, setCertificateOpen] = useState(false);

  const [stampFilter, setStampFilter] = useState<StampFilter>('all');
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('all');

  const greenCoins = useMemo(
    () => deriveBalanceFromTransactions(snapshot.ledger.transactions),
    [snapshot.ledger.transactions],
  );
  const totalEarned = useMemo(
    () => deriveTotalEarned(snapshot.ledger.transactions),
    [snapshot.ledger.transactions],
  );
  const totalSpent = useMemo(
    () => deriveTotalSpent(snapshot.ledger.transactions),
    [snapshot.ledger.transactions],
  );
  const activeVouchers = useMemo(
    () => countActiveVouchers(snapshot.userVouchers),
    [snapshot.userVouchers],
  );

  const stampCount = passport?.checkIns.length ?? 0;
  const progressPercent = getPassportProgressPercent(stampCount);
  const currentMilestone = getPassportMilestoneForStampCount(stampCount);
  const isGoldEdition = currentMilestone.level === 5;

  const checkInsByStampId = useMemo(() => {
    const map = new Map<string, (typeof passport extends null ? never : NonNullable<typeof passport>['checkIns'][number])>();
    for (const c of passport?.checkIns ?? []) {
      map.set(c.stampId, c);
    }
    return map;
  }, [passport]);

  const memories = useMemo(() => [...(passport?.memories ?? [])].reverse(), [passport?.memories]);

  const filteredStamps = useMemo(() => {
    if (stampFilter === 'unlocked') {
      return STAMP_REGISTRY.filter((s) => checkInsByStampId.has(s.id));
    }
    if (stampFilter === 'locked') {
      return STAMP_REGISTRY.filter((s) => !checkInsByStampId.has(s.id));
    }
    return STAMP_REGISTRY;
  }, [stampFilter, checkInsByStampId]);

  const transactionsNewestFirst = useMemo(
    () => [...snapshot.ledger.transactions].reverse(),
    [snapshot.ledger.transactions],
  );
  const filteredTransactions = useMemo(() => {
    if (ledgerFilter === 'credit') {
      return transactionsNewestFirst.filter((tx) => tx.amount > 0);
    }
    if (ledgerFilter === 'debit') {
      return transactionsNewestFirst.filter((tx) => tx.amount < 0);
    }
    return transactionsNewestFirst;
  }, [ledgerFilter, transactionsNewestFirst]);

  const storageError = profileStorageError ?? passportStorageError ?? rewardStorageError;

  const dismissStorageError = () => {
    clearProfileError();
    clearPassportError();
    clearRewardError();
  };

  const openCheckInForStamp = (stampId: StampId | null = null) => {
    setCheckInInitialStamp(stampId);
    setCheckInOpen(true);
  };

  if (!profile) {
    return (
      <>
        {storageError && (
          <Container className="bv-storage-banner-wrap">
            <div className="bv-inline-alert bv-alert-warning" role="alert">
              <div className="bv-inline-alert-content">
                <ShieldAlert size={18} aria-hidden="true" />
                <span>{describeStorageError(storageError)}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="bv-alert-dismiss"
                onClick={dismissStorageError}
              >
                Đóng
              </Button>
            </div>
          </Container>
        )}
        <PassportRegistration />
      </>
    );
  }

  const initialLetter = profile.displayName.trim().charAt(0).toUpperCase() || 'B';

  const tabItems: TabItem[] = [
    {
      id: 'stamps',
      label: 'Bộ sưu tập 12 dấu mộc',
      badge: `${stampCount}/${CHECK_IN_REWARDS.TOTAL_STAMPS}`,
      content: (
        <div>
          <div className="bv-ledger-toolbar">
            <div className="bv-ledger-filters" role="group" aria-label="Lọc danh sách dấu mộc">
              <button
                type="button"
                className={`bv-filter-btn ${stampFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setStampFilter('all')}
              >
                Tất cả ({STAMP_REGISTRY.length})
              </button>
              <button
                type="button"
                className={`bv-filter-btn ${stampFilter === 'unlocked' ? 'is-active' : ''}`}
                onClick={() => setStampFilter('unlocked')}
              >
                Đã nhận ({stampCount})
              </button>
              <button
                type="button"
                className={`bv-filter-btn ${stampFilter === 'locked' ? 'is-active' : ''}`}
                onClick={() => setStampFilter('locked')}
              >
                Chưa nhận ({STAMP_REGISTRY.length - stampCount})
              </button>
            </div>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<QrCode size={15} aria-hidden="true" />}
              onClick={() => openCheckInForStamp(null)}
            >
              Quét mã nhận dấu
            </Button>
          </div>

          <p className="bv-stamps-proposal-note">
            Mỗi địa điểm nhận tối đa {CHECK_IN_REWARDS.MAX_PER_PLACE_XU} Xu (+
            {CHECK_IN_REWARDS.QR_CHECK_IN_XU} Xu check-in, +{CHECK_IN_REWARDS.FIRST_PHOTO_XU} Xu
            ảnh đầu tiên, +{CHECK_IN_REWARDS.FIRST_FEEDBACK_XU} Xu phản hồi đầu tiên). Các điểm
            đặt QR là đề xuất cho chương trình, cần đơn vị quản lý xác nhận khi triển khai thực tế.
          </p>

          <div className="bv-stamps-grid">
            {filteredStamps.map((stamp) => {
              const sid = stamp.id as StampId;
              const detail = STAMP_DETAILS_BY_ID[sid];
              const checkIn = checkInsByStampId.get(sid);
              const unlocked = Boolean(checkIn);
              return (
                <button
                  key={sid}
                  type="button"
                  className={`bv-stamp-card bv-stamp-trigger ${unlocked ? 'is-unlocked' : 'is-locked'}`}
                  onClick={() => setDetailStampId(sid)}
                >
                  <div className="bv-stamp-head">
                    <span className="bv-stamp-code">
                      {sid} · {detail.destinationId}
                    </span>
                    {unlocked ? (
                      <CheckCircle2 size={17} className="bv-stamp-unlocked-icon" aria-hidden="true" />
                    ) : (
                      <Lock size={15} aria-hidden="true" />
                    )}
                  </div>

                  <div className="bv-stamp-seal-row">
                    <StampSeal
                      stampId={sid}
                      name={detail.stampName}
                      unlocked={unlocked}
                      size="grid"
                    />
                    <div>
                      <h4>{detail.stampName}</h4>
                      <p className="bv-stamp-place">{detail.destinationName}</p>
                    </div>
                  </div>

                  <p className="bv-stamp-note">
                    {unlocked
                      ? `Đã nhận ${formatDateVi(checkIn!.date)} · Nhấn xem kỷ niệm`
                      : `+${stamp.rewardXu ?? CHECK_IN_REWARDS.QR_CHECK_IN_XU} Xu · Nhấn để check-in`}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'memories',
      label: 'Nhật ký & Kỷ niệm',
      badge: memories.length,
      content: (
        <div>
          <div className="bv-ledger-toolbar">
            <p className="section-description">
              Lưu giữ hình ảnh và câu chuyện cá nhân tại từng điểm đến (có thể chỉnh sửa hoặc xóa
              bất cứ lúc nào theo Điều 4).
            </p>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<BookOpen size={15} aria-hidden="true" />}
              onClick={() => openCheckInForStamp(null)}
            >
              Check-in &amp; lưu kỷ niệm
            </Button>
          </div>

          {memories.length === 0 ? (
            <EmptyState
              eyebrow="NHẬT KÝ HÀNH TRÌNH"
              title="Chưa có kỷ niệm nào được lưu"
              action={
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<QrCode size={15} aria-hidden="true" />}
                  onClick={() => openCheckInForStamp(null)}
                >
                  Check-in điểm đầu tiên
                </Button>
              }
            >
              Sau khi quét mã nhận dấu mộc tại một địa điểm, bạn có thể tải ảnh và ghi lại kỷ niệm
              cùng +{CHECK_IN_REWARDS.FIRST_PHOTO_XU} Xu cho ảnh đầu tiên.
            </EmptyState>
          ) : (
            <div className="bv-memories-grid">
              {memories.map((memory) => {
                const sid = memory.stampId as StampId;
                const detail = STAMP_DETAILS_BY_ID[sid];
                return (
                  <article key={memory.id} className="bv-memory-card">
                    {memory.photoDataUrl && (
                      <div className="bv-memory-card-media">
                        <img
                          src={memory.photoDataUrl}
                          alt={`Kỷ niệm tại ${detail?.destinationName ?? memory.destinationId}`}
                        />
                      </div>
                    )}
                    <div className="bv-memory-card-body">
                      <div className="bv-stamp-head">
                        <Badge variant="green">
                          {sid} · {detail?.destinationName ?? memory.destinationId}
                        </Badge>
                        <small className="bv-memory-date">
                          {formatDateVi(memory.updatedAt ?? memory.createdAt)}
                        </small>
                      </div>
                      <p className="bv-memory-caption">
                        {memory.caption || 'Khoảnh khắc đáng nhớ tại Ba Vì'}
                      </p>
                      <div className="bv-memory-card-actions">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Edit3 size={14} />}
                          onClick={() => setDetailStampId(sid)}
                        >
                          Sửa
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Trash2 size={14} />}
                          onClick={() => {
                            const res = deleteMemory(memory.id);
                            if (res.ok) {
                              showToast({ variant: 'info', title: 'Đã xóa kỷ niệm khỏi nhật ký' });
                            }
                          }}
                        >
                          Xóa
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'overview',
      label: 'Hồ sơ & Danh hiệu',
      content: (
        <div className="bv-overview-grid">
          <div className="bv-panel-card">
            <h3>Thông tin chủ hộ chiếu</h3>
            <dl className="bv-profile-dl">
              <div>
                <dt>Tên hiển thị</dt>
                <dd>{profile.displayName}</dd>
              </div>
              <div>
                <dt>Mã hộ chiếu</dt>
                <dd>{profile.passportCode ?? 'BV-000001'}</dd>
              </div>
              <div>
                <dt>Email liên hệ</dt>
                <dd>{profile.demoEmail || 'Chưa cung cấp'}</dd>
              </div>
              <div>
                <dt>Tỉnh / Thành phố</dt>
                <dd>{profile.province || 'Chưa chọn'}</dd>
              </div>
              <div>
                <dt>Ngày sinh</dt>
                <dd>{profile.birthDate ? formatDateVi(profile.birthDate) : 'Chưa cung cấp'}</dd>
              </div>
              <div>
                <dt>Ngày tham gia</dt>
                <dd>{formatDateVi(profile.createdAt)}</dd>
              </div>
            </dl>

            <div className="bv-interest-summary">
              <span className="bv-label">Nhóm sở thích đã chọn</span>
              <div className="bv-interest-tags">
                {profile.interests && profile.interests.length > 0 ? (
                  profile.interests.map((item) => (
                    <Badge key={item} variant="ivory" size="md">
                      {item}
                    </Badge>
                  ))
                ) : (
                  <span className="bv-field-hint">Chưa chọn sở thích cụ thể.</span>
                )}
              </div>
            </div>
          </div>

          <div className="bv-panel-card">
            <h3>Lộ trình 5 cấp danh hiệu</h3>
            <ul className="bv-milestone-list">
              {PASSPORT_MILESTONES.map((milestone) => {
                const unlocked = stampCount >= milestone.requiredStamps;
                return (
                  <li
                    key={milestone.level}
                    className={`bv-milestone-item ${unlocked ? 'is-unlocked' : ''}`}
                  >
                    <div className="bv-milestone-info">
                      <strong>
                        Cấp {milestone.level} · {milestone.title}
                      </strong>
                      <span>
                        {milestone.requiredStamps === 0
                          ? 'Mở khi tạo hộ chiếu'
                          : `Cần ${milestone.requiredStamps} dấu mộc`}
                        {' · '}Thưởng +{milestone.bonusXu} Xu
                        {milestone.luckyTurnsGranted > 0
                          ? ` + ${milestone.luckyTurnsGranted} lượt Hái lộc`
                          : ''}
                      </span>
                    </div>
                    <Badge variant={unlocked ? 'sunflower' : 'outline'}>
                      {unlocked ? 'Đã đạt' : `Còn ${Math.max(0, milestone.requiredStamps - stampCount)} dấu`}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bv-quick-modules">
            <div className="bv-module-card">
              <div>
                <h4>Trò chơi Ba Vì</h4>
                <p>3 trò chơi chính thức tích Xu xanh và lượt Hái lộc khi hoàn thành.</p>
              </div>
              <ButtonLink to={ROUTES.GAMES} variant="secondary" size="sm">
                Tới Trò chơi
              </ButtonLink>
            </div>
            <div className="bv-module-card">
              <div>
                <h4>Hái lộc Ba Vì</h4>
                <p>
                  Dùng lượt tích lũy để nhận +{LUCKY_TREE_RULES.XU_PER_PICK} Xu/lượt (tối đa{' '}
                  {LUCKY_TREE_RULES.MAX_DAILY_PICKS} lượt/ngày).
                </p>
              </div>
              <ButtonLink to={ROUTES.LUCKY_TREE} variant="secondary" size="sm">
                Tới Hái lộc
              </ButtonLink>
            </div>
            <div className="bv-module-card">
              <div>
                <h4>Đổi thưởng &amp; Voucher</h4>
                <p>Dùng Xu xanh từ ví cá nhân để đổi ưu đãi và quà tặng từ chương trình.</p>
              </div>
              <ButtonLink to={ROUTES.REWARDS} variant="secondary" size="sm">
                Tới Đổi thưởng
              </ButtonLink>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'ledger',
      label: 'Ví Xu xanh & Sổ cái',
      badge: snapshot.ledger.transactions.length,
      content: (
        <div>
          <div className="bv-ledger-toolbar">
            <div className="bv-ledger-filters" role="group" aria-label="Lọc giao dịch Xu xanh">
              <button
                type="button"
                className={`bv-filter-btn ${ledgerFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setLedgerFilter('all')}
              >
                Tất cả ({snapshot.ledger.transactions.length})
              </button>
              <button
                type="button"
                className={`bv-filter-btn ${ledgerFilter === 'credit' ? 'is-active' : ''}`}
                onClick={() => setLedgerFilter('credit')}
              >
                Nhận Xu (+{totalEarned})
              </button>
              <button
                type="button"
                className={`bv-filter-btn ${ledgerFilter === 'debit' ? 'is-active' : ''}`}
                onClick={() => setLedgerFilter('debit')}
              >
                Đổi thưởng (-{totalSpent})
              </button>
            </div>
            <Badge variant="simulation">Sổ cái duy nhất · bavi:v1:rewards</Badge>
          </div>

          {filteredTransactions.length === 0 ? (
            <EmptyState
              eyebrow="SỔ CÁI GIAO DỊCH"
              title="Chưa có giao dịch phù hợp bộ lọc"
            >
              Mọi biến động Xu xanh từ khởi tạo hộ chiếu, check-in, trò chơi, Hái lộc và đổi
              voucher đều được ghi nhận minh bạch tại đây.
            </EmptyState>
          ) : (
            <ul className="bv-ledger-list">
              {filteredTransactions.map((tx) => {
                const isCredit = tx.amount >= 0;
                const sourceLabel = tx.source ? SOURCE_LABELS[tx.source] : 'Giao dịch Xu xanh';
                return (
                  <li key={tx.id} className="bv-ledger-row">
                    <div className="bv-ledger-main">
                      <p className="bv-ledger-reason">{tx.reason}</p>
                      <div className="bv-ledger-meta">
                        <Badge variant={isCredit ? 'green' : 'outline'}>{sourceLabel}</Badge>
                        <span>{formatDateVi(tx.createdAt)}</span>
                      </div>
                    </div>
                    <span className={`bv-ledger-amount ${isCredit ? 'is-credit' : 'is-debit'}`}>
                      {isCredit ? `+${tx.amount}` : tx.amount} Xu
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className="bv-passport-section">
      <Container>
        {storageError && (
          <div className="bv-inline-alert bv-alert-warning" role="alert">
            <div className="bv-inline-alert-content">
              <ShieldAlert size={18} aria-hidden="true" />
              <span>{describeStorageError(storageError)}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="bv-alert-dismiss"
              onClick={dismissStorageError}
            >
              Đóng
            </Button>
          </div>
        )}

        {/* Passport Identity Hero Band */}
        <div className={`bv-passport-hero-card ${isGoldEdition ? 'is-gold-edition' : ''}`}>
          <TopographicBackdrop className="bv-cover-topo" />
          <div className="bv-passport-hero-inner">
            <div className="bv-passport-identity">
              <div className="bv-passport-avatar" aria-hidden="true">
                {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : initialLetter}
              </div>
              <div className="bv-passport-identity-copy">
                <div className="bv-passport-badges">
                  <Badge variant="sunflower">
                    Cấp {currentMilestone.level} · {currentMilestone.title}
                  </Badge>
                </div>
                <h2 className="bv-passport-name">{profile.displayName}</h2>
                <p className="bv-passport-meta-line">
                  Mã hộ chiếu: <strong>{profile.passportCode ?? 'BV-000001'}</strong> · Tham gia{' '}
                  {formatDateVi(profile.createdAt)} · {stampCount}/{CHECK_IN_REWARDS.TOTAL_STAMPS}{' '}
                  dấu mộc
                </p>

                <div className="bv-passport-progress-wrap">
                  <div className="bv-passport-progress-head">
                    <span>Tiến độ khám phá Ba Vì</span>
                    <strong>{progressPercent}%</strong>
                  </div>
                  <div
                    className="bv-passport-progress-track"
                    role="progressbar"
                    aria-valuenow={progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Tiến độ sưu tập dấu mộc Ba Vì"
                  >
                    <div
                      className="bv-passport-progress-fill"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
                <p className="bv-passport-storage-note">Lưu trên thiết bị này</p>
              </div>
            </div>

            <div className="bv-passport-actions">
              <Button
                variant="accent"
                size="md"
                leftIcon={<QrCode size={15} aria-hidden="true" />}
                onClick={() => openCheckInForStamp(null)}
              >
                Quét mã nhận dấu
              </Button>
              {isGoldEdition && (
                <Button
                  variant="light"
                  size="sm"
                  className="bv-passport-certificate-action"
                  leftIcon={<Award size={15} aria-hidden="true" />}
                  onClick={() => setCertificateOpen(true)}
                >
                  Chứng nhận Đại sứ
                </Button>
              )}
              <Button
                variant="light"
                size="sm"
                leftIcon={<Edit3 size={15} aria-hidden="true" />}
                onClick={() => setEditOpen(true)}
              >
                Sửa hồ sơ
              </Button>
              <Button
                variant="light"
                size="sm"
                leftIcon={<Share2 size={15} aria-hidden="true" />}
                onClick={() => setShareOpen(true)}
              >
                Chia sẻ
              </Button>
              <details className="bv-passport-overflow">
                <summary aria-label="Mở thêm tùy chọn hồ sơ">
                  <MoreHorizontal size={18} aria-hidden="true" />
                  <span>Thêm</span>
                </summary>
                <div className="bv-passport-overflow-menu">
                  <Button
                    variant="light"
                    size="sm"
                    leftIcon={<RotateCcw size={15} aria-hidden="true" />}
                    onClick={() => setResetOpen(true)}
                  >
                    Đặt lại hồ sơ
                  </Button>
                </div>
              </details>
            </div>
          </div>
        </div>

        {/* KPI Summary Strip */}
        <div className="bv-kpi-strip" aria-label="Tổng quan tài khoản Xu xanh">
          <div className="bv-kpi-card">
            <p className="bv-kpi-label">
              <Coins size={15} aria-hidden="true" />
              <span>Số dư Xu xanh</span>
            </p>
            <p className="bv-kpi-value">{greenCoins} Xu</p>
            <p className="bv-kpi-sub">
              Đã tích: {totalEarned} Xu · Đã đổi: {totalSpent} Xu
            </p>
          </div>
          <div className="bv-kpi-card">
            <p className="bv-kpi-label">
              <StampIcon size={15} aria-hidden="true" />
              <span>Dấu mộc địa danh</span>
            </p>
            <p className="bv-kpi-value">
              {stampCount}/{CHECK_IN_REWARDS.TOTAL_STAMPS}
            </p>
            <p className="bv-kpi-sub">Hoàn thành {progressPercent}% hành trình</p>
          </div>
          <div className="bv-kpi-card">
            <p className="bv-kpi-label">
              <Gift size={15} aria-hidden="true" />
              <span>Lượt Hái lộc khả dụng</span>
            </p>
            <p className="bv-kpi-value">{snapshot.luckyTree.availableTurns} lượt</p>
            <p className="bv-kpi-sub">Tối đa {LUCKY_TREE_RULES.MAX_DAILY_PICKS} lượt/ngày</p>
          </div>
          <div className="bv-kpi-card">
            <p className="bv-kpi-label">
              <Ticket size={15} aria-hidden="true" />
              <span>Voucher còn hiệu lực</span>
            </p>
            <p className="bv-kpi-value">{activeVouchers} mã</p>
            <p className="bv-kpi-sub">Lưu trong ví cá nhân</p>
          </div>
        </div>

        <Tabs
          items={tabItems}
          defaultValue="stamps"
          ariaLabel="Thông tin Hộ chiếu và Ví Xu xanh"
        />
      </Container>

      <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} profile={profile} />
      <SharePassportModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        profile={profile}
        levelTitle={`Cấp ${currentMilestone.level} · ${currentMilestone.title}`}
        stampCount={stampCount}
        greenCoins={greenCoins}
      />
      <ResetProfileModal open={resetOpen} onClose={() => setResetOpen(false)} />
      <CheckInWizardModal
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        profileId={profile.id}
        initialStampId={checkInInitialStamp}
      />
      <StampDetailModal
        open={detailStampId !== null}
        onClose={() => setDetailStampId(null)}
        stampId={detailStampId}
        profileId={profile.id}
        onOpenCheckIn={(sid) => openCheckInForStamp(sid)}
      />
      <AmbassadorCertificateModal
        open={certificateOpen}
        onClose={() => setCertificateOpen(false)}
        profile={profile}
        totalXu={totalEarned}
      />
    </section>
  );
}

export function Passport() {
  useDeveloperBHydration();
  const { pathname } = useLocation();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [pathname]);

  return (
    <div className="bv-passport-page">
      <PageHero
        eyebrow="DẤU CHÂN BA VÌ"
        title="Một cuốn hộ chiếu, trăm miền ký ức"
        backgroundImage={ASSET_REGISTRY['passport.hero'].src}
        description="Hộ chiếu điện tử 12 dấu mộc, lưu giữ khoảnh khắc, phản hồi điểm đến và ví Xu xanh minh bạch."
        breadcrumbs={[
          { label: 'Trang chủ', to: ROUTES.HOME },
          { label: 'Dấu chân Ba Vì' },
        ]}
        actions={<Badge variant="sunflower">12 dấu mộc Ba Vì</Badge>}
      />

      <DauChanSubNav />

      <Routes>
        <Route index element={<PassportOverviewView />} />
        <Route path="ho-chieu" element={<PassportOverviewView />} />
        <Route path="the-le" element={<RulesView />} />
        <Route path="*" element={<PassportOverviewView />} />
      </Routes>
    </div>
  );
}
