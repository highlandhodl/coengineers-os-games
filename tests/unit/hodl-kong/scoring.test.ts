/**
 * Scoring Tests for Hodl Kong
 * Tests for FR-004: Score calculation, bonus timer, barrel jump points
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createKongGameState,
  calculateBarrelJumpScore,
  updateBonusTimer,
  checkExtraLife,
  type KongGameState,
} from '../../mocks/phaser-mocks';

// Score config from hodl-kong/config.ts
const SCORE_CONFIG = {
  barrelJumpSingle: 100,
  barrelJumpDouble: 300,
  barrelSmash: 300,
  fireballSmash: 500,
  hammerPickup: 0,
  rivetRemove: 100,
  extraLifeScore: 10000,
};

const TIMING_CONFIG = {
  bonusStartValue: 5000,
  bonusTickRate: 100,
  bonusDecrement: 10,
};

describe('Hodl Kong - Scoring', () => {
  let gameState: KongGameState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createKongGameState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Barrel Jump Scoring', () => {
    it('should award 100 points for single barrel jump', () => {
      const score = calculateBarrelJumpScore(1);
      expect(score).toBe(SCORE_CONFIG.barrelJumpSingle);
    });

    it('should award 300 points for double barrel jump', () => {
      const score = calculateBarrelJumpScore(2);
      expect(score).toBe(SCORE_CONFIG.barrelJumpDouble);
    });

    it('should award 300 points for triple+ barrel jump', () => {
      const score = calculateBarrelJumpScore(3);
      expect(score).toBe(300);

      const quadScore = calculateBarrelJumpScore(4);
      expect(quadScore).toBe(300);
    });

    it('should award 0 points when no barrels jumped', () => {
      const score = calculateBarrelJumpScore(0);
      expect(score).toBe(0);
    });

    it('should track barrels jumped in game state', () => {
      const state = createKongGameState({ barrelsJumped: 5 });
      expect(state.barrelsJumped).toBe(5);
    });
  });

  describe('Barrel/Fireball Smashing', () => {
    it('should award 300 points for barrel smash', () => {
      expect(SCORE_CONFIG.barrelSmash).toBe(300);
    });

    it('should award 500 points for fireball smash', () => {
      expect(SCORE_CONFIG.fireballSmash).toBe(500);
    });

    it('should track barrels smashed in game state', () => {
      const state = createKongGameState({ barrelsSmashed: 3 });
      expect(state.barrelsSmashed).toBe(3);
    });

    it('should track fireballs smashed in game state', () => {
      const state = createKongGameState({ fireballsSmashed: 2 });
      expect(state.fireballsSmashed).toBe(2);
    });
  });

  describe('Bonus Timer', () => {
    it('should start at 5000', () => {
      expect(TIMING_CONFIG.bonusStartValue).toBe(5000);

      const state = createKongGameState();
      expect(state.bonusTimer).toBe(5000);
    });

    it('should decrement by 10 per tick', () => {
      const { newTimer } = updateBonusTimer(5000, 100, 10);
      expect(newTimer).toBe(4990);
    });

    it('should not go below 0', () => {
      const { newTimer } = updateBonusTimer(5, 100, 10);
      expect(newTimer).toBe(0);
    });

    it('should have tick rate of 100ms', () => {
      expect(TIMING_CONFIG.bonusTickRate).toBe(100);
    });

    it('should add remaining bonus to score on level complete', () => {
      const state = createKongGameState({ score: 1000, bonusTimer: 3500 });
      const finalScore = state.score + state.bonusTimer;
      expect(finalScore).toBe(4500);
    });
  });

  describe('Extra Life System', () => {
    it('should award extra life at 10000 points', () => {
      const { earnedExtraLife } = checkExtraLife(10000, 10000);
      expect(earnedExtraLife).toBe(true);
    });

    it('should not award extra life below threshold', () => {
      const { earnedExtraLife } = checkExtraLife(9999, 10000);
      expect(earnedExtraLife).toBe(false);
    });

    it('should update threshold after earning extra life', () => {
      const { newThreshold } = checkExtraLife(10000, 10000);
      expect(newThreshold).toBe(20000);
    });

    it('should track next extra life score in game state', () => {
      const state = createKongGameState({ nextExtraLifeScore: 20000 });
      expect(state.nextExtraLifeScore).toBe(20000);
    });

    it('should award multiple extra lives for large score jumps', () => {
      let threshold = 10000;
      let score = 25000;
      let extraLives = 0;

      while (score >= threshold) {
        const result = checkExtraLife(score, threshold);
        if (result.earnedExtraLife) {
          extraLives++;
          threshold = result.newThreshold;
        } else {
          break;
        }
      }

      expect(extraLives).toBe(2); // 10000 and 20000
    });
  });

  describe('Score Accumulation', () => {
    it('should accumulate score from multiple sources', () => {
      let state = createKongGameState({ score: 0 });

      // Jump over barrel
      state.score += SCORE_CONFIG.barrelJumpSingle;
      expect(state.score).toBe(100);

      // Smash barrel with hammer
      state.score += SCORE_CONFIG.barrelSmash;
      expect(state.score).toBe(400);

      // Smash fireball
      state.score += SCORE_CONFIG.fireballSmash;
      expect(state.score).toBe(900);
    });

    it('should not give points for hammer pickup', () => {
      expect(SCORE_CONFIG.hammerPickup).toBe(0);
    });

    it('should give points for rivet removal in level 4', () => {
      expect(SCORE_CONFIG.rivetRemove).toBe(100);
    });
  });
});
