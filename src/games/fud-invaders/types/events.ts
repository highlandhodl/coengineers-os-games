/**
 * FUD Invaders Game Event Contracts
 * Type definitions for game events and handlers.
 *
 * Feature Branch: 001-fud-invaders
 * Date: 2025-12-14
 */

// =============================================================================
// Enumerations
// =============================================================================

export type GamePhase =
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'level_complete'
  | 'victory'
  | 'defeat';

export type AlienType = 'fear' | 'uncertainty' | 'doubt';

export type PowerUpType = 'shield' | 'rapid_fire' | 'spread_shot';

export type ProjectileOwner = 'player' | 'alien';

export type InputMode = 'keyboard' | 'touch';

// =============================================================================
// Event Payloads
// =============================================================================

export interface PhaseChangedPayload {
  /** New game phase */
  phase: GamePhase;
  /** Previous phase (undefined on initial) */
  previousPhase?: GamePhase;
}

export interface ScoreUpdatedPayload {
  /** Current total score */
  score: number;
  /** Points added from this action */
  pointsAdded: number;
  /** Type of alien destroyed */
  alienType: AlienType;
}

export interface LivesChangedPayload {
  /** Current lives count */
  lives: number;
  /** Previous lives count */
  previousLives: number;
  /** Reason for change */
  reason: 'alien_hit' | 'alien_collision' | 'bonus_life' | 'game_start';
}

export interface LevelChangedPayload {
  /** New level number */
  level: number;
  /** Previous level (undefined on game start) */
  previousLevel?: number;
}

export interface LevelCompletedPayload {
  /** Level that was completed */
  level: number;
  /** Score at completion */
  score: number;
  /** Aliens destroyed this level */
  aliensDestroyed: number;
  /** Shot accuracy percentage (0-100) */
  accuracy: number;
  /** Time spent on level in milliseconds */
  timeSpent: number;
}

export interface AlienDestroyedPayload {
  /** Type of alien destroyed */
  alienType: AlienType;
  /** Points awarded */
  points: number;
  /** X position for effects */
  x: number;
  /** Y position for effects */
  y: number;
  /** Total aliens destroyed this game */
  totalDestroyed: number;
}

export interface PowerUpCollectedPayload {
  /** Type of power-up collected */
  type: PowerUpType;
  /** Duration in milliseconds */
  duration: number;
}

export interface PowerUpExpiredPayload {
  /** Type of power-up that expired */
  type: PowerUpType;
}

export interface GameEndedPayload {
  /** Winner of the game */
  winner: 'player' | 'fud';
  /** Final score */
  score: number;
  /** Highest level reached */
  levelReached: number;
  /** Total aliens destroyed */
  totalAliensDestroyed: number;
  /** Overall accuracy percentage (0-100) */
  accuracy: number;
  /** Total game time in milliseconds */
  gameTime: number;
  /** Whether this is a new high score */
  isNewHighScore: boolean;
}

export interface NewHighScorePayload {
  /** New high score */
  score: number;
  /** Previous high score */
  previousHighScore: number;
}

export interface AudioStateChangedPayload {
  /** Whether audio is muted */
  isMuted: boolean;
  /** Music volume (0-1) */
  musicVolume: number;
  /** SFX volume (0-1) */
  sfxVolume: number;
}

// =============================================================================
// Event Handler Types
// =============================================================================

export type GameEventHandler<T> = (payload: T) => void;

export interface GameEventHandlers {
  /** Called when game phase changes */
  onPhaseChanged?: GameEventHandler<PhaseChangedPayload>;
  /** Called when score is updated */
  onScoreUpdated?: GameEventHandler<ScoreUpdatedPayload>;
  /** Called when lives count changes */
  onLivesChanged?: GameEventHandler<LivesChangedPayload>;
  /** Called when level changes */
  onLevelChanged?: GameEventHandler<LevelChangedPayload>;
  /** Called when a level is completed */
  onLevelCompleted?: GameEventHandler<LevelCompletedPayload>;
  /** Called when an alien is destroyed */
  onAlienDestroyed?: GameEventHandler<AlienDestroyedPayload>;
  /** Called when a power-up is collected */
  onPowerUpCollected?: GameEventHandler<PowerUpCollectedPayload>;
  /** Called when a power-up expires */
  onPowerUpExpired?: GameEventHandler<PowerUpExpiredPayload>;
  /** Called when the game ends */
  onGameEnded?: GameEventHandler<GameEndedPayload>;
  /** Called when a new high score is achieved */
  onNewHighScore?: GameEventHandler<NewHighScorePayload>;
  /** Called to show the pause menu */
  onShowPauseMenu?: () => void;
  /** Called when audio state changes */
  onAudioStateChanged?: GameEventHandler<AudioStateChangedPayload>;
}

// =============================================================================
// Component Props Contract
// =============================================================================

export interface FudInvadersGameProps {
  /** Event handlers for game events */
  eventHandlers: GameEventHandlers;
  /** Initial audio settings */
  initialAudioSettings?: {
    isMuted?: boolean;
    musicVolume?: number;
    sfxVolume?: number;
  };
  /** Whether to auto-start the game */
  autoStart?: boolean;
  /** Callback when game is ready */
  onReady?: () => void;
  /** Callback to exit to main menu */
  onExitToMenu?: () => void;
}

// =============================================================================
// Game Instance Methods Contract
// =============================================================================

export interface GameInstanceMethods {
  /** Start the game */
  startGame(): void;
  /** Pause the game */
  pauseGame(): void;
  /** Resume from pause */
  resumeGame(): void;
  /** Restart from beginning */
  restartGame(): void;
  /** Continue to next level (from level_complete) */
  continueToNextLevel(): void;
  /** Toggle audio mute */
  toggleMute(): void;
  /** Set volume levels */
  setVolume(music: number, sfx: number): void;
  /** Clean up game resources */
  destroy(): void;
  /** Check if game is paused */
  isPaused(): boolean;
  /** Get current game phase */
  getCurrentPhase(): GamePhase;
  /** Get current level */
  getCurrentLevel(): number;
  /** Get current score */
  getCurrentScore(): number;
  /** Get remaining lives */
  getRemainingLives(): number;
}

// =============================================================================
// UI State Contract
// =============================================================================

export interface FudInvadersUIState {
  /** Current game phase */
  phase: GamePhase;
  /** Current score */
  score: number;
  /** Remaining lives */
  lives: number;
  /** Current level (1-5) */
  level: number;
  /** Aliens destroyed this level */
  aliensDestroyedThisLevel: number;
  /** Total aliens in current level */
  totalAliensThisLevel: number;
  /** Active power-up type (if any) */
  activePowerUp: PowerUpType | null;
  /** Power-up remaining time in ms */
  powerUpRemainingTime: number;
  /** Audio muted state */
  isMuted: boolean;
  /** Is game ready to start */
  isReady: boolean;
}

export const INITIAL_UI_STATE: FudInvadersUIState = {
  phase: 'loading',
  score: 0,
  lives: 3,
  level: 1,
  aliensDestroyedThisLevel: 0,
  totalAliensThisLevel: 20,
  activePowerUp: null,
  powerUpRemainingTime: 0,
  isMuted: false,
  isReady: false,
};
