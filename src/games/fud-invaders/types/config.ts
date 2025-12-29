/**
 * FUD Invaders Game Configuration Contract
 * Type definitions for game configuration.
 *
 * Feature Branch: 001-fud-invaders
 * Date: 2025-12-14
 */

import type { AlienType, PowerUpType } from './events';

// =============================================================================
// Canvas Configuration
// =============================================================================

export interface CanvasConfig {
  /** Game canvas width in pixels */
  width: number;
  /** Game canvas height in pixels */
  height: number;
  /** Background color (hex) */
  backgroundColor: string;
}

// =============================================================================
// Player Configuration
// =============================================================================

export interface PlayerConfig {
  /** Ship width in pixels */
  width: number;
  /** Ship height in pixels */
  height: number;
  /** Movement speed (px/frame) */
  speed: number;
  /** Y position from bottom */
  yOffset: number;
  /** Base fire rate (shots/second) */
  fireRate: number;
  /** Fire rate with rapid fire power-up */
  rapidFireRate: number;
  /** Invincibility duration after hit (ms) */
  invincibilityDuration: number;
  /** Starting lives */
  initialLives: number;
}

// =============================================================================
// Alien Configuration
// =============================================================================

export interface AlienTypeConfig {
  /** Display color (hex) */
  color: string;
  /** Points awarded on destruction */
  points: number;
  /** Movement behavior */
  behavior: 'standard' | 'erratic';
  /** Sprite asset key */
  sprite: string;
  /** Tint color for sprite (hex number) */
  tint: number;
}

export interface AlienConfig {
  /** Alien width in pixels */
  width: number;
  /** Alien height in pixels */
  height: number;
  /** Spacing between aliens horizontally */
  spacingX: number;
  /** Spacing between aliens vertically */
  spacingY: number;
  /** Formation start Y position */
  startY: number;
  /** Per-type configuration */
  types: Record<AlienType, AlienTypeConfig>;
  /** Jitter amplitude for erratic behavior (px) */
  erraticJitterAmplitude: number;
  /** Jitter interval (ms) */
  erraticJitterInterval: number;
}

// =============================================================================
// Formation Configuration
// =============================================================================

export interface FormationConfig {
  /** Base horizontal speed (px/frame) */
  baseSpeed: number;
  /** Speed multiplier when half aliens destroyed */
  halfRemainingSpeedMultiplier: number;
  /** Speed multiplier when quarter aliens remain */
  quarterRemainingSpeedMultiplier: number;
  /** Margin from screen edge before reversing */
  edgeMargin: number;
  /** Base drop distance (px) */
  baseDropDistance: number;
}

// =============================================================================
// Projectile Configuration
// =============================================================================

export interface ProjectileConfig {
  /** Projectile width */
  width: number;
  /** Projectile height */
  height: number;
  /** Player projectile speed (px/frame, negative = up) */
  playerSpeed: number;
  /** Alien projectile speed (px/frame, positive = down) */
  alienSpeed: number;
  /** Player projectile color */
  playerColor: string;
  /** Alien projectile color */
  alienColor: string;
}

// =============================================================================
// Power-Up Configuration
// =============================================================================

export interface PowerUpTypeConfig {
  /** Display color (hex) */
  color: string;
  /** Effect duration (ms) */
  duration: number;
  /** Description for UI */
  description: string;
}

export interface PowerUpConfig {
  /** Drop chance on alien destruction (0-1) */
  dropChance: number;
  /** Fall speed (px/frame) */
  fallSpeed: number;
  /** Hitbox radius */
  radius: number;
  /** Per-type configuration */
  types: Record<PowerUpType, PowerUpTypeConfig>;
}

// =============================================================================
// Level Configuration
// =============================================================================

export interface LevelConfig {
  /** Level number (1-5) */
  level: number;
  /** Total aliens in formation */
  alienCount: number;
  /** Formation rows */
  rows: number;
  /** Formation columns */
  cols: number;
  /** Speed multiplier relative to base */
  speedMultiplier: number;
  /** Probability of alien firing per second (0-1) */
  aggressionRate: number;
  /** Drop distance on reversal */
  dropDistance: number;
  /** Whether level has boss row */
  hasBossRow: boolean;
  /** Whether bonus life is awarded on completion */
  bonusLife: boolean;
  /** Row distribution: [fear rows, uncertainty rows, doubt rows] */
  rowDistribution: [number, number, number];
}

