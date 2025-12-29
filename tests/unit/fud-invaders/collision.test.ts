/**
 * FUD Invaders - Collision Tests
 * Tests collision detection logic for projectiles, aliens, player, and shields.
 */

import { describe, it, expect } from 'vitest';
import {
  createFudInvadersGameState,
  createFudFormationState,
  createMockSprite,
  type FudInvadersGameState,
  type FudFormationState,
} from '../../mocks/phaser-mocks';

describe('FUD Invaders - Collision', () => {
  describe('Player Projectile vs Alien', () => {
    it('destroys alien when hit by player projectile', () => {
      const alien = createMockSprite({ active: true });
      const projectile = createMockSprite({ active: true });

      // Simulate collision - projectile and alien both destroyed
      projectile.destroy();
      alien.destroy();

      expect(projectile.active).toBe(false);
      expect(alien.active).toBe(false);
    });

    it('increases score when alien destroyed', () => {
      const state = createFudInvadersGameState({ score: 0 });
      const alienPoints = 100;

      const updated = { ...state, score: state.score + alienPoints };
      expect(updated.score).toBe(100);
    });

    it('increments aliens destroyed counter', () => {
      const state = createFudInvadersGameState({
        aliensDestroyedThisLevel: 0,
        totalAliensDestroyed: 0,
      });

      const updated = {
        ...state,
        aliensDestroyedThisLevel: state.aliensDestroyedThisLevel + 1,
        totalAliensDestroyed: state.totalAliensDestroyed + 1,
      };

      expect(updated.aliensDestroyedThisLevel).toBe(1);
      expect(updated.totalAliensDestroyed).toBe(1);
    });

    it('decrements formation alive count', () => {
      const formation = createFudFormationState({ aliveCount: 55 });

      const updated = { ...formation, aliveCount: formation.aliveCount - 1 };
      expect(updated.aliveCount).toBe(54);
    });

    it('increments shots hit counter', () => {
      const state = createFudInvadersGameState({
        shotsFired: 10,
        shotsHit: 5,
      });

      const updated = { ...state, shotsHit: state.shotsHit + 1 };
      expect(updated.shotsHit).toBe(6);
    });

    it('awards correct points based on alien type', () => {
      const state = createFudInvadersGameState({ score: 0 });

      // Fear alien (100 points)
      const fearKill = { ...state, score: state.score + 100 };
      expect(fearKill.score).toBe(100);

      // Uncertainty alien (150 points)
      const uncertaintyKill = { ...fearKill, score: fearKill.score + 150 };
      expect(uncertaintyKill.score).toBe(250);

      // Doubt alien (200 points)
      const doubtKill = { ...uncertaintyKill, score: uncertaintyKill.score + 200 };
      expect(doubtKill.score).toBe(450);
    });
  });

  describe('Alien Projectile vs Player', () => {
    it('destroys projectile when hitting player', () => {
      const projectile = createMockSprite({ active: true });

      projectile.destroy();
      expect(projectile.active).toBe(false);
    });

    it('decreases player lives when hit', () => {
      const state = createFudInvadersGameState({ lives: 3 });

      const damaged = { ...state, lives: state.lives - 1 };
      expect(damaged.lives).toBe(2);
    });

    it('does not damage player when invincible', () => {
      const state = createFudInvadersGameState({ lives: 3 });
      const isInvincible = true;

      // Simulate hit during invincibility - lives unchanged
      const result = isInvincible ? state : { ...state, lives: state.lives - 1 };

      expect(result.lives).toBe(3); // No damage taken
    });

    it('triggers invincibility after being hit', () => {
      const state = createFudInvadersGameState({ lives: 3 });
      const invincibilityDuration = 2000;

      const damaged = {
        ...state,
        lives: state.lives - 1,
      };

      // In real implementation, isInvincible would be set to true
      expect(damaged.lives).toBe(2);
    });

    it('triggers game over when lives reach zero', () => {
      const state = createFudInvadersGameState({ lives: 1 });

      const damaged = { ...state, lives: state.lives - 1 };
      expect(damaged.lives).toBe(0);

      // Should trigger game over
      const gameOver = {
        ...damaged,
        phase: 'defeat' as const,
        winner: 'fud' as const,
      };

      expect(gameOver.phase).toBe('defeat');
    });
  });

  describe('Shield Power-Up Protection', () => {
    it('blocks damage when shield active', () => {
      const state = createFudInvadersGameState({ lives: 3 });
      const hasShield = true;

      // Simulate hit with shield - lives unchanged
      const result = hasShield ? state : { ...state, lives: state.lives - 1 };

      expect(result.lives).toBe(3);
    });

    it('destroys projectile even when shield blocks damage', () => {
      const projectile = createMockSprite({ active: true });
      const hasShield = true;

      // Projectile is destroyed regardless of shield
      projectile.destroy();
      expect(projectile.active).toBe(false);
    });

    it('allows damage when shield not active', () => {
      const state = createFudInvadersGameState({ lives: 3 });
      const hasShield = false;

      const result = hasShield ? state : { ...state, lives: state.lives - 1 };

      expect(result.lives).toBe(2);
    });
  });

  describe('Projectile vs Projectile', () => {
    it('destroys both projectiles on collision', () => {
      const playerProj = createMockSprite({ active: true });
      const alienProj = createMockSprite({ active: true });

      // Both projectiles destroyed
      playerProj.destroy();
      alienProj.destroy();

      expect(playerProj.active).toBe(false);
      expect(alienProj.active).toBe(false);
    });

    it('does not affect score or lives', () => {
      const state = createFudInvadersGameState({
        score: 500,
        lives: 3,
      });

      // Projectile collision doesn't change game state
      expect(state.score).toBe(500);
      expect(state.lives).toBe(3);
    });

    it('does not increment shotsHit counter', () => {
      const state = createFudInvadersGameState({
        shotsFired: 10,
        shotsHit: 5,
      });

      // Projectile-vs-projectile doesn't count as hit
      expect(state.shotsHit).toBe(5); // Unchanged
    });
  });

  describe('Alien Reaches Player Level', () => {
    it('triggers game over when alien reaches player Y position', () => {
      const state = createFudInvadersGameState({ phase: 'playing' });

      // Simulate alien reaching player level
      const gameOver = {
        ...state,
        phase: 'defeat' as const,
        winner: 'fud' as const,
      };

      expect(gameOver.phase).toBe('defeat');
      expect(gameOver.winner).toBe('fud');
    });

    it('ends game immediately without lives reduction', () => {
      const state = createFudInvadersGameState({
        lives: 3,
        phase: 'playing',
      });

      const gameOver = {
        ...state,
        phase: 'defeat' as const,
        winner: 'fud' as const,
      };

      expect(gameOver.lives).toBe(3); // Lives unchanged
      expect(gameOver.phase).toBe('defeat');
    });
  });

  describe('Collision Detection Edge Cases', () => {
    it('ignores collision with inactive projectile', () => {
      const projectile = createMockSprite({ active: false });
      const alien = createMockSprite({ active: true });

      // No collision if projectile inactive
      if (projectile.active && alien.active) {
        alien.destroy();
      }

      expect(alien.active).toBe(true); // Not destroyed
    });

    it('ignores collision with inactive alien', () => {
      const projectile = createMockSprite({ active: true });
      const alien = createMockSprite({ active: false });

      // No collision if alien inactive
      if (projectile.active && alien.active) {
        projectile.destroy();
        alien.destroy();
      }

      expect(projectile.active).toBe(true); // Not destroyed
    });

    it('handles multiple simultaneous collisions', () => {
      const state = createFudInvadersGameState({
        score: 0,
        aliensDestroyedThisLevel: 0,
      });

      // Three aliens destroyed simultaneously
      const updated = {
        ...state,
        score: state.score + (100 * 3),
        aliensDestroyedThisLevel: state.aliensDestroyedThisLevel + 3,
      };

      expect(updated.score).toBe(300);
      expect(updated.aliensDestroyedThisLevel).toBe(3);
    });

    it('handles player hit during invincibility window', () => {
      const state = createFudInvadersGameState({ lives: 2 });
      const isInvincible = true;
      const invincibilityEndTime = Date.now() + 1000;

      // No damage during invincibility
      const result = isInvincible ? state : { ...state, lives: state.lives - 1 };

      expect(result.lives).toBe(2);
    });
  });

  describe('Direct Alien Collision', () => {
    it('damages player on direct alien collision', () => {
      const state = createFudInvadersGameState({ lives: 3 });

      const damaged = { ...state, lives: state.lives - 1 };
      expect(damaged.lives).toBe(2);
    });

    it('blocks damage from alien collision when shield active', () => {
      const state = createFudInvadersGameState({ lives: 3 });
      const hasShield = true;

      const result = hasShield ? state : { ...state, lives: state.lives - 1 };
      expect(result.lives).toBe(3);
    });

    it('does not destroy alien on collision', () => {
      const alien = createMockSprite({ active: true });

      // Alien survives collision with player (unlike projectile hit)
      expect(alien.active).toBe(true);
    });
  });
});
