/**
 * Level Type Definitions for Hodl's Ultimate Challenge
 * Level configuration, backgrounds, platforms, and spawns.
 */

import type {
  Vector2,
  EnemyType,
  HazardType,
  CollectibleType,
  PowerUpType,
  PlatformType,
  MovementPattern,
} from './entities';

// Level themes
export type LevelTheme = 'terminal' | 'clocktower' | 'fud';

// Background layer configuration
export interface BackgroundConfig {
  farLayer: string;               // Asset key
  midLayer: string;
  nearLayer: string;
  parallaxFactors: [number, number, number];
  tint?: number;                  // Optional color tint
}

// Movement path for moving platforms
export interface MovementPath {
  points: Vector2[];
  speed: number;
  loop: boolean;
}

// Platform configuration
export interface PlatformConfig {
  id: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  type: PlatformType;
  tileKey: string;
  movement?: MovementPath;
}

// Enemy spawn configuration
export interface EnemySpawnConfig {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  movement: MovementPattern;
  shootInterval?: number;         // For shooter enemies
}

// Hazard configuration
export interface HazardConfig {
  id: string;
  type: HazardType;
  x: number;
  y: number;
  width: number;
  height: number;
  properties?: {
    blinkOn?: number;             // For cursor_barrier
    blinkOff?: number;
    swingAngle?: number;          // For pendulum
    swingSpeed?: number;
    pushForce?: number;           // For conveyor
    pushDirection?: 'left' | 'right';
    fogOpacity?: number;          // For doubt_fog
    slowPercent?: number;         // For fear_zone
  };
}

// Collectible configuration
export interface CollectibleConfig {
  id: string;
  type: CollectibleType;
  x: number;
  y: number;
}

// Checkpoint configuration
export interface CheckpointConfig {
  id: string;
  x: number;
  y: number;
  order: number;                  // Activation order
}

// Power-up configuration
export interface PowerUpConfig {
  id: string;
  type: PowerUpType;
  x: number;
  y: number;
}

// Level exit types
export type ExitType = 'portal' | 'clock_smash' | 'boss_arena';

// Exit configuration
export interface ExitConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  type: ExitType;
}

// Boss attack configuration
export interface BossAttackConfig {
  type: 'projectile' | 'ground_pound';
  cooldown: number;
  damage: number;
  properties?: {
    projectileCount?: number;
    projectileSpeed?: number;
    shockwaveWidth?: number;
    shockwaveSpeed?: number;
  };
}

// Boss configuration
export interface BossConfig {
  type: 'giant_fud';
  spawnX: number;
  spawnY: number;
  arenaMinX: number;
  arenaMaxX: number;
  health: number;
  attacks: BossAttackConfig[];
}

// Complete level definition
export interface LevelConfig {
  id: number;                     // 1, 2, or 3
  name: string;                   // Display name
  theme: LevelTheme;

  // Dimensions
  width: number;                  // Level width in pixels
  height: number;                 // Fixed at 450

  // Timing
  targetTime: number;             // Target completion seconds

  // Spawn position
  playerSpawn: Vector2;

  // Background
  background: BackgroundConfig;

  // Content
  platforms: PlatformConfig[];
  enemies: EnemySpawnConfig[];
  hazards: HazardConfig[];
  collectibles: CollectibleConfig[];
  checkpoints: CheckpointConfig[];
  powerups: PowerUpConfig[];

  // Level End
  exit: ExitConfig;

  // Boss (Level 3 only)
  boss?: BossConfig;

  // Music
  musicKey: string;
}

// Level complete stats
export interface LevelCompleteStats {
  levelId: number;
  score: number;
  tokensCollected: number;
  totalTokens: number;
  timeElapsed: number;
  targetTime: number;
  livesRemaining: number;
  perfectCollection: boolean;
  timeBonus: number;
}
