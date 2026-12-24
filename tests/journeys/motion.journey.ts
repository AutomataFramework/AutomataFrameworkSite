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
test('anchors hand focus to the section below the bar, and Back returns', async ({ page }) => {
  const trouble = watchForTrouble(page)
  await page.goto('/architecture/')
  await page.locator('.jump a[href="#decisions"]').click()
  await expect(page).toHaveURL(/#decisions$/)
  await expect(page.locator('#decisions')).toBeFocused()
  await expect
    .poll(() =>
      page.evaluate(() => {
        const bar = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
        return Math.abs((document.querySelector('#decisions')?.getBoundingClientRect().top ?? 0) - bar - 16)
      }),
    )
    .toBeLessThan(8)
  await page.goBack()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  expect(trouble()).toEqual([])
})
test('stamps land once, and are plain when motion is reduced', async ({ page }) => {
  await page.goto('/proof/')
  const stamp = page.locator('.stamp.works').last()
  await expect(stamp).toHaveAttribute('data-landing', 'waiting')
  await stamp.scrollIntoViewIfNeeded()
  await expect(stamp).toHaveAttribute('data-landing', 'landed')
  await page.evaluate(() => scrollTo(0, 0))
  await expect(stamp).toHaveAttribute('data-landing', 'landed')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(stamp).toHaveCSS('opacity', '1')
})
test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false })
  test('every page works without scripts', async ({ page }) => {
    test.setTimeout(60000)
    for (const { path } of ROUTES) {
      await page.goto(path === '/404.html' ? '/missing' : path)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.locator('header .button').first()).toBeVisible()
      await expect(page.locator('button:visible:not([type=submit])'), path).toHaveCount(0)
      if (path === '/') {
        await page.locator('.switcher .tab-2').click()
        await expect(page.locator('.switcher .pane-2').first()).toBeVisible()
      }
      if (path === '/examples/') {
        await page.getByText(/^Multiplayer \d+$/).click()
        await expect(page.locator('.card:visible')).toHaveCount(2)
      }
      if (path === '/proof/') await expect(page.locator('.works').first()).toHaveCSS('opacity', '1')
    }
  })
})
