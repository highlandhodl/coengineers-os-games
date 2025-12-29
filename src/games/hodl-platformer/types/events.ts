/**
 * Event Type Definitions for Hodl's Ultimate Challenge
 * Events for communication between Phaser scenes and React.
 */

import type { PowerUpType, BossState } from './entities';

// Game phases
export type GamePhase =
  | 'loading'
  | 'ready'           // Pre-game
  | 'playing'
  | 'paused'
  | 'dying'           // Transitioning to respawn/game_over
  | 'level_complete'
  | 'boss_intro'
  | 'boss_fight'
  | 'victory'
  | 'game_over';

// Phase change event
export interface PhaseChangeEvent {
  phase: GamePhase;
  previousPhase?: GamePhase;
}

// Health change event
export interface HealthChangeEvent {
  health: number;
  previousHealth: number;
  maxHealth: number;
}

// Score change event
export interface ScoreChangeEvent {
  score: number;
  pointsAdded: number;
  reason: 'token' | 'enemy' | 'time_bonus' | 'collection_bonus' | 'lives_bonus';
}

// Level progress event
export interface LevelProgressEvent {
  currentLevel: number;
  levelName: string;
  tokensCollected: number;
  totalTokens: number;
}

// Checkpoint event
export interface CheckpointEvent {
  checkpointId: string;
  levelId: number;
  position: { x: number; y: number };
}

// Power-up event
export interface PowerUpEvent {
  type: PowerUpType;
  duration: number;
  remaining?: number;
}

// Boss event
export interface BossEvent {
  state: BossState;
  health: number;
  maxHealth: number;
}

// Level complete event
export interface LevelCompleteEvent {
  levelId: number;
  score: number;
  tokensCollected: number;
  totalTokens: number;
  timeElapsed: number;
  targetTime: number;
  livesRemaining: number;
  timeBonus: number;
  collectionBonus: number;
  isNewHighScore: boolean;
}

// Victory event
export interface VictoryEvent {
  finalScore: number;
  totalTime: number;
  livesRemaining: number;
  totalTokensCollected: number;
  isNewHighScore: boolean;
  isNewBestTime: boolean;
}

// Game over event
export interface GameOverEvent {
  levelReached: number;
  score: number;
  totalTime: number;
}

// All game events
export type GameEvent =
  | { type: 'GAME_READY' }
  | { type: 'GAME_STARTED' }
  | { type: 'GAME_PAUSED' }
  | { type: 'GAME_RESUMED' }
  | { type: 'PHASE_CHANGED'; payload: PhaseChangeEvent }
  | { type: 'HEALTH_CHANGED'; payload: HealthChangeEvent }
  | { type: 'SCORE_CHANGED'; payload: ScoreChangeEvent }
  | { type: 'LEVEL_PROGRESS'; payload: LevelProgressEvent }
  | { type: 'CHECKPOINT_ACTIVATED'; payload: CheckpointEvent }
  | { type: 'POWERUP_COLLECTED'; payload: PowerUpEvent }
  | { type: 'POWERUP_EXPIRED' }
  | { type: 'POWERUP_TICK'; payload: { remaining: number } }
  | { type: 'BOSS_STATE_CHANGED'; payload: BossEvent }
  | { type: 'BOSS_DAMAGED'; payload: { health: number; maxHealth: number } }
  | { type: 'LEVEL_COMPLETE'; payload: LevelCompleteEvent }
  | { type: 'VICTORY'; payload: VictoryEvent }
  | { type: 'GAME_OVER'; payload: GameOverEvent }
  | { type: 'SHOW_PAUSE_MENU' };

// Event handlers interface (React <-> Phaser)
export interface GameEventHandlers {
  onPhaseChanged?: (event: PhaseChangeEvent) => void;
  onHealthChanged?: (event: HealthChangeEvent) => void;
  onScoreChanged?: (event: ScoreChangeEvent) => void;
  onLevelProgress?: (event: LevelProgressEvent) => void;
  onCheckpointActivated?: (event: CheckpointEvent) => void;
  onPowerUpCollected?: (event: PowerUpEvent) => void;
  onPowerUpExpired?: () => void;
  onPowerUpTick?: (remaining: number) => void;
  onBossStateChanged?: (event: BossEvent) => void;
  onBossDamaged?: (health: number, maxHealth: number) => void;
  onLevelComplete?: (event: LevelCompleteEvent) => void;
  onVictory?: (event: VictoryEvent) => void;
  onGameOver?: (event: GameOverEvent) => void;
  onShowPauseMenu?: () => void;
}

// HUD state for display
export interface HUDState {
  hearts: number;
  maxHearts: number;
  score: number;
  levelName: string;
  elapsedTime: number;
  activePowerUp: PowerUpType | null;
  powerUpRemaining: number;
  bossHealth: number | null;
  bossMaxHealth: number | null;
  showBossHealth: boolean;
}

// React component props
export interface HodlPlatformerGameProps {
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
  score: number;
  totalTime: number;
  livesRemaining: number;
  tokensCollected: number;
  highScore: number;
  isNewHighScore: boolean;
  isNewBestTime: boolean;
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
