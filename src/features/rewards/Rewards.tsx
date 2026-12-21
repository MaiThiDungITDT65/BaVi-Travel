import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Coins,
  Gift,
  QrCode,
  ShieldAlert,
  Stamp,
  Ticket,
} from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  EmptyState,
  PageHero,
  Tabs,
  useToast,
  type TabItem,
} from '../../components/ui';
import { ASSET_REGISTRY } from '../../config/assets';
import { CHECK_IN_REWARDS, ROUTES, VOUCHER_DEFAULT_VALIDITY_DAYS } from '../../constants';
import { VOUCHER_CATALOG, VOUCHER_CATEGORY_LABELS } from '../../data/vouchersData';
import { useHeaderCounts } from '../../stores/bridge';
import { useDeveloperBHydration } from '../../stores/syncDeveloperBBridge';
import { usePassportStore } from '../../stores/usePassportStore';
import { useProfileStore } from '../../stores/useProfileStore';
import {
  countActiveVouchers,
  getEffectiveVoucherStatus,
  getEffectiveVoucherStock,
  useRewardStore,
} from '../../stores/useRewardStore';
import type { UserVoucher, Voucher, VoucherCategory, VoucherId } from '../../types';
import { formatDateVi, formatPublicCode } from '../../utils';
import { DauChanSubNav } from '../passport/DauChanSubNav';
import {
  InsufficientXuModal,
  RedeemConfirmModal,
  RedeemSuccessModal,
  VoucherQrModal,
} from './RewardsModals';
import './Rewards.css';

type CategoryFilter = 'all' | VoucherCategory;
type WalletFilter = 'active' | 'used' | 'expired';

const CATEGORY_FILTERS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'food', label: VOUCHER_CATEGORY_LABELS.food },
  { id: 'attraction', label: VOUCHER_CATEGORY_LABELS.attraction },
  { id: 'stay', label: VOUCHER_CATEGORY_LABELS.stay },
  { id: 'specialty', label: VOUCHER_CATEGORY_LABELS.specialty },
  { id: 'souvenir', label: VOUCHER_CATEGORY_LABELS.souvenir },
];

