/**
 * FUD Invaders Game Configuration
 * All configurable parameters for the game.
 */

import {
  DEFAULT_CANVAS_CONFIG,
  DEFAULT_PLAYER_CONFIG,
  DEFAULT_ALIEN_CONFIG,
  DEFAULT_FORMATION_CONFIG,
  DEFAULT_PROJECTILE_CONFIG,
  DEFAULT_POWERUP_CONFIG,
  DEFAULT_LEVEL_CONFIGS,
  DEFAULT_AUDIO_CONFIG,
  DEFAULT_VISUAL_CONFIG,
  DEFAULT_THEME,
  PLAYER_SPRITES,
  ALIEN_SPRITES,
  POWERUP_SPRITES,
  type GameConfig,
  type CanvasConfig,
  type PlayerConfig,
  type AlienConfig,
  type FormationConfig,
  type ProjectileConfig,
  type PowerUpConfig,
  type LevelConfig,
  type AudioConfig,
  type VisualConfig,
  type ThemeColors,
} from './types/config';

// Re-export sprite configurations
export { PLAYER_SPRITES, ALIEN_SPRITES, POWERUP_SPRITES };

// Re-export individual configs for direct access
export const CANVAS_CONFIG: CanvasConfig = DEFAULT_CANVAS_CONFIG;
export const PLAYER_CONFIG: PlayerConfig = DEFAULT_PLAYER_CONFIG;
export const ALIEN_CONFIG: AlienConfig = DEFAULT_ALIEN_CONFIG;
export const FORMATION_CONFIG: FormationConfig = DEFAULT_FORMATION_CONFIG;
export const PROJECTILE_CONFIG: ProjectileConfig = DEFAULT_PROJECTILE_CONFIG;
export const POWERUP_CONFIG: PowerUpConfig = DEFAULT_POWERUP_CONFIG;
export const LEVEL_CONFIGS: LevelConfig[] = DEFAULT_LEVEL_CONFIGS;
export const AUDIO_CONFIG: AudioConfig = DEFAULT_AUDIO_CONFIG;
export const VISUAL_CONFIG: VisualConfig = DEFAULT_VISUAL_CONFIG;
export const THEME: ThemeColors = DEFAULT_THEME;

// Rules config for compatibility with hook pattern
export const RULES_CONFIG = {
  initialLives: DEFAULT_PLAYER_CONFIG.initialLives,
  maxLevels: DEFAULT_LEVEL_CONFIGS.length,
};

// Combined game config
export const GAME_CONFIG: GameConfig = {
  canvas: DEFAULT_CANVAS_CONFIG,
  player: DEFAULT_PLAYER_CONFIG,
  alien: DEFAULT_ALIEN_CONFIG,
  formation: DEFAULT_FORMATION_CONFIG,
  projectile: DEFAULT_PROJECTILE_CONFIG,
  powerUp: DEFAULT_POWERUP_CONFIG,
  levels: DEFAULT_LEVEL_CONFIGS,
  audio: DEFAULT_AUDIO_CONFIG,
  visual: DEFAULT_VISUAL_CONFIG,
  theme: DEFAULT_THEME,
};

// Re-export types
export * from './types/config';
