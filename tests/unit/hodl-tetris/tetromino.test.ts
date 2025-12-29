/**
 * HODL Tetris - Tetromino Tests
 * Tests piece spawning, 7-bag randomizer, hold piece mechanics.
 */

import { describe, it, expect } from 'vitest';
import { TETROMINO_COLORS, getShape, getSpawnPosition } from '../../../src/games/hodl-tetris/config';
import type { TetrominoType } from '../../../src/games/hodl-tetris/types';

const ALL_TYPES: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

// 7-bag randomizer implementation
class SevenBagRandomizer {
  private bag: TetrominoType[] = [];

  getNextPiece(): TetrominoType {
    if (this.bag.length === 0) {
      this.bag = [...ALL_TYPES];
      // Fisher-Yates shuffle
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop()!;
  }

  reset(): void {
    this.bag = [];
  }
}

describe('HODL Tetris - Tetromino', () => {
  describe('Tetromino Types', () => {
    it('has exactly 7 tetromino types', () => {
      expect(ALL_TYPES.length).toBe(7);
    });

    it('all types have unique colors', () => {
      const colors = ALL_TYPES.map(type => TETROMINO_COLORS[type]);
      const uniqueColors = new Set(colors);

      expect(uniqueColors.size).toBe(7);
    });

    it('all types have valid color values', () => {
      for (const type of ALL_TYPES) {
        const color = TETROMINO_COLORS[type];

        expect(color).toBeDefined();
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }
    });
  });

  describe('Tetromino Shapes', () => {
    it('all tetrominoes are 4x4 matrices', () => {
      for (const type of ALL_TYPES) {
        const shape = getShape(type, 0);

        expect(shape.length).toBe(4);
        for (const row of shape) {
          expect(row.length).toBe(4);
        }
      }
    });

    it('all tetrominoes have exactly 4 blocks', () => {
      for (const type of ALL_TYPES) {
        for (let rotation = 0; rotation < 4; rotation++) {
          const shape = getShape(type, rotation as 0 | 1 | 2 | 3);
          const blockCount = shape.flat().filter(cell => cell === 1).length;

          expect(blockCount).toBe(4);
        }
      }
    });

    it('I piece is the longest (spans 4 cells in one direction)', () => {
      const shape = getShape('I', 0);

      // In spawn state, I piece should span 4 columns
      let maxHorizontalSpan = 0;

      for (const row of shape) {
        let leftmost = -1;
        let rightmost = -1;

        for (let col = 0; col < 4; col++) {
          if (row[col] === 1) {
            if (leftmost === -1) leftmost = col;
            rightmost = col;
          }
        }

        if (leftmost !== -1) {
          maxHorizontalSpan = Math.max(maxHorizontalSpan, rightmost - leftmost + 1);
        }
      }

      expect(maxHorizontalSpan).toBe(4);
    });

    it('O piece is 2x2 square', () => {
      const shape = getShape('O', 0);

      // Find the 2x2 block
      let found2x2 = false;

      for (let startRow = 0; startRow < 3; startRow++) {
        for (let startCol = 0; startCol < 3; startCol++) {
          if (
            shape[startRow][startCol] === 1 &&
            shape[startRow][startCol + 1] === 1 &&
            shape[startRow + 1][startCol] === 1 &&
            shape[startRow + 1][startCol + 1] === 1
          ) {
            found2x2 = true;
          }
        }
      }

      expect(found2x2).toBe(true);
    });
  });

  describe('7-Bag Randomizer', () => {
    it('provides all 7 pieces in first bag', () => {
      const randomizer = new SevenBagRandomizer();
      const pieces: TetrominoType[] = [];

      for (let i = 0; i < 7; i++) {
        pieces.push(randomizer.getNextPiece());
      }

      // All 7 types should appear exactly once
      expect(new Set(pieces).size).toBe(7);
      for (const type of ALL_TYPES) {
        expect(pieces).toContain(type);
      }
    });

    it('refills bag after emptying', () => {
      const randomizer = new SevenBagRandomizer();
      const piecesFirstBag: TetrominoType[] = [];
      const piecesSecondBag: TetrominoType[] = [];

      // Get first bag
      for (let i = 0; i < 7; i++) {
        piecesFirstBag.push(randomizer.getNextPiece());
      }

      // Get second bag
      for (let i = 0; i < 7; i++) {
        piecesSecondBag.push(randomizer.getNextPiece());
      }

      // Both bags should contain all 7 types
      expect(new Set(piecesFirstBag).size).toBe(7);
      expect(new Set(piecesSecondBag).size).toBe(7);
    });

    it('provides fair distribution over many pieces', () => {
      const randomizer = new SevenBagRandomizer();
      const counts: Record<TetrominoType, number> = {
        I: 0, O: 0, T: 0, S: 0, Z: 0, J: 0, L: 0,
      };

      // Get 700 pieces (100 complete bags)
      for (let i = 0; i < 700; i++) {
        const piece = randomizer.getNextPiece();
        counts[piece]++;
      }

      // Each type should appear exactly 100 times
      for (const type of ALL_TYPES) {
        expect(counts[type]).toBe(100);
      }
    });

    it('reset empties the bag', () => {
      const randomizer = new SevenBagRandomizer();

      // Get some pieces
      randomizer.getNextPiece();
      randomizer.getNextPiece();
      randomizer.getNextPiece();

      // Reset
      randomizer.reset();

      // Next 7 should be a fresh bag
      const pieces: TetrominoType[] = [];
      for (let i = 0; i < 7; i++) {
        pieces.push(randomizer.getNextPiece());
      }

      expect(new Set(pieces).size).toBe(7);
    });
  });

  describe('Spawn Position', () => {
    it('spawns at top center', () => {
      const spawnPos = getSpawnPosition();

      expect(spawnPos.y).toBe(0);
      expect(spawnPos.x).toBe(3); // Center of 10-wide grid
    });

    it('spawn position allows all pieces to fit', () => {
      const spawnPos = getSpawnPosition();

      for (const type of ALL_TYPES) {
        const shape = getShape(type, 0);

        // Find rightmost column of piece
        let rightmost = 0;
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            if (shape[row][col] === 1) {
              rightmost = Math.max(rightmost, col);
            }
          }
        }

        // Piece should fit within grid
        const rightEdge = spawnPos.x + rightmost;
        expect(rightEdge).toBeLessThan(10);
      }
    });
  });

