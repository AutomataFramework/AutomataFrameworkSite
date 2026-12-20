import { expect } from '@playwright/test'
import { API } from '../../src/site/api-list.ts'
import { contrast } from '../fixtures/contrast.ts'
import { SIZES, test } from './page.ts'

const entries = API.flatMap((group) => group.entries)
test('the API page lists every package, and typing or picking a package narrows it', async ({ page }) => {
  await page.goto('/api/')
  await expect(page.locator('.pkg h2')).toHaveText(API.map((group) => `@automataframework/${group.folder}`))
  const search = page.getByRole('searchbox')
  await search.fill('replay')
  const matches = entries.filter((entry) => /replay/i.test(entry.name) || /replay/i.test(entry.line))
  await expect(page.locator('dt:visible')).toHaveText(matches.map((entry) => entry.name))
  await expect(page.getByRole('status')).toHaveText(`${matches.length} names shown`)
  await page.getByRole('button', { name: '2d' }).click()
  await expect(page.getByRole('status')).toHaveText('0 names shown')
  await search.clear()
  await expect(page.locator('.pkg:visible h2')).toHaveText(['@automataframework/2d'])
  await page.goto('/api/')
  await page.goto('/api/#replayPlay')
  await expect(page.locator('#replayPlay')).toBeInViewport()
  const header = await page.locator('header').boundingBox()
  const entry = await page.locator('#replayPlay').boundingBox()
  expect(entry?.y).toBeGreaterThanOrEqual(header?.height ?? 64)
})
test('on a 360 by 640 phone the first name is in the first screen, and the placeholder is easy to read', async ({
  page,
}) => {
  await page.setViewportSize(SIZES[0])
  await page.goto('/api/')
  const input = page.getByRole('searchbox')
  await expect(input).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('dt').first()).toBeInViewport({ ratio: 1 })
  const tones = await input.evaluate((node) => {
    const style = getComputedStyle(node, '::placeholder')
    return { words: style.color, opacity: style.opacity, ground: getComputedStyle(node).backgroundColor }
  })
  expect(tones.opacity).toBe('1')
  expect(contrast(tones.words, tones.ground)).toBeGreaterThanOrEqual(4.5)
})
test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false })
  test('all API names are readable without a filter', async ({ page }) => {
    await page.goto('/api/')
    await expect(page.locator('.filter')).toBeHidden()
    await expect(page.locator('dt:visible')).toHaveText(entries.map((entry) => entry.name))
  })
})
