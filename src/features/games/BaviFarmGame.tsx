import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Gift,
  Play,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import { Badge, Button, ButtonLink, Container } from '../../components/ui';
import { ROUTES } from '../../constants';
import {
  BAVI_FARM_DURATION_SECONDS,
  calculateBaviFarmReward,
  FARM_ITEMS,
  type FarmItemDefinition,
} from '../../data/gamesData';
import { useGamesStore, type RecordGameAttemptResult } from '../../stores/useGamesStore';
import { useProfileStore } from '../../stores/useProfileStore';

interface FallingItem {
  uid: number;
  def: FarmItemDefinition;
  xPercent: number;
  yPercent: number;
  speedPercentPerSec: number;
}

function pickWeightedFarmItem(): FarmItemDefinition {
  const total = FARM_ITEMS.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of FARM_ITEMS) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return FARM_ITEMS[0];
}

export function BaviFarmGame() {
  const profile = useProfileStore((s) => s.profile);
  const bestResult = useGamesStore((s) => s.progress.resultsByGameId['bavi-farm']);
  const recordGameAttempt = useGamesStore((s) => s.recordGameAttempt);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [timeLeft, setTimeLeft] = useState(BAVI_FARM_DURATION_SECONDS);
  const [gamePoints, setGamePoints] = useState(0);
  const [basketX, setBasketX] = useState(50);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [lastCatchFeedback, setLastCatchFeedback] = useState<string | null>(null);
  const [attemptOutcome, setAttemptOutcome] = useState<RecordGameAttemptResult | null>(null);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const basketXRef = useRef(50);
  const itemsRef = useRef<FallingItem[]>([]);
  const scoreRef = useRef(0);
  const nextUidRef = useRef(1);
  const finishedRef = useRef(false);
  const heldDirectionRef = useRef<-1 | 0 | 1>(0);

  const updateBasketPosition = useCallback((nextPercent: number) => {
    const clamped = Math.max(10, Math.min(90, nextPercent));
    basketXRef.current = clamped;
    setBasketX(clamped);
  }, []);

  const finishGame = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const finalPoints = scoreRef.current;
    const res = recordGameAttempt({
      gameId: 'bavi-farm',
      score: finalPoints,
      hasProfile: Boolean(profile),
    });
    setAttemptOutcome(res);
    setItems([]);
    itemsRef.current = [];
    setPhase('finished');
  }, [profile, recordGameAttempt]);

  const startGame = () => {
    finishedRef.current = false;
    scoreRef.current = 0;
    itemsRef.current = [];
    nextUidRef.current = 1;
    heldDirectionRef.current = 0;
    setGamePoints(0);
    setTimeLeft(BAVI_FARM_DURATION_SECONDS);
    setItems([]);
    setLastCatchFeedback(null);
    setAttemptOutcome(null);
    updateBasketPosition(50);
    setPhase('playing');
  };

  // Keyboard arrow controls
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        heldDirectionRef.current = -1;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        heldDirectionRef.current = 1;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'a' ||
        e.key === 'A' ||
        e.key === 'd' ||
        e.key === 'D'
      ) {
        heldDirectionRef.current = 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, finishGame]);

  // Main requestAnimationFrame loop
  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;
    let lastTime = performance.now();
    let spawnAccumulatorMs = 450;

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const dtMs = Math.min(80, now - lastTime);
      const dtSec = dtMs / 1000;
      lastTime = now;

      if (heldDirectionRef.current !== 0) {
        updateBasketPosition(basketXRef.current + heldDirectionRef.current * 68 * dtSec);
      }

      spawnAccumulatorMs += dtMs;
      const nextItems = [...itemsRef.current];
      if (spawnAccumulatorMs >= 680) {
        spawnAccumulatorMs = 0;
        nextItems.push({
          uid: nextUidRef.current++,
          def: pickWeightedFarmItem(),
          xPercent: 10 + Math.random() * 80,
          yPercent: -6,
          speedPercentPerSec: 27 + Math.random() * 14,
        });
      }

      const kept: FallingItem[] = [];
      let scoreDelta = 0;
      let feedbackText: string | null = null;

      for (const item of nextItems) {
        const nextY = item.yPercent + item.speedPercentPerSec * dtSec;
        const inCatchZoneY = nextY >= 80 && nextY <= 92;
        const inCatchZoneX = Math.abs(item.xPercent - basketXRef.current) <= 12;

        if (inCatchZoneY && inCatchZoneX) {
          scoreDelta += item.def.points;
          feedbackText = `${item.def.label}: ${item.def.points > 0 ? `+${item.def.points}` : item.def.points} điểm`;
          continue;
        }
        if (nextY < 103) {
          kept.push({ ...item, yPercent: nextY });
        }
      }

      if (scoreDelta !== 0) {
        scoreRef.current += scoreDelta;
        setGamePoints(scoreRef.current);
      }
      if (feedbackText) {
        setLastCatchFeedback(feedbackText);
      }

      itemsRef.current = kept;
      setItems(kept);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, updateBasketPosition]);

  const handlePointerControl = (clientX: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relPercent = ((clientX - rect.left) / rect.width) * 100;
    updateBasketPosition(relPercent);
  };

  if (phase === 'finished') {
    const earned = attemptOutcome?.reward?.earnedReward ?? calculateBaviFarmReward(gamePoints);
    const delta = attemptOutcome?.reward?.deltaXu ?? 0;
    const luckyTurn = attemptOutcome?.reward?.luckyTurnsGranted ?? 0;
    const passed = gamePoints >= 50;

    return (
      <section className="bv-game-section">
        <Container size="narrow">
          <div className="bv-game-result-card">
            <Badge variant={passed ? 'sunflower' : 'outline'} size="md">
              {passed ? 'Thu hoạch thành công' : 'Cần đạt tối thiểu 50 điểm trò chơi'}
            </Badge>
            <h2>
              {passed
                ? 'Bạn vừa thu hoạch được một giỏ đầy đặc sản Ba Vì!'
                : 'Hết thời gian thu hoạch!'}
            </h2>
            <p className="bv-game-result-lead">
              Tổng điểm trò chơi: <strong>{gamePoints} điểm</strong> (Điểm trò chơi và Xu xanh là
              hai đơn vị tách biệt). Bạn có muốn khám phá những sản phẩm này ngoài đời thực không?
            </p>

            <div className="bv-game-reward-summary">
              <div className="bv-reward-pill">
                <span>Quy đổi Xu xanh</span>
                <strong>+{earned} Xu</strong>
              </div>
              <div className="bv-reward-pill">
                <span>Xu cộng thêm vào ví</span>
                <strong>+{delta} Xu</strong>
              </div>
              <div className="bv-reward-pill">
                <span>Lượt Hái lộc mở khóa</span>
                <strong>+{luckyTurn} lượt</strong>
              </div>
            </div>

            {attemptOutcome?.guestMode ? (
              <p className="bv-game-guest-note">
                Bạn đang chơi ở chế độ khách. Tạo Hộ chiếu Ba Vì để lưu thành tích và nhận Xu xanh.
              </p>
            ) : (
              <p className="bv-game-delta-note">
                Kỷ lục điểm cao nhất: {Math.max(bestResult?.bestScore ?? 0, Math.max(0, gamePoints))}{' '}
                điểm · Kỷ lục thưởng: {Math.max(bestResult?.bestReward ?? 0, earned)} Xu.
              </p>
            )}

            <div className="bv-game-result-actions">
              <Button variant="secondary" leftIcon={<RotateCcw size={16} />} onClick={startGame}>
                Chơi lại
              </Button>
              {luckyTurn > 0 && (
                <ButtonLink to={ROUTES.LUCKY_TREE} variant="accent">
                  Hái lộc ngay
                </ButtonLink>
              )}
              <ButtonLink to={ROUTES.SHOP} variant="primary">
                Khám phá Tinh hoa Ba Vì
              </ButtonLink>
              <ButtonLink to={ROUTES.GAMES} variant="ghost" showArrow={false}>
                Về danh sách
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  const previewXu = calculateBaviFarmReward(gamePoints);

  return (
    <section className="bv-game-section">
      <Container size="narrow">
        <div className="bv-game-stage">
          <div className="bv-game-topbar">
            <div>
              <span className="eyebrow">GAME 03 · NÔNG TRẠI BA VÌ</span>
              <p className="bv-game-progress-text">
                Điểm trò chơi: <strong>{gamePoints}</strong> · Quy đổi hiện tại:{' '}
                <strong>{previewXu} Xu</strong>
              </p>
            </div>

            <div className="bv-game-controls-right">
              <Badge variant={timeLeft <= 10 ? 'sunflower' : 'forest'} size="md">
                <Clock size={14} aria-hidden="true" />
                <span>{timeLeft}s</span>
              </Badge>
              {phase === 'playing' && (
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Square size={14} aria-hidden="true" />}
                  onClick={finishGame}
                >
                  Kết thúc sớm
                </Button>
              )}
            </div>
          </div>

          <div
            ref={arenaRef}
            className="bv-farm-arena"
            role="application"
            aria-label="Khu vực chơi Nông trại Ba Vì"
            onPointerDown={(e) => {
              if (phase === 'playing') handlePointerControl(e.clientX);
            }}
            onPointerMove={(e) => {
              if (phase === 'playing' && e.buttons > 0) {
                handlePointerControl(e.clientX);
              } else if (phase === 'playing' && e.pointerType === 'mouse') {
                handlePointerControl(e.clientX);
              }
            }}
          >
            <div className="bv-farm-backdrop-hill" aria-hidden="true" />

            {phase === 'ready' && (
              <div className="bv-farm-overlay">
                <h3>Một ngày thu hoạch nông sản Ba Vì</h3>
                <p>
                  Di chuyển giỏ bằng chuột, chạm ngón tay, phím mũi tên (← / →) hoặc hai nút bên
                  dưới trong {BAVI_FARM_DURATION_SECONDS} giây để hứng đặc sản và tránh rác thải.
                </p>
                <Button
                  variant="accent"
                  size="lg"
                  leftIcon={<Play size={17} aria-hidden="true" />}
                  onClick={startGame}
                >
                  Bắt đầu thu hoạch ({BAVI_FARM_DURATION_SECONDS}s)
                </Button>
              </div>
            )}

            {phase === 'playing' && (
              <>
                {lastCatchFeedback && (
                  <div className="bv-farm-catch-pill" aria-live="polite">
                    {lastCatchFeedback}
                  </div>
                )}

                {items.map((item) => (
                  <div
                    key={item.uid}
                    className={`bv-farm-falling-item is-${item.def.kind}`}
                    style={{
                      left: `${item.xPercent}%`,
                      top: `${item.yPercent}%`,
                      borderColor: item.def.accentColor,
                    }}
                  >
                    <span className="bv-farm-item-pts">{item.def.badgeText}</span>
                    <span className="bv-farm-item-name">{item.def.label}</span>
                  </div>
                ))}

                <div
                  className="bv-farm-basket"
                  style={{ left: `${basketX}%` }}
                  aria-label="Giỏ thu hoạch"
                >
                  <span>Giỏ Ba Vì</span>
                </div>
              </>
            )}
          </div>

          {phase === 'playing' && (
            <div className="bv-farm-touch-controls">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<ChevronLeft size={18} />}
                onPointerDown={() => {
                  heldDirectionRef.current = -1;
                }}
                onPointerUp={() => {
                  heldDirectionRef.current = 0;
                }}
                onPointerLeave={() => {
                  heldDirectionRef.current = 0;
                }}
                onClick={() => updateBasketPosition(basketXRef.current - 9)}
              >
                Sang trái
              </Button>
              <Button
                variant="secondary"
                size="md"
                rightIcon={<ChevronRight size={18} />}
                onPointerDown={() => {
                  heldDirectionRef.current = 1;
                }}
                onPointerUp={() => {
                  heldDirectionRef.current = 0;
                }}
                onPointerLeave={() => {
                  heldDirectionRef.current = 0;
                }}
                onClick={() => updateBasketPosition(basketXRef.current + 9)}
              >
                Sang phải
              </Button>
            </div>
          )}

          <div className="bv-farm-legend" aria-label="Bảng điểm vật phẩm">
            {FARM_ITEMS.map((item) => (
              <span key={item.id} className={`bv-farm-legend-chip is-${item.kind}`}>
                {item.label}: <strong>{item.badgeText}</strong>
              </span>
            ))}
          </div>

          <div className="bv-game-footer-bar">
            <span className="bv-game-rule-hint">
              <Sparkles size={14} aria-hidden="true" /> &lt;50: 0 Xu · 50–99: 10 Xu · 100–149: 15
              Xu · &ge;150: 25 Xu · <Gift size={14} aria-hidden="true" /> +1 lượt Hái lộc lần đầu
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
