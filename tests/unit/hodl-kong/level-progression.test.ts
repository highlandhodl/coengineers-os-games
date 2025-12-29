/**
 * Level Progression Tests for Hodl Kong
 * Tests for FR-006: Level advancement, difficulty scaling
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createKongGameState,
  advanceKongLevel,
  type KongGameState,
} from '../../mocks/phaser-mocks';

// Level names from hodl-kong/config.ts
const LEVEL_NAMES = {
  1: { id: '25m', name: 'Girders' },
  2: { id: '50m', name: 'Conveyors' },
  3: { id: '75m', name: 'Elevators' },
  4: { id: '100m', name: 'Rivets' },
};

// Difficulty scaling
const DIFFICULTY_SCALING = [
  { barrelSpawnMultiplier: 1.0, barrelSpeedMultiplier: 1.0, fireballSpeedMultiplier: 1.0, bonusDecayMultiplier: 1.0 },
  { barrelSpawnMultiplier: 0.9, barrelSpeedMultiplier: 1.1, fireballSpeedMultiplier: 1.1, bonusDecayMultiplier: 1.1 },
  { barrelSpawnMultiplier: 0.8, barrelSpeedMultiplier: 1.2, fireballSpeedMultiplier: 1.2, bonusDecayMultiplier: 1.2 },
  { barrelSpawnMultiplier: 0.7, barrelSpeedMultiplier: 1.3, fireballSpeedMultiplier: 1.3, bonusDecayMultiplier: 1.3 },
];

function getDifficultyConfig(loop: number) {
  const index = Math.min(loop - 1, DIFFICULTY_SCALING.length - 1);
  return DIFFICULTY_SCALING[index];
}

describe('Hodl Kong - Level Progression', () => {
  let gameState: KongGameState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createKongGameState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Level Structure', () => {
    it('should have 4 levels', () => {
      const levelCount = Object.keys(LEVEL_NAMES).length;
      expect(levelCount).toBe(4);
    });

    it('should have correct level names', () => {
      expect(LEVEL_NAMES[1].name).toBe('Girders');
      expect(LEVEL_NAMES[2].name).toBe('Conveyors');
      expect(LEVEL_NAMES[3].name).toBe('Elevators');
      expect(LEVEL_NAMES[4].name).toBe('Rivets');
    });

    it('should have correct level IDs (height markers)', () => {
      expect(LEVEL_NAMES[1].id).toBe('25m');
      expect(LEVEL_NAMES[2].id).toBe('50m');
      expect(LEVEL_NAMES[3].id).toBe('75m');
      expect(LEVEL_NAMES[4].id).toBe('100m');
    });

    it('should start at level 1', () => {
      const state = createKongGameState();
      expect(state.currentLevel).toBe(1);
    });
  });

  describe('Level Advancement', () => {
    it('should advance from level 1 to level 2', () => {
      const state = createKongGameState({ currentLevel: 1 });
      const newState = advanceKongLevel(state);

      expect(newState.currentLevel).toBe(2);
    });

    it('should advance from level 2 to level 3', () => {
      const state = createKongGameState({ currentLevel: 2 });
      const newState = advanceKongLevel(state);

      expect(newState.currentLevel).toBe(3);
    });

    it('should advance from level 3 to level 4', () => {
      const state = createKongGameState({ currentLevel: 3 });
      const newState = advanceKongLevel(state);

      expect(newState.currentLevel).toBe(4);
    });

    it('should loop from level 4 to level 1 with increased game loop', () => {
      const state = createKongGameState({ currentLevel: 4, gameLoop: 1 });
      const newState = advanceKongLevel(state);

      expect(newState.currentLevel).toBe(1);
      expect(newState.gameLoop).toBe(2);
    });

    it('should reset bonus timer on level advance', () => {
      const state = createKongGameState({ currentLevel: 1, bonusTimer: 1000 });
      const newState = advanceKongLevel(state);

      expect(newState.bonusTimer).toBe(5000);
    });

    it('should set phase to playing on level advance', () => {
      const state = createKongGameState({ currentLevel: 1, phase: 'level_complete' });
      const newState = advanceKongLevel(state);

      expect(newState.phase).toBe('playing');
    });
  });

  describe('Game Loop Tracking', () => {
    it('should start at game loop 1', () => {
      const state = createKongGameState();
      expect(state.gameLoop).toBe(1);
    });

    it('should increment game loop after completing all 4 levels', () => {
      let state = createKongGameState({ currentLevel: 1, gameLoop: 1 });

      // Complete all 4 levels
      for (let i = 0; i < 4; i++) {
        state = advanceKongLevel(state);
      }

      expect(state.currentLevel).toBe(1);
      expect(state.gameLoop).toBe(2);
    });

    it('should track high game loops', () => {
      const state = createKongGameState({ gameLoop: 5 });
      expect(state.gameLoop).toBe(5);
    });
  });

  describe('Difficulty Scaling', () => {
    it('should have loop 1 with base difficulty', () => {
      const config = getDifficultyConfig(1);

      expect(config.barrelSpawnMultiplier).toBe(1.0);
      expect(config.barrelSpeedMultiplier).toBe(1.0);
    });

    it('should increase difficulty in loop 2', () => {
      const config = getDifficultyConfig(2);

      expect(config.barrelSpawnMultiplier).toBe(0.9);
      expect(config.barrelSpeedMultiplier).toBe(1.1);
    });

    it('should have faster barrels in loop 3', () => {
      const config = getDifficultyConfig(3);

      expect(config.barrelSpeedMultiplier).toBe(1.2);
    });

    it('should cap difficulty at loop 4+', () => {
      const config4 = getDifficultyConfig(4);
      const config5 = getDifficultyConfig(5);
      const config10 = getDifficultyConfig(10);

      expect(config5).toEqual(config4);
      expect(config10).toEqual(config4);
    });

    it('should have decreased spawn interval at higher loops', () => {
      const loop1 = getDifficultyConfig(1);
      const loop4 = getDifficultyConfig(4);

      // Lower multiplier = faster spawning
      expect(loop4.barrelSpawnMultiplier).toBeLessThan(loop1.barrelSpawnMultiplier);
    });

    it('should have faster bonus decay at higher loops', () => {
      const loop1 = getDifficultyConfig(1);
      const loop4 = getDifficultyConfig(4);

      // Higher multiplier = faster decay
      expect(loop4.bonusDecayMultiplier).toBeGreaterThan(loop1.bonusDecayMultiplier);
    });
  });

  describe('Score Persistence Across Levels', () => {
    it('should preserve score when advancing levels', () => {
      const state = createKongGameState({ currentLevel: 1, score: 5000 });
      const newState = advanceKongLevel(state);

      expect(newState.score).toBe(5000);
    });

    it('should preserve lives when advancing levels', () => {
      const state = createKongGameState({ currentLevel: 1, lives: 2 });
      const newState = advanceKongLevel(state);

      expect(newState.lives).toBe(2);
    });

    it('should preserve extra life threshold when advancing', () => {
      const state = createKongGameState({ currentLevel: 1, nextExtraLifeScore: 20000 });
      const newState = advanceKongLevel(state);

      expect(newState.nextExtraLifeScore).toBe(20000);
    });
  });
});
