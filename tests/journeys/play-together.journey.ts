import { expect, type FrameLocator, type Page, test } from '@playwright/test'
import { EXAMPLES_HOST } from '../../src/examples/list.ts'
import { watchForTrouble } from './page.ts'

const sizes = [
  [360, 640],
  [640, 360],
  [810, 1080],
  [1080, 810],
  [1280, 720],
] as const

async function checkLayout(page: Page, game: FrameLocator, state: 'join' | 'play'): Promise<void> {
  const selector = state === 'join' ? '.join, .join button' : '.hud .chip'
  for (const [width, height] of sizes) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      const frame = page.locator('#examples .frame')
      if (width <= 700) expect(await frame.boundingBox()).toMatchObject({ x: 0, width })
      const iframe = frame.locator('iframe')
      if (width === 1080 || width === 1280) {
        const rect = await iframe.evaluate((element) => element.getBoundingClientRect())
        expect(Math.abs(rect.height - Math.round(rect.height))).toBeLessThan(0.01)
      }
      const inside = await iframe.evaluate((element) => [element.clientWidth, element.clientHeight])
      const box = game.locator('[data-automata="box"]')
      await expect.poll(() => box.evaluate(() => [innerWidth, innerHeight])).toEqual(inside)
      await expect(game.locator(selector)).toHaveCount(state === 'join' ? 6 : 3)
      const clipped = await box.evaluate(async (element, selector) => {
        await document.fonts.ready
        // Firefox can report the same painted edge at slightly different fractional coordinates.
        const bounds = element.getBoundingClientRect()
        const parts = document.querySelectorAll(selector)
        return Array.from(parts)
          .filter((part) => {
            const rect = part.getBoundingClientRect()
            return (
              !rect.width ||
              !rect.height ||
              Math.round(rect.left) < Math.round(bounds.left) ||
              Math.round(rect.right) > Math.round(bounds.right) ||
              Math.round(rect.top) < Math.round(bounds.top) ||
              Math.round(rect.bottom) > Math.round(bounds.bottom) ||
              part.scrollWidth > part.clientWidth ||
              part.scrollHeight > part.clientHeight
            )
          })
          .map((part) => part.textContent)
      }, selector)
      expect(clipped, 'controls or scores clipped by the game').toEqual([])
    })
  }
}

test('Play together fits the join screen and scores in one frame', async ({ page }) => {
  const trouble = watchForTrouble(page)
  await page.goto('/examples/play-together/')
  await expect(page.locator('#examples .above')).toHaveText('Multiplayer')
  const frame = page.locator('#examples iframe')
  await expect(frame).toHaveAttribute('src', `${EXAMPLES_HOST}/play-together/`)
  const game = frame.contentFrame()
  await expect(game.getByRole('banner').getByRole('heading')).toHaveText('Play together', { timeout: 15_000 })
  await game.getByRole('button', { name: /^(Click|Tap) to try$/ }).click()
  await game.getByRole('button', { name: 'Go on' }).click()
  const warning = game.getByRole('button', { name: 'OK', exact: true })
  const start = game.getByRole('button', { name: 'New game' })
  await expect(warning.or(start)).toBeVisible()
  if (await warning.isVisible()) await warning.click()
  await start.click()
  await expect(game.getByRole('heading', { name: 'Who is playing?' })).toBeVisible()
  await page.keyboard.press('f')
  await expect(game.getByText('0 of 2 ready')).toBeVisible()
  await expect(game.locator('.join .place')).toHaveCount(4)
  await checkLayout(page, game, 'join')

  await page.keyboard.press('f')
  await page.keyboard.press('Space')
  await expect(game.getByRole('button', { name: 'Pause' })).toBeVisible({ timeout: 10_000 })
  await expect(game.locator('.hud .mark')).toHaveText(['Player 1', 'Player 2'])
  await expect(game.locator('.hud .chip b')).toHaveText(['0', '0'])
  await checkLayout(page, game, 'play')
  expect(trouble()).toEqual([])
})
