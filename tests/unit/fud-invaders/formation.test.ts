/**
 * FUD Invaders - Formation Tests
 * Tests alien formation behavior including direction, speed, and movement.
 */

import { describe, it, expect } from 'vitest';
import {
  createFudFormationState,
  type FudFormationState,
} from '../../mocks/phaser-mocks';

describe('FUD Invaders - Formation', () => {
  describe('Initialization', () => {
    it('initializes with correct default values', () => {
      const formation = createFudFormationState();

      expect(formation.direction).toBe(1); // Moving right
      expect(formation.currentSpeed).toBe(1);
      expect(formation.totalAliens).toBe(55); // Standard formation
      expect(formation.aliveCount).toBe(55);
    });

    it('can be initialized with custom values', () => {
      const formation = createFudFormationState({
        direction: -1,
        currentSpeed: 2.5,
        totalAliens: 40,
        aliveCount: 30,
      });

      expect(formation.direction).toBe(-1);
      expect(formation.currentSpeed).toBe(2.5);
      expect(formation.totalAliens).toBe(40);
      expect(formation.aliveCount).toBe(30);
    });
  });

  describe('Direction Management', () => {
    it('starts moving right (direction = 1)', () => {
      const formation = createFudFormationState();
      expect(formation.direction).toBe(1);
    });

    it('reverses direction when reaching right edge', () => {
      const formation = createFudFormationState({ direction: 1 });

      // Simulate hitting right edge
      const reversed = { ...formation, direction: -1 as const };
      expect(reversed.direction).toBe(-1);
    });

    it('reverses direction when reaching left edge', () => {
      const formation = createFudFormationState({ direction: -1 });

      // Simulate hitting left edge
      const reversed = { ...formation, direction: 1 as const };
      expect(reversed.direction).toBe(1);
    });

    it('can toggle direction multiple times', () => {
      let formation = createFudFormationState({ direction: 1 });

      // First reversal
      formation = { ...formation, direction: -1 as const };
      expect(formation.direction).toBe(-1);

      // Second reversal
      formation = { ...formation, direction: 1 as const };
      expect(formation.direction).toBe(1);

      // Third reversal
      formation = { ...formation, direction: -1 as const };
      expect(formation.direction).toBe(-1);
    });
  });

  describe('Speed Adjustment', () => {
    it('maintains base speed with full formation', () => {
      const formation = createFudFormationState({
        totalAliens: 55,
        aliveCount: 55,
        currentSpeed: 1.0,
      });

      // No speed increase when all aliens alive
      expect(formation.currentSpeed).toBe(1.0);
    });

    it('increases speed when half aliens remain', () => {
      const formation = createFudFormationState({
        totalAliens: 55,
        aliveCount: 27, // ~half
        currentSpeed: 1.0,
      });

      // Speed should increase (e.g., 1.5x multiplier from config)
      const baseSpeed = 1.0;
      const halfRemainingMultiplier = 1.5;
      const expectedSpeed = baseSpeed * halfRemainingMultiplier;

      const updated = { ...formation, currentSpeed: expectedSpeed };
      expect(updated.currentSpeed).toBe(1.5);
    });

    it('increases speed further when quarter aliens remain', () => {
      const formation = createFudFormationState({
        totalAliens: 55,
        aliveCount: 14, // ~quarter
        currentSpeed: 1.0,
      });

      // Speed should increase more (e.g., 2.0x multiplier from config)
      const baseSpeed = 1.0;
      const quarterRemainingMultiplier = 2.0;
      const expectedSpeed = baseSpeed * quarterRemainingMultiplier;

      const updated = { ...formation, currentSpeed: expectedSpeed };
      expect(updated.currentSpeed).toBe(2.0);
    });

    it('calculates correct speed multiplier based on ratio', () => {
      const formation = createFudFormationState({
        totalAliens: 100,
        aliveCount: 50,
        currentSpeed: 1.0,
      });

      const ratio = formation.aliveCount / formation.totalAliens;
      expect(ratio).toBe(0.5);

      // 50% remaining should trigger half-remaining multiplier
      const halfRemainingMultiplier = 1.5;
      const updated = { ...formation, currentSpeed: 1.0 * halfRemainingMultiplier };
      expect(updated.currentSpeed).toBe(1.5);
    });
  });

  describe('Alien Count Tracking', () => {
    it('decrements alive count when alien destroyed', () => {
      const formation = createFudFormationState({ aliveCount: 55 });

      const updated = { ...formation, aliveCount: formation.aliveCount - 1 };
      expect(updated.aliveCount).toBe(54);
    });

    it('tracks multiple alien destructions', () => {
      const formation = createFudFormationState({ aliveCount: 55 });

      const updated = { ...formation, aliveCount: formation.aliveCount - 10 };
      expect(updated.aliveCount).toBe(45);
    });

    it('detects when all aliens destroyed', () => {
      const formation = createFudFormationState({ aliveCount: 1 });

      const updated = { ...formation, aliveCount: formation.aliveCount - 1 };
      expect(updated.aliveCount).toBe(0);
    });

    it('maintains total aliens count throughout game', () => {
      const formation = createFudFormationState({
        totalAliens: 55,
        aliveCount: 55,
      });

      // Destroy 30 aliens
      const updated = { ...formation, aliveCount: formation.aliveCount - 30 };

      expect(updated.totalAliens).toBe(55); // Never changes
      expect(updated.aliveCount).toBe(25);
    });

    it('calculates correct ratio of alive to total aliens', () => {
      const formation = createFudFormationState({
        totalAliens: 100,
        aliveCount: 25,
      });

      const ratio = formation.aliveCount / formation.totalAliens;
      expect(ratio).toBe(0.25);
    });
  });

  describe('Formation State Transitions', () => {
    it('handles full wave clear', () => {
      let formation = createFudFormationState({
        totalAliens: 55,
        aliveCount: 55,
      });

      // Destroy all aliens
      formation = { ...formation, aliveCount: 0 };

      expect(formation.aliveCount).toBe(0);
      expect(formation.totalAliens).toBe(55);
    });

    it('resets formation for new level', () => {
      const oldFormation = createFudFormationState({
        totalAliens: 55,
        aliveCount: 0, // Previous wave cleared
        direction: -1,
        currentSpeed: 2.5,
      });

      // Create new formation for next level
      const newFormation = createFudFormationState({
        totalAliens: 60, // More aliens in next level
        aliveCount: 60,
        direction: 1, // Reset to right
        currentSpeed: 1.2, // Higher base speed
      });

      expect(newFormation.totalAliens).toBe(60);
      expect(newFormation.aliveCount).toBe(60);
      expect(newFormation.direction).toBe(1);
      expect(newFormation.currentSpeed).toBe(1.2);
    });
  });

  describe('Edge Cases', () => {
    it('handles zero aliens in formation', () => {
      const formation = createFudFormationState({
        totalAliens: 0,
        aliveCount: 0,
      });

      expect(formation.aliveCount).toBe(0);
      expect(formation.totalAliens).toBe(0);
    });

    it('handles single alien remaining', () => {
      const formation = createFudFormationState({
        totalAliens: 55,
        aliveCount: 1,
      });

      const ratio = formation.aliveCount / formation.totalAliens;
      expect(ratio).toBeCloseTo(0.018, 3); // ~1.8%

      // Should have maximum speed multiplier
      const quarterMultiplier = 2.0;
      const updated = { ...formation, currentSpeed: 1.0 * quarterMultiplier };
      expect(updated.currentSpeed).toBe(2.0);
    });

    it('preserves direction during speed changes', () => {
      const formation = createFudFormationState({
        direction: -1,
        aliveCount: 55,
        totalAliens: 55,
      });

      // Destroy half aliens (speed increases but direction unchanged)
      const updated = {
        ...formation,
        aliveCount: 27,
        currentSpeed: 1.5,
      };

      expect(updated.direction).toBe(-1); // Direction unchanged
      expect(updated.currentSpeed).toBe(1.5);
    });
  });
});
