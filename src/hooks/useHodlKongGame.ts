/**
 * useHodlKongGame Hook
 * Manages game state and localStorage persistence for HODL Kong.
 */

import { useState, useCallback, useEffect } from 'react';
import type { GamePhase, PersistentData } from '@/games/hodl-kong/types';
import { STORAGE_KEY } from '@/games/hodl-kong/config';

const DEFAULT_PROGRESS: PersistentData = {
  highScore: 0,
  highestLevel: 1,
  highestLoop: 1,
  totalGamesPlayed: 0,
  totalBarrelsJumped: 0,
  totalBarrelsSmashed: 0,
  totalFireballsSmashed: 0,
  totalDeaths: 0,
  totalPlaytime: 0,
  achievements: {
    firstClear: false,
    noDeathClear: false,
    hammerMaster: false,
    speedRunner: false,
  },
};

interface GameSessionState {
  phase: GamePhase;
  currentLevel: number;
  gameLoop: number;
  score: number;
  lives: number;
  bonusTimer: number;
  elapsedTime: number;
  isMuted: boolean;
  hasHammer: boolean;
  hammerRemaining: number;
}

const DEFAULT_SESSION: GameSessionState = {
  phase: 'ready',
  currentLevel: 1,
  gameLoop: 1,
  score: 0,
  lives: 3,
  bonusTimer: 5000,
  elapsedTime: 0,
  isMuted: false,
  hasHammer: false,
  hammerRemaining: 0,
};

export function useHodlKongGame() {
  // Persisted progress
  const [progress, setProgress] = useState<PersistentData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_PROGRESS,
          ...parsed,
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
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

  // Update game loop
  const updateGameLoop = useCallback((gameLoop: number) => {
    setSession(prev => ({ ...prev, gameLoop }));
  }, []);

  // Update score
  const updateScore = useCallback((score: number) => {
    setSession(prev => ({ ...prev, score }));
  }, []);

  // Update lives
  const updateLives = useCallback((lives: number) => {
    setSession(prev => ({ ...prev, lives }));
  }, []);

  // Update bonus timer
  const updateBonusTimer = useCallback((bonusTimer: number) => {
    setSession(prev => ({ ...prev, bonusTimer }));
  }, []);

  // Update elapsed time
  const updateElapsedTime = useCallback((elapsedTime: number) => {
    setSession(prev => ({ ...prev, elapsedTime }));
  }, []);

  // Toggle mute
  const toggleMute = useCallback(() => {
    setSession(prev => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  // Update hammer status
  const updateHammer = useCallback((hasHammer: boolean, remaining: number = 0) => {
    setSession(prev => ({ ...prev, hasHammer, hammerRemaining: remaining }));
  }, []);

  // Handle death (increment total deaths)
  const handleDeath = useCallback(() => {
    setProgress(prev => ({
      ...prev,
      totalDeaths: prev.totalDeaths + 1,
    }));
  }, []);

  // Handle barrel jumped
  const handleBarrelJumped = useCallback((count: number = 1) => {
    setProgress(prev => ({
      ...prev,
      totalBarrelsJumped: prev.totalBarrelsJumped + count,
    }));
  }, []);

  // Handle barrel/fireball smashed
  const handleSmash = useCallback((type: 'barrel' | 'fireball') => {
    setProgress(prev => ({
      ...prev,
      totalBarrelsSmashed: prev.totalBarrelsSmashed + (type === 'barrel' ? 1 : 0),
      totalFireballsSmashed: prev.totalFireballsSmashed + (type === 'fireball' ? 1 : 0),
    }));
  }, []);

  // Handle level complete
  const handleLevelComplete = useCallback((levelId: number, gameLoop: number) => {
    setProgress(prev => ({
      ...prev,
      highestLevel: Math.max(prev.highestLevel, levelId),
      highestLoop: Math.max(prev.highestLoop, gameLoop),
    }));
  }, []);

  // Handle game end (victory or defeat)
  const handleGameEnd = useCallback((
    finalScore: number,
    totalTime: number,
    won: boolean,
    barrelsJumped: number,
    barrelsSmashed: number
  ): { isNewHighScore: boolean } => {
    const isNewHighScore = finalScore > progress.highScore;

    setProgress(prev => ({
      ...prev,
      highScore: Math.max(prev.highScore, finalScore),
      totalGamesPlayed: prev.totalGamesPlayed + 1,
      totalPlaytime: prev.totalPlaytime + totalTime,
      totalBarrelsJumped: prev.totalBarrelsJumped + barrelsJumped,
      totalBarrelsSmashed: prev.totalBarrelsSmashed + barrelsSmashed,
      achievements: {
        ...prev.achievements,
        firstClear: won || prev.achievements.firstClear,
      },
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
    highestLoop: progress.highestLoop,
    totalGamesPlayed: progress.totalGamesPlayed,
    totalBarrelsJumped: progress.totalBarrelsJumped,
    totalBarrelsSmashed: progress.totalBarrelsSmashed,
    totalDeaths: progress.totalDeaths,
    totalPlaytime: progress.totalPlaytime,
    achievements: progress.achievements,

    // Session data
    phase: session.phase,
    currentLevel: session.currentLevel,
    gameLoop: session.gameLoop,
    score: session.score,
    lives: session.lives,
    bonusTimer: session.bonusTimer,
    elapsedTime: session.elapsedTime,
    isMuted: session.isMuted,
    hasHammer: session.hasHammer,
    hammerRemaining: session.hammerRemaining,

    // Actions
    updatePhase,
    updateCurrentLevel,
    updateGameLoop,
    updateScore,
    updateLives,
    updateBonusTimer,
    updateElapsedTime,
    toggleMute,
    updateHammer,
    handleDeath,
    handleBarrelJumped,
    handleSmash,
    handleLevelComplete,
    handleGameEnd,
    resetSession,
    startGame,
  };
}
