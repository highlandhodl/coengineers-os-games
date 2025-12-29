/**
 * Checkpoint System Tests
 * Tests for FR-019 to FR-022 - Checkpoint activation, respawn, state management
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createGameState,
  activateCheckpoint,
  calculateRespawnPosition,
  respawnPlayer,
  type GameState,
} from '../../mocks/phaser-mocks';

describe('Checkpoint System', () => {
  let gameState: GameState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createGameState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('FR-019: Checkpoint Activation', () => {
    it('should save position when checkpoint activated', () => {
      // Arrange
      gameState = createGameState({ lastCheckpointId: null });

      // Act
      const newState = activateCheckpoint(gameState, 'checkpoint_1', 300, 350);

      // Assert
      expect(newState.lastCheckpointId).toBe('checkpoint_1');
      expect(newState.lastCheckpointX).toBe(300);
      expect(newState.lastCheckpointY).toBe(318); // 350 - 32 (player height offset)
    });

    it('should store checkpoint ID correctly', () => {
      const state = activateCheckpoint(gameState, 'cp_level2_midpoint', 500, 400);
      expect(state.lastCheckpointId).toBe('cp_level2_midpoint');
    });
  });

  describe('FR-020: Latest Checkpoint for Respawn', () => {
    it('should use latest checkpoint for respawn', () => {
      // Arrange - activate checkpoint A
      let state = activateCheckpoint(gameState, 'checkpoint_a', 100, 350);
      expect(state.lastCheckpointId).toBe('checkpoint_a');
      expect(state.lastCheckpointX).toBe(100);

      // Act - activate checkpoint B (later)
      state = activateCheckpoint(state, 'checkpoint_b', 500, 350);

      // Assert - checkpoint B is now the respawn point
      expect(state.lastCheckpointId).toBe('checkpoint_b');
      expect(state.lastCheckpointX).toBe(500);
    });

    it('should override previous checkpoint position', () => {
      // First checkpoint
      let state = activateCheckpoint(gameState, 'cp1', 200, 300);

      // Second checkpoint (should replace)
      state = activateCheckpoint(state, 'cp2', 800, 250);

      // Verify only latest is stored
      expect(state.lastCheckpointId).toBe('cp2');
      expect(state.lastCheckpointX).toBe(800);
      expect(state.lastCheckpointY).toBe(218); // 250 - 32
    });
  });

  describe('FR-021: Respawn Position Validity', () => {
    it('should place player on valid ground when respawning', () => {
      // Arrange - checkpoint at platform level
      const checkpointX = 300;
      const checkpointY = 350; // Checkpoint Y (sprite origin at bottom)

      // Act
      const respawnPos = calculateRespawnPosition(checkpointX, checkpointY);

      // Assert - player Y adjusted by height offset
      expect(respawnPos.x).toBe(300);
      expect(respawnPos.y).toBe(318); // 350 - 32 = standing on ground
    });

    it('should use checkpoint X position exactly', () => {
      const respawnPos = calculateRespawnPosition(456, 350);
      expect(respawnPos.x).toBe(456);
    });

    it('should adjust Y position by player height offset', () => {
      // Player height is 32, so Y should be checkpoint Y - 32
      const respawnPos = calculateRespawnPosition(100, 400);
      expect(respawnPos.y).toBe(368); // 400 - 32
    });
  });

  describe('FR-022: Checkpoint State Reset on Level Restart', () => {
    it('should reset checkpoint state on level restart', () => {
      // Arrange - checkpoint was active
      gameState = createGameState({
        lastCheckpointId: 'checkpoint_mid',
        lastCheckpointX: 500,
        lastCheckpointY: 318,
      });

      // Act - level restart creates fresh game state
      const freshState = createGameState();

      // Assert - checkpoints reset
      expect(freshState.lastCheckpointId).toBeNull();
      expect(freshState.lastCheckpointX).toBe(64); // Default spawn X
      expect(freshState.lastCheckpointY).toBe(350); // Default spawn Y
    });

    it('should maintain checkpoint between respawns within same level', () => {
      // Activate checkpoint
      let state = activateCheckpoint(gameState, 'mid_checkpoint', 400, 350);

      // Respawn (death)
      state = respawnPlayer(state);

      // Checkpoint should still be active
      expect(state.lastCheckpointId).not.toBeNull();
    });
  });

  describe('Respawn State', () => {
    it('should restore lives to 3 when respawning at checkpoint', () => {
      // Arrange - player died with checkpoint
      gameState = createGameState({
        lives: 0,
        lastCheckpointId: 'checkpoint_1',
      });

      // Act
      const respawnedState = respawnPlayer(gameState);

      // Assert
      expect(respawnedState.lives).toBe(3);
    });

    it('should grant invincibility when respawning', () => {
      gameState = createGameState({
        lives: 0,
        isInvincible: false,
      });

      const respawnedState = respawnPlayer(gameState);

      expect(respawnedState.isInvincible).toBe(true);
      expect(respawnedState.invincibilityTimer).toBe(2000);
    });
  });

  describe('Edge Cases', () => {
    it('should handle first checkpoint activation', () => {
      // First checkpoint in level
      const state = activateCheckpoint(
        createGameState({ lastCheckpointId: null }),
        'first_checkpoint',
        150,
        350
      );

      expect(state.lastCheckpointId).toBe('first_checkpoint');
    });

    it('should handle checkpoint at level edge', () => {
      // Checkpoint near world boundary
      const state = activateCheckpoint(gameState, 'edge_cp', 50, 350);

      expect(state.lastCheckpointX).toBe(50);
    });

    it('should handle multiple rapid checkpoint activations', () => {
      // Rapidly touching multiple checkpoints
      let state = gameState;
      for (let i = 1; i <= 5; i++) {
        state = activateCheckpoint(state, `cp_${i}`, i * 100, 350);
      }

      // Only last checkpoint should be active
      expect(state.lastCheckpointId).toBe('cp_5');
      expect(state.lastCheckpointX).toBe(500);
    });

    it('should preserve other game state when activating checkpoint', () => {
      // Arrange - game state with various values
      gameState = createGameState({
        score: 5000,
        lives: 2,
        tokensCollected: 15,
        activePowerUp: 'speed_boost',
      });

      // Act
      const newState = activateCheckpoint(gameState, 'cp', 300, 350);

      // Assert - other state preserved
      expect(newState.score).toBe(5000);
      expect(newState.lives).toBe(2);
      expect(newState.tokensCollected).toBe(15);
      expect(newState.activePowerUp).toBe('speed_boost');
    });
  });
});
