/**
 * HodlCharacter Component
 * Hodl the Honey Badger sprite with hover animation.
 */

import { useEffect } from 'react'
import type { HodlCharacterProps } from '@/types'

export function HodlCharacter({
  playIntro,
  onIntroComplete,
  onClick,
}: HodlCharacterProps) {
  // Auto-complete intro immediately (no dialogue)
  useEffect(() => {
    if (playIntro) {
      onIntroComplete()
    }
  }, [playIntro, onIntroComplete])

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={onClick}
        className="relative w-24 h-24 md:w-32 md:h-32 transition-transform hover:scale-110 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-orange rounded-lg"
      >
        <img
          src="/assets/characters/heroes/honeybadger/honeybadger_01_idle.png"
          alt="Hodl the Honey Badger"
          className="w-full h-full object-contain"
          style={{
            imageRendering: 'pixelated',
          }}
        />
      </button>
    </div>
  )
}
