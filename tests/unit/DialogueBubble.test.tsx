/**
 * Unit tests for DialogueBubble component
 * T041: Visibility toggle
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DialogueBubble } from '@/components/TitleScreen/DialogueBubble'

describe('DialogueBubble Component', () => {
  it('should render text when visible', () => {
    render(<DialogueBubble text="Hello Hodl!" isVisible={true} />)
    expect(screen.getByText('Hello Hodl!')).toBeInTheDocument()
  })

  it('should not render text when not visible', () => {
    render(<DialogueBubble text="Hidden text" isVisible={false} />)
    expect(screen.queryByText('Hidden text')).not.toBeInTheDocument()
  })

  it('should apply correct position class when position is above', () => {
    render(<DialogueBubble text="Above text" isVisible={true} position="above" />)
    // The outer container div has the position class
    const container = screen.getByRole('status')
    expect(container.className).toMatch(/bottom/)
  })

  it('should apply correct position class when position is right', () => {
    render(<DialogueBubble text="Right text" isVisible={true} position="right" />)
    // The outer container div has the position class
    const container = screen.getByRole('status')
    expect(container.className).toMatch(/left/)
  })

  it('should have pixel font styling', () => {
    render(<DialogueBubble text="Styled text" isVisible={true} />)
    const text = screen.getByText('Styled text')
    expect(text.className).toMatch(/font-pixel/)
  })
})
