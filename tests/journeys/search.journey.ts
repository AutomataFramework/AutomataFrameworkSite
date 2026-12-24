import { expect } from '@playwright/test'
import { guides } from '../../src/site/docs/guides.ts'
import { SIZES, test } from './page.ts'

test('Search traps focus and restores each opener', async ({ page }) => {
  await page.goto('/docs/')
  const input = page.locator('#site-search')
  await expect(page.locator('.tools > .search-open')).toHaveAccessibleName('Search')
  for (const key of ['Meta+k', 'Control+k', '/']) {
    if (key === '/') {
      await page.keyboard.press(key)
      await expect(input).toBeFocused()
      // Inside the field a slash is only a letter.
      await page.keyboard.press(key)
      await expect(input).toHaveValue('/')
      await page.keyboard.press('Escape')
      await expect(page.locator('.tools > .search-open')).toBeFocused()
      continue
    }
    await page.keyboard.press(key)
    await expect(input).toBeFocused()
    await page.keyboard.press(key)
    await expect(page.locator('dialog')).toBeHidden()
    await expect(page.locator('.tools > .search-open')).toBeFocused()
  }
  await page.goto('/examples/')
  for (const key of ['Meta+k', 'Control+k', 'click']) {
    if (key === 'click') await page.locator('.find').click()
    else await page.keyboard.press(key)
    const keyHint = await page.evaluate(() => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'))
    await expect(page.locator('.search-foot [data-key]')).toHaveText(keyHint)
    await expect(page.locator('.search-foot')).toContainText(`${keyHint} to search`)
    await expect(page.locator('.search-foot')).toBeVisible()
    await expect(input).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('dialog button')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(input).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('dialog button')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator(key === 'click' ? '.find' : '.tools > .search-open')).toBeFocused()
  }
})
test('Search finds pages, guides, demos and API names and opens the pick', async ({ page }) => {
  await page.goto('/docs/')
  await page.locator('.search-open:visible').first().click()
  const input = page.locator('#site-search')
  for (const guide of guides.filter((one) => one.state === 'soon')) {
    await input.fill(guide.title)
    await expect(page.locator('.results .kind', { hasText: 'Doc' })).toHaveCount(0)
  }
  await input.fill('what a game is made of')
  await expect(page.locator('.results a').first()).toContainText('DocWhat a game is made of')
  await input.fill('showcase')
  await expect(page.locator('.results')).toHaveText('Nothing matches. Try a shorter word.')
  await input.fill('quick start')
  await expect(page.locator('.results a').first()).toContainText('PageQuick start')
  await input.fill('replay')
  await expect(page.locator('.results')).toContainText('DemoRecord and replay')
  await expect(page.locator('.results')).toContainText('APIreplayPlay')
  await expect(
    page
      .locator('.results a')
      .filter({ has: page.locator('.kind', { hasText: 'Doc' }) })
      .first(),
  ).toContainText('Determinism & Replay')
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('[aria-selected=true]')).toHaveId('result-1')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('[aria-selected=true]')).toContainText('Determinism & Replay')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/record-and-replay\/$/)
  await page.goto('/api/')
  await page.locator('.search-open:visible').first().click()
  await input.fill('replayPlay')
  await expect(page.locator('.results a').first()).toContainText('@automataframework/core')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#replayPlay$/)
  await expect(page.locator('#replayPlay')).toBeFocused()
  await page.keyboard.press('Control+k')
  await expect(input).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.tools > .search-open')).toBeFocused()
})
test('phone search returns keyboard focus to a visible control', async ({ page }) => {
  await page.setViewportSize(SIZES[0])
  await page.goto('/')
  const action = page.locator('.hero .ctas a').first()
  for (const opener of [page.locator('.menu > summary'), action]) {
    if (opener === action) await action.focus()
    await page.keyboard.press('/')
    await expect(page.locator('#site-search')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(opener).toBeFocused()
  }
})

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: SIZES[0] })
  test('Touch search hides keyboard hints', async ({ page }) => {
    await page.goto('/agents/')
    await page.locator('.menu > summary').click()
    await page.locator('.drawer .search-open').click()
    await expect(page.locator('.search-foot')).toHaveCSS('display', 'none')
    await page.setViewportSize({ width: 640, height: 360 })
    await page.keyboard.press('ArrowUp')
    await expect(page.locator('.results a').last()).toBeInViewport({ ratio: 0.99 })
    await expect(page.locator('#site-search')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.search-top')).toBeInViewport({ ratio: 1 })
  })
})
