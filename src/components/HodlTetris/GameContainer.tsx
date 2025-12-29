/**
 * GameContainer
 * Main container component for the HODL Tetris game.
 * Manages game state and coordinates between React UI and Phaser game.
 */

import { useState, useCallback, useRef } from 'react';
import { HodlTetrisGame, type HodlTetrisGameMethods } from '@/games/hodl-tetris';
import { useHodlTetrisGame } from '@/hooks/useHodlTetrisGame';
import { EndScreen } from './EndScreen';
import { PauseMenu } from './PauseMenu';
import type {
  GameEventHandlers,
  PhaseChangedPayload,
  ScoreUpdatedPayload,
  GameEndedPayload,
  LinesClearedPayload,
} from '@/games/hodl-tetris/types';

interface GameContainerProps {
  onExitToMenu: () => void;
}

export function GameContainer({ onExitToMenu }: GameContainerProps) {
  const gameContainerRef = useRef<HTMLDivElement>(null);

  // Game state from hook
  const {
    highScore,
    score,
    level,
    linesCleared,
    isMuted,
    updateScore,
    updateLevel,
    updateLinesCleared,
    updatePhase,
    toggleMute,
    handleGameEnd,
    resetSession,
  } = useHodlTetrisGame();

  // UI state
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [showEndScreen, setShowEndScreen] = useState(false);
  const [endScreenData, setEndScreenData] = useState<{
    isNewHighScore: boolean;
  } | null>(null);

  // Track tetrises for this session
  const tetrisCountRef = useRef(0);

  // Get game methods from Phaser container
  const getGameMethods = useCallback((): HodlTetrisGameMethods | null => {
    const container = gameContainerRef.current?.querySelector('div');
    if (container && 'gameMethods' in container) {
      return (container as unknown as { gameMethods: HodlTetrisGameMethods }).gameMethods;
    }
    return null;
  }, []);

  // Event handlers for Phaser game
  const eventHandlers: GameEventHandlers = {
    onPhaseChanged: useCallback((event: PhaseChangedPayload) => {
      updatePhase(event.phase);
      if (event.phase === 'paused') {
        setShowPauseMenu(true);
      }
    }, [updatePhase]),

    onScoreUpdated: useCallback((event: ScoreUpdatedPayload) => {
      updateScore(event.score);
      updateLevel(event.level);
      updateLinesCleared(event.linesCleared);
    }, [updateScore, updateLevel, updateLinesCleared]),

    onLinesCleared: useCallback((event: LinesClearedPayload) => {
      if (event.isTetris) {
        tetrisCountRef.current += 1;
      }
    }, []),

    onGameEnded: useCallback((event: GameEndedPayload) => {
      const { isNewHighScore } = handleGameEnd(
        event.finalScore,
        event.level,
        event.linesCleared,
        tetrisCountRef.current
      );

      setEndScreenData({ isNewHighScore });
      setShowEndScreen(true);
    }, [handleGameEnd]),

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
    tetrisCountRef.current = 0;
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
      className="min-h-screen bg-stone-900 flex flex-col items-center justify-center"
    >
      {/* Game title header */}
      <header className="absolute top-4 left-4 z-10">
        <h1 className="text-brand-orange text-sm font-pixel">HODL Tetris</h1>
      </header>

      {/* Back button */}
      <button
        onClick={onExitToMenu}
        className="absolute top-4 right-4 z-10 text-brand-orange hover:text-[#ffaa33] font-pixel text-xs transition-colors"
      >
        {'< MENU'}
      </button>

      {/* Game canvas container - constrained and centered */}
      <div className="relative w-full max-w-md mx-auto" style={{ aspectRatio: '420/540' }}>
        <HodlTetrisGame
          eventHandlers={eventHandlers}
          initialAudioSettings={{ isMuted }}
          onExitToMenu={onExitToMenu}
        />
      </div>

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
          score={score}
          linesCleared={linesCleared}
          level={level}
          highScore={highScore}
          isNewHighScore={endScreenData.isNewHighScore}
          onPlayAgain={handlePlayAgain}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
}
