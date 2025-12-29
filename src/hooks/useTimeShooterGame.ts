/**
 * useTimeShooterGame Hook
 * Manages Time Shooter game instance lifecycle and state.
 */

import { useState, useCallback } from 'react';
import type {
  GamePhase,
  GameEventHandlers,
  PhaseChangedPayload,
  ScoreUpdatedPayload,
  LivesChangedPayload,
  LevelChangedPayload,
  GameEndedPayload,
  LevelCompletedPayload,
} from '../games/time-shooter/types';
import { LEVEL_CONFIGS, RULES_CONFIG } from '../games/time-shooter/config';

interface TimeShooterGameState {
  phase: GamePhase;
  score: number;
  lives: number;
  level: number;
  clocksDestroyedThisLevel: number;
  clocksToComplete: number;
  isNewHighScore: boolean;
  isNewBestLevel: boolean;
  gameResult: 'victory' | 'defeat' | null;
}

interface UseTimeShooterGameReturn {
  gameState: TimeShooterGameState;
  eventHandlers: GameEventHandlers;
  resetGame: () => void;
}

export function useTimeShooterGame(): UseTimeShooterGameReturn {
  const [gameState, setGameState] = useState<TimeShooterGameState>({
    phase: 'loading',
    score: 0,
    lives: RULES_CONFIG.initialLives,
    level: 1,
    clocksDestroyedThisLevel: 0,
    clocksToComplete: LEVEL_CONFIGS[0].clocksToComplete,
    isNewHighScore: false,
    isNewBestLevel: false,
    gameResult: null,
  });

  const handlePhaseChanged = useCallback((payload: PhaseChangedPayload) => {
    setGameState(prev => ({
      ...prev,
      phase: payload.phase,
      gameResult: payload.phase === 'victory' ? 'victory' :
                  payload.phase === 'defeat' ? 'defeat' : prev.gameResult,
    }));
  }, []);

  const handleScoreUpdated = useCallback((payload: ScoreUpdatedPayload) => {
    setGameState(prev => ({
      ...prev,
      score: payload.score,
    }));
  }, []);

  const handleLivesChanged = useCallback((payload: LivesChangedPayload) => {
    setGameState(prev => ({
      ...prev,
      lives: payload.lives,
    }));
  }, []);

  const handleLevelChanged = useCallback((payload: LevelChangedPayload) => {
    const levelConfig = LEVEL_CONFIGS[payload.level - 1];
    setGameState(prev => ({
      ...prev,
      level: payload.level,
      clocksDestroyedThisLevel: 0,
      clocksToComplete: levelConfig?.clocksToComplete || 10,
    }));
  }, []);

  const handleLevelCompleted = useCallback((payload: LevelCompletedPayload) => {
    setGameState(prev => ({
      ...prev,
      clocksDestroyedThisLevel: payload.clocksDestroyed,
    }));
  }, []);

  const handleGameEnded = useCallback((payload: GameEndedPayload) => {
    setGameState(prev => ({
      ...prev,
      phase: payload.winner === 'player' ? 'victory' : 'defeat',
      gameResult: payload.winner === 'player' ? 'victory' : 'defeat',
      isNewHighScore: payload.isNewHighScore,
      isNewBestLevel: payload.isNewBestLevel,
    }));
  }, []);

  const handleShowPauseMenu = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      phase: 'paused',
    }));
  }, []);

  const resetGame = useCallback(() => {
    setGameState({
      phase: 'ready',
      score: 0,
      lives: RULES_CONFIG.initialLives,
      level: 1,
      clocksDestroyedThisLevel: 0,
      clocksToComplete: LEVEL_CONFIGS[0].clocksToComplete,
      isNewHighScore: false,
      isNewBestLevel: false,
      gameResult: null,
    });
  }, []);

  const eventHandlers: GameEventHandlers = {
    onPhaseChanged: handlePhaseChanged,
    onScoreUpdated: handleScoreUpdated,
    onLivesChanged: handleLivesChanged,
    onLevelChanged: handleLevelChanged,
    onLevelCompleted: handleLevelCompleted,
    onGameEnded: handleGameEnded,
    onShowPauseMenu: handleShowPauseMenu,
  };

  return {
    gameState,
    eventHandlers,
    resetGame,
  };
}
