/**
 * Time Shooter Game Configuration
 * All configurable parameters for the Hodl vs Time game.
 * Based on contracts from specs/003-time-duck-hunt/contracts/game-config.ts
 */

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

export const CANVAS_CONFIG: CanvasConfig = {
  width: 900,
  height: 600,
  backgroundColor: '#1c1917',
};

// =============================================================================
// Crosshair Configuration
// =============================================================================

export interface CrosshairConfig {
  /** Crosshair size in pixels (diameter) */
  size: number;
  /** Cooldown between shots in milliseconds */
  cooldown: number;
  /** Animation scale on shoot */
  shootScale: number;
  /** Animation duration (ms) */
  animationDuration: number;
}

export const CROSSHAIR_CONFIG: CrosshairConfig = {
  size: 40,
  cooldown: 200,
  shootScale: 0.8,
  animationDuration: 100,
};

// =============================================================================
// Clock Enemy Configuration
// =============================================================================

export type ClockType = 'standard' | 'fast' | 'large';

export interface ClockTypeConfig {
  /** Hitbox radius in pixels */
  hitboxRadius: number;
  /** Points awarded on destruction */
  points: number;
  /** Speed multiplier (relative to level base speed) */
  speedMultiplier: number;
  /** Sprite asset key */
  sprite: string;
}

export interface ClockConfig {
  /** Speed values in pixels per frame at 60fps */
  speeds: {
    slow: number;
    medium: number;
    fast: number;
    veryFast: number;
  };
  /** Configuration per clock type */
  types: Record<ClockType, ClockTypeConfig>;
  /** Sine wave motion settings */
  waveMotion: {
    /** Probability a clock has wave motion (0-1) */
    probability: number;
    /** Amplitude range in pixels */
    amplitudeMin: number;
    amplitudeMax: number;
    /** Frequency range */
    frequencyMin: number;
    frequencyMax: number;
  };
  /** Spawn margin from screen edge */
  spawnMargin: number;
  /** Warning distance from escape edge (for sound trigger) */
  warningDistance: number;
}

export const CLOCK_CONFIG: ClockConfig = {
  speeds: {
    slow: 2,
    medium: 4,
    fast: 6,
    veryFast: 8,
  },
  types: {
    standard: {
      hitboxRadius: 30,
      points: 100,
      speedMultiplier: 1.0,
      sprite: 'clock_standard',
    },
    fast: {
      hitboxRadius: 20,
      points: 200,
      speedMultiplier: 1.5,
      sprite: 'clock_fast',
    },
    large: {
      hitboxRadius: 50,
      points: 50,
      speedMultiplier: 0.7,
      sprite: 'clock_large',
    },
  },
  waveMotion: {
    probability: 0.3,
    amplitudeMin: 20,
    amplitudeMax: 50,
    frequencyMin: 0.002,  // ~3 second gentle wave
    frequencyMax: 0.004,  // ~1.5 second wave
  },
  spawnMargin: 50,
  warningDistance: 100,
};

// =============================================================================
// Level Configuration
// =============================================================================

export type SpeedTier = 'slow' | 'medium' | 'fast' | 'veryFast';

export interface LevelConfig {
  /** Level number (1-10) */
  level: number;
  /** Milliseconds between clock spawns */
  spawnInterval: number;
  /** Maximum clocks on screen at once */
  maxClocks: number;
  /** Clocks to destroy to complete level */
  clocksToComplete: number;
  /** Base speed tier for this level */
  baseSpeed: SpeedTier;
  /** Which clock types can spawn */
  enabledTypes: ClockType[];
  /** Can spawn from both sides simultaneously */
  bidirectional: boolean;
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1,  spawnInterval: 3000, maxClocks: 2,  clocksToComplete: 10, baseSpeed: 'slow',     enabledTypes: ['standard'],                    bidirectional: false },
  { level: 2,  spawnInterval: 2500, maxClocks: 3,  clocksToComplete: 12, baseSpeed: 'slow',     enabledTypes: ['standard'],                    bidirectional: false },
  { level: 3,  spawnInterval: 2000, maxClocks: 3,  clocksToComplete: 14, baseSpeed: 'medium',   enabledTypes: ['standard', 'fast'],            bidirectional: false },
  { level: 4,  spawnInterval: 2000, maxClocks: 4,  clocksToComplete: 16, baseSpeed: 'medium',   enabledTypes: ['standard', 'fast'],            bidirectional: false },
  { level: 5,  spawnInterval: 1500, maxClocks: 5,  clocksToComplete: 18, baseSpeed: 'medium',   enabledTypes: ['standard', 'fast', 'large'],   bidirectional: false },
  { level: 6,  spawnInterval: 1500, maxClocks: 5,  clocksToComplete: 20, baseSpeed: 'fast',     enabledTypes: ['standard', 'fast', 'large'],   bidirectional: true  },
  { level: 7,  spawnInterval: 1200, maxClocks: 6,  clocksToComplete: 22, baseSpeed: 'fast',     enabledTypes: ['standard', 'fast', 'large'],   bidirectional: true  },
  { level: 8,  spawnInterval: 1000, maxClocks: 7,  clocksToComplete: 24, baseSpeed: 'fast',     enabledTypes: ['standard', 'fast', 'large'],   bidirectional: true  },
  { level: 9,  spawnInterval: 1000, maxClocks: 8,  clocksToComplete: 26, baseSpeed: 'veryFast', enabledTypes: ['standard', 'fast', 'large'],   bidirectional: true  },
  { level: 10, spawnInterval: 800,  maxClocks: 10, clocksToComplete: 30, baseSpeed: 'veryFast', enabledTypes: ['standard', 'fast', 'large'],   bidirectional: true  },
];

