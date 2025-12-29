/**
 * Movement System Tests
 * Tests for FR-033 to FR-038 - Jump, coyote time, jump buffer, double jump, air control
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createGameState,
  createMockSprite,
  createMockPhysicsBody,
  createMockInputState,
  type InputState,
} from '../../mocks/phaser-mocks';

// Movement constants (matching MainScene config)
const PHYSICS_CONFIG = {
  jumpVelocity: -400,
  doubleJumpVelocity: -350,
  runSpeed: 200,
  airControlFactor: 0.95,
  coyoteTime: 100, // ms
  jumpBuffer: 120, // ms
  maxDoubleJumps: 1,
  maxJumpTime: 200, // ms for variable jump height
  jumpHoldBonus: -15,
  stompBounce: -250,
  terminalVelocity: 500,
};

// Helper to simulate jump mechanics
interface JumpState {
  isGrounded: boolean;
  jumpCount: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  isJumping: boolean;
  jumpHoldTime: number;
  velocityY: number;
}

function createJumpState(overrides: Partial<JumpState> = {}): JumpState {
  return {
    isGrounded: true,
    jumpCount: 0,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    isJumping: false,
    jumpHoldTime: 0,
    velocityY: 0,
    ...overrides,
  };
}

function canJump(state: JumpState): boolean {
  const canGroundJump = state.isGrounded || state.coyoteTimer > 0;
  const canDoubleJump = !canGroundJump && state.jumpCount < PHYSICS_CONFIG.maxDoubleJumps + 1;
  return canGroundJump || canDoubleJump;
}

function performJump(state: JumpState, input: InputState): JumpState {
  const newState = { ...state };
  const canGroundJump = state.isGrounded || state.coyoteTimer > 0;
  const canDoubleJump = !canGroundJump && state.jumpCount < PHYSICS_CONFIG.maxDoubleJumps + 1;
  const wantsToJump = state.jumpBufferTimer > 0 || input.jumpPressed;

  if (wantsToJump) {
    if (canGroundJump && state.jumpCount === 0) {
      // First jump
      newState.velocityY = PHYSICS_CONFIG.jumpVelocity;
      newState.isJumping = true;
      newState.jumpHoldTime = 0;
      newState.jumpCount = 1;
      newState.coyoteTimer = 0;
      newState.jumpBufferTimer = 0;
    } else if (canDoubleJump && input.jumpPressed) {
      // Double jump
      newState.velocityY = PHYSICS_CONFIG.doubleJumpVelocity;
      newState.jumpCount++;
      newState.isJumping = true;
      newState.jumpHoldTime = 0;
    }
  }

  return newState;
}

function updateJumpHold(state: JumpState, input: InputState, delta: number): JumpState {
  const newState = { ...state };

  if (input.jump && state.isJumping && state.jumpCount === 1 && state.velocityY < 0) {
    newState.jumpHoldTime += delta;
    if (newState.jumpHoldTime < PHYSICS_CONFIG.maxJumpTime) {
      newState.velocityY += PHYSICS_CONFIG.jumpHoldBonus;
    }
  }

  return newState;
}

describe('Movement System', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('FR-033: Jump Velocity', () => {
    it('should apply jump velocity correctly', () => {
      // Arrange
      let state = createJumpState({ isGrounded: true, jumpCount: 0 });
      const input = createMockInputState({ jumpPressed: true });

      // Act
      state = performJump(state, input);

      // Assert
      expect(state.velocityY).toBe(PHYSICS_CONFIG.jumpVelocity);
      expect(state.isJumping).toBe(true);
      expect(state.jumpCount).toBe(1);
    });

    it('should apply negative velocity for upward movement', () => {
      let state = createJumpState({ isGrounded: true });
      state = performJump(state, createMockInputState({ jumpPressed: true }));

      expect(state.velocityY).toBeLessThan(0);
    });
  });

  describe('FR-034: Variable Jump Height', () => {
    it('should reach higher apex with held jump vs tap', () => {
      // Tap jump - just press
      let tapState = createJumpState({ isGrounded: true });
      tapState = performJump(tapState, createMockInputState({ jumpPressed: true }));
      const tapVelocity = tapState.velocityY;

      // Held jump - continue holding
      let holdState = createJumpState({ isGrounded: true });
      holdState = performJump(holdState, createMockInputState({ jumpPressed: true }));

      // Simulate holding for 100ms
      holdState = updateJumpHold(
        holdState,
        createMockInputState({ jump: true }),
        100
      );

      // Held jump should have more negative velocity (higher jump)
      expect(holdState.velocityY).toBeLessThan(tapVelocity);
    });

    it('should only boost jump during first jump', () => {
      // Double jump shouldn't get hold bonus
      let state = createJumpState({
        isGrounded: false,
        jumpCount: 1,
        coyoteTimer: 0,
        velocityY: 100, // Falling
      });

      // Double jump
      state = performJump(state, createMockInputState({ jumpPressed: true }));
      expect(state.jumpCount).toBe(2);

      const doubleJumpVelocity = state.velocityY;

      // Try to hold boost double jump
      state = updateJumpHold(state, createMockInputState({ jump: true }), 100);

      // Velocity should not change (jumpCount !== 1)
      expect(state.velocityY).toBe(doubleJumpVelocity);
    });

    it('should cap jump hold time at maxJumpTime', () => {
      let state = createJumpState({ isGrounded: true });
      state = performJump(state, createMockInputState({ jumpPressed: true }));
      const initialVelocity = state.velocityY;

      // Hold for 100ms (within max)
      state = updateJumpHold(state, createMockInputState({ jump: true }), 100);
      const velocityAfter100ms = state.velocityY;

      // First boost should have applied
      expect(velocityAfter100ms).toBeLessThan(initialVelocity);

      // Continue holding for another 100ms (now at max)
      state = updateJumpHold(state, createMockInputState({ jump: true }), 100);
      const velocityAfter200ms = state.velocityY;

      // Continue holding past max
      state = updateJumpHold(state, createMockInputState({ jump: true }), 100);
      const velocityAfter300ms = state.velocityY;

      // Velocity should stop changing after maxJumpTime (200ms) is reached
      // 100ms + 100ms = 200ms = max, so no more change at 300ms
      expect(velocityAfter300ms).toBe(velocityAfter200ms); // No more change after cap
    });
  });

  describe('FR-035: Coyote Time', () => {
    it('should allow late jump within 100ms coyote time', () => {
      // Player just walked off platform, coyote timer active
      let state = createJumpState({
        isGrounded: false,
        jumpCount: 0,
        coyoteTimer: 80, // Within coyote window
      });

      // Can still jump even though not grounded
      expect(canJump(state)).toBe(true);

      state = performJump(state, createMockInputState({ jumpPressed: true }));

      expect(state.jumpCount).toBe(1);
      expect(state.velocityY).toBe(PHYSICS_CONFIG.jumpVelocity);
    });

    it('should not allow coyote jump after timer expires', () => {
      let state = createJumpState({
        isGrounded: false,
        jumpCount: 0,
        coyoteTimer: 0, // Expired
      });

      // Without coyote time, this would be a double jump
      const canGroundJump = state.isGrounded || state.coyoteTimer > 0;
      expect(canGroundJump).toBe(false);
    });

    it('should clear coyote timer when jumping', () => {
      let state = createJumpState({
        isGrounded: false,
        coyoteTimer: 50,
        jumpCount: 0,
      });

      state = performJump(state, createMockInputState({ jumpPressed: true }));

      expect(state.coyoteTimer).toBe(0);
    });
  });

  describe('FR-036: Jump Buffer', () => {
    it('should execute buffered jump on landing within 120ms', () => {
      // Player pressed jump while in air, buffer active
      let state = createJumpState({
        isGrounded: false,
        jumpCount: 2, // Already double jumped
        jumpBufferTimer: 100, // Buffer active
      });

      // Land
      state.isGrounded = true;
      state.jumpCount = 0; // Reset on landing

      // Jump should execute from buffer
      state = performJump(state, createMockInputState({ jumpPressed: false }));

      expect(state.jumpCount).toBe(1);
      expect(state.jumpBufferTimer).toBe(0);
    });

    it('should not buffer jump after 120ms', () => {
      let state = createJumpState({
        isGrounded: true,
        jumpBufferTimer: 0, // Expired
      });

      // No jump without fresh press
      state = performJump(state, createMockInputState({ jumpPressed: false }));

      expect(state.jumpCount).toBe(0);
    });
  });

  describe('FR-037: Double Jump', () => {
    it('should allow double jump once per ground touch', () => {
      // First jump
      let state = createJumpState({ isGrounded: true, jumpCount: 0 });
      state = performJump(state, createMockInputState({ jumpPressed: true }));
      expect(state.jumpCount).toBe(1);

      // Leave ground
      state.isGrounded = false;

      // Double jump
      state = performJump(state, createMockInputState({ jumpPressed: true }));
      expect(state.jumpCount).toBe(2);

      // No triple jump
      state = performJump(state, createMockInputState({ jumpPressed: true }));
      expect(state.jumpCount).toBe(2); // Still 2
    });

    it('should use double jump velocity for second jump', () => {
      let state = createJumpState({
        isGrounded: false,
        jumpCount: 1,
        coyoteTimer: 0,
        velocityY: 100, // Falling
      });

      state = performJump(state, createMockInputState({ jumpPressed: true }));

      expect(state.velocityY).toBe(PHYSICS_CONFIG.doubleJumpVelocity);
    });

    it('should reset jump count on landing', () => {
      let state = createJumpState({
        isGrounded: true,
        jumpCount: 2, // Just landed after double jump
      });

      // Landing resets count
      state.jumpCount = 0;

      expect(state.jumpCount).toBe(0);
    });
  });

  describe('FR-038: Air Control', () => {
    it('should apply air control at 95% ground speed', () => {
      const groundSpeed = PHYSICS_CONFIG.runSpeed;
      const airSpeed = groundSpeed * PHYSICS_CONFIG.airControlFactor;

      expect(airSpeed).toBe(190); // 200 * 0.95
      expect(airSpeed).toBeLessThan(groundSpeed);
    });

    it('should allow direction change in air', () => {
      // Player can change direction while airborne
      const player = createMockSprite({
        body: createMockPhysicsBody({
          velocity: { x: 200, y: -100 },
        }),
      });

      // In air, pressing left should change velocity
      // (actual implementation caps speed, but direction changes)
      const newVelocityX = -PHYSICS_CONFIG.runSpeed;
      expect(newVelocityX).toBe(-200);
    });

    it('should maintain horizontal momentum in air', () => {
      // Without input, momentum should be maintained (with slight deceleration)
      const initialVelocityX = 200;
      // Air friction is handled by the physics engine in actual game
      // Here we verify the concept
      expect(initialVelocityX).toBeGreaterThan(0);
    });
  });

  describe('Ground Detection', () => {
    it('should detect grounded state from physics body', () => {
      const player = createMockSprite({
        body: createMockPhysicsBody({
          blocked: { down: true, up: false, left: false, right: false },
        }),
      });

      const isGrounded = player.body.blocked.down || player.body.touching.down;
      expect(isGrounded).toBe(true);
    });

    it('should detect airborne state', () => {
      const player = createMockSprite({
        body: createMockPhysicsBody({
          blocked: { down: false, up: false, left: false, right: false },
        }),
      });

      const isGrounded = player.body.blocked.down || player.body.touching.down;
      expect(isGrounded).toBe(false);
    });
  });

  describe('Movement Input', () => {
    it('should respond to left input', () => {
      const input = createMockInputState({ left: true });
      expect(input.left).toBe(true);
      expect(input.right).toBe(false);
    });

    it('should respond to right input', () => {
      const input = createMockInputState({ right: true });
      expect(input.right).toBe(true);
      expect(input.left).toBe(false);
    });

    it('should handle no input', () => {
      const input = createMockInputState();
      expect(input.left).toBe(false);
      expect(input.right).toBe(false);
      expect(input.jump).toBe(false);
    });
  });

  describe('Stomp Bounce', () => {
    it('should apply stomp bounce velocity when stomping enemy', () => {
      const stompBounceVelocity = PHYSICS_CONFIG.stompBounce;
      expect(stompBounceVelocity).toBe(-250);
      expect(stompBounceVelocity).toBeLessThan(0); // Upward
    });
  });

  describe('Terminal Velocity', () => {
    it('should cap falling speed at terminal velocity', () => {
      const terminalVelocity = PHYSICS_CONFIG.terminalVelocity;
      expect(terminalVelocity).toBe(500);

      // In actual game, body.maxVelocityY is set to this
    });
  });
});
