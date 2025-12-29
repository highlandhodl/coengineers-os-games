/**
 * EndScreen
 * Win/Lose screen with score display, CTA, and navigation.
 */

interface EndScreenProps {
  isVictory: boolean;
  score: number;
  level: number;
  isNewHighScore: boolean;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export function EndScreen({
  isVictory,
  score,
  level,
  isNewHighScore,
  onPlayAgain,
  onBackToMenu,
}: EndScreenProps) {
  return (
    <div className="fixed inset-0 bg-[#1c1917]/95 flex items-center justify-center z-50">
      <div className="text-center p-8 max-w-md">
        {/* Result message */}
        <h2
          className={`text-3xl md:text-4xl font-pixel mb-4 ${
            isVictory ? 'text-[#22C55E]' : 'text-brand-orange'
          }`}
        >
          {isVictory ? 'VICTORY!' : 'GAME OVER'}
        </h2>

        <p className="text-lg font-pixel mb-6 text-gray-300">
          {isVictory
            ? 'Hodl made time!'
            : 'Time slipped away...'}
        </p>

        {/* Score display */}
        <div className="mb-6">
          <p className="text-gray-400 text-xs font-pixel mb-2">FINAL SCORE</p>
          <p className="text-brand-orange text-4xl font-pixel">{score}</p>
          {isNewHighScore && (
            <p className="text-[#22C55E] text-sm font-pixel mt-2 animate-pulse">
              NEW HIGH SCORE!
            </p>
          )}
        </div>

        {/* Level reached */}
        <div className="mb-8">
          <p className="text-gray-400 text-xs font-pixel mb-1">LEVEL REACHED</p>
          <p className="text-[#CD7F32] text-2xl font-pixel">{level}/10</p>
        </div>

        {/* Encouragement for loss */}
        {!isVictory && (
          <p className="text-sm font-pixel text-gray-400 mb-8">
            Every attempt brings Hodl closer to victory!
          </p>
        )}

        {/* Action buttons */}
        <div className="flex flex-col gap-4">
          <button
            onClick={onPlayAgain}
            className="w-full px-8 py-3 bg-brand-orange text-black font-pixel text-sm hover:bg-[#ffaa33] transition-colors"
          >
            PLAY AGAIN
          </button>

          <button
            onClick={onBackToMenu}
            className="w-full px-8 py-3 border-2 border-brand-orange text-brand-orange font-pixel text-sm hover:bg-brand-orange/10 transition-colors"
          >
            BACK TO MENU
          </button>

          {/* CTA Button */}
          <a
            href="https://coengineers.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-8 py-3 bg-[#8B5CF6] text-white font-pixel text-sm hover:bg-[#A78BFA] transition-colors text-center mt-4"
          >
            JOIN COENGINEERS
          </a>
        </div>
      </div>
    </div>
  );
}
