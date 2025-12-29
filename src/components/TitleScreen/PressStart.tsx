/**
 * PressStart Component
 * Blinking "Press Start" text prompt with secret code hint.
 */

interface PressStartProps {
  onEnterCode?: () => void;
}

export function PressStart({ onEnterCode }: PressStartProps) {
  return (
    <div className="text-center mt-8">
      <p className="font-pixel text-brand-orange text-xs md:text-sm animate-blink">
        Press Start
      </p>
      <p className="font-pixel text-gray-500 text-[8px] mt-2">
        Use arrow keys to navigate, Enter to select
      </p>
      <button
        onClick={onEnterCode}
        className="font-pixel text-gray-600 text-[8px] mt-3 hover:text-brand-orange transition-colors cursor-pointer"
        title="↑↑↓↓←→←→BA Space"
      >
        [ Enter Code ]
      </button>
    </div>
  )
}
