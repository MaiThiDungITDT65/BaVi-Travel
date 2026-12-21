import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  Gift,
  Leaf,
  ShieldAlert,
  Sparkles,
  TreePine,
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
import {
  GAME_DEFINITIONS,
  GREEN_TRAVEL_MISSION_REWARD,
  LUCKY_BLESSINGS,
  LUCKY_TREE_RULES,
  PASSPORT_MILESTONES,
  ROUTES,
} from '../../constants';
import { useHeaderCounts } from '../../stores/bridge';
import { useDeveloperBHydration } from '../../stores/syncDeveloperBBridge';
import { useGamesStore } from '../../stores/useGamesStore';
import {
  evaluateGreenTravelTasks,
  useMissionsStore,
} from '../../stores/useMissionsStore';
import { usePassportStore } from '../../stores/usePassportStore';
import { useProfileStore } from '../../stores/useProfileStore';
import {
  getEffectiveDailyUsedTurns,
  hasClaimedNv20Today,
  useRewardStore,
  type LuckyPickActionResult,
} from '../../stores/useRewardStore';
import type { LuckyBlessingId } from '../../types';
import { formatDateVi, toLocalDateKey } from '../../utils';
import { DauChanSubNav } from '../passport/DauChanSubNav';
import { LuckyTreeIllustration } from './LuckyTreeIllustration';
import './LuckyTree.css';

const NV20_REFERENCE_ROWS = [
  { turns: '19 lượt', breakdown: '19 × 10 Xu', total: '190 Xu' },
  { turns: '20 lượt', breakdown: '20 × 10 Xu + 250 Xu (NV20)', total: '450 Xu' },
  { turns: '21 lượt', breakdown: '21 × 10 Xu + 250 Xu (NV20)', total: '460 Xu' },
  { turns: '25 lượt', breakdown: '25 × 10 Xu + 250 Xu (NV20)', total: '500 Xu' },
  { turns: 'Lượt thứ 26 trong ngày', breakdown: 'Vượt giới hạn ngày', total: 'Bị từ chối' },
] as const;

