/**
 * Hodl's Ultimate Challenge - Main Export
 * Platformer game module barrel export
 */

export { HodlPlatformerGame } from './HodlPlatformerGame';
export type { HodlPlatformerGameMethods } from './HodlPlatformerGame';

// Re-export types
export type {
  GamePhase,
  GameEventHandlers,
  HodlPlatformerGameProps,
  VictoryEvent,
  GameOverEvent,
  PowerUpType,
} from './types';

// Re-export config
export {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  THEME,
  STORAGE_KEY,
} from './config';
