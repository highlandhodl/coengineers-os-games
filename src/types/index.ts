/**
 * Title Screen Type Contracts
 * Feature Branch: 001-title-screen
 *
 * These interfaces define the data contracts for the title screen.
 * Implementation must conform to these types.
 */

// =============================================================================
// Game Configuration (Static)
// =============================================================================

/**
 * Static configuration for a game in the collection.
 * Defined in src/data/games.ts
 */
export interface Game {
  /** Unique identifier (e.g., "pong", "space-invaders") */
  id: string;
  /** Display title (e.g., "Hodl vs The Terminal") */
  title: string;
  /** Brief tagline (e.g., "Face your fear of the command line") */
  description: string;
  /** Path to thumbnail image relative to assets */
  thumbnailPath: string;
  /** URL route to game page (e.g., "/games/pong") */
  route: string;
  /** Narrative barrier theme */
  barrierTheme: string;
  /** Display order (1-5) */
  order: number;
  /** Whether game is coming soon (not yet released) */
  comingSoon?: boolean;
}

// =============================================================================
// Player Progress (Persisted)
// =============================================================================

/** Possible game completion states */
export type GameStatus = 'not_started' | 'in_progress' | 'completed';

/**
 * Progress data for a single game.
 * Stored in localStorage under PlayerProgress.games[gameId]
 */
export interface GameProgress {
  /** Current completion state */
  status: GameStatus;
  /** Best score achieved (if applicable) */
  highScore?: number;
  /** ISO 8601 timestamp of last play session */
  lastPlayed?: string;
}

/**
 * Complete player progress object.
 * Stored in localStorage key: 'coengineers_progress'
 */
export interface PlayerProgress {
  /** Schema version for migrations */
  version: number;
  /** Whether Hodl's intro animation has been seen */
  hasSeenIntro: boolean;
  /** Progress for each game, keyed by game ID */
  games: Record<string, GameProgress>;
}

// =============================================================================
// Animation State (Runtime)
// =============================================================================

/** Possible Hodl animation states */
export type HodlAnimationType = 'idle' | 'intro' | 'talking';

/**
 * Current state of Hodl character animation.
 * Managed by HodlCharacter component.
 */
export interface HodlAnimationState {
  /** Current animation being played */
  state: HodlAnimationType;
  /** Current frame index within animation */
  frame: number;
  /** Whether animation is actively running */
  isPlaying: boolean;
  /** Whether user can skip current animation */
  canSkip: boolean;
}

// =============================================================================
// Navigation State (Runtime)
// =============================================================================

/** Detected input method */
export type InputMode = 'keyboard' | 'mouse' | 'touch';

/**
 * Current keyboard/focus navigation state.
 * Managed by useKeyboardNavigation hook.
 */
export interface NavigationState {
  /** Index of currently focused game card (0-4) */
  focusedIndex: number;
  /** Last detected input method */
  inputMode: InputMode;
}

// =============================================================================
// Component Props Contracts
// =============================================================================

/**
 * Props for GameCard component.
 */
export interface GameCardProps {
  /** Game configuration */
  game: Game;
  /** Current progress for this game */
  progress: GameProgress;
  /** Whether this card is currently focused */
  isFocused: boolean;
  /** Callback when card is selected */
  onSelect: () => void;
  /** Callback when card receives focus */
  onFocus: () => void;
}

/**
 * Props for HodlCharacter component.
 */
export interface HodlCharacterProps {
  /** Whether to play intro animation on mount */
  playIntro: boolean;
  /** Callback when intro animation completes */
  onIntroComplete: () => void;
  /** Callback when user clicks Hodl */
  onClick: () => void;
}

/**
 * Props for DialogueBubble component.
 */
export interface DialogueBubbleProps {
  /** Text to display in bubble */
  text: string;
  /** Whether bubble is visible */
  isVisible: boolean;
  /** Position relative to character */
  position?: 'above' | 'right';
}

/**
 * Props for GameGrid component.
 */
export interface GameGridProps {
  /** Array of game configurations */
  games: Game[];
  /** Progress for all games */
  progress: Record<string, GameProgress>;
  /** Currently focused card index */
  focusedIndex: number;
  /** Callback when a game is selected */
  onGameSelect: (gameId: string) => void;
  /** Callback when focus changes */
  onFocusChange: (index: number) => void;
}

// =============================================================================
// Hook Return Types
// =============================================================================

/**
 * Return type for useGameProgress hook.
 */
export interface UseGameProgressReturn {
  /** Current player progress */
  progress: PlayerProgress;
  /** Update progress for a specific game */
  updateGameProgress: (gameId: string, update: Partial<GameProgress>) => void;
  /** Mark intro as seen */
  markIntroSeen: () => void;
  /** Reset all progress to defaults */
  resetProgress: () => void;
}

/**
 * Return type for useKeyboardNavigation hook.
 */
export interface UseKeyboardNavigationReturn {
  /** Currently focused index */
  focusedIndex: number;
  /** Set focused index manually */
  setFocusedIndex: (index: number) => void;
  /** Current input mode */
  inputMode: InputMode;
}

/**
 * Return type for useFirstVisit hook.
 */
export interface UseFirstVisitReturn {
  /** Whether this is the user's first visit */
  isFirstVisit: boolean;
  /** Mark that intro has been seen */
  markIntroSeen: () => void;
}
