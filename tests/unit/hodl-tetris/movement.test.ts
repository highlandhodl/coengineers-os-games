/**
 * HODL Tetris - Movement Tests
 * Tests piece movement, collision with walls and placed pieces.
 */

import { describe, it, expect } from 'vitest';
import { GRID_CONFIG, getShape, getSpawnPosition } from '../../../src/games/hodl-tetris/config';
import type { TetrominoType, RotationState } from '../../../src/games/hodl-tetris/types';

// Types
interface PlayfieldCell {
  filled: boolean;
  color: string | null;
}

type Playfield = PlayfieldCell[][];

interface Tetromino {
  type: TetrominoType;
  rotation: RotationState;
  position: { x: number; y: number };
}

// Factory functions
function createEmptyPlayfield(): Playfield {
  return Array(GRID_CONFIG.rows).fill(null).map(() =>
    Array(GRID_CONFIG.cols).fill(null).map(() => ({
      filled: false,
      color: null,
    }))
  );
}

function createTetromino(type: TetrominoType, x?: number, y?: number): Tetromino {
  const spawnPos = getSpawnPosition();
  return {
    type,
    rotation: 0,
    position: { x: x ?? spawnPos.x, y: y ?? spawnPos.y },
  };
}

// Collision detection matching game logic
function canPlacePiece(playfield: Playfield, piece: Tetromino, x: number, y: number): boolean {
  const shape = getShape(piece.type, piece.rotation);

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      if (shape[row][col] === 1) {
        const gridX = x + col;
        const gridY = y + row;

        // Check horizontal bounds
        if (gridX < 0 || gridX >= GRID_CONFIG.cols) {
          return false;
        }

        // Check bottom bound
        if (gridY >= GRID_CONFIG.rows) {
          return false;
        }

        // Check collision with existing blocks (only if on screen)
        if (gridY >= 0 && playfield[gridY][gridX].filled) {
          return false;
        }
      }
    }
  }

  return true;
}

// Move piece if valid
function movePiece(playfield: Playfield, piece: Tetromino, dx: number, dy: number): Tetromino | null {
  const newX = piece.position.x + dx;
  const newY = piece.position.y + dy;

  if (canPlacePiece(playfield, piece, newX, newY)) {
    return {
      ...piece,
      position: { x: newX, y: newY },
    };
  }

  return null;
}

// Find hard drop position
function findHardDropPosition(playfield: Playfield, piece: Tetromino): number {
  let y = piece.position.y;

  while (canPlacePiece(playfield, piece, piece.position.x, y + 1)) {
    y++;
  }

  return y;
}

