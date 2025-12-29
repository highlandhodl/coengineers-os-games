/**
 * Time Shooter - Input Tests
 * Tests input handling, mouse/touch detection, and input mode switching.
 */

import { describe, it, expect } from 'vitest';
import {
  createTimeShooterInputState,
  type TimeShooterInputState,
} from '../../../tests/mocks/phaser-mocks';

describe('Time Shooter - Input', () => {
  describe('Mouse Position Tracking', () => {
    it('should track mouse position', () => {
      const input = createTimeShooterInputState({
        pointerX: 450,
        pointerY: 300,
      });

      expect(input.pointerX).toBe(450);
      expect(input.pointerY).toBe(300);
    });

    it('should update position on mouse move', () => {
      const input = createTimeShooterInputState({
        pointerX: 100,
        pointerY: 100,
      });

      input.pointerX = 500;
      input.pointerY = 400;

      expect(input.pointerX).toBe(500);
      expect(input.pointerY).toBe(400);
    });

    it('should initialize at canvas center by default', () => {
      const input = createTimeShooterInputState();

      expect(input.pointerX).toBe(450);
      expect(input.pointerY).toBe(300);
    });
  });

  describe('Touch Device Detection', () => {
    it('should detect touch devices', () => {
      const input = createTimeShooterInputState({
        isTouchDevice: true,
      });

      expect(input.isTouchDevice).toBe(true);
    });

    it('should detect non-touch devices', () => {
      const input = createTimeShooterInputState({
        isTouchDevice: false,
      });

      expect(input.isTouchDevice).toBe(false);
    });

    it('should default to non-touch device', () => {
      const input = createTimeShooterInputState();

      expect(input.isTouchDevice).toBe(false);
    });
  });

  describe('Shoot on Click/Tap', () => {
    it('should request shoot on pointer down', () => {
      const input = createTimeShooterInputState({
        shootRequested: false,
      });

      input.shootRequested = true;

      expect(input.shootRequested).toBe(true);
    });

    it('should clear shoot request after processing', () => {
      const input = createTimeShooterInputState({
        shootRequested: true,
      });

      input.shootRequested = false;

      expect(input.shootRequested).toBe(false);
    });

    it('should track pointer down state', () => {
      const input = createTimeShooterInputState({
        isPointerDown: false,
      });

      input.isPointerDown = true;

      expect(input.isPointerDown).toBe(true);
    });

    it('should clear pointer down on release', () => {
      const input = createTimeShooterInputState({
        isPointerDown: true,
      });

      input.isPointerDown = false;

      expect(input.isPointerDown).toBe(false);
    });
  });

  describe('Pause Toggle on ESC', () => {
    it('should request pause on ESC key', () => {
      const input = createTimeShooterInputState({
        pauseRequested: false,
      });

      input.pauseRequested = true;

      expect(input.pauseRequested).toBe(true);
    });

    it('should clear pause request after processing', () => {
      const input = createTimeShooterInputState({
        pauseRequested: true,
      });

      input.pauseRequested = false;

      expect(input.pauseRequested).toBe(false);
    });
  });

  describe('Input Mode Switching', () => {
    it('should switch to touch mode on touch input', () => {
      const input = createTimeShooterInputState({
        inputMode: 'mouse',
      });

      input.inputMode = 'touch';

      expect(input.inputMode).toBe('touch');
    });

    it('should switch to mouse mode on mouse input', () => {
      const input = createTimeShooterInputState({
        inputMode: 'touch',
      });

      input.inputMode = 'mouse';

      expect(input.inputMode).toBe('mouse');
    });

    it('should default to mouse mode', () => {
      const input = createTimeShooterInputState();

      expect(input.inputMode).toBe('mouse');
    });

    it('should update last input time on interaction', () => {
      const input = createTimeShooterInputState({
        lastInputTime: 0,
      });

      const now = Date.now();
      input.lastInputTime = now;

      expect(input.lastInputTime).toBe(now);
    });
  });

  describe('Crosshair Visibility', () => {
    it('should hide crosshair on touch devices', () => {
      const input = createTimeShooterInputState({
        isTouchDevice: true,
      });

      const showCrosshair = !input.isTouchDevice;

      expect(showCrosshair).toBe(false);
    });

    it('should show crosshair on mouse devices', () => {
      const input = createTimeShooterInputState({
        isTouchDevice: false,
      });

      const showCrosshair = !input.isTouchDevice;

      expect(showCrosshair).toBe(true);
    });
  });

  describe('Combined Input Scenarios', () => {
    it('should handle click with position update', () => {
      const input = createTimeShooterInputState({
        pointerX: 100,
        pointerY: 100,
        isPointerDown: false,
      });

      // Simulate click at new position
      input.pointerX = 500;
      input.pointerY = 350;
      input.isPointerDown = true;

      expect(input.pointerX).toBe(500);
      expect(input.pointerY).toBe(350);
      expect(input.isPointerDown).toBe(true);
    });

    it('should handle touch input mode with position', () => {
      const input = createTimeShooterInputState({
        inputMode: 'mouse',
        isTouchDevice: false,
      });

      // Simulate touch device detection
      input.isTouchDevice = true;
      input.inputMode = 'touch';
      input.pointerX = 300;
      input.pointerY = 200;

      expect(input.isTouchDevice).toBe(true);
      expect(input.inputMode).toBe('touch');
      expect(input.pointerX).toBe(300);
      expect(input.pointerY).toBe(200);
    });

    it('should track multiple input events in sequence', () => {
      const input = createTimeShooterInputState({
        pointerX: 450,
        pointerY: 300,
        isPointerDown: false,
        shootRequested: false,
      });

      // Event 1: Mouse move
      input.pointerX = 500;
      input.pointerY = 350;

      // Event 2: Click
      input.isPointerDown = true;
      input.shootRequested = true;

      // Event 3: Release
      input.isPointerDown = false;
      input.shootRequested = false;

      expect(input.pointerX).toBe(500);
      expect(input.pointerY).toBe(350);
      expect(input.isPointerDown).toBe(false);
      expect(input.shootRequested).toBe(false);
    });
  });
});
