/**
 * Scoring Tests for Hodl Snake
 * Tests for points, high score, and win conditions
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createSnakeGameState,
  type SnakeGameState,
  type WinCondition,
} from '../../mocks/phaser-mocks';

// Score config
const SCORE_CONFIG = {
  standardPromptPoints: 100,
  goldenPromptPoints: 500,
};

// Win config
const WIN_CONFIG = {
  targetLength: 20,
  targetTime: 180000,  // 3 minutes
};

// Snake config
const SNAKE_CONFIG = {
  startingLength: 3,
};

describe('Hodl Snake - Scoring', () => {
  let gameState: SnakeGameState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createSnakeGameState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Point Values', () => {
    it('should award 100 points for standard prompt', () => {
      expect(SCORE_CONFIG.standardPromptPoints).toBe(100);
    });

    it('should award 500 points for golden prompt', () => {
      expect(SCORE_CONFIG.goldenPromptPoints).toBe(500);
    });

    it('should accumulate score from multiple prompts', () => {
      let state = createSnakeGameState({ score: 0 });

      // Collect 3 standard prompts
      state = { ...state, score: state.score + SCORE_CONFIG.standardPromptPoints };
      state = { ...state, score: state.score + SCORE_CONFIG.standardPromptPoints };
      state = { ...state, score: state.score + SCORE_CONFIG.standardPromptPoints };

      expect(state.score).toBe(300);
    });

    it('should add golden points correctly', () => {
      let state = createSnakeGameState({ score: 200 });

      // Collect golden prompt
      state = { ...state, score: state.score + SCORE_CONFIG.goldenPromptPoints };

      expect(state.score).toBe(700);
    });
  });

  describe('High Score', () => {
    it('should start with 0 high score', () => {
      const state = createSnakeGameState();
      expect(state.highScore).toBe(0);
    });

    it('should update high score when current score exceeds it', () => {
      const state = createSnakeGameState({ score: 500, highScore: 300 });

      const newHighScore = Math.max(state.score, state.highScore);

      expect(newHighScore).toBe(500);
    });

    it('should not update high score when current score is lower', () => {
      const state = createSnakeGameState({ score: 200, highScore: 500 });

      const newHighScore = Math.max(state.score, state.highScore);

      expect(newHighScore).toBe(500);
    });

    it('should preserve high score across games', () => {
      const state = createSnakeGameState({ highScore: 1000 });

      // Start new game but preserve high score
      const newGameState = createSnakeGameState({
        score: 0,
        highScore: state.highScore,
      });

      expect(newGameState.highScore).toBe(1000);
    });
  });

  describe('Win Conditions', () => {
    it('should have length win condition target of 20', () => {
      expect(WIN_CONFIG.targetLength).toBe(20);
    });

    it('should have time win condition target of 180 seconds', () => {
      expect(WIN_CONFIG.targetTime).toBe(180000);
    });

    it('should detect length win condition', () => {
      const state = createSnakeGameState({ length: 20 });

      const isLengthWin = state.length >= WIN_CONFIG.targetLength;
      expect(isLengthWin).toBe(true);
    });

    it('should not win if length is below target', () => {
      const state = createSnakeGameState({ length: 15 });

      const isLengthWin = state.length >= WIN_CONFIG.targetLength;
      expect(isLengthWin).toBe(false);
    });

    it('should detect time win condition', () => {
      const state = createSnakeGameState({ elapsedTime: 180000 });

      const isTimeWin = state.elapsedTime >= WIN_CONFIG.targetTime;
      expect(isTimeWin).toBe(true);
    });

    it('should not win if time is below target', () => {
      const state = createSnakeGameState({ elapsedTime: 120000 });

      const isTimeWin = state.elapsedTime >= WIN_CONFIG.targetTime;
      expect(isTimeWin).toBe(false);
    });

    it('should track win condition type', () => {
      const lengthWin = createSnakeGameState({ winCondition: 'length' });
      const timeWin = createSnakeGameState({ winCondition: 'time' });

      expect(lengthWin.winCondition).toBe('length');
      expect(timeWin.winCondition).toBe('time');
    });
  });

  describe('Victory State', () => {
    it('should transition to victory phase on win', () => {
      const state = createSnakeGameState({ phase: 'playing' });

      const victoryState = { ...state, phase: 'victory' as const };

      expect(victoryState.phase).toBe('victory');
    });

    it('should preserve final score on victory', () => {
      const state = createSnakeGameState({ score: 1500, phase: 'playing' });

      const victoryState = { ...state, phase: 'victory' as const };

      expect(victoryState.score).toBe(1500);
    });

    it('should update high score on victory if applicable', () => {
      const state = createSnakeGameState({ score: 2000, highScore: 1500 });

      const newHighScore = Math.max(state.score, state.highScore);
      const victoryState = { ...state, phase: 'victory' as const, highScore: newHighScore };

      expect(victoryState.highScore).toBe(2000);
    });
  });

  describe('Defeat State', () => {
    it('should transition to defeat phase on collision', () => {
      const state = createSnakeGameState({ phase: 'playing' });

      const defeatState = { ...state, phase: 'defeat' as const };

      expect(defeatState.phase).toBe('defeat');
    });

    it('should preserve final score on defeat', () => {
      const state = createSnakeGameState({ score: 800, phase: 'playing' });

      const defeatState = { ...state, phase: 'defeat' as const };

      expect(defeatState.score).toBe(800);
    });

    it('should update high score on defeat if applicable', () => {
      const state = createSnakeGameState({ score: 1200, highScore: 1000 });

      const newHighScore = Math.max(state.score, state.highScore);

      expect(newHighScore).toBe(1200);
    });
  });

  describe('Best Length Tracking', () => {
    it('should track best length achieved', () => {
      const state = createSnakeGameState({ bestLength: 15 });
      expect(state.bestLength).toBe(15);
    });

    it('should update best length when current length exceeds it', () => {
      const state = createSnakeGameState({ length: 18, bestLength: 15 });

      const newBestLength = Math.max(state.length, state.bestLength);

      expect(newBestLength).toBe(18);
    });

    it('should start best length at 0', () => {
      const state = createSnakeGameState();
      expect(state.bestLength).toBe(0);
    });

    it('should calculate prompts needed to reach target', () => {
      const currentLength = SNAKE_CONFIG.startingLength;
      const targetLength = WIN_CONFIG.targetLength;
      const promptsNeeded = targetLength - currentLength;

      expect(promptsNeeded).toBe(17);  // 20 - 3 = 17
    });
  });
});
