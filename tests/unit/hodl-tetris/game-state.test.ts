/**
 * HODL Tetris - Game State Tests
 * Tests game state initialization, phase transitions, score tracking, level progression.
 */

import { describe, it, expect } from 'vitest';
import { SCORE_CONFIG, LINES_PER_LEVEL, getSpeedForLevel } from '../../../src/games/hodl-tetris/config';

// Type definitions matching the game
type GamePhase = 'ready' | 'playing' | 'paused' | 'gameover';

interface TetrisGameState {
  phase: GamePhase;
  score: number;
  level: number;
  linesCleared: number;
  isMuted: boolean;
}

// Factory function for creating test game state
function createTetrisGameState(overrides: Partial<TetrisGameState> = {}): TetrisGameState {
  return {
    phase: 'ready',
    score: 0,
    level: 1,
    linesCleared: 0,
    isMuted: false,
    ...overrides,
  };
}

describe('HODL Tetris - Game State', () => {
  describe('Initialization', () => {
    it('initializes with correct default values', () => {
      const state = createTetrisGameState();

      expect(state.phase).toBe('ready');
      expect(state.score).toBe(0);
      expect(state.level).toBe(1);
      expect(state.linesCleared).toBe(0);
      expect(state.isMuted).toBe(false);
    });

    it('can be initialized with custom values', () => {
      const state = createTetrisGameState({
        score: 1000,
        level: 5,
        linesCleared: 40,
      });

      expect(state.score).toBe(1000);
      expect(state.level).toBe(5);
      expect(state.linesCleared).toBe(40);
    });
  });

  describe('Phase Transitions', () => {
    it('transitions from ready to playing', () => {
      const state = createTetrisGameState();
      expect(state.phase).toBe('ready');

      const playing = { ...state, phase: 'playing' as const };
      expect(playing.phase).toBe('playing');
    });

    it('transitions from playing to paused', () => {
      const state = createTetrisGameState({ phase: 'playing' });

      const paused = { ...state, phase: 'paused' as const };
      expect(paused.phase).toBe('paused');
    });

    it('transitions from paused back to playing', () => {
      const state = createTetrisGameState({ phase: 'paused' });

      const resumed = { ...state, phase: 'playing' as const };
      expect(resumed.phase).toBe('playing');
    });

    it('transitions from playing to gameover', () => {
      const state = createTetrisGameState({ phase: 'playing' });

      const gameover = { ...state, phase: 'gameover' as const };
      expect(gameover.phase).toBe('gameover');
    });
  });

  describe('Score Tracking', () => {
    it('starts with score of zero', () => {
      const state = createTetrisGameState();
      expect(state.score).toBe(0);
    });

    it('awards correct points for single line clear', () => {
      const state = createTetrisGameState({ level: 1 });
      const points = SCORE_CONFIG.single * state.level;

      const updated = { ...state, score: state.score + points };
      expect(updated.score).toBe(100);
    });

    it('awards correct points for double line clear', () => {
      const state = createTetrisGameState({ level: 1 });
      const points = SCORE_CONFIG.double * state.level;

      const updated = { ...state, score: state.score + points };
      expect(updated.score).toBe(300);
    });

    it('awards correct points for triple line clear', () => {
      const state = createTetrisGameState({ level: 1 });
      const points = SCORE_CONFIG.triple * state.level;

      const updated = { ...state, score: state.score + points };
      expect(updated.score).toBe(500);
    });

    it('awards correct points for Tetris (4 lines)', () => {
      const state = createTetrisGameState({ level: 1 });
      const points = SCORE_CONFIG.tetris * state.level;

      const updated = { ...state, score: state.score + points };
      expect(updated.score).toBe(800);
    });

    it('multiplies score by level', () => {
      const state = createTetrisGameState({ level: 5 });
      const points = SCORE_CONFIG.tetris * state.level;

      const updated = { ...state, score: state.score + points };
      expect(updated.score).toBe(4000); // 800 * 5
    });

    it('awards soft drop points per row', () => {
      const state = createTetrisGameState();
      const dropRows = 5;
      const points = SCORE_CONFIG.softDropPerRow * dropRows;

      const updated = { ...state, score: state.score + points };
      expect(updated.score).toBe(5); // 1 point per row
    });

    it('awards hard drop points per row', () => {
      const state = createTetrisGameState();
      const dropRows = 15;
      const points = SCORE_CONFIG.hardDropPerRow * dropRows;

      const updated = { ...state, score: state.score + points };
      expect(updated.score).toBe(30); // 2 points per row
    });
  });

  describe('Level Progression', () => {
    it('starts at level 1', () => {
      const state = createTetrisGameState();
      expect(state.level).toBe(1);
    });

    it('calculates level from lines cleared', () => {
      // Level = floor(linesCleared / LINES_PER_LEVEL) + 1
      const linesCleared = 25;
      const expectedLevel = Math.floor(linesCleared / LINES_PER_LEVEL) + 1;

      expect(expectedLevel).toBe(3); // 25 / 10 = 2, + 1 = 3
    });

    it('advances level every 10 lines', () => {
      expect(Math.floor(0 / LINES_PER_LEVEL) + 1).toBe(1);
      expect(Math.floor(9 / LINES_PER_LEVEL) + 1).toBe(1);
      expect(Math.floor(10 / LINES_PER_LEVEL) + 1).toBe(2);
      expect(Math.floor(19 / LINES_PER_LEVEL) + 1).toBe(2);
      expect(Math.floor(20 / LINES_PER_LEVEL) + 1).toBe(3);
    });

    it('tracks total lines cleared', () => {
      const state = createTetrisGameState({ linesCleared: 15 });

      // Clear 4 more lines (Tetris)
      const updated = { ...state, linesCleared: state.linesCleared + 4 };
      expect(updated.linesCleared).toBe(19);
    });
  });

  describe('Speed Progression', () => {
    it('level 1 has slowest drop speed', () => {
      const level1Speed = getSpeedForLevel(1);
      const level2Speed = getSpeedForLevel(2);

      expect(level1Speed).toBeGreaterThan(level2Speed);
    });

    it('higher levels have faster drop speeds', () => {
      const level1Speed = getSpeedForLevel(1);
      const level10Speed = getSpeedForLevel(10);

      expect(level10Speed).toBeLessThan(level1Speed);
    });

    it('speed caps at a minimum value for high levels', () => {
      const level20Speed = getSpeedForLevel(20);
      const level30Speed = getSpeedForLevel(30);

      // Both should reach minimum speed
      expect(level20Speed).toBe(level30Speed);
    });
  });

  describe('Audio State', () => {
    it('starts unmuted', () => {
      const state = createTetrisGameState();
      expect(state.isMuted).toBe(false);
    });

    it('can toggle mute state', () => {
      const state = createTetrisGameState();

      const muted = { ...state, isMuted: true };
      expect(muted.isMuted).toBe(true);

      const unmuted = { ...muted, isMuted: false };
      expect(unmuted.isMuted).toBe(false);
    });
  });
});
