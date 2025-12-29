/**
 * Unit tests for HodlCharacter component
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HodlCharacter } from '@/components/TitleScreen/HodlCharacter'

describe('HodlCharacter Component', () => {
  it('should render without crashing', () => {
    render(
      <HodlCharacter
        playIntro={false}
        onIntroComplete={vi.fn()}
        onClick={vi.fn()}
      />
    )
    expect(screen.getByAltText('Hodl the Honey Badger')).toBeInTheDocument()
  })

  it('should render the Hodl sprite image', () => {
    render(
      <HodlCharacter
        playIntro={false}
        onIntroComplete={vi.fn()}
        onClick={vi.fn()}
      />
    )

    const sprite = screen.getByAltText('Hodl the Honey Badger')
    expect(sprite).toBeInTheDocument()
    expect(sprite.tagName).toBe('IMG')
  })

  it('should have pixel-art style for sprite rendering', () => {
    render(
      <HodlCharacter
        playIntro={false}
        onIntroComplete={vi.fn()}
        onClick={vi.fn()}
      />
    )

    const sprite = screen.getByAltText('Hodl the Honey Badger')
    expect(sprite).toHaveStyle({ imageRendering: 'pixelated' })
  })

  it('should call onIntroComplete when playIntro is true', () => {
    const onIntroComplete = vi.fn()
    render(
      <HodlCharacter
        playIntro={true}
        onIntroComplete={onIntroComplete}
        onClick={vi.fn()}
      />
    )

    expect(onIntroComplete).toHaveBeenCalled()
  })
})
