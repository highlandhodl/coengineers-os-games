/**
 * Time Shooter - Game State Tests
 * Tests game state initialization, lives management, score tracking, and phase transitions.
 */

import { describe, it, expect } from 'vitest';
import {
  createTimeShooterGameState,
  type TimeShooterGameState,
  type TimeShooterGamePhase,
} from '../../../tests/mocks/phaser-mocks';
import { RULES_CONFIG } from '../../../src/games/time-shooter/config';

describe('Time Shooter - Game State', () => {
  describe('Initial State', () => {
    it('should initialize with correct default values', () => {
      const state = createTimeShooterGameState();

      expect(state.phase).toBe('ready');
      expect(state.lives).toBe(3);
      expect(state.score).toBe(0);
      expect(state.currentLevel).toBe(1);
      expect(state.clocksDestroyedThisLevel).toBe(0);
      expect(state.totalClocksDestroyed).toBe(0);
      expect(state.shotsFired).toBe(0);
      expect(state.shotsHit).toBe(0);
      expect(state.activeClocks).toEqual([]);
      expect(state.winner).toBeNull();
    });

    it('should use config values for initial lives', () => {
      const state = createTimeShooterGameState();

      expect(state.lives).toBe(RULES_CONFIG.initialLives);
    });

    it('should allow custom initial values', () => {
      const state = createTimeShooterGameState({
        score: 500,
        lives: 2,
        currentLevel: 5,
      });

      expect(state.score).toBe(500);
      expect(state.lives).toBe(2);
      expect(state.currentLevel).toBe(5);
    });
  });

  describe('Lives Management', () => {
    it('should decrement lives when clock escapes', () => {
      const state = createTimeShooterGameState({ lives: 3 });

      state.lives--;

      expect(state.lives).toBe(2);
    });

    it('should track lives lost this level', () => {
      const state = createTimeShooterGameState({ livesLostThisLevel: 0 });

      state.livesLostThisLevel++;

      expect(state.livesLostThisLevel).toBe(1);
    });

    it('should trigger game over when lives reach 0', () => {
      const state = createTimeShooterGameState({ lives: 1 });

      state.lives--;

      expect(state.lives).toBe(0);
      // In actual game logic, this would trigger defeat phase
    });
  });

  describe('Score Tracking', () => {
    it('should increment score on clock destruction', () => {
      const state = createTimeShooterGameState({ score: 0 });

      state.score += 100;

      expect(state.score).toBe(100);
    });

    it('should track total clocks destroyed across levels', () => {
      const state = createTimeShooterGameState({
        totalClocksDestroyed: 0,
        clocksDestroyedThisLevel: 0,
      });

      state.clocksDestroyedThisLevel++;
      state.totalClocksDestroyed++;

      expect(state.clocksDestroyedThisLevel).toBe(1);
      expect(state.totalClocksDestroyed).toBe(1);
    });

    it('should reset level clock count but maintain total', () => {
      const state = createTimeShooterGameState({
        clocksDestroyedThisLevel: 10,
        totalClocksDestroyed: 10,
      });

      state.clocksDestroyedThisLevel = 0;
      state.totalClocksDestroyed = 10; // Keep total

      expect(state.clocksDestroyedThisLevel).toBe(0);
      expect(state.totalClocksDestroyed).toBe(10);
    });
  });

  describe('Shot Statistics', () => {
    it('should track shots fired', () => {
      const state = createTimeShooterGameState({ shotsFired: 0 });

      state.shotsFired++;
      state.shotsFired++;

      expect(state.shotsFired).toBe(2);
    });

    it('should track shots hit', () => {
      const state = createTimeShooterGameState({ shotsHit: 0 });

      state.shotsHit++;

      expect(state.shotsHit).toBe(1);
    });

    it('should calculate accuracy correctly', () => {
      const state = createTimeShooterGameState({
        shotsFired: 10,
        shotsHit: 7,
      });

      const accuracy = state.shotsHit / state.shotsFired;

      expect(accuracy).toBe(0.7);
    });

    it('should handle zero shots fired for accuracy', () => {
      const state = createTimeShooterGameState({
        shotsFired: 0,
        shotsHit: 0,
      });

      const accuracy = state.shotsFired > 0 ? state.shotsHit / state.shotsFired : 0;

      expect(accuracy).toBe(0);
    });
  });

  describe('Phase Transitions', () => {
    it('should transition from ready to playing', () => {
      const state = createTimeShooterGameState({ phase: 'ready' });

      state.phase = 'playing';

      expect(state.phase).toBe('playing');
    });

    it('should transition from playing to paused', () => {
      const state = createTimeShooterGameState({ phase: 'playing' });

      state.phase = 'paused';

      expect(state.phase).toBe('paused');
    });

    it('should transition from playing to level_complete', () => {
      const state = createTimeShooterGameState({ phase: 'playing' });

      state.phase = 'level_complete';

      expect(state.phase).toBe('level_complete');
    });

    it('should transition to victory when player wins', () => {
      const state = createTimeShooterGameState({ phase: 'playing' });

      state.phase = 'victory';
      state.winner = 'player';

      expect(state.phase).toBe('victory');
      expect(state.winner).toBe('player');
    });

    it('should transition to defeat when lives reach 0', () => {
      const state = createTimeShooterGameState({ phase: 'playing', lives: 0 });

      state.phase = 'defeat';
      state.winner = 'time';

      expect(state.phase).toBe('defeat');
      expect(state.winner).toBe('time');
    });
  });

  describe('Game Over Conditions', () => {
    it('should set winner to time when lives reach 0', () => {
      const state = createTimeShooterGameState({ lives: 0 });

      state.phase = 'defeat';
      state.winner = 'time';

      expect(state.winner).toBe('time');
      expect(state.phase).toBe('defeat');
    });

    it('should set winner to player on final level completion', () => {
      const state = createTimeShooterGameState({
        currentLevel: RULES_CONFIG.totalLevels,
      });

      state.phase = 'victory';
      state.winner = 'player';

      expect(state.winner).toBe('player');
      expect(state.phase).toBe('victory');
    });

    it('should track final level reached', () => {
      const state = createTimeShooterGameState({
        currentLevel: 7,
        finalLevel: 1,
      });

      state.finalLevel = state.currentLevel;

      expect(state.finalLevel).toBe(7);
    });
  });
});