// =============================================================================
// Audio Configuration
// =============================================================================

export interface AudioConfig {
  /** Default music volume (0-1) */
  defaultMusicVolume: number;
  /** Default SFX volume (0-1) */
  defaultSfxVolume: number;
  /** Sound asset keys */
  sounds: {
    shoot: string;
    alienHit: string;
    playerHit: string;
    powerUpCollect: string;
    powerUpExpire: string;
    alienShoot: string;
    levelComplete: string;
    gameWin: string;
    gameLose: string;
    backgroundMusic: string;
  };
}

// =============================================================================
// Visual Effects Configuration
// =============================================================================

export interface VisualConfig {
  /** Enable star background */
  starBackground: boolean;
  /** Number of background stars */
  starCount: number;
  /** Enable screen shake on hit */
  screenShake: boolean;
  /** Shake intensity (pixels) */
  shakeIntensity: number;
  /** Shake duration (ms) */
  shakeDuration: number;
  /** Enable explosion particles */
  particles: boolean;
  /** Max particles per explosion */
  maxParticles: number;
  /** Enable shield visual effect */
  shieldEffect: boolean;
  /** Enable projectile trails */
  projectileTrails: boolean;
}

// =============================================================================
// Theme Colors
// =============================================================================

export interface ThemeColors {
  /** Primary brand color (player elements) */
  primary: string;
  /** Secondary color (enemy elements) */
  secondary: string;
  /** Background color */
  background: string;
  /** Success/positive color */
  success: string;
  /** Danger/negative color */
  danger: string;
  /** Warning color */
  warning: string;
  /** Text color */
  text: string;
  /** Muted text color */
  textMuted: string;
}

// =============================================================================
// Complete Game Configuration
// =============================================================================

export interface GameConfig {
  canvas: CanvasConfig;
  player: PlayerConfig;
  alien: AlienConfig;
  formation: FormationConfig;
  projectile: ProjectileConfig;
  powerUp: PowerUpConfig;
  levels: LevelConfig[];
  audio: AudioConfig;
  visual: VisualConfig;
  theme: ThemeColors;
}

// =============================================================================
// Default Configuration Values
// =============================================================================

export const DEFAULT_CANVAS_CONFIG: CanvasConfig = {
  width: 800,
  height: 600,
  backgroundColor: '#1c1917',
};

export const DEFAULT_PLAYER_CONFIG: PlayerConfig = {
  width: 50,
  height: 40,
  speed: 6,
  yOffset: 50,
  fireRate: 3,
  rapidFireRate: 6,
  invincibilityDuration: 2000,
  initialLives: 3,
};

export const DEFAULT_ALIEN_CONFIG: AlienConfig = {
  width: 40,
  height: 30,
  spacingX: 50,
  spacingY: 40,
  startY: 60,
  types: {
    fear: {
      color: '#EF4444',
      points: 100,
      behavior: 'standard',
      sprite: 'fud_idle',
      tint: 0xff6666,
    },
    uncertainty: {
      color: '#EAB308',
      points: 150,
      behavior: 'erratic',
      sprite: 'fud_idle',
      tint: 0xffdd66,
    },
    doubt: {
      color: '#8B5CF6',
      points: 100,
      behavior: 'standard',
      sprite: 'fud_idle',
      tint: 0xcc99ff,
    },
  },
  erraticJitterAmplitude: 5,
  erraticJitterInterval: 500,
};

// Player sprite configuration
export const PLAYER_SPRITES = {
  idle: 'hodl_idle',
  idle2: 'hodl_idle2',
  attack: 'hodl_attack',
  damage: 'hodl_knockdown',
};

// Alien sprite configuration
export const ALIEN_SPRITES = {
  idle: 'fud_idle',
  idle2: 'fud_idle2',
  attack: 'fud_attack',
  death: ['fud_death1', 'fud_death2', 'fud_death3'] as const,
};

