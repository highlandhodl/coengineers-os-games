/**
 * Game Configuration
 * Hodl's Ultimate Challenge - All configurable constants
 */

import type {
  PhysicsConfig,
  ScoreConfig,
  TimingConfig,
  PowerUpConfig,
  AudioConfig,
  VisualConfig,
  ThemeColors,
  CanvasConfig,
  GameConfig,
} from './types';

// Canvas dimensions (16:9 aspect ratio)
export const CANVAS_CONFIG: CanvasConfig = {
  width: 800,
  height: 450,
  aspectRatio: 16 / 9,
};

export const CANVAS_WIDTH = CANVAS_CONFIG.width;
export const CANVAS_HEIGHT = CANVAS_CONFIG.height;

// Physics - tuned for responsive, snappy platforming with double jump
export const PHYSICS_CONFIG: PhysicsConfig = {
  gravity: 1400,                  // Balanced gravity (was 1800, now tuned for good arc)
  jumpVelocity: -500,             // Good initial jump (tuned for ~100px base height)
  jumpHoldBonus: -20,             // Small additional velocity while holding (tuned down)
  maxJumpTime: 150,               // Short hold time for snappy feel
  doubleJumpVelocity: -450,       // Slightly weaker double jump
  maxDoubleJumps: 1,              // Can double jump once per ground touch
  coyoteTime: 100,                // 100ms grace period
  jumpBuffer: 120,                // 120ms buffer for early jump press
  runSpeed: 250,                  // Good horizontal movement
  airControlFactor: 0.95,         // Good air control
  acceleration: 2500,             // Fast acceleration
  deceleration: 3000,             // Fast deceleration
  terminalVelocity: 550,          // Reasonable terminal velocity
  stompBounce: -380,              // Good bounce after stomping
};

// Scoring
export const SCORE_CONFIG: ScoreConfig = {
  tokenPoints: 100,
  enemyStompPoints: 50,
  perfectCollectionBonus: 500,
  timeBonus: 10,                  // Points per second under target
  heartBonus: 200,                // Points per remaining heart
};

// Timing
export const TIMING_CONFIG: TimingConfig = {
  invincibilityDuration: 2000,    // 2s after damage
  invincibilityFlashRate: 100,    // Flash every 100ms
  bossStunDuration: 1500,         // Boss stunned after hit
  levelTransitionDelay: 1500,     // Delay before next level
  victorySequenceDuration: 3000,  // Victory animation
  checkpointActivateTime: 500,    // Checkpoint activation animation
};

// Power-ups
export const POWERUP_CONFIG: PowerUpConfig = {
  speedBoost: {
    multiplier: 1.5,
    duration: 10000,              // 10 seconds
  },
  slowTime: {
    multiplier: 0.5,              // Half speed
    duration: 8000,               // 8 seconds
  },
  shield: {
    duration: 10000,              // 10 seconds
  },
  rapidFire: {
    fireRate: 200,                // 5 shots per second
    projectileSpeed: 400,
    duration: 15000,              // 15 seconds
  },
};

// Audio
export const AUDIO_CONFIG: AudioConfig = {
  defaultMusicVolume: 0.3,
  defaultSfxVolume: 0.5,
  sounds: {
    jump: 'sfx_jump',
    land: 'sfx_land',
    hurt: 'sfx_hurt',
    death: 'sfx_death',
    enemyDefeat: 'sfx_enemy_defeat',
    tokenCollect: 'sfx_token_collect',
    heartCollect: 'sfx_heart_collect',
    powerUpCollect: 'sfx_powerup_collect',
    checkpoint: 'sfx_checkpoint',
    levelComplete: 'sfx_level_complete',
    bossIntro: 'sfx_boss_intro',
    bossHit: 'sfx_boss_hit',
    bossDefeat: 'sfx_boss_defeat',
    victory: 'sfx_victory',
  },
  music: {
    level1: 'music_level1',
    level2: 'music_level2',
    level3: 'music_boss',         // Level 3 uses boss theme
    boss: 'music_boss',
    victory: 'music_victory',
    gameOver: 'music_gameover',
  },
};

