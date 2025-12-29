/**
 * Unit tests for useKeyboardNavigation hook
 * T027: Arrow keys move focus, Enter/Space triggers select
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation'

describe('useKeyboardNavigation', () => {
  const mockOnSelect = vi.fn()
  const cardCount = 5

  beforeEach(() => {
    mockOnSelect.mockClear()
  })

  it('should initialise with focusedIndex of 0', () => {
    const { result } = renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )
    expect(result.current.focusedIndex).toBe(0)
  })

  it('should move focus right on ArrowRight', () => {
    const { result } = renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    })

    expect(result.current.focusedIndex).toBe(1)
  })

  it('should move focus left on ArrowLeft', () => {
    const { result } = renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    // First move right, then left
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    })
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
    })

    expect(result.current.focusedIndex).toBe(0)
  })

  it('should not go below 0 on ArrowLeft at start', () => {
    const { result } = renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
    })

    expect(result.current.focusedIndex).toBe(0)
  })

  it('should not exceed cardCount - 1 on ArrowRight at end', () => {
    const { result } = renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    // Move to the end
    for (let i = 0; i < 10; i++) {
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
      })
    }

    expect(result.current.focusedIndex).toBe(cardCount - 1)
  })

  it('should call onSelect on Enter key', () => {
    renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    })

    expect(mockOnSelect).toHaveBeenCalledWith(0)
  })

  it('should call onSelect on Space key', () => {
    renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }))
    })

    expect(mockOnSelect).toHaveBeenCalledWith(0)
  })

  it('should update inputMode to keyboard on key events', () => {
    const { result } = renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    })

    expect(result.current.inputMode).toBe('keyboard')
  })

  it('should allow manual focus change via setFocusedIndex', () => {
    const { result } = renderHook(() =>
      useKeyboardNavigation({ cardCount, onSelect: mockOnSelect })
    )

    act(() => {
      result.current.setFocusedIndex(3)
    })

    expect(result.current.focusedIndex).toBe(3)
  })
})