// Powerup sprite configuration
export const POWERUP_SPRITES = {
  base: 'powerup_base',
  sparkle: 'powerup_sparkle',
  glow: 'powerup_glow',
};

export const DEFAULT_FORMATION_CONFIG: FormationConfig = {
  baseSpeed: 1,
  halfRemainingSpeedMultiplier: 1.5,
  quarterRemainingSpeedMultiplier: 2.0,
  edgeMargin: 20,
  baseDropDistance: 20,
};

export const DEFAULT_PROJECTILE_CONFIG: ProjectileConfig = {
  width: 5,
  height: 15,
  playerSpeed: -10,
  alienSpeed: 5,
  playerColor: '#f7931a',
  alienColor: '#8B5CF6',
};

export const DEFAULT_POWERUP_CONFIG: PowerUpConfig = {
  dropChance: 0.10,
  fallSpeed: 3,
  radius: 15,
  types: {
    shield: {
      color: '#3B82F6',
      duration: 5000,
      description: 'Invincibility',
    },
    rapid_fire: {
      color: '#F97316',
      duration: 8000,
      description: 'Rapid Fire',
    },
    spread_shot: {
      color: '#22C55E',
      duration: 8000,
      description: 'Spread Shot',
    },
  },
};

export const DEFAULT_LEVEL_CONFIGS: LevelConfig[] = [
  {
    level: 1,
    alienCount: 20,
    rows: 4,
    cols: 5,
    speedMultiplier: 1.0,
    aggressionRate: 0.02,
    dropDistance: 20,
    hasBossRow: false,
    bonusLife: false,
    rowDistribution: [1, 2, 1],
  },
  {
    level: 2,
    alienCount: 30,
    rows: 5,
    cols: 6,
    speedMultiplier: 1.3,
    aggressionRate: 0.03,
    dropDistance: 25,
    hasBossRow: false,
    bonusLife: false,
    rowDistribution: [2, 2, 1],
  },
  {
    level: 3,
    alienCount: 35,
    rows: 5,
    cols: 7,
    speedMultiplier: 1.5,
    aggressionRate: 0.05,
    dropDistance: 30,
    hasBossRow: false,
    bonusLife: true,
    rowDistribution: [2, 2, 1],
  },
  {
    level: 4,
    alienCount: 40,
    rows: 6,
    cols: 7,
    speedMultiplier: 1.8,
    aggressionRate: 0.07,
    dropDistance: 35,
    hasBossRow: false,
    bonusLife: false,
    rowDistribution: [2, 2, 2],
  },
  {
    level: 5,
    alienCount: 50,
    rows: 6,
    cols: 8,
    speedMultiplier: 2.0,
    aggressionRate: 0.10,
    dropDistance: 40,
    hasBossRow: true,
    bonusLife: true,
    rowDistribution: [2, 2, 2],
  },
];

export const DEFAULT_AUDIO_CONFIG: AudioConfig = {
  defaultMusicVolume: 0.5,
  defaultSfxVolume: 0.7,
  sounds: {
    shoot: 'sfx_shoot',
    alienHit: 'sfx_alien_hit',
    playerHit: 'sfx_player_hit',
    powerUpCollect: 'sfx_powerup_collect',
    powerUpExpire: 'sfx_powerup_expire',
    alienShoot: 'sfx_alien_shoot',
    levelComplete: 'sfx_level_complete',
    gameWin: 'sfx_game_win',
    gameLose: 'sfx_game_lose',
    backgroundMusic: 'music_background',
  },
};

export const DEFAULT_VISUAL_CONFIG: VisualConfig = {
  starBackground: true,
  starCount: 100,
  screenShake: true,
  shakeIntensity: 8,
  shakeDuration: 150,
  particles: true,
  maxParticles: 15,
  shieldEffect: true,
  projectileTrails: true,
};

export const DEFAULT_THEME: ThemeColors = {
  primary: '#f7931a',
  secondary: '#8B5CF6',
  background: '#1c1917',
  success: '#22C55E',
  danger: '#EF4444',
  warning: '#EAB308',
  text: '#fafaf9',
  textMuted: '#a8a29e',
};
