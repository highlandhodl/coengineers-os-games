/**
 * useFirstVisit Hook
 * Detects first-time visitors to control intro animation playback.
 */

import { useState, useCallback } from 'react'
import type { UseFirstVisitReturn } from '@/types'
import { STORAGE_KEY, DEFAULT_PLAYER_PROGRESS } from '@/data/games'

/**
 * Hook for detecting and managing first visit state.
 */
export function useFirstVisit(): UseFirstVisitReturn {
  const [isFirstVisit, setIsFirstVisit] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return true
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) {
        return true
      }

      const data = JSON.parse(stored)
      return !data.hasSeenIntro
    } catch {
      return true
    }
  })

  const markIntroSeen = useCallback(() => {
    setIsFirstVisit(false)

    if (typeof window === 'undefined') {
      return
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const data = stored ? JSON.parse(stored) : { ...DEFAULT_PLAYER_PROGRESS }
      data.hasSeenIntro = true
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (error) {
      console.error('Failed to save intro seen state:', error)
    }
  }, [])

  return {
    isFirstVisit,
    markIntroSeen,
  }
}
