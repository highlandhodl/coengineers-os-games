/**
 * GameContainer
 * Main container component for the Hodl Snake game.
 * Manages game state and coordinates between React UI and Phaser game.
 */

import { useState, useCallback, useRef } from 'react';
import { HodlSnakeGame, type HodlSnakeGameMethods } from '@/games/hodl-snake';
import { useHodlSnakeGame } from '@/hooks/useHodlSnakeGame';
import { EndScreen } from './EndScreen';
import { PauseMenu } from './PauseMenu';
import type {
  GameEventHandlers,
  WinCondition,
  PhaseChangeEvent,
  ScoreUpdateEvent,
  LengthUpdateEvent,
  SpeedChangeEvent,
  GameEndedEvent,
} from '@/games/hodl-snake/types';

interface GameContainerProps {
  onExitToMenu: () => void;
}

export function GameContainer({ onExitToMenu }: GameContainerProps) {
  const gameContainerRef = useRef<HTMLDivElement>(null);

  // Game state from hook
  const {
    highScore,
    score,
    length,
    elapsedTime,
    promptsCollected,
    isMuted,
    updateScore,
    updateLength,
    updateElapsedTime,
    updatePromptsCollected,
    updateSpeedTier,
    updatePhase,
    toggleMute,
    handleGameEnd,
    resetSession,
  } = useHodlSnakeGame();

  // UI state
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [showEndScreen, setShowEndScreen] = useState(false);
  const [endScreenData, setEndScreenData] = useState<{
    outcome: 'victory' | 'defeat';
    winCondition?: WinCondition;
    isNewHighScore: boolean;
    isNewBestLength: boolean;
  } | null>(null);

  // Get game methods from Phaser container
  const getGameMethods = useCallback((): HodlSnakeGameMethods | null => {
    const container = gameContainerRef.current?.querySelector('div');
    if (container && 'gameMethods' in container) {
      return (container as unknown as { gameMethods: HodlSnakeGameMethods }).gameMethods;
    }
    return null;
  }, []);

  // Event handlers for Phaser game
  const eventHandlers: GameEventHandlers = {
    onPhaseChanged: useCallback((event: PhaseChangeEvent) => {
      updatePhase(event.phase);
      if (event.phase === 'paused') {
        setShowPauseMenu(true);
      }
    }, [updatePhase]),

    onScoreUpdated: useCallback((event: ScoreUpdateEvent) => {
      updateScore(event.score);
    }, [updateScore]),

    onLengthUpdated: useCallback((event: LengthUpdateEvent) => {
      updateLength(event.length);
    }, [updateLength]),

    onSpeedChanged: useCallback((event: SpeedChangeEvent) => {
      updateSpeedTier(event.speedTier);
    }, [updateSpeedTier]),

    onGameEnded: useCallback((event: GameEndedEvent) => {
      const { isNewHighScore, isNewBestLength } = handleGameEnd(
        event.finalScore,
        event.finalLength,
        event.outcome === 'victory',
        event.winCondition
      );

      updateElapsedTime(event.timeSurvived);
      updatePromptsCollected(event.promptsCollected);

      setEndScreenData({
        outcome: event.outcome,
        winCondition: event.winCondition,
        isNewHighScore,
        isNewBestLength,
      });
      setShowEndScreen(true);
    }, [handleGameEnd, updateElapsedTime, updatePromptsCollected]),

    onShowPauseMenu: useCallback(() => {
      setShowPauseMenu(true);
    }, []),
  };

  // Pause menu handlers
  const handleResume = useCallback(() => {
    setShowPauseMenu(false);
    getGameMethods()?.resumeGame();
  }, [getGameMethods]);

  const handleRestart = useCallback(() => {
    setShowPauseMenu(false);
    setShowEndScreen(false);
    setEndScreenData(null);
    resetSession();
    getGameMethods()?.restartGame();
  }, [getGameMethods, resetSession]);

  const handleExit = useCallback(() => {
    setShowPauseMenu(false);
    setShowEndScreen(false);
    onExitToMenu();
  }, [onExitToMenu]);

  const handleToggleMute = useCallback(() => {
    toggleMute();
    getGameMethods()?.toggleMute();
  }, [toggleMute, getGameMethods]);

  // End screen handlers
  const handlePlayAgain = useCallback(() => {
    handleRestart();
  }, [handleRestart]);

  const handleBackToMenu = useCallback(() => {
    handleExit();
  }, [handleExit]);

  return (
    <div
      ref={gameContainerRef}
      className="relative w-full h-screen bg-stone-900 flex items-center justify-center overflow-hidden"
    >
      {/* Game title header */}
      <header className="absolute top-4 left-4 z-10">
        <h1 className="text-brand-orange text-sm font-pixel">Hodl Gets Smarter</h1>
      </header>

      {/* Back button */}
      <button
        onClick={onExitToMenu}
        className="absolute top-4 right-4 z-10 text-brand-orange hover:text-[#ffaa33] font-pixel text-xs transition-colors"
      >
        {'< MENU'}
      </button>

      {/* Phaser Game */}
      <HodlSnakeGame
        eventHandlers={eventHandlers}
        initialAudioSettings={{ isMuted }}
        onExitToMenu={onExitToMenu}
      />

      {/* Pause Menu Overlay */}
      {showPauseMenu && (
        <PauseMenu
          onResume={handleResume}
          onRestart={handleRestart}
          onExit={handleExit}
          onToggleMute={handleToggleMute}
          isMuted={isMuted}
        />
      )}

      {/* End Screen Overlay */}
      {showEndScreen && endScreenData && (
        <EndScreen
          outcome={endScreenData.outcome}
          winCondition={endScreenData.winCondition}
          score={score}
          length={length}
          timeSurvived={elapsedTime}
          promptsCollected={promptsCollected}
          highScore={highScore}
          isNewHighScore={endScreenData.isNewHighScore}
          isNewBestLength={endScreenData.isNewBestLength}
          onPlayAgain={handlePlayAgain}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
}
