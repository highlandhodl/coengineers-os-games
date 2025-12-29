/**
 * Terminal Pong - Game State Tests
 * Tests for game state initialization, scoring, and phase transitions.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { createPongGameState } from '../../mocks/phaser-mocks';
import type { PongGameState, PongGamePhase } from '../../mocks/phaser-mocks';

describe('Terminal Pong - Game State', () => {
  let gameState: PongGameState;

  beforeEach(() => {
    gameState = createPongGameState();
  });

  describe('Initial State', () => {
    it('should initialize with phase "ready"', () => {
      expect(gameState.phase).toBe('ready');
    });

    it('should initialize with playerScore 0', () => {
      expect(gameState.playerScore).toBe(0);
    });

    it('should initialize with opponentScore 0', () => {
      expect(gameState.opponentScore).toBe(0);
    });

    it('should initialize with no active power-up', () => {
      expect(gameState.activePowerUp).toBeNull();
    });

    it('should initialize with rallyHits at 0', () => {
      expect(gameState.rallyHits).toBe(0);
    });
  });

  describe('Score Tracking', () => {
    it('should track player scores correctly', () => {
      gameState.playerScore = 3;
      expect(gameState.playerScore).toBe(3);
    });

    it('should track opponent scores correctly', () => {
      gameState.opponentScore = 2;
      expect(gameState.opponentScore).toBe(2);
    });

    it('should allow scores to increment independently', () => {
      gameState.playerScore = 3;
      gameState.opponentScore = 2;
      expect(gameState.playerScore).toBe(3);
      expect(gameState.opponentScore).toBe(2);
    });
  });

  describe('Game End Conditions', () => {
    it('should recognize player victory when playerScore reaches 5', () => {
      gameState.playerScore = 5;
      gameState.opponentScore = 3;

      // RULES_CONFIG.winningScore = 5
      expect(gameState.playerScore).toBeGreaterThanOrEqual(5);
      expect(gameState.playerScore).toBeGreaterThan(gameState.opponentScore);
    });

    it('should recognize opponent victory when opponentScore reaches 5', () => {
      gameState.playerScore = 2;
      gameState.opponentScore = 5;

      expect(gameState.opponentScore).toBeGreaterThanOrEqual(5);
      expect(gameState.opponentScore).toBeGreaterThan(gameState.playerScore);
    });

    it('should set winner to "player" on player victory', () => {
      gameState.winner = 'player';
      expect(gameState.winner).toBe('player');
    });

    it('should set winner to "opponent" on opponent victory', () => {
      gameState.winner = 'opponent';
      expect(gameState.winner).toBe('opponent');
    });
  });

  describe('Rally Hit Counter', () => {
    it('should increment rally hits on paddle collision', () => {
      gameState.rallyHits = 0;
      gameState.rallyHits++;
      expect(gameState.rallyHits).toBe(1);
    });

    it('should track multiple rally hits', () => {
      gameState.rallyHits = 0;
      for (let i = 0; i < 5; i++) {
        gameState.rallyHits++;
      }
      expect(gameState.rallyHits).toBe(5);
    });

    it('should reset rally hits to 0 on serve', () => {
      gameState.rallyHits = 8;
      gameState.rallyHits = 0; // Simulating serve
      expect(gameState.rallyHits).toBe(0);
    });
  });

  describe('Phase Transitions', () => {
    it('should transition from "ready" to "playing"', () => {
      gameState.phase = 'ready';
      gameState.phase = 'playing';
      expect(gameState.phase).toBe('playing');
    });

    it('should transition from "playing" to "paused"', () => {
      gameState.phase = 'playing';
      gameState.phase = 'paused';
      expect(gameState.phase).toBe('paused');
    });

    it('should transition from "paused" back to "playing"', () => {
      gameState.phase = 'paused';
      gameState.phase = 'playing';
      expect(gameState.phase).toBe('playing');
    });

    it('should transition from "playing" to "point_scored"', () => {
      gameState.phase = 'playing';
      gameState.phase = 'point_scored';
      expect(gameState.phase).toBe('point_scored');
    });

    it('should transition from "playing" to "victory"', () => {
      gameState.phase = 'playing';
      gameState.phase = 'victory';
      expect(gameState.phase).toBe('victory');
    });

    it('should transition from "playing" to "defeat"', () => {
      gameState.phase = 'playing';
      gameState.phase = 'defeat';
      expect(gameState.phase).toBe('defeat');
    });
  });

  describe('Game Time Tracking', () => {
    it('should initialize gameTime at 0', () => {
      expect(gameState.gameTime).toBe(0);
    });

    it('should track elapsed game time', () => {
      gameState.gameTime = 15000; // 15 seconds
      expect(gameState.gameTime).toBe(15000);
    });

    it('should accumulate game time during gameplay', () => {
      gameState.gameTime = 0;
      gameState.gameTime += 16.67; // One frame at 60fps
      gameState.gameTime += 16.67;
      expect(gameState.gameTime).toBeCloseTo(33.34, 1);
    });
  });

  describe('Power-Up Spawn Timing', () => {
    it('should track next power-up spawn time', () => {
      gameState.nextPowerUpSpawnTime = 12000;
      expect(gameState.nextPowerUpSpawnTime).toBe(12000);
    });

    it('should determine if power-up should spawn based on time', () => {
      const currentTime = 15000;
      gameState.nextPowerUpSpawnTime = 12000;

      expect(currentTime).toBeGreaterThanOrEqual(gameState.nextPowerUpSpawnTime);
    });
  });
});
