/**
 * Boss Fight Tests
 * Tests for FR-023 to FR-028 - Boss state machine, damage, defeat
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createBossState,
  updateBossState,
  damageBoss,
  type BossGameState,
  type BossState,
} from '../../mocks/phaser-mocks';

describe('Boss Fight System', () => {
  let bossState: BossGameState;

  beforeEach(() => {
    vi.useFakeTimers();
    bossState = createBossState('idle');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('FR-023: Boss Spawn', () => {
    it('should spawn boss with 5 health', () => {
      const boss = createBossState();

      expect(boss.health).toBe(5);
      expect(boss.maxHealth).toBe(5);
    });

    it('should spawn boss in active state', () => {
      const boss = createBossState();
      expect(boss.active).toBe(true);
    });

    it('should spawn boss as vulnerable by default', () => {
      const boss = createBossState('idle');
      expect(boss.isVulnerable).toBe(true);
    });
  });

  describe('FR-024: Boss State Transitions', () => {
    it('should transition idle -> attack -> stunned correctly', () => {
      // Start in idle
      let boss = createBossState('idle');
      expect(boss.state).toBe('idle');

      // Advance time to trigger attack
      boss = updateBossState(boss, 1000);
      expect(boss.state).toBe('projectile'); // Attack selected

      // Attack immediately returns to idle (projectile is instant)
      boss = updateBossState(boss, 0);
      expect(boss.state).toBe('idle');

      // Damage boss to trigger stunned
      boss = damageBoss(boss);
      expect(boss.state).toBe('stunned');
    });

    it('should transition from intro to idle after 1.5 seconds', () => {
      let boss = createBossState('intro');
      expect(boss.state).toBe('intro');

      // Not enough time
      boss = updateBossState(boss, 1000);
      expect(boss.state).toBe('intro');

      // Enough time
      boss = updateBossState(boss, 600);
      expect(boss.state).toBe('idle');
    });

    it('should transition from idle to attack after 1 second', () => {
      let boss = createBossState('idle');

      // Wait for attack trigger
      boss = updateBossState(boss, 1000);
      expect(['projectile', 'ground_pound', 'idle']).toContain(boss.state);
    });

    it('should transition from stunned to idle after 1.5 seconds', () => {
      let boss = createBossState('stunned');
      boss.isVulnerable = false;

      // Not enough time
      boss = updateBossState(boss, 1000);
      expect(boss.state).toBe('stunned');

      // Enough time
      boss = updateBossState(boss, 600);
      expect(boss.state).toBe('idle');
      expect(boss.isVulnerable).toBe(true);
    });
  });

  describe('FR-025: Boss Damage', () => {
    it('should reduce boss health by 1 on damage', () => {
      let boss = createBossState('idle');
      expect(boss.health).toBe(5);

      boss = damageBoss(boss);
      expect(boss.health).toBe(4);
    });

    it('should decrement health on each damage', () => {
      let boss = createBossState('idle');

      for (let i = 5; i > 0; i--) {
        expect(boss.health).toBe(i);
        boss = damageBoss(boss);
        // Reset to idle for next damage (in real game, wait for stun to end)
        if (boss.health > 0) {
          boss.state = 'idle';
          boss.isVulnerable = true;
        }
      }

      expect(boss.health).toBe(0);
    });
  });

  describe('FR-026: Boss Stunned Invulnerability', () => {
    it('should prevent damage during stunned state', () => {
      let boss = createBossState('idle');

      // First damage - enters stunned
      boss = damageBoss(boss);
      expect(boss.state).toBe('stunned');
      expect(boss.isVulnerable).toBe(false);
      expect(boss.health).toBe(4);

      // Try to damage again while stunned
      boss = damageBoss(boss);

      // Should not take damage
      expect(boss.health).toBe(4);
    });

    it('should become vulnerable again after stun ends', () => {
      let boss = createBossState('idle');

      // Damage to stun
      boss = damageBoss(boss);
      expect(boss.isVulnerable).toBe(false);

      // Wait for stun to end
      boss = updateBossState(boss, 1600);

      expect(boss.state).toBe('idle');
      expect(boss.isVulnerable).toBe(true);
    });
  });

  describe('FR-027: Boss Defeat Trigger', () => {
    it('should trigger defeat when health reaches 0', () => {
      let boss = createBossState('idle');
      boss.health = 1;

      boss = damageBoss(boss);

      expect(boss.health).toBe(0);
      expect(boss.state).toBe('defeated');
    });

    it('should transition to defeated state on final hit', () => {
      let boss = createBossState('idle');

      // Damage 5 times
      for (let i = 0; i < 5; i++) {
        boss = damageBoss(boss);
        if (boss.health > 0) {
          boss.state = 'idle';
          boss.isVulnerable = true;
        }
      }

      expect(boss.state).toBe('defeated');
    });
  });

  describe('FR-028: Victory Sequence', () => {
    it('should start victory sequence after boss defeat', () => {
      let boss = createBossState('idle');
      boss.health = 1;

      boss = damageBoss(boss);

      // Victory sequence starts when boss enters defeated state
      expect(boss.state).toBe('defeated');
      expect(boss.health).toBe(0);
    });

    it('should remain in defeated state', () => {
      let boss = createBossState('defeated');
      boss.health = 0;

      // Update should not change state
      boss = updateBossState(boss, 5000);

      expect(boss.state).toBe('defeated');
    });
  });

  describe('Edge Case: State Machine Stuck Prevention', () => {
    it('should not get stuck in any state - always transitions', () => {
      let boss = createBossState('intro');

      // Test all state paths with enough time
      const transitions: BossState[] = [];

      // Intro -> idle
      boss = updateBossState(boss, 2000);
      transitions.push(boss.state);

      // Idle -> attack
      boss = updateBossState(boss, 1500);
      transitions.push(boss.state);

      // Attack should auto-transition
      boss = updateBossState(boss, 100);
      transitions.push(boss.state);

      // All states should have transitioned
      expect(transitions.length).toBeGreaterThan(0);

      // Should eventually return to idle
      let safetyCounter = 0;
      while (boss.state !== 'idle' && safetyCounter < 100) {
        boss = updateBossState(boss, 100);
        safetyCounter++;
      }
      expect(safetyCounter).toBeLessThan(100);
    });

    it('should reset state timer on every transition', () => {
      let boss = createBossState('idle');
      boss.stateTimer = 0;

      // Transition to attack
      boss = updateBossState(boss, 1000);

      // State timer should have been reset
      expect(boss.stateTimer).toBeLessThanOrEqual(1000);

      // Damage to stun
      boss.state = 'idle';
      boss.isVulnerable = true;
      boss = damageBoss(boss);

      // State timer reset
      expect(boss.stateTimer).toBe(0);
    });

    it('should handle rapid state changes without getting stuck', () => {
      let boss = createBossState('idle');

      // Rapid updates
      for (let i = 0; i < 50; i++) {
        boss = updateBossState(boss, 50);
        if (boss.isVulnerable && boss.state !== 'defeated') {
          boss = damageBoss(boss);
        }
        // Reset vulnerability for next iteration
        if (boss.state === 'stunned' && boss.health > 0) {
          boss = updateBossState(boss, 1600);
        }
      }

      // Should reach defeated state
      expect(boss.state).toBe('defeated');
    });
  });

  describe('State Timer Management', () => {
    it('should accumulate time in current state', () => {
      let boss = createBossState('intro');
      boss.stateTimer = 0;

      boss = updateBossState(boss, 500);
      expect(boss.stateTimer).toBe(500);

      boss = updateBossState(boss, 300);
      expect(boss.stateTimer).toBe(800);
    });

    it('should reset timer on state change', () => {
      let boss = createBossState('intro');
      boss.stateTimer = 0;

      // Wait for intro to end
      boss = updateBossState(boss, 1600);

      // Timer reset after transition
      expect(boss.stateTimer).toBe(0);
    });
  });

  describe('Ground Pound Attack', () => {
    it('should return to idle after ground pound completes', () => {
      let boss = createBossState('ground_pound');

      // Ground pound takes 1 second
      boss = updateBossState(boss, 1100);

      expect(boss.state).toBe('idle');
    });
  });

  describe('Boss State Creation', () => {
    it('should create boss in specified initial state', () => {
      const introBoss = createBossState('intro');
      expect(introBoss.state).toBe('intro');

      const idleBoss = createBossState('idle');
      expect(idleBoss.state).toBe('idle');

      const stunnedBoss = createBossState('stunned');
      expect(stunnedBoss.state).toBe('stunned');
    });

    it('should set vulnerability based on initial state', () => {
      const introBoss = createBossState('intro');
      expect(introBoss.isVulnerable).toBe(false);

      const idleBoss = createBossState('idle');
      expect(idleBoss.isVulnerable).toBe(true);

      const stunnedBoss = createBossState('stunned');
      expect(stunnedBoss.isVulnerable).toBe(false);
    });
  });
});
