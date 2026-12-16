import type { IsoDateTimeString, XuAmount } from './common';

/**
 * Strictly 3 confirmed games (Phase 03.1):
 * - 'bavi-quiz': Bạn hiểu Ba Vì đến đâu?
 * - 'landmark-guess': Nhìn hình đoán địa danh
 * - 'bavi-farm': Nông trại Ba Vì
 */
export type GameId = 'bavi-quiz' | 'landmark-guess' | 'bavi-farm';

export interface GameDefinition {
  id: GameId;
  title: string;
  subtitle: string;
  maxRewardXu: XuAmount;
  firstCompletionLuckyTurn: number;
}

export interface GameResult {
  gameId: GameId | string;
  bestReward: XuAmount;
  bestScore: number;
  attempts?: number;
  lastPlayedAt?: IsoDateTimeString;
  firstCompletionLuckyTurnGranted?: boolean;
}

export interface GameProgress {
  resultsByGameId: Partial<Record<GameId, GameResult>>;
  totalCompletedGames: number;
}

export interface GameReward {
  gameId: GameId;
  score: number;
  earnedReward: XuAmount;
  deltaXu: XuAmount;
  luckyTurnsGranted: number;
}
