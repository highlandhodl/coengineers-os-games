/**
 * Time Shooter - Clock Enemy Tests
 * Tests clock enemy creation, properties, movement, and state management.
 */

import { describe, it, expect } from 'vitest';
import {
  createClockEnemy,
  type ClockEnemy,
} from '../../../tests/mocks/phaser-mocks';
import { CLOCK_CONFIG } from '../../../src/games/time-shooter/config';

describe('Time Shooter - Clock Enemies', () => {
  describe('Clock Creation', () => {
    it('should create a clock with default properties', () => {
      const clock = createClockEnemy();

      expect(clock.id).toBeDefined();
      expect(clock.type).toBe('standard');
      expect(clock.isActive).toBe(true);
      expect(clock.isDestroyed).toBe(false);
      expect(clock.x).toBeDefined();
      expect(clock.y).toBeDefined();
    });

    it('should allow custom clock properties', () => {
      const clock = createClockEnemy({
        id: 'clock_42',
        type: 'fast',
        x: 500,
        y: 200,
      });

      expect(clock.id).toBe('clock_42');
      expect(clock.type).toBe('fast');
      expect(clock.x).toBe(500);
      expect(clock.y).toBe(200);
    });
  });

  describe('Standard Clock Type', () => {
    it('should have correct hitbox radius', () => {
      const clock = createClockEnemy({
        type: 'standard',
        hitboxRadius: CLOCK_CONFIG.types.standard.hitboxRadius,
      });

      expect(clock.hitboxRadius).toBe(30);
    });

    it('should have correct point value', () => {
      const clock = createClockEnemy({
        type: 'standard',
        points: CLOCK_CONFIG.types.standard.points,
      });

      expect(clock.points).toBe(100);
    });

    it('should have correct speed multiplier', () => {
      const baseSpeed = 2;
      const clock = createClockEnemy({
        type: 'standard',
        speed: baseSpeed * CLOCK_CONFIG.types.standard.speedMultiplier,
      });

      expect(clock.speed).toBe(2.0);
    });
  });

  describe('Fast Clock Type', () => {
    it('should have correct hitbox radius', () => {
      const clock = createClockEnemy({
        type: 'fast',
        hitboxRadius: CLOCK_CONFIG.types.fast.hitboxRadius,
      });

      expect(clock.hitboxRadius).toBe(20);
    });

    it('should have correct point value', () => {
      const clock = createClockEnemy({
        type: 'fast',
        points: CLOCK_CONFIG.types.fast.points,
      });

      expect(clock.points).toBe(200);
    });

    it('should have correct speed multiplier', () => {
      const baseSpeed = 2;
      const clock = createClockEnemy({
        type: 'fast',
        speed: baseSpeed * CLOCK_CONFIG.types.fast.speedMultiplier,
      });

      expect(clock.speed).toBe(3.0);
    });
  });

  describe('Large Clock Type', () => {
    it('should have correct hitbox radius', () => {
      const clock = createClockEnemy({
        type: 'large',
        hitboxRadius: CLOCK_CONFIG.types.large.hitboxRadius,
      });

      expect(clock.hitboxRadius).toBe(50);
    });

    it('should have correct point value', () => {
      const clock = createClockEnemy({
        type: 'large',
        points: CLOCK_CONFIG.types.large.points,
      });

      expect(clock.points).toBe(50);
    });

    it('should have correct speed multiplier', () => {
      const baseSpeed = 2;
      const clock = createClockEnemy({
        type: 'large',
        speed: baseSpeed * CLOCK_CONFIG.types.large.speedMultiplier,
      });

      expect(clock.speed).toBe(1.4);
    });
  });

  describe('Clock Movement', () => {
    it('should apply velocityX to position', () => {
      const clock = createClockEnemy({
        x: 100,
        velocityX: 2,
      });

      const delta = 16.67; // One frame at 60fps
      clock.x += clock.velocityX * (delta / 16.67);

      expect(clock.x).toBe(102);
    });

    it('should move left with negative velocity', () => {
      const clock = createClockEnemy({
        x: 500,
        velocityX: -3,
      });

      const delta = 16.67;
      clock.x += clock.velocityX * (delta / 16.67);

      expect(clock.x).toBe(497);
    });

    it('should move right with positive velocity', () => {
      const clock = createClockEnemy({
        x: 100,
        velocityX: 4,
      });

      const delta = 16.67;
      clock.x += clock.velocityX * (delta / 16.67);

      expect(clock.x).toBe(104);
    });
  });

  describe('Wave Motion', () => {
    it('should have wave motion properties', () => {
      const clock = createClockEnemy({
        hasWaveMotion: true,
        waveAmplitude: 30,
        waveFrequency: 0.003,
      });

      expect(clock.hasWaveMotion).toBe(true);
      expect(clock.waveAmplitude).toBe(30);
      expect(clock.waveFrequency).toBe(0.003);
    });

    it('should apply sine wave to Y position', () => {
      const clock = createClockEnemy({
        baseY: 300,
        hasWaveMotion: true,
        waveAmplitude: 40,
        wavePhase: 0,
      });

      // Calculate Y with sine wave
      clock.y = clock.baseY + Math.sin(clock.wavePhase) * clock.waveAmplitude;

      expect(clock.y).toBe(300); // sin(0) = 0
    });

    it('should update wave phase over time', () => {
      const clock = createClockEnemy({
        wavePhase: 0,
        waveFrequency: 0.002,
      });

      const delta = 100; // milliseconds
      clock.wavePhase += clock.waveFrequency * delta;

      expect(clock.wavePhase).toBe(0.2);
    });

    it('should not have wave motion by default', () => {
      const clock = createClockEnemy({
        hasWaveMotion: false,
        waveAmplitude: 0,
        waveFrequency: 0,
      });

      expect(clock.hasWaveMotion).toBe(false);
      expect(clock.waveAmplitude).toBe(0);
    });
  });

  describe('Clock Escape Detection', () => {
    it('should detect escape when moving left past screen edge', () => {
      const clock = createClockEnemy({
        x: -50,
        direction: 'right',
        hitboxRadius: 30,
      });

      const escaped = clock.x < -clock.hitboxRadius;

      expect(escaped).toBe(true);
    });

    it('should detect escape when moving right past screen edge', () => {
      const screenWidth = 900;
      const clock = createClockEnemy({
        x: 950,
        direction: 'left',
        hitboxRadius: 30,
      });

      const escaped = clock.x > screenWidth + clock.hitboxRadius;

      expect(escaped).toBe(true);
    });

    it('should not detect escape when clock is still on screen', () => {
      const screenWidth = 900;
      const clock = createClockEnemy({
        x: 450,
        direction: 'left',
        hitboxRadius: 30,
      });

      const escaped = clock.x > screenWidth + clock.hitboxRadius || clock.x < -clock.hitboxRadius;

      expect(escaped).toBe(false);
    });
  });

  describe('Clock Destruction', () => {
    it('should mark clock as destroyed', () => {
      const clock = createClockEnemy({
        isDestroyed: false,
        isActive: true,
      });

      clock.isDestroyed = true;
      clock.isActive = false;

      expect(clock.isDestroyed).toBe(true);
      expect(clock.isActive).toBe(false);
    });

    it('should preserve clock position and type on destruction', () => {
      const clock = createClockEnemy({
        x: 400,
        y: 250,
        type: 'fast',
      });

      clock.isDestroyed = true;
      clock.isActive = false;

      expect(clock.x).toBe(400);
      expect(clock.y).toBe(250);
      expect(clock.type).toBe('fast');
    });
  });

  describe('Clock Direction', () => {
    it('should spawn from left with direction left', () => {
      const clock = createClockEnemy({
        direction: 'left',
        velocityX: 2, // Positive = moving right
      });

      expect(clock.direction).toBe('left');
      expect(clock.velocityX).toBeGreaterThan(0);
    });

    it('should spawn from right with direction right', () => {
      const clock = createClockEnemy({
        direction: 'right',
        velocityX: -2, // Negative = moving left
      });

      expect(clock.direction).toBe('right');
      expect(clock.velocityX).toBeLessThan(0);
    });
  });
});
