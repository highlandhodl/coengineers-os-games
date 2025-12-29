/**
 * Integration tests for TitleScreen/GameGrid
 * T018: Validates GameGrid rendering all 5 cards
 */

import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { TitleScreen } from '@/components/TitleScreen/TitleScreen'

describe('TitleScreen Integration', () => {
  it('should render without crashing', async () => {
    render(<TitleScreen />)
    await waitFor(() => {
      expect(screen.getByText(/CoEngineers Games/i)).toBeInTheDocument()
    })
  })

  it('should render all 5 game cards', async () => {
    render(<TitleScreen />)
    await waitFor(() => {
      // Each game should be rendered
      expect(screen.getByText('Hodl vs The Terminal')).toBeInTheDocument()
      expect(screen.getByText('Hodl vs Time')).toBeInTheDocument()
      expect(screen.getByText('Hodl Battles FUD')).toBeInTheDocument()
      expect(screen.getByText('Hodl Gets Smarter')).toBeInTheDocument()
      expect(screen.getByText("Hodl's Ultimate Challenge")).toBeInTheDocument()
    })
  })

  it('should render game descriptions', async () => {
    render(<TitleScreen />)
    await waitFor(() => {
      expect(screen.getByText('Face your fear of the command line')).toBeInTheDocument()
      expect(screen.getByText(/Fight back against/)).toBeInTheDocument()
      expect(screen.getByText('Silence the doubts')).toBeInTheDocument()
      expect(screen.getByText('Knowledge compounds')).toBeInTheDocument()
      expect(screen.getByText('Put it all together')).toBeInTheDocument()
    })
  })

  it('should have responsive grid layout', async () => {
    render(<TitleScreen />)
    await waitFor(() => {
      // The grid container should exist
      const grid = document.querySelector('.grid')
      expect(grid).toBeInTheDocument()
    })
  })
})