export function LuckyTree() {
  useDeveloperBHydration();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, []);

  const profile = useProfileStore((s) => s.profile);
  const passport = usePassportStore((s) => s.passport);
  const gamesProgress = useGamesStore((s) => s.progress);
  const missionsState = useMissionsStore((s) => s.state);
  const missionsError = useMissionsStore((s) => s.lastStorageError);
  const clearMissionsError = useMissionsStore((s) => s.clearStorageError);
  const completeGreenTaskOne = useMissionsStore((s) => s.completeGreenTaskOne);
  const claimGreenTravelReward = useMissionsStore((s) => s.claimGreenTravelReward);

  const snapshot = useRewardStore((s) => s.snapshot);
  const rewardError = useRewardStore((s) => s.lastStorageError);
  const clearRewardError = useRewardStore((s) => s.clearStorageError);
  const pickLuckyBlessing = useRewardStore((s) => s.pickLuckyBlessing);

  const counts = useHeaderCounts();
  const { showToast } = useToast();

  const [lastOutcome, setLastOutcome] = useState<LuckyPickActionResult | null>(null);
  const pickLockRef = useRef(false);

  const today = toLocalDateKey();
  const availableTurns = snapshot.luckyTree.availableTurns;
  const usedToday = getEffectiveDailyUsedTurns(snapshot.luckyTree, today);
  const nv20ClaimedToday = profile ? hasClaimedNv20Today(snapshot, profile.id, today) : false;
  const dailyLimitReached = usedToday >= LUCKY_TREE_RULES.MAX_DAILY_PICKS;
  const canPick = Boolean(profile) && availableTurns > 0 && !dailyLimitReached;

  const greenTasks = useMemo(
    () => evaluateGreenTravelTasks(missionsState, passport),
    [missionsState, passport],
  );
  const completedGreenCount = greenTasks.filter((t) => t.completed).length;
  const allGreenComplete = completedGreenCount === greenTasks.length;

  const historyNewestFirst = useMemo(
    () => [...snapshot.luckyTree.history].reverse(),
    [snapshot.luckyTree.history],
  );

  const storageError = rewardError ?? missionsError;

  const handlePick = (blessingId?: LuckyBlessingId) => {
    if (!profile || pickLockRef.current) return;
    pickLockRef.current = true;
    try {
      const res = pickLuckyBlessing({ profileId: profile.id, blessingId });
      if (!res.ok) {
        if (res.error === 'no-turns') {
          showToast({
            variant: 'warning',
            title: 'Bạn đã hết lượt hái lộc',
            description: 'Hoàn thành trò chơi, cột mốc dấu mộc hoặc Nhiệm vụ du lịch xanh để nhận thêm.',
          });
        } else if (res.error === 'daily-limit-reached') {
          showToast({
            variant: 'warning',
            title: `Đã đạt giới hạn ${LUCKY_TREE_RULES.MAX_DAILY_PICKS} lượt trong ngày`,
            description: 'Số lượt chưa sử dụng được giữ nguyên cho ngày hôm sau.',
          });
        } else {
          showToast({
            variant: 'warning',
            title: 'Không thể lưu lượt Hái lộc',
            description: 'Lỗi bộ nhớ trình duyệt; số dư Xu và lượt của bạn vẫn được bảo toàn.',
          });
        }
        return;
      }

      setLastOutcome(res);
      if ((res.nv20BonusAwarded ?? 0) > 0) {
        showToast({
          variant: 'success',
          title: `Chạm mốc NV20! +${res.xuAwarded} Xu & +${res.nv20BonusAwarded} Xu thưởng thêm`,
          description: res.blessing?.title,
        });
      } else {
        showToast({
          variant: 'success',
          title: `Hái được ${res.blessing?.title} (+${res.xuAwarded} Xu)`,
          description: `Còn ${res.remainingTurns} lượt hái lộc.`,
        });
      }
    } finally {
      pickLockRef.current = false;
    }
  };

  const handleClaimGreenSet = () => {
    if (!profile) return;
    const res = claimGreenTravelReward({ profileId: profile.id, passport });
    if (res.ok) {
      showToast({
        variant: 'success',
        title: `Mở khóa Huy hiệu ${res.badgeTitle} · +${res.luckyTurnsGranted} lượt Hái lộc`,
        description: 'Bạn có thể dùng lượt Hái lộc ngay trên cây cổ thụ Ba Vì.',
      });
    } else if (res.duplicate) {
      showToast({
        variant: 'info',
        title: 'Bạn đã nhận thưởng Bộ Nhiệm vụ du lịch xanh rồi.',
      });
    } else if (res.error === 'incomplete') {
      showToast({
        variant: 'warning',
        title: 'Chưa hoàn thành đủ 3 nhiệm vụ du lịch xanh.',
      });
    } else {
      showToast({
        variant: 'warning',
        title: 'Không thể lưu phần thưởng nhiệm vụ trên thiết bị này.',
      });
    }
  };

  const stampCount = passport?.checkIns.length ?? 0;
  const nv20Percent = Math.min(
    100,
    Math.round((usedToday / LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS) * 100),
  );

  const tabItems: TabItem[] = [
    {
      id: 'green-missions',
      label: 'Nhiệm vụ du lịch xanh',
      badge: `${completedGreenCount}/3`,
      content: (
        <div className="bv-green-missions-card">
          <div className="bv-green-head">
            <div>
              <h3>Ba việc nhỏ - Một hành trình xanh</h3>
              <p>
                Nằm trong hệ thống nhiệm vụ (không phải trò chơi thứ tư). Hoàn thành cả 3 nhiệm vụ
                để mở khóa +{GREEN_TRAVEL_MISSION_REWARD.LUCKY_TURNS} lượt Hái lộc và Huy hiệu{' '}
                {GREEN_TRAVEL_MISSION_REWARD.BADGE_TITLE}.
              </p>
            </div>
            <Badge variant={missionsState.greenBadgeUnlocked ? 'sunflower' : 'outline'} size="md">
              <Award size={14} aria-hidden="true" />
              <span>
                {missionsState.greenBadgeUnlocked
                  ? `Đã đạt: ${GREEN_TRAVEL_MISSION_REWARD.BADGE_TITLE}`
                  : 'Huy hiệu Hành trình xanh'}
              </span>
            </Badge>
          </div>

          <ul className="bv-green-task-list">
            {greenTasks.map((task) => (
              <li
                key={task.id}
                className={`bv-green-task-item ${task.completed ? 'is-done' : ''}`}
              >
                <div className="bv-green-task-copy">
                  <strong>
                    {task.completed ? (
                      <CheckCircle2 size={18} aria-hidden="true" />
                    ) : (
                      <Leaf size={18} aria-hidden="true" />
                    )}
                    <span>{task.title}</span>
                  </strong>
                  <p>{task.description}</p>
                </div>

                {task.completed ? (
                  <Badge variant="green" size="md">
                    Đã hoàn thành
                  </Badge>
                ) : task.id === 'green-1' ? (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!profile}
                    onClick={() => {
                      const res = completeGreenTaskOne();
                      if (res.ok) {
                        showToast({
                          variant: 'success',
                          title: 'Đã hoàn thành Nhiệm vụ 1: Người bạn của thiên nhiên',
                        });
                      }
                    }}
                  >
                    Hoàn thành hạng mục 1
                  </Button>
                ) : (
                  <ButtonLink to={ROUTES.PASSPORT} variant="secondary" size="sm">
                    Tới Hộ chiếu check-in
                  </ButtonLink>
                )}
              </li>
            ))}
          </ul>

          <div className="bv-green-claim-bar">
            <p>
              Phần thưởng bộ 3 nhiệm vụ:{' '}
              <strong>
                +{GREEN_TRAVEL_MISSION_REWARD.LUCKY_TURNS} lượt Hái lộc + Huy hiệu{' '}
                {GREEN_TRAVEL_MISSION_REWARD.BADGE_TITLE}
              </strong>.
            </p>
            {missionsState.greenBadgeUnlocked ? (
              <Badge variant="sunflower" size="md">
                Đã nhận thưởng (+2 lượt)
              </Badge>
            ) : (
              <Button
                variant="primary"
                disabled={!profile || !allGreenComplete}
                leftIcon={<Gift size={16} aria-hidden="true" />}
                onClick={handleClaimGreenSet}
              >
                Nhận +{GREEN_TRAVEL_MISSION_REWARD.LUCKY_TURNS} lượt Hái lộc &amp; Huy hiệu
              </Button>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'sources',
      label: 'Cách nhận lượt & Mốc NV20',
      content: (
        <div className="bv-sources-grid">
          <div className="bv-sources-card">
            <h3>Nguồn mở khóa lượt Hái lộc</h3>
            <p className="bv-game-rule-hint" style={{ marginBottom: '1rem' }}>
              Lượt Hái lộc chỉ tích lũy thông qua nhiệm vụ/cột mốc (không tự động cấp 25 lượt mỗi
              ngày).
            </p>
            <ul className="bv-milestone-list">
              {GAME_DEFINITIONS.map((game) => {
                const done = Boolean(
                  gamesProgress.resultsByGameId[game.id]?.firstCompletionLuckyTurnGranted,
                );
                return (
                  <li
                    key={game.id}
                    className={`bv-milestone-item ${done ? 'is-unlocked' : ''}`}
                  >
                    <div className="bv-milestone-info">
                      <strong>Hoàn thành lần đầu: {game.title}</strong>
                      <span>+1 lượt Hái lộc</span>
                    </div>
                    <Badge variant={done ? 'green' : 'outline'}>
                      {done ? 'Đã nhận' : 'Chưa mở'}
                    </Badge>
                  </li>
                );
              })}
              {PASSPORT_MILESTONES.filter((m) => m.luckyTurnsGranted > 0).map((m) => {
                const done = stampCount >= m.requiredStamps;
                return (
                  <li
                    key={m.level}
                    className={`bv-milestone-item ${done ? 'is-unlocked' : ''}`}
                  >
                    <div className="bv-milestone-info">
                      <strong>
                        Sưu tập đủ {m.requiredStamps} dấu mộc ({m.title})
                      </strong>
                      <span>+{m.luckyTurnsGranted} lượt Hái lộc</span>
                    </div>
                    <Badge variant={done ? 'green' : 'outline'}>
                      {done ? 'Đã nhận' : `${stampCount}/${m.requiredStamps}`}
                    </Badge>
                  </li>
                );
              })}
              <li
                className={`bv-milestone-item ${missionsState.greenBadgeUnlocked ? 'is-unlocked' : ''}`}
              >
                <div className="bv-milestone-info">
                  <strong>Hoàn thành bộ 3 Nhiệm vụ du lịch xanh</strong>
                  <span>+{GREEN_TRAVEL_MISSION_REWARD.LUCKY_TURNS} lượt Hái lộc</span>
                </div>
                <Badge variant={missionsState.greenBadgeUnlocked ? 'green' : 'outline'}>
                  {missionsState.greenBadgeUnlocked ? 'Đã nhận' : `${completedGreenCount}/3`}
                </Badge>
              </li>
            </ul>
          </div>

          <div className="bv-sources-card">
            <h3>Bảng quy đổi Hái lộc &amp; Mốc NV20 trong ngày</h3>
            <p className="bv-game-rule-hint" style={{ marginBottom: '1rem' }}>
              Mỗi lượt +{LUCKY_TREE_RULES.XU_PER_PICK} Xu · Giới hạn tối đa{' '}
              {LUCKY_TREE_RULES.MAX_DAILY_PICKS} lượt/ngày · Đủ{' '}
              {LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS} lượt nhận thêm +
              {LUCKY_TREE_RULES.NV20_BONUS_XU} Xu (1 lần/ngày).
            </p>
            <table className="bv-nv20-table">
              <thead>
                <tr>
                  <th>Số lượt hợp lệ/ngày</th>
                  <th>Chi tiết giao dịch</th>
                  <th>Tổng Xu trong ngày</th>
                </tr>
              </thead>
              <tbody>
                {NV20_REFERENCE_ROWS.map((row) => (
                  <tr key={row.turns}>
                    <td>
                      <strong>{row.turns}</strong>
                    </td>
                    <td>{row.breakdown}</td>
                    <td>
                      <strong>{row.total}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    {
      id: 'history',
      label: 'Lịch sử & 8 Lời chúc',
      badge: historyNewestFirst.length,
      content: (
        <div>
          {historyNewestFirst.length === 0 ? (
            <EmptyState
              eyebrow="LỊCH SỬ HÁI LỘC"
              title="Bạn chưa hái lộc lần nào"
            >
              Khi có lượt Hái lộc từ trò chơi, cột mốc dấu mộc hoặc Nhiệm vụ du lịch xanh, hãy chọn
              một biểu tượng trên cây cổ thụ để nhận +{LUCKY_TREE_RULES.XU_PER_PICK} Xu và lời chúc.
            </EmptyState>
          ) : (
            <ul className="bv-ledger-list" style={{ marginBottom: '2rem' }}>
              {historyNewestFirst.map((pick) => {
                const blessing = LUCKY_BLESSINGS.find((b) => b.id === pick.blessingId);
                return (
                  <li key={pick.id} className="bv-ledger-row">
                    <div className="bv-ledger-main">
                      <p className="bv-ledger-reason">
                        {blessing?.title ?? pick.blessingId} ({blessing?.symbolName})
                      </p>
                      <div className="bv-ledger-meta">
                        <span>{formatDateVi(pick.pickedAt)}</span>
                        {pick.nv20BonusAwarded && (
                          <Badge variant="sunflower">Mốc NV20: +{pick.nv20BonusAwarded} Xu</Badge>
                        )}
                      </div>
                    </div>
                    <span className="bv-ledger-amount is-credit">+{pick.xuAwarded} Xu</span>
                  </li>
                );
              })}
            </ul>
          )}

          <h3>8 Biểu tượng &amp; Lời chúc Ba Vì</h3>
          <div className="bv-blessings-grid">
            {LUCKY_BLESSINGS.map((b) => (
              <article key={b.id} className="bv-blessing-mini-card">
                <Badge variant="ivory">{b.symbolName}</Badge>
                <strong>{b.title}</strong>
                <p>{b.greeting}</p>
              </article>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="bv-lucky-page">
      <PageHero
        eyebrow="HÁI LỘC BA VÌ"
        title="Hái lộc miền xanh"
        description="Chinh phục thử thách, sưu tầm dấu mộc và mở khóa cơ hội hái lộc may mắn trên cây cổ thụ Ba Vì."
        backgroundImage={ASSET_REGISTRY['lucky-tree.hero'].src}
        breadcrumbs={[
          { label: 'Trang chủ', to: ROUTES.HOME },
          { label: 'Dấu chân Ba Vì', to: ROUTES.PASSPORT },
          { label: 'Hái lộc Ba Vì' },
        ]}
        actions={<Badge variant="simulation">Tối đa 25 lượt/ngày · NV20 +250 Xu</Badge>}
      />

      <DauChanSubNav />

      <section className="bv-lucky-section">
        <Container>
          {storageError && (
            <div className="bv-inline-alert bv-alert-warning" role="alert">
              <div className="bv-inline-alert-content">
                <ShieldAlert size={18} aria-hidden="true" />
                <span>
                  Không thể lưu thay đổi trên thiết bị ({storageError}). Số dư Xu và lượt của bạn
                  vẫn được giữ nguyên an toàn.
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  clearRewardError();
                  clearMissionsError();
                }}
              >
                Đóng
              </Button>
            </div>
          )}

          {!profile && (
            <div className="bv-games-summary-bar" style={{ marginBottom: '1.5rem' }}>
              <div className="bv-games-summary-copy">
                <Badge variant="simulation">Chưa có Hộ chiếu Ba Vì</Badge>
                <p>
                  Tạo Hộ chiếu Ba Vì để tích lũy lượt Hái lộc từ trò chơi, cột mốc dấu mộc và
                  Nhiệm vụ du lịch xanh.
                </p>
              </div>
              <ButtonLink to={ROUTES.PASSPORT} variant="primary" size="sm">
                Mở Hộ chiếu (+10 Xu)
              </ButtonLink>
            </div>
          )}

          {/* KPI Strip */}
          <div className="bv-lucky-kpi-strip" aria-label="Thống kê Hái lộc Ba Vì">
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <Gift size={15} aria-hidden="true" />
                <span>Lượt hái lộc hiện có</span>
              </p>
              <p className="bv-kpi-value">{availableTurns} lượt</p>
              <p className="bv-kpi-sub">Tích từ nhiệm vụ &amp; cột mốc</p>
            </div>
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <TreePine size={15} aria-hidden="true" />
                <span>Đã hái hôm nay</span>
              </p>
              <p className="bv-kpi-value">
                {usedToday}/{LUCKY_TREE_RULES.MAX_DAILY_PICKS}
              </p>
              <p className="bv-kpi-sub">Ngày {today} (tối đa 25/ngày)</p>
            </div>
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <Sparkles size={15} aria-hidden="true" />
                <span>Mốc NV20 hôm nay</span>
              </p>
              <p className="bv-kpi-value">
                {Math.min(usedToday, LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS)}/
                {LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS}
              </p>
              <p className="bv-kpi-sub">
                {nv20ClaimedToday
                  ? `Đã nhận +${LUCKY_TREE_RULES.NV20_BONUS_XU} Xu hôm nay`
                  : `Đạt 20 lượt nhận thêm +${LUCKY_TREE_RULES.NV20_BONUS_XU} Xu`}
              </p>
            </div>
            <div className="bv-kpi-card">
              <p className="bv-kpi-label">
                <Coins size={15} aria-hidden="true" />
                <span>Số dư Xu xanh</span>
              </p>
              <p className="bv-kpi-value">{counts.greenCoins} Xu</p>
              <p className="bv-kpi-sub">+{LUCKY_TREE_RULES.XU_PER_PICK} Xu mỗi lượt hái</p>
            </div>
          </div>

          {/* NV20 Daily Progress */}
          <div className="bv-nv20-card">
            <div className="bv-nv20-head">
              <div>
                <h2>Tiến độ Hái lộc &amp; Mốc thưởng NV20 trong ngày</h2>
                <p>
                  Mỗi lượt hợp lệ nhận +{LUCKY_TREE_RULES.XU_PER_PICK} Xu. Đạt{' '}
                  {LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS} lượt trong cùng ngày nhận thêm độc lập
                  +{LUCKY_TREE_RULES.NV20_BONUS_XU} Xu (tối đa 1 lần/ngày). Sang ngày mới bộ đếm
                  ngày đặt lại về 0 và giữ nguyên Xu cùng lượt chưa dùng.
                </p>
              </div>
              <Badge variant={nv20ClaimedToday ? 'sunflower' : 'outline'} size="md">
                {nv20ClaimedToday ? 'NV20 hôm nay: Đã hoàn thành (+250 Xu)' : `NV20: ${nv20Percent}%`}
              </Badge>
            </div>
            <div className="bv-nv20-track-wrap">
              <div
                className="bv-nv20-track"
                role="progressbar"
                aria-valuenow={usedToday}
                aria-valuemin={0}
                aria-valuemax={LUCKY_TREE_RULES.MAX_DAILY_PICKS}
                aria-label="Số lượt đã hái trong ngày"
              >
                <div
                  className="bv-nv20-fill"
                  style={{
                    width: `${Math.min(100, Math.round((usedToday / LUCKY_TREE_RULES.MAX_DAILY_PICKS) * 100))}%`,
                  }}
                />
              </div>
            </div>
            <div className="bv-nv20-milestones">
              <span>0 lượt</span>
              <span>Mốc NV20: 20 lượt (+250 Xu)</span>
              <span>Giới hạn cứng: 25 lượt/ngày</span>
            </div>
          </div>

          {/* Interactive Tree Stage */}
          <div className="bv-tree-stage-grid">
            <div className="bv-tree-column">
              <LuckyTreeIllustration
                disabled={!canPick}
                lastPickedId={lastOutcome?.blessing?.id ?? null}
                onPickBlessing={(id) => handlePick(id)}
              />

              <div className="bv-tree-action-bar">
                {canPick ? (
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    leftIcon={<Sparkles size={17} aria-hidden="true" />}
                    onClick={() => handlePick()}
                  >
                    Hái lộc ngay (+{LUCKY_TREE_RULES.XU_PER_PICK} Xu) · Còn {availableTurns} lượt
                  </Button>
                ) : (
                  <div className="bv-tree-empty-alert" role="status">
                    <p>
                      {!profile
                        ? 'Bạn cần mở Hộ chiếu Ba Vì để sử dụng tính năng Hái lộc.'
                        : dailyLimitReached
                          ? `Bạn đã sử dụng hết ${LUCKY_TREE_RULES.MAX_DAILY_PICKS} lượt trong ngày hôm nay. Các lượt chưa dùng (${availableTurns} lượt) vẫn được bảo lưu cho ngày mai!`
                          : 'Bạn đã sử dụng hết lượt hái lộc! Hãy tiếp tục khám phá Ba Vì và hoàn thành các thử thách để nhận thêm lượt nhé!'}
                    </p>
                    <div className="bv-tree-empty-links">
                      <ButtonLink to={ROUTES.GAMES} variant="secondary" size="sm">
                        Chơi 3 trò chơi (+1 lượt/trò)
                      </ButtonLink>
                      <ButtonLink to={ROUTES.PASSPORT} variant="secondary" size="sm">
                        Sưu tập dấu mộc
                      </ButtonLink>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bv-blessing-column">
              {lastOutcome?.ok && lastOutcome.blessing ? (
                <div className="bv-blessing-reveal" aria-live="polite">
                  <p className="eyebrow">BẠN ĐÃ HÁI ĐƯỢC {lastOutcome.blessing.title.toUpperCase()}!</p>
                  <h3>
                    {lastOutcome.blessing.symbolName} - {lastOutcome.blessing.title}
                  </h3>
                  <p className="bv-blessing-greeting">“{lastOutcome.blessing.greeting}”</p>
                  <div className="bv-blessing-badges">
                    <Badge variant="sunflower" size="md">
                      +{lastOutcome.xuAwarded} Xu xanh
                    </Badge>
                    {(lastOutcome.nv20BonusAwarded ?? 0) > 0 && (
                      <Badge variant="ivory" size="md">
                        Mốc NV20: +{lastOutcome.nv20BonusAwarded} Xu xanh
                      </Badge>
                    )}
                  </div>
                  <p className="bv-blessing-stats">
                    Số dư hiện tại: <strong>{counts.greenCoins} Xu xanh</strong> · Bạn còn{' '}
                    <strong>{lastOutcome.remainingTurns} lượt hái lộc</strong>.
                  </p>
                  <div className="bv-blessing-actions">
                    {canPick && (
                      <Button variant="accent" size="sm" onClick={() => handlePick()}>
                        Hái tiếp
                      </Button>
                    )}
                    <ButtonLink to={ROUTES.REWARDS} variant="light" size="sm">
                      Đổi thưởng ngay
                    </ButtonLink>
                  </div>
                </div>
              ) : (
                <div className="bv-blessing-placeholder">
                  <TreePine size={34} strokeWidth={1.3} aria-hidden="true" />
                  <h3>Chờ đón lộc may mắn từ núi Tản</h3>
                  <p>
                    Mỗi lượt hái mở ra một trong 8 lời chúc bình an và cộng +
                    {LUCKY_TREE_RULES.XU_PER_PICK} Xu xanh trực tiếp vào sổ cái của bạn.
                  </p>
                </div>
              )}
            </div>
          </div>

          <Tabs
            items={tabItems}
            defaultValue="green-missions"
            ariaLabel="Nhiệm vụ du lịch xanh và lịch sử Hái lộc"
          />
        </Container>
      </section>
    </div>
  );
}
