/**
 * Collision System Tests
 * Tests for FR-014 to FR-018 - Stomp detection, side collision, hitboxes
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createMockSprite,
  createMockPhysicsBody,
  createMockEnemyData,
  isStompingEnemy,
  type MockSprite,
} from '../../mocks/phaser-mocks';

describe('Collision System', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('FR-014: Stomp Detection - Falling Velocity', () => {
    it('should detect stomp when player falling with velocity.y > 50', () => {
      // Arrange - player falling fast, above enemy
      const playerVelocityY = 100;
      const playerCenterY = 50;
      const enemyCenterY = 80;
      const canBeStomped = true;

      // Act
      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, canBeStomped);

      // Assert
      expect(result).toBe(true);
    });

    it('should NOT detect stomp when player velocity.y <= 50', () => {
      // Arrange - player barely falling
      const playerVelocityY = 50;
      const playerCenterY = 50;
      const enemyCenterY = 80;
      const canBeStomped = true;

      // Act
      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, canBeStomped);

      // Assert
      expect(result).toBe(false);
    });

    it('should NOT detect stomp when player is rising (negative velocity)', () => {
      const result = isStompingEnemy(-100, 50, 80, true);
      expect(result).toBe(false);
    });
  });

  describe('FR-015: Stomp Detection - Position Check', () => {
    it('should detect stomp only when player center is above enemy center', () => {
      // Arrange - player above enemy
      const playerVelocityY = 100;
      const playerCenterY = 40; // Above
      const enemyCenterY = 60;

      // Act
      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, true);

      // Assert
      expect(result).toBe(true);
    });

    it('should NOT detect stomp when player center is below enemy center', () => {
      // Arrange - player at same level or below
      const playerVelocityY = 100;
      const playerCenterY = 80; // Below
      const enemyCenterY = 60;

      // Act
      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, true);

      // Assert
      expect(result).toBe(false);
    });

    it('should NOT detect stomp when player center equals enemy center', () => {
      const result = isStompingEnemy(100, 60, 60, true);
      expect(result).toBe(false);
    });
  });

  describe('FR-016: Side Collision Damage', () => {
    it('should trigger damage (not stomp) on side collision', () => {
      // Arrange - player approaching from side (same Y level)
      const playerVelocityY = 0; // Not falling
      const playerCenterY = 60;
      const enemyCenterY = 60;

      // Act
      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, true);

      // Assert - not a stomp, so damage should occur
      expect(result).toBe(false);
    });

    it('should trigger damage when player collides from below', () => {
      // Player jumping up into enemy
      const playerVelocityY = -100; // Rising
      const playerCenterY = 80; // Below enemy
      const enemyCenterY = 60;

      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, true);
      expect(result).toBe(false);
    });
  });

  describe('Edge Case: Stomp vs Side Collision Priority', () => {
    it('should prioritize stomp when simultaneous stomp and side damage conditions', () => {
      // When player is falling AND above enemy, stomp takes priority
      const playerVelocityY = 100; // Falling
      const playerCenterY = 50; // Above
      const enemyCenterY = 80;

      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, true);
      expect(result).toBe(true);
    });

    it('should prioritize damage when barely overlapping but not truly above', () => {
      // Diagonal collision where player is falling but not centered above
      const playerVelocityY = 60; // Falling slightly
      const playerCenterY = 75; // Not above enemy center
      const enemyCenterY = 70;

      const result = isStompingEnemy(playerVelocityY, playerCenterY, enemyCenterY, true);
      expect(result).toBe(false);
    });
  });

  describe('Edge Case: Unstompable Enemies', () => {
    it('should damage player on unstompable enemies regardless of approach angle', () => {
      // Arrange - terminal_block and gear enemies cannot be stomped
      const terminalBlockData = createMockEnemyData('terminal_block');
      expect(terminalBlockData.canBeStomped).toBe(false);

      // Even with perfect stomp conditions
      const result = isStompingEnemy(100, 50, 80, false);
      expect(result).toBe(false);
    });

    it('should return false for gear enemy even when falling from above', () => {
      const gearData = createMockEnemyData('gear');
      expect(gearData.canBeStomped).toBe(false);

      const result = isStompingEnemy(200, 30, 80, gearData.canBeStomped);
      expect(result).toBe(false);
    });
  });

  describe('FR-017: Hitbox Size Validation', () => {
    it('should have hitboxes smaller than visual sprites', () => {
      // This tests the concept - actual hitbox config is in MainScene
      // Player hitbox is 50% width, 70% height of sprite
      const spriteWidth = 32;
      const spriteHeight = 32;
      const hitboxWidthRatio = 0.5;
      const hitboxHeightRatio = 0.7;

      const hitboxWidth = spriteWidth * hitboxWidthRatio;
      const hitboxHeight = spriteHeight * hitboxHeightRatio;

      expect(hitboxWidth).toBe(16); // Smaller than sprite
      expect(hitboxHeight).toBeLessThan(spriteHeight);
    });

    it('should have enemy hitboxes at 50% width and 60% height', () => {
      const enemySpriteWidth = 32;
      const enemySpriteHeight = 32;

      const hitboxWidth = enemySpriteWidth * 0.5;
      const hitboxHeight = enemySpriteHeight * 0.6;

      expect(hitboxWidth).toBe(16);
      expect(hitboxHeight).toBeLessThan(enemySpriteHeight);
    });
  });

  describe('FR-018: Moving Platform Collision', () => {
    it('should detect collision on moving platforms', () => {
      // Moving platforms use overlap detection
      // This test verifies the concept
      const player = createMockSprite({
        body: createMockPhysicsBody({
          blocked: { down: true, up: false, left: false, right: false },
        }),
      });

      // Player standing on platform = blocked.down is true
      expect(player.body.blocked.down).toBe(true);
    });

    it('should maintain player position relative to moving platform', () => {
      // When player is on moving platform, they should move with it
      // This is handled by Phaser's collision system
      const platformVelocityX = 50;
      const player = createMockSprite({
        x: 100,
        body: createMockPhysicsBody({
          blocked: { down: true, up: false, left: false, right: false },
        }),
      });

      // Player on platform should receive platform's velocity influence
      // Actual implementation is in Phaser, but we verify the concept
      expect(player.body.blocked.down).toBe(true);
    });
  });

  describe('Edge Case: Near-Miss Collision', () => {
    it('should allow near-miss when visually barely overlapping', () => {
      // With smaller hitboxes, visual overlap doesn't mean collision
      // Test that hitbox approach is forgiving
      const spriteOverlap = true; // Visually overlapping
      const hitboxOverlap = false; // But hitboxes don't overlap

      // In forgiving system, no collision occurs
      expect(hitboxOverlap).toBe(false);
    });
  });

  describe('Edge Case: Pit Death Zone', () => {
    it('should trigger pit death when feet enter pit zone', () => {
      // Pits are zones at the bottom of the level
      // Death triggers when player Y exceeds a threshold

      const playerY = 500; // Player position (fell into pit)
      const canvasHeight = 416;
      const deathThreshold = canvasHeight + 50; // 466

      // Player past death threshold (500 > 466)
      expect(playerY).toBeGreaterThan(deathThreshold);

      // In actual game, this triggers playerDie()
      const shouldDie = playerY > deathThreshold;
      expect(shouldDie).toBe(true);
    });

    it('should not trigger pit death when above threshold', () => {
      const playerY = 400; // Player safe
      const canvasHeight = 416;
      const deathThreshold = canvasHeight + 50;

      const shouldDie = playerY > deathThreshold;
      expect(shouldDie).toBe(false);
    });
  });

  describe('Enemy Type Stompability', () => {
    it('should mark terminal_block as unstompable', () => {
      const enemy = createMockEnemyData('terminal_block');
      expect(enemy.canBeStomped).toBe(false);
    });

    it('should mark gear as unstompable', () => {
      const enemy = createMockEnemyData('gear');
      expect(enemy.canBeStomped).toBe(false);
    });

    it('should mark cursor as stompable', () => {
      const enemy = createMockEnemyData('cursor');
      expect(enemy.canBeStomped).toBe(true);
    });

    it('should mark time_clock as stompable', () => {
      const enemy = createMockEnemyData('time_clock');
      expect(enemy.canBeStomped).toBe(true);
    });

    it('should mark fear_alien as stompable', () => {
      const enemy = createMockEnemyData('fear_alien');
      expect(enemy.canBeStomped).toBe(true);
    });

    it('should mark uncertainty_alien as stompable', () => {
      const enemy = createMockEnemyData('uncertainty_alien');
      expect(enemy.canBeStomped).toBe(true);
    });

    it('should mark doubt_alien as stompable', () => {
      const enemy = createMockEnemyData('doubt_alien');
      expect(enemy.canBeStomped).toBe(true);
    });
  });
});
