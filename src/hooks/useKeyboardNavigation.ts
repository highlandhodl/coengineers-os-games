/**
 * useKeyboardNavigation Hook
 * Handles arrow key navigation between game cards with input mode detection.
 */

import { useState, useCallback, useEffect } from 'react'
import type { InputMode, UseKeyboardNavigationReturn } from '@/types'

interface UseKeyboardNavigationOptions {
  cardCount: number
  onSelect: (index: number) => void
  columnsDesktop?: number
  columnsTablet?: number
  columnsMobile?: number
}

export function useKeyboardNavigation({
  cardCount,
  onSelect,
  columnsDesktop = 3,
  columnsTablet = 2,
  columnsMobile = 1,
}: UseKeyboardNavigationOptions): UseKeyboardNavigationReturn {
  const [focusedIndex, setFocusedIndex] = useState(0)
  const [inputMode, setInputMode] = useState<InputMode>('mouse')

  // Get current column count based on viewport
  const getColumnCount = useCallback(() => {
    if (typeof window === 'undefined') return columnsDesktop
    if (window.innerWidth >= 1024) return columnsDesktop
    if (window.innerWidth >= 640) return columnsTablet
    return columnsMobile
  }, [columnsDesktop, columnsTablet, columnsMobile])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      setInputMode('keyboard')
      const columns = getColumnCount()

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault()
          setFocusedIndex(prev => Math.min(prev + 1, cardCount - 1))
          break
        case 'ArrowLeft':
          event.preventDefault()
          setFocusedIndex(prev => Math.max(prev - 1, 0))
          break
        case 'ArrowDown':
          event.preventDefault()
          setFocusedIndex(prev => Math.min(prev + columns, cardCount - 1))
          break
        case 'ArrowUp':
          event.preventDefault()
          setFocusedIndex(prev => Math.max(prev - columns, 0))
          break
        case 'Enter':
        case ' ':
          event.preventDefault()
          onSelect(focusedIndex)
          break
      }
    }

    const handleMouseMove = () => {
      setInputMode('mouse')
    }

    const handleTouchStart = () => {
      setInputMode('touch')
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('touchstart', handleTouchStart)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('touchstart', handleTouchStart)
    }
  }, [cardCount, focusedIndex, onSelect, getColumnCount])

  return {
    focusedIndex,
    setFocusedIndex,
    inputMode,
  }
}
