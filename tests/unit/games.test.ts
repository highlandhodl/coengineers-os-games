/**
 * Unit tests for games.ts data validation
 * T016: Validates game configuration data
 */

import { describe, it, expect } from 'vitest'
import { GAMES } from '@/data/games'

describe('Games Configuration', () => {
  it('should have exactly 5 games', () => {
    expect(GAMES).toHaveLength(5)
  })

  it('should have unique IDs for all games', () => {
    const ids = GAMES.map(game => game.id)
    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(5)
  })

  it('should have valid order values 1-5 with no duplicates', () => {
    const orders = GAMES.map(game => game.order).sort()
    expect(orders).toEqual([1, 2, 3, 4, 5])
  })

  it('should have all required fields for each game', () => {
    GAMES.forEach(game => {
      expect(game.id).toBeTruthy()
      expect(game.title).toBeTruthy()
      expect(game.description).toBeTruthy()
      expect(game.thumbnailPath).toBeTruthy()
      expect(game.route).toBeTruthy()
      expect(game.barrierTheme).toBeTruthy()
      expect(typeof game.order).toBe('number')
    })
  })

  it('should have valid route paths starting with /games/', () => {
    GAMES.forEach(game => {
      expect(game.route).toMatch(/^\/games\//)
    })
  })

  it('should have valid thumbnail paths', () => {
    GAMES.forEach(game => {
      expect(game.thumbnailPath).toMatch(/\.(webp|png|jpg)$/)
    })
  })
})
