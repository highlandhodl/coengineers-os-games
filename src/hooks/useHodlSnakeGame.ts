/**
 * useHodlSnakeGame Hook
 * Manages game state and localStorage persistence for Hodl Snake game.
 */

import { useState, useCallback, useEffect } from 'react';
import type { HodlSnakeProgress, GamePhase, WinCondition } from '@/games/hodl-snake/types';

const STORAGE_KEY = 'coengineers_hodl_snake_progress';

const DEFAULT_PROGRESS: HodlSnakeProgress = {
  highScore: 0,
  bestLength: 0,
  gamesPlayed: 0,
  gamesWon: 0,
};

interface GameSessionState {
  score: number;
  length: number;
  elapsedTime: number;
  promptsCollected: number;
  speedTier: number;
  phase: GamePhase;
  isMuted: boolean;
}

const DEFAULT_SESSION: GameSessionState = {
  score: 0,
  length: 3,
  elapsedTime: 0,
  promptsCollected: 0,
  speedTier: 0,
  phase: 'ready',
  isMuted: false,
};

export function useHodlSnakeGame() {
  // Persisted progress
  const [progress, setProgress] = useState<HodlSnakeProgress>(() => {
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

  // Update session length
  const updateLength = useCallback((length: number) => {
    setSession(prev => ({ ...prev, length }));
  }, []);

  // Update elapsed time
  const updateElapsedTime = useCallback((elapsedTime: number) => {
    setSession(prev => ({ ...prev, elapsedTime }));
  }, []);

  // Update prompts collected
  const updatePromptsCollected = useCallback((promptsCollected: number) => {
    setSession(prev => ({ ...prev, promptsCollected }));
  }, []);

  // Update speed tier
  const updateSpeedTier = useCallback((speedTier: number) => {
    setSession(prev => ({ ...prev, speedTier }));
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
    finalLength: number,
    won: boolean,
    _winCondition?: WinCondition
  ): { isNewHighScore: boolean; isNewBestLength: boolean } => {
    const isNewHighScore = finalScore > progress.highScore;
    const isNewBestLength = finalLength > progress.bestLength;

    setProgress(prev => ({
      highScore: Math.max(prev.highScore, finalScore),
      bestLength: Math.max(prev.bestLength, finalLength),
      gamesPlayed: prev.gamesPlayed + 1,
      gamesWon: won ? prev.gamesWon + 1 : prev.gamesWon,
      lastPlayed: Date.now(),
    }));

    return { isNewHighScore, isNewBestLength };
  }, [progress.highScore, progress.bestLength]);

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
    bestLength: progress.bestLength,
    gamesPlayed: progress.gamesPlayed,
    gamesWon: progress.gamesWon,

    // Session data
    score: session.score,
    length: session.length,
    elapsedTime: session.elapsedTime,
    promptsCollected: session.promptsCollected,
    speedTier: session.speedTier,
    phase: session.phase,
    isMuted: session.isMuted,

    // Actions
    updateScore,
    updateLength,
    updateElapsedTime,
    updatePromptsCollected,
    updateSpeedTier,
    updatePhase,
    toggleMute,
    handleGameEnd,
    resetSession,
    startGame,
  };
}
