/**
 * Hodl Tetris Game Type Definitions
 * Types for the Tetris-style block stacking game.
 */

// Tetromino Types
export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

// Game Phase
export type GamePhase =
  | 'ready'
  | 'playing'
  | 'paused'
  | 'clearing'
  | 'gameover';

// Input Mode
export type InputMode = 'keyboard' | 'touch';

// Rotation State (0-3)
export type RotationState = 0 | 1 | 2 | 3;

// Rotation Direction Key for SRS
export type RotationKey =
  | '0->R' | 'R->2' | '2->L' | 'L->0'
  | 'R->0' | '2->R' | 'L->2' | '0->L';

// Shape Matrix (4x4 grid where 1 = filled block)
export type ShapeMatrix = number[][];

// Kick Offset [dx, dy]
export type KickOffset = [number, number];

// Kick Table for SRS
export type KickTable = Record<RotationKey, KickOffset[]>;

// Tetromino Interface
export interface Tetromino {
  type: TetrominoType;
  rotation: RotationState;
  position: {
    x: number;
    y: number;
  };
  color: string;
}

// Playfield Cell
export interface PlayfieldCell {
  filled: boolean;
  color: string | null;
}

// 20 rows x 10 columns playfield
export type Playfield = PlayfieldCell[][];

// Game State
export interface HodlTetrisGameState {
  phase: GamePhase;
  score: number;
  level: number;
  linesCleared: number;
  playfield: Playfield;
  currentPiece: Tetromino | null;
  nextPiece: Tetromino | null;
  heldPiece: Tetromino | null;
  holdUsedThisTurn: boolean;
  dropTimer: number;
  dropSpeed: number;
  isMuted: boolean;
}

// Input State
export interface InputState {
  left: boolean;
  right: boolean;
  softDrop: boolean;
  hardDrop: boolean;
  rotateClockwise: boolean;
  rotateCounterClockwise: boolean;
  hold: boolean;
  pause: boolean;
  inputMode: InputMode;
  swipeStart: { x: number; y: number } | null;
}

// Grid Configuration
export interface GridConfig {
  cols: number;
  rows: number;
  cellSize: number;
}

// Score Configuration
export interface ScoreConfig {
  single: number;
  double: number;
  triple: number;
  tetris: number;
  softDropPerRow: number;
  hardDropPerRow: number;
}

// Audio Configuration
export interface AudioConfig {
  defaultMusicVolume: number;
  defaultSfxVolume: number;
  sounds: {
    move: string;
    rotate: string;
    lock: string;
    lineClear: string;
    tetris: string;
    levelUp: string;
    gameOver: string;
    backgroundMusic: string;
  };
}

// Visual Configuration
export interface VisualConfig {
  showGrid: boolean;
  gridOpacity: number;
  showGhostPiece: boolean;
  ghostOpacity: number;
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
export interface TetrisConfig {
  grid: GridConfig;
  score: ScoreConfig;
  speedByLevel: number[];
  linesPerLevel: number;
  lockDelay: number;
  autoRepeatDelay: number;
  autoRepeatRate: number;
  audio: AudioConfig;
  visual: VisualConfig;
  theme: ThemeColors;
}

// Event Payloads
export interface ScoreUpdatedPayload {
  score: number;
  linesCleared: number;
  level: number;
}

export interface LinesClearedPayload {
  count: number;
  isTetris: boolean;
}

export interface GameEndedPayload {
  finalScore: number;
  linesCleared: number;
  level: number;
  isNewHighScore: boolean;
}

export interface PhaseChangedPayload {
  phase: GamePhase;
}

// Event Handlers Interface (React <-> Phaser Communication)
export interface GameEventHandlers {
  onScoreUpdated?: (payload: ScoreUpdatedPayload) => void;
  onLinesCleared?: (payload: LinesClearedPayload) => void;
  onGameEnded?: (payload: GameEndedPayload) => void;
  onPhaseChanged?: (payload: PhaseChangedPayload) => void;
  onShowPauseMenu?: () => void;
}

// React Component Props
export interface HodlTetrisGameProps {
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
  score: number;
  linesCleared: number;
  level: number;
  highScore: number;
  isNewHighScore: boolean;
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
export interface HodlTetrisProgress {
  highScore: number;
  highestLevel: number;
  totalLinesCleared: number;
  gamesPlayed: number;
  totalTetrises: number;
}
