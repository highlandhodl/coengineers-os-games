/**
 * useGameProgress Hook
 * Manages player progress persistence in localStorage.
 */

import { useState, useCallback, useEffect } from 'react'
import type { PlayerProgress, GameProgress, UseGameProgressReturn } from '@/types'
import { DEFAULT_PLAYER_PROGRESS, STORAGE_KEY } from '@/data/games'

const CURRENT_VERSION = 1

/**
 * Validates and parses stored progress data.
 * Returns defaults if data is missing, corrupted, or invalid.
 */
function parseStoredProgress(stored: string | null): PlayerProgress {
  if (!stored) {
    return { ...DEFAULT_PLAYER_PROGRESS }
  }

  try {
    const parsed = JSON.parse(stored)

    // Validate schema version
    if (typeof parsed.version !== 'number' || parsed.version < 1) {
      console.warn('Invalid progress version, resetting to defaults')
      return { ...DEFAULT_PLAYER_PROGRESS }
    }

    // Handle future migrations here
    if (parsed.version < CURRENT_VERSION) {
      // Migration logic would go here
      parsed.version = CURRENT_VERSION
    }

    // Validate required fields
    if (typeof parsed.hasSeenIntro !== 'boolean') {
      parsed.hasSeenIntro = false
    }

    if (typeof parsed.games !== 'object' || parsed.games === null) {
      parsed.games = {}
    }

    // Validate game progress entries
    for (const gameId of Object.keys(parsed.games)) {
      const progress = parsed.games[gameId]
      if (
        !progress ||
        typeof progress !== 'object' ||
        !['not_started', 'in_progress', 'completed'].includes(progress.status)
      ) {
        parsed.games[gameId] = { status: 'not_started' }
      }
    }

    return parsed as PlayerProgress
  } catch (error) {
    console.error('Failed to parse stored progress:', error)
    return { ...DEFAULT_PLAYER_PROGRESS }
  }
}

/**
 * Saves progress to localStorage.
 */
function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch (error) {
    console.error('Failed to save progress:', error)
  }
}

/**
 * Hook for managing game progress state.
 */
export function useGameProgress(): UseGameProgressReturn {
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    // Initialise from localStorage on mount
    if (typeof window === 'undefined') {
      return { ...DEFAULT_PLAYER_PROGRESS }
    }
    return parseStoredProgress(localStorage.getItem(STORAGE_KEY))
  })

  // Sync to localStorage when progress changes
  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const updateGameProgress = useCallback(
    (gameId: string, update: Partial<GameProgress>) => {
      setProgress(prev => ({
        ...prev,
        games: {
          ...prev.games,
          [gameId]: {
            ...prev.games[gameId],
            status: prev.games[gameId]?.status ?? 'not_started',
            ...update,
          },
        },
      }))
    },
    []
  )

  const markIntroSeen = useCallback(() => {
    setProgress(prev => ({
      ...prev,
      hasSeenIntro: true,
    }))
  }, [])

  const resetProgress = useCallback(() => {
    setProgress({ ...DEFAULT_PLAYER_PROGRESS })
  }, [])

  return {
    progress,
    updateGameProgress,
    markIntroSeen,
    resetProgress,
  }
}
