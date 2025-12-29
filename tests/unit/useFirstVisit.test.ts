/**
 * Unit tests for useFirstVisit hook
 * T039: First visit detection and marking intro seen
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFirstVisit } from '@/hooks/useFirstVisit'
import { STORAGE_KEY } from '@/data/games'

describe('useFirstVisit', () => {
  beforeEach(() => {
    vi.mocked(localStorage.getItem).mockClear()
    vi.mocked(localStorage.setItem).mockClear()
  })

  it('should return isFirstVisit true when no stored data', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(null)

    const { result } = renderHook(() => useFirstVisit())

    expect(result.current.isFirstVisit).toBe(true)
  })

  it('should return isFirstVisit true when hasSeenIntro is false', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(
      JSON.stringify({ hasSeenIntro: false, version: 1, games: {} })
    )

    const { result } = renderHook(() => useFirstVisit())

    expect(result.current.isFirstVisit).toBe(true)
  })

  it('should return isFirstVisit false when hasSeenIntro is true', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(
      JSON.stringify({ hasSeenIntro: true, version: 1, games: {} })
    )

    const { result } = renderHook(() => useFirstVisit())

    expect(result.current.isFirstVisit).toBe(false)
  })

  it('should update isFirstVisit to false when markIntroSeen is called', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(null)

    const { result } = renderHook(() => useFirstVisit())

    expect(result.current.isFirstVisit).toBe(true)

    act(() => {
      result.current.markIntroSeen()
    })

    expect(result.current.isFirstVisit).toBe(false)
  })

  it('should save to localStorage when markIntroSeen is called', () => {
    vi.mocked(localStorage.getItem).mockReturnValue(null)

    const { result } = renderHook(() => useFirstVisit())

    act(() => {
      result.current.markIntroSeen()
    })

    expect(localStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      expect.stringContaining('"hasSeenIntro":true')
    )
  })

  it('should handle corrupted localStorage data gracefully', () => {
    vi.mocked(localStorage.getItem).mockReturnValue('invalid json')

    const { result } = renderHook(() => useFirstVisit())

    expect(result.current.isFirstVisit).toBe(true)
  })
})
