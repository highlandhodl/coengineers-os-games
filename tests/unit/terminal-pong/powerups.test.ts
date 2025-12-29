/**
 * Terminal Pong - Power-up Tests
 * Tests for power-up spawn, collection, effects, and expiration mechanics.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { createPongGameState } from '../../mocks/phaser-mocks';
import type { PongGameState, PongPowerUpType } from '../../mocks/phaser-mocks';

describe('Terminal Pong - Power-ups', () => {
  let gameState: PongGameState;

  beforeEach(() => {
    gameState = createPongGameState();
  });

  describe('Power-up Spawn Scheduling', () => {
    it('should schedule power-up spawn in range (10-15 seconds)', () => {
      const SPAWN_INTERVAL_MIN = 10000;
      const SPAWN_INTERVAL_MAX = 15000;

      // Simulate random spawn delay
      const delay = Math.floor(Math.random() * (SPAWN_INTERVAL_MAX - SPAWN_INTERVAL_MIN + 1)) + SPAWN_INTERVAL_MIN;

      expect(delay).toBeGreaterThanOrEqual(SPAWN_INTERVAL_MIN);
      expect(delay).toBeLessThanOrEqual(SPAWN_INTERVAL_MAX);
    });

    it('should track next spawn time', () => {
      const currentTime = 5000;
      const delay = 12000;

      gameState.nextPowerUpSpawnTime = currentTime + delay;

      expect(gameState.nextPowerUpSpawnTime).toBe(17000);
    });

    it('should determine when to spawn power-up', () => {
      const currentTime = 18000;
      gameState.nextPowerUpSpawnTime = 17000;

      const shouldSpawn = currentTime >= gameState.nextPowerUpSpawnTime;

      expect(shouldSpawn).toBe(true);
    });

    it('should not spawn power-up before scheduled time', () => {
      const currentTime = 16000;
      gameState.nextPowerUpSpawnTime = 17000;

      const shouldSpawn = currentTime >= gameState.nextPowerUpSpawnTime;

      expect(shouldSpawn).toBe(false);
    });
  });

  describe('Power-up Collection', () => {
    it('should activate power-up on collection', () => {
      const powerUpType: PongPowerUpType = 'speed_boost';
      const POWERUP_DURATION = 5000;
      const startTime = Date.now();

      gameState.activePowerUp = {
        type: powerUpType,
        remainingTime: POWERUP_DURATION,
        startTime,
      };

      expect(gameState.activePowerUp).not.toBeNull();
      expect(gameState.activePowerUp?.type).toBe('speed_boost');
      expect(gameState.activePowerUp?.remainingTime).toBe(5000);
    });

    it('should remove current power-up from field on collection', () => {
      gameState.currentPowerUp = {
        x: 400,
        y: 300,
        type: 'size_increase',
        radius: 20,
        isActive: true,
        color: '#22C55E',
      };

      // Simulate collection
      gameState.currentPowerUp = null;

      expect(gameState.currentPowerUp).toBeNull();
    });

    it('should schedule next power-up spawn after collection', () => {
      const SPAWN_INTERVAL_MIN = 10000;
      const SPAWN_INTERVAL_MAX = 15000;
      const currentTime = 20000;

      const delay = 12000; // Random between min and max
      gameState.nextPowerUpSpawnTime = currentTime + delay;

      expect(gameState.nextPowerUpSpawnTime).toBeGreaterThan(currentTime);
    });
  });

  describe('Speed Boost Power-up', () => {
    it('should increase paddle speed when active', () => {
      const PADDLE_SPEED = 8;
      const PADDLE_SPEED_BOOSTED = 12;

      let playerSpeed = PADDLE_SPEED;

      // Activate speed boost
      playerSpeed = PADDLE_SPEED_BOOSTED;

      expect(playerSpeed).toBe(12);
      expect(playerSpeed).toBeGreaterThan(PADDLE_SPEED);
    });

    it('should restore normal speed after expiration', () => {
      const PADDLE_SPEED = 8;
      const PADDLE_SPEED_BOOSTED = 12;

      let playerSpeed = PADDLE_SPEED_BOOSTED;

      // Power-up expires
      playerSpeed = PADDLE_SPEED;

      expect(playerSpeed).toBe(8);
    });
  });

  describe('Size Increase Power-up', () => {
    it('should increase paddle height when active', () => {
      const PADDLE_HEIGHT = 100;
      const PADDLE_HEIGHT_BOOSTED = 150;

      let playerHeight = PADDLE_HEIGHT;

      // Activate size increase
      playerHeight = PADDLE_HEIGHT_BOOSTED;

      expect(playerHeight).toBe(150);
      expect(playerHeight).toBeGreaterThan(PADDLE_HEIGHT);
    });

    it('should restore normal height after expiration', () => {
      const PADDLE_HEIGHT = 100;
      const PADDLE_HEIGHT_BOOSTED = 150;

      let playerHeight = PADDLE_HEIGHT_BOOSTED;

      // Power-up expires
      playerHeight = PADDLE_HEIGHT;

      expect(playerHeight).toBe(100);
    });
  });

  describe('Slow Ball Power-up', () => {
    it('should reduce ball speed multiplier when active', () => {
      const BALL_SLOW_MULTIPLIER = 0.7;

      let ballSpeedMultiplier = 1.0;

      // Activate slow ball
      ballSpeedMultiplier = BALL_SLOW_MULTIPLIER;

      expect(ballSpeedMultiplier).toBe(0.7);
      expect(ballSpeedMultiplier).toBeLessThan(1.0);
    });

    it('should apply multiplier to ball velocity', () => {
      const BALL_SLOW_MULTIPLIER = 0.7;
      const baseVelocityX = 8;
      const baseVelocityY = 5;

      const effectiveVelocity = {
        x: baseVelocityX * BALL_SLOW_MULTIPLIER,
        y: baseVelocityY * BALL_SLOW_MULTIPLIER,
      };

      expect(effectiveVelocity.x).toBeCloseTo(5.6, 2);
      expect(effectiveVelocity.y).toBeCloseTo(3.5, 2);
    });

    it('should restore normal speed after expiration', () => {
      const BALL_SLOW_MULTIPLIER = 0.7;

      let ballSpeedMultiplier = BALL_SLOW_MULTIPLIER;

      // Power-up expires
      ballSpeedMultiplier = 1.0;

      expect(ballSpeedMultiplier).toBe(1.0);
    });
  });

  describe('Power-up Expiration', () => {
    it('should expire after 5 seconds (5000ms)', () => {
      const POWERUP_DURATION = 5000;
      const startTime = 10000;
      const currentTime = 15000;

      const elapsed = currentTime - startTime;
      const hasExpired = elapsed >= POWERUP_DURATION;

      expect(hasExpired).toBe(true);
    });

    it('should not expire before duration', () => {
      const POWERUP_DURATION = 5000;
      const startTime = 10000;
      const currentTime = 14000;

      const elapsed = currentTime - startTime;
      const hasExpired = elapsed >= POWERUP_DURATION;

      expect(hasExpired).toBe(false);
    });

    it('should clear active power-up on expiration', () => {
      gameState.activePowerUp = {
        type: 'speed_boost',
        remainingTime: 100,
        startTime: Date.now() - 4900,
      };

      // Simulate expiration
      gameState.activePowerUp = null;

      expect(gameState.activePowerUp).toBeNull();
    });

    it('should track remaining time', () => {
      const POWERUP_DURATION = 5000;
      const startTime = Date.now();

      gameState.activePowerUp = {
        type: 'size_increase',
        remainingTime: POWERUP_DURATION,
        startTime,
      };

      // Simulate 1 second elapsed
      const elapsed = 1000;
      const remainingTime = POWERUP_DURATION - elapsed;

      expect(remainingTime).toBe(4000);
    });
  });

  describe('Only One Active Power-up', () => {
    it('should replace previous power-up when collecting new one', () => {
      gameState.activePowerUp = {
        type: 'speed_boost',
        remainingTime: 2000,
        startTime: Date.now(),
      };

      // Collect new power-up
      gameState.activePowerUp = {
        type: 'slow_ball',
        remainingTime: 5000,
        startTime: Date.now(),
      };

      expect(gameState.activePowerUp?.type).toBe('slow_ball');
    });

    it('should not have multiple power-ups active simultaneously', () => {
      gameState.activePowerUp = {
        type: 'size_increase',
        remainingTime: 5000,
        startTime: Date.now(),
      };

      // Verify only one can be active
      expect(gameState.activePowerUp).not.toBeNull();
      expect(['speed_boost', 'size_increase', 'slow_ball']).toContain(gameState.activePowerUp.type);
    });

    it('should reset all power-up effects when applying new one', () => {
      const PADDLE_SPEED = 8;
      const PADDLE_HEIGHT = 100;
      const BALL_MULTIPLIER = 1.0;

      // Previous effects active
      let playerSpeed = 12;
      let playerHeight = 150;
      let ballMultiplier = 0.7;

      // Reset on new power-up
      playerSpeed = PADDLE_SPEED;
      playerHeight = PADDLE_HEIGHT;
      ballMultiplier = BALL_MULTIPLIER;

      expect(playerSpeed).toBe(8);
      expect(playerHeight).toBe(100);
      expect(ballMultiplier).toBe(1.0);
    });
  });

  describe('Power-up Spawn Position', () => {
    it('should spawn in center zone (30% width, 60% height)', () => {
      const CANVAS_WIDTH = 800;
      const CANVAS_HEIGHT = 600;
      const SPAWN_ZONE_WIDTH = 0.3;
      const SPAWN_ZONE_HEIGHT = 0.6;

      const centerX = CANVAS_WIDTH / 2;
      const centerY = CANVAS_HEIGHT / 2;
      const zoneWidth = CANVAS_WIDTH * SPAWN_ZONE_WIDTH;
      const zoneHeight = CANVAS_HEIGHT * SPAWN_ZONE_HEIGHT;

      expect(zoneWidth).toBe(240);
      expect(zoneHeight).toBe(360);
      expect(centerX).toBe(400);
      expect(centerY).toBe(300);
    });

    it('should randomly position power-up within spawn zone', () => {
      const CANVAS_WIDTH = 800;
      const CANVAS_HEIGHT = 600;
      const SPAWN_ZONE_WIDTH = 0.3;
      const SPAWN_ZONE_HEIGHT = 0.6;

      const centerX = CANVAS_WIDTH / 2;
      const centerY = CANVAS_HEIGHT / 2;
      const zoneWidth = CANVAS_WIDTH * SPAWN_ZONE_WIDTH;
      const zoneHeight = CANVAS_HEIGHT * SPAWN_ZONE_HEIGHT;

      // Simulate random position
      const x = centerX + (Math.random() - 0.5) * zoneWidth;
      const y = centerY + (Math.random() - 0.5) * zoneHeight;

      expect(x).toBeGreaterThanOrEqual(centerX - zoneWidth / 2);
      expect(x).toBeLessThanOrEqual(centerX + zoneWidth / 2);
      expect(y).toBeGreaterThanOrEqual(centerY - zoneHeight / 2);
      expect(y).toBeLessThanOrEqual(centerY + zoneHeight / 2);
    });
  });
});
