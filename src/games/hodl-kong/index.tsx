/**
 * HODL Kong
 * Donkey Kong-style arcade platformer with Bitcoin/crypto theme.
 *
 * Features:
 * - Classic 4-level structure (Girders, Conveyors, Elevators, Rivets)
 * - Rolling barrels and climbing fireballs
 * - Ladder climbing with fixed-arc jumping
 * - Hammer power-up for smashing enemies
 * - Lives and scoring system with bonus timer
 * - Mobile touch controls
 * - Progress persistence
 */

export { HodlKongGame } from './HodlKongGame';
export type { HodlKongGameMethods } from './HodlKongGame';

// Re-export types
export type {
  // Events
  GameEventHandlers,
  HodlKongGameProps,
  GamePhase,
  VictoryEvent,
  GameOverEvent,
  LevelCompleteEvent,

  // Entities
  BarrelState,
  FireballState,
  PlayerState,

  // Config
  PersistentData,
} from './types';

// Re-export config
export {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  STORAGE_KEY,
  THEME,
} from './config';
