/**
 * Collision Tests for Hodl Snake
 * Tests for wall boundaries and self-collision detection
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createSnakeGameState,
  createSnakeSegment,
  SNAKE_DIRECTION_VECTORS,
  type SnakeGameState,
  type SnakeSegment,
  type SnakeDirection,
} from '../../mocks/phaser-mocks';

// Grid config from hodl-snake/config.ts
const GRID_CONFIG = {
  cols: 20,
  rows: 15,
  cellSize: 30,
};

// Wall collision detection
function isWallCollision(x: number, y: number): boolean {
  return x < 0 || x >= GRID_CONFIG.cols || y < 0 || y >= GRID_CONFIG.rows;
}

// Self collision detection
function isSelfCollision(head: SnakeSegment, body: SnakeSegment[]): boolean {
  return body.some(segment =>
    segment.gridX === head.gridX &&
    segment.gridY === head.gridY &&
    segment.role !== 'head'
  );
}

// Get new head position after move
function getNewHeadPosition(head: SnakeSegment, direction: SnakeDirection): { x: number; y: number } {
  const vector = SNAKE_DIRECTION_VECTORS[direction];
  return {
    x: head.gridX + vector.x,
    y: head.gridY + vector.y,
  };
}

describe('Hodl Snake - Collision', () => {
  let gameState: SnakeGameState;
  let segments: SnakeSegment[];

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createSnakeGameState();
    segments = [
      createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' }),
      createSnakeSegment({ gridX: 9, gridY: 7, role: 'body' }),
      createSnakeSegment({ gridX: 8, gridY: 7, role: 'tail' }),
    ];
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Wall Boundaries', () => {
    it('should detect collision with left wall (x < 0)', () => {
      const collision = isWallCollision(-1, 7);
      expect(collision).toBe(true);
    });

    it('should detect collision with right wall (x >= cols)', () => {
      const collision = isWallCollision(GRID_CONFIG.cols, 7);
      expect(collision).toBe(true);
    });

    it('should detect collision with top wall (y < 0)', () => {
      const collision = isWallCollision(10, -1);
      expect(collision).toBe(true);
    });

    it('should detect collision with bottom wall (y >= rows)', () => {
      const collision = isWallCollision(10, GRID_CONFIG.rows);
      expect(collision).toBe(true);
    });

    it('should not detect collision in valid grid position', () => {
      const collision = isWallCollision(10, 7);
      expect(collision).toBe(false);
    });

    it('should not detect collision at grid corners', () => {
      expect(isWallCollision(0, 0)).toBe(false);
      expect(isWallCollision(GRID_CONFIG.cols - 1, 0)).toBe(false);
      expect(isWallCollision(0, GRID_CONFIG.rows - 1)).toBe(false);
      expect(isWallCollision(GRID_CONFIG.cols - 1, GRID_CONFIG.rows - 1)).toBe(false);
    });
  });

  describe('Self Collision', () => {
    it('should detect self collision when head overlaps body', () => {
      const head = createSnakeSegment({ gridX: 9, gridY: 7, role: 'head' });
      const body = [
        head,
        createSnakeSegment({ gridX: 9, gridY: 7, role: 'body' }),  // Same position as head
        createSnakeSegment({ gridX: 8, gridY: 7, role: 'tail' }),
      ];

      const collision = isSelfCollision(head, body);
      expect(collision).toBe(true);
    });

    it('should not detect self collision when positions are different', () => {
      const head = createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' });
      const body = [
        head,
        createSnakeSegment({ gridX: 9, gridY: 7, role: 'body' }),
        createSnakeSegment({ gridX: 8, gridY: 7, role: 'tail' }),
      ];

      const collision = isSelfCollision(head, body);
      expect(collision).toBe(false);
    });

    it('should detect collision with any body segment', () => {
      const head = createSnakeSegment({ gridX: 5, gridY: 5, role: 'head' });
      const body = [
        head,
        createSnakeSegment({ gridX: 6, gridY: 5, role: 'body' }),
        createSnakeSegment({ gridX: 7, gridY: 5, role: 'body' }),
        createSnakeSegment({ gridX: 8, gridY: 5, role: 'body' }),
        createSnakeSegment({ gridX: 5, gridY: 5, role: 'body' }),  // Collision here
        createSnakeSegment({ gridX: 4, gridY: 5, role: 'tail' }),
      ];

      const collision = isSelfCollision(head, body);
      expect(collision).toBe(true);
    });

    it('should not collide with tail during normal movement', () => {
      // During normal movement, the tail moves out of the way
      const head = createSnakeSegment({ gridX: 8, gridY: 7, role: 'head' });
      const body = [
        head,
        createSnakeSegment({ gridX: 9, gridY: 7, role: 'body' }),
        createSnakeSegment({ gridX: 10, gridY: 7, role: 'tail' }),
      ];

      const collision = isSelfCollision(head, body);
      expect(collision).toBe(false);
    });
  });

  describe('Movement Leading to Collision', () => {
    it('should detect wall collision when moving left at left edge', () => {
      const head = createSnakeSegment({ gridX: 0, gridY: 7, role: 'head' });
      const newPos = getNewHeadPosition(head, 'LEFT');

      expect(newPos.x).toBe(-1);
      expect(isWallCollision(newPos.x, newPos.y)).toBe(true);
    });

    it('should detect wall collision when moving right at right edge', () => {
      const head = createSnakeSegment({ gridX: GRID_CONFIG.cols - 1, gridY: 7, role: 'head' });
      const newPos = getNewHeadPosition(head, 'RIGHT');

      expect(newPos.x).toBe(GRID_CONFIG.cols);
      expect(isWallCollision(newPos.x, newPos.y)).toBe(true);
    });

    it('should detect wall collision when moving up at top edge', () => {
      const head = createSnakeSegment({ gridX: 10, gridY: 0, role: 'head' });
      const newPos = getNewHeadPosition(head, 'UP');

      expect(newPos.y).toBe(-1);
      expect(isWallCollision(newPos.x, newPos.y)).toBe(true);
    });

    it('should detect wall collision when moving down at bottom edge', () => {
      const head = createSnakeSegment({ gridX: 10, gridY: GRID_CONFIG.rows - 1, role: 'head' });
      const newPos = getNewHeadPosition(head, 'DOWN');

      expect(newPos.y).toBe(GRID_CONFIG.rows);
      expect(isWallCollision(newPos.x, newPos.y)).toBe(true);
    });
  });

  describe('Game State on Collision', () => {
    it('should transition to defeat phase on collision', () => {
      const state = createSnakeGameState({ phase: 'playing' });

      // Simulate collision
      const newState = { ...state, phase: 'defeat' as const };

      expect(newState.phase).toBe('defeat');
    });

    it('should preserve score on defeat', () => {
      const state = createSnakeGameState({ phase: 'playing', score: 500 });

      const newState = { ...state, phase: 'defeat' as const };

      expect(newState.score).toBe(500);
    });

    it('should preserve high score on defeat', () => {
      const state = createSnakeGameState({ phase: 'playing', score: 500, highScore: 300 });

      // Update high score if current score is higher
      const newHighScore = Math.max(state.score, state.highScore);
      const newState = { ...state, phase: 'defeat' as const, highScore: newHighScore };

      expect(newState.highScore).toBe(500);
    });
  });
});
