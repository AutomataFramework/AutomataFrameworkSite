import { expect } from '@playwright/test'
import { guides } from '../../src/site/docs/guides.ts'
import { SIZES, test } from './page.ts'

test('Search traps focus and restores each opener', async ({ page }) => {
  await page.goto('/docs/')
  const input = page.locator('#site-search')
  await expect(page.locator('.search-open')).toBeVisible()
  for (const key of ['Meta+k', 'Control+k', 'click']) {
    if (key === 'click') await page.locator('.search-wide').click()
    else await page.keyboard.press(key)
    const keyHint = await page.evaluate(() => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'))
    await expect(page.locator('.search-foot [data-key]')).toHaveText(keyHint)
    await expect(page.locator('.search-foot')).toBeVisible()
    await expect(input).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('dialog button')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(input).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('dialog button')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator(key === 'click' ? '.search-wide' : '.search-open')).toBeFocused()
  }
})
test('Search finds pages, guides, examples and API names and opens the pick', async ({ page }) => {
  await page.goto('/docs/')
  await page.locator('.search-open').click()
  const input = page.locator('#site-search')
  for (const guide of guides.filter((one) => one.state === 'soon')) {
    await input.fill(guide.title)
    await expect(page.locator('.results .kind', { hasText: 'Doc' })).toHaveCount(0)
  }
  await input.fill('overview')
  await expect(page.locator('.results a').first()).toContainText('DocOverview')
  await input.fill('quick start')
  await expect(page.locator('.results a').first()).toContainText('PageQuick start')
  await input.fill('replay')
  await expect(page.locator('.results')).toContainText('ExampleRecord and replay')
  await expect(page.locator('.results')).toContainText('APIreplayPlay')
  await expect(page.locator('.results .kind', { hasText: 'Doc' })).toHaveCount(0)
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('[aria-selected=true]')).toHaveId('result-1')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/record-and-replay\/$/)
})
test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: SIZES[0] })
  test('Touch search hides keyboard hints', async ({ page }) => {
    await page.goto('/agents/')
    await page.locator('.search-open').click()
    await expect(page.locator('.search-foot')).toHaveCSS('display', 'none')
  })
})
