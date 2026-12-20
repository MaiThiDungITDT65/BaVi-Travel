import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Gift, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { Badge, Button, ButtonLink, Container } from '../../components/ui';
import { ROUTES } from '../../constants';
import {
  calculateLandmarkGuessReward,
  LANDMARK_GUESS_QUESTIONS,
  LANDMARK_GUESS_SECONDS_PER_QUESTION,
} from '../../data/gamesData';
import { useGamesStore, type RecordGameAttemptResult } from '../../stores/useGamesStore';
import { useProfileStore } from '../../stores/useProfileStore';
import { LandmarkSceneSvg } from './LandmarkSceneSvg';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function LandmarkGuessGame() {
  const profile = useProfileStore((s) => s.profile);
  const bestResult = useGamesStore((s) => s.progress.resultsByGameId['landmark-guess']);
  const recordGameAttempt = useGamesStore((s) => s.recordGameAttempt);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [unlimitedTime, setUnlimitedTime] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(LANDMARK_GUESS_SECONDS_PER_QUESTION);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [attemptOutcome, setAttemptOutcome] = useState<RecordGameAttemptResult | null>(null);

  const submittedRef = useRef(false);
  const currentQuestion = LANDMARK_GUESS_QUESTIONS[currentIdx];
  const answered = selectedIdx !== null || timedOut;

  useEffect(() => {
    if (finished || unlimitedTime || answered) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimedOut(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished, unlimitedTime, answered]);

  const handleSelectOption = (optionIdx: number) => {
    if (answered || finished) return;
    setSelectedIdx(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = useCallback(() => {
    if (currentIdx + 1 < LANDMARK_GUESS_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedIdx(null);
      setTimedOut(false);
      setSecondsLeft(LANDMARK_GUESS_SECONDS_PER_QUESTION);
      return;
    }

    if (!submittedRef.current) {
      submittedRef.current = true;
      const res = recordGameAttempt({
        gameId: 'landmark-guess',
        score: correctCount,
        hasProfile: Boolean(profile),
      });
      setAttemptOutcome(res);
      setFinished(true);
    }
  }, [correctCount, currentIdx, profile, recordGameAttempt]);

  const handleRestart = () => {
    submittedRef.current = false;
    setCurrentIdx(0);
    setSelectedIdx(null);
    setTimedOut(false);
    setSecondsLeft(LANDMARK_GUESS_SECONDS_PER_QUESTION);
    setCorrectCount(0);
    setFinished(false);
    setAttemptOutcome(null);
  };

  if (finished) {
    const earned =
      attemptOutcome?.reward?.earnedReward ?? calculateLandmarkGuessReward(correctCount);
    const delta = attemptOutcome?.reward?.deltaXu ?? 0;
    const luckyTurn = attemptOutcome?.reward?.luckyTurnsGranted ?? 0;
    const passed = correctCount >= 3;

    return (
      <section className="bv-game-section">
        <Container size="narrow">
          <div className="bv-game-result-card">
            <Badge variant={passed ? 'sunflower' : 'outline'} size="md">
              {passed ? 'Hoàn thành Nhìn hình đoán địa danh' : 'Chưa đạt mốc 3/5'}
            </Badge>
            <h2>
              {passed
                ? `Bạn nhận ra ${correctCount}/5 địa danh Ba Vì!`
                : `Bạn đoán đúng ${correctCount}/5 địa danh`}
            </h2>
            <p className="bv-game-result-lead">
              {passed
                ? 'Đôi mắt tinh tường của bạn đã nhận diện chính xác vẻ đẹp miền núi Tản.'
                : 'Cần đúng từ 3/5 câu trở lên để nhận thưởng Xu xanh. Thử lại ngay nhé!'}
            </p>

            <div className="bv-game-reward-summary">
              <div className="bv-reward-pill">
                <span>Mức thưởng lượt này</span>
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
                Chỉ cộng phần chênh lệch nếu mức thưởng cao hơn kỷ lục cũ (
                {bestResult?.bestReward ?? 0} Xu).
              </p>
            )}

            <div className="bv-game-result-actions">
              <Button variant="secondary" leftIcon={<RotateCcw size={16} />} onClick={handleRestart}>
                Chơi lại
              </Button>
              {luckyTurn > 0 && (
                <ButtonLink to={ROUTES.LUCKY_TREE} variant="accent">
                  Hái lộc ngay
                </ButtonLink>
              )}
              <ButtonLink to={`${ROUTES.GAMES}/bavi-farm`} variant="primary">
                Trò chơi tiếp theo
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

  const isCorrect = selectedIdx === currentQuestion.correctIndex;

  return (
    <section className="bv-game-section">
      <Container size="narrow">
        <div className="bv-game-stage">
          <div className="bv-game-topbar">
            <div>
              <span className="eyebrow">GAME 02 · NHÌN HÌNH ĐOÁN ĐỊA DANH</span>
              <p className="bv-game-progress-text">
                Ảnh {currentIdx + 1}/{LANDMARK_GUESS_QUESTIONS.length} · Đang đúng: {correctCount}
              </p>
            </div>

            <div className="bv-game-controls-right">
              <label className="bv-timer-toggle">
                <input
                  type="checkbox"
                  checked={unlimitedTime}
                  onChange={(e) => setUnlimitedTime(e.target.checked)}
                />
                <span>Không giới hạn thời gian</span>
              </label>

              {!unlimitedTime ? (
                <Badge variant={secondsLeft <= 4 ? 'sunflower' : 'forest'} size="md">
                  <Clock size={14} aria-hidden="true" />
                  <span>{secondsLeft}s</span>
                </Badge>
              ) : (
                <Badge variant="ivory" size="md">
                  Không giới hạn
                </Badge>
              )}
            </div>
          </div>

          <LandmarkSceneSvg
            destinationId={currentQuestion.destinationId}
            sceneId={currentQuestion.sceneId}
            revealed={answered}
            clueText={currentQuestion.clueText}
          />

          <h2 className="bv-quiz-question">Đây là địa danh nào tại Ba Vì?</h2>

          <div className="bv-quiz-options" role="group" aria-label="4 lựa chọn địa danh">
            {currentQuestion.options.map((option, idx) => {
              let stateClass = '';
              if (answered) {
                if (idx === currentQuestion.correctIndex) {
                  stateClass = 'is-correct';
                } else if (idx === selectedIdx) {
                  stateClass = 'is-wrong';
                }
              }
              return (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  className={`bv-quiz-option-btn ${stateClass}`}
                  onClick={() => handleSelectOption(idx)}
                >
                  <span className="bv-option-letter">{OPTION_LETTERS[idx]}</span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {answered && (
            <div className={`bv-quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`} role="status">
              <div className="bv-quiz-feedback-head">
                {isCorrect ? (
                  <>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <strong>Chính xác! Toàn cảnh địa danh đã được mở.</strong>
                  </>
                ) : (
                  <>
                    <XCircle size={18} aria-hidden="true" />
                    <strong>
                      {timedOut
                        ? `Hết thời gian! Đây là ${currentQuestion.options[currentQuestion.correctIndex]}.`
                        : `Chưa đúng! Đây là ${currentQuestion.options[currentQuestion.correctIndex]}.`}
                    </strong>
                  </>
                )}
              </div>
              <p>{currentQuestion.fact}</p>
            </div>
          )}

          <div className="bv-game-footer-bar">
            <span className="bv-game-rule-hint">
              <Sparkles size={14} aria-hidden="true" /> 3/5: 10 Xu · 4/5: 15 Xu · 5/5: 20 Xu ·{' '}
              <Gift size={14} aria-hidden="true" /> +1 lượt Hái lộc lần đầu
            </span>
            {answered && (
              <Button
                variant="primary"
                rightIcon={<ArrowRight size={16} aria-hidden="true" />}
                onClick={handleNext}
              >
                {currentIdx + 1 < LANDMARK_GUESS_QUESTIONS.length ? 'Ảnh tiếp theo' : 'Xem kết quả'}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
