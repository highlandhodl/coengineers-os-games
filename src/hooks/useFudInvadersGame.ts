/**
 * useFudInvadersGame Hook
 * Manages FUD Invaders game instance lifecycle and state.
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
  PowerUpCollectedPayload,
  PowerUpExpiredPayload,
  PowerUpType,
} from '../games/fud-invaders/types';
import { LEVEL_CONFIGS, RULES_CONFIG } from '../games/fud-invaders/config';

interface FudInvadersGameState {
  phase: GamePhase;
  score: number;
  lives: number;
  level: number;
  aliensDestroyedThisLevel: number;
  totalAliensThisLevel: number;
  activePowerUp: PowerUpType | null;
  powerUpRemainingTime: number;
  isNewHighScore: boolean;
  gameResult: 'victory' | 'defeat' | null;
}

interface UseFudInvadersGameReturn {
  gameState: FudInvadersGameState;
  eventHandlers: GameEventHandlers;
  resetGame: () => void;
}

export function useFudInvadersGame(): UseFudInvadersGameReturn {
  const [gameState, setGameState] = useState<FudInvadersGameState>({
    phase: 'loading',
    score: 0,
    lives: RULES_CONFIG.initialLives,
    level: 1,
    aliensDestroyedThisLevel: 0,
    totalAliensThisLevel: LEVEL_CONFIGS[0].alienCount,
    activePowerUp: null,
    powerUpRemainingTime: 0,
    isNewHighScore: false,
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
      aliensDestroyedThisLevel: 0,
      totalAliensThisLevel: levelConfig?.alienCount || 20,
    }));
  }, []);

  const handleLevelCompleted = useCallback((payload: LevelCompletedPayload) => {
    setGameState(prev => ({
      ...prev,
      aliensDestroyedThisLevel: payload.aliensDestroyed,
    }));
  }, []);

  const handlePowerUpCollected = useCallback((payload: PowerUpCollectedPayload) => {
    setGameState(prev => ({
      ...prev,
      activePowerUp: payload.type,
      powerUpRemainingTime: payload.duration,
    }));
  }, []);

  const handlePowerUpExpired = useCallback((_payload: PowerUpExpiredPayload) => {
    setGameState(prev => ({
      ...prev,
      activePowerUp: null,
      powerUpRemainingTime: 0,
    }));
  }, []);

  const handleGameEnded = useCallback((payload: GameEndedPayload) => {
    setGameState(prev => ({
      ...prev,
      phase: payload.winner === 'player' ? 'victory' : 'defeat',
      gameResult: payload.winner === 'player' ? 'victory' : 'defeat',
      isNewHighScore: payload.isNewHighScore,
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
      aliensDestroyedThisLevel: 0,
      totalAliensThisLevel: LEVEL_CONFIGS[0].alienCount,
      activePowerUp: null,
      powerUpRemainingTime: 0,
      isNewHighScore: false,
      gameResult: null,
    });
  }, []);

  const eventHandlers: GameEventHandlers = {
    onPhaseChanged: handlePhaseChanged,
    onScoreUpdated: handleScoreUpdated,
    onLivesChanged: handleLivesChanged,
    onLevelChanged: handleLevelChanged,
    onLevelCompleted: handleLevelCompleted,
    onPowerUpCollected: handlePowerUpCollected,
    onPowerUpExpired: handlePowerUpExpired,
    onGameEnded: handleGameEnded,
    onShowPauseMenu: handleShowPauseMenu,
  };

  return {
    gameState,
    eventHandlers,
    resetGame,
  };
}
