/**
 * Hodl Tetris Game Configuration
 * All configurable parameters for the Tetris game.
 */

import type {
  GridConfig,
  ScoreConfig,
  AudioConfig,
  VisualConfig,
  ThemeColors,
  TetrisConfig,
  TetrominoType,
  ShapeMatrix,
  KickTable,
} from './types';

// Grid Configuration (10x20 standard Tetris)
export const GRID_CONFIG: GridConfig = {
  cols: 10,
  rows: 20,
  cellSize: 24,
};

// Canvas dimensions
export const CANVAS_WIDTH = 420;  // Room for hold + playfield + stats/next
export const CANVAS_HEIGHT = 540; // Taller for 20 rows + UI

// Playfield offset from left edge (tight layout: hold | playfield | stats)
export const PLAYFIELD_X = 70;    // Hold area is ~60px, small gap to playfield
export const PLAYFIELD_Y = 50;

// Score Configuration (standard Tetris guideline)
export const SCORE_CONFIG: ScoreConfig = {
  single: 100,
  double: 300,
  triple: 500,
  tetris: 800,
  softDropPerRow: 1,
  hardDropPerRow: 2,
};

// Speed by level (milliseconds per row drop)
export const SPEED_BY_LEVEL: number[] = [
  800,  // Level 1
  720,  // Level 2
  630,  // Level 3
  550,  // Level 4
  470,  // Level 5
  380,  // Level 6
  300,  // Level 7
  220,  // Level 8
  130,  // Level 9
  100,  // Level 10
  80,   // Level 11
  70,   // Level 12
  60,   // Level 13
  50,   // Level 14
  40,   // Level 15+
];

// Lines needed to level up
export const LINES_PER_LEVEL = 10;

// Lock delay (ms before piece locks after landing)
export const LOCK_DELAY = 500;

// Auto-repeat timing for held keys
export const AUTO_REPEAT_DELAY = 170;
export const AUTO_REPEAT_RATE = 50;

// Audio Configuration
export const AUDIO_CONFIG: AudioConfig = {
  defaultMusicVolume: 0.3,
  defaultSfxVolume: 0.5,
  sounds: {
    move: 'sfx_move',
    rotate: 'sfx_rotate',
    lock: 'sfx_lock',
    lineClear: 'sfx_line_clear',
    tetris: 'sfx_tetris',
    levelUp: 'sfx_level_up',
    gameOver: 'sfx_game_over',
    backgroundMusic: 'music_background',
  },
};

// Visual Configuration
export const VISUAL_CONFIG: VisualConfig = {
  showGrid: true,
  gridOpacity: 0.15,
  showGhostPiece: true,
  ghostOpacity: 0.3,
};

// CoEngineers Theme Colors
export const THEME: ThemeColors = {
  primary: '#f7931a',      // Bitcoin Orange - HODL brand
  secondary: '#8B5CF6',    // Purple - UI accents
  background: '#1c1917',   // Dark stone background
  success: '#22C55E',      // Green - Victory
  danger: '#EF4444',       // Red - Danger
  golden: '#FFD700',       // Gold - Special effects
  text: '#fafaf9',         // Light text
  textMuted: '#a8a29e',    // Muted text
  grid: '#44403c',         // Subtle grid lines
};

// Tetromino Colors (standard Tetris colors)
export const TETROMINO_COLORS: Record<TetrominoType, string> = {
  I: '#00FFFF',  // Cyan
  O: '#FFFF00',  // Yellow
  T: '#800080',  // Purple
  S: '#00FF00',  // Green
  Z: '#FF0000',  // Red
  J: '#0000FF',  // Blue
  L: '#FFA500',  // Orange (matches HODL brand)
};

