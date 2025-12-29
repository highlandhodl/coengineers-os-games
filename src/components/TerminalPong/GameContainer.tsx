/**
 * GameContainer
 * Main wrapper component for the Terminal Pong game page.
 */

import { useState, useCallback } from 'react';
import { TerminalPongGame } from '../../games/terminal-pong/TerminalPongGame';
import { useTerminalPongGame } from '../../hooks/useTerminalPongGame';
import { useGameProgress } from '../../hooks/useGameProgress';
import { EndScreen } from './EndScreen';
import { PauseMenu } from './PauseMenu';

interface GameContainerProps {
  onExitToMenu: () => void;
}

export function GameContainer({ onExitToMenu }: GameContainerProps) {
  const { gameState, eventHandlers, resetGame } = useTerminalPongGame();
  const { progress, updateGameProgress } = useGameProgress();
  const [showEndScreen, setShowEndScreen] = useState(false);
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [gameKey, setGameKey] = useState(0);

  // Enhanced event handlers to include end screen logic
  const enhancedHandlers = {
    ...eventHandlers,
    onGameEnded: (payload: Parameters<NonNullable<typeof eventHandlers.onGameEnded>>[0]) => {
      eventHandlers.onGameEnded?.(payload);
      setShowEndScreen(true);

      // Update progress
      const currentHighScore = progress.games['pong']?.highScore || 0;
      const newScore = payload.playerScore;
      const isNewHighScore = newScore > currentHighScore;

      updateGameProgress('pong', {
        status: payload.winner === 'player' ? 'completed' : 'in_progress',
        highScore: isNewHighScore ? newScore : currentHighScore,
        lastPlayed: new Date().toISOString(),
      });
    },
    onShowPauseMenu: () => {
      eventHandlers.onShowPauseMenu?.();
      setShowPauseMenu(true);
    },
  };

  const handlePlayAgain = useCallback(() => {
    setShowEndScreen(false);
    resetGame();
    setGameKey(prev => prev + 1); // Force remount of game
  }, [resetGame]);

  const handleResume = useCallback(() => {
    setShowPauseMenu(false);
  }, []);

  const handleQuit = useCallback(() => {
    setShowPauseMenu(false);
    onExitToMenu();
  }, [onExitToMenu]);

  return (
    <div className="min-h-screen bg-[#1c1917] flex flex-col items-center justify-center">
      {/* Game title header */}
      <header className="absolute top-4 left-4 z-10">
        <h1 className="text-brand-orange text-sm font-pixel">Hodl vs The Terminal</h1>
      </header>

      {/* Back button */}
      <button
        onClick={onExitToMenu}
        className="absolute top-4 right-4 z-10 text-brand-orange hover:text-[#ffaa33] font-pixel text-xs transition-colors"
      >
        {'< MENU'}
      </button>

      {/* Game canvas container */}
      <div className="relative w-full max-w-4xl aspect-[4/3] mx-auto">
        <TerminalPongGame
          key={gameKey}
          eventHandlers={enhancedHandlers}
        />

        {/* CRT scanline overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, rgba(0,0,0,0.15) 1px, transparent 1px, transparent 2px)',
          }}
        />
      </div>

      {/* Controls hint */}
      <footer className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-gray-400 text-[8px] font-pixel opacity-50">
          {gameState.phase === 'playing' ? (
            'Arrow Keys / WASD to move | ESC to pause'
          ) : gameState.phase === 'paused' ? (
            'Game Paused'
          ) : (
            'Get ready...'
          )}
        </p>
      </footer>

      {/* Pause Menu Overlay */}
      {showPauseMenu && gameState.phase === 'paused' && (
        <PauseMenu onResume={handleResume} onQuit={handleQuit} />
      )}

      {/* End Screen Overlay */}
      {showEndScreen && (gameState.phase === 'victory' || gameState.phase === 'defeat') && (
        <EndScreen
          isVictory={gameState.gameResult === 'victory'}
          playerScore={gameState.playerScore}
          opponentScore={gameState.opponentScore}
          onPlayAgain={handlePlayAgain}
          onBackToMenu={onExitToMenu}
        />
      )}
    </div>
  );
}
