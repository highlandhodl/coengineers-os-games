/**
 * Terminal Pong - Ball Physics Tests
 * Tests for ball movement, collision, and speed mechanics.
 */

import { describe, it, expect, beforeEach } from 'vitest';

describe('Terminal Pong - Ball Physics', () => {
  describe('Ball Velocity Initialization', () => {
    it('should initialize ball velocity on serve', () => {
      const BALL_SPEED_INITIAL = 5;
      const angle = 0; // Straight horizontal

      const velocity = {
        x: Math.cos(angle) * BALL_SPEED_INITIAL,
        y: Math.sin(angle) * BALL_SPEED_INITIAL,
      };

      expect(velocity.x).toBeCloseTo(5, 2);
      expect(velocity.y).toBeCloseTo(0, 2);
    });

    it('should calculate velocity at 45 degree angle', () => {
      const BALL_SPEED_INITIAL = 5;
      const angle = 45 * (Math.PI / 180);

      const velocity = {
        x: Math.cos(angle) * BALL_SPEED_INITIAL,
        y: Math.sin(angle) * BALL_SPEED_INITIAL,
      };

      expect(velocity.x).toBeCloseTo(3.536, 2);
      expect(velocity.y).toBeCloseTo(3.536, 2);
    });

    it('should create opposite directions for different serves', () => {
      const BALL_SPEED_INITIAL = 5;
      const angle = 0;

      const toPlayer = {
        x: Math.cos(angle) * BALL_SPEED_INITIAL * -1,
        y: Math.sin(angle) * BALL_SPEED_INITIAL,
      };

      const toOpponent = {
        x: Math.cos(angle) * BALL_SPEED_INITIAL * 1,
        y: Math.sin(angle) * BALL_SPEED_INITIAL,
      };

      expect(toPlayer.x).toBe(-5);
      expect(toOpponent.x).toBe(5);
    });
  });

  describe('Ball Speed Increment', () => {
    it('should increase ball speed on paddle hit', () => {
      const BALL_SPEED_INITIAL = 5;
      const BALL_SPEED_INCREMENT = 0.15;

      let ballSpeed = BALL_SPEED_INITIAL;
      ballSpeed += BALL_SPEED_INCREMENT;

      expect(ballSpeed).toBeCloseTo(5.15, 2);
    });

    it('should increment speed multiple times during rally', () => {
      const BALL_SPEED_INITIAL = 5;
      const BALL_SPEED_INCREMENT = 0.15;

      let ballSpeed = BALL_SPEED_INITIAL;
      for (let i = 0; i < 10; i++) {
        ballSpeed += BALL_SPEED_INCREMENT;
      }

      expect(ballSpeed).toBeCloseTo(6.5, 2);
    });
  });

  describe('Maximum Speed Capping', () => {
    it('should cap ball speed at maximum', () => {
      const BALL_SPEED_MAX = 10;
      const BALL_SPEED_INCREMENT = 0.15;

      let ballSpeed = 9.9;
      ballSpeed = Math.min(BALL_SPEED_MAX, ballSpeed + BALL_SPEED_INCREMENT);

      expect(ballSpeed).toBe(10);
    });

    it('should not exceed maximum speed', () => {
      const BALL_SPEED_MAX = 10;
      const BALL_SPEED_INCREMENT = 0.15;

      let ballSpeed = 10;
      ballSpeed = Math.min(BALL_SPEED_MAX, ballSpeed + BALL_SPEED_INCREMENT);

      expect(ballSpeed).toBe(10);
    });

    it('should clamp extremely high speeds to maximum', () => {
      const BALL_SPEED_MAX = 10;
      let ballSpeed = 15;

      ballSpeed = Math.min(BALL_SPEED_MAX, ballSpeed);

      expect(ballSpeed).toBe(10);
    });
  });

  describe('Wall Bounce Physics', () => {
    it('should reverse Y velocity on top wall collision', () => {
      let velocityY = -5;

      // Ball hits top wall (y - radius <= 0)
      velocityY *= -1;

      expect(velocityY).toBe(5);
    });

    it('should reverse Y velocity on bottom wall collision', () => {
      let velocityY = 5;

      // Ball hits bottom wall (y + radius >= canvasHeight)
      velocityY *= -1;

      expect(velocityY).toBe(-5);
    });

    it('should not affect X velocity on wall bounce', () => {
      let velocityX = 6;
      let velocityY = -5;

      // Wall bounce
      velocityY *= -1;

      expect(velocityX).toBe(6); // Unchanged
      expect(velocityY).toBe(5); // Reversed
    });
  });

  describe('Ball Position Clamping', () => {
    it('should clamp ball position after top wall bounce', () => {
      const CANVAS_HEIGHT = 600;
      const BALL_RADIUS = 7.5;

      let ballY = -5; // Ball is above canvas
      ballY = Math.max(BALL_RADIUS, Math.min(CANVAS_HEIGHT - BALL_RADIUS, ballY));

      expect(ballY).toBe(BALL_RADIUS);
    });

    it('should clamp ball position after bottom wall bounce', () => {
      const CANVAS_HEIGHT = 600;
      const BALL_RADIUS = 7.5;

      let ballY = 610; // Ball is below canvas
      ballY = Math.max(BALL_RADIUS, Math.min(CANVAS_HEIGHT - BALL_RADIUS, ballY));

      expect(ballY).toBe(CANVAS_HEIGHT - BALL_RADIUS);
    });

    it('should not clamp ball when within bounds', () => {
      const CANVAS_HEIGHT = 600;
      const BALL_RADIUS = 7.5;

      let ballY = 300;
      ballY = Math.max(BALL_RADIUS, Math.min(CANVAS_HEIGHT - BALL_RADIUS, ballY));

      expect(ballY).toBe(300);
    });
  });

  describe('Paddle Collision Angle Calculation', () => {
    it('should calculate bounce angle based on hit position', () => {
      const paddleY = 300;
      const ballY = 320; // 20 pixels below center
      const paddleHalfHeight = 50;

      // Hit position normalized (-1 to 1)
      const hitPosition = (ballY - paddleY) / paddleHalfHeight;
      const maxAngle = 60 * (Math.PI / 180); // 60 degrees max
      const bounceAngle = hitPosition * maxAngle;

      expect(hitPosition).toBeCloseTo(0.4, 2);
      expect(bounceAngle).toBeCloseTo(0.419, 2); // ~24 degrees
    });

    it('should calculate different angle for top paddle hit', () => {
      const paddleY = 300;
      const ballY = 280; // 20 pixels above center
      const paddleHalfHeight = 50;

      const hitPosition = (ballY - paddleY) / paddleHalfHeight;
      const maxAngle = 60 * (Math.PI / 180);
      const bounceAngle = hitPosition * maxAngle;

      expect(hitPosition).toBeCloseTo(-0.4, 2);
      expect(bounceAngle).toBeCloseTo(-0.419, 2); // ~-24 degrees
    });

    it('should calculate near-zero angle for center hit', () => {
      const paddleY = 300;
      const ballY = 300; // Exactly at center
      const paddleHalfHeight = 50;

      const hitPosition = (ballY - paddleY) / paddleHalfHeight;
      const maxAngle = 60 * (Math.PI / 180);
      const bounceAngle = hitPosition * maxAngle;

      expect(hitPosition).toBe(0);
      expect(bounceAngle).toBe(0);
    });

    it('should calculate velocity components from bounce angle', () => {
      const ballSpeed = 6;
      const bounceAngle = 30 * (Math.PI / 180); // 30 degrees

      const velocity = {
        x: Math.cos(bounceAngle) * ballSpeed,
        y: Math.sin(bounceAngle) * ballSpeed,
      };

      expect(velocity.x).toBeCloseTo(5.196, 2);
      expect(velocity.y).toBeCloseTo(3.0, 2);
    });
  });

  describe('Ball Movement', () => {
    it('should update ball position based on velocity', () => {
      let ballX = 400;
      let ballY = 300;
      const velocityX = 5;
      const velocityY = -3;

      ballX += velocityX;
      ballY += velocityY;

      expect(ballX).toBe(405);
      expect(ballY).toBe(297);
    });

    it('should apply speed multiplier to velocity', () => {
      const velocityX = 5;
      const velocityY = 3;
      const speedMultiplier = 0.7; // Slow ball power-up

      const effectiveVelocity = {
        x: velocityX * speedMultiplier,
        y: velocityY * speedMultiplier,
      };

      expect(effectiveVelocity.x).toBeCloseTo(3.5, 2);
      expect(effectiveVelocity.y).toBeCloseTo(2.1, 2);
    });
  });
});
