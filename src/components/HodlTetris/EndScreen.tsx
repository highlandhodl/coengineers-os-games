/**
 * EndScreen
 * Game over screen with final stats, high scores, and CTA for HODL Tetris.
 */

import type { EndScreenProps } from '@/games/hodl-tetris/types';

export function EndScreen({
  score,
  linesCleared,
  level,
  highScore,
  isNewHighScore,
  onPlayAgain,
  onBackToMenu,
}: EndScreenProps) {
  return (
    <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-stone-900 border-4 border-orange-500 rounded-lg p-8 max-w-md w-full mx-4 text-center">
        {/* Title */}
        <h1 className="font-['Press_Start_2P'] text-2xl text-red-500 mb-2">
          GAME OVER
        </h1>

        {/* Subtitle */}
        <p className="font-['Press_Start_2P'] text-sm text-orange-400 mb-6">
          {isNewHighScore ? 'NEW HIGH SCORE!' : 'Keep stacking!'}
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-left">
          <div className="bg-stone-800 rounded p-3">
            <p className="text-stone-400 text-xs mb-1 font-['Press_Start_2P']">SCORE</p>
            <p className="text-white text-lg font-['Press_Start_2P'] flex items-center gap-2">
              {score.toLocaleString()}
              {isNewHighScore && (
                <span className="text-xs text-yellow-400 animate-pulse">NEW!</span>
              )}
            </p>
          </div>

          <div className="bg-stone-800 rounded p-3">
            <p className="text-stone-400 text-xs mb-1 font-['Press_Start_2P']">LEVEL</p>
            <p className="text-white text-lg font-['Press_Start_2P']">
              {level}
            </p>
          </div>

          <div className="bg-stone-800 rounded p-3 col-span-2">
            <p className="text-stone-400 text-xs mb-1 font-['Press_Start_2P']">LINES CLEARED</p>
            <p className="text-white text-lg font-['Press_Start_2P']">
              {linesCleared}
            </p>
          </div>
        </div>

        {/* High Score Display */}
        <div className="bg-stone-800/50 rounded p-3 mb-6">
          <p className="text-stone-400 text-xs mb-1 font-['Press_Start_2P']">HIGH SCORE</p>
          <p className="text-orange-400 text-xl font-['Press_Start_2P']">
            {highScore.toLocaleString()}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={onPlayAgain}
            className="w-full py-3 px-6 bg-orange-500 hover:bg-orange-600 text-white font-['Press_Start_2P'] text-sm rounded transition-colors"
          >
            PLAY AGAIN
          </button>

          <button
            onClick={onBackToMenu}
            className="w-full py-3 px-6 bg-stone-700 hover:bg-stone-600 text-white font-['Press_Start_2P'] text-sm rounded transition-colors"
          >
            BACK TO MENU
          </button>

          {/* CoEngineers CTA */}
          <a
            href="https://coengineers.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-6 bg-purple-600 hover:bg-purple-700 text-white font-['Press_Start_2P'] text-xs rounded transition-colors mt-2"
          >
            JOIN COENGINEERS
          </a>
        </div>
      </div>
    </div>
  );
}
