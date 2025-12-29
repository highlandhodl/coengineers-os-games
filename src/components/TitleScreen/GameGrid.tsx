/**
 * GameGrid Component
 * Responsive grid layout for displaying game cards.
 */

import { GameCard } from './GameCard'
import type { GameGridProps } from '@/types'
import { DEFAULT_GAME_PROGRESS } from '@/data/games'

export function GameGrid({
  games,
  progress,
  focusedIndex,
  onGameSelect,
  onFocusChange,
}: GameGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-5xl">
      {games.map((game, index) => (
        <GameCard
          key={game.id}
          game={game}
          progress={progress[game.id] ?? DEFAULT_GAME_PROGRESS}
          isFocused={focusedIndex === index}
          onSelect={() => onGameSelect(game.id)}
          onFocus={() => onFocusChange(index)}
        />
      ))}
    </div>
  )
}
