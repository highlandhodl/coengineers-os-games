/**
 * Configuration Type Definitions for HODL Kong
 * Physics, scoring, timing, and visual config types.
 */

// Physics configuration - tuned for classic DK gameplay
export interface PhysicsConfig {
  // Gravity & Jump
  gravity: number;                // pixels/s²
  jumpVelocity: number;           // pixels/s (negative = up)
  maxJumpTime: number;            // 0 for fixed arc (no variable jump)
  airControlFactor: number;       // 0 for no air control (classic DK)

  // Movement
  runSpeed: number;               // pixels/s
  climbSpeed: number;             // pixels/s on ladders
  acceleration: number;           // pixels/s²
  deceleration: number;           // pixels/s²
  terminalVelocity: number;       // Max fall speed

  // Fall death
  fallDeathHeight: number;        // Pixels of fall that triggers death
}

// Scoring configuration
export interface ScoreConfig {
  // Barrel actions
  barrelJumpSingle: number;       // Jump over 1 barrel
  barrelJumpDouble: number;       // Jump over 2+ barrels

  // Combat
  barrelSmash: number;            // Destroy with hammer
  fireballSmash: number;          // Destroy fireball with hammer

  // Collectibles
  hammerPickup: number;           // Points for picking up hammer

  // Level-specific
  rivetRemove: number;            // Per rivet in Level 4

  // Extra life
  extraLifeScore: number;         // Score threshold for extra life
}

// Timing configuration
export interface TimingConfig {
  // Invincibility
  invincibilityDuration: number;  // ms after respawn
  invincibilityFlashRate: number; // ms between flashes

  // Bonus timer
  bonusStartValue: number;        // Starting bonus (5000)
  bonusTickRate: number;          // ms between decrements
  bonusDecrement: number;         // Amount per tick

  // Level flow
  levelTransitionDelay: number;   // ms between levels
  deathRespawnDelay: number;      // ms before respawn

  // Intro
  introSequenceDuration: number;  // Ape climbing animation
  readyTextDuration: number;      // "READY!" display
}

// Barrel configuration
export interface BarrelConfig {
  // Spawning
  spawnIntervalBase: number;      // Base ms between barrels
  spawnIntervalMin: number;       // Minimum at high difficulty
  maxBarrels: number;             // Maximum concurrent

  // Physics
  rollSpeed: number;              // Base horizontal speed
  rollSpeedVariance: number;      // Random variance
  dropSpeed: number;              // Ladder descent speed

  // Ladder AI
  ladderDescentBaseChance: number;
  ladderPlayerNearBonus: number;
  ladderPlayerFarBonus: number;
  ladderProximityThreshold: number;

  // Blue barrel
  blueBarrelChance: number;
}

// Hammer configuration
export interface HammerConfig {
  duration: number;               // Active time in ms
  swingRate: number;              // ms between swing direction changes
  speedMultiplier: number;        // Movement speed multiplier (< 1.0)
  hitboxWidth: number;
  hitboxHeight: number;
}

// Audio configuration
export interface AudioConfig {
  defaultMusicVolume: number;
  defaultSfxVolume: number;
  sounds: {
    jump: string;
    land: string;
    climb: string;
    death: string;
    barrelSpawn: string;
    barrelDestroy: string;
    fireballSpawn: string;
    hammerPickup: string;
    hammerSwing: string;
    hammerExpire: string;
    bonusCountdown: string;
    extraLife: string;
    levelComplete: string;
    victory: string;
  };
  music: {
    level1: string;
    level2: string;
    level3: string;
    level4: string;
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
  deathShakeIntensity: number;
  deathShakeDuration: number;
  fadeTransitionDuration: number;
}

// Theme colors
export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  success: string;
  danger: string;
  text: string;
  textMuted: string;
  girder: string;
  ladder: string;
  barrel: string;
}

// Canvas configuration
export interface CanvasConfig {
  width: number;
  height: number;
  aspectRatio: number;
}

/**
 * Persistent data for localStorage
 * Tracks high scores and player statistics
 */
export interface PersistentData {
  highScore: number;
  highestLevel: number;           // Furthest level reached (1-4)
  highestLoop: number;            // Highest difficulty loop

  // Statistics
  totalGamesPlayed: number;
  totalBarrelsJumped: number;
  totalBarrelsSmashed: number;
  totalFireballsSmashed: number;
  totalDeaths: number;
  totalPlaytime: number;          // ms

  // Achievements (optional future feature)
  achievements: {
    firstClear: boolean;          // Beat all 4 levels
    noDeathClear: boolean;        // Beat loop without dying
    hammerMaster: boolean;        // Smash 10 enemies in one hammer
    speedRunner: boolean;         // Beat level 1 with 4000+ bonus
  };
}

/**
 * Game session state (in-memory during play)
 */
export interface GameSessionState {
  phase: string;
  currentLevel: number;           // 1-4
  gameLoop: number;               // Difficulty loop (starts at 1)
  score: number;
  bonusTimer: number;             // Counts down from 5000
  lives: number;                  // Starts at 3
  elapsedTime: number;            // ms
  isMuted: boolean;
}