export function Rewards() {
  useDeveloperBHydration();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const profile = useProfileStore((s) => s.profile);
  const passport = usePassportStore((s) => s.passport);
  const snapshot = useRewardStore((s) => s.snapshot);
  const rewardError = useRewardStore((s) => s.lastStorageError);
  const clearRewardError = useRewardStore((s) => s.clearStorageError);
  const redeemVoucher = useRewardStore((s) => s.redeemVoucher);
  const markVoucherUsed = useRewardStore((s) => s.markVoucherUsed);
  const syncExpiredVouchers = useRewardStore((s) => s.syncExpiredVouchers);

  const counts = useHeaderCounts();

  const [activeTab, setActiveTab] = useState<'catalog' | 'wallet'>(
    pathname.startsWith(ROUTES.VOUCHERS) ? 'wallet' : 'catalog',
  );
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [walletFilter, setWalletFilter] = useState<WalletFilter>('active');

  const [confirmVoucher, setConfirmVoucher] = useState<Voucher | null>(null);
  const [insufficientInfo, setInsufficientInfo] = useState<{
    voucher: Voucher;
    missingXu: number;
  } | null>(null);
  const [redeemedVoucher, setRedeemedVoucher] = useState<UserVoucher | null>(null);
  const [qrVoucher, setQrVoucher] = useState<UserVoucher | null>(null);

  useEffect(() => {
    syncExpiredVouchers();
  }, [syncExpiredVouchers]);

  useEffect(() => {
    setActiveTab(pathname.startsWith(ROUTES.VOUCHERS) ? 'wallet' : 'catalog');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [pathname]);

  const stampCount = passport?.checkIns.length ?? 0;
  const activeVoucherCount = useMemo(
    () => countActiveVouchers(snapshot.userVouchers),
    [snapshot.userVouchers],
  );

  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'all') return VOUCHER_CATALOG;
    return VOUCHER_CATALOG.filter((v) => v.category === categoryFilter);
  }, [categoryFilter]);

  const walletWithStatus = useMemo(
    () =>
      [...snapshot.userVouchers]
        .reverse()
        .map((v) => ({
          voucher: v,
          status: getEffectiveVoucherStatus(v),
        })),
    [snapshot.userVouchers],
  );

  const walletCounts = useMemo(() => {
    let active = 0;
    let used = 0;
    let expired = 0;
    for (const item of walletWithStatus) {
      if (item.status === 'active') active += 1;
      else if (item.status === 'used') used += 1;
      else expired += 1;
    }
    return { active, used, expired };
  }, [walletWithStatus]);

  const filteredWallet = useMemo(
    () => walletWithStatus.filter((item) => item.status === walletFilter),
    [walletWithStatus, walletFilter],
  );

  const handleRequestRedeem = (voucher: Voucher) => {
    if (!profile) {
      showToast({
        variant: 'warning',
        title: 'Chưa có Hộ chiếu Ba Vì',
        description: 'Mở Hộ chiếu để tích Xu xanh và đổi voucher ưu đãi.',
      });
      return;
    }
    if (voucher.availabilityStatus === 'coming-soon') return;

    const reqStamps = voucher.requiredStamps ?? 0;
    if (stampCount < reqStamps) {
      showToast({
        variant: 'warning',
        title: `Cần tối thiểu ${reqStamps} dấu mộc`,
        description: `Bạn hiện có ${stampCount}/${reqStamps} dấu mộc để đổi phần quà này.`,
      });
      return;
    }

    if (counts.greenCoins < voucher.cost) {
      setInsufficientInfo({
        voucher,
        missingXu: voucher.cost - counts.greenCoins,
      });
      return;
    }

    setConfirmVoucher(voucher);
  };

  const handleConfirmRedeem = () => {
    if (!profile || !confirmVoucher) return;
    const target = confirmVoucher;
    setConfirmVoucher(null);

    const res = redeemVoucher({
      profileId: profile.id,
      voucherId: target.id as VoucherId,
      stampCount,
    });

    if (!res.ok) {
      if (res.error === 'insufficient-balance' && typeof res.missingXu === 'number') {
        setInsufficientInfo({ voucher: target, missingXu: res.missingXu });
      } else if (res.error === 'already-redeemed') {
        showToast({ variant: 'info', title: 'Bạn đã đổi voucher này trong đợt hiện tại rồi.' });
      } else if (res.error === 'out-of-stock') {
        showToast({ variant: 'warning', title: 'Voucher này tạm hết số lượng.' });
      } else {
        showToast({
          variant: 'warning',
          title: 'Không thể đổi thưởng',
          description: 'Không thể lưu thay đổi trên thiết bị; số dư Xu của bạn vẫn được giữ nguyên.',
        });
      }
      return;
    }

    if (res.userVoucher) {
      setRedeemedVoucher(res.userVoucher);
      showToast({
        variant: 'success',
        title: `Đổi thành công ${res.userVoucher.title}`,
        description: `Mã voucher: ${formatPublicCode(res.userVoucher.code)}`,
      });
    }
  };

  const handleMarkUsed = (userVoucherId: string) => {
    const res = markVoucherUsed({ userVoucherId });
    if (res.ok && res.userVoucher) {
      if (qrVoucher?.id === userVoucherId) {
        setQrVoucher(res.userVoucher);
      }
      showToast({
        variant: 'success',
        title: 'Đã xác nhận sử dụng voucher',
        description: `${formatPublicCode(res.userVoucher.code)} đã chuyển sang trạng thái Đã sử dụng.`,
      });
    } else if (res.error === 'expired') {
      showToast({ variant: 'warning', title: 'Voucher đã hết hạn sử dụng.' });
    } else if (res.error === 'already-used') {
      showToast({ variant: 'info', title: 'Voucher này đã được sử dụng trước đó.' });
    }
  };

  const handleTabChange = (nextTabId: string) => {
    const next = nextTabId === 'wallet' ? 'wallet' : 'catalog';
    setActiveTab(next);
    navigate(next === 'wallet' ? ROUTES.VOUCHERS : ROUTES.REWARDS);
  };

  const tabItems: TabItem[] = [
    {
      id: 'catalog',
      label: 'Danh mục Đổi thưởng (V01–V20)',
      badge: VOUCHER_CATALOG.length,
      content: (
        <div>
          <p className="bv-rewards-disclaimer">
            Danh sách bên dưới là các ưu đãi đề xuất trong chương trình Dấu chân Ba Vì. Mỗi tài
            khoản đổi tối đa 1 voucher cùng loại trong đợt và áp dụng khi đối tác tham gia xác nhận.
          </p>

          <div className="bv-ledger-toolbar">
            <div className="bv-ledger-filters" role="group" aria-label="Lọc nhóm phần thưởng">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`bv-filter-btn ${categoryFilter === cat.id ? 'is-active' : ''}`}
                  onClick={() => setCategoryFilter(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bv-voucher-grid">
            {filteredCatalog.map((voucher) => {
              const vid = voucher.id as VoucherId;
              const isComingSoon = voucher.availabilityStatus === 'coming-soon';
              const stock = getEffectiveVoucherStock(snapshot, vid);
              const reqStamps = voucher.requiredStamps ?? 0;
              const alreadyRedeemed = snapshot.userVouchers.some((uv) => uv.voucherId === vid);
              const missingStamps = stampCount < reqStamps;
              const categoryLabel = voucher.category
                ? VOUCHER_CATEGORY_LABELS[voucher.category]
                : 'Ưu đãi';

              return (
                <article
                  key={vid}
                  className={`bv-voucher-ticket ${isComingSoon ? 'is-coming-soon' : ''}`}
                >
                  <div className="bv-voucher-ticket-head">
                    <span className="bv-voucher-id">
                      {vid} · {categoryLabel}
                    </span>
                    <Badge
                      variant={
                        isComingSoon
                          ? 'outline'
                          : alreadyRedeemed
                            ? 'green'
                            : 'sunflower'
                      }
                    >
                      {isComingSoon
                        ? 'Sắp ra mắt'
                        : alreadyRedeemed
                          ? 'Đã đổi'
                          : `${voucher.cost} Xu`}
                    </Badge>
                  </div>

                  <h3>{voucher.title}</h3>
                  <p className="bv-voucher-discount">{voucher.discountLabel}</p>
                  <p className="bv-voucher-cond">{voucher.conditionText}</p>

                  <div className="bv-voucher-meta-grid">
                    <div>
                      <span>Yêu cầu dấu mộc</span>
                      <strong>
                        {reqStamps > 0 ? `${reqStamps} dấu (${stampCount}/${reqStamps})` : 'Không yêu cầu'}
                      </strong>
                    </div>
                    <div>
                      <span>Số lượng còn lại</span>
                      <strong>{isComingSoon ? 'Chưa mở' : `${stock} suất`}</strong>
                    </div>
                  </div>

                  {isComingSoon ? (
                    <>
                      <p className="bv-voucher-coming-soon-note">{voucher.comingSoonNote}</p>
                      <Button variant="secondary" fullWidth disabled>
                        Chưa mở đổi thưởng
                      </Button>
                    </>
                  ) : alreadyRedeemed ? (
                    <Button
                      variant="secondary"
                      fullWidth
                      onClick={() => handleTabChange('wallet')}
                    >
                      Đã có trong Ví voucher
                    </Button>
                  ) : stock <= 0 ? (
                    <Button variant="secondary" fullWidth disabled>
                      Tạm hết số lượng mô phỏng
                    </Button>
                  ) : (
                    <Button
                      variant={missingStamps ? 'secondary' : 'primary'}
                      fullWidth
                      onClick={() => handleRequestRedeem(voucher)}
                    >
                      {missingStamps
                        ? `Cần ${reqStamps} dấu mộc (${stampCount}/${reqStamps})`
                        : `Đổi ngay · ${voucher.cost} Xu`}
                    </Button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'wallet',
      label: 'Voucher của tôi',
      badge: snapshot.userVouchers.length,
      content: (
        <div>
          <div className="bv-ledger-toolbar">
            <div className="bv-ledger-filters" role="group" aria-label="Lọc trạng thái voucher">
              <button
                type="button"
                className={`bv-filter-btn ${walletFilter === 'active' ? 'is-active' : ''}`}
                onClick={() => setWalletFilter('active')}
              >
                Còn hiệu lực ({walletCounts.active})
              </button>
              <button
                type="button"
                className={`bv-filter-btn ${walletFilter === 'used' ? 'is-active' : ''}`}
                onClick={() => setWalletFilter('used')}
              >
                Đã sử dụng ({walletCounts.used})
              </button>
              <button
                type="button"
                className={`bv-filter-btn ${walletFilter === 'expired' ? 'is-active' : ''}`}
                onClick={() => setWalletFilter('expired')}
              >
                Đã hết hạn ({walletCounts.expired})
              </button>
            </div>
            <Badge variant="ivory">Ví voucher cá nhân</Badge>
          </div>

          {filteredWallet.length === 0 ? (
            <EmptyState
              eyebrow="VÍ VOUCHER CÁ NHÂN"
              title="Chưa có voucher ở trạng thái này"
              action={
                <Button variant="primary" size="sm" onClick={() => handleTabChange('catalog')}>
                  Xem danh mục đổi thưởng
                </Button>
              }
            >
              Sử dụng Xu xanh tích lũy từ Hộ chiếu, Trò chơi và Hái lộc để đổi những ưu đãi dành
              cho chuyến đi Ba Vì của bạn.
            </EmptyState>
          ) : (
            <div className="bv-wallet-grid">
              {filteredWallet.map(({ voucher, status }) => (
                <article key={voucher.id} className={`bv-wallet-card is-${status}`}>
                  <div className="bv-voucher-ticket-head">
                    <span className="bv-voucher-id">{voucher.voucherId}</span>
                    <Badge
                      variant={
                        status === 'active' ? 'green' : status === 'used' ? 'outline' : 'sunflower'
                      }
                    >
                      {status === 'active'
                        ? 'Còn hiệu lực'
                        : status === 'used'
                          ? 'Đã sử dụng'
                          : 'Đã hết hạn'}
                    </Badge>
                  </div>

                  <h3>{voucher.title}</h3>
                  {voucher.discountLabel && (
                    <p className="bv-voucher-discount">{voucher.discountLabel}</p>
                  )}

                  <div>
                    <span className="bv-wallet-code">{formatPublicCode(voucher.code)}</span>
                  </div>

                  <p className="bv-voucher-cond">
                    {voucher.conditionText || 'Áp dụng theo điều kiện của đối tác tham gia.'}
                  </p>

                  <div className="bv-wallet-dates">
                    <span>
                      <Clock size={13} style={{ display: 'inline', verticalAlign: 'middle' }} aria-hidden />{' '}
                      Nhận: {formatDateVi(voucher.redeemedAt)}
                    </span>
                    <span>HSD: {formatDateVi(voucher.expiresAt)}</span>
                    {voucher.usedAt && <span>Dùng lúc: {formatDateVi(voucher.usedAt)}</span>}
                  </div>

                  <div className="bv-wallet-actions">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<QrCode size={15} aria-hidden="true" />}
                      onClick={() => setQrVoucher(voucher)}
                    >
                      Hiển thị mã QR
                    </Button>
                    {status === 'active' && (
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<CheckCircle2 size={15} aria-hidden="true" />}
                        onClick={() => handleMarkUsed(voucher.id)}
                      >
                        Đánh dấu đã sử dụng
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="bv-rewards-page">
      <PageHero
        eyebrow="XU XANH & ĐỔI THƯỞNG"
        title="Khám phá càng nhiều, nhận quà càng lớn"
        description="Quy đổi Xu xanh lấy ưu đãi trải nghiệm, ẩm thực, lưu trú và quà lưu niệm Ba Vì."
        backgroundImage={ASSET_REGISTRY['rewards.hero'].src}
        breadcrumbs={[
          { label: 'Trang chủ', to: ROUTES.HOME },
          { label: 'Dấu chân Ba Vì', to: ROUTES.PASSPORT },
          { label: 'Đổi thưởng & Voucher' },
        ]}
        actions={<Badge variant="sunflower">20 ưu đãi trải nghiệm</Badge>}
      />

      <DauChanSubNav />

      <section className="bv-rewards-section">
        <Container>
          {rewardError && (
            <div className="bv-inline-alert bv-alert-warning" role="alert">
              <div className="bv-inline-alert-content">
                <ShieldAlert size={18} aria-hidden="true" />
                <span>
                  Không thể lưu thay đổi trên thiết bị ({rewardError}). Số dư Xu và ví voucher vẫn
                  được giữ nguyên.
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={clearRewardError}>
                Đóng
              </Button>
            </div>
          )}

          {!profile && (
            <div className="bv-games-summary-bar" style={{ marginBottom: '1.5rem' }}>
              <div className="bv-games-summary-copy">
                <Badge variant="simulation">Chưa có Hộ chiếu Ba Vì</Badge>
                <p>
                  Bạn có thể xem trước toàn bộ 20 phần quà ưu đãi, hoặc mở Hộ chiếu để tích Xu xanh
                  và đổi mã voucher.
                </p>
              </div>
              <ButtonLink to={ROUTES.PASSPORT} variant="primary" size="sm">
                Mở Hộ chiếu (+10 Xu)
              </ButtonLink>
            </div>
          )}

          {/* KPI Strip */}
          <div className="bv-lucky-kpi-strip" aria-label="Tổng quan đổi thưởng">
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <Coins size={15} aria-hidden="true" />
                <span>Số dư Xu xanh</span>
              </p>
              <p className="bv-kpi-value">{counts.greenCoins} Xu</p>
              <p className="bv-kpi-sub">Tính trực tiếp từ sổ cái duy nhất</p>
            </div>
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <Stamp size={15} aria-hidden="true" />
                <span>Dấu mộc hiện có</span>
              </p>
              <p className="bv-kpi-value">
                {stampCount}/{CHECK_IN_REWARDS.TOTAL_STAMPS}
              </p>
              <p className="bv-kpi-sub">Điều kiện cho quà đặc sản</p>
            </div>
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <Ticket size={15} aria-hidden="true" />
                <span>Voucher còn hiệu lực</span>
              </p>
              <p className="bv-kpi-value">{activeVoucherCount} mã</p>
              <p className="bv-kpi-sub">Hạn mặc định {VOUCHER_DEFAULT_VALIDITY_DAYS} ngày</p>
            </div>
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <Gift size={15} aria-hidden="true" />
                <span>Tổng voucher đã đổi</span>
              </p>
              <p className="bv-kpi-value">{snapshot.userVouchers.length} mã</p>
              <p className="bv-kpi-sub">Đã dùng: {walletCounts.used} · Hết hạn: {walletCounts.expired}</p>
            </div>
          </div>

          <Tabs
            items={tabItems}
            value={activeTab}
            onChange={handleTabChange}
            ariaLabel="Danh mục đổi thưởng và ví voucher cá nhân"
          />
        </Container>
      </section>

      <RedeemConfirmModal
        open={confirmVoucher !== null}
        onClose={() => setConfirmVoucher(null)}
        voucher={confirmVoucher}
        currentBalance={counts.greenCoins}
        onConfirm={handleConfirmRedeem}
      />

      <InsufficientXuModal
        open={insufficientInfo !== null}
        onClose={() => setInsufficientInfo(null)}
        voucher={insufficientInfo?.voucher ?? null}
        missingXu={insufficientInfo?.missingXu ?? 0}
      />

      <RedeemSuccessModal
        open={redeemedVoucher !== null}
        onClose={() => setRedeemedVoucher(null)}
        userVoucher={redeemedVoucher}
        onViewWallet={() => {
          setRedeemedVoucher(null);
          handleTabChange('wallet');
        }}
      />

      <VoucherQrModal
        open={qrVoucher !== null}
        onClose={() => setQrVoucher(null)}
        userVoucher={qrVoucher}
        onMarkUsed={handleMarkUsed}
      />
    </div>
  );
}
