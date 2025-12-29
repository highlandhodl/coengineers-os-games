/**
 * PauseMenu
 * Pause overlay with resume and quit options.
 */

interface PauseMenuProps {
  onResume: () => void;
  onQuit: () => void;
}

export function PauseMenu({ onResume, onQuit }: PauseMenuProps) {
  return (
    <div className="fixed inset-0 bg-[#1c1917]/90 flex items-center justify-center z-50">
      <div className="text-center p-8">
        <h2 className="text-2xl md:text-3xl font-pixel text-brand-orange mb-8">
          PAUSED
        </h2>

        <div className="flex flex-col gap-4">
          <button
            onClick={onResume}
            className="px-12 py-3 bg-brand-orange text-black font-pixel text-sm hover:bg-[#ffaa33] transition-colors"
          >
            RESUME
          </button>

          <button
            onClick={onQuit}
            className="px-12 py-3 border-2 border-brand-orange text-brand-orange font-pixel text-sm hover:bg-brand-orange/10 transition-colors"
          >
            QUIT
          </button>
        </div>

        <p className="text-gray-500 text-xs font-pixel mt-8">
          Press ESC to resume
        </p>
      </div>
    </div>
  );
}
