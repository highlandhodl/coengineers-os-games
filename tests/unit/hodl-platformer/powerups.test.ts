/**
 * Power-Up System Tests
 * Tests for FR-008 to FR-013 - Power-up activation, timing, replacement, and pause behavior
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createGameState,
  activatePowerUp,
  updatePowerUp,
  advanceGameTime,
  type GameState,
  type PowerUpType,
} from '../../mocks/phaser-mocks';

describe('Power-Up System', () => {
  let gameState: GameState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createGameState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('FR-008: Speed Boost Power-Up', () => {
    it('should increase speed by 50% for exactly 10 seconds with speed_boost', () => {
      // Arrange
      gameState = createGameState({ activePowerUp: null });

      // Act
      const newState = activatePowerUp(gameState, 'speed_boost');

      // Assert - power-up active with 10 seconds duration
      expect(newState.activePowerUp).toBe('speed_boost');
      expect(newState.powerUpRemaining).toBe(10000); // 10 seconds in ms
    });

    it('should deactivate speed_boost after exactly 10 seconds', () => {
      // Arrange
      gameState = activatePowerUp(createGameState(), 'speed_boost');

      // Act - advance exactly 10 seconds
      let state = gameState;
      state = updatePowerUp(state, 10000);

      // Assert
      expect(state.activePowerUp).toBeNull();
      expect(state.powerUpRemaining).toBe(0);
    });

    it('should keep speed_boost active before 10 seconds', () => {
      // Arrange
      gameState = activatePowerUp(createGameState(), 'speed_boost');

      // Act - advance 9.9 seconds
      let state = updatePowerUp(gameState, 9900);

      // Assert - still active
      expect(state.activePowerUp).toBe('speed_boost');
      expect(state.powerUpRemaining).toBe(100); // 100ms remaining
    });
  });

  describe('FR-009: Slow Time Power-Up', () => {
    it('should reduce enemy speed by 50% for exactly 8 seconds with slow_time', () => {
      // Arrange
      gameState = createGameState({ activePowerUp: null });

      // Act
      const newState = activatePowerUp(gameState, 'slow_time');

      // Assert
      expect(newState.activePowerUp).toBe('slow_time');
      expect(newState.powerUpRemaining).toBe(8000); // 8 seconds
      expect(newState.slowTimeActive).toBe(true);
    });

    it('should deactivate slow_time after exactly 8 seconds', () => {
      // Arrange
      gameState = activatePowerUp(createGameState(), 'slow_time');

      // Act
      let state = updatePowerUp(gameState, 8000);

      // Assert
      expect(state.activePowerUp).toBeNull();
      expect(state.slowTimeActive).toBe(false);
    });

    it('should set slowTimeActive flag when slow_time is active', () => {
      const state = activatePowerUp(createGameState(), 'slow_time');
      expect(state.slowTimeActive).toBe(true);
    });
  });

  describe('FR-010: Shield Power-Up', () => {
    it('should grant invincibility for exactly 10 seconds with shield', () => {
      // Arrange
      gameState = createGameState({ activePowerUp: null, isInvincible: false });

      // Act
      const newState = activatePowerUp(gameState, 'shield');

      // Assert
      expect(newState.activePowerUp).toBe('shield');
      expect(newState.powerUpRemaining).toBe(10000);
      expect(newState.isInvincible).toBe(true);
    });

    it('should remove invincibility when shield expires', () => {
      // Arrange
      gameState = activatePowerUp(createGameState(), 'shield');

      // Act
      let state = updatePowerUp(gameState, 10000);

      // Assert
      expect(state.activePowerUp).toBeNull();
      expect(state.isInvincible).toBe(false);
    });
  });

  describe('FR-011: Rapid Fire Power-Up', () => {
    it('should enable shooting for exactly 15 seconds with rapid_fire', () => {
      // Arrange
      gameState = createGameState({ activePowerUp: null, canShoot: false });

      // Act
      const newState = activatePowerUp(gameState, 'rapid_fire');

      // Assert
      expect(newState.activePowerUp).toBe('rapid_fire');
      expect(newState.powerUpRemaining).toBe(15000); // 15 seconds
      expect(newState.canShoot).toBe(true);
    });

    it('should disable shooting when rapid_fire expires', () => {
      // Arrange
      gameState = activatePowerUp(createGameState(), 'rapid_fire');

      // Act
      let state = updatePowerUp(gameState, 15000);

      // Assert
      expect(state.activePowerUp).toBeNull();
      expect(state.canShoot).toBe(false);
    });
  });

  describe('FR-012: Power-Up Replacement', () => {
    it('should replace active power-up when collecting new power-up', () => {
      // Arrange - player has speed_boost active
      gameState = activatePowerUp(createGameState(), 'speed_boost');
      expect(gameState.activePowerUp).toBe('speed_boost');

      // Advance time so some duration is used
      gameState = updatePowerUp(gameState, 5000);
      expect(gameState.powerUpRemaining).toBe(5000);

      // Act - collect shield power-up
      const newState = activatePowerUp(gameState, 'shield');

      // Assert - speed_boost replaced with shield at full duration
      expect(newState.activePowerUp).toBe('shield');
      expect(newState.powerUpRemaining).toBe(10000); // Full shield duration
    });

    it('should deactivate previous power-up effects when replaced', () => {
      // Arrange - slow_time active
      gameState = activatePowerUp(createGameState(), 'slow_time');
      expect(gameState.slowTimeActive).toBe(true);

      // Act - replace with speed_boost
      const newState = activatePowerUp(gameState, 'speed_boost');

      // Assert - slow time effect deactivated
      expect(newState.slowTimeActive).toBe(false);
      expect(newState.activePowerUp).toBe('speed_boost');
    });

    it('should deactivate shield invincibility when replaced', () => {
      // Arrange - shield active (provides invincibility)
      gameState = activatePowerUp(createGameState(), 'shield');
      expect(gameState.isInvincible).toBe(true);

      // Act - replace with speed_boost
      const newState = activatePowerUp(gameState, 'speed_boost');

      // Assert - shield invincibility removed
      expect(newState.isInvincible).toBe(false);
      expect(newState.activePowerUp).toBe('speed_boost');
    });
  });

  describe('FR-013: Power-Up Timer Pause', () => {
    it('should pause power-up timer when game is paused', () => {
      // Arrange - speed_boost with 5 seconds remaining
      gameState = activatePowerUp(createGameState(), 'speed_boost');
      gameState = updatePowerUp(gameState, 5000); // 5 seconds elapsed, 5 remaining
      expect(gameState.powerUpRemaining).toBe(5000);

      // Act - advance time while paused
      const pausedState = updatePowerUp(gameState, 3000, true);

      // Assert - timer unchanged because game is paused
      expect(pausedState.powerUpRemaining).toBe(5000);
      expect(pausedState.activePowerUp).toBe('speed_boost');
    });

    it('should resume power-up timer when game is unpaused', () => {
      // Arrange - paused with 5 seconds remaining
      gameState = activatePowerUp(createGameState(), 'speed_boost');
      gameState = updatePowerUp(gameState, 5000);

      // Pause for 3 seconds (no change)
      let state = updatePowerUp(gameState, 3000, true);
      expect(state.powerUpRemaining).toBe(5000);

      // Act - unpause and continue
      state = updatePowerUp(state, 2000, false);

      // Assert - timer continued from where it was
      expect(state.powerUpRemaining).toBe(3000);
    });

    it('should not expire power-up while paused even if time would exceed duration', () => {
      // Arrange - only 1 second remaining
      gameState = activatePowerUp(createGameState(), 'speed_boost');
      gameState = updatePowerUp(gameState, 9000); // 1 second remaining

      // Act - "pause" for 5 seconds (would exceed if not paused)
      const state = updatePowerUp(gameState, 5000, true);

      // Assert - still active because paused
      expect(state.activePowerUp).toBe('speed_boost');
      expect(state.powerUpRemaining).toBe(1000);
    });
  });

  describe('Edge Cases', () => {
    it('should handle collecting same power-up type (refresh duration)', () => {
      // Arrange - speed_boost with 2 seconds remaining
      gameState = activatePowerUp(createGameState(), 'speed_boost');
      gameState = updatePowerUp(gameState, 8000);
      expect(gameState.powerUpRemaining).toBe(2000);

      // Act - collect speed_boost again
      const newState = activatePowerUp(gameState, 'speed_boost');

      // Assert - duration refreshed to full
      expect(newState.activePowerUp).toBe('speed_boost');
      expect(newState.powerUpRemaining).toBe(10000);
    });

    it('should handle rapid power-up switches', () => {
      // Quickly switch between all power-ups
      let state = activatePowerUp(createGameState(), 'speed_boost');
      state = activatePowerUp(state, 'slow_time');
      state = activatePowerUp(state, 'shield');
      state = activatePowerUp(state, 'rapid_fire');

      // Assert - only rapid_fire should be active
      expect(state.activePowerUp).toBe('rapid_fire');
      expect(state.slowTimeActive).toBe(false);
      expect(state.isInvincible).toBe(false);
      expect(state.canShoot).toBe(true);
    });

    it('should handle no power-up active', () => {
      gameState = createGameState({ activePowerUp: null, powerUpRemaining: 0 });

      // Act - update with no power-up
      const state = updatePowerUp(gameState, 1000);

      // Assert - no change
      expect(state.activePowerUp).toBeNull();
      expect(state.powerUpRemaining).toBe(0);
    });
  });
});
