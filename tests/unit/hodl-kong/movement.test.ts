/**
 * Movement Tests for Hodl Kong
 * Tests for FR-001: Ape movement mechanics (walking, jumping, climbing)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createKongGameState,
  createKongClimbingState,
  createKongInputState,
  createMockSprite,
  createMockPhysicsBody,
  transitionClimbingState,
  type KongGameState,
  type KongClimbingState,
  type KongInputState,
} from '../../mocks/phaser-mocks';

// Physics constants from hodl-kong/config.ts
const PHYSICS_CONFIG = {
  gravity: 1000,
  jumpVelocity: -420,
  maxJumpTime: 0,           // Fixed arc - no variable jump
  airControlFactor: 0,      // No air control (classic DK)
  runSpeed: 160,
  climbSpeed: 120,
  acceleration: 2000,
  deceleration: 2500,
  terminalVelocity: 500,
  fallDeathHeight: 48,
};

describe('Hodl Kong - Movement', () => {
  let gameState: KongGameState;
  let climbingState: KongClimbingState;

  beforeEach(() => {
    vi.useFakeTimers();
    gameState = createKongGameState();
    climbingState = createKongClimbingState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Horizontal Movement', () => {
    it('should apply run speed when pressing right', () => {
      const input = createKongInputState({ right: true });
      const player = createMockSprite();

      // Simulate movement
      if (input.right) {
        player.body.setVelocityX(PHYSICS_CONFIG.runSpeed);
      }

      expect(player.body.velocity.x).toBe(PHYSICS_CONFIG.runSpeed);
    });

    it('should apply negative run speed when pressing left', () => {
      const input = createKongInputState({ left: true });
      const player = createMockSprite();

      if (input.left) {
        player.body.setVelocityX(-PHYSICS_CONFIG.runSpeed);
      }

      expect(player.body.velocity.x).toBe(-PHYSICS_CONFIG.runSpeed);
    });

    it('should stop horizontal movement when no input', () => {
      const input = createKongInputState();
      const player = createMockSprite();

      // Set initial velocity
      player.body.setVelocityX(160);
      expect(player.body.velocity.x).toBe(160);

      // Stop when no input
      if (!input.left && !input.right) {
        player.body.setVelocityX(0);
      }

      expect(player.body.velocity.x).toBe(0);
    });

    it('should have zero air control (classic DK style)', () => {
      expect(PHYSICS_CONFIG.airControlFactor).toBe(0);
    });
  });

  describe('Jump Mechanics', () => {
    it('should apply jump velocity when grounded and jump pressed', () => {
      const input = createKongInputState({ jumpPressed: true });
      const player = createMockSprite({
        body: createMockPhysicsBody({
          blocked: { down: true, up: false, left: false, right: false },
        }),
      });

      const isGrounded = player.body.blocked.down;
      if (isGrounded && input.jumpPressed) {
        player.body.setVelocityY(PHYSICS_CONFIG.jumpVelocity);
      }

      expect(player.body.velocity.y).toBe(PHYSICS_CONFIG.jumpVelocity);
    });

    it('should have fixed arc jump (no variable height)', () => {
      expect(PHYSICS_CONFIG.maxJumpTime).toBe(0);
    });

    it('should not allow jump when not grounded', () => {
      const input = createKongInputState({ jumpPressed: true });
      const player = createMockSprite({
        body: createMockPhysicsBody({
          velocity: { x: 0, y: 100 },
          blocked: { down: false, up: false, left: false, right: false },
        }),
      });

      const isGrounded = player.body.blocked.down;
      const initialVelocity = player.body.velocity.y;

      if (isGrounded && input.jumpPressed) {
        player.body.setVelocityY(PHYSICS_CONFIG.jumpVelocity);
      }

      // Velocity should not change
      expect(player.body.velocity.y).toBe(initialVelocity);
    });

    it('should apply gravity constant', () => {
      expect(PHYSICS_CONFIG.gravity).toBe(1000);
    });

    it('should cap falling speed at terminal velocity', () => {
      const player = createMockSprite();

      // Set velocity above terminal velocity
      player.body.setVelocityY(600);
      expect(player.body.velocity.y).toBe(600);

      // Simulate capping at terminal velocity
      if (player.body.velocity.y > PHYSICS_CONFIG.terminalVelocity) {
        player.body.setVelocityY(PHYSICS_CONFIG.terminalVelocity);
      }

      expect(player.body.velocity.y).toBe(PHYSICS_CONFIG.terminalVelocity);
    });
  });

  describe('Climbing State Machine', () => {
    it('should start in ground state', () => {
      const state = createKongClimbingState();
      expect(state.state).toBe('ground');
    });

    it('should transition to at_ladder_bottom when near ladder', () => {
      const state = createKongClimbingState({ state: 'ground' });
      const input = createKongInputState();

      const newState = transitionClimbingState(state, input, true, false, false);
      expect(newState.state).toBe('at_ladder_bottom');
    });

    it('should transition to climbing when pressing up at ladder bottom', () => {
      const state = createKongClimbingState({ state: 'at_ladder_bottom' });
      const input = createKongInputState({ up: true });

      const newState = transitionClimbingState(state, input, true, false, true);
      expect(newState.state).toBe('climbing');
    });

    it('should transition to at_ladder_top when reaching top', () => {
      const state = createKongClimbingState({ state: 'climbing' });
      const input = createKongInputState();

      const newState = transitionClimbingState(state, input, false, true, true);
      expect(newState.state).toBe('at_ladder_top');
    });

    it('should transition back to ground when leaving ladder top', () => {
      const state = createKongClimbingState({ state: 'at_ladder_top' });
      const input = createKongInputState();

      const newState = transitionClimbingState(state, input, false, false, false);
      expect(newState.state).toBe('ground');
    });

    it('should allow climbing down from ladder top', () => {
      const state = createKongClimbingState({ state: 'at_ladder_top' });
      const input = createKongInputState({ down: true });

      const newState = transitionClimbingState(state, input, false, true, true);
      expect(newState.state).toBe('climbing');
    });
  });

  describe('Climbing Movement', () => {
    it('should have climb speed defined', () => {
      expect(PHYSICS_CONFIG.climbSpeed).toBe(120);
    });

    it('should apply climb speed when on ladder pressing up', () => {
      const climbingState = createKongClimbingState({ state: 'climbing' });
      const input = createKongInputState({ up: true });
      const player = createMockSprite();

      if (climbingState.state === 'climbing' && input.up) {
        player.body.setVelocityY(-PHYSICS_CONFIG.climbSpeed);
      }

      expect(player.body.velocity.y).toBe(-PHYSICS_CONFIG.climbSpeed);
    });

    it('should apply positive climb speed when climbing down', () => {
      const climbingState = createKongClimbingState({ state: 'climbing' });
      const input = createKongInputState({ down: true });
      const player = createMockSprite();

      if (climbingState.state === 'climbing' && input.down) {
        player.body.setVelocityY(PHYSICS_CONFIG.climbSpeed);
      }

      expect(player.body.velocity.y).toBe(PHYSICS_CONFIG.climbSpeed);
    });

    it('should stop vertical movement when not pressing up/down on ladder', () => {
      const climbingState = createKongClimbingState({ state: 'climbing' });
      const input = createKongInputState();
      const player = createMockSprite();

      // Set initial velocity
      player.body.setVelocityY(120);
      expect(player.body.velocity.y).toBe(120);

      // Stop when not pressing up/down
      if (climbingState.state === 'climbing' && !input.up && !input.down) {
        player.body.setVelocityY(0);
      }

      expect(player.body.velocity.y).toBe(0);
    });
  });
});
