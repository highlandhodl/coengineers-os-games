/**
 * Terminal Pong Game Configuration
 * All configurable parameters for the game.
 */

import type { PowerUpType } from './types';

// =============================================================================
// Canvas Configuration
// =============================================================================

export interface CanvasConfig {
  width: number;
  height: number;
  backgroundColor: string;
}

export const CANVAS_CONFIG: CanvasConfig = {
  width: 800,
  height: 600,
  backgroundColor: '#000000',
};

// =============================================================================
// Paddle Configuration
// =============================================================================

export interface PaddleConfig {
  width: number;
  height: number;
  speed: number;
  speedBoosted: number;
  heightBoosted: number;
  marginFromEdge: number;
}

export const PADDLE_CONFIG: PaddleConfig = {
  width: 15,
  height: 100,
  speed: 8,
  speedBoosted: 12,
  heightBoosted: 150,
  marginFromEdge: 30,
};

// =============================================================================
// Ball Configuration
// =============================================================================

export interface BallConfig {
  diameter: number;
  speedInitial: number;
  speedMax: number;
  speedIncrement: number;
  slowMultiplier: number;
  trailLength: number;
}

export const BALL_CONFIG: BallConfig = {
  diameter: 15,
  speedInitial: 5,
  speedMax: 10,
  speedIncrement: 0.15,
  slowMultiplier: 0.7,
  trailLength: 5,
};

// =============================================================================
// Power-Up Configuration
// =============================================================================

export interface PowerUpConfig {
  spawnIntervalMin: number;
  spawnIntervalMax: number;
  duration: number;
  radius: number;
  colors: Record<PowerUpType, string>;
  spawnZoneWidth: number;
  spawnZoneHeight: number;
}

export const POWERUP_CONFIG: PowerUpConfig = {
  spawnIntervalMin: 10000,
  spawnIntervalMax: 15000,
  duration: 5000,
  radius: 20,
  colors: {
    speed_boost: '#f7931a',
    size_increase: '#22C55E',
    slow_ball: '#3B82F6',
  },
  spawnZoneWidth: 0.3,
  spawnZoneHeight: 0.6,
};

// =============================================================================
// AI Configuration
// =============================================================================

export interface AIConfig {
  reactionDelayMin: number;
  reactionDelayMax: number;
  speedCap: number;
  errorMarginMin: number;
  errorMarginMax: number;
  missChance: number;
  predictionUpdateInterval: number;
}

export const AI_CONFIG: AIConfig = {
  reactionDelayMin: 250,      // Slower reactions
  reactionDelayMax: 500,
  speedCap: 5,                // Slower movement
  errorMarginMin: 20,         // Less accurate
  errorMarginMax: 60,
  missChance: 0.15,           // Misses more often (15%)
  predictionUpdateInterval: 200,
};

// =============================================================================
// Game Rules Configuration
// =============================================================================

export interface GameRulesConfig {
  winningScore: number;
  scoreResetDelay: number;
  gameEndDelay: number;
}

export const RULES_CONFIG: GameRulesConfig = {
  winningScore: 5,
  scoreResetDelay: 1000,
  gameEndDelay: 500,
};

// =============================================================================
// Visual Effects Configuration
// =============================================================================

export interface VisualEffectsConfig {
  crtScanlines: boolean;
  scanlineOpacity: number;
  screenShake: boolean;
  shakeIntensity: number;
  shakeDuration: number;
  particles: boolean;
  maxParticles: number;
  ballTrail: boolean;
  paddleGlow: boolean;
  codeRain: boolean;
}

export const VISUAL_CONFIG: VisualEffectsConfig = {
  crtScanlines: true,
  scanlineOpacity: 0.08,
  screenShake: true,
  shakeIntensity: 10,
  shakeDuration: 200,
  particles: true,
  maxParticles: 50,
  ballTrail: true,
  paddleGlow: true,
  codeRain: true,
};

// =============================================================================
// Audio Configuration
// =============================================================================

export interface AudioConfig {
  defaultMusicVolume: number;
  defaultSfxVolume: number;
  sounds: {
    paddleHit: string;
    wallBounce: string;
    playerScore: string;
    opponentScore: string;
    powerUpCollect: string;
    powerUpExpire: string;
    gameWin: string;
    gameLose: string;
    backgroundMusic: string;
  };
}

export const AUDIO_CONFIG: AudioConfig = {
  defaultMusicVolume: 0.5,
  defaultSfxVolume: 0.7,
  sounds: {
    paddleHit: 'sfx_paddle_hit',
    wallBounce: 'sfx_wall_bounce',
    playerScore: 'sfx_player_score',
    opponentScore: 'sfx_opponent_score',
    powerUpCollect: 'sfx_powerup_collect',
    powerUpExpire: 'sfx_powerup_expire',
    gameWin: 'sfx_game_win',
    gameLose: 'sfx_game_lose',
    backgroundMusic: 'music_background',
  },
};

// =============================================================================
// Theme Colors - Based on CoEngineers Style Guide
// =============================================================================

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  playerPaddle: string;
  aiPaddle: string;
  ball: string;
  scoreText: string;
  powerUpIndicator: string;
  // Brand colors from style guide
  bitcoinOrange: string;
  orangeHover: string;
  purple: string;
  green: string;
  darkBg: string;
  navBg: string;
  white: string;
}

export const THEME: ThemeColors = {
  // Primary brand colors
  primary: '#f7931a',           // bitcoin_orange
  secondary: '#8B5CF6',         // purple
  background: '#1c1917',        // dark_bg
  // Game elements
  playerPaddle: '#f7931a',      // bitcoin_orange for Hodl
  aiPaddle: '#8B5CF6',          // purple for Terminal
  ball: '#f7931a',              // bitcoin_orange glow
  scoreText: '#fafaf9',         // white
  powerUpIndicator: '#fafaf9',  // white
  // Full palette
  bitcoinOrange: '#f7931a',
  orangeHover: '#ffaa33',
  purple: '#8B5CF6',
  green: '#22C55E',
  darkBg: '#1c1917',
  navBg: '#292524',
  white: '#fafaf9',
};

// Keep TERMINAL_THEME as alias for compatibility
export const TERMINAL_THEME = THEME;

// =============================================================================
// Complete Game Configuration
// =============================================================================

export interface GameConfig {
  canvas: CanvasConfig;
  paddle: PaddleConfig;
  ball: BallConfig;
  powerUp: PowerUpConfig;
  ai: AIConfig;
  rules: GameRulesConfig;
  visual: VisualEffectsConfig;
  audio: AudioConfig;
  theme: ThemeColors;
}

export const GAME_CONFIG: GameConfig = {
  canvas: CANVAS_CONFIG,
  paddle: PADDLE_CONFIG,
  ball: BALL_CONFIG,
  powerUp: POWERUP_CONFIG,
  ai: AI_CONFIG,
  rules: RULES_CONFIG,
  visual: VISUAL_CONFIG,
  audio: AUDIO_CONFIG,
  theme: TERMINAL_THEME,
};
