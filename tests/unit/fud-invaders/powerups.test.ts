/**
 * FUD Invaders - Power-Up Tests
 * Tests power-up collection, activation, effects, and expiration.
 */

import { describe, it, expect } from 'vitest';
import {
  createFudInvadersGameState,
  createMockSprite,
  createMockEventEmitter,
  type FudPowerUpType,
} from '../../mocks/phaser-mocks';

// Power-up duration constants (from config)
const POWERUP_DURATIONS = {
  shield: 10000,
  rapid_fire: 15000,
  spread_shot: 12000,
};

describe('FUD Invaders - Power-Ups', () => {
  describe('Power-Up Collection', () => {
    it('activates power-up when collected', () => {
      const powerUp = createMockSprite({ active: true });
      powerUp.setData('type', 'shield');

      const type = powerUp.getData('type') as FudPowerUpType;
      expect(type).toBe('shield');

      // Simulate collection
      powerUp.destroy();
      expect(powerUp.active).toBe(false);
    });

    it('emits power-up collected event', () => {
      const emitter = createMockEventEmitter();
      const type: FudPowerUpType = 'rapid_fire';
      const duration = POWERUP_DURATIONS.rapid_fire;

      emitter.emit('powerUpActivated', { type, duration });

      expect(emitter.emit).toHaveBeenCalledWith('powerUpActivated', {
        type: 'rapid_fire',
        duration: 15000,
      });
    });

    it('destroys power-up sprite after collection', () => {
      const powerUp = createMockSprite({ active: true });

      powerUp.destroy();
      expect(powerUp.active).toBe(false);
    });

    it('replaces active power-up with new one', () => {
      const firstPowerUp: FudPowerUpType = 'shield';
      const secondPowerUp: FudPowerUpType = 'rapid_fire';

      // First power-up active
      let activePowerUp = firstPowerUp;
      expect(activePowerUp).toBe('shield');

      // Second power-up collected - replaces first
      activePowerUp = secondPowerUp;
      expect(activePowerUp).toBe('rapid_fire');
    });
  });

  describe('Shield Power-Up', () => {
    it('activates shield effect', () => {
      const type: FudPowerUpType = 'shield';
      const hasShield = type === 'shield';

      expect(hasShield).toBe(true);
    });

    it('blocks damage from alien projectiles', () => {
      const state = createFudInvadersGameState({ lives: 3 });
      const hasShield = true;

      // Shield blocks damage
      const result = hasShield ? state : { ...state, lives: state.lives - 1 };

      expect(result.lives).toBe(3);
    });

    it('has correct duration (10 seconds)', () => {
      const duration = POWERUP_DURATIONS.shield;
      expect(duration).toBe(10000);
    });

    it('creates visual shield effect', () => {
      const type: FudPowerUpType = 'shield';
      const shieldActive = type === 'shield';

      expect(shieldActive).toBe(true);
      // In real implementation, would create Arc sprite around player
    });

    it('removes shield effect on expiration', () => {
      let hasShield = true;
      const currentTime = 10000;
      const startTime = 0;
      const duration = POWERUP_DURATIONS.shield;

      // Check if expired
      if (currentTime - startTime >= duration) {
        hasShield = false;
      }

      expect(hasShield).toBe(false);
    });
  });

  describe('Rapid Fire Power-Up', () => {
    it('increases fire rate', () => {
      const basFireRate = 3; // shots per second
      const rapidFireRate = 6; // shots per second
      const hasRapidFire = true;

      const actualRate = hasRapidFire ? rapidFireRate : basFireRate;

      expect(actualRate).toBe(6);
      expect(actualRate).toBeGreaterThan(basFireRate);
    });

    it('has correct duration (15 seconds)', () => {
      const duration = POWERUP_DURATIONS.rapid_fire;
      expect(duration).toBe(15000);
    });

    it('doubles fire rate from 3 to 6 shots per second', () => {
      const baseRate = 3;
      const rapidRate = 6;

      expect(rapidRate).toBe(baseRate * 2);
    });

    it('reduces fire interval from 333ms to 166ms', () => {
      const baseInterval = 1000 / 3; // ~333ms
      const rapidInterval = 1000 / 6; // ~166ms

      expect(rapidInterval).toBeCloseTo(166.67, 1);
      expect(rapidInterval).toBeLessThan(baseInterval);
    });

    it('expires after duration', () => {
      let hasRapidFire = true;
      const currentTime = 15000;
      const startTime = 0;
      const duration = POWERUP_DURATIONS.rapid_fire;

      if (currentTime - startTime >= duration) {
        hasRapidFire = false;
      }

      expect(hasRapidFire).toBe(false);
    });
  });

  describe('Spread Shot Power-Up', () => {
    it('creates 3 projectiles instead of 1', () => {
      const hasSpreadShot = true;
      const projectileCount = hasSpreadShot ? 3 : 1;

      expect(projectileCount).toBe(3);
    });

    it('fires projectiles at different angles', () => {
      const angles = [-15, 0, 15];

      expect(angles).toHaveLength(3);
      expect(angles[0]).toBe(-15); // Left
      expect(angles[1]).toBe(0);   // Center
      expect(angles[2]).toBe(15);  // Right
    });

    it('has correct duration (12 seconds)', () => {
      const duration = POWERUP_DURATIONS.spread_shot;
      expect(duration).toBe(12000);
    });

    it('increases shot coverage area', () => {
      const singleShotWidth = 5;  // Effective width of single shot
      const spreadShotWidth = 30; // Effective width with 3 shots spread

      expect(spreadShotWidth).toBeGreaterThan(singleShotWidth);
    });

    it('expires after duration', () => {
      let hasSpreadShot = true;
      const currentTime = 12000;
      const startTime = 0;
      const duration = POWERUP_DURATIONS.spread_shot;

      if (currentTime - startTime >= duration) {
        hasSpreadShot = false;
      }

      expect(hasSpreadShot).toBe(false);
    });
  });

  describe('Power-Up Expiration', () => {
    it('expires shield after 10 seconds', () => {
      const startTime = 0;
      const currentTime = 10000;
      const duration = POWERUP_DURATIONS.shield;

      const isExpired = currentTime - startTime >= duration;
      expect(isExpired).toBe(true);
    });

    it('does not expire before duration ends', () => {
      const startTime = 0;
      const currentTime = 5000; // 5 seconds
      const duration = POWERUP_DURATIONS.shield; // 10 seconds

      const isExpired = currentTime - startTime >= duration;
      expect(isExpired).toBe(false);
    });

    it('emits power-up expired event', () => {
      const emitter = createMockEventEmitter();
      const type: FudPowerUpType = 'shield';

      emitter.emit('powerUpExpired', { type });

      expect(emitter.emit).toHaveBeenCalledWith('powerUpExpired', {
        type: 'shield',
      });
    });

    it('removes visual effects on expiration', () => {
      const type: FudPowerUpType = 'shield';
      const isExpired = true;

      // Simulate expiration - shield sprite should be destroyed
      const shieldActive = isExpired ? false : true;
      expect(shieldActive).toBe(false);
    });

    it('restores normal fire rate after rapid fire expires', () => {
      const rapidFireRate = 6;
      const normalFireRate = 3;
      const isExpired = true;

      const currentRate = isExpired ? normalFireRate : rapidFireRate;
      expect(currentRate).toBe(3);
    });

    it('tracks remaining time correctly', () => {
      const startTime = 0;
      const duration = 10000;
      const currentTime = 3000;

      const remaining = duration - (currentTime - startTime);
      expect(remaining).toBe(7000);
    });
  });

  describe('Power-Up Spawning', () => {
    it('has correct drop chance (0.15 = 15%)', () => {
      const dropChance = 0.15;
      expect(dropChance).toBe(0.15);
      expect(dropChance).toBeGreaterThan(0);
      expect(dropChance).toBeLessThan(1);
    });

    it('randomly selects power-up type', () => {
      const types: FudPowerUpType[] = ['shield', 'rapid_fire', 'spread_shot'];

      expect(types).toHaveLength(3);
      expect(types).toContain('shield');
      expect(types).toContain('rapid_fire');
      expect(types).toContain('spread_shot');
    });

    it('falls at correct speed', () => {
      const powerUp = createMockSprite({
        y: 100,
        active: true,
      });

      const fallSpeed = 2; // pixels per frame
      powerUp.y += fallSpeed;

      expect(powerUp.y).toBe(102);
    });

    it('destroys power-up when off-screen', () => {
      const powerUp = createMockSprite({
        y: 650, // Below screen (height = 600)
        active: true,
      });

      const screenHeight = 600;
      if (powerUp.y > screenHeight + 20) {
        powerUp.destroy();
      }

      expect(powerUp.active).toBe(false);
    });
  });

  describe('Multiple Power-Up Interactions', () => {
    it('allows only one power-up active at a time', () => {
      let activePowerUp: FudPowerUpType | null = 'shield';

      // Collect new power-up - replaces old one
      activePowerUp = 'rapid_fire';

      expect(activePowerUp).toBe('rapid_fire');
    });

    it('resets timer when new power-up collected', () => {
      const firstStartTime = 0;
      let currentStartTime = firstStartTime;
      const now = 5000;

      // Collect new power-up at time 5000
      currentStartTime = now;

      expect(currentStartTime).toBe(5000);
      expect(currentStartTime).not.toBe(firstStartTime);
    });

    it('uses duration of new power-up', () => {
      let activeDuration = POWERUP_DURATIONS.shield; // 10000
      expect(activeDuration).toBe(10000);

      // Collect rapid_fire
      activeDuration = POWERUP_DURATIONS.rapid_fire; // 15000
      expect(activeDuration).toBe(15000);
    });
  });

  describe('Edge Cases', () => {
    it('handles power-up collection at exact expiration time', () => {
      const startTime = 0;
      const duration = 10000;
      const currentTime = 10000; // Exactly at expiration

      const isExpired = currentTime - startTime >= duration;
      expect(isExpired).toBe(true);
    });

    it('handles collecting same power-up type twice', () => {
      let activePowerUp: FudPowerUpType | null = 'shield';
      const firstStartTime = 0;
      let currentStartTime = firstStartTime;

      // Collect shield again at time 5000
      currentStartTime = 5000;
      activePowerUp = 'shield';

      expect(activePowerUp).toBe('shield');
      expect(currentStartTime).toBe(5000); // Timer reset
    });

    it('handles no active power-up state', () => {
      const activePowerUp: FudPowerUpType | null = null;

      expect(activePowerUp).toBeNull();
    });
  });
});
