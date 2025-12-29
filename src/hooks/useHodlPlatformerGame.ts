/**
 * useHodlPlatformerGame Hook
 * Manages game state and localStorage persistence for Hodl's Ultimate Challenge.
 */

import { useState, useCallback, useEffect } from 'react';
import type { GamePhase, PersistentData } from '@/games/hodl-platformer/types';
import { STORAGE_KEY } from '@/games/hodl-platformer/config';

const DEFAULT_PROGRESS: PersistentData = {
  highScore: 0,
  bestTime: Infinity,
  levelsCompleted: [],
  levelBestTimes: {},
  levelBestScores: {},
  totalPlaytime: 0,
  totalDeaths: 0,
  bossDefeated: false,
};

interface GameSessionState {
  phase: GamePhase;
  currentLevel: number;
  score: number;
  lives: number;
  tokensCollected: number;
  elapsedTime: number;
  isMuted: boolean;
}

const DEFAULT_SESSION: GameSessionState = {
  phase: 'ready',
  currentLevel: 1,
  score: 0,
  lives: 3,
  tokensCollected: 0,
  elapsedTime: 0,
  isMuted: false,
};

export function useHodlPlatformerGame() {
  // Persisted progress
  const [progress, setProgress] = useState<PersistentData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Handle Infinity for bestTime
        return {
          ...DEFAULT_PROGRESS,
          ...parsed,
          bestTime: parsed.bestTime === null ? Infinity : parsed.bestTime,
        };
      }
      return DEFAULT_PROGRESS;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  // Current session state
  const [session, setSession] = useState<GameSessionState>(DEFAULT_SESSION);

  // Save progress to localStorage
  useEffect(() => {
    try {
      // Convert Infinity to null for JSON serialization
      const toSave = {
        ...progress,
        bestTime: progress.bestTime === Infinity ? null : progress.bestTime,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Storage not available
    }
  }, [progress]);

  // Update phase
  const updatePhase = useCallback((phase: GamePhase) => {
    setSession(prev => ({ ...prev, phase }));
  }, []);

  // Update current level
  const updateCurrentLevel = useCallback((currentLevel: number) => {
    setSession(prev => ({ ...prev, currentLevel }));
  }, []);

  // Update score
  const updateScore = useCallback((score: number) => {
    setSession(prev => ({ ...prev, score }));
  }, []);

  // Update lives
  const updateLives = useCallback((lives: number) => {
    setSession(prev => ({ ...prev, lives }));
  }, []);

  // Update tokens collected
  const updateTokensCollected = useCallback((tokensCollected: number) => {
    setSession(prev => ({ ...prev, tokensCollected }));
  }, []);

  // Update elapsed time
  const updateElapsedTime = useCallback((elapsedTime: number) => {
    setSession(prev => ({ ...prev, elapsedTime }));
  }, []);

  // Toggle mute
  const toggleMute = useCallback(() => {
    setSession(prev => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  // Handle death (increment total deaths)
  const handleDeath = useCallback(() => {
    setProgress(prev => ({
      ...prev,
      totalDeaths: prev.totalDeaths + 1,
    }));
  }, []);

  // Handle level complete
  const handleLevelComplete = useCallback((
    levelId: number,
    levelScore: number,
    levelTime: number
  ) => {
    setProgress(prev => {
      const newLevelBestScores = { ...prev.levelBestScores };
      const newLevelBestTimes = { ...prev.levelBestTimes };
      const newLevelsCompleted = [...prev.levelsCompleted];

      // Update best score for level
      if (!newLevelBestScores[levelId] || levelScore > newLevelBestScores[levelId]) {
        newLevelBestScores[levelId] = levelScore;
      }

      // Update best time for level
      if (!newLevelBestTimes[levelId] || levelTime < newLevelBestTimes[levelId]) {
        newLevelBestTimes[levelId] = levelTime;
      }

      // Mark level as completed
      if (!newLevelsCompleted.includes(levelId)) {
        newLevelsCompleted.push(levelId);
        newLevelsCompleted.sort((a, b) => a - b);
      }

      return {
        ...prev,
        levelBestScores: newLevelBestScores,
        levelBestTimes: newLevelBestTimes,
        levelsCompleted: newLevelsCompleted,
      };
    });
  }, []);

  // Handle game end (victory or defeat)
  const handleGameEnd = useCallback((
    finalScore: number,
    totalTime: number,
    won: boolean
  ): { isNewHighScore: boolean; isNewBestTime: boolean } => {
    const isNewHighScore = finalScore > progress.highScore;
    const isNewBestTime = won && totalTime < progress.bestTime;

    setProgress(prev => ({
      ...prev,
      highScore: Math.max(prev.highScore, finalScore),
      bestTime: won ? Math.min(prev.bestTime, totalTime) : prev.bestTime,
      totalPlaytime: prev.totalPlaytime + totalTime,
      bossDefeated: won || prev.bossDefeated,
    }));

    return { isNewHighScore, isNewBestTime };
  }, [progress.highScore, progress.bestTime]);

  // Reset session for new game
  const resetSession = useCallback(() => {
    setSession(DEFAULT_SESSION);
  }, []);

  // Start a new game
  const startGame = useCallback(() => {
    resetSession();
    setSession(prev => ({ ...prev, phase: 'playing' }));
  }, [resetSession]);

  return {
    // Persisted data
    highScore: progress.highScore,
    bestTime: progress.bestTime === Infinity ? null : progress.bestTime,
    levelsCompleted: progress.levelsCompleted,
    levelBestTimes: progress.levelBestTimes,
    levelBestScores: progress.levelBestScores,
    totalPlaytime: progress.totalPlaytime,
    totalDeaths: progress.totalDeaths,
    bossDefeated: progress.bossDefeated,

    // Session data
    phase: session.phase,
    currentLevel: session.currentLevel,
    score: session.score,
    lives: session.lives,
    tokensCollected: session.tokensCollected,
    elapsedTime: session.elapsedTime,
    isMuted: session.isMuted,

    // Actions
    updatePhase,
    updateCurrentLevel,
    updateScore,
    updateLives,
    updateTokensCollected,
    updateElapsedTime,
    toggleMute,
    handleDeath,
    handleLevelComplete,
    handleGameEnd,
    resetSession,
    startGame,
  };
}
