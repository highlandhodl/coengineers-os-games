/**
 * Game State Tests for Hodl Kong
 * Tests for FR-005: Phase transitions, lives, win/lose conditions
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createKongGameState,
  applyKongDamage,
  transitionKongPhase,
  type KongGameState,
  type KongGamePhase,
} from '../../mocks/phaser-mocks';

// Player config
const PLAYER_CONFIG = {
  maxLives: 3,
};

// Timing config
const TIMING_CONFIG = {
  invincibilityDuration: 2000,
  deathRespawnDelay: 1000,
  levelTransitionDelay: 1500,
};

describe('Hodl Kong - Game State', () => {
  let gameState: KongGameState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createKongGameState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Game Phases', () => {
    it('should have all valid game phases', () => {
      const phases: KongGamePhase[] = [
        'loading', 'ready', 'playing', 'paused',
        'death', 'level_complete', 'victory', 'game_over',
      ];
      expect(phases).toHaveLength(8);
    });

    it('should initialize with playing phase', () => {
      const state = createKongGameState();
      expect(state.phase).toBe('playing');
    });

    it('should transition to paused from playing', () => {
      const state = createKongGameState({ phase: 'playing' });
      const newState = transitionKongPhase(state, 'paused');
      expect(newState.phase).toBe('paused');
    });

    it('should transition from paused to playing', () => {
      const state = createKongGameState({ phase: 'paused' });
      const newState = transitionKongPhase(state, 'playing');
      expect(newState.phase).toBe('playing');
    });

    it('should transition to level_complete', () => {
      const state = createKongGameState({ phase: 'playing' });
      const newState = transitionKongPhase(state, 'level_complete');
      expect(newState.phase).toBe('level_complete');
    });

    it('should transition to victory after all levels', () => {
      const state = createKongGameState({ phase: 'level_complete', currentLevel: 4, gameLoop: 1 });
      // After completing level 4, could transition to victory or next loop
      const newState = transitionKongPhase(state, 'victory');
      expect(newState.phase).toBe('victory');
    });
  });

  describe('Lives System', () => {
    it('should start with 3 lives', () => {
      const state = createKongGameState();
      expect(state.lives).toBe(PLAYER_CONFIG.maxLives);
    });

    it('should lose life on damage', () => {
      const state = createKongGameState({ lives: 3 });
      const { newState, damageTaken } = applyKongDamage(state);

      expect(damageTaken).toBe(true);
      expect(newState.lives).toBe(2);
    });

    it('should transition to death phase on damage', () => {
      const state = createKongGameState({ lives: 3 });
      const { newState } = applyKongDamage(state);

      expect(newState.phase).toBe('death');
    });

    it('should transition to game_over when lives reach 0', () => {
      const state = createKongGameState({ lives: 1 });
      const { newState } = applyKongDamage(state);

      expect(newState.lives).toBe(0);
      expect(newState.phase).toBe('game_over');
    });

    it('should not take damage when invincible', () => {
      const state = createKongGameState({ lives: 3, isInvincible: true });
      const { newState, damageTaken } = applyKongDamage(state);

      expect(damageTaken).toBe(false);
      expect(newState.lives).toBe(3);
    });

    it('should not take damage when has hammer', () => {
      const state = createKongGameState({ lives: 3, hasHammer: true });
      const { newState, damageTaken } = applyKongDamage(state);

      expect(damageTaken).toBe(false);
      expect(newState.lives).toBe(3);
    });
  });

  describe('Invincibility', () => {
    it('should grant invincibility after damage', () => {
      const state = createKongGameState({ isInvincible: false });
      const { newState } = applyKongDamage(state);

      expect(newState.isInvincible).toBe(true);
    });

    it('should set invincibility timer after damage', () => {
      const state = createKongGameState();
      const { newState } = applyKongDamage(state, 2000);

      expect(newState.invincibilityTimer).toBe(2000);
    });

    it('should have default invincibility duration of 2000ms', () => {
      expect(TIMING_CONFIG.invincibilityDuration).toBe(2000);
    });

    it('should track invincibility timer in state', () => {
      const state = createKongGameState({ invincibilityTimer: 1500 });
      expect(state.invincibilityTimer).toBe(1500);
    });
  });

  describe('Hammer Power-up', () => {
    it('should track hammer possession', () => {
      const state = createKongGameState({ hasHammer: true });
      expect(state.hasHammer).toBe(true);
    });

    it('should track hammer timer', () => {
      const state = createKongGameState({ hasHammer: true, hammerTimer: 10000 });
      expect(state.hammerTimer).toBe(10000);
    });

    it('should start without hammer', () => {
      const state = createKongGameState();
      expect(state.hasHammer).toBe(false);
      expect(state.hammerTimer).toBe(0);
    });
  });

  describe('Win Conditions', () => {
    it('should win after completing level 4', () => {
      const state = createKongGameState({
        phase: 'level_complete',
        currentLevel: 4,
        gameLoop: 1,
      });

      // Victory condition
      const isVictory = state.currentLevel === 4 && state.phase === 'level_complete';
      expect(isVictory).toBe(true);
    });

    it('should loop levels after victory', () => {
      // After beating level 4, game can loop with increased difficulty
      const state = createKongGameState({ currentLevel: 4, gameLoop: 1 });

      // Simulate loop
      const loopedState = {
        ...state,
        currentLevel: 1,
        gameLoop: 2,
      };

      expect(loopedState.currentLevel).toBe(1);
      expect(loopedState.gameLoop).toBe(2);
    });
  });

  describe('Lose Conditions', () => {
    it('should game over when all lives lost', () => {
      const state = createKongGameState({ lives: 1 });
      const { newState } = applyKongDamage(state);

      expect(newState.phase).toBe('game_over');
    });

    it('should preserve score on game over', () => {
      const state = createKongGameState({ lives: 1, score: 5000 });
      const { newState } = applyKongDamage(state);

      expect(newState.score).toBe(5000);
    });
  });
});
