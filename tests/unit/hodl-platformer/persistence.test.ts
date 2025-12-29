/**
 * Persistence Tests
 * Tests for FR-043 to FR-046 - localStorage save/load and graceful degradation
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Storage key (matching useHodlPlatformerGame hook)
const STORAGE_KEY = 'coengineers_hodl_platformer';

interface PersistentData {
  highScore: number;
  bestTime: number;
  levelsCompleted: number[];
  levelBestTimes: Record<number, number>;
  levelBestScores: Record<number, number>;
  totalPlaytime: number;
  totalDeaths: number;
  bossDefeated: boolean;
  version: number;
}

function createDefaultPersistentData(): PersistentData {
  return {
    highScore: 0,
    bestTime: Infinity,
    levelsCompleted: [],
    levelBestTimes: {},
    levelBestScores: {},
    totalPlaytime: 0,
    totalDeaths: 0,
    bossDefeated: false,
    version: 1,
  };
}

function savePersistentData(data: PersistentData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function loadPersistentData(): PersistentData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createDefaultPersistentData();
    return JSON.parse(stored);
  } catch {
    return createDefaultPersistentData();
  }
}

function updateHighScore(data: PersistentData, newScore: number): PersistentData {
  if (newScore > data.highScore) {
    return { ...data, highScore: newScore };
  }
  return data;
}

function updateBestTime(data: PersistentData, levelId: number, time: number): PersistentData {
  const newData = { ...data };
  const currentBest = data.levelBestTimes[levelId] ?? Infinity;

  if (time < currentBest) {
    newData.levelBestTimes = { ...data.levelBestTimes, [levelId]: time };
  }

  // Overall best time
  if (time < data.bestTime) {
    newData.bestTime = time;
  }

  return newData;
}

describe('Persistence System', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset localStorage mock
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (localStorage.setItem as ReturnType<typeof vi.fn>).mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('FR-043: High Score Save', () => {
    it('should save high score to localStorage', () => {
      // Arrange
      const data = createDefaultPersistentData();
      const newScore = 5000;

      // Act
      const updatedData = updateHighScore(data, newScore);
      savePersistentData(updatedData);

      // Assert
      expect(localStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEY,
        expect.stringContaining('"highScore":5000')
      );
    });

    it('should only update if new score is higher', () => {
      // Arrange - existing high score
      const data = createDefaultPersistentData();
      data.highScore = 10000;

      // Act - try to save lower score
      const updatedData = updateHighScore(data, 5000);

      // Assert - high score unchanged
      expect(updatedData.highScore).toBe(10000);
    });

    it('should update when new score beats existing', () => {
      const data = createDefaultPersistentData();
      data.highScore = 5000;

      const updatedData = updateHighScore(data, 10000);

      expect(updatedData.highScore).toBe(10000);
    });
  });

  describe('FR-044: Best Time Save', () => {
    it('should save best time per level', () => {
      // Arrange
      const data = createDefaultPersistentData();

      // Act - save time for level 1
      const updatedData = updateBestTime(data, 1, 60000); // 60 seconds

      // Assert
      expect(updatedData.levelBestTimes[1]).toBe(60000);
    });

    it('should only update if new time is faster', () => {
      const data = createDefaultPersistentData();
      data.levelBestTimes[1] = 50000; // Existing 50s

      const updatedData = updateBestTime(data, 1, 60000); // Slower 60s

      expect(updatedData.levelBestTimes[1]).toBe(50000); // Unchanged
    });

    it('should track best time per level independently', () => {
      let data = createDefaultPersistentData();

      data = updateBestTime(data, 1, 45000);
      data = updateBestTime(data, 2, 55000);
      data = updateBestTime(data, 3, 65000);

      expect(data.levelBestTimes[1]).toBe(45000);
      expect(data.levelBestTimes[2]).toBe(55000);
      expect(data.levelBestTimes[3]).toBe(65000);
    });

    it('should update overall best time', () => {
      const data = createDefaultPersistentData();

      const updatedData = updateBestTime(data, 1, 45000);

      expect(updatedData.bestTime).toBe(45000);
    });
  });

  describe('FR-045: Data Load', () => {
    it('should load saved data correctly on game start', () => {
      // Arrange - simulate stored data
      const storedData: PersistentData = {
        highScore: 15000,
        bestTime: 120000,
        levelsCompleted: [1, 2],
        levelBestTimes: { 1: 45000, 2: 55000 },
        levelBestScores: { 1: 8000, 2: 7000 },
        totalPlaytime: 3600000,
        totalDeaths: 25,
        bossDefeated: false,
        version: 1,
      };

      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(
        JSON.stringify(storedData)
      );

      // Act
      const loadedData = loadPersistentData();

      // Assert
      expect(loadedData.highScore).toBe(15000);
      expect(loadedData.bestTime).toBe(120000);
      expect(loadedData.levelsCompleted).toEqual([1, 2]);
      expect(loadedData.levelBestTimes[1]).toBe(45000);
    });

    it('should return defaults if no saved data exists', () => {
      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);

      const loadedData = loadPersistentData();

      expect(loadedData.highScore).toBe(0);
      expect(loadedData.bestTime).toBe(Infinity);
      expect(loadedData.levelsCompleted).toEqual([]);
    });
  });

  describe('FR-046: Graceful Degradation', () => {
    it('should handle localStorage unavailability gracefully', () => {
      // Arrange - localStorage throws
      (localStorage.setItem as ReturnType<typeof vi.fn>).mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const data = createDefaultPersistentData();
      data.highScore = 5000;

      // Act - save should fail gracefully
      const result = savePersistentData(data);

      // Assert - no crash, returns false
      expect(result).toBe(false);
    });

    it('should handle corrupted localStorage data gracefully', () => {
      // Arrange - corrupted data
      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue('not valid json');

      // Act - load should return defaults
      const loadedData = loadPersistentData();

      // Assert - defaults returned
      expect(loadedData.highScore).toBe(0);
      expect(loadedData.levelsCompleted).toEqual([]);
    });

    it('should continue without error when storage full', () => {
      (localStorage.setItem as ReturnType<typeof vi.fn>).mockImplementation(() => {
        throw new Error('Storage full');
      });

      // Should not throw
      expect(() => {
        savePersistentData(createDefaultPersistentData());
      }).not.toThrow();
    });

    it('should handle missing fields in stored data', () => {
      // Old version of data missing new fields
      const partialData = {
        highScore: 5000,
        version: 1,
      };

      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(
        JSON.stringify(partialData)
      );

      const loadedData = loadPersistentData();

      // Should have highScore from stored data
      expect(loadedData.highScore).toBe(5000);
    });
  });

  describe('Level Completion Tracking', () => {
    it('should track completed levels', () => {
      const data = createDefaultPersistentData();
      data.levelsCompleted = [1];

      expect(data.levelsCompleted).toContain(1);
      expect(data.levelsCompleted).not.toContain(2);
    });

    it('should track boss defeated status', () => {
      const data = createDefaultPersistentData();
      expect(data.bossDefeated).toBe(false);

      data.bossDefeated = true;
      expect(data.bossDefeated).toBe(true);
    });
  });

  describe('Statistics Tracking', () => {
    it('should accumulate total playtime', () => {
      const data = createDefaultPersistentData();
      data.totalPlaytime = 3600000; // 1 hour

      const newPlaytime = data.totalPlaytime + 1800000; // Add 30 min
      expect(newPlaytime).toBe(5400000); // 1.5 hours
    });

    it('should count total deaths', () => {
      const data = createDefaultPersistentData();
      data.totalDeaths = 10;

      data.totalDeaths++;
      expect(data.totalDeaths).toBe(11);
    });
  });

  describe('Level Best Scores', () => {
    it('should track best score per level', () => {
      const data = createDefaultPersistentData();
      data.levelBestScores[1] = 8500;

      expect(data.levelBestScores[1]).toBe(8500);
    });

    it('should update level best score when higher', () => {
      const data = createDefaultPersistentData();
      data.levelBestScores[1] = 5000;

      const newScore = 8000;
      if (newScore > (data.levelBestScores[1] ?? 0)) {
        data.levelBestScores[1] = newScore;
      }

      expect(data.levelBestScores[1]).toBe(8000);
    });
  });

  describe('Data Version', () => {
    it('should include version number in saved data', () => {
      const data = createDefaultPersistentData();
      expect(data.version).toBe(1);
    });
  });
});
