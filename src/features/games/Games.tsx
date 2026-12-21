import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Coins,
  Gamepad2,
  Gift,
  Image as ImageIcon,
  ShieldAlert,
  Sprout,
  Trophy,
} from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  PageHero,
  SectionHeading,
} from '../../components/ui';
import { ASSET_REGISTRY } from '../../config/assets';
import { ROUTES } from '../../constants';
import { getConfirmedGamesMetadata } from '../../data/gamesData';
import { useHeaderCounts, usePassportSummary } from '../../stores/bridge';
import { useDeveloperBHydration } from '../../stores/syncDeveloperBBridge';
import { useGamesStore } from '../../stores/useGamesStore';
import { useRewardStore } from '../../stores/useRewardStore';
import type { GameId } from '../../types';
import { formatDateVi } from '../../utils';
import { DauChanSubNav } from '../passport/DauChanSubNav';
import { BaviFarmGame } from './BaviFarmGame';
import { BaviQuizGame } from './BaviQuizGame';
import { LandmarkGuessGame } from './LandmarkGuessGame';
import './Games.css';

const GAME_META_UI: Record<
  GameId,
  {
    badge: string;
    durationLabel: string;
    rulesSummary: string;
    icon: typeof Gamepad2;
    route: string;
    ctaLabel: string;
  }
> = {
  'bavi-quiz': {
    badge: 'Game 01 · Trắc nghiệm',
    durationLabel: '10 câu · 10 giây/câu (hoặc không giới hạn)',
    rulesSummary: 'Đúng 7–8: 15 Xu · 9: 20 Xu · 10/10: 25 Xu · +1 lượt Hái lộc lần đầu.',
    icon: Gamepad2,
    route: `${ROUTES.GAMES}/bavi-quiz`,
    ctaLabel: 'Bắt đầu thử thách',
  },
  'landmark-guess': {
    badge: 'Game 02 · Đoán địa danh',
    durationLabel: '5 ảnh · 15 giây/câu',
    rulesSummary: 'Đúng 3/5: 10 Xu · 4/5: 15 Xu · 5/5: 20 Xu · +1 lượt Hái lộc lần đầu.',
    icon: ImageIcon,
    route: `${ROUTES.GAMES}/landmark-guess`,
    ctaLabel: 'Thử tài ngay',
  },
  'bavi-farm': {
    badge: 'Game 03 · Nông trại Ba Vì',
    durationLabel: '45 giây · Hứng nông sản & tránh rác',
    rulesSummary: '50–99đ: 10 Xu · 100–149đ: 15 Xu · >=150đ: 25 Xu · +1 lượt Hái lộc lần đầu.',
    icon: Sprout,
    route: `${ROUTES.GAMES}/bavi-farm`,
    ctaLabel: 'Thu hoạch ngay',
  },
};