// Tetromino Shapes (4x4 matrices, all rotation states)
// Index [0][0] is top-left, row-major order
export const TETROMINO_SHAPES: Record<TetrominoType, ShapeMatrix[]> = {
  I: [
    // Rotation 0
    [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],
    // Rotation R (90 CW)
    [[0,0,1,0], [0,0,1,0], [0,0,1,0], [0,0,1,0]],
    // Rotation 2 (180)
    [[0,0,0,0], [0,0,0,0], [1,1,1,1], [0,0,0,0]],
    // Rotation L (270 CW / 90 CCW)
    [[0,1,0,0], [0,1,0,0], [0,1,0,0], [0,1,0,0]],
  ],
  O: [
    // O piece is symmetric, same for all rotations
    [[0,1,1,0], [0,1,1,0], [0,0,0,0], [0,0,0,0]],
    [[0,1,1,0], [0,1,1,0], [0,0,0,0], [0,0,0,0]],
    [[0,1,1,0], [0,1,1,0], [0,0,0,0], [0,0,0,0]],
    [[0,1,1,0], [0,1,1,0], [0,0,0,0], [0,0,0,0]],
  ],
  T: [
    // Rotation 0
    [[0,1,0,0], [1,1,1,0], [0,0,0,0], [0,0,0,0]],
    // Rotation R
    [[0,1,0,0], [0,1,1,0], [0,1,0,0], [0,0,0,0]],
    // Rotation 2
    [[0,0,0,0], [1,1,1,0], [0,1,0,0], [0,0,0,0]],
    // Rotation L
    [[0,1,0,0], [1,1,0,0], [0,1,0,0], [0,0,0,0]],
  ],
  S: [
    // Rotation 0
    [[0,1,1,0], [1,1,0,0], [0,0,0,0], [0,0,0,0]],
    // Rotation R
    [[0,1,0,0], [0,1,1,0], [0,0,1,0], [0,0,0,0]],
    // Rotation 2
    [[0,0,0,0], [0,1,1,0], [1,1,0,0], [0,0,0,0]],
    // Rotation L
    [[1,0,0,0], [1,1,0,0], [0,1,0,0], [0,0,0,0]],
  ],
  Z: [
    // Rotation 0
    [[1,1,0,0], [0,1,1,0], [0,0,0,0], [0,0,0,0]],
    // Rotation R
    [[0,0,1,0], [0,1,1,0], [0,1,0,0], [0,0,0,0]],
    // Rotation 2
    [[0,0,0,0], [1,1,0,0], [0,1,1,0], [0,0,0,0]],
    // Rotation L
    [[0,1,0,0], [1,1,0,0], [1,0,0,0], [0,0,0,0]],
  ],
  J: [
    // Rotation 0
    [[1,0,0,0], [1,1,1,0], [0,0,0,0], [0,0,0,0]],
    // Rotation R
    [[0,1,1,0], [0,1,0,0], [0,1,0,0], [0,0,0,0]],
    // Rotation 2
    [[0,0,0,0], [1,1,1,0], [0,0,1,0], [0,0,0,0]],
    // Rotation L
    [[0,1,0,0], [0,1,0,0], [1,1,0,0], [0,0,0,0]],
  ],
  L: [
    // Rotation 0
    [[0,0,1,0], [1,1,1,0], [0,0,0,0], [0,0,0,0]],
    // Rotation R
    [[0,1,0,0], [0,1,0,0], [0,1,1,0], [0,0,0,0]],
    // Rotation 2
    [[0,0,0,0], [1,1,1,0], [1,0,0,0], [0,0,0,0]],
    // Rotation L
    [[1,1,0,0], [0,1,0,0], [0,1,0,0], [0,0,0,0]],
  ],
};

// SRS Wall Kick Data
// J, L, S, T, Z pieces share kick data
export const JLSTZ_KICKS: KickTable = {
  '0->R': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  'R->2': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '2->L': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  'L->0': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  // Counter-clockwise (reverse)
  'R->0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2->R': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  'L->2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0->L': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

// I piece has unique kick data
export const I_KICKS: KickTable = {
  '0->R': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
  'R->2': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
  '2->L': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
  'L->0': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
  // Counter-clockwise
  'R->0': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
  '2->R': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
  'L->2': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
  '0->L': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
};

// O piece does not kick
export const O_KICKS: KickTable = {
  '0->R': [[0, 0]], '0->L': [[0, 0]],
  'R->2': [[0, 0]], 'R->0': [[0, 0]],
  '2->L': [[0, 0]], '2->R': [[0, 0]],
  'L->0': [[0, 0]], 'L->2': [[0, 0]],
};

// Combined game config export
export const GAME_CONFIG: TetrisConfig = {
  grid: GRID_CONFIG,
  score: SCORE_CONFIG,
  speedByLevel: SPEED_BY_LEVEL,
  linesPerLevel: LINES_PER_LEVEL,
  lockDelay: LOCK_DELAY,
  autoRepeatDelay: AUTO_REPEAT_DELAY,
  autoRepeatRate: AUTO_REPEAT_RATE,
  audio: AUDIO_CONFIG,
  visual: VISUAL_CONFIG,
  theme: THEME,
};

// Helper function to get current speed based on level
export function getSpeedForLevel(level: number): number {
  const index = Math.min(level - 1, SPEED_BY_LEVEL.length - 1);
  return SPEED_BY_LEVEL[Math.max(0, index)];
}

// Helper function to get kick table for piece type
export function getKickTable(type: TetrominoType): KickTable {
  if (type === 'I') return I_KICKS;
  if (type === 'O') return O_KICKS;
  return JLSTZ_KICKS;
}

// Helper function to get shape for piece
export function getShape(type: TetrominoType, rotation: number): ShapeMatrix {
  const shapes = TETROMINO_SHAPES[type];
  return shapes[rotation % shapes.length];
}

// Helper function to get spawn position for piece
export function getSpawnPosition(): { x: number; y: number } {
  return { x: 3, y: 0 }; // Spawn at column 3 (centered for most pieces)
}

// Helper to convert grid position to pixel position
export function gridToPixel(gridX: number, gridY: number): { x: number; y: number } {
  return {
    x: PLAYFIELD_X + gridX * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2,
    y: PLAYFIELD_Y + gridY * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2,
  };
}

// localStorage key for persistence
export const STORAGE_KEY = 'coengineers_hodl_tetris_progress';

// Default progress
export const DEFAULT_PROGRESS = {
  highScore: 0,
  highestLevel: 1,
  totalLinesCleared: 0,
  gamesPlayed: 0,
  totalTetrises: 0,
};
