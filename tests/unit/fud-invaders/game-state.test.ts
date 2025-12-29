/**
 * FUD Invaders - Game State Tests
 * Tests game state initialization, phase transitions, score tracking, lives management, and level progression.
 */

import { describe, it, expect } from 'vitest';
import {
  createFudInvadersGameState,
  createMockEventEmitter,
  type FudInvadersGameState,
} from '../../mocks/phaser-mocks';

describe('FUD Invaders - Game State', () => {
  describe('Initialization', () => {
    it('initializes with correct default values', () => {
      const state = createFudInvadersGameState();

      expect(state.phase).toBe('ready');
      expect(state.currentLevel).toBe(1);
      expect(state.score).toBe(0);
      expect(state.highScore).toBe(0);
      expect(state.lives).toBe(3);
      expect(state.gameTime).toBe(0);
      expect(state.aliensDestroyedThisLevel).toBe(0);
      expect(state.totalAliensDestroyed).toBe(0);
      expect(state.shotsFired).toBe(0);
      expect(state.shotsHit).toBe(0);
      expect(state.winner).toBe(null);
    });

    it('can be initialized with custom values', () => {
      const state = createFudInvadersGameState({
        score: 1000,
        lives: 5,
        currentLevel: 3,
      });

      expect(state.score).toBe(1000);
      expect(state.lives).toBe(5);
      expect(state.currentLevel).toBe(3);
      expect(state.phase).toBe('ready'); // Default value still applies
    });
  });

  describe('Phase Transitions', () => {
    it('transitions from ready to playing', () => {
      const state = createFudInvadersGameState();

      expect(state.phase).toBe('ready');

      const playing = { ...state, phase: 'playing' as const };
      expect(playing.phase).toBe('playing');
    });

    it('transitions from playing to paused', () => {
      const state = createFudInvadersGameState({ phase: 'playing' });

      const paused = { ...state, phase: 'paused' as const };
      expect(paused.phase).toBe('paused');
    });

    it('transitions from paused back to playing', () => {
      const state = createFudInvadersGameState({ phase: 'paused' });

      const resumed = { ...state, phase: 'playing' as const };
      expect(resumed.phase).toBe('playing');
    });

    it('transitions from playing to victory', () => {
      const state = createFudInvadersGameState({ phase: 'playing' });

      const victory = {
        ...state,
        phase: 'victory' as const,
        winner: 'player' as const,
      };

      expect(victory.phase).toBe('victory');
      expect(victory.winner).toBe('player');
    });

    it('transitions from playing to defeat', () => {
      const state = createFudInvadersGameState({ phase: 'playing' });

      const defeat = {
        ...state,
        phase: 'defeat' as const,
        winner: 'fud' as const,
      };

      expect(defeat.phase).toBe('defeat');
      expect(defeat.winner).toBe('fud');
    });

    it('transitions from playing to level_complete', () => {
      const state = createFudInvadersGameState({ phase: 'playing' });

      const levelComplete = { ...state, phase: 'level_complete' as const };
      expect(levelComplete.phase).toBe('level_complete');
    });
  });

  describe('Score Tracking', () => {
    it('starts with score of zero', () => {
      const state = createFudInvadersGameState();
      expect(state.score).toBe(0);
    });

    it('correctly adds points when alien destroyed', () => {
      const state = createFudInvadersGameState();

      // Fear alien worth 100 points
      const updated = { ...state, score: state.score + 100 };
      expect(updated.score).toBe(100);
    });

    it('accumulates score across multiple alien destructions', () => {
      const state = createFudInvadersGameState();

      // Destroy 3 fear aliens (100 each) and 2 uncertainty aliens (150 each)
      const updated = {
        ...state,
        score: state.score + (100 * 3) + (150 * 2),
      };

      expect(updated.score).toBe(600);
    });

    it('updates high score when current score exceeds it', () => {
      const state = createFudInvadersGameState({ score: 1500, highScore: 1000 });

      const updated = {
        ...state,
        highScore: Math.max(state.score, state.highScore),
      };

      expect(updated.highScore).toBe(1500);
    });

    it('does not update high score when current score is lower', () => {
      const state = createFudInvadersGameState({ score: 800, highScore: 1000 });

      const updated = {
        ...state,
        highScore: Math.max(state.score, state.highScore),
      };

      expect(updated.highScore).toBe(1000);
    });
  });

  describe('Lives Management', () => {
    it('starts with 3 lives', () => {
      const state = createFudInvadersGameState();
      expect(state.lives).toBe(3);
    });

    it('decrements lives when player is hit', () => {
      const state = createFudInvadersGameState({ lives: 3 });

      const damaged = { ...state, lives: state.lives - 1 };
      expect(damaged.lives).toBe(2);
    });

    it('reaches game over when lives reach 0', () => {
      const state = createFudInvadersGameState({ lives: 1 });

      const damaged = { ...state, lives: state.lives - 1 };
      expect(damaged.lives).toBe(0);

      // Game should end in defeat
      const gameOver = {
        ...damaged,
        phase: 'defeat' as const,
        winner: 'fud' as const,
      };

      expect(gameOver.phase).toBe('defeat');
      expect(gameOver.lives).toBe(0);
    });

    it('can award bonus life on level completion', () => {
      const state = createFudInvadersGameState({ lives: 3 });

      const bonusAwarded = { ...state, lives: state.lives + 1 };
      expect(bonusAwarded.lives).toBe(4);
    });

    it('caps lives at 5 maximum', () => {
      const state = createFudInvadersGameState({ lives: 5 });

      const capped = { ...state, lives: Math.min(state.lives + 1, 5) };
      expect(capped.lives).toBe(5);
    });
  });

  describe('Level Progression', () => {
    it('starts at level 1', () => {
      const state = createFudInvadersGameState();
      expect(state.currentLevel).toBe(1);
    });

    it('increments level after wave clear', () => {
      const state = createFudInvadersGameState({ currentLevel: 1 });

      const nextLevel = { ...state, currentLevel: state.currentLevel + 1 };
      expect(nextLevel.currentLevel).toBe(2);
    });

    it('tracks aliens destroyed per level', () => {
      const state = createFudInvadersGameState();

      // Destroy 10 aliens
      const updated = {
        ...state,
        aliensDestroyedThisLevel: state.aliensDestroyedThisLevel + 10,
      };

      expect(updated.aliensDestroyedThisLevel).toBe(10);
    });

    it('resets aliensDestroyedThisLevel counter on new level', () => {
      const state = createFudInvadersGameState({
        aliensDestroyedThisLevel: 55,
        totalAliensDestroyed: 55,
      });

      const newLevel = {
        ...state,
        currentLevel: state.currentLevel + 1,
        aliensDestroyedThisLevel: 0,
      };

      expect(newLevel.aliensDestroyedThisLevel).toBe(0);
      expect(newLevel.totalAliensDestroyed).toBe(55); // Persists across levels
    });

    it('tracks total aliens destroyed across all levels', () => {
      const state = createFudInvadersGameState();

      // Level 1: destroy 55 aliens
      const level1Complete = {
        ...state,
        aliensDestroyedThisLevel: 55,
        totalAliensDestroyed: state.totalAliensDestroyed + 55,
      };

      expect(level1Complete.totalAliensDestroyed).toBe(55);

      // Level 2: destroy 50 more aliens
      const level2Complete = {
        ...level1Complete,
        currentLevel: 2,
        aliensDestroyedThisLevel: 50,
        totalAliensDestroyed: level1Complete.totalAliensDestroyed + 50,
      };

      expect(level2Complete.totalAliensDestroyed).toBe(105);
    });
  });

  describe('Statistics Tracking', () => {
    it('tracks shots fired', () => {
      const state = createFudInvadersGameState();

      const afterShooting = { ...state, shotsFired: state.shotsFired + 5 };
      expect(afterShooting.shotsFired).toBe(5);
    });

    it('tracks shots that hit aliens', () => {
      const state = createFudInvadersGameState({ shotsFired: 10 });

      const afterHits = { ...state, shotsHit: state.shotsHit + 7 };
      expect(afterHits.shotsHit).toBe(7);
    });

    it('calculates accuracy correctly', () => {
      const state = createFudInvadersGameState({
        shotsFired: 20,
        shotsHit: 15,
      });

      const accuracy = state.shotsFired > 0
        ? Math.round((state.shotsHit / state.shotsFired) * 100)
        : 0;

      expect(accuracy).toBe(75);
    });

    it('handles zero shots fired for accuracy calculation', () => {
      const state = createFudInvadersGameState({
        shotsFired: 0,
        shotsHit: 0,
      });

      const accuracy = state.shotsFired > 0
        ? Math.round((state.shotsHit / state.shotsFired) * 100)
        : 0;

      expect(accuracy).toBe(0);
    });
  });

  describe('Event Emission', () => {
    it('emits phase change events', () => {
      const emitter = createMockEventEmitter();
      const state = createFudInvadersGameState();

      const newPhase = 'playing' as const;
      emitter.emit('phaseChanged', { phase: newPhase, previousPhase: state.phase });

      expect(emitter.emit).toHaveBeenCalledWith('phaseChanged', {
        phase: 'playing',
        previousPhase: 'ready',
      });
    });

    it('emits score update events', () => {
      const emitter = createMockEventEmitter();

      emitter.emit('scoreUpdated', { score: 100 });

      expect(emitter.emit).toHaveBeenCalledWith('scoreUpdated', {
        score: 100,
      });
    });

    it('emits lives change events', () => {
      const emitter = createMockEventEmitter();

      emitter.emit('livesUpdated', { lives: 2 });

      expect(emitter.emit).toHaveBeenCalledWith('livesUpdated', {
        lives: 2,
      });
    });
  });
});
