/**
 * E2E tests for game selection flow
 * T019: Game card visibility and click selection
 */

import { test, expect } from '@playwright/test'

test.describe('Game Selection', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display all 5 game cards', async ({ page }) => {
    await expect(page.getByText('Hodl vs The Terminal')).toBeVisible()
    await expect(page.getByText('Hodl vs Time')).toBeVisible()
    await expect(page.getByText('Hodl Battles FUD')).toBeVisible()
    await expect(page.getByText('Hodl Gets Smarter')).toBeVisible()
    await expect(page.getByText("Hodl's Ultimate Challenge")).toBeVisible()
  })

  test('should display game descriptions', async ({ page }) => {
    await expect(page.getByText('Face your fear of the command line')).toBeVisible()
    await expect(page.getByText('Silence the doubts')).toBeVisible()
    await expect(page.getByText('Knowledge compounds')).toBeVisible()
    await expect(page.getByText('Put it all together')).toBeVisible()
  })

  test('should have clickable game cards', async ({ page }) => {
    const firstCard = page.getByText('Hodl vs The Terminal').locator('..')
    await expect(firstCard).toBeVisible()
    // Cards should be interactive
    await firstCard.click()
  })

  test('should have responsive layout on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await expect(page.getByText('Hodl vs The Terminal')).toBeVisible()
    await expect(page.getByText("Hodl's Ultimate Challenge")).toBeVisible()
  })

  test('should have responsive layout on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await expect(page.getByText('Hodl vs The Terminal')).toBeVisible()
    await expect(page.getByText("Hodl's Ultimate Challenge")).toBeVisible()
  })
})
