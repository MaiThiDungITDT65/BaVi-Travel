import type { IsoDateTimeString, XuAmount } from './common';

export type MissionCategory =
  | 'onboarding'
  | 'game'
  | 'passport'
  | 'lucky-tree'
  | 'green-travel';

export type MissionId =
  | 'NV01'
  | 'NV02'
  | 'NV03'
  | 'NV04'
  | 'NV16'
  | 'NV17'
  | 'NV18'
  | 'NV19'
  | 'NV20'
  | 'GREEN_TRAVEL_SET'
  | string;

export interface MissionReward {
  xu?: XuAmount;
  luckyTurns?: number;
  badgeTitle?: string;
}

export interface Mission {
  id: MissionId;
  title: string;
  description: string;
  category: MissionCategory;
  targetCount: number;
  maxReward: MissionReward;
}

export interface MissionProgress {
  missionId: MissionId;
  currentCount: number;
  targetCount: number;
  completed: boolean;
  rewardClaimed: boolean;
  completedAt?: IsoDateTimeString;
}

/**
 * Nhiệm vụ du lịch xanh belongs to the mission domain (NOT a 4th game).
 * Preserves the three customer tasks without inventing extra conditions.
 */
export interface GreenTravelMissionTask {
  id: 'green-1' | 'green-2' | 'green-3';
  title: string;
  description: string;
  completed: boolean;
}
