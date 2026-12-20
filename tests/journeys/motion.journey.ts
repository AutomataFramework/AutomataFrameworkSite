import { expect } from '@playwright/test'
import { ROUTES } from '../../src/site/routes.ts'
import { test, watchForTrouble } from './page.ts'

test('the wheel eases 100 pixels until motion is reduced', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.goto('/')
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  const wheel = () =>
    page.locator('h1').dispatchEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true })
  await wheel()
  await page.clock.runFor(16)
  const first = await page.evaluate(() => scrollY)
  expect(first).toBeGreaterThan(0)
  expect(first).toBeLessThan(100)
  await page.clock.runFor(984)
  expect(await page.evaluate(() => scrollY)).toBe(100)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('html')).not.toHaveClass(/lenis/)
  await page.mouse.move(10, 120)
  await page.mouse.wheel(0, 100)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(200)
})
test('anchors hand focus to the section below the bar and stamps land once', async ({ page }) => {
  const trouble = watchForTrouble(page)
  await page.goto('/')
  const stamp = page.locator('.works').first()
  await expect(stamp).toHaveAttribute('data-landing', 'waiting')
  await page.locator('.tag').click()
  await expect(page).toHaveURL(/#today$/)
  await expect(page.locator('#today')).toBeFocused()
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.abs((document.querySelector('#today')?.getBoundingClientRect().top ?? 0) - 80),
      ),
    )
    .toBeLessThan(8)
  await expect(stamp).toHaveAttribute('data-landing', 'landed')
  await page.goBack()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(stamp).toHaveAttribute('data-landing', 'landed')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(stamp).toHaveCSS('opacity', '1')
  expect(trouble()).toEqual([])
})
test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false })
  test('every page works without scripts', async ({ page }) => {
    test.setTimeout(60000)
    for (const { path } of ROUTES) {
      await page.goto(path === '/404.html' ? '/missing' : path)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.locator('header .btn')).toBeVisible()
      if (path === '/') {
        await page.locator('[for=f-rules]').click()
        await expect(page.locator('.p-rules')).toBeVisible()
        await expect(page.locator('.works').first()).toHaveCSS('opacity', '1')
      }
    }
  })
})
