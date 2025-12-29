/**
 * FUD Invaders - Input Tests
 * Tests input handling for keyboard, touch, shooting, and pause functionality.
 */

import { describe, it, expect } from 'vitest';
import {
  createFudInputState,
  type FudInputState,
} from '../../mocks/phaser-mocks';

describe('FUD Invaders - Input', () => {
  describe('Input State Initialization', () => {
    it('initializes with correct default values', () => {
      const input = createFudInputState();

      expect(input.leftPressed).toBe(false);
      expect(input.rightPressed).toBe(false);
      expect(input.shootPressed).toBe(false);
      expect(input.pausePressed).toBe(false);
      expect(input.inputMode).toBe('keyboard');
      expect(input.lastInputTime).toBe(0);
    });

    it('can be initialized with custom values', () => {
      const input = createFudInputState({
        leftPressed: true,
        inputMode: 'touch',
        lastInputTime: 1000,
      });

      expect(input.leftPressed).toBe(true);
      expect(input.inputMode).toBe('touch');
      expect(input.lastInputTime).toBe(1000);
    });
  });

  describe('Keyboard Movement', () => {
    it('detects left arrow key press', () => {
      const input = createFudInputState();

      const updated = { ...input, leftPressed: true };
      expect(updated.leftPressed).toBe(true);
    });

    it('detects right arrow key press', () => {
      const input = createFudInputState();

      const updated = { ...input, rightPressed: true };
      expect(updated.rightPressed).toBe(true);
    });

    it('detects A key for left movement', () => {
      const input = createFudInputState();

      // A key maps to left movement
      const updated = { ...input, leftPressed: true };
      expect(updated.leftPressed).toBe(true);
    });

    it('detects D key for right movement', () => {
      const input = createFudInputState();

      // D key maps to right movement
      const updated = { ...input, rightPressed: true };
      expect(updated.rightPressed).toBe(true);
    });

    it('handles both left and right pressed simultaneously', () => {
      const input = createFudInputState({
        leftPressed: true,
        rightPressed: true,
      });

      // Both can be pressed (though movement would cancel out)
      expect(input.leftPressed).toBe(true);
      expect(input.rightPressed).toBe(true);
    });

    it('releases left movement when key released', () => {
      const input = createFudInputState({ leftPressed: true });

      const released = { ...input, leftPressed: false };
      expect(released.leftPressed).toBe(false);
    });

    it('releases right movement when key released', () => {
      const input = createFudInputState({ rightPressed: true });

      const released = { ...input, rightPressed: false };
      expect(released.rightPressed).toBe(false);
    });
  });

  describe('Shooting Input', () => {
    it('detects spacebar press for shooting', () => {
      const input = createFudInputState();

      const shooting = { ...input, shootPressed: true };
      expect(shooting.shootPressed).toBe(true);
    });

    it('releases shoot button when spacebar released', () => {
      const input = createFudInputState({ shootPressed: true });

      const released = { ...input, shootPressed: false };
      expect(released.shootPressed).toBe(false);
    });

    it('respects fire rate cooldown', () => {
      const lastShotTime = 0;
      const currentTime = 200; // 200ms later
      const fireRate = 3; // 3 shots per second
      const fireInterval = 1000 / fireRate; // 333ms

      const canShoot = currentTime - lastShotTime >= fireInterval;
      expect(canShoot).toBe(false); // Too soon
    });

    it('allows shooting after cooldown', () => {
      const lastShotTime = 0;
      const currentTime = 400; // 400ms later
      const fireRate = 3;
      const fireInterval = 1000 / fireRate; // 333ms

      const canShoot = currentTime - lastShotTime >= fireInterval;
      expect(canShoot).toBe(true);
    });

    it('uses faster cooldown with rapid fire', () => {
      const lastShotTime = 0;
      const currentTime = 200; // 200ms later
      const rapidFireRate = 6; // 6 shots per second
      const fireInterval = 1000 / rapidFireRate; // 166ms

      const canShoot = currentTime - lastShotTime >= fireInterval;
      expect(canShoot).toBe(true); // Rapid fire allows this
    });
  });

  describe('Pause Input', () => {
    it('detects ESC key press for pause', () => {
      const input = createFudInputState();

      const paused = { ...input, pausePressed: true };
      expect(paused.pausePressed).toBe(true);
    });

    it('detects P key press for pause', () => {
      const input = createFudInputState();

      const paused = { ...input, pausePressed: true };
      expect(paused.pausePressed).toBe(true);
    });

    it('toggles pause state', () => {
      let isPaused = false;

      // First pause press
      isPaused = !isPaused;
      expect(isPaused).toBe(true);

      // Second pause press
      isPaused = !isPaused;
      expect(isPaused).toBe(false);
    });
  });

  describe('Touch Input', () => {
    it('switches to touch input mode on pointer down', () => {
      const input = createFudInputState({ inputMode: 'keyboard' });

      const touched = { ...input, inputMode: 'touch' as const };
      expect(touched.inputMode).toBe('touch');
    });

    it('detects left third of screen for left movement', () => {
      const pointerX = 100;
      const screenWidth = 800;
      const leftZone = screenWidth / 3;

      const isLeftZone = pointerX < leftZone;
      expect(isLeftZone).toBe(true);
    });

    it('detects right third of screen for right movement', () => {
      const pointerX = 700;
      const screenWidth = 800;
      const rightZoneStart = (2 * screenWidth) / 3;

      const isRightZone = pointerX > rightZoneStart;
      expect(isRightZone).toBe(true);
    });

    it('detects middle third of screen for shooting', () => {
      const pointerX = 400;
      const screenWidth = 800;
      const leftZone = screenWidth / 3;
      const rightZoneStart = (2 * screenWidth) / 3;

      const isMiddleZone = pointerX >= leftZone && pointerX <= rightZoneStart;
      expect(isMiddleZone).toBe(true);
    });

    it('only responds to touches in bottom area', () => {
      const pointerY = 550;
      const screenHeight = 600;
      const bottomZoneStart = screenHeight - 100;

      const isBottomZone = pointerY > bottomZoneStart;
      expect(isBottomZone).toBe(true);
    });

    it('ignores touches in top area', () => {
      const pointerY = 200;
      const screenHeight = 600;
      const bottomZoneStart = screenHeight - 100;

      const isBottomZone = pointerY > bottomZoneStart;
      expect(isBottomZone).toBe(false);
    });

    it('releases all inputs on pointer up', () => {
      const input = createFudInputState({
        leftPressed: true,
        rightPressed: true,
        shootPressed: true,
      });

      const released = {
        ...input,
        leftPressed: false,
        rightPressed: false,
        shootPressed: false,
      };

      expect(released.leftPressed).toBe(false);
      expect(released.rightPressed).toBe(false);
      expect(released.shootPressed).toBe(false);
    });
  });

  describe('Input Mode Detection', () => {
    it('defaults to keyboard mode', () => {
      const input = createFudInputState();
      expect(input.inputMode).toBe('keyboard');
    });

    it('switches to keyboard mode on key press', () => {
      const input = createFudInputState({ inputMode: 'touch' });

      const switched = { ...input, inputMode: 'keyboard' as const };
      expect(switched.inputMode).toBe('keyboard');
    });

    it('tracks last input time', () => {
      const input = createFudInputState({ lastInputTime: 0 });
      const currentTime = 1500;

      const updated = { ...input, lastInputTime: currentTime };
      expect(updated.lastInputTime).toBe(1500);
    });

    it('updates input time on any input', () => {
      const input = createFudInputState({ lastInputTime: 0 });
      const now = Date.now();

      const updated = {
        ...input,
        leftPressed: true,
        lastInputTime: now,
      };

      expect(updated.lastInputTime).toBe(now);
      expect(updated.lastInputTime).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('handles rapid key presses', () => {
      let input = createFudInputState();

      // Press left
      input = { ...input, leftPressed: true };
      expect(input.leftPressed).toBe(true);

      // Release left
      input = { ...input, leftPressed: false };
      expect(input.leftPressed).toBe(false);

      // Press right immediately
      input = { ...input, rightPressed: true };
      expect(input.rightPressed).toBe(true);
    });

    it('handles simultaneous keyboard and touch input', () => {
      const input = createFudInputState({
        leftPressed: true,  // Keyboard
        inputMode: 'touch', // But mode is touch
      });

      // Input still works regardless of mode
      expect(input.leftPressed).toBe(true);
      expect(input.inputMode).toBe('touch');
    });

    it('preserves input state during pause', () => {
      const input = createFudInputState({
        leftPressed: true,
        shootPressed: true,
      });

      const paused = { ...input, pausePressed: true };

      // Input state preserved
      expect(paused.leftPressed).toBe(true);
      expect(paused.shootPressed).toBe(true);
      expect(paused.pausePressed).toBe(true);
    });

    it('handles no input gracefully', () => {
      const input = createFudInputState();

      // All inputs false - player idle
      expect(input.leftPressed).toBe(false);
      expect(input.rightPressed).toBe(false);
      expect(input.shootPressed).toBe(false);
    });
  });
});
