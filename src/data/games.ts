/**
 * Game Configuration
 * Static game data for the CoEngineers Games collection.
 */

import type { Game, GameProgress, PlayerProgress } from '@/types'

/**
 * The 5 games in the CoEngineers collection.
 * Order matches the narrative progression.
 */
export const GAMES: Game[] = [
  {
    id: 'pong',
    title: 'Hodl vs The Terminal',
    description: 'Face your fear of the command line',
    thumbnailPath: '/assets/thumbnails/pong.webp',
    route: '/games/pong',
    barrierTheme: 'technology fear',
    order: 1,
  },
  {
    id: 'duck-hunt',
    title: 'Hodl vs Time',
    description: "Fight back against \"I don't have time\"",
    thumbnailPath: '/assets/thumbnails/duck-hunt.webp',
    route: '/games/duck-hunt',
    barrierTheme: 'time constraints',
    order: 2,
  },
  {
    id: 'space-invaders',
    title: 'Hodl Battles FUD',
    description: 'Silence the doubts',
    thumbnailPath: '/assets/thumbnails/space-invaders.webp',
    route: '/games/space-invaders',
    barrierTheme: 'fear uncertainty doubt',
    order: 3,
  },
  {
    id: 'snake',
    title: 'Hodl Gets Smarter',
    description: 'Knowledge compounds',
    thumbnailPath: '/assets/thumbnails/snake.webp',
    route: '/games/snake',
    barrierTheme: 'knowledge gaps',
    order: 4,
  },
  {
    id: 'platformer',
    title: "Hodl's Ultimate Challenge",
    description: 'Put it all together',
    thumbnailPath: '/assets/thumbnails/platformer.webp',
    route: '/games/platformer',
    barrierTheme: 'integration',
    order: 5,
  },
]

/**
 * Default progress for a new game.
 */
export const DEFAULT_GAME_PROGRESS: GameProgress = {
  status: 'not_started',
}

/**
 * Default player progress for a new player.
 */
export const DEFAULT_PLAYER_PROGRESS: PlayerProgress = {
  version: 1,
  hasSeenIntro: false,
  games: {},
}

/**
 * localStorage key for player progress.
 */
export const STORAGE_KEY = 'coengineers_progress'

/**
 * Hodl's introduction dialogue text.
 */
export const HODL_INTRO_DIALOGUE =
  'Hodl wants to learn AI but keeps hitting walls...'