  describe('Hold Piece Logic', () => {
    interface HoldState {
      heldPiece: TetrominoType | null;
      holdUsedThisTurn: boolean;
    }

    function createHoldState(): HoldState {
      return {
        heldPiece: null,
        holdUsedThisTurn: false,
      };
    }

    function holdPiece(state: HoldState, currentPiece: TetrominoType): {
      newState: HoldState;
      pieceToSpawn: TetrominoType | null; // null means spawn from bag
    } {
      if (state.holdUsedThisTurn) {
        return { newState: state, pieceToSpawn: currentPiece }; // No change
      }

      if (state.heldPiece === null) {
        // First hold - store current, spawn from bag
        return {
          newState: {
            heldPiece: currentPiece,
            holdUsedThisTurn: true,
          },
          pieceToSpawn: null,
        };
      } else {
        // Swap with held piece
        const heldType = state.heldPiece;
        return {
          newState: {
            heldPiece: currentPiece,
            holdUsedThisTurn: true,
          },
          pieceToSpawn: heldType,
        };
      }
    }

    function resetHoldUsage(state: HoldState): HoldState {
      return { ...state, holdUsedThisTurn: false };
    }

    it('first hold stores piece and requires bag spawn', () => {
      const state = createHoldState();

      const result = holdPiece(state, 'T');

      expect(result.newState.heldPiece).toBe('T');
      expect(result.newState.holdUsedThisTurn).toBe(true);
      expect(result.pieceToSpawn).toBe(null);
    });

    it('second hold swaps with held piece', () => {
      let state = createHoldState();

      // First hold
      const result1 = holdPiece(state, 'T');
      state = result1.newState;

      // Reset usage (new turn)
      state = resetHoldUsage(state);

      // Second hold
      const result2 = holdPiece(state, 'I');

      expect(result2.newState.heldPiece).toBe('I');
      expect(result2.pieceToSpawn).toBe('T');
    });

    it('cannot hold twice in same turn', () => {
      let state = createHoldState();

      // First hold
      const result1 = holdPiece(state, 'T');
      state = result1.newState;

      // Try to hold again (same turn)
      const result2 = holdPiece(state, 'I');

      // Should not change
      expect(result2.newState.heldPiece).toBe('T');
      expect(result2.pieceToSpawn).toBe('I'); // Returns current piece unchanged
    });

    it('hold usage resets on new piece spawn', () => {
      let state = createHoldState();

      // Hold
      const result = holdPiece(state, 'T');
      state = result.newState;

      expect(state.holdUsedThisTurn).toBe(true);

      // Reset (simulating new piece spawn)
      state = resetHoldUsage(state);

      expect(state.holdUsedThisTurn).toBe(false);
    });

    it('can hold again after reset', () => {
      let state = createHoldState();

      // First hold
      state = holdPiece(state, 'T').newState;

      // Reset
      state = resetHoldUsage(state);

      // Second hold should work
      const result = holdPiece(state, 'I');

      expect(result.newState.holdUsedThisTurn).toBe(true);
      expect(result.newState.heldPiece).toBe('I');
      expect(result.pieceToSpawn).toBe('T');
    });
  });

  describe('Piece Colors', () => {
    it('I piece is cyan', () => {
      expect(TETROMINO_COLORS.I.toLowerCase()).toBe('#00ffff');
    });

    it('O piece is yellow', () => {
      expect(TETROMINO_COLORS.O.toLowerCase()).toBe('#ffff00');
    });

    it('T piece is purple', () => {
      expect(TETROMINO_COLORS.T.toLowerCase()).toBe('#800080');
    });

    it('S piece is green', () => {
      expect(TETROMINO_COLORS.S.toLowerCase()).toBe('#00ff00');
    });

    it('Z piece is red', () => {
      expect(TETROMINO_COLORS.Z.toLowerCase()).toBe('#ff0000');
    });

    it('J piece is blue', () => {
      expect(TETROMINO_COLORS.J.toLowerCase()).toBe('#0000ff');
    });

    it('L piece is orange', () => {
      expect(TETROMINO_COLORS.L.toLowerCase()).toBe('#ffa500');
    });
  });
});
