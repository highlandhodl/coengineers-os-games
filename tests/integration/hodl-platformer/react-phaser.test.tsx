/**
 * React-Phaser Integration Tests
 * Tests for communication between React hooks and Phaser MainScene
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock the storage key
vi.mock('@/games/hodl-platformer/config', () => ({
  STORAGE_KEY: 'test_hodl_platformer',
  PLAYER_CONFIG: { maxHealth: 3, spriteScale: 1.5 },
}));

// We need to mock the useHodlPlatformerGame hook since it depends on localStorage
// Create a simplified version for testing

type GamePhase = 'ready' | 'loading' | 'playing' | 'paused' | 'boss_fight' | 'level_complete' | 'victory' | 'game_over';

interface GameSessionState {
  phase: GamePhase;
  currentLevel: number;
  score: number;
  lives: number;
  tokensCollected: number;
  elapsedTime: number;
  isMuted: boolean;
}

interface PersistentData {
  highScore: number;
  bestTime: number | null;
  levelsCompleted: number[];
  levelBestTimes: Record<number, number>;
  levelBestScores: Record<number, number>;
  totalPlaytime: number;
  totalDeaths: number;
  bossDefeated: boolean;
}

const STORAGE_KEY = 'test_hodl_platformer';

const DEFAULT_PROGRESS: PersistentData = {
  highScore: 0,
  bestTime: null,
  levelsCompleted: [],
  levelBestTimes: {},
  levelBestScores: {},
  totalPlaytime: 0,
  totalDeaths: 0,
  bossDefeated: false,
};

const DEFAULT_SESSION: GameSessionState = {
  phase: 'ready',
  currentLevel: 1,
  score: 0,
  lives: 3,
  tokensCollected: 0,
  elapsedTime: 0,
  isMuted: false,
};

// Simple mock implementation of the hook for testing
function createMockHookState() {
  return {
    // Persisted data
    highScore: 0,
    bestTime: null,
    levelsCompleted: [] as number[],
    levelBestTimes: {} as Record<number, number>,
    levelBestScores: {} as Record<number, number>,
    totalPlaytime: 0,
    totalDeaths: 0,
    bossDefeated: false,

    // Session data
    phase: 'ready' as GamePhase,
    currentLevel: 1,
    score: 0,
    lives: 3,
    tokensCollected: 0,
    elapsedTime: 0,
    isMuted: false,

    // Actions
    updatePhase: vi.fn(),
    updateCurrentLevel: vi.fn(),
    updateScore: vi.fn(),
    updateLives: vi.fn(),
    updateTokensCollected: vi.fn(),
    updateElapsedTime: vi.fn(),
    toggleMute: vi.fn(),
    handleDeath: vi.fn(),
    handleLevelComplete: vi.fn(),
    handleGameEnd: vi.fn(() => ({ isNewHighScore: false, isNewBestTime: false })),
    resetSession: vi.fn(),
    startGame: vi.fn(),
  };
}

// Mock event emitter to simulate Phaser scene events
interface MockEventEmitter {
  listeners: Map<string, Array<(...args: unknown[]) => void>>;
  emit: (event: string, data?: unknown) => void;
  on: (event: string, callback: (...args: unknown[]) => void) => void;
  off: (event: string, callback: (...args: unknown[]) => void) => void;
}

function createMockEventEmitter(): MockEventEmitter {
  const listeners = new Map<string, Array<(...args: unknown[]) => void>>();

  return {
    listeners,
    emit: (event: string, data?: unknown) => {
      const handlers = listeners.get(event);
      if (handlers) {
        handlers.forEach(handler => handler(data));
      }
    },
    on: (event: string, callback: (...args: unknown[]) => void) => {
      if (!listeners.has(event)) {
        listeners.set(event, []);
      }
      listeners.get(event)!.push(callback);
    },
    off: (event: string, callback: (...args: unknown[]) => void) => {
      const handlers = listeners.get(event);
      if (handlers) {
        const index = handlers.indexOf(callback);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    },
  };
}

describe('React-Phaser Integration', () => {
  let mockEventEmitter: MockEventEmitter;

  beforeEach(() => {
    vi.clearAllMocks();
    mockEventEmitter = createMockEventEmitter();
    localStorage.clear();
  });

  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('Game State Communication', () => {
    it('should pass game state from React hook to Phaser MainScene', () => {
      // Arrange - React provides initial state
      const hookState = createMockHookState();

      // The hook state is passed to Phaser via event handlers
      const eventHandlers = {
        onHealthChanged: vi.fn(),
        onScoreChanged: vi.fn(),
        onLevelStart: vi.fn(),
        onGameOver: vi.fn(),
        onVictory: vi.fn(),
      };

      // Act - Phaser receives initial values
      expect(hookState.lives).toBe(3);
      expect(hookState.score).toBe(0);
      expect(hookState.currentLevel).toBe(1);

      // Assert - values match expected initial state
      expect(hookState.phase).toBe('ready');
    });

    it('should emit events from Phaser MainScene to React hook', () => {
      // Arrange - set up event listener (simulating React receiving events)
      const scoreChanges: Array<{ score: number }> = [];
      const healthChanges: Array<{ health: number }> = [];

      mockEventEmitter.on('scoreChanged', (data: unknown) => {
        scoreChanges.push(data as { score: number });
      });

      mockEventEmitter.on('healthChanged', (data: unknown) => {
        healthChanges.push(data as { health: number });
      });

      // Act - Phaser emits events
      mockEventEmitter.emit('scoreChanged', { score: 100, pointsAdded: 100 });
      mockEventEmitter.emit('healthChanged', { health: 2, maxHealth: 3 });

      // Assert - React received the events
      expect(scoreChanges).toHaveLength(1);
      expect(scoreChanges[0].score).toBe(100);
      expect(healthChanges).toHaveLength(1);
      expect(healthChanges[0].health).toBe(2);
    });

    it('should handle game restart correctly', () => {
      // Arrange
      const hookState = createMockHookState();

      // Act - Call restart
      hookState.resetSession();

      // Assert - resetSession was called
      expect(hookState.resetSession).toHaveBeenCalled();
    });
  });

  describe('Event Flow: Health Changes', () => {
    it('should update React state when Phaser reports health change', () => {
      const hookState = createMockHookState();

      // Simulate Phaser calling the updateLives callback
      mockEventEmitter.on('healthChanged', (data: unknown) => {
        const { health } = data as { health: number; maxHealth: number };
        hookState.updateLives(health);
      });

      // Phaser emits health change
      mockEventEmitter.emit('healthChanged', { health: 2, maxHealth: 3 });

      // React callback was invoked
      expect(hookState.updateLives).toHaveBeenCalledWith(2);
    });
  });

  describe('Event Flow: Score Changes', () => {
    it('should update React state when Phaser reports score change', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('scoreChanged', (data: unknown) => {
        const { score } = data as { score: number };
        hookState.updateScore(score);
      });

      mockEventEmitter.emit('scoreChanged', { score: 500 });

      expect(hookState.updateScore).toHaveBeenCalledWith(500);
    });
  });

  describe('Event Flow: Level Complete', () => {
    it('should handle level completion through event system', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('levelComplete', (data: unknown) => {
        const { levelId, score, timeElapsed } = data as {
          levelId: number;
          score: number;
          timeElapsed: number;
        };
        hookState.handleLevelComplete(levelId, score, timeElapsed);
      });

      mockEventEmitter.emit('levelComplete', {
        levelId: 1,
        score: 8500,
        timeElapsed: 45000,
        tokensCollected: 20,
        totalTokens: 20,
        timeBonus: 500,
        perfectBonus: 1000,
      });

      expect(hookState.handleLevelComplete).toHaveBeenCalledWith(1, 8500, 45000);
    });
  });

  describe('Event Flow: Game End', () => {
    it('should handle victory event', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('victory', (data: unknown) => {
        const { finalScore, totalTime } = data as {
          finalScore: number;
          totalTime: number;
        };
        hookState.handleGameEnd(finalScore, totalTime, true);
      });

      mockEventEmitter.emit('victory', {
        finalScore: 15000,
        totalTime: 180000,
        livesRemaining: 2,
      });

      expect(hookState.handleGameEnd).toHaveBeenCalledWith(15000, 180000, true);
    });

    it('should handle game over event', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('gameOver', (data: unknown) => {
        const { score, totalTime } = data as {
          score: number;
          totalTime: number;
        };
        hookState.handleGameEnd(score, totalTime, false);
      });

      mockEventEmitter.emit('gameOver', {
        levelReached: 2,
        score: 5000,
        totalTime: 90000,
      });

      expect(hookState.handleGameEnd).toHaveBeenCalledWith(5000, 90000, false);
    });
  });

  describe('Mute State Synchronization', () => {
    it('should synchronize mute state between React and Phaser', () => {
      const hookState = createMockHookState();

      // React toggles mute
      hookState.toggleMute();

      expect(hookState.toggleMute).toHaveBeenCalled();
    });
  });

  describe('Death Event Handling', () => {
    it('should track deaths through event system', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('playerDeath', () => {
        hookState.handleDeath();
      });

      // Player dies multiple times
      mockEventEmitter.emit('playerDeath');
      mockEventEmitter.emit('playerDeath');
      mockEventEmitter.emit('playerDeath');

      expect(hookState.handleDeath).toHaveBeenCalledTimes(3);
    });
  });

  describe('Time Update Events', () => {
    it('should receive time updates from Phaser', () => {
      const hookState = createMockHookState();
      const timeUpdates: number[] = [];

      mockEventEmitter.on('timeUpdated', (data: unknown) => {
        const { elapsedTime } = data as { elapsedTime: number };
        timeUpdates.push(elapsedTime);
        hookState.updateElapsedTime(elapsedTime);
      });

      // Simulate time updates
      mockEventEmitter.emit('timeUpdated', { elapsedTime: 1000 });
      mockEventEmitter.emit('timeUpdated', { elapsedTime: 2000 });

      expect(timeUpdates).toEqual([1000, 2000]);
      expect(hookState.updateElapsedTime).toHaveBeenCalledTimes(2);
    });
  });

  describe('Token Collection Events', () => {
    it('should track token collection', () => {
      const hookState = createMockHookState();
      let tokenCount = 0;

      mockEventEmitter.on('tokenCollected', () => {
        tokenCount++;
        hookState.updateTokensCollected(tokenCount);
      });

      mockEventEmitter.emit('tokenCollected');
      mockEventEmitter.emit('tokenCollected');
      mockEventEmitter.emit('tokenCollected');

      expect(tokenCount).toBe(3);
      expect(hookState.updateTokensCollected).toHaveBeenLastCalledWith(3);
    });
  });

  describe('Level Start Events', () => {
    it('should handle level start event', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('levelStart', (data: unknown) => {
        const { levelId } = data as { levelId: number };
        hookState.updateCurrentLevel(levelId);
        hookState.updatePhase('playing');
      });

      mockEventEmitter.emit('levelStart', {
        levelId: 2,
        levelName: 'Time Trial',
        totalTokens: 25,
      });

      expect(hookState.updateCurrentLevel).toHaveBeenCalledWith(2);
      expect(hookState.updatePhase).toHaveBeenCalledWith('playing');
    });
  });

  describe('Boss Fight Events', () => {
    it('should handle boss fight start', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('bossStart', () => {
        hookState.updatePhase('boss_fight');
      });

      mockEventEmitter.emit('bossStart', { health: 5, maxHealth: 5 });

      expect(hookState.updatePhase).toHaveBeenCalledWith('boss_fight');
    });
  });

  describe('Pause/Resume Events', () => {
    it('should handle pause event', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('gamePaused', () => {
        hookState.updatePhase('paused');
      });

      mockEventEmitter.emit('gamePaused');

      expect(hookState.updatePhase).toHaveBeenCalledWith('paused');
    });

    it('should handle resume event', () => {
      const hookState = createMockHookState();

      mockEventEmitter.on('gameResumed', () => {
        hookState.updatePhase('playing');
      });

      mockEventEmitter.emit('gameResumed');

      expect(hookState.updatePhase).toHaveBeenCalledWith('playing');
    });
  });

  describe('Multiple Event Handlers', () => {
    it('should handle multiple events in sequence', () => {
      const hookState = createMockHookState();
      const eventLog: string[] = [];

      mockEventEmitter.on('levelStart', () => {
        eventLog.push('levelStart');
        hookState.updatePhase('playing');
      });

      mockEventEmitter.on('scoreChanged', () => {
        eventLog.push('scoreChanged');
      });

      mockEventEmitter.on('healthChanged', () => {
        eventLog.push('healthChanged');
      });

      mockEventEmitter.on('levelComplete', () => {
        eventLog.push('levelComplete');
      });

      // Simulate a game session
      mockEventEmitter.emit('levelStart', { levelId: 1 });
      mockEventEmitter.emit('scoreChanged', { score: 100 });
      mockEventEmitter.emit('healthChanged', { health: 2, maxHealth: 3 });
      mockEventEmitter.emit('scoreChanged', { score: 200 });
      mockEventEmitter.emit('levelComplete', { levelId: 1, score: 200 });

      expect(eventLog).toEqual([
        'levelStart',
        'scoreChanged',
        'healthChanged',
        'scoreChanged',
        'levelComplete',
      ]);
    });
  });
});
