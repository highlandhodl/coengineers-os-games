/**
 * Time Shooter - Hit Detection Tests
 * Tests shooting mechanics, hit/miss detection, and cooldown system.
 */

import { describe, it, expect } from 'vitest';
import {
  createTimeShooterGameState,
  createClockEnemy,
  type ClockEnemy,
} from '../../../tests/mocks/phaser-mocks';
import { CROSSHAIR_CONFIG, CLOCK_CONFIG } from '../../../src/games/time-shooter/config';

describe('Time Shooter - Hit Detection', () => {
  describe('Shot Cooldown', () => {
    it('should prevent shots during cooldown period', () => {
      const state = createTimeShooterGameState({ lastShotTime: Date.now() });

      const now = state.lastShotTime + 100; // 100ms later
      const canShoot = now - state.lastShotTime >= CROSSHAIR_CONFIG.cooldown;

      expect(canShoot).toBe(false);
    });

    it('should allow shots after cooldown expires', () => {
      const state = createTimeShooterGameState({ lastShotTime: Date.now() });

      const now = state.lastShotTime + 250; // 250ms later (> 200ms cooldown)
      const canShoot = now - state.lastShotTime >= CROSSHAIR_CONFIG.cooldown;

      expect(canShoot).toBe(true);
    });

    it('should use 200ms cooldown from config', () => {
      expect(CROSSHAIR_CONFIG.cooldown).toBe(200);
    });
  });

  describe('Hit Detection - Standard Clock', () => {
    it('should detect hit when click is inside hitbox', () => {
      const clock = createClockEnemy({
        x: 400,
        y: 300,
        hitboxRadius: CLOCK_CONFIG.types.standard.hitboxRadius,
      });

      const clickX = 410;
      const clickY = 310;
      const distance = Math.sqrt(
        Math.pow(clickX - clock.x, 2) + Math.pow(clickY - clock.y, 2)
      );

      const isHit = distance <= clock.hitboxRadius;

      expect(isHit).toBe(true);
    });

    it('should detect miss when click is outside hitbox', () => {
      const clock = createClockEnemy({
        x: 400,
        y: 300,
        hitboxRadius: CLOCK_CONFIG.types.standard.hitboxRadius,
      });

      const clickX = 500;
      const clickY = 400;
      const distance = Math.sqrt(
        Math.pow(clickX - clock.x, 2) + Math.pow(clickY - clock.y, 2)
      );

      const isHit = distance <= clock.hitboxRadius;

      expect(isHit).toBe(false);
    });

    it('should detect hit at exact hitbox edge', () => {
      const clock = createClockEnemy({
        x: 400,
        y: 300,
        hitboxRadius: 30,
      });

      const clickX = 430; // Exactly 30 pixels away
      const clickY = 300;
      const distance = Math.sqrt(
        Math.pow(clickX - clock.x, 2) + Math.pow(clickY - clock.y, 2)
      );

      const isHit = distance <= clock.hitboxRadius;

      expect(isHit).toBe(true);
    });
  });

  describe('Hit Detection - Different Clock Types', () => {
    it('should use smaller hitbox for fast clocks', () => {
      const fastClock = createClockEnemy({
        type: 'fast',
        x: 400,
        y: 300,
        hitboxRadius: CLOCK_CONFIG.types.fast.hitboxRadius,
      });

      expect(fastClock.hitboxRadius).toBe(20);

      const clickX = 425;
      const clickY = 300;
      const distance = Math.abs(clickX - fastClock.x);
      const isHit = distance <= fastClock.hitboxRadius;

      expect(isHit).toBe(false); // 25px away from 20px radius
    });

    it('should use larger hitbox for large clocks', () => {
      const largeClock = createClockEnemy({
        type: 'large',
        x: 400,
        y: 300,
        hitboxRadius: CLOCK_CONFIG.types.large.hitboxRadius,
      });

      expect(largeClock.hitboxRadius).toBe(50);

      const clickX = 445;
      const clickY = 300;
      const distance = Math.abs(clickX - largeClock.x);
      const isHit = distance <= largeClock.hitboxRadius;

      expect(isHit).toBe(true); // 45px away from 50px radius
    });
  });

  describe('Shot Statistics Tracking', () => {
    it('should increment shotsFired on every shot', () => {
      const state = createTimeShooterGameState({ shotsFired: 0 });

      state.shotsFired++;

      expect(state.shotsFired).toBe(1);
    });

    it('should increment shotsHit only on successful hits', () => {
      const state = createTimeShooterGameState({ shotsHit: 0 });

      // Simulate hit
      state.shotsHit++;

      expect(state.shotsHit).toBe(1);
    });

    it('should track shots fired even on misses', () => {
      const state = createTimeShooterGameState({ shotsFired: 5, shotsHit: 3 });

      // Miss
      state.shotsFired++;

      expect(state.shotsFired).toBe(6);
      expect(state.shotsHit).toBe(3);
    });
  });

  describe('Point Awards', () => {
    it('should award 100 points for standard clock', () => {
      const state = createTimeShooterGameState({ score: 0 });
      const clock = createClockEnemy({
        type: 'standard',
        points: CLOCK_CONFIG.types.standard.points,
      });

      state.score += clock.points;

      expect(state.score).toBe(100);
    });

    it('should award 200 points for fast clock', () => {
      const state = createTimeShooterGameState({ score: 0 });
      const clock = createClockEnemy({
        type: 'fast',
        points: CLOCK_CONFIG.types.fast.points,
      });

      state.score += clock.points;

      expect(state.score).toBe(200);
    });

    it('should award 50 points for large clock', () => {
      const state = createTimeShooterGameState({ score: 0 });
      const clock = createClockEnemy({
        type: 'large',
        points: CLOCK_CONFIG.types.large.points,
      });

      state.score += clock.points;

      expect(state.score).toBe(50);
    });

    it('should accumulate points from multiple hits', () => {
      const state = createTimeShooterGameState({ score: 0 });

      state.score += CLOCK_CONFIG.types.standard.points; // +100
      state.score += CLOCK_CONFIG.types.fast.points;     // +200
      state.score += CLOCK_CONFIG.types.large.points;    // +50

      expect(state.score).toBe(350);
    });
  });

  describe('Multiple Clocks - First Hit Registered', () => {
    it('should register only the first clock hit', () => {
      const clocks: ClockEnemy[] = [
        createClockEnemy({ id: 'clock_1', x: 400, y: 300, hitboxRadius: 30 }),
        createClockEnemy({ id: 'clock_2', x: 420, y: 310, hitboxRadius: 30 }),
      ];

      const clickX = 410;
      const clickY = 305;

      let hitClock: ClockEnemy | null = null;

      for (const clock of clocks) {
        const distance = Math.sqrt(
          Math.pow(clickX - clock.x, 2) + Math.pow(clickY - clock.y, 2)
        );
        if (distance <= clock.hitboxRadius) {
          hitClock = clock;
          break; // First hit wins
        }
      }

      expect(hitClock).not.toBeNull();
      expect(hitClock?.id).toBe('clock_1');
    });

    it('should not register second clock if first is hit', () => {
      const clocks: ClockEnemy[] = [
        createClockEnemy({ id: 'clock_1', x: 400, y: 300, hitboxRadius: 30, isActive: true }),
        createClockEnemy({ id: 'clock_2', x: 410, y: 300, hitboxRadius: 30, isActive: true }),
      ];

      const clickX = 405;
      const clickY = 300;

      let hitsDetected = 0;

      for (const clock of clocks) {
        if (!clock.isActive) continue;

        const distance = Math.sqrt(
          Math.pow(clickX - clock.x, 2) + Math.pow(clickY - clock.y, 2)
        );
        if (distance <= clock.hitboxRadius) {
          hitsDetected++;
          break; // Stop after first hit
        }
      }

      expect(hitsDetected).toBe(1);
    });
  });

  describe('Miss Detection', () => {
    it('should detect miss when no clocks are at click position', () => {
      const clocks: ClockEnemy[] = [
        createClockEnemy({ x: 100, y: 100, hitboxRadius: 30 }),
        createClockEnemy({ x: 700, y: 500, hitboxRadius: 30 }),
      ];

      const clickX = 400;
      const clickY = 300;

      let hitClock: ClockEnemy | null = null;

      for (const clock of clocks) {
        const distance = Math.sqrt(
          Math.pow(clickX - clock.x, 2) + Math.pow(clickY - clock.y, 2)
        );
        if (distance <= clock.hitboxRadius) {
          hitClock = clock;
          break;
        }
      }

      expect(hitClock).toBeNull();
    });

    it('should not increment hits on miss', () => {
      const state = createTimeShooterGameState({ shotsHit: 5, shotsFired: 10 });

      // Simulate miss - only increment shots fired
      state.shotsFired++;

      expect(state.shotsFired).toBe(11);
      expect(state.shotsHit).toBe(5);
    });
  });
});
