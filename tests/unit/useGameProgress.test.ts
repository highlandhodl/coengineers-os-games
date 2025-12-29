/**
 * Unit tests for useGameProgress hook
 * T053: Read stored progress, update progress, handle corrupted data
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameProgress } from '@/hooks/useGameProgress'
import { STORAGE_KEY, DEFAULT_PLAYER_PROGRESS } from '@/data/games'

describe('useGameProgress', () => {
  beforeEach(() => {
    vi.mocked(localStorage.getItem).mockClear()
    vi.mocked(localStorage.setItem).mockClear()
  })

  it('should return default progress when no stored data', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(null)

    const { result } = renderHook(() => useGameProgress())

    expect(result.current.progress.version).toBe(1)
    expect(result.current.progress.hasSeenIntro).toBe(false)
    expect(result.current.progress.games).toEqual({})
  })

  it('should return stored progress when available', () => {
    const storedProgress = {
      version: 1,
      hasSeenIntro: true,
      games: {
        pong: { status: 'completed', highScore: 1000 },
      },
    }
    vi.mocked(localStorage.getItem).mockReturnValue(JSON.stringify(storedProgress))

    const { result } = renderHook(() => useGameProgress())

    expect(result.current.progress.hasSeenIntro).toBe(true)
    expect(result.current.progress.games.pong.status).toBe('completed')
    expect(result.current.progress.games.pong.highScore).toBe(1000)
  })

  it('should update game progress', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(null)

    const { result } = renderHook(() => useGameProgress())

    act(() => {
      result.current.updateGameProgress('pong', {
        status: 'in_progress',
        lastPlayed: '2025-12-14T10:00:00Z',
      })
    })

    expect(result.current.progress.games.pong.status).toBe('in_progress')
    expect(result.current.progress.games.pong.lastPlayed).toBe('2025-12-14T10:00:00Z')
  })

  it('should update high score for existing game', () => {
    const storedProgress = {
      version: 1,
      hasSeenIntro: false,
      games: {
        pong: { status: 'in_progress', highScore: 500 },
      },
    }
    vi.mocked(localStorage.getItem).mockReturnValue(JSON.stringify(storedProgress))

    const { result } = renderHook(() => useGameProgress())

    act(() => {
      result.current.updateGameProgress('pong', {
        highScore: 1500,
      })
    })

    expect(result.current.progress.games.pong.highScore).toBe(1500)
    expect(result.current.progress.games.pong.status).toBe('in_progress')
  })

  it('should mark intro as seen', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(null)

    const { result } = renderHook(() => useGameProgress())

    expect(result.current.progress.hasSeenIntro).toBe(false)

    act(() => {
      result.current.markIntroSeen()
    })

    expect(result.current.progress.hasSeenIntro).toBe(true)
  })

  it('should reset progress to defaults', () => {
    const storedProgress = {
      version: 1,
      hasSeenIntro: true,
      games: {
        pong: { status: 'completed', highScore: 1000 },
      },
    }
    vi.mocked(localStorage.getItem).mockReturnValue(JSON.stringify(storedProgress))

    const { result } = renderHook(() => useGameProgress())

    act(() => {
      result.current.resetProgress()
    })

    expect(result.current.progress).toEqual(DEFAULT_PLAYER_PROGRESS)
  })

  it('should handle corrupted localStorage data', () => {
    vi.mocked(localStorage.getItem).mockReturnValue('not valid json')

    const { result } = renderHook(() => useGameProgress())

    // Should fall back to defaults
    expect(result.current.progress.version).toBe(1)
    expect(result.current.progress.hasSeenIntro).toBe(false)
    expect(result.current.progress.games).toEqual({})
  })

  it('should handle missing version in stored data', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(
      JSON.stringify({ hasSeenIntro: true, games: {} })
    )

    const { result } = renderHook(() => useGameProgress())

    // Should reset to defaults due to invalid version
    expect(result.current.progress.version).toBe(1)
  })

  it('should save to localStorage on progress update', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(null)

    const { result } = renderHook(() => useGameProgress())

    act(() => {
      result.current.updateGameProgress('pong', { status: 'in_progress' })
    })

    expect(localStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      expect.stringContaining('in_progress')
    )
  })
})