// Visual effects
export const VISUAL_CONFIG: VisualConfig = {
  parallaxEnabled: true,
  particlesEnabled: true,
  maxParticles: 16,
  screenShakeEnabled: true,
  damageShakeIntensity: 0.005,
  damageShakeDuration: 150,
  bossShakeIntensity: 0.015,
  bossShakeDuration: 300,
  fadeTransitionDuration: 500,
};

// CoEngineers theme colors
export const THEME: ThemeColors = {
  primary: '#f7931a',             // Bitcoin Orange
  secondary: '#8B5CF6',           // Purple
  background: '#1c1917',          // Dark stone
  success: '#22C55E',             // Green
  danger: '#EF4444',              // Red
  text: '#fafaf9',                // Light text
  textMuted: '#a8a29e',           // Muted text
  terminal: '#22d3ee',            // Cyan for terminal theme
  clockwork: '#d97706',           // Amber for clockwork theme
  fud: '#a855f7',                 // Purple for FUD theme
};

// Player constants
export const PLAYER_CONFIG = {
  maxHealth: 3,
  width: 32,
  height: 40,
  spriteScale: 0.4,               // Scale to fit game (same as FUD Invaders)
  hitboxReduction: 8,             // Pixels to reduce hitbox for fairness
};

// Level target times (seconds)
export const LEVEL_TARGETS = {
  level1: 60,
  level2: 75,
  level3: 90,                     // Including boss
};

// Boss configuration
export const BOSS_CONFIG = {
  health: 5,
  width: 96,
  height: 96,
  projectileSpeed: 300,
  projectileCount: 3,
  groundPoundDelay: 500,
  shockwaveSpeed: 400,
  shockwaveWidth: 80,
  idleTime: 2000,                 // Time between attacks
  stunTime: 1500,
};

// Sprite keys for asset loading
export const SPRITE_KEYS = {
  player: {
    idle: 'hodl_idle',
    idle2: 'hodl_idle2',
    walk: ['hodl_walk1', 'hodl_walk2', 'hodl_walk3', 'hodl_walk4'],
    jump: ['hodl_jump1', 'hodl_jump2', 'hodl_jump3', 'hodl_jump4'],
    fall: 'hodl_fall',
    land: 'hodl_land',
    hurt: 'hodl_knockdown',
    death: 'hodl_death',
    attack: ['hodl_attack1', 'hodl_attack2'],
  },
  enemies: {
    terminal: ['terminal_idle', 'terminal_walk1', 'terminal_walk2'],
    time: ['time_idle', 'time_fly1', 'time_fly2'],
    fud: ['fud_idle', 'fud_move1', 'fud_move2'],
  },
  backgrounds: {
    level1: {
      far: 'bg_terminal_far',
      mid: 'bg_terminal_mid',
      near: 'bg_terminal_near',
    },
    level2: {
      far: 'bg_clock_far',
      mid: 'bg_clock_mid',
      near: 'bg_clock_near',
    },
    level3: {
      far: 'bg_fud_far',
      mid: 'bg_fud_mid',
      near: 'bg_fud_near',
    },
  },
};

// Combo system (finale feature)
export const COMBO_CONFIG = {
  comboWindow: 2000,              // 2 seconds to chain collections
  comboMultiplierMax: 5,          // Up to 5x points
  stompStreakBonus: 50,           // Extra points per consecutive stomp
  stompStreakMax: 5,              // Max stomp streak multiplier
};

// Storage key for persistence
export const STORAGE_KEY = 'coengineers_hodl_platformer';

// Combined config export
export const GAME_CONFIG: GameConfig = {
  canvas: CANVAS_CONFIG,
  physics: PHYSICS_CONFIG,
  score: SCORE_CONFIG,
  timing: TIMING_CONFIG,
  powerUps: POWERUP_CONFIG,
  audio: AUDIO_CONFIG,
  visual: VISUAL_CONFIG,
  theme: THEME,
};

// Helper functions
export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

export function getPhysicsGravity(): { x: number; y: number } {
  return { x: 0, y: PHYSICS_CONFIG.gravity };
}
