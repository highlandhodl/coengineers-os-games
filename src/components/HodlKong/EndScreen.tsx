/**
 * EndScreen
 * Victory/defeat screen with final stats for HODL Kong.
 */

import type { EndScreenProps } from '@/games/hodl-kong/types';

export function EndScreen({
  outcome,
  score,
  highScore,
  totalTime,
  livesRemaining,
  levelReached,
  gameLoop,
  barrelsJumped,
  barrelsSmashed,
  isNewHighScore,
  onPlayAgain,
  onBackToMenu,
}: EndScreenProps) {
  const isVictory = outcome === 'victory';

  // Format time as M:SS
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Get result message
  const getResultMessage = () => {
    if (!isVictory) {
      return 'The barrels got you...';
    }
    if (isNewHighScore) {
      return 'NEW HIGH SCORE!';
    }
    if (gameLoop > 1) {
      return `Loop ${gameLoop} completed!`;
    }
    return 'You saved the day!';
  };

  // Level name mapping
  const getLevelName = (level: number) => {
    const names = ['', 'Girders (25m)', 'Conveyors (50m)', 'Elevators (75m)', 'Rivets (100m)'];
    return names[level] || `Level ${level}`;
  };

  return (
    <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-stone-900 border-4 border-orange-500 rounded-lg p-8 max-w-md w-full mx-4 text-center">
        {/* Title */}
        <h1
          className={`font-['Press_Start_2P'] text-2xl mb-2 ${
            isVictory ? 'text-green-500' : 'text-red-500'
          }`}
        >
          {isVictory ? 'VICTORY!' : 'GAME OVER'}
        </h1>

        {/* Subtitle */}
        <p className="font-['Press_Start_2P'] text-sm text-orange-400 mb-6">
          {getResultMessage()}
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
            <p className="text-stone-400 text-xs mb-1 font-['Press_Start_2P']">TIME</p>
            <p className="text-white text-lg font-['Press_Start_2P']">
              {formatTime(totalTime)}
            </p>
          </div>

          <div className="bg-stone-800 rounded p-3">
            <p className="text-stone-400 text-xs mb-1 font-['Press_Start_2P']">LEVEL</p>
            <p className="text-white text-sm font-['Press_Start_2P']">
              {getLevelName(levelReached)}
            </p>
          </div>

          <div className="bg-stone-800 rounded p-3">
            <p className="text-stone-400 text-xs mb-1 font-['Press_Start_2P']">LIVES</p>
            <p className="text-white text-lg font-['Press_Start_2P']">
              {'❤️'.repeat(livesRemaining)}
              {'🖤'.repeat(Math.max(0, 3 - livesRemaining))}
            </p>
          </div>
        </div>

        {/* Barrel Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-stone-800/50 rounded p-2">
            <p className="text-stone-400 text-xs font-['Press_Start_2P']">JUMPED</p>
            <p className="text-orange-400 text-lg font-['Press_Start_2P']">
              🛢️ {barrelsJumped}
            </p>
          </div>
          <div className="bg-stone-800/50 rounded p-2">
            <p className="text-stone-400 text-xs font-['Press_Start_2P']">SMASHED</p>
            <p className="text-orange-400 text-lg font-['Press_Start_2P']">
              🔨 {barrelsSmashed}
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
