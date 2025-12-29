/**
 * Unit tests for PressStart component
 * T028: Visibility and animation
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PressStart } from '@/components/TitleScreen/PressStart'

describe('PressStart Component', () => {
  it('should render "Press Start" text', () => {
    render(<PressStart />)
    expect(screen.getByText(/press start/i)).toBeInTheDocument()
  })

  it('should have blinking animation class', () => {
    render(<PressStart />)
    const element = screen.getByText(/press start/i)
    expect(element.className).toMatch(/blink|animate/)
  })

  it('should be visible by default', () => {
    render(<PressStart />)
    expect(screen.getByText(/press start/i)).toBeVisible()
  })
})
