/**
 * GameContainer
 * Main container component for HODL Kong.
 * Manages game state and coordinates between React UI and Phaser game.
 */

import { useState, useCallback, useRef } from 'react';
import { HodlKongGame, type HodlKongGameMethods } from '@/games/hodl-kong';
import { useHodlKongGame } from '@/hooks/useHodlKongGame';
import { EndScreen } from './EndScreen';
import { PauseMenu } from './PauseMenu';
import type {
  GameEventHandlers,
  PhaseChangeEvent,
  LivesChangeEvent,
  ScoreChangeEvent,
  BonusTimerEvent,
  LevelProgressEvent,
  LevelCompleteEvent,
  VictoryEvent,
  GameOverEvent,
  HammerEvent,
} from '@/games/hodl-kong/types';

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
    currentLevel: _currentLevel,
    gameLoop,
    elapsedTime,
    isMuted,
    updateScore,
    updateLives,
    updateCurrentLevel,
    updateGameLoop,
    updateElapsedTime,
    updatePhase,
    toggleMute,
    updateHammer,
    handleDeath,
    handleBarrelJumped,
    handleSmash,
    handleLevelComplete,
    handleGameEnd,
    resetSession,
  } = useHodlKongGame();

  // UI state
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [showEndScreen, setShowEndScreen] = useState(false);
  const [endScreenData, setEndScreenData] = useState<{
    outcome: 'victory' | 'defeat';
    levelReached: number;
    barrelsJumped: number;
    barrelsSmashed: number;
    isNewHighScore: boolean;
  } | null>(null);

  // Get game methods from Phaser container
  const getGameMethods = useCallback((): HodlKongGameMethods | null => {
    const container = gameContainerRef.current?.querySelector('div');
    if (container && 'gameMethods' in container) {
      return (container as unknown as { gameMethods: HodlKongGameMethods }).gameMethods;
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

    onLivesChanged: useCallback((event: LivesChangeEvent) => {
      updateLives(event.lives);
      if (event.lives < event.previousLives && event.cause === 'damage') {
        handleDeath();
      }
    }, [updateLives, handleDeath]),

    onScoreChanged: useCallback((event: ScoreChangeEvent) => {
      updateScore(event.score);

      // Track barrel jumps and smashes
      if (event.reason === 'barrel_jump') {
        handleBarrelJumped(1);
      } else if (event.reason === 'barrel_smash') {
        handleSmash('barrel');
      } else if (event.reason === 'fireball_smash') {
        handleSmash('fireball');
      }
    }, [updateScore, handleBarrelJumped, handleSmash]),

    onBonusTick: useCallback((_event: BonusTimerEvent) => {
      // Bonus timer is managed by Phaser
    }, []),

    onLevelProgress: useCallback((event: LevelProgressEvent) => {
      updateCurrentLevel(event.currentLevel);
      updateGameLoop(event.gameLoop);
    }, [updateCurrentLevel, updateGameLoop]),

    onHammerEvent: useCallback((event: HammerEvent) => {
      if (event.type === 'pickup') {
        updateHammer(true, event.remaining || 0);
      } else if (event.type === 'expire') {
        updateHammer(false, 0);
      }
    }, [updateHammer]),

    onLevelComplete: useCallback((event: LevelCompleteEvent) => {
      handleLevelComplete(event.levelId, 1); // gameLoop from event if available
      updateElapsedTime(event.timeElapsed);
    }, [handleLevelComplete, updateElapsedTime]),

    onVictory: useCallback((event: VictoryEvent) => {
      const { isNewHighScore } = handleGameEnd(
        event.finalScore,
        event.totalTime,
        true,
        event.totalBarrelsJumped,
        event.totalBarrelsSmashed
      );

      updateElapsedTime(event.totalTime);
      updateScore(event.finalScore);
      updateLives(event.livesRemaining);

      setEndScreenData({
        outcome: 'victory',
        levelReached: 4,
        barrelsJumped: event.totalBarrelsJumped,
        barrelsSmashed: event.totalBarrelsSmashed,
        isNewHighScore,
      });
      setShowEndScreen(true);
    }, [handleGameEnd, updateElapsedTime, updateScore, updateLives]),

    onGameOver: useCallback((event: GameOverEvent) => {
      const { isNewHighScore } = handleGameEnd(
        event.score,
        event.totalTime,
        false,
        0, // barrelsJumped from event if available
        0  // barrelsSmashed from event if available
      );

      updateElapsedTime(event.totalTime);
      updateScore(event.score);

      setEndScreenData({
        outcome: 'defeat',
        levelReached: event.levelReached,
        barrelsJumped: 0,
        barrelsSmashed: 0,
        isNewHighScore,
      });
      setShowEndScreen(true);
    }, [handleGameEnd, updateElapsedTime, updateScore]),

    onShowPauseMenu: useCallback(() => {
      setShowPauseMenu(true);
    }, []),

    onExtraLife: useCallback(() => {
      // Could show notification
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
        <h1 className="text-brand-orange text-sm font-pixel">HODL Kong</h1>
      </header>

      {/* Back button */}
      <button
        onClick={onExitToMenu}
        className="absolute top-4 right-4 z-10 text-brand-orange hover:text-[#ffaa33] font-pixel text-xs transition-colors"
      >
        {'< MENU'}
      </button>

      {/* Phaser Game */}
      <HodlKongGame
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
          highScore={highScore}
          totalTime={elapsedTime}
          livesRemaining={lives}
          levelReached={endScreenData.levelReached}
          gameLoop={gameLoop}
          barrelsJumped={endScreenData.barrelsJumped}
          barrelsSmashed={endScreenData.barrelsSmashed}
          isNewHighScore={endScreenData.isNewHighScore}
          onPlayAgain={handlePlayAgain}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
}
