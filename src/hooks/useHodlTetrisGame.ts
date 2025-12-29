/**
 * useHodlTetrisGame Hook
 * Manages game state and localStorage persistence for HODL Tetris game.
 */

import { useState, useCallback, useEffect } from 'react';
import type { HodlTetrisProgress, GamePhase } from '@/games/hodl-tetris/types';
import { STORAGE_KEY, DEFAULT_PROGRESS } from '@/games/hodl-tetris/config';

interface GameSessionState {
  score: number;
  level: number;
  linesCleared: number;
  phase: GamePhase;
  isMuted: boolean;
}

const DEFAULT_SESSION: GameSessionState = {
  score: 0,
  level: 1,
  linesCleared: 0,
  phase: 'ready',
  isMuted: false,
};

export function useHodlTetrisGame() {
  // Persisted progress
  const [progress, setProgress] = useState<HodlTetrisProgress>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_PROGRESS;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  // Current session state
  const [session, setSession] = useState<GameSessionState>(DEFAULT_SESSION);

  // Save progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage not available
    }
  }, [progress]);

  // Update session score
  const updateScore = useCallback((score: number) => {
    setSession(prev => ({ ...prev, score }));
  }, []);

  // Update session level
  const updateLevel = useCallback((level: number) => {
    setSession(prev => ({ ...prev, level }));
  }, []);

  // Update lines cleared
  const updateLinesCleared = useCallback((linesCleared: number) => {
    setSession(prev => ({ ...prev, linesCleared }));
  }, []);

  // Update phase
  const updatePhase = useCallback((phase: GamePhase) => {
    setSession(prev => ({ ...prev, phase }));
  }, []);

  // Toggle mute
  const toggleMute = useCallback(() => {
    setSession(prev => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  // Handle game end - update high scores and stats
  const handleGameEnd = useCallback((
    finalScore: number,
    finalLevel: number,
    finalLinesCleared: number,
    tetrises: number = 0
  ): { isNewHighScore: boolean } => {
    const isNewHighScore = finalScore > progress.highScore;

    setProgress(prev => ({
      highScore: Math.max(prev.highScore, finalScore),
      highestLevel: Math.max(prev.highestLevel, finalLevel),
      totalLinesCleared: prev.totalLinesCleared + finalLinesCleared,
      gamesPlayed: prev.gamesPlayed + 1,
      totalTetrises: prev.totalTetrises + tetrises,
    }));

    return { isNewHighScore };
  }, [progress.highScore]);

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
    highestLevel: progress.highestLevel,
    totalLinesCleared: progress.totalLinesCleared,
    gamesPlayed: progress.gamesPlayed,
    totalTetrises: progress.totalTetrises,

    // Session data
    score: session.score,
    level: session.level,
    linesCleared: session.linesCleared,
    phase: session.phase,
    isMuted: session.isMuted,

    // Actions
    updateScore,
    updateLevel,
    updateLinesCleared,
    updatePhase,
    toggleMute,
    handleGameEnd,
    resetSession,
    startGame,
  };
}
