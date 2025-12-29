/**
 * DialogueBubble Component
 * Retro pixel-art speech bubble for Hodl's dialogue.
 */

import type { DialogueBubbleProps } from '@/types'

export function DialogueBubble({
  text,
  isVisible,
  position = 'above',
}: DialogueBubbleProps) {
  if (!isVisible) {
    return null
  }

  const positionClasses = {
    above: 'bottom-full mb-6 left-1/2 -translate-x-1/2',
    right: 'left-full ml-6 top-1/2 -translate-y-1/2',
  }

  return (
    <div
      className={`absolute ${positionClasses[position]} z-10`}
      role="status"
      aria-live="polite"
    >
      {/* Pixel-art style speech bubble */}
      <div
        className="relative bg-[#1a1a2e] px-4 py-3 max-w-[200px] md:max-w-[260px]"
        style={{
          border: '3px solid #f7931a',
          boxShadow: '4px 4px 0 #8B5CF6',
          imageRendering: 'pixelated',
        }}
      >
        {/* Bubble tail - pixel style */}
        {position === 'above' && (
          <div
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              top: '100%',
              width: 0,
              height: 0,
              borderLeft: '10px solid transparent',
              borderRight: '10px solid transparent',
              borderTop: '10px solid #f7931a',
            }}
          >
            {/* Inner tail */}
            <div
              style={{
                position: 'absolute',
                left: '-7px',
                top: '-12px',
                width: 0,
                height: 0,
                borderLeft: '7px solid transparent',
                borderRight: '7px solid transparent',
                borderTop: '7px solid #1a1a2e',
              }}
            />
          </div>
        )}
        {position === 'right' && (
          <div
            className="absolute top-1/2 -translate-y-1/2"
            style={{
              right: '100%',
              width: 0,
              height: 0,
              borderTop: '10px solid transparent',
              borderBottom: '10px solid transparent',
              borderRight: '10px solid #f7931a',
            }}
          >
            {/* Inner tail */}
            <div
              style={{
                position: 'absolute',
                top: '-7px',
                left: '5px',
                width: 0,
                height: 0,
                borderTop: '7px solid transparent',
                borderBottom: '7px solid transparent',
                borderRight: '7px solid #1a1a2e',
              }}
            />
          </div>
        )}
        <p className="font-pixel text-[9px] md:text-[10px] text-white leading-relaxed">
          {text}
        </p>
      </div>
    </div>
  )
}
