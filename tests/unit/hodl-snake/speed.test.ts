/**
 * Speed Tests for Hodl Snake
 * Tests for speed tiers and acceleration at score thresholds
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createSnakeGameState,
  type SnakeGameState,
} from '../../mocks/phaser-mocks';

// Speed config from hodl-snake/config.ts
const SPEED_CONFIG = {
  tiers: [150, 130, 110, 90, 75],  // ms per move (lower = faster)
  promptsPerTier: 5,               // prompts needed to advance tier
};

// Get current speed based on prompts collected
function getCurrentSpeed(promptsCollected: number): number {
  const tierIndex = Math.min(
    Math.floor(promptsCollected / SPEED_CONFIG.promptsPerTier),
    SPEED_CONFIG.tiers.length - 1
  );
  return SPEED_CONFIG.tiers[tierIndex];
}

// Get current speed tier
function getSpeedTier(promptsCollected: number): number {
  return Math.min(
    Math.floor(promptsCollected / SPEED_CONFIG.promptsPerTier),
    SPEED_CONFIG.tiers.length - 1
  );
}

describe('Hodl Snake - Speed', () => {
  let gameState: SnakeGameState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createSnakeGameState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Speed Tiers', () => {
    it('should have 5 speed tiers', () => {
      expect(SPEED_CONFIG.tiers).toHaveLength(5);
    });

    it('should start at slowest speed (150ms)', () => {
      const speed = getCurrentSpeed(0);
      expect(speed).toBe(150);
    });

    it('should advance tier every 5 prompts', () => {
      expect(SPEED_CONFIG.promptsPerTier).toBe(5);
    });

    it('should cap at fastest speed tier', () => {
      // Even with many prompts, speed should cap at tier 4
      const speed = getCurrentSpeed(100);
      expect(speed).toBe(SPEED_CONFIG.tiers[SPEED_CONFIG.tiers.length - 1]);
    });

    it('should decrease interval (increase speed) with each tier', () => {
      for (let i = 0; i < SPEED_CONFIG.tiers.length - 1; i++) {
        expect(SPEED_CONFIG.tiers[i]).toBeGreaterThan(SPEED_CONFIG.tiers[i + 1]);
      }
    });
  });

  describe('Speed Progression', () => {
    it('should use tier 0 speed for 0-4 prompts', () => {
      expect(getCurrentSpeed(0)).toBe(150);
      expect(getCurrentSpeed(1)).toBe(150);
      expect(getCurrentSpeed(4)).toBe(150);
    });

    it('should use tier 1 speed for 5-9 prompts', () => {
      expect(getCurrentSpeed(5)).toBe(130);
      expect(getCurrentSpeed(6)).toBe(130);
      expect(getCurrentSpeed(9)).toBe(130);
    });

    it('should use tier 2 speed for 10-14 prompts', () => {
      expect(getCurrentSpeed(10)).toBe(110);
      expect(getCurrentSpeed(14)).toBe(110);
    });

    it('should use tier 3 speed for 15-19 prompts', () => {
      expect(getCurrentSpeed(15)).toBe(90);
      expect(getCurrentSpeed(19)).toBe(90);
    });

    it('should use tier 4 speed for 20+ prompts', () => {
      expect(getCurrentSpeed(20)).toBe(75);
      expect(getCurrentSpeed(25)).toBe(75);
      expect(getCurrentSpeed(50)).toBe(75);
    });
  });

  describe('Speed Tier Tracking', () => {
    it('should track speed tier in game state', () => {
      const state = createSnakeGameState({ speedTier: 2 });
      expect(state.speedTier).toBe(2);
    });

    it('should calculate correct tier from prompts', () => {
      expect(getSpeedTier(0)).toBe(0);
      expect(getSpeedTier(5)).toBe(1);
      expect(getSpeedTier(10)).toBe(2);
      expect(getSpeedTier(15)).toBe(3);
      expect(getSpeedTier(20)).toBe(4);
    });

    it('should update speed tier when collecting prompts', () => {
      let state = createSnakeGameState({ promptsCollected: 4, speedTier: 0 });

      // Collect 5th prompt
      state = { ...state, promptsCollected: 5 };
      const newTier = getSpeedTier(state.promptsCollected);

      expect(newTier).toBe(1);
    });
  });

  describe('Move Timing', () => {
    it('should track last move time', () => {
      const state = createSnakeGameState({ lastMoveTime: 1000 });
      expect(state.lastMoveTime).toBe(1000);
    });

    it('should allow move when enough time has passed', () => {
      const lastMoveTime = 1000;
      const currentTime = 1200;
      const speed = 150;

      const canMove = currentTime - lastMoveTime >= speed;
      expect(canMove).toBe(true);
    });

    it('should prevent move when not enough time has passed', () => {
      const lastMoveTime = 1000;
      const currentTime = 1100;
      const speed = 150;

      const canMove = currentTime - lastMoveTime >= speed;
      expect(canMove).toBe(false);
    });

    it('should move faster at higher tiers', () => {
      const tier0Speed = SPEED_CONFIG.tiers[0];
      const tier4Speed = SPEED_CONFIG.tiers[4];

      // Higher tier = lower ms = more moves per second
      const movesPerSecondTier0 = 1000 / tier0Speed;
      const movesPerSecondTier4 = 1000 / tier4Speed;

      expect(movesPerSecondTier4).toBeGreaterThan(movesPerSecondTier0);
      expect(movesPerSecondTier0).toBeCloseTo(6.67, 1);  // ~6.67 moves/sec
      expect(movesPerSecondTier4).toBeCloseTo(13.33, 1); // ~13.33 moves/sec
    });
  });
});
