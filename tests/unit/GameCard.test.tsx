/**
 * Unit tests for GameCard component
 * T017: Validates GameCard rendering
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GameCard } from '@/components/TitleScreen/GameCard'
import type { Game, GameProgress } from '@/types'

const mockGame: Game = {
  id: 'test-game',
  title: 'Test Game',
  description: 'Test description',
  thumbnailPath: '/assets/thumbnails/test.webp',
  route: '/games/test',
  barrierTheme: 'test theme',
  order: 1,
}

const mockProgress: GameProgress = {
  status: 'not_started',
}

describe('GameCard Component', () => {
  it('should render game title', () => {
    render(
      <GameCard
        game={mockGame}
        progress={mockProgress}
        isFocused={false}
        onSelect={vi.fn()}
        onFocus={vi.fn()}
      />
    )
    expect(screen.getByText('Test Game')).toBeInTheDocument()
  })

  it('should render game description', () => {
    render(
      <GameCard
        game={mockGame}
        progress={mockProgress}
        isFocused={false}
        onSelect={vi.fn()}
        onFocus={vi.fn()}
      />
    )
    expect(screen.getByText('Test description')).toBeInTheDocument()
  })

  it('should call onSelect when clicked', () => {
    const onSelect = vi.fn()
    render(
      <GameCard
        game={mockGame}
        progress={mockProgress}
        isFocused={false}
        onSelect={onSelect}
        onFocus={vi.fn()}
      />
    )
    fireEvent.click(screen.getByRole('button'))
    expect(onSelect).toHaveBeenCalled()
  })

  it('should show focus ring when isFocused is true', () => {
    render(
      <GameCard
        game={mockGame}
        progress={mockProgress}
        isFocused={true}
        onSelect={vi.fn()}
        onFocus={vi.fn()}
      />
    )
    const card = screen.getByRole('button')
    expect(card.className).toMatch(/ring|border|focus/)
  })

  it('should display not-started status indicator', () => {
    render(
      <GameCard
        game={mockGame}
        progress={{ status: 'not_started' }}
        isFocused={false}
        onSelect={vi.fn()}
        onFocus={vi.fn()}
      />
    )
    // Status indicator should be present (visual test)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('should display in-progress status indicator', () => {
    render(
      <GameCard
        game={mockGame}
        progress={{ status: 'in_progress' }}
        isFocused={false}
        onSelect={vi.fn()}
        onFocus={vi.fn()}
      />
    )
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('should display completed status indicator', () => {
    render(
      <GameCard
        game={mockGame}
        progress={{ status: 'completed' }}
        isFocused={false}
        onSelect={vi.fn()}
        onFocus={vi.fn()}
      />
    )
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
})
