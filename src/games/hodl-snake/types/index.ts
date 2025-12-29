/**
 * Hodl Snake Game Type Definitions
 * Types for the snake-style collection game.
 */

// Direction and Phase Types
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type GamePhase =
  | 'ready'
  | 'playing'
  | 'paused'
  | 'victory'
  | 'defeat';

export type PromptType = 'standard' | 'golden';

export type WinCondition = 'length' | 'time';

// Snake Segment Interface
export interface SnakeSegment {
  gridX: number;
  gridY: number;
  role: 'head' | 'body' | 'tail';
  sprite?: Phaser.GameObjects.Sprite | Phaser.GameObjects.Rectangle;
}

// Prompt Collectible Interface
export interface PromptCollectible {
  gridX: number;
  gridY: number;
  type: PromptType;
  symbolType: number; // 0-5: { }, < >, >_, #, 01, [ ]
  spawnTime: number;
  sprite?: Phaser.GameObjects.Sprite;
}

// Grid Configuration
export interface GridConfig {
  cols: number;
  rows: number;
  cellSize: number;
}

// Snake Configuration
export interface SnakeConfig {
  startingLength: number;
  targetLength: number;
  startingPosition: { x: number; y: number };
  startingDirection: Direction;
}

// Speed Configuration
export interface SpeedConfig {
  tiers: number[];
  promptsPerTier: number;
}

// Win Conditions Configuration
export interface WinConfig {
  targetLength: number;
  targetTime: number;
}

// Scoring Configuration
export interface ScoreConfig {
  standardPromptPoints: number;
  goldenPromptPoints: number;
}

// Golden Prompt Configuration
export interface GoldenPromptConfig {
  spawnInterval: number;
  lifetime: number;
}

// Audio Configuration
export interface AudioConfig {
  defaultMusicVolume: number;
  defaultSfxVolume: number;
  sounds: {
    promptCollect: string;
    goldenCollect: string;
    speedIncrease: string;
    death: string;
    victory: string;
    backgroundMusic: string;
  };
}

// Visual Configuration
export interface VisualConfig {
  showGrid: boolean;
  gridOpacity: number;
  particles: boolean;
  maxParticles: number;
  screenShake: boolean;
  shakeIntensity: number;
  shakeDuration: number;
}

// Theme Colors
export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  success: string;
  danger: string;
  golden: string;
  text: string;
  textMuted: string;
  grid: string;
}

// Complete Game Configuration
export interface GameConfig {
  grid: GridConfig;
  snake: SnakeConfig;
  speed: SpeedConfig;
  win: WinConfig;
  score: ScoreConfig;
  goldenPrompt: GoldenPromptConfig;
  audio: AudioConfig;
  visual: VisualConfig;
  theme: ThemeColors;
}

// Game State Interface
export interface HodlSnakeGameState {
  phase: GamePhase;
  score: number;
  highScore: number;
  length: number;
  bestLength: number;
  elapsedTime: number;
  promptsCollected: number;
  speedTier: number;
  currentDirection: Direction;
  isPaused: boolean;
  winCondition: WinCondition | null;
  isMuted: boolean;
}

// Event Payloads
export interface PhaseChangeEvent {
  phase: GamePhase;
  previousPhase?: GamePhase;
}

export interface ScoreUpdateEvent {
  score: number;
  pointsAdded: number;
  promptType: PromptType;
}

export interface LengthUpdateEvent {
  length: number;
  previousLength: number;
  promptType: PromptType;
}

export interface SpeedChangeEvent {
  speedTier: number;
  previousTier: number;
  moveInterval: number;
}

export interface PromptCollectedEvent {
  type: PromptType;
  points: number;
  x: number;
  y: number;
  newLength: number;
}

export interface MilestoneReachedEvent {
  length: number;
  message: string;
}

export interface GameEndedEvent {
  outcome: 'victory' | 'defeat';
  winCondition?: WinCondition;
  finalScore: number;
  finalLength: number;
  timeSurvived: number;
  promptsCollected: number;
  isNewHighScore: boolean;
  isNewBestLength: boolean;
}

// Event Handlers Interface (React ↔ Phaser Communication)
export interface GameEventHandlers {
  onPhaseChanged?: (event: PhaseChangeEvent) => void;
  onScoreUpdated?: (event: ScoreUpdateEvent) => void;
  onLengthUpdated?: (event: LengthUpdateEvent) => void;
  onSpeedChanged?: (event: SpeedChangeEvent) => void;
  onPromptCollected?: (event: PromptCollectedEvent) => void;
  onMilestoneReached?: (event: MilestoneReachedEvent) => void;
  onGameEnded?: (event: GameEndedEvent) => void;
  onShowPauseMenu?: () => void;
}

// React Component Props
export interface HodlSnakeGameProps {
  eventHandlers: GameEventHandlers;
  initialAudioSettings?: {
    isMuted?: boolean;
    musicVolume?: number;
    sfxVolume?: number;
  };
  onReady?: () => void;
  onExitToMenu?: () => void;
}

export interface GameContainerProps {
  onExitToMenu: () => void;
}

export interface EndScreenProps {
  outcome: 'victory' | 'defeat';
  winCondition?: WinCondition;
  score: number;
  length: number;
  timeSurvived: number;
  promptsCollected: number;
  highScore: number;
  isNewHighScore: boolean;
  isNewBestLength: boolean;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
  onToggleMute: () => void;
  isMuted: boolean;
}

// Persistence Types
export interface HodlSnakeProgress {
  highScore: number;
  bestLength: number;
  gamesPlayed: number;
  gamesWon: number;
  lastPlayed?: number;
}

// Sprite Configuration
export const HODL_SPRITES = {
  idle: 'hodl_idle',
  idle2: 'hodl_idle2',
  walk: ['hodl_walk1', 'hodl_walk2', 'hodl_walk3', 'hodl_walk4'],
  attack: 'hodl_attack',
  death: 'hodl_death',
};

export const PROMPT_SPRITES = {
  idle: ['prompt_idle1', 'prompt_idle2', 'prompt_idle3', 'prompt_idle4'],
  sparkle: ['prompt_sparkle1', 'prompt_sparkle2', 'prompt_sparkle3', 'prompt_sparkle4'],
  glow: ['prompt_glow1', 'prompt_glow2', 'prompt_glow3', 'prompt_glow4'],
  burst: ['prompt_burst1', 'prompt_burst2', 'prompt_burst4'],
};
