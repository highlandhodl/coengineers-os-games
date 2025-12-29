/**
 * GameContainer
 * Main container component for Hodl's Ultimate Challenge.
 * Manages game state and coordinates between React UI and Phaser game.
 */

import { useState, useCallback, useRef } from 'react';
import { HodlPlatformerGame, type HodlPlatformerGameMethods } from '@/games/hodl-platformer';
import { useHodlPlatformerGame } from '@/hooks/useHodlPlatformerGame';
import { EndScreen } from './EndScreen';
import { PauseMenu } from './PauseMenu';
import type {
  GameEventHandlers,
  PhaseChangeEvent,
  HealthChangeEvent,
  ScoreChangeEvent,
  LevelProgressEvent,
  LevelCompleteEvent,
  VictoryEvent,
  GameOverEvent,
} from '@/games/hodl-platformer/types';

interface GameContainerProps {
  onExitToMenu: () => void;
}

export function GameContainer({ onExitToMenu }: GameContainerProps) {
  const gameContainerRef = useRef<HTMLDivElement>(null);

  // Game state from hook
  const {
    highScore,
    score,
    lives,
    tokensCollected,
    elapsedTime,
    isMuted,
    updateScore,
    updateLives,
    updateTokensCollected,
    updateElapsedTime,
    updatePhase,
    updateCurrentLevel,
    toggleMute,
    handleDeath,
    handleLevelComplete,
    handleGameEnd,
    resetSession,
  } = useHodlPlatformerGame();

  // UI state
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [showEndScreen, setShowEndScreen] = useState(false);
  const [endScreenData, setEndScreenData] = useState<{
    outcome: 'victory' | 'defeat';
    isNewHighScore: boolean;
    isNewBestTime: boolean;
  } | null>(null);

  // Get game methods from Phaser container
  const getGameMethods = useCallback((): HodlPlatformerGameMethods | null => {
    const container = gameContainerRef.current?.querySelector('div');
    if (container && 'gameMethods' in container) {
      return (container as unknown as { gameMethods: HodlPlatformerGameMethods }).gameMethods;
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

    onHealthChanged: useCallback((event: HealthChangeEvent) => {
      updateLives(event.health);
      if (event.health < event.previousHealth) {
        handleDeath();
      }
    }, [updateLives, handleDeath]),

    onScoreChanged: useCallback((event: ScoreChangeEvent) => {
      updateScore(event.score);
    }, [updateScore]),

    onLevelProgress: useCallback((event: LevelProgressEvent) => {
      updateCurrentLevel(event.currentLevel);
      updateTokensCollected(event.tokensCollected);
    }, [updateCurrentLevel, updateTokensCollected]),

    onLevelComplete: useCallback((event: LevelCompleteEvent) => {
      handleLevelComplete(event.levelId, event.score, event.timeElapsed);
    }, [handleLevelComplete]),

    onVictory: useCallback((event: VictoryEvent) => {
      const { isNewHighScore, isNewBestTime } = handleGameEnd(
        event.finalScore,
        event.totalTime,
        true
      );

      updateElapsedTime(event.totalTime);
      updateScore(event.finalScore);
      updateLives(event.livesRemaining);

      setEndScreenData({
        outcome: 'victory',
        isNewHighScore,
        isNewBestTime,
      });
      setShowEndScreen(true);
    }, [handleGameEnd, updateElapsedTime, updateScore, updateLives]),

    onGameOver: useCallback((event: GameOverEvent) => {
      const { isNewHighScore } = handleGameEnd(
        event.score,
        event.totalTime,
        false
      );

      updateElapsedTime(event.totalTime);
      updateScore(event.score);

      setEndScreenData({
        outcome: 'defeat',
        isNewHighScore,
        isNewBestTime: false,
      });
      setShowEndScreen(true);
    }, [handleGameEnd, updateElapsedTime, updateScore]),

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
        <h1 className="text-brand-orange text-sm font-pixel">Hodl&apos;s Ultimate Challenge</h1>
      </header>

      {/* Back button */}
      <button
        onClick={onExitToMenu}
        className="absolute top-4 right-4 z-10 text-brand-orange hover:text-[#ffaa33] font-pixel text-xs transition-colors"
      >
        {'< MENU'}
      </button>

      {/* Phaser Game */}
      <HodlPlatformerGame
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
          score={score}
          totalTime={elapsedTime}
          livesRemaining={lives}
          tokensCollected={tokensCollected}
          highScore={highScore}
          isNewHighScore={endScreenData.isNewHighScore}
          isNewBestTime={endScreenData.isNewBestTime}
          onPlayAgain={handlePlayAgain}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
}
