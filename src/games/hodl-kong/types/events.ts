/**
 * Event Type Definitions for HODL Kong
 * Events for communication between Phaser scenes and React.
 */

/**
 * Game Phases
 * Extended with HODL Kong-specific phases
 */
export type GamePhase =
  | 'loading'
  | 'ready'              // Pre-game, showing start screen
  | 'intro'              // Ape climbing animation, "READY!" text
  | 'playing'
  | 'paused'
  | 'dying'              // Death animation playing
  | 'respawning'         // Brief respawn sequence
  | 'level_complete'     // Bonus counting down
  | 'victory'            // All 4 levels cleared
  | 'game_over';

/**
 * Phase Change Event
 */
export interface PhaseChangeEvent {
  phase: GamePhase;
  previousPhase?: GamePhase;
}

/**
 * Lives Change Event
 */
export interface LivesChangeEvent {
  lives: number;
  previousLives: number;
  maxLives: number;
  cause?: 'damage' | 'extra_life';
}

/**
 * Score Change Event
 */
export interface ScoreChangeEvent {
  score: number;
  pointsAdded: number;
  reason: 'barrel_jump' | 'barrel_smash' | 'fireball_smash' | 'bonus' | 'rivet';
  displayPosition?: { x: number; y: number };  // For floating score display
}

/**
 * Bonus Timer Event
 */
export interface BonusTimerEvent {
  remaining: number;     // Current bonus value (5000 -> 0)
  initial: number;       // Starting value (5000)
}

/**
 * Level Progress Event
 */
export interface LevelProgressEvent {
  currentLevel: number;  // 1-4
  gameLoop: number;      // Difficulty loop (1+)
  levelName: string;     // "25m", "50m", etc.
}

/**
 * Hammer Event
 */
export interface HammerEvent {
  type: 'pickup' | 'expire' | 'smash';
  remaining?: number;    // ms remaining for pickup event
  target?: 'barrel' | 'fireball';  // What was smashed
}

/**
 * Level Complete Event
 */
export interface LevelCompleteEvent {
  levelId: number;
  bonusRemaining: number;
  totalScore: number;
  timeElapsed: number;
  barrelsJumped: number;
  barrelsSmashed: number;
  isNewHighScore: boolean;
}

/**
 * Victory Event
 * Triggered when all 4 levels are cleared
 */
export interface VictoryEvent {
  finalScore: number;
  totalTime: number;
  livesRemaining: number;
  gameLoop: number;
  isNewHighScore: boolean;
  totalBarrelsJumped: number;
  totalBarrelsSmashed: number;
}

/**
 * Game Over Event
 */
export interface GameOverEvent {
  levelReached: number;
  gameLoop: number;
  score: number;
  totalTime: number;
}

/**
 * All game events union
 */
export type GameEvent =
  | { type: 'GAME_READY' }
  | { type: 'GAME_STARTED' }
  | { type: 'GAME_PAUSED' }
  | { type: 'GAME_RESUMED' }
  | { type: 'PHASE_CHANGED'; payload: PhaseChangeEvent }
  | { type: 'LIVES_CHANGED'; payload: LivesChangeEvent }
  | { type: 'SCORE_CHANGED'; payload: ScoreChangeEvent }
  | { type: 'BONUS_TICK'; payload: BonusTimerEvent }
  | { type: 'LEVEL_PROGRESS'; payload: LevelProgressEvent }
  | { type: 'HAMMER_EVENT'; payload: HammerEvent }
  | { type: 'LEVEL_COMPLETE'; payload: LevelCompleteEvent }
  | { type: 'VICTORY'; payload: VictoryEvent }
  | { type: 'GAME_OVER'; payload: GameOverEvent }
  | { type: 'SHOW_PAUSE_MENU' }
  | { type: 'EXTRA_LIFE' };

/**
 * Event Handlers Interface (React <-> Phaser)
 */
export interface GameEventHandlers {
  onPhaseChanged?: (event: PhaseChangeEvent) => void;
  onLivesChanged?: (event: LivesChangeEvent) => void;
  onScoreChanged?: (event: ScoreChangeEvent) => void;
  onBonusTick?: (event: BonusTimerEvent) => void;
  onLevelProgress?: (event: LevelProgressEvent) => void;
  onHammerEvent?: (event: HammerEvent) => void;
  onLevelComplete?: (event: LevelCompleteEvent) => void;
  onVictory?: (event: VictoryEvent) => void;
  onGameOver?: (event: GameOverEvent) => void;
  onShowPauseMenu?: () => void;
  onExtraLife?: () => void;
}

/**
 * HUD State for Display
 */
export interface HUDState {
  lives: number;
  maxLives: number;
  score: number;
  highScore: number;
  bonusTimer: number;
  currentLevel: number;
  currentLoop: number;
  hasHammer: boolean;
  hammerRemaining: number;
}

/**
 * React Component Props
 */
export interface HodlKongGameProps {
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
  highScore: number;
  totalTime: number;
  livesRemaining: number;
  levelReached: number;
  gameLoop: number;
  barrelsJumped: number;
  barrelsSmashed: number;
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
