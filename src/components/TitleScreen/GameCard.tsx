/**
 * GameCard Component
 * Displays an individual game card with title, thumbnail, description, and status.
 */

import type { GameCardProps } from '@/types'

/**
 * Status badge component for game progress
 */
function StatusBadge({ status }: { status: 'not_started' | 'in_progress' | 'completed' }) {
  const badges = {
    not_started: {
      text: 'NEW',
      className: 'bg-brand-purple/80 text-white',
    },
    in_progress: {
      text: 'IN PROGRESS',
      className: 'bg-brand-orange/80 text-white',
    },
    completed: {
      text: 'COMPLETE',
      className: 'bg-brand-green/80 text-white',
    },
  }

  const badge = badges[status]

  return (
    <span
      className={`absolute top-2 right-2 px-2 py-1 text-[8px] font-pixel rounded ${badge.className}`}
    >
      {badge.text}
    </span>
  )
}

export function GameCard({
  game,
  progress,
  isFocused,
  onSelect,
  onFocus,
}: GameCardProps) {
  const isComingSoon = game.comingSoon === true

  return (
    <button
      type="button"
      onClick={isComingSoon ? undefined : onSelect}
      onFocus={onFocus}
      onMouseEnter={onFocus}
      disabled={isComingSoon}
      className={`
        relative w-full p-4 rounded-lg
        bg-[#292524]
        border-2 transition-all duration-200
        focus:outline-none
        ${isComingSoon
          ? 'border-[#44403c] cursor-not-allowed'
          : `hover:scale-105 hover:shadow-lg hover:shadow-brand-orange/30
             ${isFocused
               ? 'border-brand-orange ring-2 ring-brand-orange/50 scale-105'
               : 'border-[#44403c] hover:border-brand-orange'
             }`
        }
      `}
      aria-label={isComingSoon ? `${game.title} - Coming Soon` : `Select ${game.title}`}
    >
      {/* Thumbnail */}
      <div className="aspect-video bg-gray-800 rounded-md mb-3 overflow-hidden">
        <img
          src={game.thumbnailPath}
          alt={`${game.title} thumbnail`}
          className="w-full h-full object-cover"
          style={{ imageRendering: 'pixelated' }}
          loading="lazy"
        />
      </div>

      {/* Status badge - only show if not coming soon */}
      {!isComingSoon && <StatusBadge status={progress.status} />}

      {/* Coming Soon overlay */}
      {isComingSoon && (
        <div className="absolute inset-0 bg-black/80 rounded-lg flex items-center justify-center z-10">
          <span className="font-pixel text-brand-orange text-xs">COMING SOON</span>
        </div>
      )}

      {/* Game title */}
      <h3 className="font-pixel text-brand-orange text-xs md:text-sm mb-2 text-left leading-tight">
        {game.title}
      </h3>

      {/* Game description */}
      <p className="font-pixel text-gray-400 text-[8px] md:text-[10px] text-left leading-relaxed">
        {game.description}
      </p>

      {/* High score display (if exists) */}
      {progress.highScore !== undefined && (
        <div className="mt-2 text-left">
          <span className="font-pixel text-brand-green text-[8px]">
            HIGH: {progress.highScore.toLocaleString()}
          </span>
        </div>
      )}
    </button>
  )
}
