/**
 * Game Configuration
 * HODL Kong - Donkey Kong-style arcade platformer
 * Physics tuned for classic DK gameplay: fixed-arc jumps, no air control, ladder climbing
 */

import type {
  PhysicsConfig,
  ScoreConfig,
  TimingConfig,
  BarrelConfig,
  HammerConfig,
  AudioConfig,
  VisualConfig,
  ThemeColors,
  CanvasConfig,
} from './types';

// Canvas dimensions (16:9 aspect ratio, matches hodl-platformer)
export const CANVAS_CONFIG: CanvasConfig = {
  width: 800,
  height: 450,
  aspectRatio: 16 / 9,
};

export const CANVAS_WIDTH = CANVAS_CONFIG.width;
export const CANVAS_HEIGHT = CANVAS_CONFIG.height;

/**
 * Physics Configuration
 * Key differences from hodl-platformer:
 * - Fixed-arc jumping (no variable height, no air control)
 * - Ladder climbing state
 * - Lower jump height, faster gravity
 * - Fall death height threshold
 */
export const PHYSICS_CONFIG: PhysicsConfig = {
  // Gravity & Jump - DK-style fixed arc
  gravity: 1000,                  // Balanced gravity for barrel jumping
  jumpVelocity: -420,             // Higher jump to clear barrels reliably
  maxJumpTime: 0,                 // No variable jump - fixed arc
  airControlFactor: 0,            // Zero air control (classic DK feel)

  // Movement
  runSpeed: 160,                  // Slower walk for precision
  climbSpeed: 120,                // Ladder climbing speed
  acceleration: 2000,             // Fast acceleration
  deceleration: 2500,             // Fast stop for precise control
  terminalVelocity: 500,          // Max fall speed

  // Fall death
  fallDeathHeight: 48,            // ~1.5x player height triggers death
};

/**
 * Scoring Configuration
 * Based on original Donkey Kong scoring
 */
export const SCORE_CONFIG: ScoreConfig = {
  // Barrel jumping
  barrelJumpSingle: 100,          // Jump over 1 barrel
  barrelJumpDouble: 300,          // Jump over 2+ barrels in one jump

  // Combat
  barrelSmash: 300,               // Destroy barrel with hammer
  fireballSmash: 500,             // Destroy fireball with hammer

  // Collectibles
  hammerPickup: 0,                // No points for pickup, only for smashing

  // Level completion
  rivetRemove: 100,               // Per rivet in Level 4

  // Extra life threshold
  extraLifeScore: 10000,          // Award extra life at this score
};

/**
 * Timing Configuration
 */
export const TIMING_CONFIG: TimingConfig = {
  // Invincibility
  invincibilityDuration: 2000,    // 2s after respawn
  invincibilityFlashRate: 100,    // Flash every 100ms

  // Level timing
  bonusStartValue: 5000,          // Starting bonus timer
  bonusTickRate: 100,             // How often bonus decreases (ms)
  bonusDecrement: 10,             // Amount per tick

  // Level transitions
  levelTransitionDelay: 1500,     // Delay before next level
  deathRespawnDelay: 1000,        // Delay before respawn

  // Intro sequence
  introSequenceDuration: 2000,    // Ape climbing animation
  readyTextDuration: 1500,        // "READY!" display time
};

/**
 * Barrel Configuration
 */
export const BARREL_CONFIG: BarrelConfig = {
  // Spawning
  spawnIntervalBase: 2500,        // Base ms between barrels
  spawnIntervalMin: 1500,         // Minimum at high difficulty
  maxBarrels: 8,                  // Maximum concurrent barrels

  // Physics
  rollSpeed: 120,                 // Base horizontal speed
  rollSpeedVariance: 20,          // Random variance
  dropSpeed: 200,                 // Speed when descending ladder

  // Ladder behavior
  ladderDescentBaseChance: 0.25,  // 25% base chance to descend
  ladderPlayerNearBonus: -0.10,   // Reduce chance if player near ladder
  ladderPlayerFarBonus: 0.15,     // Increase chance if player far from ladder
  ladderProximityThreshold: 50,   // Pixels to consider "near"

  // Blue barrel
  blueBarrelChance: 0.15,         // 15% chance for blue barrel
};

/**
 * Hammer Configuration
 */
export const HAMMER_CONFIG: HammerConfig = {
  duration: 10000,                // 10 seconds
  swingRate: 200,                 // ms between swing direction changes
  speedMultiplier: 0.8,           // 80% movement speed while active
  hitboxWidth: 40,                // Hammer swing hitbox
  hitboxHeight: 30,
};

/**
 * Fireball Configuration
 */
export const FIREBALL_CONFIG = {
  maxFireballs: 5,                // Maximum from oil drum
  speed: 80,                      // Movement speed
  chaseWeight: 0.3,               // How strongly they chase player
  ladderClimbChance: 0.4,         // Chance to climb ladder toward player
  directionChangeInterval: 2000,  // ms between direction changes
};

/**
 * Giant Ape Configuration
 */
export const GIANT_APE_CONFIG = {
  barrelThrowInterval: 2500,      // Base interval
  barrelThrowVariance: 500,       // Random variance
  throwAnimationDuration: 500,    // Animation before barrel spawns
};

/**
 * Audio Configuration
 */
