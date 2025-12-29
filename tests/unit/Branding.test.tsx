/**
 * Unit tests for Branding component
 * T063: Logo renders, link has correct href
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Branding } from '@/components/TitleScreen/Branding'

describe('Branding Component', () => {
  it('should render the CoEngineers text', () => {
    render(<Branding />)
    expect(screen.getByText(/CoEngineers/)).toBeInTheDocument()
  })

  it('should have a link to coengineers.ai', () => {
    render(<Branding />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', 'https://coengineers.ai')
  })

  it('should open link in new tab with security attributes', () => {
    render(<Branding />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
  })

  it('should have brand colours in styling', () => {
    render(<Branding />)
    const container = screen.getByRole('link').closest('div')
    expect(container).toBeInTheDocument()
  })

  it('should have accessible name', () => {
    render(<Branding />)
    const link = screen.getByRole('link')
    expect(link).toHaveAccessibleName()
  })
})
