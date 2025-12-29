/**
 * HODL Tetris - Line Clearing Tests
 * Tests line detection, clearing logic, and playfield updates.
 */

import { describe, it, expect } from 'vitest';
import { GRID_CONFIG } from '../../../src/games/hodl-tetris/config';

// Types matching the game
interface PlayfieldCell {
  filled: boolean;
  color: string | null;
}

type Playfield = PlayfieldCell[][];

// Factory function for creating empty playfield
function createEmptyPlayfield(): Playfield {
  return Array(GRID_CONFIG.rows).fill(null).map(() =>
    Array(GRID_CONFIG.cols).fill(null).map(() => ({
      filled: false,
      color: null,
    }))
  );
}

// Fill a row completely
function fillRow(playfield: Playfield, row: number, color: string = '#00FFFF'): void {
  for (let col = 0; col < GRID_CONFIG.cols; col++) {
    playfield[row][col] = { filled: true, color };
  }
}

// Fill partial row (leave gap)
function fillRowPartial(playfield: Playfield, row: number, gapCol: number, color: string = '#00FFFF'): void {
  for (let col = 0; col < GRID_CONFIG.cols; col++) {
    if (col !== gapCol) {
      playfield[row][col] = { filled: true, color };
    }
  }
}

// Check if row is complete
function isRowComplete(playfield: Playfield, row: number): boolean {
  for (let col = 0; col < GRID_CONFIG.cols; col++) {
    if (!playfield[row][col].filled) {
      return false;
    }
  }
  return true;
}

// Find all complete rows
function findCompleteRows(playfield: Playfield): number[] {
  const completeRows: number[] = [];
  for (let row = 0; row < GRID_CONFIG.rows; row++) {
    if (isRowComplete(playfield, row)) {
      completeRows.push(row);
    }
  }
  return completeRows;
}

// Clear rows and shift down
function clearRows(playfield: Playfield, rows: number[]): Playfield {
  const newPlayfield = createEmptyPlayfield();
  const sortedRows = rows.sort((a, b) => b - a); // Bottom to top

  // Remove completed rows
  let targetRow = GRID_CONFIG.rows - 1;
  for (let sourceRow = GRID_CONFIG.rows - 1; sourceRow >= 0; sourceRow--) {
    if (!sortedRows.includes(sourceRow)) {
      newPlayfield[targetRow] = playfield[sourceRow];
      targetRow--;
    }
  }

  return newPlayfield;
}