export const AUDIO_CONFIG: AudioConfig = {
  defaultMusicVolume: 0.3,
  defaultSfxVolume: 0.5,
  sounds: {
    jump: 'sfx_jump',
    land: 'sfx_land',
    climb: 'sfx_climb',
    death: 'sfx_death',
    barrelSpawn: 'sfx_barrel_spawn',
    barrelDestroy: 'sfx_barrel_destroy',
    fireballSpawn: 'sfx_fireball_spawn',
    hammerPickup: 'sfx_hammer_pickup',
    hammerSwing: 'sfx_hammer_swing',
    hammerExpire: 'sfx_hammer_expire',
    bonusCountdown: 'sfx_bonus_countdown',
    extraLife: 'sfx_extra_life',
    levelComplete: 'sfx_level_complete',
    victory: 'sfx_victory',
  },
  music: {
    level1: 'music_level1',
    level2: 'music_level2',
    level3: 'music_level3',
    level4: 'music_level4',
    victory: 'music_victory',
    gameOver: 'music_gameover',
  },
};

/**
 * Visual Configuration
 */
export const VISUAL_CONFIG: VisualConfig = {
  parallaxEnabled: false,         // Classic DK doesn't use parallax
  particlesEnabled: true,
  maxParticles: 16,
  screenShakeEnabled: true,
  damageShakeIntensity: 0.005,
  damageShakeDuration: 150,
  deathShakeIntensity: 0.01,
  deathShakeDuration: 200,
  fadeTransitionDuration: 300,
};

/**
 * Theme Colors
 * Construction/Arcade theme matching original DK
 */
export const THEME: ThemeColors = {
  primary: '#f7931a',             // Bitcoin Orange (HODL branding)
  secondary: '#dc2626',           // Red (girders, danger)
  background: '#1c1917',          // Dark stone
  success: '#22C55E',             // Green
  danger: '#EF4444',              // Red
  text: '#fafaf9',                // Light text
  textMuted: '#a8a29e',           // Muted text
  girder: '#b91c1c',              // Red for girders
  ladder: '#92400e',              // Brown for ladders
  barrel: '#78350f',              // Brown for barrels
};

/**
 * Player Configuration
 * Tuned for proper DK-style gameplay with honeybadger sprites (~128x128 source)
 */
export const PLAYER_CONFIG = {
  maxLives: 3,
  width: 24,                      // Logical width for collision
  height: 32,                     // Logical height for collision
  spriteScale: 0.2,               // Smaller scale for proper platform fit
  hitboxReduction: 4,             // Pixels to reduce hitbox for fairness
};

/**
 * Level Names (Original DK Stage Names)
 */
export const LEVEL_NAMES = {
  1: { id: '25m', name: 'Girders' },
  2: { id: '50m', name: 'Conveyors' },
  3: { id: '75m', name: 'Elevators' },
  4: { id: '100m', name: 'Rivets' },
};

/**
 * Difficulty Scaling per Loop
 * After completing all 4 levels, game loops with increased difficulty
 */
export const DIFFICULTY_SCALING = [
  // Loop 1 (first playthrough)
  { barrelSpawnMultiplier: 1.0, barrelSpeedMultiplier: 1.0, fireballSpeedMultiplier: 1.0, bonusDecayMultiplier: 1.0 },
  // Loop 2
  { barrelSpawnMultiplier: 0.9, barrelSpeedMultiplier: 1.1, fireballSpeedMultiplier: 1.1, bonusDecayMultiplier: 1.1 },
  // Loop 3
  { barrelSpawnMultiplier: 0.8, barrelSpeedMultiplier: 1.2, fireballSpeedMultiplier: 1.2, bonusDecayMultiplier: 1.2 },
  // Loop 4+
  { barrelSpawnMultiplier: 0.7, barrelSpeedMultiplier: 1.3, fireballSpeedMultiplier: 1.3, bonusDecayMultiplier: 1.3 },
];

/**
 * Storage Key for localStorage
 */
export const STORAGE_KEY = 'coengineers_hodl_kong';

/**
 * Sprite Keys for Asset Loading
 */
export const SPRITE_KEYS = {
  player: {
    idle: 'hodl_idle',
    idle2: 'hodl_idle2',
    walk: ['hodl_walk1', 'hodl_walk2', 'hodl_walk3', 'hodl_walk4'],
    jump: ['hodl_jump1', 'hodl_jump2'],
    climb: ['hodl_climb1', 'hodl_climb2'],  // New for ladder climbing
    hammer: ['hodl_hammer1', 'hodl_hammer2'],  // New for hammer swing
    death: 'hodl_death',
  },
  procedural: {
    barrel: 'barrel',
    barrelBlue: 'barrel_blue',
    girder: 'girder',
    ladder: 'ladder',
    ladderBroken: 'ladder_broken',
    hammer: 'hammer',
    oilDrum: 'oil_drum',
    oilDrumFlame: 'oil_drum_flame',
    fireball: 'fireball',
    giantApe: 'giant_ape',
    capturedFriend: 'captured_friend',
    rivet: 'rivet',
    conveyor: 'conveyor',
    elevator: 'elevator',
    spring: 'spring',
  },
};

// Helper functions
export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

export function getPhysicsGravity(): { x: number; y: number } {
  return { x: 0, y: PHYSICS_CONFIG.gravity };
}

/**
 * Get difficulty config for a given loop
 */
export function getDifficultyConfig(loop: number) {
  const index = Math.min(loop - 1, DIFFICULTY_SCALING.length - 1);
  return DIFFICULTY_SCALING[index];
}
