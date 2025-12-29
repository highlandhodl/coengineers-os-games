/**
 * Time Shooter Game Types
 * Type definitions for the Hodl vs Time shooting game.
 * Based on contracts from specs/003-time-duck-hunt/contracts/
 */

import type { ClockType } from '../config';

// =============================================================================
// Game State Types
// =============================================================================

export type GamePhase =
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'level_complete'
  | 'victory'
  | 'defeat';

export type InputMode = 'mouse' | 'touch';

// =============================================================================
// Entity Interfaces
// =============================================================================

export interface Point {
  x: number;
  y: number;
}

export interface ClockEnemy {
  /** Unique clock ID */
  id: string;
  /** Clock type */
  type: ClockType;
  /** X coordinate (center) */
  x: number;
  /** Y coordinate (center) */
  y: number;
  /** Horizontal velocity (positive = right) */
  velocityX: number;
  /** Current vertical velocity (sine wave) */
  velocityY: number;
  /** Base Y for sine wave calculation */
  baseY: number;
  /** Which edge it spawned from */
  direction: 'left' | 'right';
  /** Collision radius */
  hitboxRadius: number;
  /** Movement speed magnitude */
  speed: number;
  /** Has sine wave motion */
  hasWaveMotion: boolean;
  /** Vertical wave amplitude (pixels) */
  waveAmplitude: number;
  /** Wave frequency */
  waveFrequency: number;
  /** Starting phase offset */
  wavePhase: number;
  /** Points awarded on destruction */
  points: number;
  /** On screen and shootable */
  isActive: boolean;
  /** Has been shot */
  isDestroyed: boolean;
  /** Sprite asset key */
  sprite: string;
  /** The Phaser game object */
  gameObject?: Phaser.GameObjects.Arc;
}

export interface Crosshair {
  /** X coordinate (center) */
  x: number;
  /** Y coordinate (center) */
  y: number;
  /** Hidden on mobile */
  isVisible: boolean;
  /** False during cooldown */
  canShoot: boolean;
  /** Timestamp of last shot */
  lastShotTime: number;
  /** Sprite asset key */
  sprite: string;
  /** Current scale (for animation) */
  scale: number;
}

// =============================================================================
// Game State Interface
// =============================================================================

export interface GameState {
  /** Current phase */
  phase: GamePhase;
  /** Current level (1-10) */
  currentLevel: number;
  /** Progress toward level complete */
  clocksDestroyedThisLevel: number;
  /** All levels combined */
  totalClocksDestroyed: number;
  /** Current score */
  score: number;
  /** Best score this session */
  highScore: number;
  /** Remaining lives (0-3) */
  lives: number;
  /** Track for analytics */
  livesLostThisLevel: number;
  /** Total elapsed time (ms) */
  gameTime: number;
  /** When current level began */
  levelStartTime: number;
  /** For spawn interval tracking */
  lastSpawnTime: number;
  /** Currently on screen */
  activeClocks: ClockEnemy[];
  /** For generating unique IDs */
  clockIdCounter: number;
  /** For cooldown */
  lastShotTime: number;
  /** Total shots this game */
  shotsFired: number;
  /** For accuracy tracking */
  shotsHit: number;
  /** Audio muted state */
  isMuted: boolean;
  /** Music volume (0-1) */
  musicVolume: number;
  /** SFX volume (0-1) */
  sfxVolume: number;
  /** Game result */
  winner: 'player' | 'time' | null;
  /** Level reached (for stats) */
  finalLevel: number;
}

// =============================================================================
// Input State Interface
// =============================================================================

export interface InputState {
  /** Current X position */
  pointerX: number;
  /** Current Y position */
  pointerY: number;
  /** Mouse/touch pressed */
  isPointerDown: boolean;
  /** Set true on click/tap */
  shootRequested: boolean;
  /** ESC key pressed */
  pauseRequested: boolean;
  /** Device type */
  inputMode: InputMode;
  /** Is touch device */
  isTouchDevice: boolean;
  /** Last input timestamp */
  lastInputTime: number;
}

// =============================================================================
// Spawn State Interface
// =============================================================================

export interface SpawnState {
  /** When to spawn next clock */
  nextSpawnTime: number;
  /** Current interval (from level config) */
  spawnInterval: number;
  /** For alternating */
  lastSpawnSide: 'left' | 'right';
  /** Queued types to spawn */
  spawnQueue: ClockType[];
}

// =============================================================================
// Particle Effect Interface
// =============================================================================

