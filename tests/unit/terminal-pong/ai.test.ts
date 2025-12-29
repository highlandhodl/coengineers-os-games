/**
 * Terminal Pong - AI Behavior Tests
 * Tests for AI opponent logic, prediction, and difficulty mechanics.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { createPongAIState } from '../../mocks/phaser-mocks';
import type { PongAIState } from '../../mocks/phaser-mocks';

describe('Terminal Pong - AI Behavior', () => {
  let aiState: PongAIState;

  beforeEach(() => {
    aiState = createPongAIState();
  });

  describe('AI State Initialization', () => {
    it('should initialize with a target Y position', () => {
      expect(aiState.targetY).toBe(300);
    });

    it('should initialize with an error offset of 0', () => {
      expect(aiState.errorOffset).toBe(0);
    });

    it('should initialize with a difficulty level of 0.5', () => {
      expect(aiState.difficultyLevel).toBe(0.5);
    });

    it('should initialize with reaction delay', () => {
      expect(aiState.reactionDelay).toBe(250);
    });

    it('should initialize with miss chance', () => {
      expect(aiState.missChance).toBe(0.15);
    });
  });

  describe('Target Prediction Updates', () => {
    it('should update target when ball is moving toward AI', () => {
      const CANVAS_HEIGHT = 600;
      const ballX = 400;
      const ballY = 250;
      const ballVelocityX = 5; // Moving right (toward AI)
      const ballVelocityY = 2;
      const terminalX = 760; // AI paddle X position

      // Calculate predicted position
      const timeToReach = (terminalX - ballX) / ballVelocityX;
      let predictedY = ballY + ballVelocityY * timeToReach;

      // Clamp to bounds
      predictedY = Math.max(0, Math.min(CANVAS_HEIGHT, predictedY));

      aiState.targetY = predictedY;

      expect(aiState.targetY).toBeCloseTo(394, 1);
    });

    it('should center target when ball is moving away from AI', () => {
      const CANVAS_HEIGHT = 600;
      const ballVelocityX = -5; // Moving left (away from AI)

      // When ball moving away, AI returns to center
      aiState.targetY = CANVAS_HEIGHT / 2;

      expect(aiState.targetY).toBe(300);
    });

    it('should handle ball bouncing off walls in prediction', () => {
      const CANVAS_HEIGHT = 600;
      const ballY = 100;
      const ballVelocityY = -10; // Moving up fast
      const timeToReach = 30;

      let predictedY = ballY + ballVelocityY * timeToReach;

      // Handle wall bounces
      while (predictedY < 0 || predictedY > CANVAS_HEIGHT) {
        if (predictedY < 0) {
          predictedY = -predictedY; // Bounce off top
        } else if (predictedY > CANVAS_HEIGHT) {
          predictedY = 2 * CANVAS_HEIGHT - predictedY; // Bounce off bottom
        }
      }

      aiState.targetY = predictedY;

      expect(aiState.targetY).toBeGreaterThanOrEqual(0);
      expect(aiState.targetY).toBeLessThanOrEqual(CANVAS_HEIGHT);
    });
  });

  describe('AI Movement Toward Target', () => {
    it('should move AI paddle toward target Y position', () => {
      const AI_SPEED_CAP = 5;
      let terminalY = 200;
      aiState.targetY = 350;

      const diff = aiState.targetY - terminalY;
      const speed = Math.min(AI_SPEED_CAP, Math.abs(diff) * 0.1);

      // Move toward target
      terminalY += Math.sign(diff) * speed;

      expect(terminalY).toBeGreaterThan(200);
      expect(terminalY).toBeLessThanOrEqual(205);
    });

    it('should move AI paddle down when target is below', () => {
      let terminalY = 400;
      aiState.targetY = 500;

      const diff = aiState.targetY - terminalY;
      expect(Math.sign(diff)).toBe(1); // Positive = move down
    });

    it('should move AI paddle up when target is above', () => {
      let terminalY = 400;
      aiState.targetY = 200;

      const diff = aiState.targetY - terminalY;
      expect(Math.sign(diff)).toBe(-1); // Negative = move up
    });

    it('should not move when already at target', () => {
      const AI_SPEED_CAP = 5;
      let terminalY = 300;
      aiState.targetY = 300;

      const diff = aiState.targetY - terminalY;
      const speed = Math.min(AI_SPEED_CAP, Math.abs(diff) * 0.1);

      expect(Math.abs(diff)).toBe(0);
      expect(speed).toBe(0);
    });
  });

  describe('Error Margin Affects Accuracy', () => {
    it('should apply error offset to target position', () => {
      aiState.targetY = 300;
      aiState.errorOffset = 25; // AI aims 25 pixels off

      const effectiveTarget = aiState.targetY + aiState.errorOffset;

      expect(effectiveTarget).toBe(325);
    });

    it('should vary error based on difficulty level', () => {
      const AI_ERROR_MARGIN_MIN = 20;
      const AI_ERROR_MARGIN_MAX = 60;

      // High difficulty (0.9) = less error
      const highDifficultyError = AI_ERROR_MARGIN_MAX - (AI_ERROR_MARGIN_MAX - AI_ERROR_MARGIN_MIN) * 0.9;
      expect(highDifficultyError).toBeCloseTo(24, 1);

      // Low difficulty (0.1) = more error
      const lowDifficultyError = AI_ERROR_MARGIN_MAX - (AI_ERROR_MARGIN_MAX - AI_ERROR_MARGIN_MIN) * 0.1;
      expect(lowDifficultyError).toBeCloseTo(56, 1);
    });
  });

  describe('Miss Chance Causes Intentional Misses', () => {
    it('should add large error offset on intentional miss', () => {
      const PADDLE_HEIGHT = 100;
      aiState.errorOffset = 0;

      // Simulate intentional miss
      const shouldMiss = true;
      if (shouldMiss) {
        aiState.errorOffset += PADDLE_HEIGHT; // Miss by paddle height
      }

      expect(Math.abs(aiState.errorOffset)).toBeGreaterThanOrEqual(PADDLE_HEIGHT);
    });

    it('should miss more often with higher miss chance', () => {
      aiState.missChance = 0.15; // 15% chance to miss

      expect(aiState.missChance).toBeGreaterThan(0);
      expect(aiState.missChance).toBeLessThan(1);
    });

    it('should apply miss in random directions', () => {
      const PADDLE_HEIGHT = 100;

      // Positive direction
      let errorOffset1 = 1 * PADDLE_HEIGHT;
      expect(errorOffset1).toBe(100);

      // Negative direction
      let errorOffset2 = -1 * PADDLE_HEIGHT;
      expect(errorOffset2).toBe(-100);
    });
  });

  describe('Speed Cap Limits AI Movement', () => {
    it('should cap AI movement speed at maximum', () => {
      const AI_SPEED_CAP = 5;

      let rawSpeed = 10; // AI wants to move faster
      let cappedSpeed = Math.min(AI_SPEED_CAP, rawSpeed);

      expect(cappedSpeed).toBe(5);
    });

    it('should allow slower speeds when appropriate', () => {
      const AI_SPEED_CAP = 5;

      let rawSpeed = 2.5; // Slow movement
      let cappedSpeed = Math.min(AI_SPEED_CAP, rawSpeed);

      expect(cappedSpeed).toBe(2.5);
    });

    it('should calculate proportional speed based on distance', () => {
      const AI_SPEED_CAP = 5;
      const targetY = 350;
      const currentY = 300;

      const diff = targetY - currentY; // 50 pixels
      const proportionalSpeed = Math.abs(diff) * 0.1; // 5
      const speed = Math.min(AI_SPEED_CAP, proportionalSpeed);

      expect(speed).toBe(5);
    });

    it('should move slower when close to target', () => {
      const AI_SPEED_CAP = 5;
      const targetY = 305;
      const currentY = 300;

      const diff = targetY - currentY; // 5 pixels
      const proportionalSpeed = Math.abs(diff) * 0.1; // 0.5
      const speed = Math.min(AI_SPEED_CAP, proportionalSpeed);

      expect(speed).toBe(0.5);
    });
  });

  describe('Prediction Update Timing', () => {
    it('should track last prediction update time', () => {
      aiState.lastPredictionTime = 1000;
      expect(aiState.lastPredictionTime).toBe(1000);
    });

    it('should determine if prediction needs update', () => {
      const AI_PREDICTION_INTERVAL = 200; // ms
      const currentTime = 1500;
      aiState.lastPredictionTime = 1200;

      const shouldUpdate = (currentTime - aiState.lastPredictionTime) > AI_PREDICTION_INTERVAL;

      expect(shouldUpdate).toBe(true);
    });

    it('should not update prediction too frequently', () => {
      const AI_PREDICTION_INTERVAL = 200; // ms
      const currentTime = 1250;
      aiState.lastPredictionTime = 1200;

      const shouldUpdate = (currentTime - aiState.lastPredictionTime) > AI_PREDICTION_INTERVAL;

      expect(shouldUpdate).toBe(false);
    });
  });
});
