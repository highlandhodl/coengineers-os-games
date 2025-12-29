/**
 * Terminal Pong Game Types
 * Type definitions for the Hodl vs The Terminal Pong game.
 */

// =============================================================================
// Game State Types
// =============================================================================

export type GamePhase =
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'point_scored'
  | 'victory'
  | 'defeat';

export type PowerUpType = 'speed_boost' | 'size_increase' | 'slow_ball';

export type ScoringPlayer = 'player' | 'opponent';

// =============================================================================
// Entity Interfaces
// =============================================================================

export interface Point {
  x: number;
  y: number;
}

export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  velocityY: number;
  side: 'left' | 'right';
  isPlayer: boolean;
  glowColor?: string;
}

export interface Ball {
  x: number;
  y: number;
  radius: number;
  velocityX: number;
  velocityY: number;
  speed: number;
  speedMultiplier: number;
  isActive: boolean;
  trailPositions: Point[];
}

export interface PowerUp {
  x: number;
  y: number;
  type: PowerUpType;
  radius: number;
  isActive: boolean;
  color: string;
}

export interface ActivePowerUp {
  type: PowerUpType;
  remainingTime: number;
  startTime: number;
}

// =============================================================================
// Game State Interface
// =============================================================================

export interface GameState {
  phase: GamePhase;
  playerScore: number;
  opponentScore: number;
  gameTime: number;
  lastPointTime: number;
  activePowerUp: ActivePowerUp | null;
  nextPowerUpSpawnTime: number;
  currentPowerUp: PowerUp | null;
  rallyHits: number;
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
  winner: ScoringPlayer | null;
}

// =============================================================================
// AI State Interface
// =============================================================================

export interface AIState {
  targetY: number;
  lastPredictionTime: number;
  reactionDelay: number;
  errorOffset: number;
  difficultyLevel: number;
  missChance: number;
}

// =============================================================================
// Input State Interface
// =============================================================================

export type InputMode = 'keyboard' | 'mouse' | 'touch';

export interface InputState {
  upPressed: boolean;
  downPressed: boolean;
  isTouching: boolean;
  touchY: number;
  pausePressed: boolean;
  selectPressed: boolean;
  inputMode: InputMode;
  lastInputTime: number;
}

// =============================================================================
// Event Payloads (from contracts)
// =============================================================================

export interface PhaseChangedPayload {
  phase: GamePhase;
  previousPhase?: GamePhase;
}

export interface ScoreUpdatedPayload {
  playerScore: number;
  opponentScore: number;
  scoringPlayer: ScoringPlayer;
}

export interface PowerUpActivatedPayload {
  type: PowerUpType;
  duration: number;
}

export interface PowerUpExpiredPayload {
  type: PowerUpType;
}

export interface GameEndedPayload {
  winner: ScoringPlayer;
  playerScore: number;
  opponentScore: number;
  gameTime: number;
  isNewHighScore: boolean;
}

export interface AudioStatePayload {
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
  onPowerUpActivated?: GameEventHandler<PowerUpActivatedPayload>;
  onPowerUpExpired?: GameEventHandler<PowerUpExpiredPayload>;
  onGameEnded?: GameEventHandler<GameEndedPayload>;
  onNewHighScore?: GameEventHandler<{ score: number; previousHighScore: number }>;
  onShowPauseMenu?: () => void;
  onAudioStateChanged?: GameEventHandler<AudioStatePayload>;
}

// =============================================================================
// Component Props
// =============================================================================

export interface TerminalPongGameProps {
  eventHandlers: GameEventHandlers;
  initialAudioSettings?: {
    isMuted?: boolean;
    musicVolume?: number;
    sfxVolume?: number;
  };
  autoStart?: boolean;
  onReady?: () => void;
  onExitToMenu?: () => void;
}

export interface GameInstanceMethods {
  startGame(): void;
  pauseGame(): void;
  resumeGame(): void;
  restartGame(): void;
  toggleMute(): void;
  setVolume(music: number, sfx: number): void;
  destroy(): void;
  isPaused(): boolean;
  getCurrentPhase(): GamePhase;
}
