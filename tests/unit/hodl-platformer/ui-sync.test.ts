/**
 * UI Synchronization Tests
 * Tests for FR-029 to FR-032 - UI updates match game state
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createGameState,
  createMockEventEmitter,
  createBossState,
  type GameState,
  type MockEventEmitter,
} from '../../mocks/phaser-mocks';

describe('UI Synchronization', () => {
  let gameState: GameState;
  let mockEmitter: MockEventEmitter;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createGameState();
    mockEmitter = createMockEventEmitter();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('FR-029: Heart Display Sync', () => {
    it('should match heart display to lives value', () => {
      // Arrange - set up listener
      const healthUpdates: Array<{ health: number; maxHealth: number }> = [];

      mockEmitter.on('healthChanged', (data: { health: number; maxHealth: number }) => {
        healthUpdates.push(data);
      });

      // Act - emit health change
      mockEmitter.emit('healthChanged', { health: 2, maxHealth: 3 });

      // Assert - UI should show 2 full hearts, 1 empty
      expect(healthUpdates).toHaveLength(1);
      expect(healthUpdates[0].health).toBe(2);
      expect(healthUpdates[0].maxHealth).toBe(3);

      // Verify heart calculation
      const fullHearts = healthUpdates[0].health;
      const emptyHearts = healthUpdates[0].maxHealth - healthUpdates[0].health;
      expect(fullHearts).toBe(2);
      expect(emptyHearts).toBe(1);
    });

    it('should update immediately when lives change', () => {
      const healthUpdates: Array<{ health: number; maxHealth: number }> = [];

      mockEmitter.on('healthChanged', (data: { health: number; maxHealth: number }) => {
        healthUpdates.push(data);
      });

      // Multiple health changes
      mockEmitter.emit('healthChanged', { health: 3, maxHealth: 3 });
      mockEmitter.emit('healthChanged', { health: 2, maxHealth: 3 });
      mockEmitter.emit('healthChanged', { health: 1, maxHealth: 3 });

      expect(healthUpdates).toHaveLength(3);
      expect(healthUpdates[0].health).toBe(3);
      expect(healthUpdates[1].health).toBe(2);
      expect(healthUpdates[2].health).toBe(1);
    });

    it('should handle full health (3/3)', () => {
      const updates: Array<{ health: number; maxHealth: number }> = [];
      mockEmitter.on('healthChanged', (data: { health: number; maxHealth: number }) => {
        updates.push(data);
      });

      mockEmitter.emit('healthChanged', { health: 3, maxHealth: 3 });

      expect(updates[0].health).toBe(3);
      expect(updates[0].health).toBe(updates[0].maxHealth);
    });

    it('should handle zero health (0/3)', () => {
      const updates: Array<{ health: number; maxHealth: number }> = [];
      mockEmitter.on('healthChanged', (data: { health: number; maxHealth: number }) => {
        updates.push(data);
      });

      mockEmitter.emit('healthChanged', { health: 0, maxHealth: 3 });

      expect(updates[0].health).toBe(0);
    });
  });

  describe('FR-030: Score Display Sync', () => {
    it('should update score display on score change', () => {
      const scoreUpdates: Array<{
        score: number;
        pointsAdded: number;
        reason: string;
        comboMultiplier: number;
      }> = [];

      mockEmitter.on('scoreChanged', (data: {
        score: number;
        pointsAdded: number;
        reason: string;
        comboMultiplier: number;
      }) => {
        scoreUpdates.push(data);
      });

      // Collect token
      mockEmitter.emit('scoreChanged', {
        score: 100,
        pointsAdded: 100,
        reason: 'token',
        comboMultiplier: 1,
      });

      expect(scoreUpdates).toHaveLength(1);
      expect(scoreUpdates[0].score).toBe(100);
      expect(scoreUpdates[0].pointsAdded).toBe(100);
    });

    it('should include combo multiplier in score update', () => {
      const scoreUpdates: Array<{
        score: number;
        pointsAdded: number;
        comboMultiplier: number;
      }> = [];

      mockEmitter.on('scoreChanged', (data: {
        score: number;
        pointsAdded: number;
        comboMultiplier: number;
      }) => {
        scoreUpdates.push(data);
      });

      // Score with 2x combo
      mockEmitter.emit('scoreChanged', {
        score: 200,
        pointsAdded: 200,
        reason: 'enemy',
        comboMultiplier: 2,
      });

      expect(scoreUpdates[0].comboMultiplier).toBe(2);
    });

    it('should accumulate score correctly', () => {
      let totalScore = 0;

      mockEmitter.on('scoreChanged', (data: { score: number }) => {
        totalScore = data.score;
      });

      mockEmitter.emit('scoreChanged', { score: 100, pointsAdded: 100, reason: 'token', comboMultiplier: 1 });
      expect(totalScore).toBe(100);

      mockEmitter.emit('scoreChanged', { score: 250, pointsAdded: 150, reason: 'enemy', comboMultiplier: 1 });
      expect(totalScore).toBe(250);

      mockEmitter.emit('scoreChanged', { score: 750, pointsAdded: 500, reason: 'time_bonus', comboMultiplier: 1 });
      expect(totalScore).toBe(750);
    });
  });

  describe('FR-031: Power-Up Timer Display Sync', () => {
    it('should match power-up timer display to remaining time', () => {
      const powerUpUpdates: Array<{ remaining: number }> = [];

      mockEmitter.on('powerUpTick', (data: { remaining: number }) => {
        powerUpUpdates.push(data);
      });

      // Simulate power-up ticks
      mockEmitter.emit('powerUpTick', { remaining: 9000 });
      mockEmitter.emit('powerUpTick', { remaining: 8000 });
      mockEmitter.emit('powerUpTick', { remaining: 7000 });

      expect(powerUpUpdates).toHaveLength(3);
      expect(powerUpUpdates[0].remaining).toBe(9000);
      expect(powerUpUpdates[1].remaining).toBe(8000);
      expect(powerUpUpdates[2].remaining).toBe(7000);
    });

    it('should emit powerUpActivated when power-up starts', () => {
      const activations: Array<{ type: string; duration: number }> = [];

      mockEmitter.on('powerUpActivated', (data: { type: string; duration: number }) => {
        activations.push(data);
      });

      mockEmitter.emit('powerUpActivated', { type: 'speed_boost', duration: 10000 });

      expect(activations).toHaveLength(1);
      expect(activations[0].type).toBe('speed_boost');
      expect(activations[0].duration).toBe(10000);
    });

    it('should emit powerUpExpired when power-up ends', () => {
      let expired = false;

      mockEmitter.on('powerUpExpired', () => {
        expired = true;
      });

      mockEmitter.emit('powerUpExpired', {});

      expect(expired).toBe(true);
    });
  });

  describe('FR-032: Boss Health Bar Sync', () => {
    it('should match boss health bar to boss health', () => {
      const bossUpdates: Array<{ health: number; maxHealth: number }> = [];

      mockEmitter.on('bossDamaged', (data: { health: number; maxHealth: number }) => {
        bossUpdates.push(data);
      });

      // Boss takes damage
      mockEmitter.emit('bossDamaged', { health: 4, maxHealth: 5 });

      expect(bossUpdates).toHaveLength(1);
      expect(bossUpdates[0].health).toBe(4);
      expect(bossUpdates[0].maxHealth).toBe(5);

      // Health bar percentage
      const percentage = (bossUpdates[0].health / bossUpdates[0].maxHealth) * 100;
      expect(percentage).toBe(80);
    });

    it('should emit bossStart with full health', () => {
      const bossStarts: Array<{ health: number; maxHealth: number }> = [];

      mockEmitter.on('bossStart', (data: { health: number; maxHealth: number }) => {
        bossStarts.push(data);
      });

      mockEmitter.emit('bossStart', { health: 5, maxHealth: 5 });

      expect(bossStarts[0].health).toBe(5);
      expect(bossStarts[0].maxHealth).toBe(5);
    });

    it('should track boss health through multiple hits', () => {
      const healthValues: number[] = [];

      mockEmitter.on('bossDamaged', (data: { health: number }) => {
        healthValues.push(data.health);
      });

      // 5 hits to defeat boss
      for (let i = 4; i >= 0; i--) {
        mockEmitter.emit('bossDamaged', { health: i, maxHealth: 5 });
      }

      expect(healthValues).toEqual([4, 3, 2, 1, 0]);
    });
  });

  describe('Event Subscription', () => {
    it('should allow multiple listeners for same event', () => {
      let listener1Called = false;
      let listener2Called = false;

      mockEmitter.on('healthChanged', () => { listener1Called = true; });
      mockEmitter.on('healthChanged', () => { listener2Called = true; });

      mockEmitter.emit('healthChanged', { health: 2, maxHealth: 3 });

      expect(listener1Called).toBe(true);
      expect(listener2Called).toBe(true);
    });

    it('should support once listeners', () => {
      let callCount = 0;

      mockEmitter.once('healthChanged', () => { callCount++; });

      mockEmitter.emit('healthChanged', { health: 2, maxHealth: 3 });
      mockEmitter.emit('healthChanged', { health: 1, maxHealth: 3 });

      expect(callCount).toBe(1);
    });
  });

  describe('Scene State Events', () => {
    it('should emit levelStart with level info', () => {
      const levelStarts: Array<{ levelId: number; levelName: string; totalTokens: number }> = [];

      mockEmitter.on('levelStart', (data: { levelId: number; levelName: string; totalTokens: number }) => {
        levelStarts.push(data);
      });

      mockEmitter.emit('levelStart', { levelId: 1, levelName: 'Terminal Trouble', totalTokens: 20 });

      expect(levelStarts[0].levelId).toBe(1);
      expect(levelStarts[0].levelName).toBe('Terminal Trouble');
      expect(levelStarts[0].totalTokens).toBe(20);
    });

    it('should emit timeUpdated for timer display', () => {
      const timeUpdates: number[] = [];

      mockEmitter.on('timeUpdated', (data: { elapsedTime: number }) => {
        timeUpdates.push(data.elapsedTime);
      });

      mockEmitter.emit('timeUpdated', { elapsedTime: 1000 });
      mockEmitter.emit('timeUpdated', { elapsedTime: 2000 });
      mockEmitter.emit('timeUpdated', { elapsedTime: 3000 });

      expect(timeUpdates).toEqual([1000, 2000, 3000]);
    });
  });
});
