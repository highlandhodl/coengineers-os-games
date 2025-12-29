/**
 * Hodl Snake Game Configuration
 * All configurable parameters for the snake game.
 */

import type {
  GridConfig,
  SnakeConfig,
  SpeedConfig,
  WinConfig,
  ScoreConfig,
  GoldenPromptConfig,
  AudioConfig,
  VisualConfig,
  ThemeColors,
  GameConfig,
} from './types';

// Grid Configuration
export const GRID_CONFIG: GridConfig = {
  cols: 20,
  rows: 15,
  cellSize: 30,
};

// Canvas dimensions derived from grid
export const CANVAS_WIDTH = GRID_CONFIG.cols * GRID_CONFIG.cellSize; // 600
export const CANVAS_HEIGHT = GRID_CONFIG.rows * GRID_CONFIG.cellSize; // 450

// Snake Configuration
export const SNAKE_CONFIG: SnakeConfig = {
  startingLength: 3,
  targetLength: 20,
  startingPosition: { x: 10, y: 7 }, // Center of grid
  startingDirection: 'RIGHT',
};

// Speed Configuration (milliseconds per grid move)
export const SPEED_CONFIG: SpeedConfig = {
  tiers: [150, 130, 110, 90, 75],
  promptsPerTier: 5,
};

// Win Conditions
export const WIN_CONFIG: WinConfig = {
  targetLength: 20,
  targetTime: 180000, // 3 minutes
};

// Scoring
export const SCORE_CONFIG: ScoreConfig = {
  standardPromptPoints: 100,
  goldenPromptPoints: 500,
};

// Golden Prompt Timing
export const GOLDEN_PROMPT_CONFIG: GoldenPromptConfig = {
  spawnInterval: 30000, // 30 seconds
  lifetime: 10000, // 10 seconds
};

// Audio Configuration
export const AUDIO_CONFIG: AudioConfig = {
  defaultMusicVolume: 0.3,
  defaultSfxVolume: 0.5,
  sounds: {
    promptCollect: 'sfx_prompt_collect',
    goldenCollect: 'sfx_golden_collect',
    speedIncrease: 'sfx_speed_increase',
    death: 'sfx_death',
    victory: 'sfx_victory',
    backgroundMusic: 'music_background',
  },
};

// Visual Configuration
export const VISUAL_CONFIG: VisualConfig = {
  showGrid: true,
  gridOpacity: 0.15,
  particles: true,
  maxParticles: 12,
  screenShake: true,
  shakeIntensity: 8,
  shakeDuration: 200,
};

// CoEngineers Theme Colors
export const THEME: ThemeColors = {
  primary: '#f7931a',      // Bitcoin Orange - Hodl/player
  secondary: '#8B5CF6',    // Purple - UI accents
  background: '#1c1917',   // Dark stone background
  success: '#22C55E',      // Green - Victory
  danger: '#EF4444',       // Red - Death/danger
  golden: '#FFD700',       // Gold - Golden prompts
  text: '#fafaf9',         // Light text
  textMuted: '#a8a29e',    // Muted text
  grid: '#44403c',         // Subtle grid lines
};

// Hodl Sprite Keys (loaded in BootScene)
export const HODL_SPRITE_KEYS = {
  idle: 'hodl_idle',
  idle2: 'hodl_idle2',
  walk1: 'hodl_walk1',
  walk2: 'hodl_walk2',
  walk3: 'hodl_walk3',
  walk4: 'hodl_walk4',
  attack: 'hodl_attack',
  death: 'hodl_death',
};

// Prompt Sprite Keys (loaded in BootScene)
export const PROMPT_SPRITE_KEYS = {
  idle: ['prompt_idle1', 'prompt_idle2', 'prompt_idle3', 'prompt_idle4'],
  sparkle: ['prompt_sparkle1', 'prompt_sparkle2', 'prompt_sparkle3', 'prompt_sparkle4'],
  glow: ['prompt_glow1', 'prompt_glow2', 'prompt_glow3', 'prompt_glow4'],
  burst: ['prompt_burst1', 'prompt_burst2', 'prompt_burst4'],
};

// Milestone lengths for notifications
export const MILESTONE_LENGTHS = [10, 15, 20];

// Direction vectors for movement
export const DIRECTION_VECTORS: Record<string, { x: number; y: number }> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

// Opposite directions (for preventing 180° turns)
export const OPPOSITE_DIRECTIONS: Record<string, string> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

// Combined game config export
export const GAME_CONFIG: GameConfig = {
  grid: GRID_CONFIG,
  snake: SNAKE_CONFIG,
  speed: SPEED_CONFIG,
  win: WIN_CONFIG,
  score: SCORE_CONFIG,
  goldenPrompt: GOLDEN_PROMPT_CONFIG,
  audio: AUDIO_CONFIG,
  visual: VISUAL_CONFIG,
  theme: THEME,
};

// Helper function to get current speed based on prompts collected
export function getCurrentSpeed(promptsCollected: number): number {
  const tierIndex = Math.min(
    Math.floor(promptsCollected / SPEED_CONFIG.promptsPerTier),
    SPEED_CONFIG.tiers.length - 1
  );
  return SPEED_CONFIG.tiers[tierIndex];
}

// Helper function to convert grid position to pixel position
export function gridToPixel(gridPos: number): number {
  return gridPos * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2;
}

// Helper function to check if direction change is valid (not 180°)
export function isValidDirectionChange(current: string, next: string): boolean {
  return OPPOSITE_DIRECTIONS[current] !== next;
}