// =============================================================================
// Game Rules Configuration
// =============================================================================

export interface GameRulesConfig {
  /** Starting number of lives */
  initialLives: number;
  /** Total number of levels */
  totalLevels: number;
  /** Delay before level starts after transition (ms) */
  levelStartDelay: number;
  /** Duration of level complete screen (ms) */
  levelCompleteDelay: number;
  /** Delay after game ends before showing end screen (ms) */
  gameEndDelay: number;
}

export const RULES_CONFIG: GameRulesConfig = {
  initialLives: 3,
  totalLevels: 10,
  levelStartDelay: 1000,
  levelCompleteDelay: 2000,
  gameEndDelay: 500,
};

// =============================================================================
// Visual Effects Configuration
// =============================================================================

export interface VisualEffectsConfig {
  /** Enable rotating background gears */
  backgroundGears: boolean;
  /** Number of background gears */
  gearCount: number;
  /** Gear rotation speed (degrees per frame) */
  gearRotationSpeed: number;
  /** Enable screen flash on life lost */
  screenFlash: boolean;
  /** Flash duration (ms) */
  flashDuration: number;
  /** Enable particle effects on clock destruction */
  particles: boolean;
  /** Maximum particles per explosion */
  maxParticles: number;
  /** Particle lifetime (ms) */
  particleLifetime: number;
  /** Enable crosshair shoot animation */
  crosshairAnimation: boolean;
}

export const VISUAL_CONFIG: VisualEffectsConfig = {
  backgroundGears: true,
  gearCount: 5,
  gearRotationSpeed: 0.1,
  screenFlash: true,
  flashDuration: 150,
  particles: true,
  maxParticles: 20,
  particleLifetime: 500,
  crosshairAnimation: true,
};

// =============================================================================
// Audio Configuration
// =============================================================================

export interface AudioConfig {
  /** Default music volume (0-1) */
  defaultMusicVolume: number;
  /** Default SFX volume (0-1) */
  defaultSfxVolume: number;
  /** Asset keys for sounds */
  sounds: {
    shoot: string;
    clockHit: string;
    clockEscape: string;
    clockWarning: string;
    lifeLost: string;
    levelComplete: string;
    gameWin: string;
    gameLose: string;
    backgroundMusic: string;
  };
}

export const AUDIO_CONFIG: AudioConfig = {
  defaultMusicVolume: 0.5,
  defaultSfxVolume: 0.7,
  sounds: {
    shoot: 'sfx_shoot',
    clockHit: 'sfx_clock_hit',
    clockEscape: 'sfx_clock_escape',
    clockWarning: 'sfx_clock_warning',
    lifeLost: 'sfx_life_lost',
    levelComplete: 'sfx_level_complete',
    gameWin: 'sfx_game_win',
    gameLose: 'sfx_game_lose',
    backgroundMusic: 'music_background',
  },
};

// =============================================================================
// Theme Colors (Steampunk Aesthetic)
// =============================================================================

export interface ThemeColors {
  /** Primary UI color (bronze) */
  primary: string;
  /** Secondary accent color (brand orange) */
  secondary: string;
  /** Background color (dark) */
  background: string;
  /** Clock enemy color base */
  clockBase: string;
  /** Clock face color */
  clockFace: string;
  /** Crosshair color */
  crosshair: string;
  /** Score text color */
  scoreText: string;
  /** Lives indicator color */
  livesColor: string;
  /** Gear decoration color */
  gearColor: string;
  /** Explosion particle colors */
  explosionColors: string[];
  // Brand colors
  bitcoinOrange: string;
  orangeHover: string;
  purple: string;
  green: string;
  darkBg: string;
  navBg: string;
  white: string;
}

export const THEME: ThemeColors = {
  primary: '#CD7F32',           // Bronze
  secondary: '#f7931a',         // Brand orange
  background: '#1c1917',        // Dark stone
  clockBase: '#8B7355',         // Brass
  clockFace: '#F5F5DC',         // Beige/cream
  crosshair: '#f7931a',         // Brand orange
  scoreText: '#CD7F32',         // Bronze
  livesColor: '#DC143C',        // Crimson (for hearts)
  gearColor: '#4A3728',         // Dark bronze
  explosionColors: ['#CD7F32', '#FFD700', '#FF6B35', '#4A3728'],
  // Full palette (matching terminal-pong)
  bitcoinOrange: '#f7931a',
  orangeHover: '#ffaa33',
  purple: '#8B5CF6',
  green: '#22C55E',
  darkBg: '#1c1917',
  navBg: '#292524',
  white: '#fafaf9',
};

// =============================================================================
// Complete Game Configuration
// =============================================================================

export interface GameConfig {
  canvas: CanvasConfig;
  crosshair: CrosshairConfig;
  clock: ClockConfig;
  levels: LevelConfig[];
  rules: GameRulesConfig;
  visual: VisualEffectsConfig;
  audio: AudioConfig;
  theme: ThemeColors;
}

export const GAME_CONFIG: GameConfig = {
  canvas: CANVAS_CONFIG,
  crosshair: CROSSHAIR_CONFIG,
  clock: CLOCK_CONFIG,
  levels: LEVEL_CONFIGS,
  rules: RULES_CONFIG,
  visual: VISUAL_CONFIG,
  audio: AUDIO_CONFIG,
  theme: THEME,
};