function GamesHub() {
  const passportSummary = usePassportSummary();
  const counts = useHeaderCounts();
  const progress = useGamesStore((s) => s.progress);
  const gamesStorageError = useGamesStore((s) => s.lastStorageError);
  const clearGamesError = useGamesStore((s) => s.clearStorageError);
  const rewardStorageError = useRewardStore((s) => s.lastStorageError);
  const clearRewardError = useRewardStore((s) => s.clearStorageError);

  const confirmedGames = getConfirmedGamesMetadata();
  const storageError = gamesStorageError ?? rewardStorageError;

  return (
    <section className="bv-game-section">
      <Container>
        {storageError && (
          <div className="bv-inline-alert bv-alert-warning" role="alert">
            <div className="bv-inline-alert-content">
              <ShieldAlert size={18} aria-hidden="true" />
              <span>
                Không thể lưu tiến trình trên thiết bị ({storageError}). Dữ liệu cũ vẫn được giữ nguyên.
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clearGamesError();
                clearRewardError();
              }}
            >
              Đóng
            </Button>
          </div>
        )}

        {/* User / Guest Summary Bar */}
        <div className="bv-games-summary-bar">
          {passportSummary.profileId ? (
            <>
              <div className="bv-games-summary-copy">
                <Badge variant="sunflower">
                  {passportSummary.displayName} · {passportSummary.passportCode}
                </Badge>
                <p>
                  Hoàn thành <strong>{progress.totalCompletedGames}/3</strong> trò chơi · Số dư:{' '}
                  <strong>{counts.greenCoins} Xu xanh</strong> · Lượt Hái lộc:{' '}
                  <strong>{passportSummary.availableLuckyTurns} lượt</strong>
                </p>
              </div>
              <div className="bv-games-summary-actions">
                <ButtonLink to={ROUTES.PASSPORT} variant="secondary" size="sm">
                  Xem Hộ chiếu
                </ButtonLink>
                <ButtonLink to={ROUTES.LUCKY_TREE} variant="accent" size="sm">
                  Hái lộc Ba Vì
                </ButtonLink>
              </div>
            </>
          ) : (
            <>
              <div className="bv-games-summary-copy">
                <Badge variant="simulation">Chế độ khách · Chưa mở hộ chiếu</Badge>
                <p>
                  Bạn có thể chơi thử cả 3 trò chơi ngay, hoặc mở Hộ chiếu Ba Vì để lưu kỷ lục và
                  nhận Xu xanh + lượt Hái lộc vào ví.
                </p>
              </div>
              <ButtonLink to={ROUTES.PASSPORT} variant="primary" size="sm">
                Mở Hộ chiếu (+10 Xu)
              </ButtonLink>
            </>
          )}
        </div>

        <SectionHeading
          eyebrow="TRÒ CHƠI TƯƠNG TÁC"
          title="3 Thử thách khám phá Ba Vì"
          description="Thử tài am hiểu thiên nhiên, di sản và nông sản Ba Vì. Khi chơi lại đạt thành tích cao hơn, hệ thống chỉ cộng phần Xu chênh lệch và tặng +1 lượt Hái lộc khi hoàn thành lần đầu mỗi trò."
        />

        {/* Strictly 3 Game Cards */}
        <div className="bv-games-grid">
          {confirmedGames.map((game) => {
            const ui = GAME_META_UI[game.id];
            const Icon = ui.icon;
            const result = progress.resultsByGameId[game.id];
            const completed = Boolean(
              result && (result.bestReward > 0 || result.firstCompletionLuckyTurnGranted),
            );

            return (
              <article key={game.id} className="bv-game-card">
                <div className="bv-game-card-top">
                  <span className="bv-game-card-icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.6} />
                  </span>
                  <Badge variant={completed ? 'sunflower' : 'outline'}>
                    {completed ? 'Đã hoàn thành' : ui.badge}
                  </Badge>
                </div>

                <h3>{game.title}</h3>
                <p className="bv-game-card-sub">{game.subtitle}</p>
                <p className="bv-game-card-meta">{ui.durationLabel}</p>
                <p className="bv-game-card-rules">{ui.rulesSummary}</p>

                <div className="bv-game-card-stats">
                  <div>
                    <span>Kỷ lục thưởng</span>
                    <strong>
                      {result?.bestReward ?? 0}/{game.maxRewardXu} Xu
                    </strong>
                  </div>
                  <div>
                    <span>Lượt Hái lộc</span>
                    <strong>{result?.firstCompletionLuckyTurnGranted ? 'Đã nhận (+1)' : 'Chưa nhận (+1)'}</strong>
                  </div>
                </div>

                <ButtonLink to={ui.route} variant="primary" className="bv-game-card-cta">
                  {ui.ctaLabel}
                </ButtonLink>
              </article>
            );
          })}
        </div>

        {/* Personal Achievement History (Honest LocalStorage Scope - No Global Leaderboard) */}
        <div className="bv-games-history-card">
          <div className="bv-games-history-head">
            <div>
              <h3>
                <Trophy size={20} aria-hidden="true" /> Lịch sử thành tích cá nhân
              </h3>
              <p>
                Thành tích được lưu trực tiếp trên thiết bị này của bạn.
              </p>
            </div>
            <Badge variant="ivory">Trên thiết bị</Badge>
          </div>

          <div className="bv-history-rows">
            {confirmedGames.map((game) => {
              const res = progress.resultsByGameId[game.id];
              return (
                <div key={game.id} className="bv-history-row">
                  <div className="bv-history-title">
                    {res?.bestReward ? (
                      <CheckCircle2 size={18} className="bv-history-done" aria-hidden="true" />
                    ) : (
                      <Award size={18} className="bv-history-pending" aria-hidden="true" />
                    )}
                    <div>
                      <strong>{game.title}</strong>
                      <span>
                        {res?.attempts
                          ? `Đã chơi ${res.attempts} lượt · Cập nhật ${formatDateVi(res.lastPlayedAt ?? '')}`
                          : 'Chưa tham gia lượt nào'}
                      </span>
                    </div>
                  </div>
                  <div className="bv-history-metrics">
                    <Badge variant="ivory">
                      <Coins size={13} aria-hidden="true" /> {res?.bestReward ?? 0}/{game.maxRewardXu} Xu
                    </Badge>
                    <Badge variant={res?.firstCompletionLuckyTurnGranted ? 'green' : 'outline'}>
                      <Gift size={13} aria-hidden="true" />{' '}
                      {res?.firstCompletionLuckyTurnGranted ? '+1 lượt' : '0/1 lượt'}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}

export function Games() {
  useDeveloperBHydration();
  const { pathname } = useLocation();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [pathname]);

  return (
    <div className="bv-games-page">
      <PageHero
        eyebrow="TRÒ CHƠI BA VÌ"
        title="Thử tài am hiểu miền đất núi Tản"
        description="Tham gia 3 trò chơi khám phá Ba Vì để tích lũy Xu xanh và mở khóa lượt Hái lộc may mắn."
        backgroundImage={ASSET_REGISTRY['games.hero'].src}
        breadcrumbs={[
          { label: 'Trang chủ', to: ROUTES.HOME },
          { label: 'Dấu chân Ba Vì', to: ROUTES.PASSPORT },
          { label: 'Trò chơi' },
        ]}
        actions={<Badge variant="sunflower">3 trò chơi khám phá Ba Vì</Badge>}
      />

      <DauChanSubNav />

      <Routes>
        <Route index element={<GamesHub />} />
        <Route path="bavi-quiz" element={<BaviQuizGame />} />
        <Route path="landmark-guess" element={<LandmarkGuessGame />} />
        <Route path="bavi-farm" element={<BaviFarmGame />} />
        <Route path="*" element={<GamesHub />} />
      </Routes>
    </div>
  );
}
