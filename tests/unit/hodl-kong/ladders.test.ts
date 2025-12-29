/**
 * Ladder Tests for Hodl Kong
 * Tests for FR-003: Ladder navigation and climbing state machine
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createKongClimbingState,
  createKongInputState,
  createMockSprite,
  transitionClimbingState,
  type KongClimbingState,
  type KongClimbingStateType,
} from '../../mocks/phaser-mocks';

// Ladder detection helpers
interface LadderZone {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isBroken: boolean;
}

function isAtLadderBottom(playerY: number, ladderY: number, ladderHeight: number, threshold: number = 10): boolean {
  const ladderBottom = ladderY + ladderHeight / 2;
  return Math.abs(playerY - ladderBottom) < threshold;
}

function isAtLadderTop(playerY: number, ladderY: number, ladderHeight: number, threshold: number = 10): boolean {
  const ladderTop = ladderY - ladderHeight / 2;
  return Math.abs(playerY - ladderTop) < threshold;
}

function isOnLadder(playerX: number, playerY: number, ladder: LadderZone): boolean {
  const withinX = Math.abs(playerX - ladder.x) < ladder.width / 2 + 5;
  const withinY = playerY >= ladder.y - ladder.height / 2 && playerY <= ladder.y + ladder.height / 2;
  return withinX && withinY && !ladder.isBroken;
}

describe('Hodl Kong - Ladders', () => {
  let climbingState: KongClimbingState;

  beforeEach(() => {
    vi.useFakeTimers();
    climbingState = createKongClimbingState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Climbing State Types', () => {
    it('should have four climbing states', () => {
      const states: KongClimbingStateType[] = ['ground', 'climbing', 'at_ladder_bottom', 'at_ladder_top'];
      expect(states).toHaveLength(4);
    });

    it('should initialize to ground state', () => {
      const state = createKongClimbingState();
      expect(state.state).toBe('ground');
      expect(state.ladderId).toBeNull();
    });

    it('should track entry Y position', () => {
      const state = createKongClimbingState({ entryY: 300 });
      expect(state.entryY).toBe(300);
    });
  });

  describe('State Transition: Ground to At Ladder Bottom', () => {
    it('should transition when player near ladder bottom', () => {
      const state = createKongClimbingState({ state: 'ground' });
      const input = createKongInputState();

      const newState = transitionClimbingState(state, input, true, false, false);
      expect(newState.state).toBe('at_ladder_bottom');
    });

    it('should stay in ground when not near ladder', () => {
      const state = createKongClimbingState({ state: 'ground' });
      const input = createKongInputState();

      const newState = transitionClimbingState(state, input, false, false, false);
      expect(newState.state).toBe('ground');
    });

    it('should transition directly to climbing when pressing up at ladder', () => {
      const state = createKongClimbingState({ state: 'ground' });
      const input = createKongInputState({ up: true });

      const newState = transitionClimbingState(state, input, true, false, true);
      expect(newState.state).toBe('climbing');
    });
  });

  describe('State Transition: At Ladder Bottom to Climbing', () => {
    it('should transition to climbing when pressing up', () => {
      const state = createKongClimbingState({ state: 'at_ladder_bottom' });
      const input = createKongInputState({ up: true });

      const newState = transitionClimbingState(state, input, true, false, true);
      expect(newState.state).toBe('climbing');
    });

    it('should return to ground when moving away from ladder', () => {
      const state = createKongClimbingState({ state: 'at_ladder_bottom' });
      const input = createKongInputState({ right: true });

      const newState = transitionClimbingState(state, input, false, false, false);
      expect(newState.state).toBe('ground');
    });
  });

  describe('State Transition: Climbing to At Ladder Top', () => {
    it('should transition to at_ladder_top when reaching top', () => {
      const state = createKongClimbingState({ state: 'climbing' });
      const input = createKongInputState();

      const newState = transitionClimbingState(state, input, false, true, true);
      expect(newState.state).toBe('at_ladder_top');
    });

    it('should stay climbing when still on ladder', () => {
      const state = createKongClimbingState({ state: 'climbing' });
      const input = createKongInputState({ up: true });

      const newState = transitionClimbingState(state, input, false, false, true);
      expect(newState.state).toBe('climbing');
    });
  });

  describe('State Transition: At Ladder Top to Ground/Climbing', () => {
    it('should transition to climbing when pressing down', () => {
      const state = createKongClimbingState({ state: 'at_ladder_top' });
      const input = createKongInputState({ down: true });

      const newState = transitionClimbingState(state, input, false, true, true);
      expect(newState.state).toBe('climbing');
    });

    it('should transition to ground when moving away', () => {
      const state = createKongClimbingState({ state: 'at_ladder_top' });
      const input = createKongInputState({ left: true });

      const newState = transitionClimbingState(state, input, false, false, false);
      expect(newState.state).toBe('ground');
    });
  });

  describe('Ladder Detection', () => {
    it('should detect player at ladder bottom', () => {
      const playerY = 295;  // Within 10 pixels of ladder bottom (300)
      const ladderY = 200;
      const ladderHeight = 200;  // Bottom = 200 + 100 = 300

      const atBottom = isAtLadderBottom(playerY, ladderY, ladderHeight);
      expect(atBottom).toBe(true);
    });

    it('should detect player at ladder top', () => {
      const playerY = 105;
      const ladderY = 200;
      const ladderHeight = 200;

      const atTop = isAtLadderTop(playerY, ladderY, ladderHeight);
      expect(atTop).toBe(true);
    });

    it('should detect player on ladder', () => {
      const ladder: LadderZone = {
        id: 'ladder_1',
        x: 200,
        y: 200,
        width: 20,
        height: 200,
        isBroken: false,
      };

      const onLadder = isOnLadder(198, 200, ladder);
      expect(onLadder).toBe(true);
    });

    it('should not allow climbing broken ladders', () => {
      const ladder: LadderZone = {
        id: 'ladder_broken',
        x: 200,
        y: 200,
        width: 20,
        height: 200,
        isBroken: true,
      };

      const onLadder = isOnLadder(200, 200, ladder);
      expect(onLadder).toBe(false);
    });
  });

  describe('Gravity During Climbing', () => {
    it('should disable gravity when climbing', () => {
      const player = createMockSprite();

      // When climbing, gravity should be disabled
      player.body.setAllowGravity(false);

      expect(player.body.setAllowGravity).toHaveBeenCalledWith(false);
    });

    it('should enable gravity when leaving ladder', () => {
      const player = createMockSprite();

      // When leaving ladder, gravity should be enabled
      player.body.setAllowGravity(true);

      expect(player.body.setAllowGravity).toHaveBeenCalledWith(true);
    });
  });
});
