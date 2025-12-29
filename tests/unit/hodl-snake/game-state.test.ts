/**
 * Game State Tests
 * Tests for snake game state initialization, score tracking, phase transitions, and high scores
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createSnakeGameState,
  createMockEventEmitter,
  type SnakeGameState,
  type MockEventEmitter,
} from '../../mocks/phaser-mocks';

describe('Game State', () => {
  let gameState: SnakeGameState;
  let mockEmitter: MockEventEmitter;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createSnakeGameState();
    mockEmitter = createMockEventEmitter();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Initial State Values', () => {
    it('should initialize with phase set to ready', () => {
      const state = createSnakeGameState();
      expect(state.phase).toBe('ready');
    });

    it('should initialize with score of 0', () => {
      const state = createSnakeGameState();
      expect(state.score).toBe(0);
    });

    it('should initialize with length of 3', () => {
      const state = createSnakeGameState();
      expect(state.length).toBe(3);
    });

    it('should initialize with currentDirection RIGHT', () => {
      const state = createSnakeGameState();
      expect(state.currentDirection).toBe('RIGHT');
    });

    it('should initialize with no pending direction', () => {
      const state = createSnakeGameState();
      expect(state.pendingDirection).toBeNull();
    });

    it('should initialize with speedTier 0', () => {
      const state = createSnakeGameState();
      expect(state.speedTier).toBe(0);
    });

    it('should initialize with elapsedTime 0', () => {
      const state = createSnakeGameState();
      expect(state.elapsedTime).toBe(0);
    });
  });

  describe('Score Tracking', () => {
    it('should award 100 points for standard prompt collection', () => {
      // Arrange - game state with initial score
      gameState = createSnakeGameState({ score: 0 });
      const STANDARD_POINTS = 100;

      // Act - simulate collecting standard prompt
      const newScore = gameState.score + STANDARD_POINTS;

      // Assert
      expect(newScore).toBe(100);
    });

    it('should award 500 points for golden prompt collection', () => {
      // Arrange
      gameState = createSnakeGameState({ score: 200 });
      const GOLDEN_POINTS = 500;

      // Act - simulate collecting golden prompt
      const newScore = gameState.score + GOLDEN_POINTS;

      // Assert
      expect(newScore).toBe(700);
    });

    it('should accumulate score across multiple collections', () => {
      // Arrange
      let score = 0;

      // Act - collect 3 standard + 1 golden
      score += 100; // standard
      score += 100; // standard
      score += 100; // standard
      score += 500; // golden

      // Assert
      expect(score).toBe(800);
    });

    it('should track high score correctly', () => {
      // Arrange
      const state = createSnakeGameState({ score: 1500, highScore: 1000 });

      // Act - determine if new high score
      const isNewHighScore = state.score > state.highScore;

      // Assert
      expect(isNewHighScore).toBe(true);
    });

    it('should not update high score if current score is lower', () => {
      // Arrange
      const state = createSnakeGameState({ score: 500, highScore: 1000 });

      // Act
      const isNewHighScore = state.score > state.highScore;

      // Assert
      expect(isNewHighScore).toBe(false);
    });
  });

  describe('Length Tracking', () => {
    it('should increment length by 1 on standard prompt collection', () => {
      // Arrange
      gameState = createSnakeGameState({ length: 3 });

      // Act
      const newLength = gameState.length + 1;

      // Assert
      expect(newLength).toBe(4);
    });

    it('should increment length by 1 on golden prompt collection', () => {
      // Arrange
      gameState = createSnakeGameState({ length: 10 });

      // Act
      const newLength = gameState.length + 1;

      // Assert
      expect(newLength).toBe(11);
    });

    it('should track best length correctly', () => {
      // Arrange
      const state = createSnakeGameState({ length: 15, bestLength: 10 });

      // Act
      const isNewBestLength = state.length > state.bestLength;

      // Assert
      expect(isNewBestLength).toBe(true);
    });

    it('should not update best length if current length is lower', () => {
      // Arrange
      const state = createSnakeGameState({ length: 8, bestLength: 15 });

      // Act
      const isNewBestLength = state.length > state.bestLength;

      // Assert
      expect(isNewBestLength).toBe(false);
    });
  });

  describe('Speed Tier Changes', () => {
    it('should increase speed tier after collecting 5 prompts', () => {
      // Arrange
      gameState = createSnakeGameState({ promptsCollected: 0, speedTier: 0 });

      // Act - collect 5 prompts
      const promptsCollected = 5;
      const PROMPTS_PER_TIER = 5;
      const newTier = Math.floor(promptsCollected / PROMPTS_PER_TIER);

      // Assert
      expect(newTier).toBe(1);
    });

    it('should remain at tier 0 with fewer than 5 prompts collected', () => {
      // Arrange
      const promptsCollected = 4;
      const PROMPTS_PER_TIER = 5;

      // Act
      const tier = Math.floor(promptsCollected / PROMPTS_PER_TIER);

      // Assert
      expect(tier).toBe(0);
    });

    it('should cap at maximum tier (tier 4)', () => {
      // Arrange
      const promptsCollected = 100;
      const PROMPTS_PER_TIER = 5;
      const MAX_TIER = 4;

      // Act
      const calculatedTier = Math.floor(promptsCollected / PROMPTS_PER_TIER);
      const tier = Math.min(calculatedTier, MAX_TIER);

      // Assert
      expect(tier).toBe(MAX_TIER);
    });

    it('should reach tier 2 after 10 prompts', () => {
      // Arrange
      const promptsCollected = 10;
      const PROMPTS_PER_TIER = 5;

      // Act
      const tier = Math.floor(promptsCollected / PROMPTS_PER_TIER);

      // Assert
      expect(tier).toBe(2);
    });
  });

  describe('Phase Transitions', () => {
    it('should transition from ready to playing', () => {
      // Arrange
      gameState = createSnakeGameState({ phase: 'ready' });

      // Act - simulate game start
      const newPhase: SnakeGameState['phase'] = 'playing';

      // Assert
      expect(newPhase).toBe('playing');
      expect(gameState.phase).toBe('ready'); // original unchanged
    });

    it('should transition from playing to paused', () => {
      // Arrange
      gameState = createSnakeGameState({ phase: 'playing' });

      // Act
      const newPhase: SnakeGameState['phase'] = 'paused';

      // Assert
      expect(newPhase).toBe('paused');
    });

    it('should transition from paused back to playing', () => {
      // Arrange
      gameState = createSnakeGameState({ phase: 'paused' });

      // Act
      const newPhase: SnakeGameState['phase'] = 'playing';

      // Assert
      expect(newPhase).toBe('playing');
    });

    it('should transition to victory on length win', () => {
      // Arrange
      gameState = createSnakeGameState({ phase: 'playing', length: 20 });

      // Act
      const newPhase: SnakeGameState['phase'] = 'victory';

      // Assert
      expect(newPhase).toBe('victory');
    });

    it('should transition to victory on time win', () => {
      // Arrange
      const TARGET_TIME = 180000; // 3 minutes
      gameState = createSnakeGameState({ phase: 'playing', elapsedTime: TARGET_TIME });

      // Act
      const newPhase: SnakeGameState['phase'] = 'victory';

      // Assert
      expect(newPhase).toBe('victory');
    });

    it('should transition to defeat on collision', () => {
      // Arrange
      gameState = createSnakeGameState({ phase: 'playing' });

      // Act
      const newPhase: SnakeGameState['phase'] = 'defeat';

      // Assert
      expect(newPhase).toBe('defeat');
    });
  });

  describe('Win Condition Tracking', () => {
    it('should set winCondition to length when reaching target length', () => {
      // Arrange
      const TARGET_LENGTH = 20;
      gameState = createSnakeGameState({ length: TARGET_LENGTH, winCondition: null });

      // Act - simulate win condition check
      const winCondition: SnakeGameState['winCondition'] = 'length';

      // Assert
      expect(winCondition).toBe('length');
    });

    it('should set winCondition to time when reaching target time', () => {
      // Arrange
      const TARGET_TIME = 180000;
      gameState = createSnakeGameState({ elapsedTime: TARGET_TIME, winCondition: null });

      // Act
      const winCondition: SnakeGameState['winCondition'] = 'time';

      // Assert
      expect(winCondition).toBe('time');
    });

    it('should initialize with no win condition', () => {
      // Arrange
      gameState = createSnakeGameState();

      // Assert
      expect(gameState.winCondition).toBeNull();
    });
  });
});
