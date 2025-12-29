/**
 * Level Configurations Barrel Export
 * Hodl's Ultimate Challenge Platformer
 */

export { LEVEL_1_CONFIG } from './Level1Config';
export { LEVEL_2_CONFIG } from './Level2Config';
export { LEVEL_3_CONFIG } from './Level3Config';

import { LEVEL_1_CONFIG } from './Level1Config';
import { LEVEL_2_CONFIG } from './Level2Config';
import { LEVEL_3_CONFIG } from './Level3Config';
import type { LevelConfig } from '../types';

// All levels array for easy iteration
export const ALL_LEVELS: LevelConfig[] = [
  LEVEL_1_CONFIG,
  LEVEL_2_CONFIG,
  LEVEL_3_CONFIG,
];

// Get level by ID
export function getLevelConfig(levelId: number): LevelConfig | undefined {
  return ALL_LEVELS.find(level => level.id === levelId);
}

// Level names for UI
export const LEVEL_NAMES: Record<number, string> = {
  1: 'Terminal Zone',
  2: 'Clock Tower',
  3: 'FUD Fortress',
};

// Level target times
export const LEVEL_TARGET_TIMES: Record<number, number> = {
  1: 60,
  2: 75,
  3: 90,
};
