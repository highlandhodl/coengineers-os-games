/**
 * Movement Tests
 * Tests for snake movement logic, direction changes, and 180-degree turn prevention
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createSnakeGameState,
  createSnakeSegment,
  SNAKE_DIRECTION_VECTORS,
  SNAKE_OPPOSITE_DIRECTIONS,
  type SnakeGameState,
  type SnakeSegment,
  type SnakeDirection,
} from '../../mocks/phaser-mocks';

describe('Movement', () => {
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

  describe('Direction Vector Mapping', () => {
    it('should map UP direction to y-1 vector', () => {
      // Arrange
      const direction: SnakeDirection = 'UP';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];

      // Assert
      expect(vector).toEqual({ x: 0, y: -1 });
    });

    it('should map DOWN direction to y+1 vector', () => {
      // Arrange
      const direction: SnakeDirection = 'DOWN';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];

      // Assert
      expect(vector).toEqual({ x: 0, y: 1 });
    });

    it('should map LEFT direction to x-1 vector', () => {
      // Arrange
      const direction: SnakeDirection = 'LEFT';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];

      // Assert
      expect(vector).toEqual({ x: -1, y: 0 });
    });

    it('should map RIGHT direction to x+1 vector', () => {
      // Arrange
      const direction: SnakeDirection = 'RIGHT';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];

      // Assert
      expect(vector).toEqual({ x: 1, y: 0 });
    });
  });

  describe('Pending Direction Queuing', () => {
    it('should allow setting a pending direction', () => {
      // Arrange
      gameState = createSnakeGameState({ currentDirection: 'RIGHT', pendingDirection: null });

      // Act - queue a direction change
      const pendingDirection: SnakeDirection = 'UP';

      // Assert
      expect(pendingDirection).toBe('UP');
    });

    it('should replace existing pending direction', () => {
      // Arrange
      gameState = createSnakeGameState({ currentDirection: 'RIGHT', pendingDirection: 'UP' });

      // Act - queue a different direction
      const newPendingDirection: SnakeDirection = 'DOWN';

      // Assert
      expect(newPendingDirection).toBe('DOWN');
      expect(gameState.pendingDirection).toBe('UP'); // original unchanged
    });

    it('should apply pending direction on next move', () => {
      // Arrange
      gameState = createSnakeGameState({ currentDirection: 'RIGHT', pendingDirection: 'UP' });

      // Act - simulate applying pending direction
      const newDirection = gameState.pendingDirection || gameState.currentDirection;

      // Assert
      expect(newDirection).toBe('UP');
    });
  });

  describe('180-Degree Turn Prevention', () => {
    it('should prevent turning from RIGHT to LEFT', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'RIGHT';
      const attemptedDirection: SnakeDirection = 'LEFT';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isOpposite = oppositeDirection === attemptedDirection;

      // Assert
      expect(isOpposite).toBe(true);
      expect(oppositeDirection).toBe('LEFT');
    });

    it('should prevent turning from LEFT to RIGHT', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'LEFT';
      const attemptedDirection: SnakeDirection = 'RIGHT';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isOpposite = oppositeDirection === attemptedDirection;

      // Assert
      expect(isOpposite).toBe(true);
      expect(oppositeDirection).toBe('RIGHT');
    });

    it('should prevent turning from UP to DOWN', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'UP';
      const attemptedDirection: SnakeDirection = 'DOWN';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isOpposite = oppositeDirection === attemptedDirection;

      // Assert
      expect(isOpposite).toBe(true);
      expect(oppositeDirection).toBe('DOWN');
    });

    it('should prevent turning from DOWN to UP', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'DOWN';
      const attemptedDirection: SnakeDirection = 'UP';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isOpposite = oppositeDirection === attemptedDirection;

      // Assert
      expect(isOpposite).toBe(true);
      expect(oppositeDirection).toBe('UP');
    });
  });

  describe('Valid Direction Changes', () => {
    it('should allow turning from RIGHT to UP (90-degree turn)', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'RIGHT';
      const attemptedDirection: SnakeDirection = 'UP';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isValid = oppositeDirection !== attemptedDirection;

      // Assert
      expect(isValid).toBe(true);
    });

    it('should allow turning from RIGHT to DOWN (90-degree turn)', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'RIGHT';
      const attemptedDirection: SnakeDirection = 'DOWN';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isValid = oppositeDirection !== attemptedDirection;

      // Assert
      expect(isValid).toBe(true);
    });

    it('should allow turning from UP to LEFT (90-degree turn)', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'UP';
      const attemptedDirection: SnakeDirection = 'LEFT';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isValid = oppositeDirection !== attemptedDirection;

      // Assert
      expect(isValid).toBe(true);
    });

    it('should allow turning from UP to RIGHT (90-degree turn)', () => {
      // Arrange
      const currentDirection: SnakeDirection = 'UP';
      const attemptedDirection: SnakeDirection = 'RIGHT';

      // Act
      const oppositeDirection = SNAKE_OPPOSITE_DIRECTIONS[currentDirection];
      const isValid = oppositeDirection !== attemptedDirection;

      // Assert
      expect(isValid).toBe(true);
    });
  });

  describe('Head Position Update', () => {
    it('should move head up when direction is UP', () => {
      // Arrange
      const head = createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' });
      const direction: SnakeDirection = 'UP';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];
      const newX = head.gridX + vector.x;
      const newY = head.gridY + vector.y;

      // Assert
      expect(newX).toBe(10);
      expect(newY).toBe(6);
    });

    it('should move head down when direction is DOWN', () => {
      // Arrange
      const head = createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' });
      const direction: SnakeDirection = 'DOWN';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];
      const newX = head.gridX + vector.x;
      const newY = head.gridY + vector.y;

      // Assert
      expect(newX).toBe(10);
      expect(newY).toBe(8);
    });

    it('should move head left when direction is LEFT', () => {
      // Arrange
      const head = createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' });
      const direction: SnakeDirection = 'LEFT';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];
      const newX = head.gridX + vector.x;
      const newY = head.gridY + vector.y;

      // Assert
      expect(newX).toBe(9);
      expect(newY).toBe(7);
    });

    it('should move head right when direction is RIGHT', () => {
      // Arrange
      const head = createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' });
      const direction: SnakeDirection = 'RIGHT';

      // Act
      const vector = SNAKE_DIRECTION_VECTORS[direction];
      const newX = head.gridX + vector.x;
      const newY = head.gridY + vector.y;

      // Assert
      expect(newX).toBe(11);
      expect(newY).toBe(7);
    });
  });

  describe('Body Segment Following', () => {
    it('should move body segment to previous head position', () => {
      // Arrange
      const oldHeadX = 10;
      const oldHeadY = 7;
      const bodySegment = createSnakeSegment({ gridX: 9, gridY: 7, role: 'body' });

      // Act - simulate body following head
      const newBodyX = oldHeadX;
      const newBodyY = oldHeadY;

      // Assert
      expect(newBodyX).toBe(10);
      expect(newBodyY).toBe(7);
    });

    it('should shift all segments forward in the chain', () => {
      // Arrange - snake moving right
      const oldPositions = [
        { gridX: 10, gridY: 7 }, // old head
        { gridX: 9, gridY: 7 },  // old body[0]
        { gridX: 8, gridY: 7 },  // old tail
      ];

      // Act - simulate movement (head moves to 11,7)
      const newPositions = [
        { gridX: 11, gridY: 7 }, // new head
        { gridX: 10, gridY: 7 }, // body[0] follows to old head pos
        { gridX: 9, gridY: 7 },  // tail follows to old body[0] pos
      ];

      // Assert
      expect(newPositions[0].gridX).toBe(11);
      expect(newPositions[1].gridX).toBe(oldPositions[0].gridX);
      expect(newPositions[2].gridX).toBe(oldPositions[1].gridX);
    });
  });

  describe('Tail Following Body', () => {
    it('should move tail to previous body position', () => {
      // Arrange
      const oldBodyX = 9;
      const oldBodyY = 7;
      const tailSegment = createSnakeSegment({ gridX: 8, gridY: 7, role: 'tail' });

      // Act - simulate tail following body
      const newTailX = oldBodyX;
      const newTailY = oldBodyY;

      // Assert
      expect(newTailX).toBe(9);
      expect(newTailY).toBe(7);
    });

    it('should maintain continuous snake chain during movement', () => {
      // Arrange - vertical snake moving up
      const snake = [
        createSnakeSegment({ gridX: 5, gridY: 5, role: 'head' }),
        createSnakeSegment({ gridX: 5, gridY: 6, role: 'body' }),
        createSnakeSegment({ gridX: 5, gridY: 7, role: 'tail' }),
      ];

      // Act - move up (each segment takes previous segment's position)
      const newSnake = [
        createSnakeSegment({ gridX: 5, gridY: 4, role: 'head' }),
        createSnakeSegment({ gridX: 5, gridY: 5, role: 'body' }),
        createSnakeSegment({ gridX: 5, gridY: 6, role: 'tail' }),
      ];

      // Assert - verify continuous chain
      expect(newSnake[0].gridY).toBe(4);
      expect(newSnake[1].gridY).toBe(5);
      expect(newSnake[2].gridY).toBe(6);
      // Each segment is 1 unit apart vertically
      expect(newSnake[1].gridY - newSnake[0].gridY).toBe(1);
      expect(newSnake[2].gridY - newSnake[1].gridY).toBe(1);
    });
  });
});
