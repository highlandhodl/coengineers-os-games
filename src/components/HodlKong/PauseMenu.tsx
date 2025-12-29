/**
 * PauseMenu
 * Pause overlay with resume, restart, exit, and mute controls for HODL Kong.
 */

import type { PauseMenuProps } from '@/games/hodl-kong/types';

export function PauseMenu({
  onResume,
  onRestart,
  onExit,
  onToggleMute,
  isMuted,
}: PauseMenuProps) {
  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-stone-900 border-4 border-orange-500 rounded-lg p-8 max-w-sm w-full mx-4 text-center">
        {/* Title */}
        <h1 className="font-['Press_Start_2P'] text-2xl text-orange-400 mb-8">
          PAUSED
        </h1>

        {/* Menu Buttons */}
        <div className="flex flex-col gap-4">
          <button
            onClick={onResume}
            className="w-full py-3 px-6 bg-green-600 hover:bg-green-700 text-white font-['Press_Start_2P'] text-sm rounded transition-colors"
          >
            RESUME
          </button>

          <button
            onClick={onRestart}
            className="w-full py-3 px-6 bg-orange-500 hover:bg-orange-600 text-white font-['Press_Start_2P'] text-sm rounded transition-colors"
          >
            RESTART
          </button>

          <button
            onClick={onToggleMute}
            className="w-full py-3 px-6 bg-stone-700 hover:bg-stone-600 text-white font-['Press_Start_2P'] text-sm rounded transition-colors flex items-center justify-center gap-2"
          >
            <span>{isMuted ? '🔇' : '🔊'}</span>
            <span>{isMuted ? 'UNMUTE' : 'MUTE'}</span>
          </button>

          <button
            onClick={onExit}
            className="w-full py-3 px-6 bg-red-600 hover:bg-red-700 text-white font-['Press_Start_2P'] text-sm rounded transition-colors mt-4"
          >
            EXIT
          </button>
        </div>

        {/* Help Text */}
        <p className="text-stone-500 text-xs font-['Press_Start_2P'] mt-6">
          Press ESC or P to resume
        </p>

        {/* Controls Reminder */}
        <div className="mt-6 pt-4 border-t border-stone-700">
          <p className="text-stone-500 text-xs font-['Press_Start_2P'] mb-2">CONTROLS</p>
          <div className="text-stone-400 text-xs font-['Press_Start_2P'] space-y-1">
            <p>← → = Move</p>
            <p>↑ ↓ = Climb</p>
            <p>SPACE = Jump</p>
          </div>
        </div>
      </div>
    </div>
  );
}
