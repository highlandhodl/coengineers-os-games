/**
 * useTerminalPongGame Hook
 * Manages Terminal Pong game instance lifecycle and state.
 */

import { useState, useCallback, useRef } from 'react';
import type {
  GamePhase,
  GameEventHandlers,
  PhaseChangedPayload,
  ScoreUpdatedPayload,
  GameEndedPayload,
  PowerUpActivatedPayload,
  PowerUpType,
} from '../games/terminal-pong/types';

interface TerminalPongGameState {
  phase: GamePhase;
  playerScore: number;
  opponentScore: number;
  activePowerUp: PowerUpType | null;
  powerUpRemainingTime: number;
  isNewHighScore: boolean;
  gameResult: 'victory' | 'defeat' | null;
}

interface UseTerminalPongGameReturn {
  gameState: TerminalPongGameState;
  eventHandlers: GameEventHandlers;
  resetGame: () => void;
}

export function useTerminalPongGame(): UseTerminalPongGameReturn {
  const [gameState, setGameState] = useState<TerminalPongGameState>({
    phase: 'loading',
    playerScore: 0,
    opponentScore: 0,
    activePowerUp: null,
    powerUpRemainingTime: 0,
    isNewHighScore: false,
    gameResult: null,
  });

  const powerUpTimerRef = useRef<number | null>(null);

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
      playerScore: payload.playerScore,
      opponentScore: payload.opponentScore,
    }));
  }, []);

  const handlePowerUpActivated = useCallback((payload: PowerUpActivatedPayload) => {
    // Clear any existing timer
    if (powerUpTimerRef.current) {
      clearInterval(powerUpTimerRef.current);
    }

    setGameState(prev => ({
      ...prev,
      activePowerUp: payload.type,
      powerUpRemainingTime: payload.duration,
    }));

    // Start countdown timer
    const startTime = Date.now();
    powerUpTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, payload.duration - elapsed);

      setGameState(prev => ({
        ...prev,
        powerUpRemainingTime: remaining,
      }));

      if (remaining <= 0 && powerUpTimerRef.current) {
        clearInterval(powerUpTimerRef.current);
        powerUpTimerRef.current = null;
      }
    }, 100);
  }, []);

  const handlePowerUpExpired = useCallback(() => {
    if (powerUpTimerRef.current) {
      clearInterval(powerUpTimerRef.current);
      powerUpTimerRef.current = null;
    }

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
    if (powerUpTimerRef.current) {
      clearInterval(powerUpTimerRef.current);
      powerUpTimerRef.current = null;
    }

    setGameState({
      phase: 'ready',
      playerScore: 0,
      opponentScore: 0,
      activePowerUp: null,
      powerUpRemainingTime: 0,
      isNewHighScore: false,
      gameResult: null,
    });
  }, []);

  const eventHandlers: GameEventHandlers = {
    onPhaseChanged: handlePhaseChanged,
    onScoreUpdated: handleScoreUpdated,
    onPowerUpActivated: handlePowerUpActivated,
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
