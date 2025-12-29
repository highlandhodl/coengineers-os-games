/**
 * EndScreen
 * Win/Lose screen with score display, CTA, and navigation.
 */

interface EndScreenProps {
  isVictory: boolean;
  playerScore: number;
  opponentScore: number;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export function EndScreen({
  isVictory,
  playerScore,
  opponentScore,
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

        <p className="text-lg font-pixel mb-8 text-gray-300">
          {isVictory
            ? 'Hodl conquered his fear!'
            : 'The Terminal wins this round...'}
        </p>

        {/* Score display */}
        <div className="flex justify-center items-center gap-8 mb-8">
          <div className="text-center">
            <p className="text-brand-orange text-4xl font-pixel">{playerScore}</p>
            <p className="text-gray-400 text-xs font-pixel mt-2">HODL</p>
          </div>
          <p className="text-gray-500 text-2xl font-pixel">:</p>
          <div className="text-center">
            <p className="text-[#8B5CF6] text-4xl font-pixel">{opponentScore}</p>
            <p className="text-gray-400 text-xs font-pixel mt-2">TERMINAL</p>
          </div>
        </div>

        {/* Encouragement for loss */}
        {!isVictory && (
          <p className="text-sm font-pixel text-gray-400 mb-8">
            Don't give up! Every challenge makes Hodl stronger.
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
