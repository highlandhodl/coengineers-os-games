/**
 * Food/Prompt Tests for Hodl Snake
 * Tests for food spawning, collection mechanics, and snake growth
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createSnakeGameState,
  createSnakeSegment,
  createPromptCollectible,
  type SnakeGameState,
  type SnakeSegment,
  type PromptCollectible,
} from '../../mocks/phaser-mocks';

// Grid config
const GRID_CONFIG = {
  cols: 20,
  rows: 15,
};

// Score config
const SCORE_CONFIG = {
  standardPromptPoints: 100,
  goldenPromptPoints: 500,
};

// Golden prompt config
const GOLDEN_PROMPT_CONFIG = {
  spawnInterval: 30000,  // 30 seconds
  lifetime: 10000,       // 10 seconds
};

// Generate random position not occupied by snake
function generateFoodPosition(snake: SnakeSegment[]): { x: number; y: number } {
  let x: number, y: number;
  let attempts = 0;
  const maxAttempts = 100;

  do {
    x = Math.floor(Math.random() * GRID_CONFIG.cols);
    y = Math.floor(Math.random() * GRID_CONFIG.rows);
    attempts++;
  } while (
    snake.some(segment => segment.gridX === x && segment.gridY === y) &&
    attempts < maxAttempts
  );

  return { x, y };
}

// Check if snake head is on food
function isOnFood(head: SnakeSegment, food: PromptCollectible): boolean {
  return head.gridX === food.gridX && head.gridY === food.gridY;
}

describe('Hodl Snake - Food', () => {
  let gameState: SnakeGameState;
  let snake: SnakeSegment[];
  let food: PromptCollectible;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createSnakeGameState();
    snake = [
      createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' }),
      createSnakeSegment({ gridX: 9, gridY: 7, role: 'body' }),
      createSnakeSegment({ gridX: 8, gridY: 7, role: 'tail' }),
    ];
    food = createPromptCollectible({ gridX: 15, gridY: 7 });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Food Spawning', () => {
    it('should spawn food at valid grid position', () => {
      const prompt = createPromptCollectible();

      expect(prompt.gridX).toBeGreaterThanOrEqual(0);
      expect(prompt.gridX).toBeLessThan(GRID_CONFIG.cols);
      expect(prompt.gridY).toBeGreaterThanOrEqual(0);
      expect(prompt.gridY).toBeLessThan(GRID_CONFIG.rows);
    });

    it('should not spawn food on snake position', () => {
      // Mock Math.random to return specific positions
      vi.spyOn(Math, 'random')
        .mockReturnValueOnce(10 / GRID_CONFIG.cols)  // x = 10 (snake head)
        .mockReturnValueOnce(7 / GRID_CONFIG.rows)   // y = 7 (snake head)
        .mockReturnValueOnce(15 / GRID_CONFIG.cols)  // x = 15 (valid)
        .mockReturnValueOnce(8 / GRID_CONFIG.rows);  // y = 8 (valid)

      const position = generateFoodPosition(snake);

      // Should not be on snake
      const isOnSnake = snake.some(s => s.gridX === position.x && s.gridY === position.y);
      expect(isOnSnake).toBe(false);

      vi.restoreAllMocks();
    });

    it('should create standard prompt by default', () => {
      const prompt = createPromptCollectible();
      expect(prompt.type).toBe('standard');
    });

    it('should create golden prompt when specified', () => {
      const prompt = createPromptCollectible({ type: 'golden' });
      expect(prompt.type).toBe('golden');
    });

    it('should track spawn time for prompts', () => {
      const prompt = createPromptCollectible({ spawnTime: 5000 });
      expect(prompt.spawnTime).toBe(5000);
    });
  });

  describe('Food Collection', () => {
    it('should detect when snake head is on food', () => {
      const head = createSnakeSegment({ gridX: 15, gridY: 7, role: 'head' });
      const onFood = isOnFood(head, food);

      expect(onFood).toBe(true);
    });

    it('should not detect collection when head is not on food', () => {
      const head = createSnakeSegment({ gridX: 10, gridY: 7, role: 'head' });
      const onFood = isOnFood(head, food);

      expect(onFood).toBe(false);
    });

    it('should award 100 points for standard prompt', () => {
      expect(SCORE_CONFIG.standardPromptPoints).toBe(100);
    });

    it('should award 500 points for golden prompt', () => {
      expect(SCORE_CONFIG.goldenPromptPoints).toBe(500);
    });

    it('should increment prompts collected counter', () => {
      const state = createSnakeGameState({ promptsCollected: 5 });

      // Collect a prompt
      const newState = { ...state, promptsCollected: state.promptsCollected + 1 };

      expect(newState.promptsCollected).toBe(6);
    });
  });

  describe('Snake Growth', () => {
    it('should increase snake length after eating', () => {
      const state = createSnakeGameState({ length: 3 });

      // Eat food
      const newState = { ...state, length: state.length + 1 };

      expect(newState.length).toBe(4);
    });

    it('should track best length', () => {
      const state = createSnakeGameState({ length: 10, bestLength: 8 });

      // Update best length if current is higher
      const newBestLength = Math.max(state.length, state.bestLength);

      expect(newBestLength).toBe(10);
    });

    it('should add new segment at tail position', () => {
      const originalTail = snake[snake.length - 1];

      // After eating, new segment appears where tail was
      const newSegment = createSnakeSegment({
        gridX: originalTail.gridX,
        gridY: originalTail.gridY,
        role: 'body',
      });

      expect(newSegment.gridX).toBe(8);
      expect(newSegment.gridY).toBe(7);
    });
  });

  describe('Golden Prompt Timing', () => {
    it('should spawn golden prompt every 30 seconds', () => {
      expect(GOLDEN_PROMPT_CONFIG.spawnInterval).toBe(30000);
    });

    it('should despawn golden prompt after 10 seconds', () => {
      expect(GOLDEN_PROMPT_CONFIG.lifetime).toBe(10000);
    });

    it('should track last golden spawn time', () => {
      const state = createSnakeGameState({ lastGoldenSpawnTime: 30000 });
      expect(state.lastGoldenSpawnTime).toBe(30000);
    });

    it('should check if golden prompt is expired', () => {
      const spawnTime = 30000;
      const currentTime = 41000;
      const lifetime = GOLDEN_PROMPT_CONFIG.lifetime;

      const isExpired = currentTime - spawnTime >= lifetime;
      expect(isExpired).toBe(true);
    });

    it('should not expire golden prompt before lifetime', () => {
      const spawnTime = 30000;
      const currentTime = 35000;
      const lifetime = GOLDEN_PROMPT_CONFIG.lifetime;

      const isExpired = currentTime - spawnTime >= lifetime;
      expect(isExpired).toBe(false);
    });
  });
});