describe('HODL Tetris - Movement', () => {
  describe('Spawn Position', () => {
    it('spawns piece at correct position', () => {
      const spawnPos = getSpawnPosition();

      // Piece should spawn near center
      expect(spawnPos.x).toBe(3); // Center of 10-wide grid
      expect(spawnPos.y).toBe(0); // Top of playfield
    });

    it('I-piece can spawn at spawn position', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('I');

      expect(canPlacePiece(playfield, piece, piece.position.x, piece.position.y)).toBe(true);
    });

    it('all piece types can spawn on empty playfield', () => {
      const playfield = createEmptyPlayfield();
      const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

      for (const type of types) {
        const piece = createTetromino(type);
        expect(canPlacePiece(playfield, piece, piece.position.x, piece.position.y)).toBe(true);
      }
    });
  });

  describe('Horizontal Movement', () => {
    it('moves piece left', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 5, 10);

      const moved = movePiece(playfield, piece, -1, 0);

      expect(moved).not.toBe(null);
      expect(moved!.position.x).toBe(4);
      expect(moved!.position.y).toBe(10);
    });

    it('moves piece right', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 5, 10);

      const moved = movePiece(playfield, piece, 1, 0);

      expect(moved).not.toBe(null);
      expect(moved!.position.x).toBe(6);
      expect(moved!.position.y).toBe(10);
    });

    it('prevents moving past left wall', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 0, 10); // At left edge

      const moved = movePiece(playfield, piece, -1, 0);

      expect(moved).toBe(null);
    });

    it('prevents moving past right wall', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 7, 10); // Near right edge

      const moved = movePiece(playfield, piece, 1, 0);

      expect(moved).toBe(null);
    });

    it('I-piece respects wall boundaries', () => {
      const playfield = createEmptyPlayfield();
      const iPiece = createTetromino('I', 0, 10);

      // I-piece is 4 wide horizontally, so at x=0 it spans 0-3
      // Should not be able to move left
      const moved = movePiece(playfield, iPiece, -1, 0);
      expect(moved).toBe(null);
    });
  });

  describe('Vertical Movement', () => {
    it('moves piece down (soft drop)', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 5, 10);

      const moved = movePiece(playfield, piece, 0, 1);

      expect(moved).not.toBe(null);
      expect(moved!.position.x).toBe(5);
      expect(moved!.position.y).toBe(11);
    });

    it('prevents moving past floor', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 5, 18); // Near bottom

      // T piece extends 2 rows down, so at y=18 bottom is at y=19
      // Try to move down
      const moved = movePiece(playfield, piece, 0, 1);

      expect(moved).toBe(null);
    });
  });

  describe('Collision with Placed Pieces', () => {
    it('prevents moving into placed block', () => {
      const playfield = createEmptyPlayfield();
      // T piece at x=4, y=9 has blocks at (5,9), (4,10), (5,10), (6,10)
      // To block left movement, place block at column 3, row 10
      playfield[10][3] = { filled: true, color: '#FF0000' };

      // Place T at x=4 so when moving left to x=3, row 10 would hit column 3
      const piece = createTetromino('T', 4, 9);

      const moved = movePiece(playfield, piece, -1, 0);

      expect(moved).toBe(null);
    });

    it('allows moving away from placed block', () => {
      const playfield = createEmptyPlayfield();
      playfield[10][3] = { filled: true, color: '#FF0000' };

      const piece = createTetromino('T', 4, 10);

      // Should be able to move right (away from block)
      const moved = movePiece(playfield, piece, 1, 0);

      expect(moved).not.toBe(null);
      expect(moved!.position.x).toBe(5);
    });

    it('detects collision below piece', () => {
      const playfield = createEmptyPlayfield();
      // Fill row 12
      for (let col = 0; col < GRID_CONFIG.cols; col++) {
        playfield[12][col] = { filled: true, color: '#FF0000' };
      }

      const piece = createTetromino('T', 4, 10);

      // T piece bottom is at y+1, so at y=10 it can be at 10-11
      // Should be able to move to y=11 (piece at 11-12, but 12 is blocked)
      const moved1 = movePiece(playfield, piece, 0, 1);
      expect(moved1).toBe(null); // Cannot move because T piece would hit row 12
    });
  });

  describe('Hard Drop', () => {
    it('finds correct hard drop position on empty playfield', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 5, 0);

      const dropY = findHardDropPosition(playfield, piece);

      // T piece is 2 rows tall, so bottom row would be at 19, meaning piece at 18
      expect(dropY).toBe(18);
    });

    it('finds correct hard drop position with obstacles', () => {
      const playfield = createEmptyPlayfield();
      // Place block at bottom center
      playfield[15][5] = { filled: true, color: '#FF0000' };
      playfield[15][6] = { filled: true, color: '#FF0000' };

      const piece = createTetromino('T', 4, 0);

      const dropY = findHardDropPosition(playfield, piece);

      // Should stop above the obstacles
      expect(dropY).toBeLessThan(15);
    });

    it('hard drop lands on placed pieces', () => {
      const playfield = createEmptyPlayfield();
      // Fill bottom 5 rows
      for (let row = 15; row < GRID_CONFIG.rows; row++) {
        for (let col = 0; col < GRID_CONFIG.cols; col++) {
          playfield[row][col] = { filled: true, color: '#FF0000' };
        }
      }

      const piece = createTetromino('I', 3, 0);

      const dropY = findHardDropPosition(playfield, piece);

      // I piece in spawn rotation has blocks at row 1 of shape
      // At y=13, the I piece row 1 would be at grid row 14 (just above row 15 stack)
      expect(dropY).toBe(13);
    });
  });

  describe('Complex Movement Scenarios', () => {
    it('allows diagonal-like movement (left then down)', () => {
      const playfield = createEmptyPlayfield();
      const piece = createTetromino('T', 5, 5);

      const movedLeft = movePiece(playfield, piece, -1, 0);
      expect(movedLeft).not.toBe(null);

      const movedDown = movePiece(playfield, movedLeft!, 0, 1);
      expect(movedDown).not.toBe(null);

      expect(movedDown!.position.x).toBe(4);
      expect(movedDown!.position.y).toBe(6);
    });

    it('blocks movement when sandwiched', () => {
      const playfield = createEmptyPlayfield();

      // O piece at x=3, y=9 occupies columns 4,5 (shape has offset 1)
      // Create walls immediately adjacent
      for (let row = 8; row < 12; row++) {
        playfield[row][3] = { filled: true, color: '#FF0000' }; // Left wall at col 3
        playfield[row][6] = { filled: true, color: '#FF0000' }; // Right wall at col 6
      }

      // O at x=3 puts blocks at columns 4,5 (due to shape offset)
      // Moving left to x=2 would put blocks at columns 3,4 - hits left wall
      // Moving right to x=4 would put blocks at columns 5,6 - hits right wall
      const piece = createTetromino('O', 3, 9);

      // Should not be able to move left (would hit wall at col 3)
      const movedLeft = movePiece(playfield, piece, -1, 0);
      expect(movedLeft).toBe(null);

      // Should not be able to move right (would hit wall at col 6)
      const movedRight = movePiece(playfield, piece, 1, 0);
      expect(movedRight).toBe(null);

      // But should be able to move down
      const movedDown = movePiece(playfield, piece, 0, 1);
      expect(movedDown).not.toBe(null);
    });
  });
});