export interface ParticleEffect {
  x: number;
  y: number;
  type: 'explosion' | 'miss' | 'levelUp';
  color: string;
  lifetime: number;
  clockType?: ClockType;
}

// =============================================================================
// Event Payloads
// =============================================================================

export interface PhaseChangedPayload {
  phase: GamePhase;
  previousPhase?: GamePhase;
}

export interface ScoreUpdatedPayload {
  score: number;
  pointsAdded: number;
  clockType: ClockType;
}

export interface LivesChangedPayload {
  lives: number;
  previousLives: number;
  reason: 'clock_escaped' | 'game_start';
}

export interface LevelChangedPayload {
  level: number;
  previousLevel?: number;
}

export interface LevelCompletedPayload {
  level: number;
  score: number;
  clocksDestroyed: number;
  accuracy: number;
  timeSpent: number;
}

export interface ClockDestroyedPayload {
  clockType: ClockType;
  points: number;
  x: number;
  y: number;
  totalDestroyed: number;
}

export interface ClockEscapedPayload {
  clockType: ClockType;
  side: 'left' | 'right';
  livesRemaining: number;
}

export interface GameEndedPayload {
  winner: 'player' | 'time';
  score: number;
  levelReached: number;
  totalClocksDestroyed: number;
  accuracy: number;
  gameTime: number;
  isNewHighScore: boolean;
  isNewBestLevel: boolean;
}

export interface NewHighScorePayload {
  score: number;
  previousHighScore: number;
}

export interface NewBestLevelPayload {
  level: number;
  previousBestLevel: number;
}

export interface AudioStateChangedPayload {
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
}

// =============================================================================
// Event Handler Types
// =============================================================================

export type GameEventHandler<T> = (payload: T) => void;

export interface GameEventHandlers {
  onPhaseChanged?: GameEventHandler<PhaseChangedPayload>;
  onScoreUpdated?: GameEventHandler<ScoreUpdatedPayload>;
  onLivesChanged?: GameEventHandler<LivesChangedPayload>;
  onLevelChanged?: GameEventHandler<LevelChangedPayload>;
  onLevelCompleted?: GameEventHandler<LevelCompletedPayload>;
  onClockDestroyed?: GameEventHandler<ClockDestroyedPayload>;
  onClockEscaped?: GameEventHandler<ClockEscapedPayload>;
  onGameEnded?: GameEventHandler<GameEndedPayload>;
  onNewHighScore?: GameEventHandler<NewHighScorePayload>;
  onNewBestLevel?: GameEventHandler<NewBestLevelPayload>;
  onShowPauseMenu?: () => void;
  onAudioStateChanged?: GameEventHandler<AudioStateChangedPayload>;
}

// =============================================================================
// Component Props
// =============================================================================

export interface TimeShooterGameProps {
  /** Callback handlers for game events */
  eventHandlers: GameEventHandlers;
  /** Initial audio settings */
  initialAudioSettings?: {
    isMuted?: boolean;
    musicVolume?: number;
    sfxVolume?: number;
  };
  /** Whether to auto-start the game on mount */
  autoStart?: boolean;
  /** Callback when game is ready to start */
  onReady?: () => void;
  /** Callback to exit to main menu */
  onExitToMenu?: () => void;
}

export interface GameInstanceMethods {
  startGame(): void;
  pauseGame(): void;
  resumeGame(): void;
  restartGame(): void;
  continueToNextLevel(): void;
  toggleMute(): void;
  setVolume(music: number, sfx: number): void;
  destroy(): void;
  isPaused(): boolean;
  getCurrentPhase(): string;
  getCurrentLevel(): number;
  getCurrentScore(): number;
  getRemainingLives(): number;
}

// =============================================================================
// UI State Contract
// =============================================================================

export interface TimeShooterUIState {
  /** Current game phase */
  phase: GamePhase;
  /** Current score */
  score: number;
  /** Remaining lives */
  lives: number;
  /** Current level (1-10) */
  level: number;
  /** Clocks destroyed this level */
  clocksDestroyedThisLevel: number;
  /** Clocks needed to complete level */
  clocksToComplete: number;
  /** Audio muted state */
  isMuted: boolean;
  /** Is game ready to start */
  isReady: boolean;
}

export const INITIAL_UI_STATE: TimeShooterUIState = {
  phase: 'loading',
  score: 0,
  lives: 3,
  level: 1,
  clocksDestroyedThisLevel: 0,
  clocksToComplete: 10,
  isMuted: false,
  isReady: false,
};