describe('HODL Tetris - Line Clearing', () => {
  describe('Playfield Initialization', () => {
    it('creates playfield with correct dimensions', () => {
      const playfield = createEmptyPlayfield();

      expect(playfield.length).toBe(GRID_CONFIG.rows);
      expect(playfield[0].length).toBe(GRID_CONFIG.cols);
    });

    it('creates empty playfield', () => {
      const playfield = createEmptyPlayfield();

      for (let row = 0; row < GRID_CONFIG.rows; row++) {
        for (let col = 0; col < GRID_CONFIG.cols; col++) {
          expect(playfield[row][col].filled).toBe(false);
          expect(playfield[row][col].color).toBe(null);
        }
      }
    });
  });

  describe('Row Completion Detection', () => {
    it('detects complete row', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 19); // Bottom row

      expect(isRowComplete(playfield, 19)).toBe(true);
    });

    it('does not detect incomplete row', () => {
      const playfield = createEmptyPlayfield();
      fillRowPartial(playfield, 19, 5); // Leave gap at column 5

      expect(isRowComplete(playfield, 19)).toBe(false);
    });

    it('detects empty row as incomplete', () => {
      const playfield = createEmptyPlayfield();

      expect(isRowComplete(playfield, 19)).toBe(false);
    });

    it('finds single complete row', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 19);

      const completeRows = findCompleteRows(playfield);
      expect(completeRows).toEqual([19]);
    });

    it('finds multiple complete rows', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 17);
      fillRow(playfield, 18);
      fillRow(playfield, 19);

      const completeRows = findCompleteRows(playfield);
      expect(completeRows).toEqual([17, 18, 19]);
    });

    it('finds non-adjacent complete rows', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 15);
      fillRowPartial(playfield, 16, 3); // Not complete
      fillRow(playfield, 17);
      fillRowPartial(playfield, 18, 7); // Not complete
      fillRow(playfield, 19);

      const completeRows = findCompleteRows(playfield);
      expect(completeRows).toEqual([15, 17, 19]);
    });

    it('finds Tetris (4 complete rows)', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 16);
      fillRow(playfield, 17);
      fillRow(playfield, 18);
      fillRow(playfield, 19);

      const completeRows = findCompleteRows(playfield);
      expect(completeRows.length).toBe(4);
    });
  });

  describe('Line Clearing', () => {
    it('clears single complete row', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 19, '#FF0000');

      const completeRows = findCompleteRows(playfield);
      const clearedPlayfield = clearRows(playfield, completeRows);

      // Bottom row should now be empty
      expect(isRowComplete(clearedPlayfield, 19)).toBe(false);
      expect(clearedPlayfield[19][0].filled).toBe(false);
    });

    it('shifts rows down after clear', () => {
      const playfield = createEmptyPlayfield();

      // Place a block in row 17
      playfield[17][5] = { filled: true, color: '#00FF00' };

      // Fill bottom two rows
      fillRow(playfield, 18, '#FF0000');
      fillRow(playfield, 19, '#FF0000');

      const completeRows = findCompleteRows(playfield);
      const clearedPlayfield = clearRows(playfield, completeRows);

      // Block from row 17 should now be at row 19
      expect(clearedPlayfield[19][5].filled).toBe(true);
      expect(clearedPlayfield[19][5].color).toBe('#00FF00');
    });

    it('clears multiple adjacent rows', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 17);
      fillRow(playfield, 18);
      fillRow(playfield, 19);

      const completeRows = findCompleteRows(playfield);
      expect(completeRows.length).toBe(3);

      const clearedPlayfield = clearRows(playfield, completeRows);

      // All bottom 3 rows should be empty
      for (let row = 17; row <= 19; row++) {
        expect(isRowComplete(clearedPlayfield, row)).toBe(false);
      }
    });

    it('handles Tetris clear (4 lines)', () => {
      const playfield = createEmptyPlayfield();

      // Place a block above the tetris
      playfield[15][3] = { filled: true, color: '#0000FF' };

      // Fill 4 rows
      fillRow(playfield, 16);
      fillRow(playfield, 17);
      fillRow(playfield, 18);
      fillRow(playfield, 19);

      const completeRows = findCompleteRows(playfield);
      expect(completeRows.length).toBe(4);

      const clearedPlayfield = clearRows(playfield, completeRows);

      // Block should shift down by 4 rows
      expect(clearedPlayfield[19][3].filled).toBe(true);
      expect(clearedPlayfield[19][3].color).toBe('#0000FF');
    });

    it('preserves partial rows above clears', () => {
      const playfield = createEmptyPlayfield();

      // Partial row at 17
      fillRowPartial(playfield, 17, 0);

      // Complete rows at 18, 19
      fillRow(playfield, 18);
      fillRow(playfield, 19);

      const completeRows = findCompleteRows(playfield);
      const clearedPlayfield = clearRows(playfield, completeRows);

      // Partial row should move down but remain partial
      expect(clearedPlayfield[19][0].filled).toBe(false); // Gap preserved
      expect(clearedPlayfield[19][1].filled).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('handles no complete rows', () => {
      const playfield = createEmptyPlayfield();
      fillRowPartial(playfield, 19, 5);

      const completeRows = findCompleteRows(playfield);
      expect(completeRows.length).toBe(0);

      const clearedPlayfield = clearRows(playfield, completeRows);

      // Playfield should be unchanged
      expect(clearedPlayfield[19][5].filled).toBe(false);
      expect(clearedPlayfield[19][4].filled).toBe(true);
    });

    it('handles clearing row at top of playfield', () => {
      const playfield = createEmptyPlayfield();
      fillRow(playfield, 0); // Top row

      const completeRows = findCompleteRows(playfield);
      expect(completeRows).toEqual([0]);

      const clearedPlayfield = clearRows(playfield, completeRows);

      // Top row should be empty
      expect(isRowComplete(clearedPlayfield, 0)).toBe(false);
    });

    it('handles clearing all rows', () => {
      const playfield = createEmptyPlayfield();

      // Fill all rows
      for (let row = 0; row < GRID_CONFIG.rows; row++) {
        fillRow(playfield, row);
      }

      const completeRows = findCompleteRows(playfield);
      expect(completeRows.length).toBe(GRID_CONFIG.rows);

      const clearedPlayfield = clearRows(playfield, completeRows);

      // All rows should be empty
      for (let row = 0; row < GRID_CONFIG.rows; row++) {
        expect(isRowComplete(clearedPlayfield, row)).toBe(false);
      }
    });
  });
});
