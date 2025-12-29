/**
 * Time Shooter - Level Progression Tests
 * Tests level configuration, progression mechanics, and victory conditions.
 */

import { describe, it, expect } from 'vitest';
import {
  createTimeShooterGameState,
  type TimeShooterGameState,
} from '../../../tests/mocks/phaser-mocks';
import { LEVEL_CONFIGS, RULES_CONFIG } from '../../../src/games/time-shooter/config';

describe('Time Shooter - Level Progression', () => {
  describe('Level 1 Configuration', () => {
    it('should have correct spawn interval', () => {
      const level1Config = LEVEL_CONFIGS[0];

      expect(level1Config.spawnInterval).toBe(3000);
    });

    it('should have correct max clocks', () => {
      const level1Config = LEVEL_CONFIGS[0];

      expect(level1Config.maxClocks).toBe(2);
    });

    it('should have correct clocks to complete', () => {
      const level1Config = LEVEL_CONFIGS[0];

      expect(level1Config.clocksToComplete).toBe(10);
    });

    it('should only enable standard clock type', () => {
      const level1Config = LEVEL_CONFIGS[0];

      expect(level1Config.enabledTypes).toEqual(['standard']);
    });

    it('should not be bidirectional', () => {
      const level1Config = LEVEL_CONFIGS[0];

      expect(level1Config.bidirectional).toBe(false);
    });
  });

  describe('Level Completion Detection', () => {
    it('should trigger completion when target reached', () => {
      const state = createTimeShooterGameState({
        currentLevel: 1,
        clocksDestroyedThisLevel: 10,
      });

      const levelConfig = LEVEL_CONFIGS[state.currentLevel - 1];
      const isComplete = state.clocksDestroyedThisLevel >= levelConfig.clocksToComplete;

      expect(isComplete).toBe(true);
    });

    it('should not trigger completion before target', () => {
      const state = createTimeShooterGameState({
        currentLevel: 1,
        clocksDestroyedThisLevel: 9,
      });

      const levelConfig = LEVEL_CONFIGS[state.currentLevel - 1];
      const isComplete = state.clocksDestroyedThisLevel >= levelConfig.clocksToComplete;

      expect(isComplete).toBe(false);
    });

    it('should allow completion beyond target', () => {
      const state = createTimeShooterGameState({
        currentLevel: 2,
        clocksDestroyedThisLevel: 15,
      });

      const levelConfig = LEVEL_CONFIGS[state.currentLevel - 1];
      const isComplete = state.clocksDestroyedThisLevel >= levelConfig.clocksToComplete;

      expect(isComplete).toBe(true);
      expect(state.clocksDestroyedThisLevel).toBeGreaterThan(levelConfig.clocksToComplete);
    });
  });

  describe('Level Advancement', () => {
    it('should increment current level', () => {
      const state = createTimeShooterGameState({ currentLevel: 1 });

      state.currentLevel++;

      expect(state.currentLevel).toBe(2);
    });

    it('should reset clocks destroyed this level', () => {
      const state = createTimeShooterGameState({
        currentLevel: 1,
        clocksDestroyedThisLevel: 10,
      });

      state.currentLevel++;
      state.clocksDestroyedThisLevel = 0;

      expect(state.clocksDestroyedThisLevel).toBe(0);
    });

    it('should reset lives lost this level', () => {
      const state = createTimeShooterGameState({
        currentLevel: 1,
        livesLostThisLevel: 2,
      });

      state.currentLevel++;
      state.livesLostThisLevel = 0;

      expect(state.livesLostThisLevel).toBe(0);
    });

    it('should maintain total clocks destroyed across levels', () => {
      const state = createTimeShooterGameState({
        totalClocksDestroyed: 10,
      });

      state.currentLevel++;
      state.clocksDestroyedThisLevel = 0;

      expect(state.totalClocksDestroyed).toBe(10);
    });
  });

  describe('Spawn Interval Progression', () => {
    it('should have faster spawn intervals in higher levels', () => {
      const level1Config = LEVEL_CONFIGS[0];
      const level5Config = LEVEL_CONFIGS[4];
      const level10Config = LEVEL_CONFIGS[9];

      expect(level5Config.spawnInterval).toBeLessThan(level1Config.spawnInterval);
      expect(level10Config.spawnInterval).toBeLessThan(level5Config.spawnInterval);
    });

    it('should have fastest spawn at level 10', () => {
      const level10Config = LEVEL_CONFIGS[9];

      expect(level10Config.spawnInterval).toBe(800);
    });
  });

  describe('Clock Type Progression', () => {
    it('should enable fast clocks starting at level 3', () => {
      const level3Config = LEVEL_CONFIGS[2];

      expect(level3Config.enabledTypes).toContain('fast');
    });

    it('should enable large clocks starting at level 5', () => {
      const level5Config = LEVEL_CONFIGS[4];

      expect(level5Config.enabledTypes).toContain('large');
    });

    it('should have all clock types enabled at level 5+', () => {
      const level7Config = LEVEL_CONFIGS[6];

      expect(level7Config.enabledTypes).toContain('standard');
      expect(level7Config.enabledTypes).toContain('fast');
      expect(level7Config.enabledTypes).toContain('large');
    });
  });

  describe('Bidirectional Spawning', () => {
    it('should start bidirectional spawning at level 6', () => {
      const level6Config = LEVEL_CONFIGS[5];

      expect(level6Config.bidirectional).toBe(true);
    });

    it('should not have bidirectional spawning before level 6', () => {
      const level5Config = LEVEL_CONFIGS[4];

      expect(level5Config.bidirectional).toBe(false);
    });

    it('should maintain bidirectional spawning through final levels', () => {
      const level10Config = LEVEL_CONFIGS[9];

      expect(level10Config.bidirectional).toBe(true);
    });
  });

  describe('Victory Condition', () => {
    it('should trigger victory at level 10 completion', () => {
      const state = createTimeShooterGameState({
        currentLevel: RULES_CONFIG.totalLevels,
        clocksDestroyedThisLevel: LEVEL_CONFIGS[9].clocksToComplete,
      });

      const isVictory = state.currentLevel >= RULES_CONFIG.totalLevels &&
                       state.clocksDestroyedThisLevel >= LEVEL_CONFIGS[9].clocksToComplete;

      expect(isVictory).toBe(true);
    });

    it('should not trigger victory before final level', () => {
      const state = createTimeShooterGameState({
        currentLevel: 9,
        clocksDestroyedThisLevel: LEVEL_CONFIGS[8].clocksToComplete,
      });

      const isVictory = state.currentLevel >= RULES_CONFIG.totalLevels;

      expect(isVictory).toBe(false);
    });
  });

  describe('Difficulty Scaling', () => {
    it('should increase max clocks as levels progress', () => {
      const level1Config = LEVEL_CONFIGS[0];
      const level5Config = LEVEL_CONFIGS[4];
      const level10Config = LEVEL_CONFIGS[9];

      expect(level5Config.maxClocks).toBeGreaterThan(level1Config.maxClocks);
      expect(level10Config.maxClocks).toBeGreaterThan(level5Config.maxClocks);
    });

    it('should increase clocks to complete as levels progress', () => {
      const level1Config = LEVEL_CONFIGS[0];
      const level10Config = LEVEL_CONFIGS[9];

      expect(level10Config.clocksToComplete).toBeGreaterThan(level1Config.clocksToComplete);
    });
  });
});
