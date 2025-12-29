/**
 * Configuration Type Definitions for Hodl's Ultimate Challenge
 * Physics, scoring, timing, audio, and visual config types.
 */

import type { PowerUpType } from './entities';

// Physics configuration
export interface PhysicsConfig {
  gravity: number;                // pixels/s²
  jumpVelocity: number;           // pixels/s (negative = up)
  jumpHoldBonus: number;          // Additional velocity while holding
  maxJumpTime: number;            // Max ms to hold jump
  doubleJumpVelocity: number;     // Double jump velocity (negative = up)
  maxDoubleJumps: number;         // Number of extra jumps allowed (1 = double jump)
  coyoteTime: number;             // Grace period after leaving platform (ms)
  jumpBuffer: number;             // Buffer for early jump input (ms)
  runSpeed: number;               // pixels/s
  airControlFactor: number;       // Multiplier for air movement
  acceleration: number;           // pixels/s²
  deceleration: number;           // pixels/s²
  terminalVelocity: number;       // Max fall speed
  stompBounce: number;            // Bounce velocity after stomp
}

// Scoring configuration
export interface ScoreConfig {
  tokenPoints: number;
  enemyStompPoints: number;
  perfectCollectionBonus: number;
  timeBonus: number;              // Points per second under target
  heartBonus: number;             // Points per remaining heart
}

// Timing configuration
export interface TimingConfig {
  invincibilityDuration: number;  // ms after damage
  invincibilityFlashRate: number; // ms between flashes
  bossStunDuration: number;       // ms after boss hit
  levelTransitionDelay: number;   // ms between levels
  victorySequenceDuration: number;// ms victory animation
  checkpointActivateTime: number; // ms for checkpoint animation
}

// Power-up configuration
export interface PowerUpConfig {
  speedBoost: {
    multiplier: number;
    duration: number;
  };
  slowTime: {
    multiplier: number;           // Game speed multiplier (0.5 = half speed)
    duration: number;
  };
  shield: {
    duration: number;
  };
  rapidFire: {
    fireRate: number;             // ms between shots
    projectileSpeed: number;
    duration: number;
  };
}

// Audio configuration
export interface AudioConfig {
  defaultMusicVolume: number;
  defaultSfxVolume: number;
  sounds: {
    jump: string;
    land: string;
    hurt: string;
    death: string;
    enemyDefeat: string;
    tokenCollect: string;
    heartCollect: string;
    powerUpCollect: string;
    checkpoint: string;
    levelComplete: string;
    bossIntro: string;
    bossHit: string;
    bossDefeat: string;
    victory: string;
  };
  music: {
    level1: string;
    level2: string;
    level3: string;
    boss: string;
    victory: string;
    gameOver: string;
  };
}

// Visual configuration
export interface VisualConfig {
  parallaxEnabled: boolean;
  particlesEnabled: boolean;
  maxParticles: number;
  screenShakeEnabled: boolean;
  damageShakeIntensity: number;
  damageShakeDuration: number;
  bossShakeIntensity: number;
  bossShakeDuration: number;
  fadeTransitionDuration: number;
}

// Theme colors
export interface ThemeColors {
  primary: string;                // Bitcoin Orange
  secondary: string;              // Purple
  background: string;             // Dark
  success: string;                // Green
  danger: string;                 // Red
  text: string;
  textMuted: string;
  terminal: string;               // Green for level 1
  clockwork: string;              // Bronze for level 2
  fud: string;                    // Purple/red for level 3
}

// Canvas configuration
export interface CanvasConfig {
  width: number;
  height: number;
  aspectRatio: number;
}

// Complete game configuration
export interface GameConfig {
  canvas: CanvasConfig;
  physics: PhysicsConfig;
  score: ScoreConfig;
  timing: TimingConfig;
  powerUps: PowerUpConfig;
  audio: AudioConfig;
  visual: VisualConfig;
  theme: ThemeColors;
}

// Persistent data for localStorage
export interface PersistentData {
  highScore: number;
  bestTime: number;               // Fastest completion (ms)
  levelsCompleted: number[];      // [1, 2, 3] when all done
  levelBestTimes: Record<number, number>;
  levelBestScores: Record<number, number>;
  totalPlaytime: number;
  totalDeaths: number;
  bossDefeated: boolean;
}

// Game session state (in-memory)
export interface GameSessionState {
  phase: string;
  currentLevel: number;
  score: number;
  lives: number;
  tokensCollected: number;
  totalTokens: number;
  elapsedTime: number;
  activePowerUp: PowerUpType | null;
  powerUpRemaining: number;
  lastCheckpoint: {
    id: string;
    levelId: number;
    x: number;
    y: number;
  } | null;
  isMuted: boolean;
}
