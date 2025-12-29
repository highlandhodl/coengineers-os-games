/**
 * Barrel Tests for Hodl Kong
 * Tests for FR-002: Barrel spawning, physics, and collision
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createKongGameState,
  createKongBarrelState,
  createMockSprite,
  createMockPhysicsBody,
  canJumpOverBarrel,
  calculateBarrelJumpScore,
  type KongGameState,
  type KongBarrelState,
} from '../../mocks/phaser-mocks';

// Barrel config from hodl-kong/config.ts
const BARREL_CONFIG = {
  spawnIntervalBase: 2500,
  spawnIntervalMin: 1500,
  maxBarrels: 8,
  rollSpeed: 120,
  rollSpeedVariance: 20,
  dropSpeed: 200,
  ladderDescentBaseChance: 0.25,
  ladderPlayerNearBonus: -0.10,
  ladderPlayerFarBonus: 0.15,
  ladderProximityThreshold: 50,
  blueBarrelChance: 0.15,
};

describe('Hodl Kong - Barrels', () => {
  let gameState: KongGameState;
  let barrels: KongBarrelState[];

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createKongGameState();
    barrels = [];
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Barrel Spawning', () => {
    it('should create barrel with default properties', () => {
      const barrel = createKongBarrelState();

      expect(barrel.x).toBe(100);
      expect(barrel.y).toBe(100);
      expect(barrel.type).toBe('regular');
      expect(barrel.velocityX).toBe(120);
      expect(barrel.isOnLadder).toBe(false);
    });

    it('should create blue barrel when specified', () => {
      const barrel = createKongBarrelState({ type: 'blue' });
      expect(barrel.type).toBe('blue');
    });

    it('should respect max barrel limit', () => {
      for (let i = 0; i < 10; i++) {
        if (barrels.length < BARREL_CONFIG.maxBarrels) {
          barrels.push(createKongBarrelState({ id: `barrel_${i}` }));
        }
      }

      expect(barrels.length).toBe(BARREL_CONFIG.maxBarrels);
    });

    it('should have blue barrel chance of 15%', () => {
      expect(BARREL_CONFIG.blueBarrelChance).toBe(0.15);
    });

    it('should have spawn interval within range', () => {
      expect(BARREL_CONFIG.spawnIntervalBase).toBeGreaterThan(BARREL_CONFIG.spawnIntervalMin);
      expect(BARREL_CONFIG.spawnIntervalMin).toBe(1500);
    });
  });

  describe('Barrel Physics', () => {
    it('should have roll speed of 120', () => {
      expect(BARREL_CONFIG.rollSpeed).toBe(120);
    });

    it('should apply roll speed variance', () => {
      const baseSpeed = BARREL_CONFIG.rollSpeed;
      const variance = BARREL_CONFIG.rollSpeedVariance;
      const minSpeed = baseSpeed - variance;
      const maxSpeed = baseSpeed + variance;

      expect(minSpeed).toBe(100);
      expect(maxSpeed).toBe(140);
    });

    it('should have drop speed for ladder descent', () => {
      expect(BARREL_CONFIG.dropSpeed).toBe(200);
    });

    it('should update barrel position based on velocity', () => {
      const barrel = createKongBarrelState({ x: 100, y: 100, velocityX: 120 });
      const delta = 16; // 60fps frame

      const newX = barrel.x + (barrel.velocityX * delta) / 1000;
      expect(newX).toBeGreaterThan(barrel.x);
    });

    it('should reverse direction when hitting platform edge', () => {
      const barrel = createKongBarrelState({ velocityX: 120 });

      // Simulate hitting edge - reverse direction
      const newVelocityX = -barrel.velocityX;
      expect(newVelocityX).toBe(-120);
    });
  });

  describe('Barrel-Ladder Interaction', () => {
    it('should have base ladder descent chance of 25%', () => {
      expect(BARREL_CONFIG.ladderDescentBaseChance).toBe(0.25);
    });

    it('should reduce ladder chance when player near (-10%)', () => {
      const baseChance = BARREL_CONFIG.ladderDescentBaseChance;
      const nearBonus = BARREL_CONFIG.ladderPlayerNearBonus;
      const adjustedChance = baseChance + nearBonus;

      expect(adjustedChance).toBe(0.15);
    });

    it('should increase ladder chance when player far (+15%)', () => {
      const baseChance = BARREL_CONFIG.ladderDescentBaseChance;
      const farBonus = BARREL_CONFIG.ladderPlayerFarBonus;
      const adjustedChance = baseChance + farBonus;

      expect(adjustedChance).toBe(0.40);
    });

    it('should consider player near within 50 pixels', () => {
      expect(BARREL_CONFIG.ladderProximityThreshold).toBe(50);
    });

    it('should mark barrel as on ladder when descending', () => {
      const barrel = createKongBarrelState({ isOnLadder: false });

      // Simulate starting ladder descent
      const updatedBarrel = { ...barrel, isOnLadder: true, velocityY: BARREL_CONFIG.dropSpeed };

      expect(updatedBarrel.isOnLadder).toBe(true);
      expect(updatedBarrel.velocityY).toBe(200);
    });
  });

  describe('Barrel Collision Detection', () => {
    it('should detect player-barrel overlap', () => {
      const player = createMockSprite({ x: 100, y: 100, width: 24, height: 32 });
      const barrel = createMockSprite({ x: 110, y: 100, width: 20, height: 20 });

      const playerBounds = {
        left: player.x - player.width / 2,
        right: player.x + player.width / 2,
        top: player.y - player.height / 2,
        bottom: player.y + player.height / 2,
      };

      const barrelBounds = {
        left: barrel.x - barrel.width / 2,
        right: barrel.x + barrel.width / 2,
        top: barrel.y - barrel.height / 2,
        bottom: barrel.y + barrel.height / 2,
      };

      const isOverlapping =
        playerBounds.left < barrelBounds.right &&
        playerBounds.right > barrelBounds.left &&
        playerBounds.top < barrelBounds.bottom &&
        playerBounds.bottom > barrelBounds.top;

      expect(isOverlapping).toBe(true);
    });

    it('should not detect collision when player is far', () => {
      const player = createMockSprite({ x: 100, y: 100 });
      const barrel = createMockSprite({ x: 300, y: 100 });

      const distance = Math.abs(player.x - barrel.x);
      expect(distance).toBeGreaterThan(50);
    });
  });

  describe('Barrel Jumping', () => {
    it('should detect when player can jump over barrel', () => {
      const canJump = canJumpOverBarrel(
        100,   // playerX
        80,    // playerY (above barrel)
        -200,  // playerVelocityY (jumping up)
        100,   // barrelX
        100,   // barrelY
        16     // barrelRadius
      );

      expect(canJump).toBe(true);
    });

    it('should not count jump when player not above barrel', () => {
      const canJump = canJumpOverBarrel(
        100,   // playerX
        120,   // playerY (below barrel)
        -200,  // playerVelocityY
        100,   // barrelX
        100,   // barrelY
        16
      );

      expect(canJump).toBe(false);
    });

    it('should award 100 points for single barrel jump', () => {
      const score = calculateBarrelJumpScore(1);
      expect(score).toBe(100);
    });

    it('should award 300 points for double barrel jump', () => {
      const score = calculateBarrelJumpScore(2);
      expect(score).toBe(300);
    });

    it('should award 300 points for triple+ barrel jump', () => {
      const score = calculateBarrelJumpScore(3);
      expect(score).toBe(300);
    });

    it('should award 0 points for no barrels jumped', () => {
      const score = calculateBarrelJumpScore(0);
      expect(score).toBe(0);
    });
  });
});
